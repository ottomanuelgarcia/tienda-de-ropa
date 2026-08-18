import { createClient } from '@/lib/supabase/server'
export async function getUser() { const supabase=await createClient(); const {data}=await supabase.auth.getUser(); return data.user ?? null }
export async function requireUser() { const user=await getUser(); if(!user) throw new Error('UNAUTHORIZED'); return user }
