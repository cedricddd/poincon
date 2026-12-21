import { describe, it, expect } from 'vitest'
import { buildCSP } from '@/lib/csp'

function directive(csp: string, name: string): string[] {
  const found = csp.split('; ').find((d) => d.startsWith(`${name} `))
  return found ? found.split(' ').slice(1) : []
}

describe('buildCSP (production)', () => {
  const csp = buildCSP('NONCE', false)

  it('keeps the nonce + strict-dynamic script policy', () => {
    expect(directive(csp, 'script-src')).toEqual(expect.arrayContaining(["'nonce-NONCE'", "'strict-dynamic'"]))
    expect(directive(csp, 'script-src')).not.toContain("'unsafe-inline'")
  })

  it.each(['img-src', 'connect-src'])('lets %s reach the Google Ads conversion endpoints', (name) => {
    expect(directive(csp, name)).toEqual(
      expect.arrayContaining([
        'https://www.googleadservices.com',
        'https://googleads.g.doubleclick.net',
        'https://www.google.com',
        'https://www.google.be',
      ])
    )
  })

  it('allows the PostHog replay blob worker without opening connect-src to PostHog', () => {
    expect(directive(csp, 'worker-src')).toEqual(["'self'", 'blob:'])
    expect(csp).not.toContain('posthog')
  })

  it('still forbids framing by other sites', () => {
    expect(directive(csp, 'frame-ancestors')).toEqual(["'self'"])
  })
})
