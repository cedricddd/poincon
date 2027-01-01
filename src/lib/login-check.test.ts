import { afterEach, describe, expect, it, vi } from 'vitest'
import bcrypt from 'bcryptjs'
import { checkPassword, padFailedLogin, FAILED_LOGIN_MIN_MS } from './login-check'

describe('checkPassword', () => {
  it('accepts the right password only', async () => {
    const hash = bcrypt.hashSync('right', 4)
    expect(await checkPassword('right', hash)).toBe(true)
    expect(await checkPassword('wrong', hash)).toBe(false)
  })

  it('still runs bcrypt, and refuses, without an account or a password', async () => {
    const compare = vi.spyOn(bcrypt, 'compare')
    expect(await checkPassword('no-account', undefined)).toBe(false)
    expect(await checkPassword('no-account', null)).toBe(false)
    expect(compare).toHaveBeenCalledTimes(2)
    compare.mockRestore()
  })
})

describe('padFailedLogin', () => {
  afterEach(() => { vi.useRealTimers() })

  it('waits for the time left before the minimum', async () => {
    vi.useFakeTimers()
    let done = false
    const startedAt = performance.now()
    await vi.advanceTimersByTimeAsync(300)
    const wait = padFailedLogin(startedAt).then(() => { done = true })
    await vi.advanceTimersByTimeAsync(FAILED_LOGIN_MIN_MS - 301)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await wait
    expect(done).toBe(true)
  })
})
