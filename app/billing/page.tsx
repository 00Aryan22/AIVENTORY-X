'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, ShoppingCart, Plus, Minus, CreditCard, QrCode, Trash2, Printer } from 'lucide-react'
import { useRealtimeInventory } from '@/hooks/useRealtimeInventory'
import { useAppStore } from '@/lib/store'
import { useBilling } from '@/hooks/useBilling'
import { formatCurrency } from '@/lib/utils'

export default function BillingPage() {
  const { products } = useRealtimeInventory()
  const { cart, addToCart, removeFromCart, updateCartQuantity, clearCart, cartTotal } = useAppStore()
  const { checkout, generateQRCode, printInvoice } = useBilling()

  // Checkout Form
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'qr'>('cash')

  // Search products inside billing
  const [search, setSearch] = useState('')
  const [checkoutResult, setCheckoutResult] = useState<any>(null)

  const activeProducts = products.filter((p) => p.is_active && p.stock > 0)
  const billingProducts = activeProducts.filter((p) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  )

  const handleCheckout = async () => {
    const order = await checkout(paymentMethod, {
      name: customerName || 'Walk-in Customer',
      phone: customerPhone,
      notes,
    })

    if (order) {
      setCheckoutResult(order)
      setCustomerName('')
      setCustomerPhone('')
      setNotes('')
    }
  }

  const subtotal = cartTotal()
  const tax = subtotal * 0.18 // 18% GST standard
  const total = subtotal + tax

  return (
    <div className="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Point of Sale (POS) Billing</h1>
        <p className="text-zinc-400 mt-1">Process customer orders, calculate GST details, and generate smart QR UPI payments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Product Selector Bar */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-4 flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Scan sku or search inventory by name..." 
                className="w-full glass-input pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {billingProducts.map((p) => (
              <div 
                key={p.id}
                onClick={() => addToCart({
                  product_id: p.id,
                  product_name: p.name,
                  price: p.price,
                  quantity: 1,
                  max_stock: p.stock
                })}
                className="glass-card hover:border-blue-500/50 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-semibold text-white">{p.name}</h4>
                  <p className="text-xs text-zinc-400 mt-1">{p.category} | Stock: {p.stock}</p>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-white font-medium">{formatCurrency(p.price)}</span>
                  <span className="text-xs text-blue-400 font-medium">Add to Cart &rarr;</span>
                </div>
              </div>
            ))}
            {billingProducts.length === 0 && (
              <div className="col-span-2 glass-panel p-8 text-center text-zinc-500">
                No active products matching that search term.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Checkout Cart Panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-6 self-start">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-400" />
              Current Cart
            </h3>
            {cart.length > 0 && (
              <button 
                onClick={clearCart}
                className="text-zinc-500 hover:text-red-400 text-xs flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="space-y-4 max-h-[250px] overflow-y-auto">
            {cart.map((item) => (
              <div key={item.product_id} className="flex justify-between items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-white truncate">{item.product_name}</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">{formatCurrency(item.price)}</p>
                </div>
                <div className="flex items-center gap-2.5 bg-black/20 p-1 border border-white/10 rounded-lg">
                  <button 
                    onClick={() => updateCartQuantity(item.product_id, item.quantity - 1)}
                    className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs w-6 text-center font-medium">{item.quantity}</span>
                  <button 
                    onClick={() => updateCartQuantity(item.product_id, item.quantity + 1)}
                    className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <p className="text-sm text-zinc-500 text-center py-6">Your shopping cart is empty.</p>
            )}
          </div>

          {/* Pricing Totals Section */}
          <div className="space-y-3 text-sm border-t border-white/5 pt-4">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>GST (18%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-white text-lg font-bold border-t border-white/5 pt-3">
              <span>Total Bill</span>
              <span className="text-blue-400">{formatCurrency(total)}</span>
            </div>
          </div>

          {/* Customer Details Form */}
          <div className="space-y-3 border-t border-white/5 pt-4">
            <input 
              type="text" 
              placeholder="Customer Name" 
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full glass-input text-sm py-2"
            />
            <input 
              type="tel" 
              placeholder="Customer Phone" 
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full glass-input text-sm py-2"
            />
          </div>

          {/* Payment Method Actions */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {['cash', 'card', 'upi', 'qr'].map((method) => (
              <button 
                key={method}
                onClick={() => setPaymentMethod(method as any)}
                className={`py-2 rounded-xl border font-medium uppercase transition-all ${
                  paymentMethod === method 
                    ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' 
                    : 'bg-white/5 border-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full glass-button"
          >
            Process & Checkout
          </button>
        </div>
      </div>

      {/* Realtime QR Payment and Print Dialogs */}
      {checkoutResult && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="glass-panel p-8 rounded-3xl max-w-sm w-full text-center space-y-6">
            <h3 className="text-xl font-bold text-white">Order {checkoutResult.order_number} Complete</h3>
            
            {paymentMethod === 'qr' && (
              <div className="space-y-4">
                <p className="text-sm text-zinc-400">Scan this dynamic UPI QR Code to process ₹{checkoutResult.total.toLocaleString()}</p>
                <img 
                  src={generateQRCode(checkoutResult.total, checkoutResult.order_number)}
                  alt="UPI QR Code" 
                  className="mx-auto border border-white/10 rounded-xl bg-white p-2"
                />
              </div>
            )}

            <div className="flex gap-4">
              <button 
                onClick={() => {
                  printInvoice(checkoutResult)
                }}
                className="flex-1 glass-input flex items-center justify-center gap-2 hover:bg-white/5 text-white"
              >
                <Printer className="w-4 h-4" />
                Print Bill
              </button>
              <button 
                onClick={() => setCheckoutResult(null)}
                className="flex-1 glass-button"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
