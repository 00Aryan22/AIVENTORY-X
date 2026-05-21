"use client"

import Link from 'next/link'
import { useEffect } from 'react'

export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    // Log to console for diagnostics; in production send to remote logging
    // eslint-disable-next-line no-console
    console.error('GlobalError caught:', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#030712] text-white">
      <div className="max-w-xl w-full p-8 rounded-xl glass-panel border border-white/5">
        <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
        <p className="text-sm text-zinc-400 mb-4">An unexpected error occurred while rendering the application.</p>
        <details className="mb-4 text-xs text-zinc-500 bg-black/10 p-3 rounded">
          <summary className="cursor-pointer">Error details (expand)</summary>
          <pre className="whitespace-pre-wrap mt-2">{error?.message}</pre>
        </details>
        <div className="flex gap-3">
          <button onClick={() => location.reload()} className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Reload</button>
          <Link href="/" className="px-4 py-2 rounded border border-white/10">Go to Home</Link>
        </div>
      </div>
    </div>
  )
}
