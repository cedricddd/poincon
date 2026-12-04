// Where a signup came from: UTM parameters, ad click type, referring site and
// landing page. Read from the landing URL and document.referrer only — nothing
// is written to the visitor's device, so no cookie consent is involved. The raw
// ad click id is never kept: we only record that the visit came from an ad.

export type AdNetwork = 'google' | 'microsoft'

export interface SignupAttribution {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  adClick?: AdNetwork
  referrerHost?: string
  landingPath?: string
}

const MAX_LENGTH = 100

const UTM_PARAMS = {
  utmSource: 'utm_source',
  utmMedium: 'utm_medium',
  utmCampaign: 'utm_campaign',
  utmTerm: 'utm_term',
} as const

const AD_CLICK_PARAMS: Record<string, AdNetwork> = {
  gclid: 'google',
  gbraid: 'google',
  wbraid: 'google',
  msclkid: 'microsoft',
}

function clean(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  // eslint-disable-next-line no-control-regex
  const trimmed = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_LENGTH)
  return trimmed || undefined
}

function isOwnHost(host: string, ownHost: string): boolean {
  const bare = (h: string) => h.toLowerCase().replace(/^www\./, '')
  return bare(host) === bare(ownHost)
}

function compact(attribution: SignupAttribution): SignupAttribution | null {
  const entries = Object.entries(attribution).filter(([, v]) => v !== undefined)
  return entries.length ? (Object.fromEntries(entries) as SignupAttribution) : null
}

/** Builds the attribution of a landing visit from its URL and referrer. */
export function attributionFromLanding(href: string, referrer: string): SignupAttribution | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }

  const attribution: SignupAttribution = { landingPath: clean(url.pathname) }
  for (const [key, param] of Object.entries(UTM_PARAMS)) {
    attribution[key as keyof typeof UTM_PARAMS] = clean(url.searchParams.get(param))
  }
  for (const [param, network] of Object.entries(AD_CLICK_PARAMS)) {
    if (url.searchParams.get(param)) {
      attribution.adClick = network
      break
    }
  }

  if (referrer) {
    try {
      const host = new URL(referrer).hostname
      if (host && !isOwnHost(host, url.hostname)) attribution.referrerHost = clean(host)
    } catch {
      // unparsable referrer: ignore
    }
  }

  return compact(attribution)
}

/** Server-side: keeps only known keys with short, clean string values. */
export function sanitizeAttribution(input: unknown): SignupAttribution | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const raw = input as Record<string, unknown>

  const attribution: SignupAttribution = {
    utmSource: clean(raw.utmSource),
    utmMedium: clean(raw.utmMedium),
    utmCampaign: clean(raw.utmCampaign),
    utmTerm: clean(raw.utmTerm),
    adClick: raw.adClick === 'google' || raw.adClick === 'microsoft' ? raw.adClick : undefined,
    referrerHost: clean(raw.referrerHost),
  }
  const landingPath = clean(raw.landingPath)
  if (landingPath?.startsWith('/')) attribution.landingPath = landingPath

  return compact(attribution)
}

/** One-line human summary, e.g. "Google Ads · google.be · /fr/blog/x". */
export function describeAttribution(attribution: SignupAttribution | null): string {
  if (!attribution) return 'direct / inconnue'
  const parts: string[] = []
  if (attribution.adClick === 'google') parts.push('Google Ads')
  if (attribution.adClick === 'microsoft') parts.push('Microsoft Ads')
  const utm = [attribution.utmSource, attribution.utmMedium, attribution.utmCampaign].filter(Boolean).join(' / ')
  if (utm) parts.push(`utm: ${utm}`)
  if (attribution.referrerHost) parts.push(attribution.referrerHost)
  if (!attribution.adClick && !utm && !attribution.referrerHost) parts.push('direct')
  if (attribution.landingPath) parts.push(attribution.landingPath)
  return parts.join(' · ')
}

// Client-side store: captured once per page load, on the first page of the
// visit. The locale layout never remounts on client-side navigation, so the
// value survives the landing → /signup journey.
let landing: SignupAttribution | null | undefined

export function captureLandingAttribution(): void {
  if (landing !== undefined || typeof window === 'undefined') return
  landing = attributionFromLanding(window.location.href, document.referrer)
}

export function getLandingAttribution(): SignupAttribution | null {
  return landing ?? null
}
