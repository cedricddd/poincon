import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getActiveWorkModes, isCompanyOnSiteOnly } from "@/lib/work-modes"

// Work codes the employee can pick at clock-in (empty without the work_rules flag),
// and whether the company only allows clocking through the kiosk / site QR.
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { companyId: true },
  })

  const modes = user?.companyId ? await getActiveWorkModes(user.companyId) : []
  const onSiteOnly = await isCompanyOnSiteOnly(user?.companyId)

  return NextResponse.json({
    onSiteOnly,
    modes: modes.map(m => ({
      id: m.id, code: m.code, label: m.label, isDefault: m.isDefault,
      requireOnSiteArrival: m.requireOnSiteArrival,
      requireOnSiteDeparture: m.requireOnSiteDeparture,
      arrivalLimit: m.blockArrivalAfterLatest ? m.latestClockTime : null,
    })),
  })
}
