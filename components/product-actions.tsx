'use client'
import { useState } from 'react'
import type { Product } from '@/lib/types'
import { useCart } from '@/components/cart-provider'
export function ProductActions({product}:{product:Product}){
 const {add}=useCart(); const [size,setSize]=useState(product.sizes?.[0]||''); const [color,setColor]=useState(product.colors?.[0]||''); const [qty,setQty]=useState(1)
 return <div style={{marginTop:28,display:'grid',gap:16}}>
  {product.sizes?.length>0&&<div><div style={{fontWeight:800,marginBottom:8}}>Talla</div><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{product.sizes.map(s=><button key={s} onClick={()=>setSize(s)} className={size===s?'btn btn-primary':'btn btn-secondary'}>{s}</button>)}</div></div>}
  {product.colors?.length>0&&<div><div style={{fontWeight:800,marginBottom:8}}>Color</div><select className="input" value={color} onChange={e=>setColor(e.target.value)}>{product.colors.map(c=><option key={c}>{c}</option>)}</select></div>}
  <div style={{display:'flex',gap:10}}><input className="input" style={{width:100}} type="number" min="1" max={product.stock} value={qty} onChange={e=>setQty(Math.max(1,Math.min(product.stock,Number(e.target.value))))}/><button className="btn btn-primary" onClick={()=>add({...product,quantity:qty,size,color})}>Añadir al carrito</button></div>
  <div className="muted" style={{fontSize:13}}>{product.stock>0?`${product.stock} unidades disponibles`:'Agotado'}</div>
 </div>
}
