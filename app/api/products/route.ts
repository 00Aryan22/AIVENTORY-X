import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'
import { withErrorHandling, ok, fail } from '@/lib/serverHelpers'
import { validateCsrf } from '@/lib/csrf'

export async function POST(req: Request) {
  const result = await withErrorHandling(async () => {
    // CSRF token validation: header vs cookie
    const cookieHeader = req.headers.get('cookie') || ''
    const match = cookieHeader.match(/aiventory_csrf=([^;]+)/)
    const cookieToken = match ? match[1] : undefined
    const headerToken = req.headers.get('x-csrf-token') || undefined
    if (!validateCsrf(headerToken, cookieToken)) {
      throw new Error('Invalid CSRF token')
    }

    const body = await req.json()
    // Basic validation
    if (!body.name || !body.price) return NextResponse.json(fail('Missing required fields'), { status: 422 })

    const payload = {
      name: body.name,
      category: body.category || 'Other',
      price: body.price,
      cost_price: body.cost_price || 0,
      stock: body.stock || 0,
      min_stock: body.min_stock || 5,
      sku: body.sku || null,
      barcode: body.barcode || null,
      description: body.description || '',
      image_url: body.image_url || '',
      is_active: true,
      user_id: body.user_id || null,
    }

    const { data, error } = await supabaseServer.from('products').insert([payload]).select()
    if (error) throw error
    return data[0]
  })

  return NextResponse.json(result)
}
