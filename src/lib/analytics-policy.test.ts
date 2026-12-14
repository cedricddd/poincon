import { describe, it, expect } from 'vitest'
import { canTrack, canRecordReplay, stripLocale } from '@/lib/analytics-policy'

describe('stripLocale', () => {
  it('removes the locale prefix only', () => {
    expect(stripLocale('/fr/admin/dashboard')).toBe('/admin/dashboard')
    expect(stripLocale('/nl')).toBe('/')
    expect(stripLocale('/frites')).toBe('/frites')
  })
})

describe('canTrack', () => {
  it('tracks anonymous visitors, admins and managers', () => {
    expect(canTrack(null, '/fr')).toBe(true)
    expect(canTrack('ADMIN', '/fr/admin/dashboard')).toBe(true)
    expect(canTrack('MANAGER', '/nl/manager/dashboard')).toBe(true)
  })

  it('never tracks employees or Pointon staff, wherever they are', () => {
    expect(canTrack('EMPLOYEE', '/fr/app')).toBe(false)
    expect(canTrack('EMPLOYEE', '/fr')).toBe(false)
    expect(canTrack('SUPER_ADMIN', '/fr/admin/dashboard')).toBe(false)
  })

  it('never tracks the kiosk, QR and employee invitation screens', () => {
    expect(canTrack(null, '/fr/kiosk/abc')).toBe(false)
    expect(canTrack(null, '/de/qr')).toBe(false)
    expect(canTrack(null, '/fr/set-password')).toBe(false)
    expect(canTrack('ADMIN', '/fr/kiosk/abc')).toBe(false)
    expect(canTrack(null, '/fr/qrcode-page')).toBe(true)
  })
})

describe('canRecordReplay', () => {
  it('records the public site for anonymous visitors only', () => {
    expect(canRecordReplay(null, '/fr/pricing')).toBe(true)
    expect(canRecordReplay('ADMIN', '/fr/pricing')).toBe(false)
  })

  it('records signup and the admin onboarding', () => {
    expect(canRecordReplay(null, '/fr/signup')).toBe(true)
    expect(canRecordReplay('ADMIN', '/fr/admin/onboarding')).toBe(true)
  })

  it('never records the app screens holding employee data', () => {
    expect(canRecordReplay('ADMIN', '/fr/admin/dashboard/users')).toBe(false)
    expect(canRecordReplay('MANAGER', '/fr/manager/dashboard')).toBe(false)
    expect(canRecordReplay(null, '/fr/app')).toBe(false)
    expect(canRecordReplay(null, '/fr/kiosk/abc')).toBe(false)
  })
})
