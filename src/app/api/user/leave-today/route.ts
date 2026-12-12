import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { findApprovedLeaveOn } from "@/lib/leave-today"
import { serializeLeave } from "@/lib/clock-state"

// Approved leave covering today (Brussels), so the clock screen can say "on leave" instead
// of asking to clock in. Informational only: clocking in stays allowed.
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({ leave: serializeLeave(await findApprovedLeaveOn(session.user.id)) })
}
