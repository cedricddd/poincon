import { describe, it, expect } from 'vitest'
import { isPostHogRelayPath, postHogRequestHeaders, postHogTarget } from '@/lib/posthog-relay'

describe('isPostHogRelayPath', () => {
  it('matches the relay only', () => {
    expect(isPostHogRelayPath('/relay-ph/e/')).toBe(true)
    expect(isPostHogRelayPath('/relay-phone')).toBe(false)
    expect(isPostHogRelayPath('/fr/relay-ph/e/')).toBe(false)
  })
})

describe('postHogTarget', () => {
  it('sends events to the EU ingestion host, keeping path and query', () => {
    expect(postHogTarget(new URL('https://pointon.be/relay-ph/e/?ip=0&ver=1')).href)
      .toBe('https://eu.i.posthog.com/e/?ip=0&ver=1')
  })

  it('sends SDK assets to the EU assets host', () => {
    expect(postHogTarget(new URL('https://pointon.be/relay-ph/static/recorder.js?v=1')).href)
      .toBe('https://eu-assets.i.posthog.com/static/recorder.js?v=1')
    expect(postHogTarget(new URL('https://pointon.be/relay-ph/array/phc_x/config.js')).host)
      .toBe('eu-assets.i.posthog.com')
  })
})

describe('postHogRequestHeaders', () => {
  it('never forwards the session cookie or another credential', () => {
    const h = postHogRequestHeaders(
      new Headers({
        cookie: 'authjs.session-token=secret',
        authorization: 'Bearer eyJsession',
        'content-type': 'text/plain',
      }),
      'eu.i.posthog.com',
    )
    expect(h.get('cookie')).toBeNull()
    expect(h.get('authorization')).toBeNull()
    expect(h.get('host')).toBe('eu.i.posthog.com')
    expect(h.get('content-type')).toBe('text/plain')
  })

  it('keeps a PostHog project key', () => {
    const h = postHogRequestHeaders(new Headers({ authorization: 'Bearer phc_abc' }), 'eu.i.posthog.com')
    expect(h.get('authorization')).toBe('Bearer phc_abc')
  })
})
