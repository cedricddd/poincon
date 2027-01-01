import { describe, it, expect } from 'vitest'
import { computeShiftDuration, shouldSnapToSchedule, scheduleBreakShortfall, isValidDateParam } from './clock'

// Brussels is UTC+1 in November: 07:56 local = 06:56Z.
const at = (iso: string) => new Date(iso)

describe('shouldSnapToSchedule', () => {
  it('keeps snapping records without a work code, whatever the schedule', () => {
    expect(shouldSnapToSchedule(null)).toBe(true)
    expect(shouldSnapToSchedule(undefined)).toBe(true)
  })

  it('never snaps a record carrying a work code (Boni/Mali)', () => {
    expect(shouldSnapToSchedule('wm_pr')).toBe(false)
  })
})

describe('computeShiftDuration', () => {
  // Real case: 08:30–16:36 schedule, arrival 07:56:50, departure 16:33:47 → 517 min actual.
  const arrival = at('2026-11-09T06:56:50Z')
  const departure = at('2026-11-09T15:33:47Z')

  it('without code: an early arrival counts from the shift start', () => {
    const { duration } = computeShiftDuration(arrival, departure, '08:30', '16:36', 7.6, 0, true)
    expect(duration).toBe(484) // 08:30 → 16:33:47
  })

  it('with a work code: keeps the actual arrival time', () => {
    const { duration } = computeShiftDuration(arrival, departure, '08:30', '16:36', 7.6, 0, false)
    expect(duration).toBe(517)
  })

  it('without code: a departure within grace is snapped back to the shift end', () => {
    const { duration } = computeShiftDuration(
      at('2026-11-13T07:39:17Z'), at('2026-11-13T15:47:35Z'), '08:30', '16:36', 7.6, 0, true
    )
    expect(duration).toBe(477) // 08:39:17 → 16:36
  })

  it('with a work code: keeps the actual departure time within grace', () => {
    const { duration } = computeShiftDuration(
      at('2026-11-13T07:39:17Z'), at('2026-11-13T15:47:35Z'), '08:30', '16:36', 7.6, 0, false
    )
    expect(duration).toBe(488)
  })

  it('snapping defaults to on for existing callers', () => {
    const { duration } = computeShiftDuration(arrival, departure, '08:30', '16:36', 7.6)
    expect(duration).toBe(484)
  })
})

describe('scheduleBreakShortfall', () => {
  // Real case: 10:00–18:00 schedule with a 30 min unpaid break, nobody clocks the break.
  it('takes the whole schedule break off a full day without a clocked break', () => {
    expect(scheduleBreakShortfall(480, 30, 0)).toBe(30)
  })

  it('only takes off what the clocked breaks did not cover', () => {
    expect(scheduleBreakShortfall(465, 30, 15)).toBe(15)
  })

  it('takes nothing more when the clocked break is long enough', () => {
    expect(scheduleBreakShortfall(450, 30, 30)).toBe(0)
    expect(scheduleBreakShortfall(440, 30, 45)).toBe(0)
  })

  it('leaves days of 6 h or less untouched (half days)', () => {
    expect(scheduleBreakShortfall(360, 30, 0)).toBe(0)
    expect(scheduleBreakShortfall(240, 30, 0)).toBe(0)
  })

  it('does nothing when the schedule has no unpaid break', () => {
    expect(scheduleBreakShortfall(480, 0, 0)).toBe(0)
  })
})

describe('isValidDateParam', () => {
  it('accepts an absent value and a real date', () => {
    for (const v of [null, undefined, '', '2026-12-31']) expect(isValidDateParam(v)).toBe(true)
  })
  it('refuses what would crash the date query', () => {
    for (const v of ['bad', '2026-13-01', '2026-99-99', "' OR 1=1"]) expect(isValidDateParam(v)).toBe(false)
  })
})
