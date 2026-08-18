# Atelier — tienda de ropa

Tienda e-commerce construida con Next.js + TypeScript, preparada para desplegar en Vercel y usar Supabase como backend.

## Incluye

- Catálogo de ropa con búsqueda por nombre/SKU/descripción.
- Filtro por categoría.
- Ficha de producto con tallas, colores y stock.
- Carrito persistido en el navegador.
- Supabase Auth con email/contraseña y Google OAuth.
- Supabase Postgres + RLS.
- Supabase Storage para imágenes de productos.
- Checkout Pro de Mercado Pago mediante preferencia creada en servidor.
- Webhook de Mercado Pago y actualización automática de estado de pago.
- Descuento transaccional del stock al confirmar pago.
- Seguimiento de pedidos para usuarios autenticados.
- Panel de administrador para crear productos, subir imágenes y actualizar estado/tracking de pedidos.
- Google Analytics 4 y eventos de e-commerce básicos.
- Importador de Excel configurable para adaptar el catálogo existente.

## Stack

- Next.js 16 / App Router
- React 19
- TypeScript
- Supabase Postgres, Auth y Storage
- Mercado Pago Checkout Pro
- Google Analytics 4
- Vercel

## 1. Configuración local

Requisitos: Node.js 20+ y npm.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Abre http://localhost:3000.

### Variables de entorno

Copia `.env.example` y rellena:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — solo servidor/importador. Nunca exponer en frontend.
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `MERCADOPAGO_ACCESS_TOKEN`
- `MERCADOPAGO_CURRENCY`

## 2. Supabase

1. Crea un proyecto.
2. En SQL Editor ejecuta `supabase/schema.sql`.
3. Auth > Providers: habilita Email.
4. Auth > Providers: habilita Google y configura Client ID/Secret de Google Cloud.
5. Añade las URLs de redirección de tu entorno:
   - Local: `http://localhost:3000/auth/callback`
   - Producción: `https://TU-DOMINIO/auth/callback`
6. Storage tendrá el bucket `product-images` creado por el SQL.
7. Crea un usuario administrador con el login normal y después ejecuta:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'TU_EMAIL');
```

Las políticas RLS impiden que un usuario normal cree/modifique productos o gestione pedidos.

## 3. Importar el Excel

El archivo adjunto original no está disponible en el entorno de generación de este proyecto, por lo que no se incluyó una importación ficticia de sus filas. El proyecto sí incorpora el pipeline para cargarlo directamente.

Copia el Excel como:

```text
data/products.xlsx
```

y ejecuta con las variables de entorno cargadas:

```bash
npm run import:products
```

También puedes indicar otra ruta:

```bash
npm run import:products -- ./mi-catalogo.xlsx
```

El importador reconoce aliases habituales en español e inglés para SKU, nombre, categoría, descripción, precio, moneda, stock, tallas, colores e imagen. Si el Excel usa encabezados distintos, edita `scripts/import-products.mjs`.

`data/products.example.json` contiene dos productos de demostración para entender el modelo.

## 4. Google OAuth

En Google Cloud crea un OAuth Client ID para aplicación web. Usa como redirect URI la URL de callback de Supabase que aparece en el panel de Auth/Google de tu proyecto. Supabase gestiona el intercambio OAuth y la sesión de la aplicación.

## 5. Mercado Pago

El endpoint `/api/checkout` valida los productos y stock en Supabase, crea el pedido y después crea una preferencia de Checkout Pro en Mercado Pago.

Configura el `MERCADOPAGO_ACCESS_TOKEN` de prueba primero. Para producción, sustituye por el access token de producción.

Webhook:

```text
https://TU-DOMINIO/api/mercadopago/webhook
```

El webhook consulta el pago directamente en Mercado Pago y solo marca el pedido como pagado cuando el estado remoto es `approved`. La función SQL `finalize_paid_order` protege contra doble procesamiento y descuenta stock una sola vez.

Para pruebas locales, utiliza un túnel HTTPS (por ejemplo, un entorno de desarrollo con URL pública) y registra esa URL como webhook en Mercado Pago.

## 6. Google Analytics

Crea una propiedad GA4 y un Web Data Stream. Copia el Measurement ID a `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

La aplicación envía, entre otros, `add_to_cart` y `begin_checkout`. Puedes ampliar eventos en `lib/analytics.ts`.

## 7. Vercel

1. Sube este proyecto a GitHub/GitLab/Bitbucket.
2. Importa el repositorio en Vercel.
3. Añade todas las variables de `.env.example` en Project Settings > Environment Variables.
4. Define `NEXT_PUBLIC_SITE_URL` con la URL final.
5. Despliega.
6. Añade la URL de producción a Supabase Auth y Google OAuth.
7. Actualiza el webhook de Mercado Pago a la URL de producción.

También puedes probar el build localmente:

```bash
npm run build
npm run start
```

## 8. Estructura

```text
app/
  api/
    checkout/                  # crea pedido + preferencia Mercado Pago
    mercadopago/webhook/       # confirma pagos
    products/                  # alta de productos admin
    admin/orders/              # actualización de tracking/estado
  admin/                       # panel admin
  auth/callback/               # callback OAuth
  cart/                        # carrito
  checkout/                    # resumen + pago
  login/                       # email/password + Google
  orders/                      # pedidos del cliente
  products/[slug]/             # ficha de producto
components/                    # UI y carrito
lib/                           # Supabase, auth, analytics, utilidades
scripts/import-products.mjs    # importador Excel
supabase/schema.sql            # tablas, RLS, Storage y funciones
```

## Decisiones de escalabilidad

- El precio se valida de nuevo en servidor antes de crear el pago; el navegador no es fuente de verdad.
- El stock se descuenta mediante función PostgreSQL transaccional al confirmarse el pago.
- RLS separa acceso público al catálogo, clientes y administradores.
- Las imágenes se almacenan fuera de Postgres, en Storage.
- Las credenciales privadas solo se usan en rutas de servidor/importador.
- Los pedidos mantienen snapshot de SKU, nombre, precio, talla y color para conservar el histórico aunque el producto cambie.
- El modelo permite añadir variantes, cupones, impuestos, direcciones y transportistas sin romper la estructura base.

## Nota de producción

Antes de abrir ventas reales, configura moneda, impuestos, gastos de envío, política de devoluciones, dominio, consentimiento/cookies de analítica si aplica a tu jurisdicción, credenciales de producción de Mercado Pago y un proceso de backup/observabilidad.
