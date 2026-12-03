import { NextRequest, NextResponse } from 'next/server'
import { requireAdminWithCompany } from '@/lib/admin-security'
import { getCompanyPlan, planCanAccess } from '@/lib/plan'
import { prisma } from '@/lib/prisma'
import { logAudit } from '@/lib/audit'
import { clientIp } from '@/lib/client-ip'

export async function GET() {
  const auth = await requireAdminWithCompany()
  if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const plan = await getCompanyPlan(auth.admin.companyId)
  const company = await prisma.company.findUnique({
    where: { id: auth.admin.companyId },
    select: { qrAccountOnly: true, clockOnSiteOnly: true },
  })
  return NextResponse.json({
    hasAccess: planCanAccess(plan, 'kiosk'),
    qrAccountOnly: company?.qrAccountOnly ?? false,
    clockOnSiteOnly: company?.clockOnSiteOnly ?? false,
  })
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminWithCompany()
  if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const plan = await getCompanyPlan(auth.admin.companyId)
  if (!planCanAccess(plan, 'kiosk')) return NextResponse.json({ error: 'Plan insuffisant' }, { status: 403 })

  const body = await req.json()
  const data: { qrAccountOnly?: boolean; clockOnSiteOnly?: boolean } = {}
  if (typeof body.qrAccountOnly === 'boolean') data.qrAccountOnly = body.qrAccountOnly
  if (typeof body.clockOnSiteOnly === 'boolean') data.clockOnSiteOnly = body.clockOnSiteOnly
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Aucun champ à mettre à jour' }, { status: 400 })
  }

  const select = { qrAccountOnly: true, clockOnSiteOnly: true }
  const before = await prisma.company.findUnique({ where: { id: auth.admin.companyId }, select })

  const company = await prisma.company.update({
    where: { id: auth.admin.companyId },
    data,
    select,
  })

  await logAudit({
    userId: auth.admin.id,
    action: 'settings_change',
    resource: 'company',
    resourceId: auth.admin.companyId,
    changes: { before, after: company },
    ipAddress: clientIp(req.headers),
  })

  return NextResponse.json(company)
}
