export const dynamic = "force-dynamic";

import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getSession } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { habitId, date, completed } = await request.json()
  
  try {
    const log = await prisma.habitLog.upsert({
      where: {
        habitId_date: {
          habitId,
          date: new Date(date)
        }
      },
      update: {
        completed
      },
      create: {
        habitId,
        date: new Date(date),
        completed
      }
    })
    
    return NextResponse.json({ success: true, log })
  } catch (e) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}

