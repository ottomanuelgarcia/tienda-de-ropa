import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

type CheckoutItem = {
  id: string
  quantity?: number
  size?: string | null
  color?: string | null
}

type NormalizedItem = {
  p: any
  q: number
  size: string | null
  color: string | null
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = String(body.email || '').trim()
    const items: CheckoutItem[] = Array.isArray(body.items) ? body.items : []

    if (!email || !items.length) {
      return NextResponse.json({ error: 'Email y carrito son obligatorios.' }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const admin = createAdminClient()

    const ids = items.map((i) => i.id)
    const { data: products, error } = await admin
      .from('products')
      .select('*')
      .in('id', ids)
      .eq('active', true)

    if (error || !products?.length) {
      throw new Error('No se pudieron validar los productos')
    }

    const byId = new Map(products.map((p) => [p.id, p]))
    const normalized: NormalizedItem[] = items.map((i) => {
      const p = byId.get(i.id)
      if (!p) throw new Error('Producto no disponible')

      const q = Math.max(1, Number(i.quantity || 1))
      if (q > p.stock) throw new Error(`Stock insuficiente: ${p.name}`)

      return {
        p,
        q,
        size: i.size || null,
        color: i.color || null,
      }
    })

    const currency = normalized[0].p.currency
    if (normalized.some((x: NormalizedItem) => x.p.currency !== currency)) {
      throw new Error('Todos los productos deben usar la misma moneda.')
    }

    const total = normalized.reduce((s, x) => s + x.p.price * x.q, 0)
    const orderNumber = `ATL-${Date.now().toString(36).toUpperCase()}`

    const { data: order, error: orderError } = await admin
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        email,
        total,
        currency,
        status: 'pending',
      })
      .select('id,order_number')
      .single()

    if (orderError) throw orderError

    const rows = normalized.map((x) => ({
      order_id: order.id,
      product_id: x.p.id,
      sku: x.p.sku,
      product_name: x.p.name,
      quantity: x.q,
      unit_price: x.p.price,
      size: x.size,
      color: x.color,
    }))

    const { error: itemError } = await admin.from('order_items').insert(rows)
    if (itemError) throw itemError

    const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin
    const mp = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        items: normalized.map((x) => ({
          id: x.p.sku,
          title: x.p.name,
          description: x.p.description || '',
          quantity: x.q,
          currency_id: currency,
          unit_price: x.p.price,
          picture_url: x.p.image_url || undefined,
        })),
        payer: { email },
        back_urls: {
          success: `${site}/orders?payment=success&order=${orderNumber}`,
          pending: `${site}/orders?payment=pending&order=${orderNumber}`,
          failure: `${site}/orders?payment=failure&order=${orderNumber}`,
        },
        auto_return: 'approved',
        external_reference: orderNumber,
        notification_url: `${site}/api/mercadopago/webhook`,
      }),
    })

    const pref = await mp.json()
    if (!mp.ok) throw new Error(pref.message || 'Mercado Pago rechazó la preferencia')

    await admin.from('orders').update({ payment_preference_id: pref.id }).eq('id', order.id)

    return NextResponse.json({ init_point: pref.init_point, orderNumber })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Error interno' }, { status: 500 })
  }
}
