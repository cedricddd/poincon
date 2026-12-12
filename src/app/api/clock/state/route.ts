import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getClockState } from '@/lib/clock-state'

// Initial state of the employee clock screen in one round trip: sites, work codes, leave today,
// today's records, meal break and the week's hours.
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const state = await getClockState(session.user.id)
    if (!state) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    return NextResponse.json(state)
  } catch (error) {
    console.error('Clock state error:', error)
    return NextResponse.json({ error: 'Failed to load clock state' }, { status: 500 })
  }
}
