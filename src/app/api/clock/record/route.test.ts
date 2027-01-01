import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/auth', () => ({ auth: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ prisma: { clockRecord: { findUnique: vi.fn(), update: vi.fn() } } }))
vi.mock('@/lib/user-status', () => ({ isUserActive: vi.fn().mockResolvedValue(true) }))
vi.mock('@/lib/clock', () => ({ closeClockRecord: vi.fn(), brusselsDayRange: vi.fn() }))
vi.mock('@/lib/work-modes', () => ({}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn() }))
vi.mock('@/lib/webhook', () => ({ dispatchWebhookSafe: vi.fn() }))
vi.mock('@/lib/analytics', () => ({ trackFirstClockIn: vi.fn() }))

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { closeClockRecord } from '@/lib/clock'
import { PATCH } from './route'

const session = auth as unknown as ReturnType<typeof vi.fn>
const findUnique = prisma.clockRecord.findUnique as unknown as ReturnType<typeof vi.fn>

const patch = () => PATCH(new NextRequest('http://localhost/api/clock/record', {
  method: 'PATCH',
  body: JSON.stringify({ recordId: 'r1', departureTime: new Date().toISOString() }),
}))

// Regression: until May 2026 anyone signed in could close the record of a colleague,
// or of another company, by sending its id.
describe('PATCH /api/clock/record', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    session.mockResolvedValue({ user: { id: 'attacker' } })
  })

  it("refuses another user's record and leaves it unchanged", async () => {
    findUnique.mockResolvedValue({ id: 'r1', userId: 'victim', arrivalTime: new Date(Date.now() - 3_600_000), departureTime: null })
    expect((await patch()).status).toBe(403)
    expect(closeClockRecord).not.toHaveBeenCalled()
    expect(prisma.clockRecord.update).not.toHaveBeenCalled()
  })

  it('gives the same answer for an unknown id', async () => {
    findUnique.mockResolvedValue(null)
    expect((await patch()).status).toBe(403)
  })
})
