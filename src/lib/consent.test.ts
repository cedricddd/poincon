import { describe, it, expect } from 'vitest'
import { CONSENT_STORAGE_KEY, hasConsent, readConsent } from '@/lib/consent'

const storage = (values: Record<string, string>) => ({ getItem: (k: string) => values[k] ?? null })

describe('consent', () => {
  it('reads the current answer', () => {
    expect(readConsent(storage({ [CONSENT_STORAGE_KEY]: 'accepted' }))).toBe('accepted')
    expect(hasConsent(storage({ [CONSENT_STORAGE_KEY]: 'refused' }))).toBe(false)
  })

  it('ignores answers given on the v2 notice, which did not cover audience measurement', () => {
    const v2 = storage({ pp_cookie_consent_v2: 'accepted' })
    expect(readConsent(v2)).toBeNull()
    expect(hasConsent(v2)).toBe(false)
  })

  it('treats an unknown value as no answer', () => {
    expect(readConsent(storage({ [CONSENT_STORAGE_KEY]: 'yes' }))).toBeNull()
  })
})
