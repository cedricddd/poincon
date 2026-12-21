// Same-origin relay for PostHog (EU cloud), run from the proxy.
//
// The browser only ever talks to pointon.be, so the CSP needs no PostHog host
// and ad blockers do not skew the numbers. Done in the proxy rather than with
// next.config.js rewrites because an external rewrite forwards every request
// header, the NextAuth session cookie included: here cookies and any credential
// other than a PostHog project key are stripped before the request leaves.

export const POSTHOG_RELAY_PATH = '/relay-ph'

const INGEST_HOST = 'eu.i.posthog.com'
const ASSETS_HOST = 'eu-assets.i.posthog.com'

export function isPostHogRelayPath(pathname: string): boolean {
  return pathname === POSTHOG_RELAY_PATH || pathname.startsWith(`${POSTHOG_RELAY_PATH}/`)
}

/** Where a relayed request goes: assets (SDK extensions) and ingestion live on two hosts. */
export function postHogTarget(url: URL): URL {
  const path = url.pathname.slice(POSTHOG_RELAY_PATH.length) || '/'
  const host = path.startsWith('/static/') || path.startsWith('/array/') ? ASSETS_HOST : INGEST_HOST
  return new URL(`https://${host}${path}${url.search}`)
}

/** The visitor's request headers, minus anything that could identify them to PostHog beyond the event itself. */
export function postHogRequestHeaders(incoming: Headers, targetHost: string): Headers {
  const headers = new Headers(incoming)
  headers.set('host', targetHost)
  headers.delete('cookie')
  // PostHog SDKs authenticate with a public project key (phc_), or phs_/phx_.
  if (!/^Bearer ph[csx]_/.test(headers.get('authorization') ?? '')) headers.delete('authorization')
  return headers
}
