import { NextResponse } from 'next/server'
import { requireAdminWithCompany } from '@/lib/admin-security'
import { prisma } from '@/lib/prisma'
import { trackForCompany } from '@/lib/analytics'

export async function POST() {
  const auth = await requireAdminWithCompany()
  if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.company.update({
    where: { id: auth.admin.companyId },
    data: { onboardingCompleted: true },
  })
  trackForCompany(auth.admin.companyId, 'onboarding_completed')

  return NextResponse.json({ ok: true })
}
