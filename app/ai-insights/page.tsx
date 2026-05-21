'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, RefreshCw } from 'lucide-react'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { useAIAnalytics } from '@/hooks/useAIAnalytics'

export default function AIInsightsPage() {
  const { products } = useRealtimeInventory()
  const { insights, loading, generateAIInsights } = useAIAnalytics()

  useEffect(() => {
    if (products.length > 0) {
      generateAIInsights(products)
    }
  }, [products])

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-400" />
            AI Predictive Insights
          </h1>
          <p className="text-zinc-400 mt-1">Predictive models scanning profit lines, inventory thresholds, and asset margins.</p>
        </div>
        <button
          onClick={() => generateAIInsights(products)}
          className="glass-button flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 border-none"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Recalculate Models
        </button>
      </div>

      {/* Grid displays */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights.map((insight, i) => {
          const Icon = insight.type === 'demand' ? TrendingUp : insight.type === 'anomaly' ? AlertTriangle : Lightbulb
          const colorClass = insight.type === 'demand'
            ? 'text-emerald-400 bg-emerald-400/10 border-emerald-500/20'
            : insight.type === 'anomaly'
              ? 'text-amber-400 bg-amber-400/10 border-amber-500/20'
              : 'text-blue-400 bg-blue-400/10 border-blue-500/20'
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card flex flex-col justify-between"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl border shrink-0 ${colorClass}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{insight.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {insight.description}
                  </p>
                </div>
              </div>
              {insight.action && (
                <div className="mt-6">
                  <button className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all border ${colorClass} hover:brightness-110`}>
                    {insight.action}
                  </button>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
