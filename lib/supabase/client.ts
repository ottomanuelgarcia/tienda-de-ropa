import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const cookieStorage = {
  getItem(key:string){ if(typeof document==='undefined') return null; const row=document.cookie.split('; ').find(x=>x.startsWith(`sb-${key}=`)); return row?decodeURIComponent(row.split('=').slice(1).join('=')):null },
  setItem(key:string,value:string){ document.cookie=`sb-${key}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${location.protocol==='https:'?'; Secure':''}` },
  removeItem(key:string){ document.cookie=`sb-${key}=; Path=/; Max-Age=0; SameSite=Lax` }
}
export function createClient(){return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{storage:cookieStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}})}
