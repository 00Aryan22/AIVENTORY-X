// ═══════════════════════════════════════════════════════════════
// AIVENTORY X — Type Definitions
// ═══════════════════════════════════════════════════════════════

export type UserRole = 'admin' | 'manager' | 'staff'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  phone?: string
  store_name?: string
  gstin?: string
  address?: string
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  category: string
  price: number
  cost_price: number
  stock: number
  min_stock: number
  sku: string
  barcode?: string
  image_url?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
  user_id: string
}

export interface InventoryLog {
  id: string
  product_id: string
  product_name?: string
  action: 'add' | 'remove' | 'adjust' | 'sale'
  quantity: number
  previous_stock: number
  new_stock: number
  notes?: string
  created_at: string
  user_id: string
}

export interface Order {
  id: string
  order_number: string
  items: OrderItem[]
  subtotal: number
  tax_rate: number
  tax_amount: number
  discount: number
  total: number
  payment_method: 'cash' | 'card' | 'upi' | 'qr'
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
  customer_name?: string
  customer_phone?: string
  notes?: string
  created_at: string
  user_id: string
}

export interface OrderItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  is_read: boolean
  action_url?: string
  created_at: string
  user_id: string
}

export interface AnalyticsData {
  total_revenue: number
  total_orders: number
  total_products: number
  low_stock_count: number
  revenue_trend: { date: string; revenue: number }[]
  top_products: { name: string; sold: number; revenue: number }[]
  category_breakdown: { name: string; value: number }[]
  recent_orders: Order[]
}

export interface AIInsight {
  id: string
  type: 'demand' | 'anomaly' | 'optimization' | 'recommendation'
  title: string
  description: string
  confidence: number
  impact: 'high' | 'medium' | 'low'
  action?: string
  product_id?: string
  created_at: string
}

export interface CartItem {
  product_id: string
  product_name: string
  price: number
  quantity: number
  max_stock: number
}
