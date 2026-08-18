'use client'
import Link from 'next/link'
import { Search, ShoppingBag, UserRound } from 'lucide-react'
import { useCart } from '@/components/cart-provider'
import { useState } from 'react'

export function Header(){
  const {count}=useCart(); const [q,setQ]=useState('')
  return <header style={{position:'sticky',top:0,zIndex:30,background:'#f7f7f5ee',backdropFilter:'blur(14px)',borderBottom:'1px solid #e7e5e4'}}>
    <div className="container" style={{height:72,display:'flex',alignItems:'center',gap:18}}>
      <Link href="/" style={{fontWeight:900,fontSize:20,letterSpacing:'-.04em'}}>ATELIER</Link>
      <nav style={{display:'flex',gap:16,fontSize:14}}><Link href="/">Tienda</Link><Link href="/orders">Pedidos</Link></nav>
      <form action="/" style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:8}}>
        <Search size={17}/><input className="input" style={{width:190,padding:'8px 10px'}} placeholder="Buscar ropa…" value={q} onChange={e=>setQ(e.target.value)} name="q"/>
      </form>
      <Link href="/login" aria-label="Cuenta"><UserRound size={19}/></Link>
      <Link href="/cart" aria-label="Carrito" style={{position:'relative'}}><ShoppingBag size={20}/>{count>0&&<span style={{position:'absolute',right:-8,top:-9,fontSize:10,background:'#171717',color:'#fff',borderRadius:99,minWidth:17,height:17,display:'grid',placeItems:'center'}}>{count}</span>}</Link>
    </div>
  </header>
}
