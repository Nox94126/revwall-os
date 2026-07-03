export const dynamic = "force-dynamic";

import { NextResponse } from 'next/server'
import { encrypt } from '@/lib/auth'

let prisma: import('@prisma/client').PrismaClient | null = null

async function tryGetPrisma() {
  if (prisma) return prisma
  try {
    const { PrismaClient } = await import('@prisma/client')
    const client = new PrismaClient()
    await client.$connect()
    prisma = client
    return client
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = await tryGetPrisma()
    if (!db) {
      return NextResponse.json(
        {
          error: 'Registration requires a database connection. Use login in local mode, or configure DATABASE_URL.',
          mode: 'local',
        },
        { status: 503 }
      )
    }

    const { default: bcrypt } = await import('bcrypt')
    const existingUser = await db.user.findUnique({ where: { email } })

    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await db.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        settings: { create: { theme: 'dark' } },
      },
    })

    const session = await encrypt({ userId: user.id, email: user.email, name: user.name })

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    })
    response.cookies.set({
      name: 'session',
      value: session,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return response
  } catch (error) {
    console.error('[RevWall] Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
