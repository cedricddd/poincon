import { auth } from '@/auth'
import { loadWeekly } from '@/lib/clock-state'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    return NextResponse.json(await loadWeekly(session.user.id))
  } catch (error) {
    console.error('Weekly stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch weekly stats' }, { status: 500 })
  }
}
