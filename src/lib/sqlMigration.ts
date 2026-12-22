export const SUPABASE_SQL_MIGRATION = `-- ============================================================
-- Crossing Coffee — Complete Supabase SQL Setup Script
-- ============================================================
-- Paste and run this entire script in your Supabase SQL Editor.
-- It is idempotent and safe to run more than once.

create extension if not exists "pgcrypto";

-- ============================================================
-- 1. TABLES
-- ============================================================

-- Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_kh text not null default '',
  slug text not null unique,
  icon text not null default 'coffee',
  sort_order integer not null default 0
);

-- Products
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
  add_on_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists add_on_ids jsonb not null default '[]'::jsonb;

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_published on public.products(is_published);

-- Add-Ons (dynamic food add-ons with optional extra price)
create table if not exists public.add_ons (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_kh text not null default '',
  extra_price numeric(10,2) not null default 0 check (extra_price >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

-- Orders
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

-- Banners
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  subtitle text not null default 'Welcome to',
  subtitle_kh text not null default 'សូមស្វាគមន៍មកកាន់',
  title text not null default 'CROSSING COFFEE',
  title_kh text not null default 'ក្រស៊ីង កាហ្វេ',
  image_url text not null default '',
  is_active boolean not null default false
);

-- Site Settings (single row, id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'CROSSING COFFEE',
  logo_url text not null default '',
  nav_links jsonb not null default '[{"label":"HOME","href":"#home"},{"label":"MENU","href":"#menu"},{"label":"CONTACT","href":"#contact"}]'::jsonb,
  overview_text text not null default 'Crossing Coffee is a welcoming local coffee bar serving handcrafted espresso, refreshing iced drinks, and freshly prepared Cambodian dishes every morning.',
  overview_text_kh text not null default 'Crossing Coffee គឺជាហាងកាហ្វេក្នុងស្រុកដ៏កក់ក្តៅ ដែលបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរស្រស់ៗរៀងរាល់ព្រឹក។',
  contact_email text not null default 'hello@crossingcoffee.com',
  opening_hours text not null default E'Mon–Fri: 6:30 AM – 8:00 PM\\nSat–Sun: 7:00 AM – 9:00 PM',
  contact_phones text not null default '012 345 678 / 098 765 432',
  location_text text not null default E'Crossing Coffee, Cambodia\\nStreet 271, Toul Kork, Phnom Penh\\nOrder ahead for fast pickup or local delivery.',
  location_text_kh text not null default E'Crossing Coffee កម្ពុជា\\nផ្លូវ 271 សង្កាត់ទួលគោក រាជធានីភ្នំពេញ\\nកម្ម៉ង់ជាមុនសម្រាប់មកយកផ្ទាល់ ឬដឹកជញ្ជូន។',
  copyright_text text not null default '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link text not null default 'https://t.me/crossingcoffee',
  messenger_link text not null default 'https://m.me/crossingcoffee'
);

-- Safe bilingual column upgrades for existing installations
alter table public.banners add column if not exists subtitle_kh text not null default 'សូមស្វាគមន៍មកកាន់';
alter table public.banners add column if not exists title_kh text not null default 'ក្រស៊ីង កាហ្វេ';
alter table public.site_settings add column if not exists overview_text_kh text not null default '';
alter table public.site_settings add column if not exists location_text_kh text not null default '';

-- ============================================================
-- 2. ROW LEVEL SECURITY (RLS) & POLICIES
-- ============================================================
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.add_ons enable row level security;
alter table public.orders enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;

-- Public storefront read access
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Public can read active add_ons" on public.add_ons;
create policy "Public can read active add_ons"
  on public.add_ons for select
  using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select
  using (is_published = true or auth.role() = 'authenticated');

drop policy if exists "Public can read active banners" on public.banners;
create policy "Public can read active banners"
  on public.banners for select
  using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

-- Public customer order submission
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  with check (true);

-- Authenticated admin full CRUD policies
-- (Note: this app's Express backend uses SUPABASE_SERVICE_ROLE_KEY on the server,
--  which bypasses RLS safely after verifying the admin session token.)
drop policy if exists "Admin manages categories" on public.categories;
create policy "Admin manages categories"
  on public.categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages products" on public.products;
create policy "Admin manages products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages add_ons" on public.add_ons;
create policy "Admin manages add_ons"
  on public.add_ons for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin reads orders" on public.orders;
create policy "Admin reads orders"
  on public.orders for select
  using (auth.role() = 'authenticated');

drop policy if exists "Admin updates orders" on public.orders;
create policy "Admin updates orders"
  on public.orders for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin deletes orders" on public.orders;
create policy "Admin deletes orders"
  on public.orders for delete
  using (auth.role() = 'authenticated');

drop policy if exists "Admin manages banners" on public.banners;
create policy "Admin manages banners"
  on public.banners for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin manages site settings" on public.site_settings;
create policy "Admin manages site settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================
-- 3. SEED DATA (idempotent)
-- ============================================================
insert into public.categories (id, name_en, name_kh, slug, icon, sort_order) values
  ('11111111-1111-4111-8111-111111111101', 'All', 'ទាំងអស់', 'all', 'grid', 0),
  ('11111111-1111-4111-8111-111111111102', 'Drink', 'ភេសជ្ជៈ', 'drink', 'cup', 1),
  ('11111111-1111-4111-8111-111111111103', 'Coffee', 'កាហ្វេ', 'coffee', 'coffee', 2),
  ('11111111-1111-4111-8111-111111111104', 'Food', 'អាហារ', 'food', 'utensils', 3)
on conflict (id) do nothing;

insert into public.add_ons (id, name_en, name_kh, extra_price, is_active, sort_order) values
  ('55555555-5555-4555-8555-555555555501', 'Soup Broth', 'ទឹកស៊ុប', 0.00, true, 0),
  ('55555555-5555-4555-8555-555555555502', 'Clear Soup', 'ស៊ុប', 0.00, true, 1),
  ('55555555-5555-4555-8555-555555555503', 'Extra Vegetables', 'បន្លែថែម', 0.00, true, 2)
on conflict (id) do nothing;

insert into public.products (
  id, name_en, name_kh, description, price, promotion_price,
  category_id, image_url, stock, is_published, options_type
) values
  (
    '22222222-2222-4222-8222-222222222201',
    'CROSSING COFFEE', 'កាហ្វេ ក្រស៊ីង',
    'Crafted fresh daily at our coffee bar',
    1.25, 1.13, '11111111-1111-4111-8111-111111111103',
    '/src/assets/images/crossing_coffee_duo_1797908962148.jpg',
    42, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'ICE LATTE', 'ឡាតេទឹកកក',
    'Crafted fresh daily at our coffee bar',
    1.25, null, '11111111-1111-4111-8111-111111111103',
    '/src/assets/images/iced_latte_cup_1797908963419.jpg',
    35, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'HOT LATTE', 'ឡាតេក្តៅ',
    'Crafted fresh daily at our coffee bar',
    1.00, null, '11111111-1111-4111-8111-111111111103',
    '/src/assets/images/hot_latte_art_1797908965193.jpg',
    28, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'ICE CAPPUCCINO', 'កាពូឈីណូទឹកកក',
    'Crafted fresh daily at our coffee bar',
    1.25, null, '11111111-1111-4111-8111-111111111102',
    '/src/assets/images/hot_latte_art_1797908965193.jpg',
    24, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    'CROSSING DUO ICED', 'ឈុតកាហ្វេទឹកកក ២កែវ',
    'Crafted fresh daily at our coffee bar',
    2.25, 2.00, '11111111-1111-4111-8111-111111111102',
    '/src/assets/images/crossing_coffee_duo_1797908962148.jpg',
    19, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    'CREAM ICE LATTE', 'ឡាតេគ្រីមទឹកកក',
    'Crafted fresh daily at our coffee bar',
    1.25, null, '11111111-1111-4111-8111-111111111102',
    '/src/assets/images/iced_latte_cup_1797908963419.jpg',
    30, true, 'sugar_level'
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    'បាយមាន់អាំង', 'បាយមាន់អាំង',
    'Crafted fresh daily at our coffee bar',
    2.00, null, '11111111-1111-4111-8111-111111111104',
    '/src/assets/images/bai_sach_moan_1797908964110.jpg',
    22, true, 'add_ons'
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    'បាយសាច់ជ្រូក', 'បាយសាច់ជ្រូក',
    'Crafted fresh daily at our coffee bar',
    1.25, null, '11111111-1111-4111-8111-111111111104',
    '/src/assets/images/bai_sach_chrouk_1797908965044.jpg',
    26, true, 'add_ons'
  ),
  (
    '22222222-2222-4222-8222-222222222209',
    'គុយទាវសាច់គោ', 'គុយទាវសាច់គោ',
    'Crafted fresh daily at our coffee bar',
    1.50, null, '11111111-1111-4111-8111-111111111104',
    '/src/assets/images/kuy_teav_soup_1797908965313.jpg',
    18, true, 'add_ons'
  ),
  (
    '22222222-2222-4222-8222-222222222210',
    'បាយឡុកឡាក់', 'បាយឡុកឡាក់',
    'Crafted fresh daily at our coffee bar',
    2.00, null, '11111111-1111-4111-8111-111111111104',
    '/src/assets/images/bai_sach_chrouk_1797908965044.jpg',
    15, true, 'add_ons'
  )
on conflict (id) do nothing;

insert into public.orders (
  id, customer_name, phone_number, address, note, items, total_amount, status
) values
  (
    '33333333-3333-4333-8333-333333333301',
    'Sophea Chan', '012 884 210', 'Toul Kork, Street 315', 'Extra ice please',
    '[{"product_id":"22222222-2222-4222-8222-222222222201","product_name":"CROSSING COFFEE","product_name_kh":"កាហ្វេ ក្រស៊ីង","option_type":"sugar_level","selected_sugar":"50%","quantity":2,"unit_price":1.13}]'::jsonb,
    2.26, 'pending'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Dara Sok', '098 441 903', 'Pickup at counter', 'No chili on the side',
    '[{"product_id":"22222222-2222-4222-8222-222222222207","product_name":"បាយមាន់អាំង","product_name_kh":"បាយមាន់អាំង","option_type":"add_ons","selected_add_ons":["ទឹកស៊ុប","បន្លែថែម"],"quantity":1,"unit_price":2.00}]'::jsonb,
    2.00, 'preparing'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'Vanna Lim', '015 220 778', 'BKK1, Street 63', '',
    '[{"product_id":"22222222-2222-4222-8222-222222222209","product_name":"គុយទាវសាច់គោ","product_name_kh":"គុយទាវសាច់គោ","option_type":"add_ons","selected_add_ons":["ស៊ុប"],"quantity":2,"unit_price":1.50}]'::jsonb,
    3.00, 'completed'
  )
on conflict (id) do nothing;

insert into public.banners (id, subtitle, subtitle_kh, title, title_kh, image_url, is_active) values
  ('44444444-4444-4444-8444-444444444401', 'Welcome to', 'សូមស្វាគមន៍មកកាន់', 'CROSSING COFFEE', 'ក្រស៊ីង កាហ្វេ', '', true)
on conflict (id) do nothing;

insert into public.site_settings (id) values (1)
on conflict (id) do nothing;

-- ============================================================
-- 4. STORAGE BUCKET: coffee-assets
-- ============================================================
insert into storage.buckets (id, name, public)
values ('coffee-assets', 'coffee-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read coffee-assets" on storage.objects;
create policy "Public read coffee-assets"
  on storage.objects for select
  using (bucket_id = 'coffee-assets');

drop policy if exists "Authenticated upload coffee-assets" on storage.objects;
create policy "Authenticated upload coffee-assets"
  on storage.objects for insert
  with check (bucket_id = 'coffee-assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated update coffee-assets" on storage.objects;
create policy "Authenticated update coffee-assets"
  on storage.objects for update
  using (bucket_id = 'coffee-assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete coffee-assets" on storage.objects;
create policy "Authenticated delete coffee-assets"
  on storage.objects for delete
  using (bucket_id = 'coffee-assets' and auth.role() = 'authenticated');

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
`;
