export const dynamic = "force-dynamic";

import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    
    // Parse strings to numbers to prevent Prisma strict typing errors
    const size = parseFloat(body.size)
    const entry = parseFloat(body.entry)
    const exit = body.exit ? parseFloat(body.exit) : null
    const pnl = body.pnl ? parseFloat(body.pnl) : null
    
    if (isNaN(size) || isNaN(entry)) {
      return NextResponse.json({ error: 'Invalid numbers provided for size or entry.' }, { status: 400 })
    }

    const trade = await prisma.trade.create({
      data: {
        userId: session.userId,
        accountId: body.accountId,
        pair: body.pair,
        direction: body.direction,
        size: size,
        entry: entry,
        exit: exit,
        pnl: pnl,
        date: new Date(body.date),
        tags: []
      }
    })

    revalidatePath('/trading')
    revalidatePath('/dashboard')
    revalidatePath('/')
    return NextResponse.json({ success: true, trade })
  } catch (error: any) {
    console.error('Error creating trade:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}

