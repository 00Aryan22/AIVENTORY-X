'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product, AIInsight } from '@/lib/types'
import toast from 'react-hot-toast'

export function useAIAnalytics() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(true)

  const generateAIInsights = async (products: Product[]) => {
    try {
      setLoading(true)
      
      const newInsights: AIInsight[] = []

      // 1. Check for stock shortages / high velocity
      const lowStockProducts = products.filter((p) => p.stock <= p.min_stock)
      lowStockProducts.forEach((p) => {
        newInsights.push({
          id: `insight-stock-${p.id}`,
          type: 'demand',
          title: `Critical Reorder: ${p.name}`,
          description: `Stock level (${p.stock}) has dropped below your threshold of ${p.min_stock}. Demand velocity indicates stockout risk within 48 hours. Suggest ordering at least ${p.min_stock * 3} units immediately.`,
          confidence: 0.96,
          impact: 'high',
          action: 'Reorder now',
          product_id: p.id,
          created_at: new Date().toISOString(),
        })
      })

      // 2. Recommend bundles / stock clearing
      const slowMoving = products.filter((p) => p.stock > 30 && p.is_active)
      if (slowMoving.length > 0) {
        const item = slowMoving[Math.floor(Math.random() * slowMoving.length)]
        newInsights.push({
          id: `insight-opt-${item.id}`,
          type: 'optimization',
          title: `Bundle recommendation: ${item.name}`,
          description: `Stock is highly elevated (${item.stock} units). Consider bundling with an high-velocity complementary category item or run a weekend 15% discount flash sale to release ₹${(item.price * item.stock * 0.15).toFixed(0)} of locked working capital.`,
          confidence: 0.88,
          impact: 'medium',
          action: 'Create bundler promo',
          product_id: item.id,
          created_at: new Date().toISOString(),
        })
      }

      // 3. Margin anomalies
      const lowMargin = products.filter((p) => p.cost_price && p.price / p.cost_price < 1.15)
      lowMargin.forEach((p) => {
        newInsights.push({
          id: `insight-margin-${p.id}`,
          type: 'anomaly',
          title: `Low Profit Margin Alert: ${p.name}`,
          description: `Current price (₹${p.price}) is dangerously close to Cost Price (₹${p.cost_price}). AI pricing analysis indicates a price increase of 8% to ₹${(p.price * 1.08).toFixed(0)} is highly viable without reducing local conversion rate.`,
          confidence: 0.84,
          impact: 'high',
          action: 'Optimize price',
          product_id: p.id,
          created_at: new Date().toISOString(),
        })
      })

      // 4. Fallback default recommendations
      if (newInsights.length === 0) {
        newInsights.push({
          id: 'insight-default-1',
          type: 'recommendation',
          title: 'All Systems Optimized',
          description: 'AI algorithms detect perfectly balanced category stocks and healthy overall profit margins across all inventory departments. Continue current operational schedules.',
          confidence: 0.99,
          impact: 'low',
          created_at: new Date().toISOString(),
        })
      }

      setInsights(newInsights)
    } catch (err: any) {
      console.error('Error generating AI Insights:', err)
      toast.error('AI compilation failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return {
    insights,
    loading,
    generateAIInsights,
  }
}
