import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import type {
  AddOn,
  Banner,
  Category,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
} from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');

// Optional Supabase server client (uses service role key strictly on server)
const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
const supabaseAdmin: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

type SupabaseStatus = 'connected' | 'needs_migration' | 'local';
let cachedSupabaseStatus: { value: SupabaseStatus; checkedAt: number } | null = null;
const SUPABASE_STATUS_TTL_MS = 15_000;

function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  if (e.code === 'PGRST205' || e.code === '42P01') return true;
  const msg = String(e.message || '').toLowerCase();
  return msg.includes('could not find the table') || msg.includes('does not exist');
}

function isMissingColumnError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  if (e.code === 'PGRST204' || e.code === '42703') return true;
  const msg = String(e.message || '').toLowerCase();
  return msg.includes('could not find the') && msg.includes('column');
}

function formatError(err: unknown): string {
  if (!err) return 'Unknown error';
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && 'message' in err) {
    const e = err as { code?: string; message?: string };
    return `${e.code ? `[${e.code}] ` : ''}${e.message || String(err)}`;
  }
  return String(err);
}

async function getSupabaseStatus(): Promise<SupabaseStatus> {
  if (!supabaseAdmin) return 'local';
  const now = Date.now();
  if (cachedSupabaseStatus && now - cachedSupabaseStatus.checkedAt < SUPABASE_STATUS_TTL_MS) {
    return cachedSupabaseStatus.value;
  }
  const { error } = await supabaseAdmin.from('categories').select('id').limit(1);
  if (error) {
    if (isMissingTableError(error)) {
      if (cachedSupabaseStatus?.value !== 'needs_migration') {
        console.warn(
          'Supabase connected, but tables are missing (run supabase/schema.sql in Supabase SQL Editor). Falling back to built-in datastore.'
        );
      }
      cachedSupabaseStatus = { value: 'needs_migration', checkedAt: now };
      return 'needs_migration';
    }
    throw error;
  }
  cachedSupabaseStatus = { value: 'connected', checkedAt: now };
  return 'connected';
}

async function canUseSupabase(): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    return (await getSupabaseStatus()) === 'connected';
  } catch (err) {
    console.warn('Supabase readiness check failed, falling back to local datastore:', formatError(err));
    cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
    return false;
  }
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const activeSessions = new Map<string, number>();

interface LocalDatabase {
  adminPasswordHash: string | null;
  categories: Category[];
  add_ons: AddOn[];
  products: Product[];
  orders: Order[];
  banners: Banner[];
  settings: SiteSettings;
}

const DEFAULT_ADD_ONS: AddOn[] = [
  {
    id: '55555555-5555-4555-8555-555555555501',
    name_en: 'Soup Broth',
    name_kh: 'ទឹកស៊ុប',
    extra_price: 0,
    is_active: true,
    sort_order: 0,
  },
  {
    id: '55555555-5555-4555-8555-555555555502',
    name_en: 'Clear Soup',
    name_kh: 'ស៊ុប',
    extra_price: 0,
    is_active: true,
    sort_order: 1,
  },
  {
    id: '55555555-5555-4555-8555-555555555503',
    name_en: 'Extra Vegetables',
    name_kh: 'បន្លែថែម',
    extra_price: 0,
    is_active: true,
    sort_order: 2,
  },
];

const IMG_CROSSING_DUO = '/src/assets/images/crossing_coffee_duo_1797908962148.jpg';
const IMG_ICE_LATTE = '/src/assets/images/iced_latte_cup_1797908963419.jpg';
const IMG_HOT_LATTE = '/src/assets/images/hot_latte_art_1797908965193.jpg';
const IMG_BAI_MOAN = '/src/assets/images/bai_sach_moan_1797908964110.jpg';
const IMG_BAI_CHROUK = '/src/assets/images/bai_sach_chrouk_1797908965044.jpg';
const IMG_KUY_TEAV = '/src/assets/images/kuy_teav_soup_1797908965313.jpg';

const DEFAULT_CAT_ALL = '11111111-1111-4111-8111-111111111101';
const DEFAULT_CAT_DRINK = '11111111-1111-4111-8111-111111111102';
const DEFAULT_CAT_COFFEE = '11111111-1111-4111-8111-111111111103';
const DEFAULT_CAT_FOOD = '11111111-1111-4111-8111-111111111104';

function createInitialDb(): LocalDatabase {
  const now = Date.now();
  return {
    adminPasswordHash: null,
    categories: [
      { id: DEFAULT_CAT_ALL, name_en: 'All', name_kh: 'ទាំងអស់', slug: 'all', icon: 'grid', sort_order: 0 },
      { id: DEFAULT_CAT_DRINK, name_en: 'Drink', name_kh: 'ភេសជ្ជៈ', slug: 'drink', icon: 'cup', sort_order: 1 },
      { id: DEFAULT_CAT_COFFEE, name_en: 'Coffee', name_kh: 'កាហ្វេ', slug: 'coffee', icon: 'coffee', sort_order: 2 },
      { id: DEFAULT_CAT_FOOD, name_en: 'Food', name_kh: 'អាហារ', slug: 'food', icon: 'utensils', sort_order: 3 },
    ],
    add_ons: DEFAULT_ADD_ONS.map((a) => ({ ...a })),
    products: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        name_en: 'CROSSING COFFEE',
        name_kh: 'កាហ្វេ ក្រស៊ីង',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.25,
        promotion_price: 1.13,
        category_id: DEFAULT_CAT_COFFEE,
        image_url: IMG_CROSSING_DUO,
        stock: 42,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222202',
        name_en: 'ICE LATTE',
        name_kh: 'ឡាតេទឹកកក',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.25,
        promotion_price: null,
        category_id: DEFAULT_CAT_COFFEE,
        image_url: IMG_ICE_LATTE,
        stock: 35,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 44).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222203',
        name_en: 'HOT LATTE',
        name_kh: 'ឡាតេក្តៅ',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.0,
        promotion_price: null,
        category_id: DEFAULT_CAT_COFFEE,
        image_url: IMG_HOT_LATTE,
        stock: 28,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 40).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222204',
        name_en: 'ICE CAPPUCCINO',
        name_kh: 'កាពូឈីណូទឹកកក',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.25,
        promotion_price: null,
        category_id: DEFAULT_CAT_DRINK,
        image_url: IMG_HOT_LATTE,
        stock: 24,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222205',
        name_en: 'CROSSING DUO ICED',
        name_kh: 'ឈុតកាហ្វេទឹកកក ២កែវ',
        description: 'Crafted fresh daily at our coffee bar',
        price: 2.25,
        promotion_price: 2.0,
        category_id: DEFAULT_CAT_DRINK,
        image_url: IMG_CROSSING_DUO,
        stock: 19,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 32).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222206',
        name_en: 'CREAM ICE LATTE',
        name_kh: 'ឡាតេគ្រីមទឹកកក',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.25,
        promotion_price: null,
        category_id: DEFAULT_CAT_DRINK,
        image_url: IMG_ICE_LATTE,
        stock: 30,
        is_published: true,
        options_type: 'sugar_level',
        created_at: new Date(now - 1000 * 60 * 60 * 28).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222207',
        name_en: 'បាយមាន់អាំង',
        name_kh: 'បាយមាន់អាំង',
        description: 'Crafted fresh daily at our coffee bar',
        price: 2.0,
        promotion_price: null,
        category_id: DEFAULT_CAT_FOOD,
        image_url: IMG_BAI_MOAN,
        stock: 22,
        is_published: true,
        options_type: 'add_ons',
        created_at: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222208',
        name_en: 'បាយសាច់ជ្រូក',
        name_kh: 'បាយសាច់ជ្រូក',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.25,
        promotion_price: null,
        category_id: DEFAULT_CAT_FOOD,
        image_url: IMG_BAI_CHROUK,
        stock: 26,
        is_published: true,
        options_type: 'add_ons',
        created_at: new Date(now - 1000 * 60 * 60 * 20).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222209',
        name_en: 'គុយទាវសាច់គោ',
        name_kh: 'គុយទាវសាច់គោ',
        description: 'Crafted fresh daily at our coffee bar',
        price: 1.5,
        promotion_price: null,
        category_id: DEFAULT_CAT_FOOD,
        image_url: IMG_KUY_TEAV,
        stock: 18,
        is_published: true,
        options_type: 'add_ons',
        created_at: new Date(now - 1000 * 60 * 60 * 16).toISOString(),
      },
      {
        id: '22222222-2222-4222-8222-222222222210',
        name_en: 'បាយឡុកឡាក់',
        name_kh: 'បាយឡុកឡាក់',
        description: 'Crafted fresh daily at our coffee bar',
        price: 2.0,
        promotion_price: null,
        category_id: DEFAULT_CAT_FOOD,
        image_url: IMG_BAI_CHROUK,
        stock: 15,
        is_published: true,
        options_type: 'add_ons',
        created_at: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
      },
    ],
    orders: [
      {
        id: '33333333-3333-4333-8333-333333333301',
        customer_name: 'Sophea Chan',
        phone_number: '012 884 210',
        address: 'Toul Kork, Street 315',
        note: 'Extra ice please',
        items: [
          {
            product_id: '22222222-2222-4222-8222-222222222201',
            product_name: 'CROSSING COFFEE',
            product_name_kh: 'កាហ្វេ ក្រស៊ីង',
            option_type: 'sugar_level',
            selected_sugar: '50%',
            quantity: 2,
            unit_price: 1.13,
          },
        ],
        total_amount: 2.26,
        status: 'pending',
        created_at: new Date(now - 1000 * 60 * 25).toISOString(),
      },
      {
        id: '33333333-3333-4333-8333-333333333302',
        customer_name: 'Dara Sok',
        phone_number: '098 441 903',
        address: 'Pickup at counter',
        note: 'No chili on the side',
        items: [
          {
            product_id: '22222222-2222-4222-8222-222222222207',
            product_name: 'បាយមាន់អាំង',
            product_name_kh: 'បាយមាន់អាំង',
            option_type: 'add_ons',
            selected_add_ons: ['ទឹកស៊ុប', 'បន្លែថែម'],
            quantity: 1,
            unit_price: 2.0,
          },
        ],
        total_amount: 2.0,
        status: 'preparing',
        created_at: new Date(now - 1000 * 60 * 80).toISOString(),
      },
      {
        id: '33333333-3333-4333-8333-333333333303',
        customer_name: 'Vanna Lim',
        phone_number: '015 220 778',
        address: 'BKK1, Street 63',
        note: '',
        items: [
          {
            product_id: '22222222-2222-4222-8222-222222222209',
            product_name: 'គុយទាវសាច់គោ',
            product_name_kh: 'គុយទាវសាច់គោ',
            option_type: 'add_ons',
            selected_add_ons: ['ស៊ុប'],
            quantity: 2,
            unit_price: 1.5,
          },
        ],
        total_amount: 3.0,
        status: 'completed',
        created_at: new Date(now - 1000 * 60 * 240).toISOString(),
      },
    ],
    banners: [
      {
        id: '44444444-4444-4444-8444-444444444401',
        subtitle: 'Welcome to',
        subtitle_kh: 'សូមស្វាគមន៍មកកាន់',
        title: 'CROSSING COFFEE',
        title_kh: 'ក្រស៊ីង កាហ្វេ',
        image_url: '',
        is_active: true,
      },
    ],
    settings: {
      id: 1,
      shop_name: 'CROSSING COFFEE',
      logo_url: '',
      nav_links: [
        { label: 'HOME', href: '#home' },
        { label: 'MENU', href: '#menu' },
        { label: 'CONTACT', href: '#contact' },
      ],
      overview_text:
        'Crossing Coffee is a welcoming local coffee bar serving handcrafted espresso, refreshing iced drinks, and freshly prepared Cambodian dishes every morning.',
      overview_text_kh:
        'Crossing Coffee គឺជាហាងកាហ្វេក្នុងស្រុកដ៏កក់ក្តៅ ដែលបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរស្រស់ៗរៀងរាល់ព្រឹក។',
      contact_email: 'hello@crossingcoffee.com',
      opening_hours: 'Mon–Fri: 6:30 AM – 8:00 PM\nSat–Sun: 7:00 AM – 9:00 PM',
      contact_phones: '012 345 678 / 098 765 432',
      location_text:
        'Crossing Coffee, Cambodia\nStreet 271, Toul Kork, Phnom Penh\nOrder ahead for fast pickup or local delivery.',
      location_text_kh:
        'Crossing Coffee កម្ពុជា\nផ្លូវ 271 សង្កាត់ទួលគោក រាជធានីភ្នំពេញ\nកម្ម៉ង់ជាមុនសម្រាប់មកយកផ្ទាល់ ឬដឹកជញ្ជូន។',
      copyright_text: '© 2026 CROSSING COFFEE. All rights reserved.',
      telegram_link: 'https://t.me/crossingcoffee',
      messenger_link: 'https://m.me/crossingcoffee',
    },
  };
}

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readLocalDb(): LocalDatabase {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
  if (!Array.isArray(parsed.add_ons)) {
    parsed.add_ons = DEFAULT_ADD_ONS.map((a) => ({ ...a }));
    fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2), 'utf-8');
  }
  return parsed as LocalDatabase;
}

function writeLocalDb(db: LocalDatabase) {
  ensureDirectories();
  fs.writeFileSync(STORE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(password: string, expectedPasscode: string): boolean {
  const a = Buffer.from(password, 'utf-8');
  const b = Buffer.from(expectedPasscode, 'utf-8');
  const maxLen = Math.max(a.length, b.length, 1);
  const paddedA = Buffer.alloc(maxLen);
  const paddedB = Buffer.alloc(maxLen);
  a.copy(paddedA);
  b.copy(paddedB);
  const eq = crypto.timingSafeEqual(paddedA, paddedB);
  return eq && a.length === b.length;
}

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const expiry = activeSessions.get(token);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function extractBearer(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  next();
}

// Validation schemas
const safeUrlSchema = z
  .string()
  .max(600)
  .refine(
    (val) => {
      if (!val || val.startsWith('/')) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must be a relative path or http/https URL.' }
  );

const productCreateSchema = z.object({
  name_en: z.string().trim().min(1).max(160),
  name_kh: z.string().trim().max(160).default(''),
  description: z.string().trim().max(500).default('Crafted fresh daily at our coffee bar'),
  price: z.number().finite().min(0).max(9999),
  promotion_price: z.number().finite().min(0).max(9999).nullable().optional(),
  category_id: z.string().trim().min(1),
  image_url: safeUrlSchema.default(''),
  stock: z.number().int().min(0).max(100000).default(0),
  is_published: z.boolean().default(true),
  options_type: z.enum(['sugar_level', 'add_ons']).default('sugar_level'),
  add_on_ids: z.array(z.string().trim().min(1)).max(100).optional(),
});

const addOnCreateSchema = z.object({
  name_en: z.string().trim().min(1).max(80),
  name_kh: z.string().trim().max(80).default(''),
  extra_price: z.number().finite().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(0),
});

const categoryCreateSchema = z.object({
  name_en: z.string().trim().min(1).max(80),
  name_kh: z.string().trim().max(80).default(''),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/i, 'Slug can only contain letters, numbers, and hyphens.'),
  icon: z.string().trim().min(1).max(40).default('coffee'),
  sort_order: z.number().int().min(0).max(999).default(0),
});

const orderCreateSchema = z.object({
  customer_name: z.string().trim().min(1).max(120),
  phone_number: z.string().trim().min(4).max(40),
  address: z.string().trim().max(300).default(''),
  note: z.string().trim().max(500).default(''),
  product_id: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(99),
  selected_sugar: z.string().trim().max(20).nullable().optional(),
  selected_add_ons: z.array(z.string().trim().max(80)).max(20).optional(),
  selected_add_on_ids: z.array(z.string().trim().min(1)).max(20).optional(),
});

const orderStatusSchema = z.object({
  status: z.enum(['pending', 'preparing', 'completed', 'cancelled']),
});

const bannerCreateSchema = z.object({
  subtitle: z.string().trim().max(120).default('Welcome to'),
  subtitle_kh: z.string().trim().max(120).optional(),
  title: z.string().trim().min(1).max(120),
  title_kh: z.string().trim().max(120).optional(),
  image_url: safeUrlSchema.default(''),
  is_active: z.boolean().default(false),
});

const settingsUpdateSchema = z.object({
  shop_name: z.string().trim().min(1).max(100).optional(),
  logo_url: safeUrlSchema.optional(),
  nav_links: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        href: z.string().trim().min(1).max(200),
      })
    )
    .max(8)
    .optional(),
  overview_text: z.string().trim().max(1000).optional(),
  overview_text_kh: z.string().trim().max(1000).optional(),
  contact_email: z.string().trim().max(160).optional(),
  opening_hours: z.string().trim().max(400).optional(),
  contact_phones: z.string().trim().max(200).optional(),
  location_text: z.string().trim().max(600).optional(),
  location_text_kh: z.string().trim().max(600).optional(),
  copyright_text: z.string().trim().max(200).optional(),
  telegram_link: safeUrlSchema.optional(),
  messenger_link: safeUrlSchema.optional(),
});

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  dataBase64: z.string().min(10).max(6_000_000),
});

// Unified repository helpers (Supabase when configured & migrated, local JSON store otherwise)
async function getCategories(): Promise<Category[]> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (!error) return (data || []) as Category[];
    if (!isMissingTableError(error)) throw error;
    cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
  }
  return [...readLocalDb().categories].sort((a, b) => a.sort_order - b.sort_order);
}

async function getAddOns(): Promise<AddOn[]> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin
      .from('add_ons')
      .select('*')
      .order('sort_order', { ascending: true });
    if (!error) {
      return (data || []).map((a) => ({
        ...a,
        extra_price: Number(a.extra_price || 0),
      })) as AddOn[];
    }
    if (!isMissingTableError(error)) throw error;
  }
  return [...readLocalDb().add_ons].sort((a, b) => a.sort_order - b.sort_order);
}

async function getProducts(): Promise<Product[]> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) {
      return (data || []).map((p) => ({
        ...p,
        price: Number(p.price),
        promotion_price: p.promotion_price === null ? null : Number(p.promotion_price),
        add_on_ids: Array.isArray(p.add_on_ids) ? p.add_on_ids : [],
      })) as Product[];
    }
    if (!isMissingTableError(error)) throw error;
    cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
  }
  return [...readLocalDb().products]
    .map((p) => ({
      ...p,
      add_on_ids: Array.isArray(p.add_on_ids) ? p.add_on_ids : [],
    }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

async function getBanners(): Promise<Banner[]> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin.from('banners').select('*');
    if (!error) return (data || []) as Banner[];
    if (!isMissingTableError(error)) throw error;
    cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
  }
  return readLocalDb().banners;
}

async function getOrders(): Promise<Order[]> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) {
      return (data || []).map((o) => ({
        ...o,
        total_amount: Number(o.total_amount),
      })) as Order[];
    }
    if (!isMissingTableError(error)) throw error;
    cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
  }
  return [...readLocalDb().orders].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

async function getSettings(): Promise<SiteSettings> {
  if (supabaseAdmin && (await canUseSupabase())) {
    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (!error && data) return data as SiteSettings;
    if (error && error.code !== 'PGRST116') {
      if (!isMissingTableError(error)) throw error;
      cachedSupabaseStatus = { value: 'needs_migration', checkedAt: Date.now() };
    }
  }
  return readLocalDb().settings;
}

async function startServer() {
  ensureDirectories();
  readLocalDb(); // seed on first boot

  const app = express();
  app.use(express.json({ limit: '8mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // ---------- Auth Routes ----------
  app.get('/api/auth/status', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    const db = readLocalDb();
    const token = extractBearer(req);
    res.json({
      authenticated: isTokenValid(token),
      setupRequired: !envPasscode && !db.adminPasswordHash,
      envControlled: Boolean(envPasscode),
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode) {
      res.status(409).json({ error: 'Admin passcode is managed via environment secrets.' });
      return;
    }
    const db = readLocalDb();
    if (db.adminPasswordHash) {
      res.status(409).json({ error: 'Admin password is already configured. Please sign in.' });
      return;
    }
    const parsed = z.object({ password: z.string().min(6).max(128) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    db.adminPasswordHash = hashPassword(parsed.data.password);
    writeLocalDb(db);
    const token = issueSessionToken();
    res.status(201).json({ token });
  });

  app.post('/api/auth/login', (req, res) => {
    const parsed = z.object({ password: z.string().min(1).max(128) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter your admin password.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode) {
      if (!verifyEnvPasscode(parsed.data.password, envPasscode)) {
        res.status(401).json({ error: 'Incorrect admin password.' });
        return;
      }
      res.json({ token: issueSessionToken() });
      return;
    }
    const db = readLocalDb();
    if (!db.adminPasswordHash) {
      res.status(409).json({ error: 'Admin password has not been set up yet.' });
      return;
    }
    if (!verifyPasswordHash(parsed.data.password, db.adminPasswordHash)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    res.json({ token: issueSessionToken() });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearer(req);
    if (token) activeSessions.delete(token);
    res.json({ ok: true });
  });

  // ---------- Public Storefront Routes ----------
  app.get('/api/storefront', async (_req, res) => {
    try {
      const [categories, products, addOns, banners, settings] = await Promise.all([
        getCategories(),
        getProducts(),
        getAddOns(),
        getBanners(),
        getSettings(),
      ]);
      const publishedProducts = products.filter((p) => p.is_published);
      const activeAddOns = addOns.filter((a) => a.is_active);
      const activeBanner = banners.find((b) => b.is_active) || banners[0] || null;
      res.json({
        categories,
        products: publishedProducts,
        addOns: activeAddOns,
        banner: activeBanner,
        settings,
      });
    } catch (err) {
      console.error('Storefront error:', formatError(err));
      res.status(500).json({ error: 'Failed to load storefront data.' });
    }
  });

  app.post('/api/orders', async (req, res) => {
    const parsed = orderCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order details.' });
      return;
    }
    try {
      const input = parsed.data;
      const [products, allAddOns] = await Promise.all([getProducts(), getAddOns()]);
      const product = products.find((p) => p.id === input.product_id && p.is_published);
      if (!product) {
        res.status(404).json({ error: 'Selected menu item is no longer available.' });
        return;
      }

      const basePrice =
        product.promotion_price !== null && product.promotion_price < product.price
          ? product.promotion_price
          : product.price;

      // Authoritative server-side add-on lookup and extra price calculation
      let matchedAddOns: AddOn[] = [];
      if (product.options_type === 'add_ons') {
        const activeAddOns = allAddOns.filter((a) => a.is_active);
        const allowedIds = Array.isArray(product.add_on_ids) && product.add_on_ids.length > 0
          ? new Set(product.add_on_ids)
          : null;
        const eligibleAddOns = allowedIds
          ? activeAddOns.filter((a) => allowedIds.has(a.id))
          : activeAddOns;

        if (input.selected_add_on_ids && input.selected_add_on_ids.length > 0) {
          const requestedIds = new Set(input.selected_add_on_ids);
          matchedAddOns = eligibleAddOns.filter((a) => requestedIds.has(a.id));
        } else if (input.selected_add_ons && input.selected_add_ons.length > 0) {
          const requestedNames = new Set(input.selected_add_ons);
          matchedAddOns = eligibleAddOns.filter(
            (a) => requestedNames.has(a.name_kh) || requestedNames.has(a.name_en)
          );
        }
      }

      const addOnsExtra = Number(
        matchedAddOns.reduce((sum, a) => sum + Number(a.extra_price || 0), 0).toFixed(2)
      );
      const unitPrice = Number((basePrice + addOnsExtra).toFixed(2));
      const totalAmount = Number((unitPrice * input.quantity).toFixed(2));
      const selectedAddOnLabels = matchedAddOns.map((a) =>
        a.name_kh && a.name_kh.trim() ? a.name_kh : a.name_en
      );

      const orderPayload: Omit<Order, 'id' | 'created_at'> = {
        customer_name: input.customer_name,
        phone_number: input.phone_number,
        address: input.address,
        note: input.note,
        items: [
          {
            product_id: product.id,
            product_name: product.name_en,
            product_name_kh: product.name_kh,
            option_type: product.options_type,
            selected_sugar:
              product.options_type === 'sugar_level' ? input.selected_sugar || '50%' : null,
            selected_add_ons:
              product.options_type === 'add_ons' ? selectedAddOnLabels : [],
            selected_add_on_ids:
              product.options_type === 'add_ons' ? matchedAddOns.map((a) => a.id) : [],
            add_ons_total: addOnsExtra,
            quantity: input.quantity,
            unit_price: unitPrice,
          },
        ],
        total_amount: totalAmount,
        status: 'pending',
      };

      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('orders')
          .insert(orderPayload)
          .select('*')
          .single();
        if (error) throw error;
        res.status(201).json({ ...data, total_amount: Number(data.total_amount) });
        return;
      }

      const db = readLocalDb();
      const newOrder: Order = {
        id: crypto.randomUUID(),
        ...orderPayload,
        created_at: new Date().toISOString(),
      };
      db.orders.unshift(newOrder);
      // Reduce stock smoothly if stock > 0
      const targetProd = db.products.find((p) => p.id === product.id);
      if (targetProd && targetProd.stock > 0) {
        targetProd.stock = Math.max(0, targetProd.stock - input.quantity);
      }
      writeLocalDb(db);
      res.status(201).json(newOrder);
    } catch (err) {
      console.error('Order creation error:', err);
      res.status(500).json({ error: 'Unable to submit order right now.' });
    }
  });

  // ---------- Protected Admin Routes ----------
  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    try {
      const [orders, products] = await Promise.all([getOrders(), getProducts()]);
      const revenue = orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
      const pendingOrders = orders.filter((o) => o.status === 'pending').length;
      const supabaseStatus = await getSupabaseStatus().catch(() => 'needs_migration' as SupabaseStatus);
      res.json({
        totalOrders: orders.length,
        revenue: Number(revenue.toFixed(2)),
        totalProducts: products.length,
        pendingOrders,
        recentOrders: orders.slice(0, 6),
        supabaseConnected: supabaseStatus === 'connected',
        supabaseStatus,
      });
    } catch (err) {
      console.error('Dashboard error:', formatError(err));
      res.status(500).json({ error: 'Failed to load dashboard overview.' });
    }
  });

  // Products CRUD
  app.get('/api/admin/products', requireAdmin, async (_req, res) => {
    try {
      res.json(await getProducts());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch products.' });
    }
  });

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    const parsed = productCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }
    try {
      const payload = {
        ...parsed.data,
        promotion_price:
          parsed.data.promotion_price === undefined ? null : parsed.data.promotion_price,
        add_on_ids: parsed.data.add_on_ids ?? [],
      };
      if (supabaseAdmin && (await canUseSupabase())) {
        let { data, error } = await supabaseAdmin
          .from('products')
          .insert(payload)
          .select('*')
          .single();
        if (error && isMissingColumnError(error)) {
          const { add_on_ids: _ignored, ...fallback } = payload;
          ({ data, error } = await supabaseAdmin
            .from('products')
            .insert(fallback)
            .select('*')
            .single());
        }
        if (error) throw error;
        res.status(201).json({
          ...data,
          price: Number(data.price),
          promotion_price: data.promotion_price === null ? null : Number(data.promotion_price),
          add_on_ids: Array.isArray(data.add_on_ids) ? data.add_on_ids : [],
        });
        return;
      }
      const db = readLocalDb();
      const created: Product = {
        id: crypto.randomUUID(),
        ...payload,
        created_at: new Date().toISOString(),
      };
      db.products.unshift(created);
      writeLocalDb(db);
      res.status(201).json(created);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const parsed = productCreateSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        let { data, error } = await supabaseAdmin
          .from('products')
          .update(parsed.data)
          .eq('id', id)
          .select('*')
          .single();
        if (error && isMissingColumnError(error)) {
          const { add_on_ids: _ignored, ...fallback } = parsed.data;
          ({ data, error } = await supabaseAdmin
            .from('products')
            .update(fallback)
            .eq('id', id)
            .select('*')
            .single());
        }
        if (error) throw error;
        res.json({
          ...data,
          price: Number(data.price),
          promotion_price: data.promotion_price === null ? null : Number(data.promotion_price),
          add_on_ids: Array.isArray(data.add_on_ids) ? data.add_on_ids : [],
        });
        return;
      }
      const db = readLocalDb();
      const index = db.products.findIndex((p) => p.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      db.products[index] = { ...db.products[index], ...parsed.data };
      writeLocalDb(db);
      res.json(db.products[index]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update product.' });
    }
  });

  app.patch('/api/admin/products/:id/publish', requireAdmin, async (req, res) => {
    const parsed = z.object({ is_published: z.boolean() }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid publish status.' });
      return;
    }
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('products')
          .update({ is_published: parsed.data.is_published })
          .eq('id', id)
          .select('*')
          .single();
        if (error) throw error;
        res.json({
          ...data,
          price: Number(data.price),
          promotion_price: data.promotion_price === null ? null : Number(data.promotion_price),
        });
        return;
      }
      const db = readLocalDb();
      const product = db.products.find((p) => p.id === id);
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      product.is_published = parsed.data.is_published;
      writeLocalDb(db);
      res.json(product);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update product visibility.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error } = await supabaseAdmin.from('products').delete().eq('id', id);
        if (error) throw error;
        res.json({ ok: true });
        return;
      }
      const db = readLocalDb();
      db.products = db.products.filter((p) => p.id !== id);
      writeLocalDb(db);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  });

  // Categories CRUD
  app.get('/api/admin/categories', requireAdmin, async (_req, res) => {
    try {
      res.json(await getCategories());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch categories.' });
    }
  });

  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    const parsed = categoryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }
    try {
      const payload = { ...parsed.data, slug: parsed.data.slug.toLowerCase() };
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('categories')
          .insert(payload)
          .select('*')
          .single();
        if (error) throw error;
        res.status(201).json(data);
        return;
      }
      const db = readLocalDb();
      if (db.categories.some((c) => c.slug === payload.slug)) {
        res.status(409).json({ error: 'A category with that slug already exists.' });
        return;
      }
      const created: Category = { id: crypto.randomUUID(), ...payload };
      db.categories.push(created);
      writeLocalDb(db);
      res.status(201).json(created);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create category.' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    const parsed = categoryCreateSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }
    const { id } = req.params;
    try {
      const payload = parsed.data.slug
        ? { ...parsed.data, slug: parsed.data.slug.toLowerCase() }
        : parsed.data;
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('categories')
          .update(payload)
          .eq('id', id)
          .select('*')
          .single();
        if (error) throw error;
        res.json(data);
        return;
      }
      const db = readLocalDb();
      const index = db.categories.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      db.categories[index] = { ...db.categories[index], ...payload };
      writeLocalDb(db);
      res.json(db.categories[index]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update category.' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error } = await supabaseAdmin.from('categories').delete().eq('id', id);
        if (error) throw error;
        res.json({ ok: true });
        return;
      }
      const db = readLocalDb();
      const inUse = db.products.some((p) => p.category_id === id);
      if (inUse) {
        res.status(409).json({ error: 'Move or delete products in this category first.' });
        return;
      }
      db.categories = db.categories.filter((c) => c.id !== id);
      writeLocalDb(db);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete category.' });
    }
  });

  // Add-Ons CRUD
  app.get('/api/admin/add-ons', requireAdmin, async (_req, res) => {
    try {
      res.json(await getAddOns());
    } catch (err) {
      console.error(formatError(err));
      res.status(500).json({ error: 'Failed to fetch add-ons.' });
    }
  });

  app.post('/api/admin/add-ons', requireAdmin, async (req, res) => {
    const parsed = addOnCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid add-on data.' });
      return;
    }
    try {
      const payload = {
        ...parsed.data,
        extra_price: Number(parsed.data.extra_price.toFixed(2)),
      };
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('add_ons')
          .insert(payload)
          .select('*')
          .single();
        if (!error) {
          res.status(201).json({ ...data, extra_price: Number(data.extra_price || 0) });
          return;
        }
        if (!isMissingTableError(error)) throw error;
      }
      const db = readLocalDb();
      const created: AddOn = { id: crypto.randomUUID(), ...payload };
      db.add_ons.push(created);
      writeLocalDb(db);
      res.status(201).json(created);
    } catch (err) {
      console.error(formatError(err));
      res.status(500).json({ error: 'Failed to create add-on.' });
    }
  });

  app.put('/api/admin/add-ons/:id', requireAdmin, async (req, res) => {
    const parsed = addOnCreateSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid add-on data.' });
      return;
    }
    const { id } = req.params;
    try {
      const payload =
        parsed.data.extra_price !== undefined
          ? { ...parsed.data, extra_price: Number(parsed.data.extra_price.toFixed(2)) }
          : parsed.data;
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('add_ons')
          .update(payload)
          .eq('id', id)
          .select('*')
          .single();
        if (!error) {
          res.json({ ...data, extra_price: Number(data.extra_price || 0) });
          return;
        }
        if (!isMissingTableError(error)) throw error;
      }
      const db = readLocalDb();
      const index = db.add_ons.findIndex((a) => a.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Add-on not found.' });
        return;
      }
      db.add_ons[index] = { ...db.add_ons[index], ...payload };
      writeLocalDb(db);
      res.json(db.add_ons[index]);
    } catch (err) {
      console.error(formatError(err));
      res.status(500).json({ error: 'Failed to update add-on.' });
    }
  });

  app.patch('/api/admin/add-ons/:id/active', requireAdmin, async (req, res) => {
    const parsed = z.object({ is_active: z.boolean() }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid active status.' });
      return;
    }
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('add_ons')
          .update({ is_active: parsed.data.is_active })
          .eq('id', id)
          .select('*')
          .single();
        if (!error) {
          res.json({ ...data, extra_price: Number(data.extra_price || 0) });
          return;
        }
        if (!isMissingTableError(error)) throw error;
      }
      const db = readLocalDb();
      const addOn = db.add_ons.find((a) => a.id === id);
      if (!addOn) {
        res.status(404).json({ error: 'Add-on not found.' });
        return;
      }
      addOn.is_active = parsed.data.is_active;
      writeLocalDb(db);
      res.json(addOn);
    } catch (err) {
      console.error(formatError(err));
      res.status(500).json({ error: 'Failed to update add-on status.' });
    }
  });

  app.delete('/api/admin/add-ons/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error } = await supabaseAdmin.from('add_ons').delete().eq('id', id);
        if (!error) {
          res.json({ ok: true });
          return;
        }
        if (!isMissingTableError(error)) throw error;
      }
      const db = readLocalDb();
      db.add_ons = db.add_ons.filter((a) => a.id !== id);
      db.products = db.products.map((p) =>
        Array.isArray(p.add_on_ids)
          ? { ...p, add_on_ids: p.add_on_ids.filter((aid) => aid !== id) }
          : p
      );
      writeLocalDb(db);
      res.json({ ok: true });
    } catch (err) {
      console.error(formatError(err));
      res.status(500).json({ error: 'Failed to delete add-on.' });
    }
  });

  // Orders Management
  app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
    try {
      res.json(await getOrders());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch orders.' });
    }
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
    const parsed = orderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const { id } = req.params;
    const status: OrderStatus = parsed.data.status;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { data, error } = await supabaseAdmin
          .from('orders')
          .update({ status })
          .eq('id', id)
          .select('*')
          .single();
        if (error) throw error;
        res.json({ ...data, total_amount: Number(data.total_amount) });
        return;
      }
      const db = readLocalDb();
      const order = db.orders.find((o) => o.id === id);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      order.status = status;
      writeLocalDb(db);
      res.json(order);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error } = await supabaseAdmin.from('orders').delete().eq('id', id);
        if (error) throw error;
        res.json({ ok: true });
        return;
      }
      const db = readLocalDb();
      db.orders = db.orders.filter((o) => o.id !== id);
      writeLocalDb(db);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete order.' });
    }
  });

  // Banners CRUD
  app.get('/api/admin/banners', requireAdmin, async (_req, res) => {
    try {
      res.json(await getBanners());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch banners.' });
    }
  });

  app.post('/api/admin/banners', requireAdmin, async (req, res) => {
    const parsed = bannerCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner data.' });
      return;
    }
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        if (parsed.data.is_active) {
          await supabaseAdmin.from('banners').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
        }
        let { data, error } = await supabaseAdmin
          .from('banners')
          .insert(parsed.data)
          .select('*')
          .single();
        if (error && isMissingColumnError(error)) {
          const { subtitle_kh: _sk, title_kh: _tk, ...fallback } = parsed.data;
          ({ data, error } = await supabaseAdmin
            .from('banners')
            .insert(fallback)
            .select('*')
            .single());
        }
        if (error) throw error;
        res.status(201).json(data);
        return;
      }
      const db = readLocalDb();
      if (parsed.data.is_active) {
        db.banners = db.banners.map((b) => ({ ...b, is_active: false }));
      }
      const created: Banner = { id: crypto.randomUUID(), ...parsed.data };
      db.banners.unshift(created);
      writeLocalDb(db);
      res.status(201).json(created);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create banner.' });
    }
  });

  app.put('/api/admin/banners/:id', requireAdmin, async (req, res) => {
    const parsed = bannerCreateSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner data.' });
      return;
    }
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        if (parsed.data.is_active) {
          await supabaseAdmin.from('banners').update({ is_active: false }).neq('id', id);
        }
        let { data, error } = await supabaseAdmin
          .from('banners')
          .update(parsed.data)
          .eq('id', id)
          .select('*')
          .single();
        if (error && isMissingColumnError(error)) {
          const { subtitle_kh: _sk, title_kh: _tk, ...fallback } = parsed.data;
          ({ data, error } = await supabaseAdmin
            .from('banners')
            .update(fallback)
            .eq('id', id)
            .select('*')
            .single());
        }
        if (error) throw error;
        res.json(data);
        return;
      }
      const db = readLocalDb();
      const index = db.banners.findIndex((b) => b.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Banner not found.' });
        return;
      }
      if (parsed.data.is_active) {
        db.banners = db.banners.map((b) => ({ ...b, is_active: false }));
      }
      db.banners[index] = { ...db.banners[index], ...parsed.data };
      writeLocalDb(db);
      res.json(db.banners[index]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update banner.' });
    }
  });

  app.delete('/api/admin/banners/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error } = await supabaseAdmin.from('banners').delete().eq('id', id);
        if (error) throw error;
        res.json({ ok: true });
        return;
      }
      const db = readLocalDb();
      db.banners = db.banners.filter((b) => b.id !== id);
      writeLocalDb(db);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete banner.' });
    }
  });

  // Site Settings
  app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
    try {
      res.json(await getSettings());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch store settings.' });
    }
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const parsed = settingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
      return;
    }
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        let { data, error } = await supabaseAdmin
          .from('site_settings')
          .upsert({ id: 1, ...parsed.data })
          .select('*')
          .single();
        if (error && isMissingColumnError(error)) {
          const { overview_text_kh: _ok, location_text_kh: _lk, ...fallback } = parsed.data;
          ({ data, error } = await supabaseAdmin
            .from('site_settings')
            .upsert({ id: 1, ...fallback })
            .select('*')
            .single());
        }
        if (error) throw error;
        res.json(data);
        return;
      }
      const db = readLocalDb();
      db.settings = { ...db.settings, ...parsed.data, id: 1 };
      writeLocalDb(db);
      res.json(db.settings);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to save store settings.' });
    }
  });

  // Secure image upload (Supabase Storage `coffee-assets` or local `/public/uploads`)
  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Upload must be a PNG, JPG, WEBP, or GIF image under 4MB.' });
      return;
    }
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
    };
    const ext = extMap[parsed.data.mimeType];
    const buffer = Buffer.from(parsed.data.dataBase64, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be between 1 byte and 4MB.' });
      return;
    }
    const safeName = `${crypto.randomUUID()}.${ext}`;
    try {
      if (supabaseAdmin && (await canUseSupabase())) {
        const { error: uploadError } = await supabaseAdmin.storage
          .from('coffee-assets')
          .upload(safeName, buffer, {
            contentType: parsed.data.mimeType,
            upsert: false,
          });
        if (uploadError) throw uploadError;
        const { data: urlData } = supabaseAdmin.storage
          .from('coffee-assets')
          .getPublicUrl(safeName);
        res.status(201).json({ url: urlData.publicUrl });
        return;
      }

      const targetPath = path.resolve(UPLOADS_DIR, safeName);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({ url: `/uploads/${safeName}` });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({ error: 'Failed to upload image.' });
    }
  });

  // Mount Vite in dev or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Crossing Coffee server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
