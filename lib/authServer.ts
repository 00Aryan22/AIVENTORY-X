import { generateCsrfToken } from '@/lib/csrf'

export function createAuthSetCookie(token: string, maxAge = 60 * 60 * 24) {
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString()
  return `aiventory_token=${token}; Path=/; Expires=${expires}; SameSite=Lax; Secure; HttpOnly`
}

export function createCsrfSetCookie(maxAge = 60 * 60 * 24) {
  const token = generateCsrfToken()
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString()
  const cookie = `aiventory_csrf=${token}; Path=/; Expires=${expires}; SameSite=Lax; Secure`
  return { cookie, token }
}

export function clearAuthCookies() {
  return [
    'aiventory_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure; HttpOnly',
    'aiventory_csrf=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure',
  ]
}
