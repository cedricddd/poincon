// Who and what Pointon's own audience measurement may look at.
//
// Measured: anonymous visitors of the public site, and the customers who run
// Pointon for their company (ADMIN, MANAGER). Never measured: employees — their
// data belongs to their employer, Pointon has no business profiling them for
// itself — nor the shared kiosk / QR screens they clock on, nor Pointon staff.

import { routing } from '@/i18n/routing'

const TRACKED_ROLES = new Set(['ADMIN', 'MANAGER'])

// Screens used by employees (or by nobody yet identified who could be one).
const NEVER_TRACKED_PATHS = ['/kiosk', '/qr', '/set-password', '/super-admin']

// Session replay only where no employee data is on screen.
const REPLAY_PATHS = ['/signup', '/admin/onboarding']

const LOCALE_PREFIX = new RegExp(`^/(${routing.locales.join('|')})(?=/|$)`)

export function stripLocale(pathname: string): string {
  return pathname.replace(LOCALE_PREFIX, '') || '/'
}

function startsWithAny(path: string, prefixes: string[]): boolean {
  return prefixes.some((p) => path === p || path.startsWith(`${p}/`))
}

/** `role` is the signed-in user's role, or null for an anonymous visitor. */
export function canTrack(role: string | null, pathname: string): boolean {
  if (role !== null && !TRACKED_ROLES.has(role)) return false
  return !startsWithAny(stripLocale(pathname), NEVER_TRACKED_PATHS)
}

/** Replay of the public site (anonymous only), the signup form and the admin onboarding. */
export function canRecordReplay(role: string | null, pathname: string): boolean {
  if (!canTrack(role, pathname)) return false
  const path = stripLocale(pathname)
  if (startsWithAny(path, REPLAY_PATHS)) return true
  // Public pages, as long as nobody is signed in: a signed-in customer browsing
  // the site is not worth a recording of their session.
  return role === null && !startsWithAny(path, ['/admin', '/manager', '/app', '/2fa'])
}
