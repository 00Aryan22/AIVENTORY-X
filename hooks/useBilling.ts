'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { CartItem, Order } from '@/lib/types'
import { generateOrderNumber } from '@/lib/utils'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'

export function useBilling() {
  const [loading, setLoading] = useState(false)
  const { cart, clearCart, cartTotal } = useAppStore()

  const generateQRCode = (amount: number, orderNumber: string) => {
    // Generate standard UPI payload for QR code
    const upiId = 'pay-aiventory@upi'
    const payeeName = 'AIVENTORY X'
    const transactionNote = `Payment for Order ${orderNumber}`
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&tn=${encodeURIComponent(transactionNote)}&cu=INR`
    
    // Quick QR code API wrapper (using standard qrcode api)
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`
  }

  const checkout = async (
    paymentMethod: 'cash' | 'card' | 'upi' | 'qr',
    customerDetails?: { name: string; phone: string; notes?: string }
  ) => {
    if (cart.length === 0) {
      toast.error('Cart is empty')
      return null
    }

    try {
      setLoading(true)
      const orderNumber = generateOrderNumber()
      const subtotal = cartTotal()
      const taxRate = 18.00 // 18% GST standard
      const taxAmount = subtotal * (taxRate / 100)
      const total = subtotal + taxAmount

      // Compile Order Items
      const orderItems = cart.map((c) => ({
        product_id: c.product_id,
        product_name: c.product_name,
        quantity: c.quantity,
        unit_price: c.price,
        subtotal: c.price * c.quantity,
      }))

      // Create Order payload
      const orderPayload = {
        order_number: orderNumber,
        items: orderItems,
        subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        discount: 0.00,
        total,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'qr' || paymentMethod === 'upi' ? 'pending' : 'completed',
        customer_name: customerDetails?.name || 'Walk-in Customer',
        customer_phone: customerDetails?.phone || '',
        notes: customerDetails?.notes || '',
      }

      // 1. Insert into orders table
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([orderPayload])
        .select()

      if (orderError) throw orderError

      const newOrder = orderData[0] as Order

      // 2. Decrement stocks and write inventory logs
      for (const item of cart) {
        // Fetch current product stock
        const { data: prodData, error: prodFetchError } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.product_id)
          .single()

        if (prodFetchError) continue

        const currentStock = prodData.stock
        const newStock = Math.max(0, currentStock - item.quantity)

        // Update product stock
        await supabase
          .from('products')
          .update({ stock: newStock })
          .eq('id', item.product_id)

        // Insert inventory log
        await supabase.from('inventory_logs').insert({
          product_id: item.product_id,
          product_name: item.product_name,
          action: 'sale',
          quantity: item.quantity,
          previous_stock: currentStock,
          new_stock: newStock,
          notes: `Sold via invoice ${orderNumber}`,
        })
      }

      toast.success(`Invoice ${orderNumber} generated!`)
      clearCart()
      return newOrder
    } catch (err: any) {
      toast.error('Checkout failed: ' + err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const printInvoice = (order: Order) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const itemsHtml = order.items.map((item) => `
      <tr>
        <td style="padding: 8px 0;">${item.product_name}</td>
        <td style="padding: 8px 0; text-align: right;">₹${item.unit_price.toLocaleString()}</td>
        <td style="padding: 8px 0; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px 0; text-align: right;">₹${item.subtotal.toLocaleString()}</td>
      </tr>
    `).join('')

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.order_number}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #18181b; padding: 40px; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e4e4e7; padding-bottom: 20px; }
            .details { margin: 30px 0; display: flex; justify-content: space-between; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            th { border-bottom: 1px solid #e4e4e7; padding-bottom: 8px; font-weight: 600; text-align: left; }
            .totals { display: flex; flex-direction: column; align-items: flex-end; font-size: 14px; gap: 8px; margin-top: 20px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #2563eb;">AIVENTORY X</h1>
              <p style="margin: 4px 0 0 0; color: #71717a; font-size: 14px;">Next-Gen Billing System</p>
            </div>
            <div style="text-align: right;">
              <h3 style="margin: 0; font-size: 18px;">INVOICE</h3>
              <p style="margin: 4px 0 0 0; color: #71717a; font-size: 14px;">${order.order_number}</p>
            </div>
          </div>
          
          <div class="details">
            <div>
              <strong>Billed To:</strong>
              <p style="margin: 4px 0;">${order.customer_name}</p>
              ${order.customer_phone ? `<p style="margin: 4px 0;">Phone: ${order.customer_phone}</p>` : ''}
            </div>
            <div style="text-align: right;">
              <strong>Invoice Details:</strong>
              <p style="margin: 4px 0;">Date: ${new Date(order.created_at).toLocaleDateString()}</p>
              <p style="margin: 4px 0;">Method: ${order.payment_method.toUpperCase()}</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Item Description</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          
          <div class="totals">
            <div>Subtotal: <strong>₹${order.subtotal.toLocaleString()}</strong></div>
            <div>GST (18%): <strong>₹${order.tax_amount.toLocaleString()}</strong></div>
            <div style="font-size: 18px; margin-top: 8px; border-top: 1px solid #e4e4e7; padding-top: 8px;">
              Total: <strong style="color: #2563eb;">₹${order.total.toLocaleString()}</strong>
            </div>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return {
    loading,
    checkout,
    generateQRCode,
    printInvoice,
  }
}
