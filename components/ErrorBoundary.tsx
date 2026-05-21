"use client"

import React from 'react'
import toast from 'react-hot-toast'
import Link from 'next/link'

type Props = { children: React.ReactNode }
type State = { hasError: boolean; error?: Error }

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: any) {
    // Log and surface toast for UX
    // eslint-disable-next-line no-console
    console.error('Unhandled client error:', error, info)
    toast.error('An unexpected error occurred')
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="max-w-xl w-full p-6 rounded-xl glass-panel border border-white/5 text-center">
            <h2 className="text-lg font-semibold text-white mb-2">Something went wrong</h2>
            <p className="text-sm text-zinc-400 mb-4">The application encountered an error. You can reload or go back to the homepage.</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => location.reload()} className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Reload</button>
              <Link href="/" className="px-4 py-2 rounded border border-white/10">Home</Link>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
