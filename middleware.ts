import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_PATHS = ['/','/products','/inventory','/billing','/analytics','/ai-insights','/profile','/settings']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Only protect app routes (not api or static)
  if (!PROTECTED_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next()
  }

  const token = req.cookies.get('aiventory_token')?.value
  if (!token) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // Server-side validate token via internal verify route
  try {
    const verifyUrl = new URL('/api/auth/verify', req.url)
    const res = await fetch(verifyUrl.toString(), {
      method: 'GET',
      headers: { cookie: req.headers.get('cookie') || '' },
      cache: 'no-store',
    })

    if (res.status !== 200) {
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
  } catch (e) {
    // On error, redirect to login to enforce fresh auth
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
