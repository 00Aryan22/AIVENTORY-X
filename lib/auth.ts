// Minimal helpers to mirror client auth state into a cookie for middleware checks.

import { generateCsrfToken } from '@/lib/csrf'

export function setAuthCookie(token: string, maxAge = 60 * 60 * 24) {
  if (typeof document === 'undefined') return
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString()
  document.cookie = `aiventory_token=${token}; Path=/; Expires=${expires}; SameSite=Lax; Secure`
}

export function clearAuthCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `aiventory_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`
}

export function setCsrfCookie(maxAge = 60 * 60 * 24) {
  if (typeof document === 'undefined') return ''
  const token = generateCsrfToken()
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString()
  document.cookie = `aiventory_csrf=${token}; Path=/; Expires=${expires}; SameSite=Lax; Secure`
  return token
}

export function clearCsrfCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `aiventory_csrf=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`
}
