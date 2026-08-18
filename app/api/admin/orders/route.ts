import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/admin'
const allowed=['pending','paid','processing','shipped','delivered','cancelled','payment_failed']
export async function PATCH(req:Request){try{await requireAdmin();const {id,status,tracking_number}=await req.json();if(!allowed.includes(status))return NextResponse.json({error:'Estado inválido'},{status:400});const admin=createAdminClient();const {data,error}=await admin.from('orders').update({status,tracking_number:tracking_number||null,updated_at:new Date().toISOString()}).eq('id',id).select().single();if(error)throw error;return NextResponse.json(data)}catch(e:any){return NextResponse.json({error:e.message||'No autorizado'},{status:403})}}
