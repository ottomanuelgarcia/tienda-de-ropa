create extension if not exists pgcrypto;

create type public.user_role as enum ('customer','admin');
create type public.order_status as enum ('pending','paid','processing','shipped','delivered','cancelled','payment_failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  name text not null,
  description text,
  category text not null default 'Otros',
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= price),
  currency text not null default 'USD',
  stock integer not null default 0 check (stock >= 0),
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products(category);
create index products_active_idx on public.products(active);
create index products_name_idx on public.products using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(description,'')));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  status public.order_status not null default 'pending',
  total numeric(12,2) not null check (total >= 0),
  currency text not null default 'USD',
  payment_preference_id text,
  payment_id text,
  payment_status text,
  payment_status_detail text,
  shipping_address jsonb,
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_user_idx on public.orders(user_id, created_at desc);
create index orders_number_idx on public.orders(order_number);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  sku text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  size text,
  color text,
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items(order_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name')) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.finalize_paid_order(p_order_number text, p_payment_id text, p_payment_status text, p_payment_status_detail text)
returns void language plpgsql security definer set search_path = public as $$
declare r record;
begin
  select id into r from public.orders where order_number=p_order_number for update;
  if not found then return; end if;
  if exists(select 1 from public.orders where id=r.id and paid_at is not null) then return; end if;
  update public.orders set status='paid', payment_id=p_payment_id, payment_status=p_payment_status, payment_status_detail=p_payment_status_detail, paid_at=now(), updated_at=now() where id=r.id;
  update public.products p set stock = greatest(0, p.stock - oi.quantity), updated_at=now()
  from public.order_items oi where oi.order_id=r.id and oi.product_id=p.id;
end; $$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "profiles own read" on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());

create policy "products public read" on public.products for select using (active=true or public.is_admin());
create policy "products admin insert" on public.products for insert with check (public.is_admin());
create policy "products admin update" on public.products for update using (public.is_admin()) with check (public.is_admin());
create policy "products admin delete" on public.products for delete using (public.is_admin());

create policy "orders own read" on public.orders for select using (user_id=auth.uid() or public.is_admin());
create policy "orders own insert" on public.orders for insert with check (user_id=auth.uid() or user_id is null);
create policy "orders admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());

create policy "order items own read" on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
create policy "order items insert" on public.order_items for insert with check (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or o.user_id is null or public.is_admin())));

insert into storage.buckets (id,name,public) values ('product-images','product-images',true) on conflict (id) do nothing;
create policy "product images public read" on storage.objects for select using (bucket_id='product-images');
create policy "product images admin insert" on storage.objects for insert with check (bucket_id='product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update using (bucket_id='product-images' and public.is_admin()) with check (bucket_id='product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete using (bucket_id='product-images' and public.is_admin());

-- Promote your first admin after creating the account:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='you@example.com');
