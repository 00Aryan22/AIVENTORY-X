import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Sidebar from '@/components/Sidebar'
import Navbar from '@/components/Navbar'
import ErrorBoundary from '@/components/ErrorBoundary'
import NetworkStatus from '@/components/NetworkStatus'
import ServiceWorkerStatus from '@/components/ServiceWorkerStatus'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AIVENTORY X',
  description: 'AI-Powered Inventory & Billing Ecosystem',
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="apple-touch-icon" href="/icon.png" />
        <meta name="theme-color" content="#030712" />
      </head>
      <body className={inter.className}>
        <div className="flex h-screen overflow-hidden bg-[#030712] text-white">
          <Sidebar />
          <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <Navbar />
            <main className="w-full">
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
            </main>
          </div>
        </div>
        <NetworkStatus />
        <ServiceWorkerStatus />
        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#18181b',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
          }
        }} />
      </body>
    </html>
  )
}
