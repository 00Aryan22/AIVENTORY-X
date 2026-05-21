import crypto from 'crypto'

export function generateCsrfToken() {
  return crypto.randomBytes(24).toString('hex')
}

export function validateCsrf(headerToken?: string, cookieToken?: string) {
  if (!headerToken || !cookieToken) return false
  return headerToken === cookieToken
}
