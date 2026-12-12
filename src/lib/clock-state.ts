import { prisma } from '@/lib/prisma'
import { brusselsDayRange, brusselsWeekRange, brusselsDayOffset, brusselsDateKey } from '@/lib/clock'
import { getActiveWorkModes } from '@/lib/work-modes'
import { findApprovedLeaveOn } from '@/lib/leave-today'

// Everything the employee clock screen needs on first paint. The screen used to call six
// routes on mount (each re-running auth and its own user lookup); /api/clock/state now
// returns it in one round trip. The single routes reuse these loaders so both stay in sync.

type WorkModeRow = Awaited<ReturnType<typeof getActiveWorkModes>>[number]

export function serializeWorkModes(modes: WorkModeRow[]) {
  return modes.map(m => ({
    id: m.id, code: m.code, label: m.label, isDefault: m.isDefault,
    requireOnSiteArrival: m.requireOnSiteArrival,
    requireOnSiteDeparture: m.requireOnSiteDeparture,
    arrivalLimit: m.blockArrivalAfterLatest ? m.latestClockTime : null,
  }))
}

export async function loadSites(companyId: string | null | undefined) {
  if (!companyId) return []
  return prisma.site.findMany({
    where: { active: true, companyId },
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  })
}

export function serializeLeave(leave: Awaited<ReturnType<typeof findApprovedLeaveOn>>) {
  return leave ? { leaveType: leave.leaveType, endDate: leave.endDate.toISOString().slice(0, 10) } : null
}

/** Today's records (Brussels day), oldest first. */
export async function loadTodayRecords(userId: string) {
  const { start, end } = brusselsDayRange()
  return prisma.clockRecord.findMany({
    where: { userId, date: { gte: start, lt: end } },
    orderBy: { createdAt: 'asc' },
  })
}

/** Hours per weekday (Mon–Fri) from records of the current week. Pure: unit-tested. */
export function buildWeekly(monday: Date, records: { date: Date; duration: number | null }[]) {
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven']
  const dateKeys = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const result = Array.from({ length: 5 }, (_, i) => ({
    date: dateKeys[i], day: dayNames[i], hours: 0, isoDate: brusselsDateKey(brusselsDayOffset(monday, i)),
  }))
  for (const record of records) {
    if (!record.duration) continue
    const found = result.find(r => r.isoDate === brusselsDateKey(new Date(record.date)))
    if (found) found.hours = Math.round((found.hours + record.duration / 60) * 100) / 100
  }
  return result.map(({ isoDate: _isoDate, ...r }) => r)
}

export async function loadWeekly(userId: string) {
  const { start: monday } = brusselsWeekRange()
  const saturday = brusselsDayOffset(monday, 5) // exclusive bound: end of Friday (Brussels)
  const records = await prisma.clockRecord.findMany({
    where: { userId, date: { gte: monday, lt: saturday } },
    select: { date: true, duration: true },
  })
  return buildWeekly(monday, records)
}

/** Open break and minutes of completed breaks, from the breaks of today's open record. Pure: unit-tested. */
export function summarizeBreaks(breaks: { id: string; startedAt: Date; endedAt: Date | null }[]) {
  const active = breaks.find(b => !b.endedAt) ?? null
  const totalBreakMinutes = breaks.reduce(
    (sum, b) => (b.endedAt ? sum + Math.round((b.endedAt.getTime() - b.startedAt.getTime()) / 60000) : sum),
    0,
  )
  return {
    activeBreak: active ? { id: active.id, startedAt: active.startedAt.toISOString() } : null,
    totalBreakMinutes,
  }
}

/** Meal-break state of today's open record. */
export async function loadBreakState(userId: string, enabled: boolean) {
  const { start, end } = brusselsDayRange()
  const activeRecord = await prisma.clockRecord.findFirst({
    where: { userId, departureTime: null, date: { gte: start, lt: end } },
    select: { id: true, breaks: { select: { id: true, startedAt: true, endedAt: true } } },
  })
  return {
    enabled,
    clockRecordId: activeRecord?.id ?? null,
    ...summarizeBreaks(activeRecord?.breaks ?? []),
  }
}

/** Full clock-screen state for one employee, or null when the user no longer exists. */
export async function getClockState(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      companyId: true,
      defaultSiteId: true,
      companyMember: { select: { mealBreakEnabled: true, clockOnSiteOnly: true } },
    },
  })
  if (!user) return null

  const companyId = user.companyId
  const [sites, modes, leave, records, mealBreak, weekly] = await Promise.all([
    loadSites(companyId),
    companyId ? getActiveWorkModes(companyId) : Promise.resolve([]),
    findApprovedLeaveOn(userId),
    loadTodayRecords(userId),
    loadBreakState(userId, user.companyMember?.mealBreakEnabled ?? false),
    loadWeekly(userId),
  ])

  return {
    sites,
    defaultSiteId: user.defaultSiteId ?? null,
    workModes: serializeWorkModes(modes),
    onSiteOnly: user.companyMember?.clockOnSiteOnly ?? false,
    leave: serializeLeave(leave),
    records,
    mealBreak,
    weekly,
  }
}

export type ClockState = NonNullable<Awaited<ReturnType<typeof getClockState>>>
