'use client'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { CartItem } from '@/lib/types'
import { track } from '@/lib/analytics'

type CartContext = { items: CartItem[]; add: (item: CartItem) => void; remove: (id:string, size?:string, color?:string)=>void; update:(id:string, quantity:number, size?:string,color?:string)=>void; clear:()=>void; total:number; count:number }
const Ctx=createContext<CartContext|null>(null)
const key=(i:{id:string,size?:string,color?:string})=>`${i.id}:${i.size??''}:${i.color??''}`
export function CartProvider({children}:{children:React.ReactNode}){
  const [items,setItems]=useState<CartItem[]>([])
  useEffect(()=>{try{setItems(JSON.parse(localStorage.getItem('cart')||'[]'))}catch{}},[])
  useEffect(()=>{localStorage.setItem('cart',JSON.stringify(items))},[items])
  const value=useMemo(()=>({
    items,
    add:(item:CartItem)=>{setItems(prev=>{const k=key(item); const found=prev.find(x=>key(x)===k); track('add_to_cart',{items:[{item_id:item.sku,item_name:item.name,price:item.price,quantity:item.quantity}]}); return found?prev.map(x=>key(x)===k?{...x,quantity:Math.min(x.quantity+item.quantity,x.stock)}:x):[...prev,item]})},
    remove:(id:string,size?:string,color?:string)=>setItems(prev=>prev.filter(x=>key(x)!==key({id,size,color}))),
    update:(id:string,quantity:number,size?:string,color?:string)=>setItems(prev=>prev.map(x=>key(x)===key({id,size,color})?{...x,quantity:Math.max(1,Math.min(quantity,x.stock))}:x)),
    clear:()=>setItems([]),
    total:items.reduce((s,i)=>s+i.price*i.quantity,0),
    count:items.reduce((s,i)=>s+i.quantity,0)
  }),[items])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useCart(){const v=useContext(Ctx); if(!v) throw new Error('useCart must be inside CartProvider'); return v}
