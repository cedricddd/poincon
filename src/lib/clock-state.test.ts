import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({ prisma: {} }))

import { buildWeekly, summarizeBreaks, serializeLeave } from './clock-state'
import { brusselsWeekRange } from './clock'

describe('buildWeekly', () => {
  // Week of Mon 2026-12-07 (Brussels, winter: UTC+1)
  const monday = brusselsWeekRange(new Date('2026-12-09T10:00:00Z')).start

  it('returns Mon–Fri at zero when there is no record', () => {
    expect(buildWeekly(monday, [])).toEqual([
      { date: 'Mon', day: 'Lun', hours: 0 },
      { date: 'Tue', day: 'Mar', hours: 0 },
      { date: 'Wed', day: 'Mer', hours: 0 },
      { date: 'Thu', day: 'Jeu', hours: 0 },
      { date: 'Fri', day: 'Ven', hours: 0 },
    ])
  })

  it('sums durations per Brussels day and rounds to 2 decimals', () => {
    const wed = new Date('2026-12-08T23:00:00Z') // Wed 00:00 Brussels
    const week = buildWeekly(monday, [
      { date: wed, duration: 240 },
      { date: wed, duration: 230 },
      { date: new Date('2026-12-10T23:00:00Z'), duration: 50 }, // Fri
    ])
    expect(week[2].hours).toBe(7.83)
    expect(week[4].hours).toBe(0.83)
    expect(week[0].hours).toBe(0)
  })

  it('ignores open records (no duration)', () => {
    expect(buildWeekly(monday, [{ date: new Date('2026-12-06T23:00:00Z'), duration: null }])[0].hours).toBe(0)
  })
})

describe('summarizeBreaks', () => {
  it('no break', () => {
    expect(summarizeBreaks([])).toEqual({ activeBreak: null, totalBreakMinutes: 0 })
  })

  it('sums completed breaks and returns the open one', () => {
    const res = summarizeBreaks([
      { id: 'a', startedAt: new Date('2026-12-12T11:00:00Z'), endedAt: new Date('2026-12-12T11:30:00Z') },
      { id: 'b', startedAt: new Date('2026-12-12T14:00:00Z'), endedAt: new Date('2026-12-12T14:10:00Z') },
      { id: 'c', startedAt: new Date('2026-12-12T15:00:00Z'), endedAt: null },
    ])
    expect(res).toEqual({
      activeBreak: { id: 'c', startedAt: '2026-12-12T15:00:00.000Z' },
      totalBreakMinutes: 40,
    })
  })
})

describe('serializeLeave', () => {
  it('null stays null', () => expect(serializeLeave(null)).toBeNull())
  it('keeps type and the end date as YYYY-MM-DD', () => {
    expect(serializeLeave({
      leaveType: 'VACATION', startDate: new Date('2026-12-10T00:00:00Z'), endDate: new Date('2026-12-14T00:00:00Z'),
    } as any)).toEqual({ leaveType: 'VACATION', endDate: '2026-12-14' })
  })
})
