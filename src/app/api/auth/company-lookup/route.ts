import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// Name and logo of the signed-in user's own company, kept by the login page on a remembered
// device. Never look a company up from an email here: without a session, that tells anyone
// which emails have an account and where their owner works.
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json(null, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      companyMember: { select: { name: true, logoUrl: true } },
      company: { select: { name: true, logoUrl: true } },
    },
  })

  const company = user?.companyMember ?? user?.company
  return NextResponse.json(company ? { name: company.name, logoUrl: company.logoUrl } : null)
}
