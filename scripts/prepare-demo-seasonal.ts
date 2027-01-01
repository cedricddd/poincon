/**
 * Prepares the "Dupont & Associés SPRL" demo company for a group-accommodation /
 * seasonal-staff scenario: two sites, kitchen rotation 7/7, housekeeping and front
 * desk teams, two flexi workers, one deactivated interim worker, planning for the
 * next two weeks, leave (approved + pending) and two weeks of past clock records.
 *
 * Idempotent and scoped to the company whose admin is demo@pointon.be.
 *
 * Run (dry run by default):
 *   npx tsx scripts/prepare-demo-seasonal.ts
 *   npx tsx scripts/prepare-demo-seasonal.ts --apply
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()
const APPLY = process.argv.includes('--apply')
const DEMO_ADMIN_EMAIL = 'demo@pointon.be'
const DEMO_COMPANY_NAME = 'Dupont & Associés SPRL'
const DEMO_REASON_TAG = '[demo-seasonal]'

// Week anchors (Mondays). Rotation anchor = week of 7 Dec 2026.
const ROTATION_ANCHOR = '2026-12-07'
const HISTORY_FROM = '2026-12-07' // past clock records from this date…
const HISTORY_TO = '2026-12-19' // …up to and including this date
const PLAN_FROM = '2026-12-21'
const PLAN_TO = '2027-01-03'

// ---------------------------------------------------------------------------
// Date helpers (Belgium is UTC+1 in winter, UTC+2 in summer)
// ---------------------------------------------------------------------------

function dayUtc(dk: string): Date {
  return new Date(`${dk}T00:00:00.000Z`)
}
function localAt(dk: string, hhmm: string, jitterMin = 0): Date {
  const month = Number(dk.slice(5, 7))
  const offset = month >= 4 && month <= 10 ? '+02:00' : '+01:00'
  const d = new Date(`${dk}T${hhmm}:00${offset}`)
  return new Date(d.getTime() + jitterMin * 60_000)
}
function addDays(dk: string, n: number): string {
  const d = dayUtc(dk)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
function isoDow(dk: string): number {
  const d = dayUtc(dk).getUTCDay()
  return d === 0 ? 7 : d
}
function daysBetween(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}
function weeksSinceAnchor(dk: string): number {
  const monday = addDays(dk, 1 - isoDow(dk))
  return Math.round((dayUtc(monday).getTime() - dayUtc(ROTATION_ANCHOR).getTime()) / (7 * 86_400_000))
}
// Deterministic jitter so reruns produce the same data
function jitter(seed: string, spread: number): number {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0
  return (Math.abs(h) % (2 * spread + 1)) - spread
}

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------

const HOLIDAYS = new Set(['2026-12-25', '2027-01-01'])

const ROTATION_PERIODS = [
  { order: 0, label: 'Matin', shiftType: 'MORNING', startTime: '06:30', endTime: '14:30', workDays: [1, 2, 3, 4, 5] },
  { order: 1, label: 'Après-midi + week-end', shiftType: 'AFTERNOON', startTime: '12:00', endTime: '20:00', workDays: [3, 4, 5, 6, 7] },
]

const SCHEDULES = {
  housekeeping: { name: 'Entretien 7h–15h', type: 'JOURNEE', startTime: '07:00', endTime: '15:00', hoursPerDay: 7.5, weeklyHours: 37.5, unpaidBreakMinutes: 30, daysOfWeek: '[1,2,3,4,5]' },
  frontDesk: { name: 'Accueil 8h30–16h30', type: 'JOURNEE', startTime: '08:30', endTime: '16:30', hoursPerDay: 7.5, weeklyHours: 37.5, unpaidBreakMinutes: 30, daysOfWeek: '[1,2,3,4,5]' },
}

const SEASONAL = [
  { name: 'Léa Moreau (flexi)', email: 'l.moreau@dupont-demo.be', pin: '4821', active: true },
  { name: 'Hugo Lambert (flexi)', email: 'h.lambert@dupont-demo.be', pin: '5937', active: true },
  { name: 'Yasmine Haddad (intérim)', email: 'y.haddad@dupont-demo.be', pin: null, active: false },
]

type Plan = { label: string; run: () => Promise<unknown> }
const steps: Plan[] = []
const step = (label: string, run: () => Promise<unknown>) => steps.push({ label, run })

async function main() {
  const admin = await prisma.user.findUnique({ where: { email: DEMO_ADMIN_EMAIL } })
  const company = admin ? await prisma.company.findUnique({ where: { adminId: admin.id } }) : null
  if (!admin || !company || company.name !== DEMO_COMPANY_NAME) {
    throw new Error(`Demo company "${DEMO_COMPANY_NAME}" not found for ${DEMO_ADMIN_EMAIL}`)
  }
  const companyId = company.id
  console.log(`${APPLY ? 'APPLY' : 'DRY RUN'} on ${company.name} (${companyId})`)

  const members = await prisma.user.findMany({ where: { companyId, deletedAt: null } })
  const byName = (n: string) => {
    const u = members.find(m => m.name === n)
    if (!u) throw new Error(`Demo user not found: ${n}`)
    return u
  }
  const manager = byName('Patrick Renard')
  const kitchen1 = [byName('Kevin Léonard'), byName('Nicolas Gilles')]
  const kitchen2Fixed = [byName('Thomas Laurent')]
  const housekeeping = [byName('Amira Bouchard'), byName('Isabelle Charlier'), byName('Sophie Mertens')]
  const frontDesk = [byName('Julie Pirard')]

  // PIN collision check against the company's existing hashed PINs
  const pinHolders = members.filter(m => m.kioskPin && !SEASONAL.some(s => s.email === m.email))
  for (const s of SEASONAL) {
    if (!s.pin) continue
    for (const m of pinHolders) {
      if (await bcrypt.compare(s.pin, m.kioskPin!)) throw new Error(`PIN ${s.pin} already used by ${m.name}`)
    }
  }

  // 1. Sites ----------------------------------------------------------------
  const siteIds: Record<string, string> = {}
  for (const name of ['Bâtiment principal', 'Annexe']) {
    const existing = await prisma.site.findFirst({ where: { companyId, name } })
    if (existing) { siteIds[name] = existing.id; continue }
    step(`create site "${name}"`, async () => {
      const s = await prisma.site.create({ data: { companyId, name } })
      siteIds[name] = s.id
    })
  }

  // 2. Seasonal workers -----------------------------------------------------
  const seasonalIds: Record<string, string> = {}
  for (const s of SEASONAL) {
    const existing = members.find(m => m.email === s.email)
    if (existing) { seasonalIds[s.email] = existing.id }
    step(`${existing ? 'update' : 'create'} ${s.name} (active=${s.active})`, async () => {
      const data = {
        name: s.name,
        role: 'EMPLOYEE',
        active: s.active,
        companyId,
        kioskPin: s.pin ? await bcrypt.hash(s.pin, 10) : null,
      }
      const u = existing
        ? await prisma.user.update({ where: { id: existing.id }, data })
        : await prisma.user.create({ data: { ...data, email: s.email } })
      seasonalIds[s.email] = u.id
    })
  }

  // 3. Work schedules + assignment ------------------------------------------
  const scheduleIds: Record<string, string> = {}
  for (const [key, sch] of Object.entries(SCHEDULES)) {
    step(`upsert schedule "${sch.name}"`, async () => {
      const existing = await prisma.workSchedule.findFirst({ where: { companyId, name: sch.name } })
      const s = existing
        ? await prisma.workSchedule.update({ where: { id: existing.id }, data: sch })
        : await prisma.workSchedule.create({ data: { ...sch, companyId } })
      scheduleIds[key] = s.id
    })
  }
  const assign = (users: { id: string; name: string | null }[], key: keyof typeof SCHEDULES) =>
    step(`assign "${SCHEDULES[key].name}" to ${users.map(u => u.name).join(', ')}`, async () => {
      for (const u of users) {
        await prisma.userSchedule.upsert({
          where: { userId: u.id },
          create: { userId: u.id, scheduleId: scheduleIds[key], hoursPerDay: SCHEDULES[key].hoursPerDay },
          update: { scheduleId: scheduleIds[key], hoursPerDay: SCHEDULES[key].hoursPerDay },
        })
      }
    })
  assign(housekeeping, 'housekeeping')
  assign([...frontDesk, manager], 'frontDesk')
  // Kitchen staff follow the rotation: drop any fixed schedule
  step('clear fixed schedules of kitchen staff', () =>
    prisma.userSchedule.updateMany({ where: { userId: { in: [...kitchen1, ...kitchen2Fixed].map(u => u.id) } }, data: { scheduleId: null } }))

  // Default sites
  step('set default sites', async () => {
    const main = siteIds['Bâtiment principal']
    await prisma.user.updateMany({
      where: { id: { in: [...kitchen1, ...kitchen2Fixed, ...housekeeping, ...frontDesk, manager].map(u => u.id) } },
      data: { defaultSiteId: main },
    })
    await prisma.user.updateMany({ where: { id: { in: Object.values(seasonalIds) } }, data: { defaultSiteId: siteIds['Annexe'] } })
  })

  // 4. Teams + rotation (rebuilt from scratch) -------------------------------
  step('rebuild teams and rotation cycle', async () => {
    await prisma.team.deleteMany({ where: { companyId } })
    await prisma.rotationCycle.deleteMany({ where: { companyId } })
    const cycle = await prisma.rotationCycle.create({
      data: {
        companyId,
        name: 'Cuisine 2 semaines',
        periodUnit: 'WEEK',
        anchorDate: dayUtc(ROTATION_ANCHOR),
        periods: { create: ROTATION_PERIODS.map(p => ({ ...p, workDays: JSON.stringify(p.workDays) })) },
      },
    })
    const lea = seasonalIds['l.moreau@dupont-demo.be']
    const hugo = seasonalIds['h.lambert@dupont-demo.be']
    const teams = [
      { name: 'Cuisine — équipe 1', phase: 0, cycle: true, users: kitchen1.map(u => u.id) },
      { name: 'Cuisine — équipe 2', phase: 1, cycle: true, users: [...kitchen2Fixed.map(u => u.id), lea] },
      { name: 'Entretien & chambres', phase: null, cycle: false, users: [...housekeeping.map(u => u.id), hugo] },
      { name: 'Accueil', phase: null, cycle: false, users: frontDesk.map(u => u.id) },
    ]
    for (const t of teams) {
      await prisma.team.create({
        data: {
          companyId,
          name: t.name,
          rotationCycleId: t.cycle ? cycle.id : null,
          rotationPhase: t.phase,
          members: {
            create: [
              ...t.users.map(userId => ({ userId, role: 'member' })),
              { userId: manager.id, role: 'manager' },
            ],
          },
        },
      })
    }
  })

  // 5. Planned shifts (real ones, on top of schedule/rotation templates) -----
  step(`replace shifts ${PLAN_FROM} → ${PLAN_TO}`, async () => {
    const userIds = [...members.map(m => m.id), ...Object.values(seasonalIds)]
    await prisma.shift.deleteMany({ where: { userId: { in: userIds }, date: { gte: dayUtc(PLAN_FROM), lte: dayUtc(PLAN_TO) } } })
    const lea = seasonalIds['l.moreau@dupont-demo.be']
    const hugo = seasonalIds['h.lambert@dupont-demo.be']
    const annexe = siteIds['Annexe']
    const main = siteIds['Bâtiment principal']
    const shifts = [
      { userId: hugo, date: '2026-12-26', startTime: '08:00', endTime: '16:00', shiftType: 'DAY', siteId: annexe, note: 'Groupe week-end : chambres annexe' },
      { userId: hugo, date: '2026-12-27', startTime: '08:00', endTime: '14:00', shiftType: 'MORNING', siteId: annexe, note: 'Départ du groupe : remise en état' },
      { userId: lea, date: '2026-12-26', startTime: '11:00', endTime: '19:00', shiftType: 'AFTERNOON', siteId: main, note: 'Renfort cuisine, groupe 120 pers.' },
      { userId: lea, date: '2026-12-27', startTime: '07:00', endTime: '13:00', shiftType: 'MORNING', siteId: main, note: 'Petit-déjeuner + brunch' },
      { userId: frontDesk[0].id, date: '2026-12-24', startTime: '12:00', endTime: '20:00', shiftType: 'AFTERNOON', siteId: main, note: 'Accueil arrivée groupe (16h)' },
      { userId: hugo, date: '2027-01-02', startTime: '08:00', endTime: '16:00', shiftType: 'DAY', siteId: annexe, note: 'Groupe week-end' },
      { userId: lea, date: '2027-01-02', startTime: '11:00', endTime: '19:00', shiftType: 'AFTERNOON', siteId: main, note: 'Renfort cuisine' },
    ]
    await prisma.shift.createMany({ data: shifts.map(s => ({ ...s, date: dayUtc(s.date) })) })
  })

  // 6. Leave: one approved (visible in the grid), one pending (to approve live)
  step('replace demo leave requests', async () => {
    await prisma.timeOffRequest.deleteMany({ where: { user: { companyId }, reason: { startsWith: DEMO_REASON_TAG } } })
    await prisma.timeOffRequest.create({
      data: {
        userId: byName('Sophie Mertens').id,
        startDate: dayUtc('2026-12-28'), endDate: dayUtc('2026-12-31'),
        leaveType: 'ANNUAL', status: 'APPROVED', approvedBy: manager.id, approvedAt: new Date(),
        reason: `${DEMO_REASON_TAG} Congés de fin d'année`,
      },
    })
    await prisma.timeOffRequest.create({
      data: {
        userId: byName('Isabelle Charlier').id,
        startDate: dayUtc('2027-01-04'), endDate: dayUtc('2027-01-08'),
        leaveType: 'ANNUAL', status: 'PENDING',
        reason: `${DEMO_REASON_TAG} Semaine de vacances`,
      },
    })
  })

  // 7. Past clock records (only on days where the person has none yet) -------
  step(`clock records ${HISTORY_FROM} → ${HISTORY_TO} + interim history`, async () => {
    const main = siteIds['Bâtiment principal']
    const annexe = siteIds['Annexe']
    type Rec = { userId: string; dk: string; start: string; end: string; siteId: string }
    const recs: Rec[] = []
    for (const dk of daysBetween(HISTORY_FROM, HISTORY_TO)) {
      if (HOLIDAYS.has(dk)) continue
      const dow = isoDow(dk)
      if (dow <= 5) {
        for (const u of housekeeping) recs.push({ userId: u.id, dk, start: '07:00', end: '15:00', siteId: main })
        for (const u of [...frontDesk, manager]) recs.push({ userId: u.id, dk, start: '08:30', end: '16:30', siteId: main })
      }
      const weeks = weeksSinceAnchor(dk)
      for (const [team, phase] of [[kitchen1, 0], [kitchen2Fixed, 1]] as const) {
        const p = ROTATION_PERIODS[(((weeks + phase) % 2) + 2) % 2]
        if (!p.workDays.includes(dow)) continue
        for (const u of team) recs.push({ userId: u.id, dk, start: p.startTime, end: p.endTime, siteId: main })
      }
      if (dow >= 6) {
        recs.push({ userId: seasonalIds['h.lambert@dupont-demo.be'], dk, start: '08:00', end: '16:00', siteId: annexe })
        recs.push({ userId: seasonalIds['l.moreau@dupont-demo.be'], dk, start: '11:00', end: '19:00', siteId: main })
      }
    }
    // Deactivated interim worker: one summer week, kept for the 5-year retention
    for (const dk of daysBetween('2026-07-20', '2026-07-24')) {
      recs.push({ userId: seasonalIds['y.haddad@dupont-demo.be'], dk, start: '07:00', end: '15:00', siteId: annexe })
    }

    const userIds = [...new Set(recs.map(r => r.userId))]
    const existing = await prisma.clockRecord.findMany({
      where: { userId: { in: userIds }, arrivalTime: { gte: localAt('2026-07-01', '00:00'), lte: localAt(HISTORY_TO, '23:59') } },
      select: { userId: true, arrivalTime: true },
    })
    const taken = new Set(existing.map(e => `${e.userId}__${e.arrivalTime.toISOString().slice(0, 10)}`))
    const data = recs
      .filter(r => !taken.has(`${r.userId}__${localAt(r.dk, r.start).toISOString().slice(0, 10)}`))
      .map(r => {
        const arrival = localAt(r.dk, r.start, jitter(`${r.userId}${r.dk}a`, 6))
        const departure = localAt(r.dk, r.end, jitter(`${r.userId}${r.dk}d`, 9))
        return {
          userId: r.userId, arrivalTime: arrival, departureTime: departure, date: arrival,
          duration: Math.round((departure.getTime() - arrival.getTime()) / 60_000),
          location: 'Sur site', siteId: r.siteId,
        }
      })
    await prisma.clockRecord.createMany({ data })
    console.log(`    → ${data.length} clock records created, ${recs.length - data.length} skipped (day already had one)`)
  })

  // 8. Close stale open records of the demo company (older than 1 day) --------
  step('close stale open clock records', async () => {
    const open = await prisma.clockRecord.findMany({
      where: { user: { companyId }, departureTime: null, arrivalTime: { lt: new Date(Date.now() - 86_400_000) } },
    })
    for (const r of open) {
      const dep = new Date(r.arrivalTime.getTime() + 8 * 3_600_000)
      await prisma.clockRecord.update({
        where: { id: r.id },
        data: {
          departureTime: dep, duration: 480,
          editedById: admin.id, editedAt: new Date(), editReason: 'forgot_clockout', editNote: 'Départ oublié, ajouté par l’admin',
        },
      })
    }
    console.log(`    → ${open.length} open record(s) closed`)
  })

  for (const s of steps) {
    console.log(`${APPLY ? '✔' : '·'} ${s.label}`)
    if (APPLY) await s.run()
  }
  if (!APPLY) console.log('\nDry run only. Re-run with --apply to write.')
}

main()
  .catch(e => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
