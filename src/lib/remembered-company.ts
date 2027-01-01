export interface RememberedCompany {
  name: string
  logoUrl: string | null
}

/** Reads the company saved on this device by the login page; null when absent or malformed. */
export function parseRememberedCompany(raw: string | null): RememberedCompany | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    if (typeof value?.name !== 'string' || !value.name) return null
    // Logos are uploaded files served by the app: anything else would break next/image.
    const logoUrl = typeof value.logoUrl === 'string' && value.logoUrl.startsWith('/') ? value.logoUrl : null
    return { name: value.name, logoUrl }
  } catch {
    return null
  }
}
