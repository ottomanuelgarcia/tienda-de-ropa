export type Product = {
  id: string
  sku: string
  slug: string
  name: string
  description: string | null
  category: string
  price: number
  compare_at_price: number | null
  currency: string
  stock: number
  sizes: string[]
  colors: string[]
  image_url: string | null
  active: boolean
}

export type CartItem = Pick<Product, 'id'|'sku'|'slug'|'name'|'price'|'currency'|'image_url'|'stock'> & {
  quantity: number
  size?: string
  color?: string
}
