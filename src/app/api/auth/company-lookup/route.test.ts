import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/auth', () => ({ auth: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique: vi.fn() } } }))

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { GET } from './route'

const session = auth as unknown as ReturnType<typeof vi.fn>
const findUnique = prisma.user.findUnique as unknown as ReturnType<typeof vi.fn>

describe('GET /api/auth/company-lookup', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('says nothing without a session and does not query the database', async () => {
    session.mockResolvedValue(null)
    const res = await GET()
    expect(res.status).toBe(401)
    expect(await res.json()).toBeNull()
    expect(findUnique).not.toHaveBeenCalled()
  })

  it("returns the signed-in user's own company", async () => {
    session.mockResolvedValue({ user: { id: 'u1' } })
    findUnique.mockResolvedValue({ companyMember: { name: 'Alpha', logoUrl: null }, company: null })
    const res = await GET()
    expect(await res.json()).toEqual({ name: 'Alpha', logoUrl: null })
    expect(findUnique.mock.calls[0][0].where).toEqual({ id: 'u1' })
  })
})
