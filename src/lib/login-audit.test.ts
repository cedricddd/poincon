import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({ prisma: { auditLog: { create: vi.fn() } } }))

import { prisma } from '@/lib/prisma'
import { logAdminLogin } from './login-audit'

const create = prisma.auditLog.create as unknown as ReturnType<typeof vi.fn>
const headers = new Headers({ 'x-real-ip': '1.2.3.4', 'user-agent': 'Firefox' })

describe('logAdminLogin', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('records an admin sign-in with its IP and browser', async () => {
    await logAdminLogin({ id: 'a1', role: 'ADMIN' }, { action: 'login', twoFactor: 'code_required' }, headers)
    expect(create).toHaveBeenCalledWith({ data: expect.objectContaining({
      userId: 'a1', action: 'login', resource: 'session', status: 'success',
      changes: '{"twoFactor":"code_required"}', ipAddress: '1.2.3.4', userAgent: 'Firefox',
    }) })
  })

  it('marks refused attempts as failures', async () => {
    await logAdminLogin({ id: 's1', role: 'SUPER_ADMIN' }, { action: 'login_failed', refusal: 'wrong_password' }, headers)
    await logAdminLogin({ id: 's1', role: 'SUPER_ADMIN' }, { action: 'login_2fa_failed' }, headers)
    expect(create.mock.calls.map(c => c[0].data.status)).toEqual(['failure', 'failure'])
  })

  it('never records employees and managers', async () => {
    for (const role of ['EMPLOYEE', 'MANAGER', null]) {
      await logAdminLogin({ id: 'u1', role }, { action: 'login_failed', refusal: 'wrong_password' }, headers)
    }
    expect(create).not.toHaveBeenCalled()
  })

  it('never blocks a sign-in when the audit write fails', async () => {
    create.mockRejectedValueOnce(new Error('db down'))
    await expect(logAdminLogin({ id: 'a1', role: 'ADMIN' }, { action: 'login_2fa' }, undefined)).resolves.toBeUndefined()
  })
})
