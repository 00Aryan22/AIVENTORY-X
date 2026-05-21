'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/lib/types'
import { generateSKU, generateBarcode } from '@/lib/utils'
import toast from 'react-hot-toast'
import { safeInsert, safeUpdate } from '@/lib/supabaseHelpers'

export function useProducts() {
  const [loading, setLoading] = useState(false)

  const createProduct = async (productData: Partial<Product>) => {
    try {
      setLoading(true)
      const sku = productData.sku || generateSKU(productData.category || 'Other', productData.name || 'PROD')
      const barcode = productData.barcode || generateBarcode()

      const payload = {
        name: productData.name,
        category: productData.category,
        price: productData.price,
        cost_price: productData.cost_price || (productData.price ? productData.price * 0.7 : 0),
        stock: productData.stock || 0,
        min_stock: productData.min_stock || 5,
        sku,
        barcode,
        description: productData.description || '',
        image_url: productData.image_url || '',
        is_active: true,
      }

      const res = await safeInsert('products', payload)
      const data = res?.data || res?.data?.length ? res.data : null
      toast.success('Product created successfully!')
      // try to return first row
      if (Array.isArray(res?.data)) return res.data[0]
      return res?.data ?? null
    } catch (err: any) {
      toast.error('Failed to create product: ' + err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    try {
      setLoading(true)
      const res = await safeUpdate('products', { ...productData, updated_at: new Date().toISOString() }, { column: 'id', value: id })
      toast.success('Product updated successfully!')
      if (Array.isArray(res?.data)) return res.data[0]
      return res?.data ?? null
    } catch (err: any) {
      toast.error('Failed to update product: ' + err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (id: string) => {
    try {
      setLoading(true)
      const res = await supabase.from('products').delete().eq('id', id)
      if (res?.error) throw res.error
      toast.success('Product deleted successfully!')
      return true
    } catch (err: any) {
      toast.error('Failed to delete product: ' + err.message)
      return false
    } finally {
      setLoading(false)
    }
  }

  const uploadProductImage = async (file: File) => {
    try {
      setLoading(true)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `product-images/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('aiventory-bucket')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('aiventory-bucket').getPublicUrl(filePath)
      return data.publicUrl
    } catch (err: any) {
      toast.error('Image upload failed: ' + err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  }
}
