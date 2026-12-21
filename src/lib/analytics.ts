// Server-side product events sent to PostHog (EU cloud).
//
// These are the business milestones of a customer company (signup, onboarding,
// first clock-in, invitations, subscription). They are sent from the server,
// nothing is stored on the visitor's device, so they do not depend on the
// cookie banner: legal basis is Pointon's legitimate interest in knowing how
// its customers use the service. The person is always the company's admin,
// never an employee, and no e-mail or name is ever sent.
//
// Disabled when POSTHOG_KEY is not set (dev, tests, CI). Never throws: an
// analytics problem must not break a signup or a clock-in.
import { PostHog } from 'posthog-node'
import { prisma } from '@/lib/prisma'

export type AnalyticsEvent =
  | 'account_signed_up'
  | 'onboarding_completed'
  | 'employee_invited'
  | 'first_clock_in'
  | 'subscription_started'
  | 'subscription_changed'
  | 'subscription_canceled' // cancellation scheduled (end of the paid period)
  | 'subscription_ended' // subscription gone, company back on FREE

type Properties = Record<string, string | number | boolean | null | undefined>

let client: PostHog | null | undefined

function getClient(): PostHog | null {
  if (client === undefined) {
    const key = process.env.POSTHOG_KEY
    client = key
      ? new PostHog(key, {
          host: 'https://eu.i.posthog.com',
          // Long-running container: send each event right away in the background.
          flushAt: 1,
          // Requests come from our server, so its location means nothing.
          disableGeoip: true,
        })
      : null
  }
  return client
}

export function analyticsEnabled(): boolean {
  return getClient() !== null
}

/** Sends `event` for `distinctId` (a user id). Fire-and-forget. */
export function track(distinctId: string, event: AnalyticsEvent, properties: Properties = {}, personProperties: Properties = {}): void {
  try {
    getClient()?.capture({
      distinctId,
      event,
      properties: Object.keys(personProperties).length ? { ...properties, $set: personProperties } : properties,
    })
  } catch (err) {
    console.warn('[analytics] capture failed', err)
  }
}

/** Sends `event` on behalf of a company, attributed to its admin, with its plan as context. Fire-and-forget. */
export function trackForCompany(companyId: string, event: AnalyticsEvent, properties: Properties = {}): void {
  if (!analyticsEnabled()) return
  prisma.company
    .findUnique({ where: { id: companyId }, select: { adminId: true, plan: { select: { name: true } } } })
    .then((company) => {
      if (!company?.adminId) return
      const plan = company.plan?.name ?? null
      track(company.adminId, event, { ...properties, companyId, plan }, { companyId, plan })
    })
    .catch((err) => console.warn('[analytics] company lookup failed', err))
}

/** Sends `first_clock_in` when `recordId` is the first clock record of the whole company. Fire-and-forget. */
export function trackFirstClockIn(companyId: string, recordId: string, channel: 'app' | 'kiosk' | 'qr'): void {
  if (!analyticsEnabled()) return
  prisma.clockRecord
    .findFirst({ where: { id: { not: recordId }, user: { companyId } }, select: { id: true } })
    .then((earlier) => {
      if (!earlier) trackForCompany(companyId, 'first_clock_in', { channel })
    })
    .catch((err) => console.warn('[analytics] first clock-in check failed', err))
}
