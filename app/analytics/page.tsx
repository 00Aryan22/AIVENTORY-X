"use client"

import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { Download, RefreshCw, BarChart3, TrendingUp, DollarSign } from 'lucide-react'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { formatCurrency, CATEGORIES } from '@/lib/utils'

const AnalyticsChartsClient = dynamic(() => import('@/components/AnalyticsChartsClient'), { ssr: false })
const PieChartClient = dynamic(() => import('@/components/PieChartClient'), { ssr: false })

const monthlyRevenue = [
  { name: 'Jan', revenue: 140000, expenses: 90000 },
  { name: 'Feb', revenue: 180000, expenses: 110000 },
  { name: 'Mar', revenue: 160000, expenses: 98000 },
  { name: 'Apr', revenue: 210000, expenses: 135000 },
  { name: 'May', revenue: 240000, expenses: 150000 },
  { name: 'Jun', revenue: 290000, expenses: 180000 },
]

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b']

export default function AnalyticsPage() {
  const { products, loading, refresh } = useRealtimeInventory()

  // Dynamic calculations based on real product list
  const categoryTotals: { [key: string]: number } = {}
  products.forEach((p) => {
    categoryTotals[p.category] = (categoryTotals[p.category] || 0) + (p.price * p.stock)
  })

  const categoryBreakdown = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value
  })).slice(0, 5)

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Predictive Analytics & Charts</h1>
          <p className="text-zinc-400 mt-1">Deep margin analyses, stock value charts, and dynamic revenue forecasts.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={refresh}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-all text-zinc-300"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Charts
          </button>
          <button className="glass-button flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Audit Sheets
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card flex flex-col min-h-[400px]"
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Income vs Operating Expenses</h3>
            <p className="text-xs text-zinc-400 mt-0.5">Comprehensive audit trail of cashflow operations</p>
          </div>
          <div className="flex-1 w-full h-[300px]">
            <AnalyticsChartsClient data={monthlyRevenue} />
          </div>
        </motion.div>

        {/* Dynamic Category Asset Spread */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card flex flex-col min-h-[400px]"
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Dynamic Asset Value Spread</h3>
            <p className="text-xs text-zinc-400 mt-0.5">Total stock capital distributed by categories</p>
          </div>
            <div className="flex-1 w-full h-[300px] flex items-center justify-center">
            {categoryBreakdown.length > 0 ? (
              <PieChartClient data={categoryBreakdown} colors={COLORS} />
            ) : (
              <div className="text-zinc-500 text-sm">No asset variables to calculate yet.</div>
            )}
          </div>
          <div className="flex justify-center flex-wrap gap-4 mt-4">
            {categoryBreakdown.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-xs text-zinc-400">{entry.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
