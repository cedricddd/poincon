import { describe, expect, it } from 'vitest'
import { parseRememberedCompany } from './remembered-company'

describe('parseRememberedCompany', () => {
  it('reads a saved company', () => {
    expect(parseRememberedCompany('{"name":"Alpha","logoUrl":"/uploads/logos/a.png"}')).toEqual({ name: 'Alpha', logoUrl: '/uploads/logos/a.png' })
  })
  it('drops a logo that is not served by the app', () => {
    expect(parseRememberedCompany('{"name":"Alpha","logoUrl":"https://x.test/a.png"}')).toEqual({ name: 'Alpha', logoUrl: null })
  })
  it('ignores missing or malformed values', () => {
    for (const raw of [null, '', 'oops', 'null', '{}', '{"name":1}']) expect(parseRememberedCompany(raw)).toBeNull()
  })
})
