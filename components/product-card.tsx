import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@/lib/types'
import { money } from '@/lib/utils'
export function ProductCard({product}:{product:Product}){
  return <Link href={`/products/${product.slug}`} className="card" style={{overflow:'hidden',display:'block'}}>
    <div style={{aspectRatio:'4/5',background:'#e9e7e2',position:'relative'}}>
      {product.image_url ? <Image src={product.image_url} alt={product.name} fill sizes="(max-width:700px) 50vw, 25vw" style={{objectFit:'cover'}}/> : <div style={{height:'100%',display:'grid',placeItems:'center',color:'#aaa'}}>Sin imagen</div>}
    </div>
    <div style={{padding:15}}><div className="muted" style={{fontSize:12}}>{product.category}</div><div style={{fontWeight:800,marginTop:4}}>{product.name}</div><div style={{marginTop:7,fontWeight:800}}>{money(product.price,product.currency)}</div></div>
  </Link>
}
