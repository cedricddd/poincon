import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const capture = vi.fn()
const constructed = vi.fn()
vi.mock('posthog-node', () => ({
  PostHog: class {
    constructor(key: string, options: unknown) {
      constructed(key, options)
    }
    capture = capture
  },
}))

const companyFindUnique = vi.fn()
const clockFindFirst = vi.fn()
vi.mock('@/lib/prisma', () => ({
  prisma: {
    company: { findUnique: companyFindUnique },
    clockRecord: { findFirst: clockFindFirst },
  },
}))

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

async function loadWithKey(key: string | undefined) {
  vi.resetModules()
  if (key === undefined) vi.stubEnv('POSTHOG_KEY', '')
  else vi.stubEnv('POSTHOG_KEY', key)
  return import('@/lib/analytics')
}

beforeEach(() => {
  capture.mockReset()
  constructed.mockReset()
  companyFindUnique.mockReset()
  clockFindFirst.mockReset()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('analytics without a key', () => {
  it('sends nothing and touches neither PostHog nor the database', async () => {
    const a = await loadWithKey(undefined)
    a.track('u1', 'account_signed_up')
    a.trackForCompany('c1', 'onboarding_completed')
    a.trackFirstClockIn('c1', 'r1', 'app')
    await flush()
    expect(a.analyticsEnabled()).toBe(false)
    expect(constructed).not.toHaveBeenCalled()
    expect(companyFindUnique).not.toHaveBeenCalled()
    expect(clockFindFirst).not.toHaveBeenCalled()
  })
})

describe('analytics with a key', () => {
  it('uses the EU host without geolocating our own server', async () => {
    const a = await loadWithKey('phc_test')
    a.track('u1', 'account_signed_up')
    expect(constructed).toHaveBeenCalledWith('phc_test', expect.objectContaining({ host: 'https://eu.i.posthog.com', disableGeoip: true }))
  })

  it('attributes company events to the admin with the plan, and no e-mail or name', async () => {
    companyFindUnique.mockResolvedValue({ adminId: 'admin1', plan: { name: 'TEAM' } })
    const a = await loadWithKey('phc_test')
    a.trackForCompany('c1', 'employee_invited', { role: 'EMPLOYEE' })
    await flush()
    expect(capture).toHaveBeenCalledWith({
      distinctId: 'admin1',
      event: 'employee_invited',
      properties: { role: 'EMPLOYEE', companyId: 'c1', plan: 'TEAM', $set: { companyId: 'c1', plan: 'TEAM' } },
    })
    expect(JSON.stringify(capture.mock.calls)).not.toMatch(/@|email|name"/)
  })

  it('never throws when PostHog fails', async () => {
    capture.mockImplementation(() => {
      throw new Error('network down')
    })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const a = await loadWithKey('phc_test')
    expect(() => a.track('u1', 'account_signed_up')).not.toThrow()
    warn.mockRestore()
  })

  it('sends first_clock_in only for the first record of the company', async () => {
    companyFindUnique.mockResolvedValue({ adminId: 'admin1', plan: null })
    const a = await loadWithKey('phc_test')

    clockFindFirst.mockResolvedValueOnce({ id: 'older' })
    a.trackFirstClockIn('c1', 'r2', 'kiosk')
    await flush()
    await flush()
    expect(capture).not.toHaveBeenCalled()

    clockFindFirst.mockResolvedValueOnce(null)
    a.trackFirstClockIn('c1', 'r1', 'kiosk')
    await flush()
    await flush()
    expect(capture).toHaveBeenCalledWith(expect.objectContaining({ distinctId: 'admin1', event: 'first_clock_in', properties: expect.objectContaining({ channel: 'kiosk' }) }))
  })
})
