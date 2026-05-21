"use client"

import { motion } from 'framer-motion'
import { 
  TrendingUp, Users, Package, DollarSign, Activity, 
  Sparkles, Bell, ArrowUpRight, ShoppingCart, RefreshCw
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { formatCurrency, formatNumber } from '@/lib/utils'

const AreaChartClient = dynamic(() => import('@/components/AreaChartClient'), { ssr: false })

const salesData = [
  { name: 'Mon', revenue: 42000, profit: 24000 },
  { name: 'Tue', revenue: 38000, profit: 19000 },
  { name: 'Wed', revenue: 54000, profit: 32000 },
  { name: 'Thu', revenue: 47000, profit: 28000 },
  { name: 'Fri', revenue: 68000, profit: 41000 },
  { name: 'Sat', revenue: 82000, profit: 54000 },
  { name: 'Sun', revenue: 75000, profit: 48000 },
]

export default function Dashboard() {
  const { products, logs, loading, refresh } = useRealtimeInventory()

  // Calculate Metrics
  const totalProducts = products.length
  const totalStock = products.reduce((acc, p) => acc + p.stock, 0)
  const totalValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0)
  const lowStockProducts = products.filter((p) => p.stock <= p.min_stock)
  
  const stats = [
    { title: 'Inventory Value', value: formatCurrency(totalValue), change: '+18.2%', icon: DollarSign, color: 'text-blue-400' },
    { title: 'Total Products', value: totalProducts.toString(), change: '+4.5%', icon: Package, color: 'text-purple-400' },
    { title: 'Total Stock Units', value: formatNumber(totalStock), change: '+12.3%', icon: Activity, color: 'text-emerald-400' },
    { title: 'Low Stock Alerts', value: lowStockProducts.length.toString(), change: 'Critical', icon: Bell, color: 'text-red-400' },
  ]

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            AIVENTORY X
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-medium">Realtime Active</span>
          </h1>
          <p className="text-zinc-400 mt-1">SaaS-grade AI-powered product ecosystem metrics.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={refresh}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-all text-zinc-300"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sync
          </button>
          <button className="glass-button flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Download Summary
          </button>
        </div>
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-zinc-400">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-white mt-2">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={stat.title.includes('Low') ? 'text-red-400' : 'text-emerald-400'}>
                  {stat.change}
                </span>
                <span className="text-zinc-500 ml-2">realtime sync status</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Analytics Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card min-h-[400px] flex flex-col"
        >
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-white">Live Sales Activity</h3>
              <p className="text-sm text-zinc-400">Weekly system generated volume & revenue metrics</p>
            </div>
          </div>
          <div className="flex-1 w-full h-[300px]">
            <AreaChartClient data={salesData} />
          </div>
        </motion.div>

        {/* AI Insight Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card flex flex-col"
        >
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              AI Insights Feed
            </h3>
          </div>
          <div className="flex-1 flex flex-col gap-4">
            {lowStockProducts.slice(0, 3).map((prod) => (
              <div key={prod.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 shrink-0 border border-red-500/20">
                  <Package className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">Reorder Alert: {prod.name}</p>
                  <p className="text-xs text-zinc-400 mt-1">Stock is {prod.stock} / Threshold is {prod.min_stock}</p>
                </div>
              </div>
            ))}
            
            {lowStockProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center flex-1 text-center py-6">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20 mb-3">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="font-medium text-white">All Systems Optimized</h4>
                <p className="text-xs text-zinc-400 mt-1 px-4">All stocks are perfectly configured above threshold levels.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Logs Table / Audit Trail */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div>
            <h3 className="text-lg font-semibold text-white">Realtime Audit Trail</h3>
            <p className="text-sm text-zinc-400">Audits logs, sales adjustments, and CRUD history</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-black/20 text-zinc-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Product ID / Name</th>
                <th className="p-4 font-medium">Adjustment Action</th>
                <th className="p-4 font-medium">Qty Shift</th>
                <th className="p-4 font-medium">New Stock Status</th>
                <th className="p-4 font-medium">Time Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium text-white">{log.product_name || log.product_id}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      log.action === 'sale' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      log.action === 'add' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {log.action.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-300">{log.quantity} units</td>
                  <td className="p-4 text-zinc-300">{log.new_stock} units</td>
                  <td className="p-4 text-zinc-500">{new Date(log.created_at).toLocaleTimeString()}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    No logs or audit trail entries generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
