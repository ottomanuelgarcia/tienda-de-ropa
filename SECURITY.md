# Seguridad

- No commits `.env.local` ni `SUPABASE_SERVICE_ROLE_KEY`.
- El access token de Mercado Pago se usa exclusivamente en rutas servidor.
- El cliente nunca decide precio final: `/api/checkout` vuelve a leer productos de Supabase.
- El webhook vuelve a consultar el pago en Mercado Pago antes de confirmar.
- El descuento de stock es idempotente mediante `paid_at`.
- Mantén actualizado Next.js, React y `@supabase/supabase-js`.
- Revisa las políticas RLS antes de añadir nuevas tablas.
