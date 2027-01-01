import bcrypt from 'bcryptjs'

// A refused sign-in must take the same time whether the email exists or not, otherwise the
// response time tells which emails have an account. Stored hashes use cost 10 or 12, so one
// dummy hash cannot match them all: every failure also waits until a common minimum.
export const FAILED_LOGIN_MIN_MS = 800

const DUMMY_HASH = bcrypt.hashSync('no-account', 10)

/** Compares the password, doing the same kind of work when there is no account or no password. */
export async function checkPassword(password: string, hash: string | null | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash || DUMMY_HASH)
  return !!hash && matches
}

/** Waits until FAILED_LOGIN_MIN_MS have passed since `startedAt` (from performance.now()). */
export async function padFailedLogin(startedAt: number): Promise<void> {
  const left = FAILED_LOGIN_MIN_MS - (performance.now() - startedAt)
  if (left > 0) await new Promise(resolve => setTimeout(resolve, left))
}
