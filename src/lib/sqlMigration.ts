export const SUPABASE_SQL_MIGRATION = `-- ============================================================
-- Crossing Coffee — Supabase PostgreSQL Schema & Seed Script
-- ============================================================
-- Run this script in your Supabase project SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Categories Table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_kh text not null default '',
  slug text not null unique,
  icon text not null default 'coffee',
  sort_order integer not null default 0
);

-- 2. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_kh text not null default '',
  description text not null default 'Crafted fresh daily at our coffee bar',
  price numeric(10,2) not null check (price >= 0),
  promotion_price numeric(10,2) check (promotion_price is null or promotion_price >= 0),
  category_id uuid not null references public.categories(id) on delete restrict,
  image_url text not null default '',
  stock integer not null default 0 check (stock >= 0),
  is_published boolean not null default true,
  options_type text not null default 'sugar_level' check (options_type in ('sugar_level', 'add_ons')),
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_published on public.products(is_published);

-- 3. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone_number text not null,
  address text not null default '',
  note text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'preparing', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- 4. Banners Table
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  subtitle text not null default 'Welcome to',
  title text not null default 'CROSSING COFFEE',
  image_url text not null default '',
  is_active boolean not null default false
);

-- 5. Site Settings Table (Single Row: id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'CROSSING COFFEE',
  logo_url text not null default '',
  nav_links jsonb not null default '[{"label":"HOME","href":"#home"},{"label":"MENU","href":"#menu"},{"label":"CONTACT","href":"#contact"}]'::jsonb,
  overview_text text not null default 'Crossing Coffee is a vibrant local coffee & food bar crafting espresso drinks, iced lattes, and authentic Cambodian dishes prepared fresh every day.',
  contact_email text not null default 'hello@crossingcoffee.com',
  opening_hours text not null default 'Mon–Fri: 6:30 AM – 8:00 PM\nSat–Sun: 7:00 AM – 9:00 PM',
  contact_phones text not null default '012 345 678 / 098 765 432',
  location_text text not null default 'Crossing Coffee, Phnom Penh\nStreet 271, Toul Kork District\nFind us on Google Maps for quick pickup.',
  copyright_text text not null default '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link text not null default 'https://t.me/crossingcoffee',
  messenger_link text not null default 'https://m.me/crossingcoffee'
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;

-- Public read access for storefront catalog
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select using (true);

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products" on public.products for select using (is_published = true or auth.role() = 'authenticated');

drop policy if exists "Public can read active banners" on public.banners;
create policy "Public can read active banners" on public.banners for select using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings for select using (true);

-- Anyone can place an order from the storefront
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders" on public.orders for insert with check (true);

-- Authenticated admin full management
drop policy if exists "Admin manages categories" on public.categories;
create policy "Admin manages categories" on public.categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages products" on public.products;
create policy "Admin manages products" on public.products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages orders" on public.orders;
create policy "Admin manages orders" on public.orders for select using (auth.role() = 'authenticated');

drop policy if exists "Admin updates orders" on public.orders;
create policy "Admin updates orders" on public.orders for update using (auth.role() = 'authenticated');

drop policy if exists "Admin deletes orders" on public.orders;
create policy "Admin deletes orders" on public.orders for delete using (auth.role() = 'authenticated');

drop policy if exists "Admin manages banners" on public.banners;
create policy "Admin manages banners" on public.banners for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages site settings" on public.site_settings;
create policy "Admin manages site settings" on public.site_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================
-- Storage Bucket: coffee-assets
-- ============================================================
insert into storage.buckets (id, name, public)
values ('coffee-assets', 'coffee-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read coffee-assets" on storage.objects;
create policy "Public read coffee-assets" on storage.objects
  for select using (bucket_id = 'coffee-assets');

drop policy if exists "Authenticated upload coffee-assets" on storage.objects;
create policy "Authenticated upload coffee-assets" on storage.objects
  for insert with check (bucket_id = 'coffee-assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete coffee-assets" on storage.objects;
create policy "Authenticated delete coffee-assets" on storage.objects
  for delete using (bucket_id = 'coffee-assets' and auth.role() = 'authenticated');

-- ============================================================
-- Seed Data
-- ============================================================
insert into public.categories (id, name_en, name_kh, slug, icon, sort_order) values
  ('11111111-1111-4111-8111-111111111101', 'All', 'ទាំងអស់', 'all', 'grid', 0),
  ('11111111-1111-4111-8111-111111111102', 'Drink', 'ភេសជ្ជៈ', 'drink', 'cup', 1),
  ('11111111-1111-4111-8111-111111111103', 'Coffee', 'កាហ្វេ', 'coffee', 'coffee', 2),
  ('11111111-1111-4111-8111-111111111104', 'Food', 'អាហារ', 'food', 'utensils', 3)
on conflict (slug) do nothing;

insert into public.products (name_en, name_kh, description, price, promotion_price, category_id, image_url, stock, is_published, options_type) values
  ('CROSSING COFFEE', 'កាហ្វេ ក្រស៊ីង', 'Crafted fresh daily at our coffee bar', 1.25, 1.13, '11111111-1111-4111-8111-111111111103', '', 40, true, 'sugar_level'),
  ('ICE LATTE', 'ឡាតេទឹកកក', 'Crafted fresh daily at our coffee bar', 1.25, null, '11111111-1111-4111-8111-111111111103', '', 32, true, 'sugar_level'),
  ('HOT LATTE', 'ឡាតេក្តៅ', 'Crafted fresh daily at our coffee bar', 1.00, null, '11111111-1111-4111-8111-111111111103', '', 28, true, 'sugar_level'),
  ('ICE CAPPUCCINO', 'កាពូឈីណូទឹកកក', 'Crafted fresh daily at our coffee bar', 1.25, null, '11111111-1111-4111-8111-111111111102', '', 24, true, 'sugar_level'),
  ('បាយមាន់អាំង', 'បាយមាន់អាំង', 'Crafted fresh daily at our coffee bar', 2.00, null, '11111111-1111-4111-8111-111111111104', '', 20, true, 'add_ons'),
  ('បាយសាច់ជ្រូក', 'បាយសាច់ជ្រូក', 'Crafted fresh daily at our coffee bar', 1.25, null, '11111111-1111-4111-8111-111111111104', '', 25, true, 'add_ons'),
  ('គុយទាវសាច់គោ', 'គុយទាវសាច់គោ', 'Crafted fresh daily at our coffee bar', 1.50, null, '11111111-1111-4111-8111-111111111104', '', 18, true, 'add_ons'),
  ('បាយឡុកឡាក់', 'បាយឡុកឡាក់', 'Crafted fresh daily at our coffee bar', 2.00, null, '11111111-1111-4111-8111-111111111104', '', 15, true, 'add_ons');

insert into public.banners (subtitle, title, image_url, is_active) values
  ('Welcome to', 'CROSSING COFFEE', '', true);

insert into public.site_settings (id) values (1)
on conflict (id) do nothing;
`;
