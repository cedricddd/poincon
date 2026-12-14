// Origins the Google Ads conversion and conversion-linker tags talk to, per
// https://developers.google.com/tag-platform/security/guides/csp.
// The country-specific google.<TLD> host cannot be wildcarded in CSP, so list
// the countries our visitors actually come from (Search Console: BE, FR, NL, LU, DE).
const GOOGLE_COUNTRY_HOSTS = ['be', 'fr', 'nl', 'lu', 'de'].map((tld) => `https://www.google.${tld}`)

export const GOOGLE_ADS_HOSTS = [
  'https://www.googletagmanager.com',
  'https://www.googleadservices.com',
  'https://googleads.g.doubleclick.net',
  'https://pagead2.googlesyndication.com',
  'https://www.google.com',
  ...GOOGLE_COUNTRY_HOSTS,
]

const SENTRY_HOSTS = ['https://*.sentry.io', 'https://*.ingest.sentry.io', 'https://*.ingest.de.sentry.io']
const GOOGLE_ANALYTICS_HOSTS = ['https://www.google-analytics.com', 'https://*.g.doubleclick.net']

export function buildCSP(nonce: string, isDev = process.env.NODE_ENV !== 'production'): string {
  const googleAds = GOOGLE_ADS_HOSTS.join(' ')
  return [
    "default-src 'self'",
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com https://www.googleadservices.com https://www.google.com`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${googleAds} ${GOOGLE_ANALYTICS_HOSTS.join(' ')}`,
    "font-src 'self'",
    [
      "connect-src 'self'",
      ...SENTRY_HOSTS,
      googleAds,
      ...GOOGLE_ANALYTICS_HOSTS,
      'https://*.google.com',
      'https://ad.doubleclick.net',
    ].join(' '),
    // PostHog session replay compresses recordings in a blob: worker. Its
    // scripts and events go through the same-origin /relay-ph relay (proxy), so
    // script-src and connect-src need no PostHog host.
    "worker-src 'self' blob:",
    'frame-src https://www.googletagmanager.com',
    "frame-ancestors 'self'",
  ].join('; ')
}
