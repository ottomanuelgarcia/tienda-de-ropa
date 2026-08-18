import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { ProductActions } from '@/components/product-actions'
import { money } from '@/lib/utils'

export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const supabase=await createClient(); const {data:product}=await supabase.from('products').select('*').eq('slug',slug).eq('active',true).single(); if(!product) notFound()
  return <div className="container" style={{padding:'48px 0 80px'}}><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:38}}>
    <div className="card" style={{overflow:'hidden',aspectRatio:'4/5',position:'relative',background:'#e9e7e2'}}>{product.image_url?<Image src={product.image_url} alt={product.name} fill sizes="50vw" style={{objectFit:'cover'}}/>:<div style={{height:'100%',display:'grid',placeItems:'center'}}>Sin imagen</div>}</div>
    <div style={{padding:'30px 0'}}><div className="muted">{product.category}</div><h1 style={{fontSize:48,letterSpacing:'-.05em',margin:'8px 0 12px'}}>{product.name}</h1><div style={{fontSize:22,fontWeight:900}}>{money(product.price,product.currency)}</div><p className="muted" style={{lineHeight:1.7,maxWidth:560}}>{product.description}</p><ProductActions product={product}/></div>
  </div></div>
}
