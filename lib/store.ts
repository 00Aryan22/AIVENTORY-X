// ═══════════════════════════════════════════════════════════════
// AIVENTORY X — Zustand Global Store
// ═══════════════════════════════════════════════════════════════

import { create } from 'zustand'
import type { Profile, CartItem, Notification } from './types'

interface AppState {
  // Sidebar
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void

  // Command Palette
  isCommandPaletteOpen: boolean
  toggleCommandPalette: () => void

  // Auth
  user: Profile | null
  setUser: (user: Profile | null) => void
  isAuthenticated: boolean

  // Theme
  theme: 'dark' | 'light'
  toggleTheme: () => void

  // Cart / Billing
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (productId: string) => void
  updateCartQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  cartTotal: () => number

  // Notifications
  notifications: Notification[]
  unreadCount: number
  setNotifications: (n: Notification[]) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void

  // Global search
  globalSearch: string
  setGlobalSearch: (q: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  // Sidebar
  isSidebarOpen: false,
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),

  // Command Palette
  isCommandPaletteOpen: false,
  toggleCommandPalette: () => set((s) => ({ isCommandPaletteOpen: !s.isCommandPaletteOpen })),

  // Auth
  user: null,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  isAuthenticated: false,

  // Theme
  theme: 'dark',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  // Cart
  cart: [],
  addToCart: (item) => set((s) => {
    const existing = s.cart.find((c) => c.product_id === item.product_id)
    if (existing) {
      return {
        cart: s.cart.map((c) =>
          c.product_id === item.product_id
            ? { ...c, quantity: Math.min(c.quantity + item.quantity, c.max_stock) }
            : c
        ),
      }
    }
    return { cart: [...s.cart, item] }
  }),
  removeFromCart: (productId) => set((s) => ({ cart: s.cart.filter((c) => c.product_id !== productId) })),
  updateCartQuantity: (productId, quantity) => set((s) => ({
    cart: s.cart.map((c) => (c.product_id === productId ? { ...c, quantity: Math.max(1, Math.min(quantity, c.max_stock)) } : c)),
  })),
  clearCart: () => set({ cart: [] }),
  cartTotal: () => get().cart.reduce((acc, c) => acc + c.price * c.quantity, 0),

  // Notifications
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) => set({ notifications, unreadCount: notifications.filter((n) => !n.is_read).length }),
  markAsRead: (id) => set((s) => {
    const notifications = s.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    return { notifications, unreadCount: notifications.filter((n) => !n.is_read).length }
  }),
  markAllAsRead: () => set((s) => ({
    notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
    unreadCount: 0,
  })),

  // Search
  globalSearch: '',
  setGlobalSearch: (q) => set({ globalSearch: q }),
}))
