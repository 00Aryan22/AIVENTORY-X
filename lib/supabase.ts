import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
// Provide a safe development anon placeholder to avoid createClient throwing during builds
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key'

if (!supabaseUrl || !supabaseAnonKey) {
	if (process.env.NODE_ENV === 'production') {
		throw new Error('Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
	} else {
		// Non-production: log a helpful warning so devs can set .env.local
		// eslint-disable-next-line no-console
		console.warn('Supabase env not set. Using fallback placeholder — ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are configured in .env.local')
	}
}

function makeClient() {
	return createClient(
		supabaseUrl || 'https://aetgdcskuvrutjuwrzjg.supabase.co',
		supabaseAnonKey
	)
}

// Initialize Supabase only in the browser to avoid SSR/build-time validation errors.
export const supabase: any = typeof window !== 'undefined' ? makeClient() : new Proxy({}, {
	get() {
		throw new Error('Supabase client is not available during server-side build. Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set, or use client-only hooks to access Supabase.')
	}
})

export async function checkSupabaseConnection(): Promise<boolean> {
	try {
		const res = await supabase.from('products').select('id').limit(1)
		if (res.error) {
			// eslint-disable-next-line no-console
			console.error('Supabase connectivity test failed:', res.error)
			return false
		}
		return true
	} catch (err) {
		// eslint-disable-next-line no-console
		console.error('Supabase connectivity thrown error:', err)
		return false
	}
}
