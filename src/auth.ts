import NextAuth, { type NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rateLimit'
import { checkPassword, padFailedLogin } from '@/lib/login-check'
import { accountStateSelect, isAccountUsable, isAccountUsableById } from '@/lib/account-access'
import { logAdminLogin } from '@/lib/login-audit'
import { isTrustTokenValid, trustTokenFromCookieHeader, TRUST_COOKIE } from '@/lib/two-factor-trust'
import { isAdminRole } from '@/lib/roles'
import { normalizeEmail } from '@/lib/email'
import { cookies } from 'next/headers'
import { clientIp } from '@/lib/client-ip'

// Sessions are JWTs: re-check the account in DB at most this often, so a deactivated
// user or a deleted company loses access within minutes instead of at token expiry.
const ACCOUNT_RECHECK_MS = 5 * 60 * 1000

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'vous@entreprise.be' },
        password: { label: 'Mot de passe', type: 'password' },
        rememberMe: { label: 'Se souvenir de moi', type: 'text' },
      },
      async authorize(credentials, request) {
        const startedAt = performance.now()
        const rawEmail = credentials?.email as string | undefined
        const password = credentials?.password as string | undefined
        if (!rawEmail || !password) return null
        const email = normalizeEmail(rawEmail)

        // Per-account limit (brute force) + per-IP limit (password spraying across accounts)
        const ip = (request?.headers ? clientIp(request.headers) : undefined) ?? 'unknown'
        const perAccount = rateLimit(`login:${email}`, 10, 15 * 60 * 1000)
        const perIp = rateLimit(`login-ip:${ip}`, 50, 15 * 60 * 1000)
        if (!perAccount.allowed || !perIp.allowed) throw new Error('TooManyAttempts')

        try {
          const include = { companyMember: { select: accountStateSelect.companyMember.select } }
          // Exact match first (previous behaviour, unchanged for every existing login),
          // then the normalized form, then a case-insensitive match for accounts created
          // before emails were normalized ("Name@x.com" stored, "name@x.com" typed).
          const user =
            (await prisma.user.findUnique({ where: { email: rawEmail }, include })) ??
            (await prisma.user.findUnique({ where: { email }, include })) ??
            (await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, include }))
          // Same work and same minimum time for every refusal (see login-check.ts)
          const isValid = await checkPassword(password, user?.password)
          if (!user || !isValid || !isAccountUsable(user)) {
            // Written before the padding, so the extra query does not show in the response time
            if (user) {
              await logAdminLogin(user, { action: 'login_failed', refusal: isValid ? 'account_disabled' : 'wrong_password' }, request?.headers)
            }
            await padFailedLogin(startedAt)
            return null
          }

          // 2FA is skipped only on a device that passed the code in the last 30 days
          const twoFactorVerified = user.twoFactorEnabled && isTrustTokenValid(
            trustTokenFromCookieHeader(request?.headers?.get('cookie')), user.id, user.twoFactorSecret,
          )
          await logAdminLogin(user, {
            action: 'login',
            twoFactor: twoFactorVerified ? 'trusted_device' : user.twoFactorEnabled ? 'code_required' : 'setup_required',
          }, request?.headers)

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            rememberMe: credentials?.rememberMe === 'true',
            twoFactorEnabled: user.twoFactorEnabled,
            twoFactorVerified,
          }
        } catch (error) {
          console.error('Auth error:', error)
          // Throw so NextAuth surfaces a non-CredentialsSignin error code,
          // letting the login page show "service unavailable" instead of
          // "wrong password" when the DB is still warming up after a deploy.
          throw new Error('ServiceUnavailable')
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 90 * 24 * 60 * 60, // 90 days max (shorter for non-rememberMe users via sessionExpiry check)
  },
  callbacks: {
    async jwt({ token, user, trigger, session: updateData }) {
      if (user) {
        token.sub = user.id
        token.email = user.email
        token.name = user.name
        token.role = (user as unknown as { role: string; rememberMe: boolean }).role
        const rememberMe = (user as unknown as { rememberMe: boolean }).rememberMe
        const role = (user as unknown as { role: string }).role

        let sessionDurationMs: number
        if (!rememberMe) {
          sessionDurationMs = 8 * 60 * 60 * 1000
        } else if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
          sessionDurationMs = 30 * 24 * 60 * 60 * 1000
        } else {
          sessionDurationMs = 90 * 24 * 60 * 60 * 1000
        }

        token.sessionExpiry = Date.now() + sessionDurationMs
        token.accountCheckedAt = Date.now()
        token.twoFactorEnabled = (user as { twoFactorEnabled?: boolean }).twoFactorEnabled ?? false
        token.twoFactorVerified = (user as { twoFactorVerified?: boolean }).twoFactorVerified ?? false
      }

      // session.update() from the 2FA pages is only a refresh signal: the client payload
      // is attacker-controlled, so the 2FA state is re-read from the DB and from the signed
      // device cookie, which the /api/auth/2fa/* routes only set after a valid TOTP code.
      if (trigger === 'update' && updateData && token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { twoFactorEnabled: true, twoFactorSecret: true },
        })
        const trustToken = (await cookies()).get(TRUST_COOKIE)?.value
        token.twoFactorEnabled = dbUser?.twoFactorEnabled ?? false
        token.twoFactorVerified = !!dbUser?.twoFactorEnabled
          && isTrustTokenValid(trustToken, token.sub, dbUser.twoFactorSecret)
      }

      if (token.sessionExpiry && Date.now() > token.sessionExpiry) {
        return null
      }

      if (token.sub && Date.now() - (token.accountCheckedAt ?? 0) > ACCOUNT_RECHECK_MS) {
        if (!await isAccountUsableById(token.sub)) return null
        // An admin whose 2FA was reset (new device) loses the verified state of older sessions.
        if (isAdminRole(token.role) && token.twoFactorVerified) {
          const tfa = await prisma.user.findUnique({ where: { id: token.sub }, select: { twoFactorEnabled: true } })
          if (!tfa?.twoFactorEnabled) {
            token.twoFactorEnabled = false
            token.twoFactorVerified = false
          }
        }
        token.accountCheckedAt = Date.now()
      }

      return token
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
        session.user.role = token.role as string
        session.user.twoFactorEnabled = token.twoFactorEnabled ?? false
        session.user.twoFactorVerified = token.twoFactorVerified ?? false
      }
      return session
    },
  },
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  trustHost: true,
}

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
