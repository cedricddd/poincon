import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { isAdminRole } from '@/lib/roles'
import { brusselsMidnightFromDateString, brusselsDayOffset, isValidDateParam } from '@/lib/clock'
import { NextRequest, NextResponse } from 'next/server'

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id) return null
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  return isAdminRole(user?.role) ? session : null
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { companyId: true },
  })
  if (!admin?.companyId) return NextResponse.json({ error: 'Company not found' }, { status: 400 })

  const url = new URL(req.url)
  const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1') || 1)
  const limit = Math.min(100, parseInt(url.searchParams.get('limit') ?? '50') || 50)
  const skip = (page - 1) * limit

  const userId = url.searchParams.get('userId') ?? undefined
  const action = url.searchParams.get('action') ?? undefined
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  if (!isValidDateParam(from) || !isValidDateParam(to)) {
    return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  }

  const where: any = {
    user: {
      companyId: admin.companyId,
    },
  }
  if (userId) where.userId = userId
  if (action) where.action = action
  if (from || to) {
    where.createdAt = {}
    if (from) where.createdAt.gte = brusselsMidnightFromDateString(from)
    if (to) where.createdAt.lt = brusselsDayOffset(brusselsMidnightFromDateString(to), 1)
  }

  // Readable names for the ids stored in `changes` (site, work code) — this company's only.
  const [logs, total, sites, workModes] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
    prisma.site.findMany({ where: { companyId: admin.companyId }, select: { id: true, name: true } }),
    prisma.workMode.findMany({ where: { companyId: admin.companyId }, select: { id: true, code: true, label: true } }),
  ])

  return NextResponse.json({
    logs,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    labels: {
      sites: Object.fromEntries(sites.map(s => [s.id, s.name])),
      workModes: Object.fromEntries(workModes.map(m => [m.id, `${m.code} · ${m.label}`])),
    },
  })
}
