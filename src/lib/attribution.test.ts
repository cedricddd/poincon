import { describe, it, expect } from 'vitest'
import { attributionFromLanding, sanitizeAttribution, describeAttribution } from '@/lib/attribution'

describe('attributionFromLanding', () => {
  it('records a Google Ads click without keeping the click id', () => {
    const a = attributionFromLanding('https://pointon.be/fr?gclid=abc123&utm_source=google&utm_medium=cpc', 'https://www.google.be/')
    expect(a).toEqual({
      landingPath: '/fr',
      utmSource: 'google',
      utmMedium: 'cpc',
      adClick: 'google',
      referrerHost: 'www.google.be',
    })
    expect(JSON.stringify(a)).not.toContain('abc123')
  })

  it('recognises gbraid/wbraid as Google and msclkid as Microsoft', () => {
    expect(attributionFromLanding('https://pointon.be/fr?wbraid=x', '')?.adClick).toBe('google')
    expect(attributionFromLanding('https://pointon.be/fr?msclkid=x', '')?.adClick).toBe('microsoft')
  })

  it('keeps an organic search referrer', () => {
    expect(attributionFromLanding('https://pointon.be/fr/blog/pointeuse-biometrique-belgique', 'https://www.google.com/')).toEqual({
      landingPath: '/fr/blog/pointeuse-biometrique-belgique',
      referrerHost: 'www.google.com',
    })
  })

  it('ignores our own site as referrer, with or without www', () => {
    expect(attributionFromLanding('https://pointon.be/fr/signup', 'https://www.pointon.be/fr')?.referrerHost).toBeUndefined()
  })

  it('returns null for an unparsable URL', () => {
    expect(attributionFromLanding('not a url', '')).toBeNull()
  })
})

describe('sanitizeAttribution', () => {
  it('drops unknown keys, bad ad networks and foreign landing paths', () => {
    expect(
      sanitizeAttribution({ utmSource: 'newsletter', adClick: 'evil', landingPath: 'https://evil.example', gclid: 'x', extra: 1 })
    ).toEqual({ utmSource: 'newsletter' })
  })

  it('truncates long values and strips control characters', () => {
    const a = sanitizeAttribution({ utmCampaign: `a\u0000b${'c'.repeat(200)}` })
    expect(a?.utmCampaign).toHaveLength(100)
    expect(a?.utmCampaign?.startsWith('abc')).toBe(true)
  })

  it('returns null for non-objects and empty objects', () => {
    expect(sanitizeAttribution(null)).toBeNull()
    expect(sanitizeAttribution('google')).toBeNull()
    expect(sanitizeAttribution(['x'])).toBeNull()
    expect(sanitizeAttribution({ utmSource: '   ' })).toBeNull()
  })
})

describe('describeAttribution', () => {
  it('summarises an ad click', () => {
    expect(describeAttribution({ adClick: 'google', referrerHost: 'www.google.be', landingPath: '/fr' })).toBe(
      'Google Ads · www.google.be · /fr'
    )
  })

  it('says direct when nothing identifies the source', () => {
    expect(describeAttribution({ landingPath: '/fr' })).toBe('direct · /fr')
    expect(describeAttribution(null)).toBe('direct / inconnue')
  })
})
