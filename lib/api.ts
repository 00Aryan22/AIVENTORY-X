import axios, { AxiosInstance, AxiosRequestConfig } from 'axios'
import toast from 'react-hot-toast'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

const instance: AxiosInstance = axios.create({
  baseURL: API_BASE || undefined,
  timeout: 10000,
})

instance.interceptors.response.use(
  (res) => res,
  (error) => {
    const message = error?.response?.data?.message || error.message || 'Network error'
    // Surface friendly toast
    try { toast.error(message) } catch (e) { /* noop in SSR */ }
    return Promise.reject(error)
  }
)

async function retry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 300): Promise<T> {
  let lastErr: any
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn()
    } catch (err) {
      lastErr = err
      // exponential backoff
      const wait = delayMs * Math.pow(2, i)
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, wait))
    }
  }
  throw lastErr
}

export async function apiGet<T = any>(url: string, config?: AxiosRequestConfig) {
  return retry(() => instance.get<T>(url, config))
}

export async function apiPost<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return retry(() => instance.post<T>(url, data, config))
}

export async function apiPut<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return retry(() => instance.put<T>(url, data, config))
}

export async function apiDelete<T = any>(url: string, config?: AxiosRequestConfig) {
  return retry(() => instance.delete<T>(url, config))
}

export default instance
