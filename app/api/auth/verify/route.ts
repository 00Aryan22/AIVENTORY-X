import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || ''
    const match = cookieHeader.match(/aiventory_token=([^;]+)/)
    const token = match ? match[1] : undefined
    if (!token) return NextResponse.json({ ok: false }, { status: 401 })

    // Validate token with Supabase server client
    try {
      const result = await supabaseServer.auth.getUser(token)
      // supabaseServer.auth.getUser may return { data: { user }, error }
      // or { data: user, error } depending on client version; normalize below.
      const data: any = (result && (result as any).data) || result
      const error = result && (result as any).error
      if (error) return NextResponse.json({ ok: false, error: error.message || String(error) }, { status: 401 })
      const user = data.user || data
      return NextResponse.json({ ok: true, user }, { status: 200 })
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 })
    }
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 })
  }
}
