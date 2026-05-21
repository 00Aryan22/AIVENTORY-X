import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'
import { createAuthSetCookie, createCsrfSetCookie } from '@/lib/authServer'

export async function POST(req: Request) {
  const body = await req.json()
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: 'Email and password are required' }, { status: 400 })
  }

  const { data, error } = await supabaseServer.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return NextResponse.json({ ok: false, error: error.message || String(error) }, { status: 401 })
  }

  const session = (data as any)?.session
  if (!session?.access_token) {
    return NextResponse.json({ ok: false, error: 'Failed to create session' }, { status: 500 })
  }

  const authCookie = createAuthSetCookie(session.access_token)
  const { cookie: csrfCookie } = createCsrfSetCookie()

  const response = NextResponse.json({ ok: true, user: session.user ?? null })
  response.headers.append('Set-Cookie', authCookie)
  response.headers.append('Set-Cookie', csrfCookie)

  return response
}
