import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/header'
import { Analytics } from '@/components/analytics'
import { CartProvider } from '@/components/cart-provider'

export const metadata: Metadata = {
  title: 'Atelier — Ropa contemporánea',
  description: 'Tienda online de ropa con catálogo, carrito, pedidos y pagos.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <Analytics />
        <CartProvider>
          <Header />
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  )
}
