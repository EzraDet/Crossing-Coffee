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
  icon_url text,
  is_public boolean not null default true,
  sort_order integer not null default 0
);

alter table public.categories add column if not exists icon_url text;
alter table public.categories add column if not exists is_public boolean not null default true;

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

-- Cup Sizes (dynamic cup sizes shown on Home Customize section & Product Modal)
create table if not exists public.cup_sizes (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_kh text not null default '',
  short_code text not null default '',
  extra_price numeric(10,2) not null default 0 check (extra_price >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create index if not exists idx_cup_sizes_order on public.cup_sizes(sort_order);

-- Sugar Levels (dynamic sweetness levels shown on Home Customize section & Product Modal)
create table if not exists public.sugar_levels (
  id uuid primary key default gen_random_uuid(),
  label_en text not null,
  label_kh text not null default '',
  percentage text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create index if not exists idx_sugar_levels_order on public.sugar_levels(sort_order);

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
  sub_headline text not null default 'Speciality Fine Coffee',
  sub_headline_kh text not null default 'កាហ្វេពិសេសគុណភាពខ្ពស់',
  description text not null default 'Sip into bliss with our handcrafted specialty brews. Check our live café menu, sizes, and toppings before you visit Crossing Coffee in Phnom Penh, Cambodia.',
  description_kh text not null default 'រីករាយជាមួយកាហ្វេឆុងដោយដៃដ៏ឈ្ងុយឆ្ងាញ់របស់យើង។ ពិនិត្យមើលម៉ឺនុយ ទំហំ និងគ្រឿងបន្ថែមផ្ទាល់មុនពេលអញ្ជើញមកកាន់ Crossing Coffee នៅភ្នំពេញ។',
  primary_btn_label text not null default 'EXPLORE OUR MENU',
  primary_btn_label_kh text not null default 'មើលម៉ឺនុយរបស់យើង',
  primary_btn_href text not null default '#menu-section',
  secondary_btn_label text not null default 'HOURS & LOCATION',
  secondary_btn_label_kh text not null default 'ម៉ោងបើក និងទីតាំង',
  secondary_btn_href text not null default '/contact',
  image_url text not null default '',
  is_active boolean not null default false
);

-- Site Settings (single row, id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'CROSSING COFFEE',
  logo_url text not null default '',
  nav_links jsonb not null default '[{"label":"HOME","href":"#home"},{"label":"MENU","href":"#menu"},{"label":"CONTACT","href":"/contact"}]'::jsonb,
  overview_text text not null default 'Crossing Coffee is a welcoming local coffee bar serving handcrafted espresso, refreshing iced drinks, and freshly prepared Cambodian dishes every morning.',
  overview_text_kh text not null default 'Crossing Coffee គឺជាហាងកាហ្វេក្នុងស្រុកដ៏កក់ក្តៅ ដែលបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរស្រស់ៗរៀងរាល់ព្រឹក។',
  contact_email text not null default 'hello@crossingcoffee.com',
  opening_hours text not null default E'Mon–Fri: 6:30 AM – 7:30 PM\\nSat–Sun: 6:30 AM – 8:00 PM',
  contact_phones text not null default '012 345 678 / 098 765 432',
  location_text text not null default E'Crossing Coffee, Cambodia\\n#211, Toulkork, Sensok, PhnomPenh',
  location_text_kh text not null default E'Crossing Coffee កម្ពុជា\\n#211, ទួលគោក, សែនសុខ, ភ្នំពេញ',
  copyright_text text not null default '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link text not null default 'https://t.me/crossingcoffee',
  messenger_link text not null default 'https://m.me/crossingcoffee',
  contact_intro text not null default 'With our passion for coffee and warm neighborhood hospitality, we serve freshly roasted espresso, iced signature drinks, and Cambodian favorites every day. Reach out anytime for group orders, takeaway, or catering.',
  contact_intro_kh text not null default 'ជាមួយនឹងការស្រឡាញ់កាហ្វេ និងបដិសណ្ឋារកិច្ចដ៏កក់ក្តៅ យើងបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរជារៀងរាល់ថ្ងៃ។',
  contact_address text not null default '#211, Toulkork, Sensok, PhnomPenh',
  contact_address_kh text not null default '#211, ទួលគោក, សែនសុខ, ភ្នំពេញ',
  payment_title text not null default 'IN-STORE PAYMENT OPTION',
  payment_title_kh text not null default 'ជម្រើសទូទាត់នៅហាង',
  payment_description text not null default 'Cash and instant Bakong KHQR accepted at the counter.',
  payment_description_kh text not null default 'ទទួលសាច់ប្រាក់ និងការទូទាត់ Bakong KHQR រហ័សនៅបញ្ជរ។',
  hours_mon_fri text not null default '6:30 AM - 7:30 PM',
  hours_sat_sun text not null default '6:30 AM - 8:00 PM',
  google_maps_url text not null default 'https://www.google.com/maps/search/?api=1&query=Toul+Kork+Phnom+Penh+Cambodia',
  google_maps_embed_url text not null default 'https://maps.google.com/maps?q=Toul+Kork,+Phnom+Penh,+Cambodia&t=&z=14&ie=UTF8&iwloc=&output=embed',
  contact_form_subtitle text not null default 'Questions about our drinks, group orders, or private coffee catering? Write us a note.',
  contact_form_subtitle_kh text not null default 'មានសំណួរអំពីភេសជ្ជៈ ការកម្ម៉ង់ជាក្រុម ឬសេវាកាហ្វេសម្រាប់កម្មវិធីផ្សេងៗ? សូមផ្ញើសារមកយើង។',
  show_customize_section boolean not null default true,
  seasonal_effect text not null default 'snow' check (seasonal_effect in ('none', 'gold_sparkles', 'snow', 'rain', 'petals', 'hearts', 'festive')),
  show_steam boolean not null default true
);

-- Contact Messages (Get In Touch Form)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Upgrade legacy contact_messages.name column -> full_name without data loss
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'contact_messages'
      and column_name = 'name'
  ) and not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'contact_messages'
      and column_name = 'full_name'
  ) then
    alter table public.contact_messages rename column name to full_name;
  end if;
end $$;

create index if not exists idx_contact_messages_created on public.contact_messages(created_at desc);
create index if not exists idx_contact_messages_is_read on public.contact_messages(is_read);

-- Safe column upgrades for existing installations
alter table public.banners add column if not exists subtitle_kh text not null default 'សូមស្វាគមន៍មកកាន់';
alter table public.banners add column if not exists title_kh text not null default 'ក្រស៊ីង កាហ្វេ';
alter table public.banners add column if not exists sub_headline text not null default 'Speciality Fine Coffee';
alter table public.banners add column if not exists sub_headline_kh text not null default 'កាហ្វេពិសេសគុណភាពខ្ពស់';
alter table public.banners add column if not exists description text not null default 'Sip into bliss with our handcrafted specialty brews. Check our live café menu, sizes, and toppings before you visit Crossing Coffee in Phnom Penh, Cambodia.';
alter table public.banners add column if not exists description_kh text not null default '';
alter table public.banners add column if not exists primary_btn_label text not null default 'EXPLORE OUR MENU';
alter table public.banners add column if not exists primary_btn_label_kh text not null default 'មើលម៉ឺនុយរបស់យើង';
alter table public.banners add column if not exists primary_btn_href text not null default '#menu-section';
alter table public.banners add column if not exists secondary_btn_label text not null default 'HOURS & LOCATION';
alter table public.banners add column if not exists secondary_btn_label_kh text not null default 'ម៉ោងបើក និងទីតាំង';
alter table public.banners add column if not exists secondary_btn_href text not null default '/contact';

alter table public.site_settings add column if not exists overview_text_kh text not null default '';
alter table public.site_settings add column if not exists location_text_kh text not null default '';
alter table public.site_settings add column if not exists contact_intro text not null default '';
alter table public.site_settings add column if not exists contact_intro_kh text not null default '';
alter table public.site_settings add column if not exists contact_address text not null default '#211, Toulkork, Sensok, PhnomPenh';
alter table public.site_settings add column if not exists contact_address_kh text not null default '';
alter table public.site_settings add column if not exists payment_title text not null default 'IN-STORE PAYMENT OPTION';
alter table public.site_settings add column if not exists payment_title_kh text not null default '';
alter table public.site_settings add column if not exists payment_description text not null default 'Cash and instant Bakong KHQR accepted at the counter.';
alter table public.site_settings add column if not exists payment_description_kh text not null default '';
alter table public.site_settings add column if not exists hours_mon_fri text not null default '6:30 AM - 7:30 PM';
alter table public.site_settings add column if not exists hours_sat_sun text not null default '6:30 AM - 8:00 PM';
alter table public.site_settings add column if not exists google_maps_url text not null default '';
alter table public.site_settings add column if not exists google_maps_embed_url text not null default '';
alter table public.site_settings add column if not exists contact_form_subtitle text not null default '';
alter table public.site_settings add column if not exists contact_form_subtitle_kh text not null default '';
alter table public.site_settings add column if not exists show_customize_section boolean not null default true;
alter table public.site_settings add column if not exists seasonal_effect text not null default 'snow';
alter table public.site_settings add column if not exists show_steam boolean not null default true;

-- ============================================================
-- 2. ROW LEVEL SECURITY (RLS) & POLICIES
-- ============================================================
-- Public (anon): SELECT categories, products (published), add_ons (active),
--                banners (active), site_settings; INSERT orders only.
-- Authenticated (admin): FULL access (SELECT, INSERT, UPDATE, DELETE)
--                        across all tables and storage objects.
-- Create your admin account in Supabase Dashboard -> Authentication -> Users.

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.add_ons enable row level security;
alter table public.cup_sizes enable row level security;
alter table public.sugar_levels enable row level security;
alter table public.orders enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

-- Clean up any legacy policies before applying tightened rules
drop policy if exists "Public can read categories" on public.categories;
drop policy if exists "Public can read active add_ons" on public.add_ons;
drop policy if exists "Public can read active cup_sizes" on public.cup_sizes;
drop policy if exists "Public can read active sugar_levels" on public.sugar_levels;
drop policy if exists "Public can read published products" on public.products;
drop policy if exists "Public can read active banners" on public.banners;
drop policy if exists "Public can read site settings" on public.site_settings;
drop policy if exists "Public can create orders" on public.orders;
drop policy if exists "Public can create contact messages" on public.contact_messages;
drop policy if exists "Admin manages categories" on public.categories;
drop policy if exists "Admin manages products" on public.products;
drop policy if exists "Admin manages add_ons" on public.add_ons;
drop policy if exists "Admin manages cup_sizes" on public.cup_sizes;
drop policy if exists "Admin manages sugar_levels" on public.sugar_levels;
drop policy if exists "Admin manages orders" on public.orders;
drop policy if exists "Admin reads orders" on public.orders;
drop policy if exists "Admin updates orders" on public.orders;
drop policy if exists "Admin deletes orders" on public.orders;
drop policy if exists "Admin manages banners" on public.banners;
drop policy if exists "Admin manages site settings" on public.site_settings;
drop policy if exists "Admin manages contact messages" on public.contact_messages;

-- Public (anon) read-only catalog & settings policies
create policy "Public can read categories"
  on public.categories for select
  to anon
  using (is_public = true);

create policy "Public can read published products"
  on public.products for select
  to anon
  using (is_published = true);

create policy "Public can read active add_ons"
  on public.add_ons for select
  to anon
  using (is_active = true);

create policy "Public can read active cup_sizes"
  on public.cup_sizes for select
  to anon
  using (is_active = true);

create policy "Public can read active sugar_levels"
  on public.sugar_levels for select
  to anon
  using (is_active = true);

create policy "Public can read active banners"
  on public.banners for select
  to anon
  using (is_active = true);

create policy "Public can read site settings"
  on public.site_settings for select
  to anon
  using (true);

-- Public (anon) order submission only (no SELECT / UPDATE / DELETE on orders)
create policy "Public can create orders"
  on public.orders for insert
  to anon
  with check (true);

-- Authenticated admin full CRUD policies across all tables
create policy "Admin manages categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages add_ons"
  on public.add_ons for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages cup_sizes"
  on public.cup_sizes for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages sugar_levels"
  on public.sugar_levels for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages banners"
  on public.banners for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin manages site settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- Public (anon) contact form submission only (no SELECT / UPDATE / DELETE)
create policy "Public can create contact messages"
  on public.contact_messages for insert
  to anon
  with check (true);

create policy "Admin manages contact messages"
  on public.contact_messages for all
  to authenticated
  using (true)
  with check (true);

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

insert into public.cup_sizes (id, name_en, name_kh, short_code, extra_price, sort_order, is_active) values
  ('66666666-6666-4666-8666-666666666601', 'Medium', 'ទំហំកណ្តាល', 'M', 0.00, 0, true),
  ('66666666-6666-4666-8666-666666666602', 'Large', 'ទំហំធំ', 'L', 0.50, 1, true),
  ('66666666-6666-4666-8666-666666666603', 'Extra Large', 'ទំហំធំពិសេស', 'XL', 0.75, 2, true)
on conflict (id) do nothing;

insert into public.sugar_levels (id, label_en, label_kh, percentage, sort_order, is_active) values
  ('77777777-7777-4777-8777-777777777701', 'No Sugar', 'មិនផ្អែម', '0%', 0, true),
  ('77777777-7777-4777-8777-777777777702', 'Less Sugar', 'ផ្អែមតិច', '25%', 1, true),
  ('77777777-7777-4777-8777-777777777703', 'Normal Sugar', 'ផ្អែមល្មម', '50%', 2, true),
  ('77777777-7777-4777-8777-777777777704', 'Sweet', 'ផ្អែម', '70%', 3, true),
  ('77777777-7777-4777-8777-777777777705', 'Extra Sweet', 'ផ្អែមខ្លាំង', '100%', 4, true)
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
  to anon, authenticated
  using (bucket_id = 'coffee-assets');

drop policy if exists "Authenticated upload coffee-assets" on storage.objects;
drop policy if exists "Authenticated update coffee-assets" on storage.objects;
drop policy if exists "Authenticated delete coffee-assets" on storage.objects;
drop policy if exists "Authenticated manage coffee-assets" on storage.objects;

create policy "Authenticated manage coffee-assets"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'coffee-assets')
  with check (bucket_id = 'coffee-assets');

-- ============================================================
-- 5. REALTIME REPLICATION: orders & contact_messages tables
-- ============================================================
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'contact_messages'
  ) then
    alter publication supabase_realtime add table public.contact_messages;
  end if;
end $$;

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
`;
