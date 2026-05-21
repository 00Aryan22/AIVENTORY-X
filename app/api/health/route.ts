import { NextResponse } from 'next/server'
import { withErrorHandling, ok } from '@/lib/serverHelpers'

export async function GET() {
  const result = await withErrorHandling(async () => ({ status: 'ok', timestamp: Date.now() }))
  return NextResponse.json(result)
}
