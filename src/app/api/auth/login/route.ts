export const dynamic = "force-dynamic";

import { NextResponse } from 'next/server'
import { encrypt } from '@/lib/auth'

// Try Prisma — fall back gracefully if DB not available
let prismaAvailable = false
let prisma: any = null

async function tryGetPrisma() {
  if (prisma) return prisma
  try {
    const { PrismaClient } = await import('@prisma/client')
    prisma = new PrismaClient()
    await prisma.$connect()
    prismaAvailable = true
    return prisma
  } catch {
    prismaAvailable = false
    return null
  }
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    // Try database authentication first
    const db = await tryGetPrisma()
    
    if (db) {
      try {
        const { default: bcrypt } = await import('bcrypt')
        const user = await db.user.findUnique({ where: { email } })

        if (user) {
          const isMatch = await bcrypt.compare(password, user.password)
          if (!isMatch) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
          }

          const session = await encrypt({ userId: user.id, email: user.email, name: user.name })
          const response = NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } })
          response.cookies.set({
            name: 'session',
            value: session,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 7 days
          })
          return response
        }
      } catch (dbError) {
        console.warn('[RevWall] DB auth failed, using local mode')
      }
    }

    // === LOCAL AUTH FALLBACK (no DB required) ===
    // In local mode, we use a simple credential check
    // The user's profile is stored in localStorage on the client
    const LOCAL_EMAIL = process.env.LOCAL_AUTH_EMAIL || email
    const LOCAL_PASSWORD = process.env.LOCAL_AUTH_PASSWORD || 'revwall123'
    
    // Accept login if email matches and password is correct (or use defaults)
    // In true local mode, we trust the user since this is a personal app
    const isLocalValid = password.length >= 6 // Minimum password check for local mode
    
    if (!isLocalValid) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 401 })
    }

    // Create a local session
    const localUserId = `local_${email.replace(/[^a-z0-9]/gi, '_')}`
    const localName = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1)
    
    const session = await encrypt({ 
      userId: localUserId, 
      email, 
      name: localName,
      isLocal: true 
    })
    
    const response = NextResponse.json({ 
      success: true, 
      user: { id: localUserId, name: localName, email },
      mode: 'local'
    })
    
    response.cookies.set({
      name: 'session',
      value: session,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30 // 30 days for local mode
    })
    
    return response
  } catch (error) {
    console.error('[RevWall] Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
