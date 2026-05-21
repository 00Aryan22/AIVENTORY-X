'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { getStockStatusLabel, getStockStatusColor, formatCurrency } from '@/lib/utils'
import { Search, Plus, Minus, FileSpreadsheet, RotateCcw } from 'lucide-react'

export default function InventoryPage() {
  const { products, logs, adjustStock, loading, refresh } = useRealtimeInventory()
  const [search, setSearch] = useState('')
  
  // Quick Adjust Modal State
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustNotes, setAdjustNotes] = useState('')
  const [action, setAction] = useState<'add' | 'remove'>('add')

  const filteredProducts = products.filter((p) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase())) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProduct || !adjustQty) return

    const qty = parseInt(adjustQty)
    const factor = action === 'add' ? qty : -qty

    await adjustStock(selectedProduct.id, factor, adjustNotes)
    setSelectedProduct(null)
    setAdjustQty('')
    setAdjustNotes('')
  }

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Realtime Stocks</h1>
          <p className="text-zinc-400 mt-1">Multi-user synced warehouse control board and reorder alerts.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={refresh}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-all text-zinc-300"
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Stock
          </button>
          <button className="glass-button flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Excel Export
          </button>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="glass-panel p-4 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search warehouse categories, skus, names..." 
            className="w-full glass-input pl-10"
          />
        </div>
      </div>

      {/* Live Sync Table Grid */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/20 text-zinc-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Product / SKU</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">Cost Asset</th>
                <th className="p-4 font-medium">Price Tag</th>
                <th className="p-4 font-medium">Total Qty</th>
                <th className="p-4 font-medium">Warehouse Status</th>
                <th className="p-4 font-medium text-right">Adjustment Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredProducts.map((p, idx) => {
                const status = p.stock === 0 ? 'out_of_stock' : p.stock <= p.min_stock ? 'low_stock' : 'in_stock'
                return (
                  <motion.tr 
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-semibold text-white">{p.name}</div>
                      <div className="text-zinc-500 text-xs mt-0.5">{p.sku}</div>
                    </td>
                    <td className="p-4 text-zinc-400">{p.category}</td>
                    <td className="p-4 text-zinc-300">{formatCurrency(p.cost_price || p.price * 0.7)}</td>
                    <td className="p-4 text-zinc-300">{formatCurrency(p.price)}</td>
                    <td className="p-4 text-white font-medium">{p.stock} units</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStockStatusColor(status)}`}>
                        {getStockStatusLabel(status)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setSelectedProduct(p)}
                        className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 text-xs font-semibold transition-all"
                      >
                        Stock Adjust
                      </button>
                    </td>
                  </motion.tr>
                )
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    No matching warehouse assets currently loaded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Floating Sheet Dialog */}
      {selectedProduct && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="glass-panel p-8 rounded-3xl max-w-sm w-full space-y-6">
            <div>
              <h3 className="text-xl font-bold text-white">Adjust Warehouse Stock</h3>
              <p className="text-xs text-zinc-400 mt-1">Product: {selectedProduct.name} (Stock: {selectedProduct.stock})</p>
            </div>

            <form onSubmit={handleAdjust} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button 
                  type="button"
                  onClick={() => setAction('add')}
                  className={`py-2.5 rounded-xl border font-semibold flex items-center justify-center gap-1 transition-all ${
                    action === 'add' 
                      ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                      : 'bg-white/5 border-white/5 text-zinc-400'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  RESTOCK
                </button>
                <button 
                  type="button"
                  onClick={() => setAction('remove')}
                  className={`py-2.5 rounded-xl border font-semibold flex items-center justify-center gap-1 transition-all ${
                    action === 'remove' 
                      ? 'bg-red-500/10 border-red-500/50 text-red-400' 
                      : 'bg-white/5 border-white/5 text-zinc-400'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                  DAMAGE / LOSS
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Shift Quantity</label>
                <input 
                  type="number" 
                  required
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="10" 
                  className="w-full glass-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Auditor Notes</label>
                <input 
                  type="text" 
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="Restocked from supplier shipment" 
                  className="w-full glass-input"
                />
              </div>

              <div className="flex gap-3 mt-4 pt-2">
                <button 
                  type="button" 
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 glass-input py-3 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 glass-button"
                >
                  Save Shift
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}
    </div>
  )
}
