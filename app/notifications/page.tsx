'use client'

import { motion } from 'framer-motion'
import { Bell, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'

export default function NotificationsPage() {
  const { products } = useRealtimeInventory()

  const lowStock = products.filter((p) => p.stock <= p.min_stock)

  return (
    <div className="p-4 md:p-8 pb-24 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <Bell className="w-8 h-8 text-blue-400" />
          Alert Center
        </h1>
        <p className="text-zinc-400 mt-1">Real-time system warnings, stock reorders, and transactional logs.</p>
      </div>

      <div className="space-y-4">
        {lowStock.map((prod) => (
          <motion.div 
            key={prod.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-5 rounded-2xl border border-red-500/20 bg-red-500/5 flex items-start gap-4"
          >
            <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold">Low stock critical shift alert</h4>
              <p className="text-sm text-zinc-400 mt-1">
                The product <strong>{prod.name}</strong> has a current inventory stock count of {prod.stock} which is below threshold {prod.min_stock}. Immediate reorder operations recommended.
              </p>
            </div>
          </motion.div>
        ))}

        {lowStock.length === 0 && (
          <div className="glass-panel p-12 text-center text-zinc-500 space-y-3">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="font-semibold text-white">No Critical Stock Alerts</h4>
            <p className="text-xs text-zinc-400">All inventory items are currently stacked above minimum stock values.</p>
          </div>
        )}
      </div>
    </div>
  )
}
