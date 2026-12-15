// Cookie consent shared by the banner and every tag that depends on it.
//
// v3: consent now also covers Pointon's own audience measurement (PostHog, EU).
// Answers given on the v2 notice (Google Ads only) do not cover it and must be
// asked again, so v2 is deliberately not read.
export const CONSENT_STORAGE_KEY = 'pp_cookie_consent_v3'
export const CONSENT_CHANGED_EVENT = 'pp-cookie-consent-changed'

export type ConsentChoice = 'accepted' | 'refused'

export function readConsent(storage: Pick<Storage, 'getItem'> = localStorage): ConsentChoice | null {
  const value = storage.getItem(CONSENT_STORAGE_KEY)
  return value === 'accepted' || value === 'refused' ? value : null
}

export function hasConsent(storage: Pick<Storage, 'getItem'> = localStorage): boolean {
  return readConsent(storage) === 'accepted'
}

export function saveConsent(choice: ConsentChoice): void {
  localStorage.setItem(CONSENT_STORAGE_KEY, choice)
  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT))
}

/** Calls `listener` whenever the visitor answers the banner. Returns the unsubscribe function. */
export function onConsentChange(listener: () => void): () => void {
  window.addEventListener(CONSENT_CHANGED_EVENT, listener)
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, listener)
}
