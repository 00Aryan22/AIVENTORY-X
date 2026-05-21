import { supabase } from './supabase'

async function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

export async function safeInsert(table: string, rows: any | any[], attempts = 3) {
  let lastErr: any
  for (let i = 0; i < attempts; i++) {
    try {
      // @ts-ignore runtime client
      const res = await supabase.from(table).insert(rows)
      if (res?.error) throw res.error
      return res
    } catch (err) {
      lastErr = err
      await wait(200 * Math.pow(2, i))
    }
  }
  throw lastErr
}

export async function safeUpdate(table: string, changes: any, eq: { column: string; value: any }, attempts = 3) {
  let lastErr: any
  for (let i = 0; i < attempts; i++) {
    try {
      // @ts-ignore runtime client
      const res = await supabase.from(table).update(changes).eq(eq.column, eq.value)
      if (res?.error) throw res.error
      return res
    } catch (err) {
      lastErr = err
      await wait(200 * Math.pow(2, i))
    }
  }
  throw lastErr
}
