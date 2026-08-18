import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      storage: {
        getItem: async (key) => cookieStore.get(`sb-${key}`)?.value ?? null,
        setItem: async (key, value) => { try { cookieStore.set(`sb-${key}`, value, { sameSite:'lax', secure:process.env.NODE_ENV==='production', path:'/' }) } catch {} },
        removeItem: async (key) => { try { cookieStore.delete(`sb-${key}`) } catch {} },
      }
    }
  })
}
