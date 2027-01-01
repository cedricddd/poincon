import { logAudit, requestMeta } from '@/lib/audit'
import { isAdminRole } from '@/lib/roles'

// Sign-in events of ADMIN / SUPER_ADMIN accounts, for the audit trail. Employees and managers
// are left out on purpose: their sign-ins are not needed for security and would be tracking.
export type LoginEvent =
  | { action: 'login'; twoFactor: 'trusted_device' | 'code_required' | 'setup_required' }
  | { action: 'login_failed'; refusal: 'wrong_password' | 'account_disabled' }
  | { action: 'login_2fa' }
  | { action: 'login_2fa_failed' }
  | { action: 'login_2fa_setup' }

type Headers = { get(name: string): string | null }

export async function logAdminLogin(
  user: { id: string; role?: string | null },
  event: LoginEvent,
  headers: Headers | undefined,
): Promise<void> {
  if (!isAdminRole(user.role)) return
  const { action, ...changes } = event
  await logAudit({
    userId: user.id,
    action,
    resource: 'session',
    changes: Object.keys(changes).length > 0 ? changes : undefined,
    status: action.endsWith('_failed') ? 'failure' : 'success',
    ...(headers ? requestMeta({ headers }) : {}),
  })
}
