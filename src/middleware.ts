import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from './lib/auth'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isPublicRoute = ['/login', '/register', '/api/auth/login', '/api/auth/register'].includes(path)
  
  // Exclude static files and API routes (except auth) from redirect logic
  if (path.startsWith('/_next') || path.match(/\.(png|jpg|jpeg|svg|ico|woff|woff2)$/)) {
    return NextResponse.next()
  }

  const cookie = request.cookies.get('session')?.value
  let session = null
  if (cookie) {
    try { session = await decrypt(cookie) } catch (e) { }
  }

  if (path.startsWith('/api') && !path.startsWith('/api/auth')) {
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.next()
  }

  if (!isPublicRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.nextUrl))
  }

  if (isPublicRoute && session) {
    return NextResponse.redirect(new URL('/', request.nextUrl))
  }

  return NextResponse.next()
}
