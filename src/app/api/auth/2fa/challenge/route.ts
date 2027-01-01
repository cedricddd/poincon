import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { verifyTOTP } from '@/lib/totp'
import { rateLimit } from '@/lib/rateLimit'
import { setTrustCookie } from '@/lib/two-factor-trust'
import { logAdminLogin } from '@/lib/login-audit'

// POST — verify TOTP during login (user already has a session, twoFactorVerified is still false)
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { allowed } = rateLimit(`2fa-challenge:${session.user.id}`, 5, 10 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de tentatives. Réessayez dans 10 minutes.' }, { status: 429 })

  const body = await req.json() as { code?: string }
  const code = body.code?.replace(/\s/g, '')
  if (!code) return NextResponse.json({ error: 'Missing code' }, { status: 400 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorSecret: true, twoFactorEnabled: true },
  })

  if (!user?.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: '2FA not configured' }, { status: 400 })
  }

  const account = { id: session.user.id, role: session.user.role }
  if (!verifyTOTP(code, user.twoFactorSecret)) {
    await logAdminLogin(account, { action: 'login_2fa_failed' }, req.headers)
    return NextResponse.json({ error: 'Invalid code' }, { status: 400 })
  }

  await logAdminLogin(account, { action: 'login_2fa' }, req.headers)

  // Trust this device (browser) for 30 days; the client then refreshes its session.
  const res = NextResponse.json({ success: true })
  setTrustCookie(res, session.user.id, user.twoFactorSecret)
  return res
}
