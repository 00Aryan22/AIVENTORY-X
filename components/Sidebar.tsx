'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, Receipt, LineChart, Settings, Sparkles, LogOut, Bell, User } from 'lucide-react'
import { motion } from 'framer-motion'

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Products', href: '/products', icon: Package },
  { name: 'Inventory', href: '/inventory', icon: Package },
  { name: 'Billing', href: '/billing', icon: Receipt },
  { name: 'Analytics', href: '/analytics', icon: LineChart },
  { name: 'AI Insights', href: '/ai-insights', icon: Sparkles },
  { name: 'Notifications', href: '/notifications', icon: Bell },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()

  if (pathname === '/login' || pathname === '/register') return null

  return (
    <div className="w-64 h-full glass-panel flex flex-col hidden md:flex border-r border-white/5 z-50 relative">
      <div className="h-20 flex items-center px-8 border-b border-white/5">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600 tracking-tight">
          AIVENTORY X
        </h1>
      </div>
      
      <div className="flex-1 py-6 flex flex-col gap-1.5 px-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <Link key={item.name} href={item.href} className="relative group">
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white/10 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`relative flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 ${
                isActive ? 'text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}>
                <Icon className="w-4.5 h-4.5 mr-3" />
                <span className="font-medium text-sm">{item.name}</span>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="p-4 border-t border-white/5 mt-auto">
        <button className="flex items-center w-full px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-all text-sm font-medium">
          <LogOut className="w-4.5 h-4.5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  )
}
