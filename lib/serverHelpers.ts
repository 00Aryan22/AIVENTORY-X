export type ApiResult<T> = { success: true; data: T } | { success: false; error: string }

export function ok<T>(data: T): ApiResult<T> {
  return { success: true, data }
}

export function fail<T = null>(message: string): ApiResult<T> {
  return { success: false, error: message }
}

export async function withErrorHandling<T>(fn: () => Promise<T>): Promise<ApiResult<T>> {
  try {
    const data = await fn()
    return ok(data)
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error('API handler error:', err)
    return fail(err?.message || 'Internal Server Error')
  }
}
