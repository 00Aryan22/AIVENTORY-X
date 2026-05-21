"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Trash2, Edit3, Image, Barcode, QrCode } from 'lucide-react'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { useProducts } from '@/hooks/useProducts'
import { formatCurrency, CATEGORIES } from '@/lib/utils'

export default function ProductsPage() {
  const { products, refresh } = useRealtimeInventory()
  const { createProduct, deleteProduct, loading, uploadProductImage } = useProducts()

  // Form State
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Electronics')
  const [price, setPrice] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [stock, setStock] = useState('')
  const [minStock, setMinStock] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  // Search & Filter State
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !price || !stock) return

    const productData = {
      name,
      category,
      price: parseFloat(price),
      cost_price: costPrice ? parseFloat(costPrice) : undefined,
      stock: parseInt(stock),
      min_stock: minStock ? parseInt(minStock) : undefined,
      description,
      image_url: imagePreview || undefined,
    }

    const success = await createProduct(productData)
    if (success) {
      setName('')
      setPrice('')
      setCostPrice('')
      setStock('')
      setMinStock('')
      setDescription('')
      setImageFile(null)
      setImagePreview(null)
      refresh()
    }
  }

  const fileInputRef = React.createRef<HTMLInputElement>()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setImagePreview(String(reader.result))
    reader.readAsDataURL(file)
    // Upload immediately
    const url = await uploadProductImage(file)
    if (url) setImagePreview(url)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    const success = await deleteProduct(id)
    if (success) refresh()
  }

  // Filter Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
    const matchesCategory = selectedCategory === '' || p.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Advanced Products Hub</h1>
        <p className="text-zinc-400 mt-1">Manage global product inventory entries, SKU generations, and barcode setups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CRUD Creation Panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 self-start">
          <h3 className="text-lg font-semibold text-white mb-2">Create Product</h3>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Product Title</label>
              <input 
                type="text" 
                required 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full glass-input" 
                placeholder="iPhone 15 Pro Max" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass-input py-3.5 bg-black/40 text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-zinc-950 text-white">{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Stock Qty</label>
                <input 
                  type="number" 
                  required 
                  value={stock} 
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full glass-input" 
                  placeholder="25" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Price (INR)</label>
                <input 
                  type="number" 
                  required 
                  value={price} 
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full glass-input" 
                  placeholder="139900" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Cost (INR)</label>
                <input 
                  type="number" 
                  value={costPrice} 
                  onChange={(e) => setCostPrice(e.target.value)}
                  className="w-full glass-input" 
                  placeholder="110000" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Min Alert Threshold</label>
                <input 
                  type="number" 
                  value={minStock} 
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full glass-input" 
                  placeholder="5" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Image Asset</label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="glass-input flex items-center gap-2 px-3 py-2 text-zinc-400">
                    <Image className="w-4 h-4" />
                    Upload
                  </button>
                  {imagePreview && (
                    <img src={imagePreview} alt="preview" className="w-12 h-12 rounded-md object-cover border border-white/5" />
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Product Description</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                className="w-full glass-input min-h-[80px] resize-none" 
                placeholder="A17 Pro chip, Titanium build..." 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full glass-button mt-2"
            >
              {loading ? 'Creating...' : 'Register Product'}
            </button>
          </form>
        </div>

        {/* Dynamic Product Grid */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters Bar */}
          <div className="glass-panel p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:flex-1">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by SKU, name..." 
                className="w-full glass-input pl-10"
              />
            </div>
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-48 glass-input py-3.5 bg-black/40 text-white"
            >
              <option value="" className="bg-zinc-950 text-white">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-zinc-950 text-white">{c}</option>
              ))}
            </select>
          </div>

          {/* List display */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map((p, idx) => (
              <motion.div 
                key={p.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card relative overflow-hidden group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-white text-lg">{p.name}</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">{p.category}</p>
                  </div>
                  <button 
                    onClick={() => handleDelete(p.id)}
                    className="text-zinc-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-sm border-t border-white/5 pt-4">
                  <div>
                    <span className="text-zinc-500 text-xs block">Unit Price</span>
                    <span className="text-white font-medium">{formatCurrency(p.price)}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-xs block">Current Stock</span>
                    <span className={`font-semibold ${p.stock <= p.min_stock ? 'text-red-400' : 'text-emerald-400'}`}>
                      {p.stock} units
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  {p.barcode && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer text-xs">
                      <Barcode className="w-4 h-4" />
                      <span>Barcode</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer text-xs">
                    <QrCode className="w-4 h-4" />
                    <span>QR Code</span>
                  </div>
                </div>
              </motion.div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-2 glass-panel p-8 text-center text-zinc-500">
                No inventory matches found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
