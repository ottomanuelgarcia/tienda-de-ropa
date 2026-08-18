import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/product-card'

export default async function Home({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}){
  const params=await searchParams; const supabase=await createClient()
  let query=supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false})
  if(params.q) query=query.or(`name.ilike.%${params.q}%,description.ilike.%${params.q}%,sku.ilike.%${params.q}%`)
  if(params.category) query=query.eq('category',params.category)
  const [{data:products},{data:catRows}]=await Promise.all([query,supabase.from('products').select('category').eq('active',true)])
  const categories=[...new Set((catRows??[]).map(x=>x.category).filter(Boolean))]
  return <div>
    <section style={{padding:'76px 0 52px'}}><div className="container" style={{display:'grid',gridTemplateColumns:'1.5fr 1fr',gap:30,alignItems:'end'}}>
      <div><div className="muted" style={{fontSize:13,textTransform:'uppercase',letterSpacing:'.14em'}}>Nueva colección</div><h1 style={{fontSize:'clamp(46px,7vw,88px)',lineHeight:.9,letterSpacing:'-.065em',margin:'15px 0'}}>Menos ruido.<br/>Más estilo.</h1><p className="muted" style={{maxWidth:520,fontSize:17}}>Prendas contemporáneas seleccionadas para un armario sencillo, versátil y duradero.</p></div>
      <div className="card" style={{padding:22}}><div style={{fontWeight:800}}>Explora la colección</div><div className="muted" style={{fontSize:14,marginTop:6}}>Busca por nombre o filtra por categoría.</div><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:15}}><a className="btn btn-secondary" href="/">Todo</a>{categories.map(c=><a className="btn btn-secondary" key={c} href={`/?category=${encodeURIComponent(c)}`}>{c}</a>)}</div></div>
    </div></section>
    <section className="container" style={{paddingBottom:70}}><div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>{(products??[]).map(p=><ProductCard key={p.id} product={p}/>)}</div>{(!products||products.length===0)&&<div className="card" style={{padding:50,textAlign:'center'}}>No encontramos productos con esos filtros.</div>}</section>
  </div>
}
