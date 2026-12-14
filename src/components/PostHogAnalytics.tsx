'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import type { PostHog } from 'posthog-js'
import { hasConsent, onConsentChange } from '@/lib/consent'
import { canRecordReplay, canTrack } from '@/lib/analytics-policy'

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
// Same-origin relay (next.config.js rewrites): no third-party host in the CSP
// and the visitor's browser never talks to PostHog directly.
const RELAY_PATH = '/relay-ph'

interface Viewer {
  id: string
  role: string
}

// Started only once the visitor has accepted the banner: a visitor who refuses
// gets no PostHog cookie, no storage and no request (checked in the browser).
let client: PostHog | null = null
let loading: Promise<PostHog> | null = null

function load(): Promise<PostHog> {
  loading ??= import('posthog-js').then(({ default: posthog }) => {
    posthog.init(POSTHOG_KEY as string, {
      api_host: RELAY_PATH,
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      person_profiles: 'identified_only',
      capture_pageview: 'history_change',
      // Replays are started per screen by apply() below, never by default.
      disable_session_recording: true,
      session_recording: { maskAllInputs: true, maskTextSelector: '*' },
      mask_personal_data_properties: true,
      disable_surveys: true,
      disable_conversations: true,
      disable_product_tours: true,
    })
    client = posthog
    return posthog
  })
  return loading
}

function apply(posthog: PostHog, viewer: Viewer | null, pathname: string) {
  const role = viewer?.role ?? null

  if (!canTrack(role, pathname)) {
    posthog.stopSessionRecording()
    if (!posthog.has_opted_out_capturing()) posthog.opt_out_capturing()
    return
  }

  if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing()

  if (viewer) {
    // No e-mail, no name: the id and role are enough to follow a customer;
    // company and plan are added by the server-side events.
    if (posthog.get_distinct_id() !== viewer.id) posthog.identify(viewer.id, { role })
  } else if (posthog.get_property('$user_state') === 'identified') {
    posthog.reset() // signed out since the last visit
  }

  if (canRecordReplay(role, pathname)) posthog.startSessionRecording()
  else posthog.stopSessionRecording()
}

export function PostHogAnalytics({ viewerId, viewerRole }: { viewerId?: string; viewerRole?: string }) {
  const pathname = usePathname()

  useEffect(() => {
    if (!POSTHOG_KEY) return
    const viewer: Viewer | null = viewerId && viewerRole ? { id: viewerId, role: viewerRole } : null

    let cancelled = false
    const sync = () => {
      if (!hasConsent()) {
        // Consent withdrawn (or never given): stop everything already running.
        if (client) {
          client.stopSessionRecording()
          client.opt_out_capturing()
          client.reset()
        }
        return
      }
      // Do not even load the SDK on screens that are never measured.
      if (!client && !canTrack(viewer?.role ?? null, pathname)) return
      load().then((posthog) => {
        if (!cancelled) apply(posthog, viewer, pathname)
      })
    }

    sync()
    const unsubscribe = onConsentChange(sync)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [viewerId, viewerRole, pathname])

  return null
}
