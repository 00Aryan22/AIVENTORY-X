// ═══════════════════════════════════════════════════════════════
// AIVENTORY X — Utility Functions
// ═══════════════════════════════════════════════════════════════

import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ')
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(num: number): string {
  if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function generateSKU(category: string, name: string): string {
  const catCode = category.slice(0, 3).toUpperCase()
  const nameCode = name.replace(/\s/g, '').slice(0, 3).toUpperCase()
  const rand = Math.floor(Math.random() * 9000 + 1000)
  return `${catCode}-${nameCode}-${rand}`
}

export function generateBarcode(): string {
  return Array.from({ length: 13 }, () => Math.floor(Math.random() * 10)).join('')
}

export function generateOrderNumber(): string {
  const date = new Date()
  const y = date.getFullYear().toString().slice(-2)
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = Math.floor(Math.random() * 9000 + 1000)
  return `ORD-${y}${m}${d}-${rand}`
}

export function getStockStatus(stock: number, minStock: number): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (stock <= 0) return 'out_of_stock'
  if (stock <= minStock) return 'low_stock'
  return 'in_stock'
}

export function getStockStatusLabel(status: string): string {
  switch (status) {
    case 'in_stock': return 'In Stock'
    case 'low_stock': return 'Low Stock'
    case 'out_of_stock': return 'Out of Stock'
    default: return status
  }
}

export function getStockStatusColor(status: string): string {
  switch (status) {
    case 'in_stock': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    case 'low_stock': return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    case 'out_of_stock': return 'bg-red-500/10 text-red-400 border-red-500/20'
    default: return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
  }
}

export function calculateGST(amount: number, rate: number = 18): { subtotal: number; tax: number; total: number } {
  const tax = amount * (rate / 100)
  return { subtotal: amount, tax, total: amount + tax }
}

export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number): T {
  let timer: NodeJS.Timeout
  return ((...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Food & Beverages',
  'Books',
  'Home & Kitchen',
  'Sports',
  'Beauty',
  'Toys',
  'Automotive',
  'Other',
] as const

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash' },
  { id: 'card', label: 'Card' },
  { id: 'upi', label: 'UPI' },
  { id: 'qr', label: 'QR Code' },
] as const
