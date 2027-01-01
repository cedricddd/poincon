import { isValidDateParam } from '@/lib/clock'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { isAdminRole } from '@/lib/roles'
import { companyHasAddon } from '@/lib/plan'
import { runReportAnalysis, type ReportGroupBy } from '@/lib/reportAnalysis'
import { NextRequest, NextResponse } from 'next/server'

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id) return null
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  return isAdminRole(user?.role) ? session : null
}

async function getCompanyId(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { companyId: true } })
  if (user?.companyId) return user.companyId
  const company = await prisma.company.findFirst({ where: { adminId: userId }, select: { id: true } })
  return company?.id ?? null
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const companyId = await getCompanyId(session.user.id)
  if (!companyId) return NextResponse.json({ error: 'No company' }, { status: 400 })

  if (!await companyHasAddon(companyId, 'addon_custom_reports')) {
    return NextResponse.json({ error: 'Add-on Rapports custom requis', addon: 'addon_custom_reports' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const from = searchParams.get('from')
  const to = searchParams.get('to')
  if (!isValidDateParam(from) || !isValidDateParam(to)) {
    return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  }
  const teamId = searchParams.get('teamId')
  const groupBy = (searchParams.get('groupBy') ?? 'employee') as ReportGroupBy

  if (!from || !to) return NextResponse.json({ error: 'from et to requis' }, { status: 400 })

  const rows = await runReportAnalysis({ companyId, from, to, teamId, groupBy })
  const teams = await prisma.team.findMany({ where: { companyId }, select: { id: true, name: true }, orderBy: { name: 'asc' } })
  const employees = await prisma.user.findMany({
    where: { companyId, deletedAt: null },
    select: { id: true, name: true, email: true },
  })

  return NextResponse.json({ rows, teams, employees: employees.map(u => ({ id: u.id, name: u.name ?? u.email })) })
}
