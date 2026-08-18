import fs from 'node:fs'
import path from 'node:path'
import * as XLSX from 'xlsx'
import { createClient } from '@supabase/supabase-js'

const file = process.argv[2] || 'data/products.xlsx'
if (!fs.existsSync(file)) {
  console.error(`No existe ${file}. Copia tu Excel a esa ruta o indica otra: npm run import:products -- ruta.xlsx`)
  process.exit(1)
}
const wb = XLSX.readFile(file)
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' })
const env = key => process.env[key]
const supabase = createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
const norm = v => String(v ?? '').trim()
const aliases = {
  sku:['sku','codigo','código','code','referencia','ref'], name:['name','nombre','producto','product','articulo','artículo'], category:['category','categoria','categoría','tipo'], description:['description','descripcion','descripción'], price:['price','precio','precio venta','pvp'], currency:['currency','moneda'], stock:['stock','existencias','cantidad','inventario'], sizes:['sizes','tallas','talla'], colors:['colors','colores','color'], image_url:['image_url','imagen','image','url imagen','foto']
}
function get(row, key){ const found=aliases[key].find(a=>Object.prototype.hasOwnProperty.call(row,a)); return found?row[found]:'' }
function arr(v){return norm(v).split(/[,;|]/).map(x=>x.trim()).filter(Boolean)}
function slugify(v){return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}
const products=rows.filter(r=>norm(get(r,'name'))).map((r,i)=>{const name=norm(get(r,'name'));const sku=norm(get(r,'sku'))||`IMP-${i+1}`;return {sku,name,slug:`${slugify(name)}-${slugify(sku)}`,description:norm(get(r,'description'))||null,category:norm(get(r,'category'))||'Otros',price:Number(String(get(r,'price')).replace(',','.'))||0,currency:norm(get(r,'currency'))||process.env.MERCADOPAGO_CURRENCY||'USD',stock:Number(get(r,'stock'))||0,sizes:arr(get(r,'sizes')),colors:arr(get(r,'colors')),image_url:norm(get(r,'image_url'))||null,active:true}})
const {error}=await supabase.from('products').upsert(products,{onConflict:'sku'})
if(error){console.error(error);process.exit(1)}
console.log(`Importados/actualizados ${products.length} productos.`)
