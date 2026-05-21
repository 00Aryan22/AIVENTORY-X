'use client'

import { Bell, Search, Menu, User } from 'lucide-react'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()
  if (pathname === '/login' || pathname === '/register') return null

  return (
    <header className="h-20 glass-panel border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-40 bg-[#030712]/70">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all">
          <Menu className="w-6 h-6" />
        </button>
        <div className="relative hidden sm:block w-96">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search inventory, orders..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2.5 text-zinc-400 hover:text-white rounded-xl hover:bg-white/5 transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#030712]"></span>
        </button>
        
        <div className="h-8 w-px bg-white/10 mx-2"></div>
        
        <button className="flex items-center gap-3 p-1.5 pr-4 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg">
            AD
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium text-white leading-none mb-1">Admin User</p>
            <p className="text-xs text-zinc-400 leading-none">admin@aiventory.com</p>
          </div>
        </button>
      </div>
    </header>
  )
}
