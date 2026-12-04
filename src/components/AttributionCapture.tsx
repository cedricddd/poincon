'use client'

import { useEffect } from 'react'
import { captureLandingAttribution } from '@/lib/attribution'

// Remembers (in memory only) how the visitor reached the site, so a later
// signup can say whether it came from an ad, a search engine or a referrer.
export function AttributionCapture() {
  useEffect(() => {
    captureLandingAttribution()
  }, [])
  return null
}
