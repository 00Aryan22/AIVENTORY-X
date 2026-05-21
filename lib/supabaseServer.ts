import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ''
const serviceKey = process.env.SUPABASE_SERVICE_ROLE || ''

// Export a client or a runtime-erroring stub to avoid build-time throws when envs are missing.
export const supabaseServer: any = (() => {
  if (!supabaseUrl || !serviceKey) {
    // eslint-disable-next-line no-console
    console.warn('supabaseServer: SUPABASE_SERVICE_ROLE or SUPABASE_URL not set. Server-side operations will fail without proper env.')
    const err = () => {
      throw new Error('supabaseServer not configured: set SUPABASE_SERVICE_ROLE and SUPABASE_URL')
    }

    return {
      from: () => ({ select: err, insert: err, update: err, delete: err, upsert: err }),
      auth: { admin: { createUser: err } },
    }
  }

  return createClient(supabaseUrl, serviceKey)
})()
