'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product, InventoryLog } from '@/lib/types'
import toast from 'react-hot-toast'
import { sanitize } from '@/lib/security'
import { safeInsert, safeUpdate } from '@/lib/supabaseHelpers'

export function useRealtimeInventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [logs, setLogs] = useState<InventoryLog[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch initial products and inventory logs
  const fetchInventory = async () => {
    try {
      setLoading(true)
      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('*')
        .order('name', { ascending: true })

      if (prodError) throw prodError

      const { data: logData, error: logError } = await supabase
        .from('inventory_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (logError) throw logError

      setProducts(prodData || [])
      setLogs(logData || [])
    } catch (err: any) {
      console.error('Error fetching inventory:', err)
      toast.error('Failed to sync inventory: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()

    // 1. Subscribe to REALTIME product changes
    const productChannel = supabase
      .channel('realtime_products')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload: any) => {
          const { eventType, new: newRecord, old: oldRecord } = payload

          if (eventType === 'INSERT') {
            setProducts((prev) => [...prev, newRecord as Product].sort((a, b) => a.name.localeCompare(b.name)))
            toast.success(`Product ${(newRecord as Product).name} added by another user!`)
          } else if (eventType === 'UPDATE') {
            setProducts((prev) =>
              prev.map((p) => (p.id === newRecord.id ? (newRecord as Product) : p))
            )
            // Trigger alerts for low stock in real time
            const updatedProduct = newRecord as Product
            if (updatedProduct.stock <= updatedProduct.min_stock && updatedProduct.stock > 0) {
              toast.error(`Low Stock Alert: ${updatedProduct.name} only has ${updatedProduct.stock} left!`, {
                duration: 6000
              })
            } else if (updatedProduct.stock === 0) {
              toast.error(`Out of Stock: ${updatedProduct.name} is completely out of stock!`, {
                duration: 8000
              })
            }
          } else if (eventType === 'DELETE') {
            setProducts((prev) => prev.filter((p) => p.id !== oldRecord.id))
          }
        }
      )
      .subscribe()

    // 2. Subscribe to REALTIME inventory logs changes
    const logsChannel = supabase
      .channel('realtime_logs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'inventory_logs' },
        (payload: any) => {
          const newLog = payload.new as InventoryLog
          setLogs((prev) => [newLog, ...prev.slice(0, 9)])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(productChannel)
      supabase.removeChannel(logsChannel)
    }
  }, [])

  // Action: Adjust stock manually
  const adjustStock = async (productId: string, quantity: number, notes?: string) => {
    try {
      const product = products.find((p) => p.id === productId)
      if (!product) throw new Error('Product not found')

      const newStock = product.stock + quantity
      if (newStock < 0) throw new Error('Cannot reduce stock below 0')

      // Update product with retry wrapper
      await safeUpdate('products', { stock: newStock, updated_at: new Date().toISOString() }, { column: 'id', value: productId })

      // Log the action with sanitized notes
      await safeInsert('inventory_logs', {
        product_id: productId,
        product_name: product.name,
        action: quantity > 0 ? 'add' : 'remove',
        quantity: Math.abs(quantity),
        previous_stock: product.stock,
        new_stock: newStock,
        notes: sanitize(notes) || 'Manual adjustment',
      })

      toast.success('Stock adjusted successfully!')
      fetchInventory()
    } catch (err: any) {
      toast.error('Adjustment failed: ' + err.message)
    }
  }

  return {
    products,
    logs,
    loading,
    refresh: fetchInventory,
    adjustStock,
  }
}
