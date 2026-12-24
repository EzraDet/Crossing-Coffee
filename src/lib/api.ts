import type {
  AddOn,
  Banner,
  Category,
  ContactMessage,
  CupSize,
  DashboardSummary,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SeasonalEffect,
  SiteSettings,
  StorefrontData,
  SugarLevelOption,
} from '../types';
import { supabase } from './supabase';

// Kept in memory to mirror the active Supabase session token for compatibility
let adminToken: string | null = null;

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

export const DEFAULT_BANNER_FIELDS = {
  sub_headline: 'Speciality Fine Coffee',
  sub_headline_kh: 'កាហ្វេពិសេសគុណភាពខ្ពស់',
  description:
    'Sip into bliss with our handcrafted specialty brews. Check our live café menu, sizes, and toppings before you visit Crossing Coffee in Phnom Penh, Cambodia.',
  description_kh:
    'រីករាយជាមួយកាហ្វេឆុងដោយដៃដ៏ឈ្ងុយឆ្ងាញ់របស់យើង។ ពិនិត្យមើលម៉ឺនុយ ទំហំ និងគ្រឿងបន្ថែមផ្ទាល់មុនពេលអញ្ជើញមកកាន់ Crossing Coffee នៅភ្នំពេញ។',
  primary_btn_label: 'EXPLORE OUR MENU',
  primary_btn_label_kh: 'មើលម៉ឺនុយរបស់យើង',
  primary_btn_href: '#menu-section',
  secondary_btn_label: 'HOURS & LOCATION',
  secondary_btn_label_kh: 'ម៉ោងបើក និងទីតាំង',
  secondary_btn_href: '/contact',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  shop_name: 'CROSSING COFFEE',
  logo_url: '',
  nav_links: [
    { label: 'HOME', href: '#home' },
    { label: 'MENU', href: '#menu' },
    { label: 'CONTACT', href: '/contact' },
  ],
  overview_text:
    'Crossing Coffee is a welcoming local coffee bar serving handcrafted espresso, refreshing iced drinks, and freshly prepared Cambodian dishes every morning.',
  overview_text_kh:
    'Crossing Coffee គឺជាហាងកាហ្វេក្នុងស្រុកដ៏កក់ក្តៅ ដែលបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរស្រស់ៗរៀងរាល់ព្រឹក។',
  contact_email: 'hello@crossingcoffee.com',
  opening_hours: 'Mon–Fri: 6:30 AM – 7:30 PM\nSat–Sun: 6:30 AM – 8:00 PM',
  contact_phones: '012 345 678 / 098 765 432',
  location_text: 'Crossing Coffee, Cambodia\n#211, Toulkork, Sensok, PhnomPenh',
  location_text_kh:
    'Crossing Coffee កម្ពុជា\n#211, ទួលគោក, សែនសុខ, ភ្នំពេញ',
  copyright_text: '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link: 'https://t.me/crossingcoffee',
  messenger_link: 'https://m.me/crossingcoffee',
  contact_intro:
    'With our passion for coffee and warm neighborhood hospitality, we serve freshly roasted espresso, iced signature drinks, and Cambodian favorites every day. Reach out anytime for group orders, takeaway, or catering.',
  contact_intro_kh:
    'ជាមួយនឹងការស្រឡាញ់កាហ្វេ និងបដិសណ្ឋារកិច្ចដ៏កក់ក្តៅ យើងបម្រើកាហ្វេអេសប្រេសសូ ភេសជ្ជៈត្រជាក់ និងអាហារខ្មែរជារៀងរាល់ថ្ងៃ។ សូមទាក់ទងមកយើងគ្រប់ពេលសម្រាប់ការកម្ម៉ង់ជាក្រុម ឬសេវាកម្មម្ហូបអាហារ។',
  contact_address: '#211, Toulkork, Sensok, PhnomPenh',
  contact_address_kh: '#211, ទួលគោក, សែនសុខ, ភ្នំពេញ',
  payment_title: 'IN-STORE PAYMENT OPTION',
  payment_title_kh: 'ជម្រើសទូទាត់នៅហាង',
  payment_description: 'Cash and instant Bakong KHQR accepted at the counter.',
  payment_description_kh: 'ទទួលសាច់ប្រាក់ និងការទូទាត់ Bakong KHQR រហ័សនៅបញ្ជរ។',
  hours_mon_fri: '6:30 AM - 7:30 PM',
  hours_sat_sun: '6:30 AM - 8:00 PM',
  google_maps_url:
    'https://www.google.com/maps/search/?api=1&query=Toul+Kork+Phnom+Penh+Cambodia',
  google_maps_embed_url:
    'https://maps.google.com/maps?q=Toul+Kork,+Phnom+Penh,+Cambodia&t=&z=14&ie=UTF8&iwloc=&output=embed',
  contact_form_subtitle:
    'Questions about our drinks, group orders, or private coffee catering? Write us a note.',
  contact_form_subtitle_kh:
    'មានសំណួរអំពីភេសជ្ជៈ ការកម្ម៉ង់ជាក្រុម ឬសេវាកាហ្វេសម្រាប់កម្មវិធីផ្សេងៗ? សូមផ្ញើសារមកយើង។',
  show_customize_section: true,
  seasonal_effect: 'snow',
  show_steam: true,
};

export const VALID_SEASONAL_EFFECTS: readonly SeasonalEffect[] = [
  'none',
  'gold_sparkles',
  'snow',
  'rain',
  'petals',
  'hearts',
  'festive',
];

function normalizeSeasonalEffect(raw: unknown): SeasonalEffect {
  if (
    typeof raw === 'string' &&
    (VALID_SEASONAL_EFFECTS as readonly string[]).includes(raw)
  ) {
    return raw as SeasonalEffect;
  }
  return 'snow';
}

export const DEFAULT_CUP_SIZES: CupSize[] = [
  {
    id: 'default-size-m',
    name_en: 'Medium',
    name_kh: 'ទំហំកណ្តាល',
    short_code: 'M',
    extra_price: 0,
    is_active: true,
    sort_order: 0,
  },
  {
    id: 'default-size-l',
    name_en: 'Large',
    name_kh: 'ទំហំធំ',
    short_code: 'L',
    extra_price: 0.5,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'default-size-xl',
    name_en: 'Extra Large',
    name_kh: 'ទំហំធំពិសេស',
    short_code: 'XL',
    extra_price: 0.75,
    is_active: true,
    sort_order: 2,
  },
];

export const DEFAULT_SUGAR_LEVELS: SugarLevelOption[] = [
  {
    id: 'default-sugar-0',
    label_en: 'No Sugar',
    label_kh: 'គ្មានស្ករ',
    percentage: '0%',
    is_active: true,
    sort_order: 0,
  },
  {
    id: 'default-sugar-25',
    label_en: 'Less Sugar',
    label_kh: 'ផ្អែមតិច',
    percentage: '25%',
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'default-sugar-50',
    label_en: 'Normal Sugar',
    label_kh: 'ផ្អែមល្មម',
    percentage: '50%',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'default-sugar-70',
    label_en: 'Sweet',
    label_kh: 'ផ្អែម',
    percentage: '70%',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'default-sugar-100',
    label_en: 'Extra Sweet',
    label_kh: 'ផ្អែមខ្លាំង',
    percentage: '100%',
    is_active: true,
    sort_order: 4,
  },
];

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}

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

function throwIfError(error: unknown, fallbackMessage: string): void {
  if (!error) return;
  if (error instanceof Error) throw error;
  if (typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: unknown }).message || '').trim();
    throw new Error(msg || fallbackMessage);
  }
  throw new Error(fallbackMessage);
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name_en: String(row.name_en || ''),
    name_kh: String(row.name_kh || ''),
    description: String(row.description || ''),
    price: Number(row.price || 0),
    promotion_price:
      row.promotion_price === null || row.promotion_price === undefined
        ? null
        : Number(row.promotion_price),
    category_id: String(row.category_id || ''),
    image_url: String(row.image_url || ''),
    stock: Number(row.stock || 0),
    is_published: Boolean(row.is_published),
    options_type: row.options_type === 'add_ons' ? 'add_ons' : 'sugar_level',
    add_on_ids: Array.isArray(row.add_on_ids)
      ? (row.add_on_ids as string[])
      : [],
    created_at: String(row.created_at || new Date().toISOString()),
  };
}

function normalizeCategory(row: Record<string, unknown>): Category {
  const iconUrl =
    typeof row.icon_url === 'string' && row.icon_url.trim().length > 0
      ? row.icon_url.trim()
      : null;
  const isPublic =
    row.is_public === undefined || row.is_public === null
      ? true
      : Boolean(row.is_public);
  return {
    id: String(row.id),
    name_en: String(row.name_en || ''),
    name_kh: String(row.name_kh || ''),
    slug: String(row.slug || ''),
    icon: String(row.icon || 'coffee'),
    icon_url: iconUrl,
    is_public: isPublic,
    sort_order: Number(row.sort_order || 0),
  };
}

function normalizeAddOn(row: Record<string, unknown>): AddOn {
  return {
    id: String(row.id),
    name_en: String(row.name_en || ''),
    name_kh: String(row.name_kh || ''),
    extra_price: Number(row.extra_price || 0),
    is_active: Boolean(row.is_active),
    sort_order: Number(row.sort_order || 0),
  };
}

function normalizeCupSize(row: Record<string, unknown>): CupSize {
  return {
    id: String(row.id),
    name_en: String(row.name_en || ''),
    name_kh: String(row.name_kh || ''),
    short_code: String(row.short_code || ''),
    extra_price: Number(row.extra_price || 0),
    is_active:
      row.is_active === undefined || row.is_active === null
        ? true
        : Boolean(row.is_active),
    sort_order: Number(row.sort_order || 0),
  };
}

function normalizeSugarLevel(row: Record<string, unknown>): SugarLevelOption {
  return {
    id: String(row.id),
    label_en: String(row.label_en || ''),
    label_kh: String(row.label_kh || ''),
    percentage: String(row.percentage || ''),
    is_active:
      row.is_active === undefined || row.is_active === null
        ? true
        : Boolean(row.is_active),
    sort_order: Number(row.sort_order || 0),
  };
}

function normalizeOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    customer_name: String(row.customer_name || ''),
    phone_number: String(row.phone_number || ''),
    address: String(row.address || ''),
    note: String(row.note || ''),
    items: Array.isArray(row.items) ? (row.items as OrderItem[]) : [],
    total_amount: Number(row.total_amount || 0),
    status: (['pending', 'preparing', 'completed', 'cancelled'].includes(
      String(row.status)
    )
      ? row.status
      : 'pending') as OrderStatus,
    created_at: String(row.created_at || new Date().toISOString()),
  };
}

function normalizeBanner(row: Record<string, unknown>): Banner {
  return {
    id: String(row.id),
    subtitle: String(row.subtitle || ''),
    subtitle_kh: typeof row.subtitle_kh === 'string' ? row.subtitle_kh : undefined,
    title: String(row.title || ''),
    title_kh: typeof row.title_kh === 'string' ? row.title_kh : undefined,
    sub_headline:
      typeof row.sub_headline === 'string' && row.sub_headline.trim()
        ? row.sub_headline
        : DEFAULT_BANNER_FIELDS.sub_headline,
    sub_headline_kh:
      typeof row.sub_headline_kh === 'string' && row.sub_headline_kh.trim()
        ? row.sub_headline_kh
        : DEFAULT_BANNER_FIELDS.sub_headline_kh,
    description:
      typeof row.description === 'string' && row.description.trim()
        ? row.description
        : DEFAULT_BANNER_FIELDS.description,
    description_kh:
      typeof row.description_kh === 'string' && row.description_kh.trim()
        ? row.description_kh
        : DEFAULT_BANNER_FIELDS.description_kh,
    primary_btn_label:
      typeof row.primary_btn_label === 'string' && row.primary_btn_label.trim()
        ? row.primary_btn_label
        : DEFAULT_BANNER_FIELDS.primary_btn_label,
    primary_btn_label_kh:
      typeof row.primary_btn_label_kh === 'string' && row.primary_btn_label_kh.trim()
        ? row.primary_btn_label_kh
        : DEFAULT_BANNER_FIELDS.primary_btn_label_kh,
    primary_btn_href:
      typeof row.primary_btn_href === 'string' && row.primary_btn_href.trim()
        ? row.primary_btn_href
        : DEFAULT_BANNER_FIELDS.primary_btn_href,
    secondary_btn_label:
      typeof row.secondary_btn_label === 'string' && row.secondary_btn_label.trim()
        ? row.secondary_btn_label
        : DEFAULT_BANNER_FIELDS.secondary_btn_label,
    secondary_btn_label_kh:
      typeof row.secondary_btn_label_kh === 'string' && row.secondary_btn_label_kh.trim()
        ? row.secondary_btn_label_kh
        : DEFAULT_BANNER_FIELDS.secondary_btn_label_kh,
    secondary_btn_href:
      typeof row.secondary_btn_href === 'string' && row.secondary_btn_href.trim()
        ? row.secondary_btn_href
        : DEFAULT_BANNER_FIELDS.secondary_btn_href,
    image_url: String(row.image_url || ''),
    is_active: Boolean(row.is_active),
  };
}

function normalizeContactMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id),
    full_name: String(row.full_name ?? row.name ?? ''),
    phone: String(row.phone || ''),
    message: String(row.message || ''),
    is_read: Boolean(row.is_read),
    created_at: String(row.created_at || new Date().toISOString()),
  };
}

function strOrDefault(value: unknown, fallback?: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : fallback || '';
}

function normalizeSettings(row: Record<string, unknown> | null): SiteSettings {
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    id: 1,
    shop_name: String(row.shop_name || DEFAULT_SETTINGS.shop_name),
    logo_url: String(row.logo_url || ''),
    nav_links:
      Array.isArray(row.nav_links) && row.nav_links.length > 0
        ? (row.nav_links as SiteSettings['nav_links'])
        : DEFAULT_SETTINGS.nav_links,
    overview_text: String(row.overview_text ?? DEFAULT_SETTINGS.overview_text),
    overview_text_kh:
      typeof row.overview_text_kh === 'string'
        ? row.overview_text_kh
        : DEFAULT_SETTINGS.overview_text_kh,
    contact_email: String(row.contact_email ?? DEFAULT_SETTINGS.contact_email),
    opening_hours: String(row.opening_hours ?? DEFAULT_SETTINGS.opening_hours),
    contact_phones: String(row.contact_phones ?? DEFAULT_SETTINGS.contact_phones),
    location_text: String(row.location_text ?? DEFAULT_SETTINGS.location_text),
    location_text_kh:
      typeof row.location_text_kh === 'string'
        ? row.location_text_kh
        : DEFAULT_SETTINGS.location_text_kh,
    copyright_text: String(row.copyright_text ?? DEFAULT_SETTINGS.copyright_text),
    telegram_link: String(row.telegram_link ?? DEFAULT_SETTINGS.telegram_link),
    messenger_link: String(row.messenger_link ?? DEFAULT_SETTINGS.messenger_link),
    contact_intro: strOrDefault(row.contact_intro, DEFAULT_SETTINGS.contact_intro),
    contact_intro_kh: strOrDefault(row.contact_intro_kh, DEFAULT_SETTINGS.contact_intro_kh),
    contact_address: strOrDefault(row.contact_address, DEFAULT_SETTINGS.contact_address),
    contact_address_kh: strOrDefault(row.contact_address_kh, DEFAULT_SETTINGS.contact_address_kh),
    payment_title: strOrDefault(row.payment_title, DEFAULT_SETTINGS.payment_title),
    payment_title_kh: strOrDefault(row.payment_title_kh, DEFAULT_SETTINGS.payment_title_kh),
    payment_description: strOrDefault(
      row.payment_description,
      DEFAULT_SETTINGS.payment_description
    ),
    payment_description_kh: strOrDefault(
      row.payment_description_kh,
      DEFAULT_SETTINGS.payment_description_kh
    ),
    hours_mon_fri: strOrDefault(row.hours_mon_fri, DEFAULT_SETTINGS.hours_mon_fri),
    hours_sat_sun: strOrDefault(row.hours_sat_sun, DEFAULT_SETTINGS.hours_sat_sun),
    google_maps_url: strOrDefault(row.google_maps_url, DEFAULT_SETTINGS.google_maps_url),
    google_maps_embed_url: strOrDefault(
      row.google_maps_embed_url,
      DEFAULT_SETTINGS.google_maps_embed_url
    ),
    contact_form_subtitle: strOrDefault(
      row.contact_form_subtitle,
      DEFAULT_SETTINGS.contact_form_subtitle
    ),
    contact_form_subtitle_kh: strOrDefault(
      row.contact_form_subtitle_kh,
      DEFAULT_SETTINGS.contact_form_subtitle_kh
    ),
    show_customize_section:
      row.show_customize_section === undefined ||
      row.show_customize_section === null
        ? true
        : Boolean(row.show_customize_section),
    seasonal_effect: normalizeSeasonalEffect(row.seasonal_effect),
    show_steam:
      row.show_steam === undefined || row.show_steam === null
        ? true
        : Boolean(row.show_steam),
  };
}

function validateSafeUrl(raw: string, allowHash = false): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (allowHash && trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    throw new Error(
      allowHash
        ? 'URL must start with #, /, http://, or https://.'
        : 'Image or link URL must be a relative path or http/https URL.'
    );
  }
  throw new Error('Image or link URL must use http:// or https://.');
}

export function safeEmbedMapUrl(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

// Direct Supabase Client API (works on Vercel static SPA & AI Studio preview)
export const api = {
  // ---------- Public Storefront ----------
  async getStorefront(): Promise<StorefrontData> {
    const client = requireSupabase();
    const [
      categoriesRes,
      productsRes,
      addOnsRes,
      cupSizesRes,
      sugarLevelsRes,
      bannersRes,
      settingsRes,
    ] = await Promise.all([
      client.from('categories').select('*').order('sort_order', { ascending: true }),
      client
        .from('products')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false }),
      client
        .from('add_ons')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      client
        .from('cup_sizes')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      client
        .from('sugar_levels')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      client.from('banners').select('*').eq('is_active', true).limit(1),
      client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    throwIfError(categoriesRes.error, 'Failed to load categories.');
    throwIfError(productsRes.error, 'Failed to load products.');
    if (addOnsRes.error && !isMissingTableError(addOnsRes.error)) {
      throwIfError(addOnsRes.error, 'Failed to load add-ons.');
    }
    if (cupSizesRes.error && !isMissingTableError(cupSizesRes.error)) {
      throwIfError(cupSizesRes.error, 'Failed to load cup sizes.');
    }
    if (sugarLevelsRes.error && !isMissingTableError(sugarLevelsRes.error)) {
      throwIfError(sugarLevelsRes.error, 'Failed to load sugar levels.');
    }
    throwIfError(bannersRes.error, 'Failed to load banner.');
    throwIfError(settingsRes.error, 'Failed to load site settings.');

    const categories = (categoriesRes.data || [])
      .map((c) => normalizeCategory(c as Record<string, unknown>))
      .filter((c) => c.is_public !== false);
    const products = (productsRes.data || []).map((p) =>
      normalizeProduct(p as Record<string, unknown>)
    );
    const addOns = addOnsRes.error
      ? []
      : (addOnsRes.data || []).map((a) =>
          normalizeAddOn(a as Record<string, unknown>)
        );
    const cupSizes = cupSizesRes.error
      ? DEFAULT_CUP_SIZES
      : (cupSizesRes.data || []).map((s) =>
          normalizeCupSize(s as Record<string, unknown>)
        );
    const sugarLevels = sugarLevelsRes.error
      ? DEFAULT_SUGAR_LEVELS
      : (sugarLevelsRes.data || []).map((l) =>
          normalizeSugarLevel(l as Record<string, unknown>)
        );
    const bannerRow = (bannersRes.data || [])[0] as Record<string, unknown> | undefined;
    const banner = bannerRow ? normalizeBanner(bannerRow) : null;
    const settings = normalizeSettings(
      (settingsRes.data as Record<string, unknown> | null) ?? null
    );

    return { categories, products, addOns, cupSizes, sugarLevels, banner, settings };
  },

  async placeOrder(payload: {
    customer_name: string;
    phone_number: string;
    address: string;
    note: string;
    product_id: string;
    quantity: number;
    selected_sugar?: string | null;
    selected_cup_size?: string | null;
    selected_cup_size_id?: string | null;
    selected_add_ons?: string[];
    selected_add_on_ids?: string[];
  }): Promise<Order> {
    const client = requireSupabase();

    const customerName = payload.customer_name.trim();
    const phoneNumber = payload.phone_number.trim();
    const quantity = Math.floor(Number(payload.quantity));

    if (!customerName) throw new Error('Please enter your name.');
    if (phoneNumber.length < 4) throw new Error('Please enter a valid phone number.');
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('Quantity must be between 1 and 99.');
    }

    // Read authoritative product price from Supabase
    const { data: productData, error: productError } = await client
      .from('products')
      .select('*')
      .eq('id', payload.product_id)
      .eq('is_published', true)
      .single();

    throwIfError(productError, 'Selected menu item could not be found.');
    const product = normalizeProduct(productData as Record<string, unknown>);

    const hasPromo =
      product.promotion_price !== null && product.promotion_price < product.price;
    const baseUnitPrice = hasPromo
      ? (product.promotion_price as number)
      : product.price;

    // Resolve authoritative active add-on prices when ordering a Food item
    let resolvedAddOnNames: string[] = [];
    let resolvedAddOnIds: string[] = [];
    let addOnsTotal = 0;

    if (
      product.options_type === 'add_ons' &&
      Array.isArray(payload.selected_add_on_ids) &&
      payload.selected_add_on_ids.length > 0
    ) {
      const { data: addOnRows, error: addOnError } = await client
        .from('add_ons')
        .select('*')
        .in('id', payload.selected_add_on_ids)
        .eq('is_active', true);

      if (!addOnError && Array.isArray(addOnRows)) {
        const validAddOns = addOnRows
          .map((a) => normalizeAddOn(a as Record<string, unknown>))
          .filter((a) => {
            if (Array.isArray(product.add_on_ids) && product.add_on_ids.length > 0) {
              return product.add_on_ids.includes(a.id);
            }
            return true;
          });
        resolvedAddOnIds = validAddOns.map((a) => a.id);
        resolvedAddOnNames = validAddOns.map((a) => a.name_kh || a.name_en);
        addOnsTotal = validAddOns.reduce((sum, a) => sum + a.extra_price, 0);
      } else if (Array.isArray(payload.selected_add_ons)) {
        resolvedAddOnNames = payload.selected_add_ons.slice(0, 20);
      }
    }

    // Resolve authoritative active cup size extra price when ordering drinks
    let resolvedCupSize: string | null = null;
    let resolvedCupSizeId: string | null = null;
    let cupSizeExtra = 0;

    if (
      product.options_type === 'sugar_level' &&
      payload.selected_cup_size_id
    ) {
      if (payload.selected_cup_size_id.startsWith('default-size-')) {
        const fallbackSize = DEFAULT_CUP_SIZES.find(
          (s) => s.id === payload.selected_cup_size_id
        );
        if (fallbackSize) {
          resolvedCupSizeId = fallbackSize.id;
          resolvedCupSize = fallbackSize.short_code
            ? `${fallbackSize.name_en} (${fallbackSize.short_code})`
            : fallbackSize.name_en;
          cupSizeExtra = Number(fallbackSize.extra_price || 0);
        }
      } else {
        const { data: sizeRow, error: sizeError } = await client
          .from('cup_sizes')
          .select('*')
          .eq('id', payload.selected_cup_size_id)
          .eq('is_active', true)
          .maybeSingle();
        if (!sizeError && sizeRow) {
          const normalized = normalizeCupSize(sizeRow as Record<string, unknown>);
          resolvedCupSizeId = normalized.id;
          resolvedCupSize = normalized.short_code
            ? `${normalized.name_en} (${normalized.short_code})`
            : normalized.name_en;
          cupSizeExtra = Number(normalized.extra_price || 0);
        } else if (payload.selected_cup_size) {
          resolvedCupSize = payload.selected_cup_size;
        }
      }
    }

    const unitPrice = Number((baseUnitPrice + cupSizeExtra + addOnsTotal).toFixed(2));
    const totalAmount = Number((unitPrice * quantity).toFixed(2));

    const item: OrderItem = {
      product_id: product.id,
      product_name: product.name_en,
      product_name_kh: product.name_kh || product.name_en,
      option_type: product.options_type,
      selected_sugar:
        product.options_type === 'sugar_level' ? payload.selected_sugar || '50%' : null,
      selected_cup_size: resolvedCupSize,
      selected_cup_size_id: resolvedCupSizeId,
      cup_size_extra: Number(cupSizeExtra.toFixed(2)),
      selected_add_ons: product.options_type === 'add_ons' ? resolvedAddOnNames : [],
      selected_add_on_ids: product.options_type === 'add_ons' ? resolvedAddOnIds : [],
      add_ons_total: Number(addOnsTotal.toFixed(2)),
      quantity,
      unit_price: unitPrice,
    };

    const orderId = generateId();
    const createdAt = new Date().toISOString();

    const newOrderRow = {
      id: orderId,
      customer_name: customerName,
      phone_number: phoneNumber,
      address: (payload.address || '').trim(),
      note: (payload.note || '').trim(),
      items: [item],
      total_amount: totalAmount,
      status: 'pending' as OrderStatus,
    };

    // Intentionally omit .select() so anon customers can INSERT orders under strict
    // RLS without needing SELECT permission on other customers' orders.
    const { error: insertError } = await client.from('orders').insert(newOrderRow);
    throwIfError(insertError, 'Failed to submit order.');

    return {
      ...newOrderRow,
      created_at: createdAt,
    };
  },

  // ---------- Admin Dashboard ----------
  async getDashboard(): Promise<DashboardSummary> {
    const client = requireSupabase();
    const [ordersRes, productsRes] = await Promise.all([
      client.from('orders').select('*').order('created_at', { ascending: false }),
      client.from('products').select('id'),
    ]);

    throwIfError(ordersRes.error, 'Failed to load dashboard orders.');
    throwIfError(productsRes.error, 'Failed to load dashboard products.');

    const orders = (ordersRes.data || []).map((o) =>
      normalizeOrder(o as Record<string, unknown>)
    );
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;

    return {
      totalOrders: orders.length,
      revenue: Number(revenue.toFixed(2)),
      totalProducts: (productsRes.data || []).length,
      pendingOrders,
      recentOrders: orders.slice(0, 5),
      supabaseConnected: true,
      supabaseStatus: 'connected',
    };
  },

  // ---------- Products CRUD ----------
  async getAdminProducts(): Promise<Product[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    throwIfError(error, 'Failed to load products.');
    return (data || []).map((p) => normalizeProduct(p as Record<string, unknown>));
  },

  async createProduct(product: Omit<Product, 'id' | 'created_at'>): Promise<Product> {
    const client = requireSupabase();
    const payload = {
      name_en: product.name_en.trim(),
      name_kh: (product.name_kh || '').trim(),
      description: (product.description || '').trim() || 'Crafted fresh daily at our coffee bar',
      price: Number(product.price),
      promotion_price:
        product.promotion_price === null || product.promotion_price === undefined
          ? null
          : Number(product.promotion_price),
      category_id: product.category_id,
      image_url: validateSafeUrl(product.image_url),
      stock: Math.max(0, Math.floor(Number(product.stock || 0))),
      is_published: Boolean(product.is_published),
      options_type: product.options_type === 'add_ons' ? 'add_ons' : 'sugar_level',
      add_on_ids: Array.isArray(product.add_on_ids) ? product.add_on_ids : [],
    };

    let { data, error } = await client
      .from('products')
      .insert(payload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const { add_on_ids: _ignored, ...fallback } = payload;
      ({ data, error } = await client
        .from('products')
        .insert(fallback)
        .select('*')
        .single());
    }

    throwIfError(error, 'Failed to create product.');
    return normalizeProduct(data as Record<string, unknown>);
  },

  async updateProduct(
    id: string,
    product: Partial<Omit<Product, 'id' | 'created_at'>>
  ): Promise<Product> {
    const client = requireSupabase();
    const payload: Record<string, unknown> = { ...product };
    if (typeof payload.image_url === 'string') {
      payload.image_url = validateSafeUrl(payload.image_url);
    }

    let { data, error } = await client
      .from('products')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const { add_on_ids: _ignored, ...fallback } = payload;
      ({ data, error } = await client
        .from('products')
        .update(fallback)
        .eq('id', id)
        .select('*')
        .single());
    }

    throwIfError(error, 'Failed to update product.');
    return normalizeProduct(data as Record<string, unknown>);
  },

  async toggleProductPublish(id: string, is_published: boolean): Promise<Product> {
    return this.updateProduct(id, { is_published });
  },

  async deleteProduct(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('products').delete().eq('id', id);
    throwIfError(error, 'Failed to delete product.');
    return { ok: true };
  },

  // ---------- Categories CRUD ----------
  async getAdminCategories(): Promise<Category[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    throwIfError(error, 'Failed to load categories.');
    return (data || []).map((c) => normalizeCategory(c as Record<string, unknown>));
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const client = requireSupabase();
    const safeIconUrl =
      category.icon_url && category.icon_url.trim()
        ? validateSafeUrl(category.icon_url)
        : null;
    const isPublic = category.is_public !== false;
    const basePayload = {
      name_en: category.name_en.trim(),
      name_kh: (category.name_kh || '').trim(),
      slug: category.slug.trim().toLowerCase(),
      icon: category.icon || 'coffee',
      sort_order: Number(category.sort_order || 0),
    };
    const fullPayload = {
      ...basePayload,
      icon_url: safeIconUrl,
      is_public: isPublic,
    };

    let { data, error } = await client
      .from('categories')
      .insert(fullPayload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      if (safeIconUrl || !isPublic) {
        throw new Error(
          'Missing icon_url / is_public columns on categories table. Please run the SQL migration script in Supabase SQL Editor.'
        );
      }
      ({ data, error } = await client
        .from('categories')
        .insert(basePayload)
        .select('*')
        .single());
    }

    throwIfError(error, 'Failed to create category.');
    return normalizeCategory(data as Record<string, unknown>);
  },

  async updateCategory(
    id: string,
    category: Partial<Omit<Category, 'id'>>
  ): Promise<Category> {
    const client = requireSupabase();
    const payload: Record<string, unknown> = { ...category };
    if ('icon_url' in payload) {
      payload.icon_url =
        typeof payload.icon_url === 'string' && payload.icon_url.trim()
          ? validateSafeUrl(payload.icon_url)
          : null;
    }
    if (typeof payload.name_en === 'string') {
      payload.name_en = payload.name_en.trim();
    }
    if (typeof payload.name_kh === 'string') {
      payload.name_kh = payload.name_kh.trim();
    }
    if (typeof payload.slug === 'string') {
      payload.slug = payload.slug.trim().toLowerCase();
    }

    let { data, error } = await client
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const wantsExtended =
        Boolean(payload.icon_url) || payload.is_public === false;
      if (wantsExtended) {
        throw new Error(
          'Missing icon_url / is_public columns on categories table. Please run the SQL migration script in Supabase SQL Editor.'
        );
      }
      const fallback: Record<string, unknown> = { ...payload };
      delete fallback.icon_url;
      delete fallback.is_public;
      ({ data, error } = await client
        .from('categories')
        .update(fallback)
        .eq('id', id)
        .select('*')
        .single());
    }

    throwIfError(error, 'Failed to update category.');
    return normalizeCategory(data as Record<string, unknown>);
  },

  async deleteCategory(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('categories').delete().eq('id', id);
    throwIfError(error, 'Failed to delete category.');
    return { ok: true };
  },

  // ---------- Add-Ons CRUD ----------
  async getAdminAddOns(): Promise<AddOn[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('add_ons')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTableError(error)) return [];
    throwIfError(error, 'Failed to load add-ons.');
    return (data || []).map((a) => normalizeAddOn(a as Record<string, unknown>));
  },

  async createAddOn(addOn: Omit<AddOn, 'id'>): Promise<AddOn> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('add_ons')
      .insert({
        name_en: addOn.name_en.trim(),
        name_kh: (addOn.name_kh || '').trim(),
        extra_price: Number(addOn.extra_price || 0),
        is_active: Boolean(addOn.is_active),
        sort_order: Number(addOn.sort_order || 0),
      })
      .select('*')
      .single();
    throwIfError(error, 'Failed to create add-on.');
    return normalizeAddOn(data as Record<string, unknown>);
  },

  async updateAddOn(
    id: string,
    addOn: Partial<Omit<AddOn, 'id'>>
  ): Promise<AddOn> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('add_ons')
      .update(addOn)
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update add-on.');
    return normalizeAddOn(data as Record<string, unknown>);
  },

  async toggleAddOnActive(id: string, is_active: boolean): Promise<AddOn> {
    return this.updateAddOn(id, { is_active });
  },

  async deleteAddOn(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('add_ons').delete().eq('id', id);
    throwIfError(error, 'Failed to delete add-on.');
    return { ok: true };
  },

  // ---------- Cup Sizes CRUD ----------
  async getAdminCupSizes(): Promise<{ items: CupSize[]; tableMissing: boolean }> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('cup_sizes')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTableError(error)) {
      return { items: DEFAULT_CUP_SIZES, tableMissing: true };
    }
    throwIfError(error, 'Failed to load cup sizes.');
    return {
      items: (data || []).map((row) =>
        normalizeCupSize(row as Record<string, unknown>)
      ),
      tableMissing: false,
    };
  },

  async createCupSize(size: Omit<CupSize, 'id'>): Promise<CupSize> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('cup_sizes')
      .insert({
        name_en: size.name_en.trim(),
        name_kh: (size.name_kh || '').trim(),
        short_code: (size.short_code || '').trim().toUpperCase(),
        extra_price: Number(size.extra_price || 0),
        is_active: Boolean(size.is_active),
        sort_order: Number(size.sort_order || 0),
      })
      .select('*')
      .single();
    if (error && isMissingTableError(error)) {
      throw new Error(
        'The cup_sizes table is not created yet. Please run the SQL migration script in Supabase SQL Editor.'
      );
    }
    throwIfError(error, 'Failed to create cup size.');
    return normalizeCupSize(data as Record<string, unknown>);
  },

  async updateCupSize(
    id: string,
    size: Partial<Omit<CupSize, 'id'>>
  ): Promise<CupSize> {
    const client = requireSupabase();
    const payload: Record<string, unknown> = { ...size };
    if (typeof payload.name_en === 'string') payload.name_en = payload.name_en.trim();
    if (typeof payload.name_kh === 'string') payload.name_kh = payload.name_kh.trim();
    if (typeof payload.short_code === 'string') {
      payload.short_code = payload.short_code.trim().toUpperCase();
    }
    const { data, error } = await client
      .from('cup_sizes')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update cup size.');
    return normalizeCupSize(data as Record<string, unknown>);
  },

  async toggleCupSizeActive(id: string, is_active: boolean): Promise<CupSize> {
    return this.updateCupSize(id, { is_active });
  },

  async deleteCupSize(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('cup_sizes').delete().eq('id', id);
    throwIfError(error, 'Failed to delete cup size.');
    return { ok: true };
  },

  // ---------- Sugar Levels CRUD ----------
  async getAdminSugarLevels(): Promise<{
    items: SugarLevelOption[];
    tableMissing: boolean;
  }> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('sugar_levels')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTableError(error)) {
      return { items: DEFAULT_SUGAR_LEVELS, tableMissing: true };
    }
    throwIfError(error, 'Failed to load sugar levels.');
    return {
      items: (data || []).map((row) =>
        normalizeSugarLevel(row as Record<string, unknown>)
      ),
      tableMissing: false,
    };
  },

  async createSugarLevel(
    level: Omit<SugarLevelOption, 'id'>
  ): Promise<SugarLevelOption> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('sugar_levels')
      .insert({
        label_en: level.label_en.trim(),
        label_kh: (level.label_kh || '').trim(),
        percentage: level.percentage.trim(),
        is_active: Boolean(level.is_active),
        sort_order: Number(level.sort_order || 0),
      })
      .select('*')
      .single();
    if (error && isMissingTableError(error)) {
      throw new Error(
        'The sugar_levels table is not created yet. Please run the SQL migration script in Supabase SQL Editor.'
      );
    }
    throwIfError(error, 'Failed to create sugar level.');
    return normalizeSugarLevel(data as Record<string, unknown>);
  },

  async updateSugarLevel(
    id: string,
    level: Partial<Omit<SugarLevelOption, 'id'>>
  ): Promise<SugarLevelOption> {
    const client = requireSupabase();
    const payload: Record<string, unknown> = { ...level };
    if (typeof payload.label_en === 'string') {
      payload.label_en = payload.label_en.trim();
    }
    if (typeof payload.label_kh === 'string') {
      payload.label_kh = payload.label_kh.trim();
    }
    if (typeof payload.percentage === 'string') {
      payload.percentage = payload.percentage.trim();
    }
    const { data, error } = await client
      .from('sugar_levels')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update sugar level.');
    return normalizeSugarLevel(data as Record<string, unknown>);
  },

  async toggleSugarLevelActive(
    id: string,
    is_active: boolean
  ): Promise<SugarLevelOption> {
    return this.updateSugarLevel(id, { is_active });
  },

  async deleteSugarLevel(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('sugar_levels').delete().eq('id', id);
    throwIfError(error, 'Failed to delete sugar level.');
    return { ok: true };
  },

  // ---------- Orders Management ----------
  async getAdminOrders(): Promise<Order[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    throwIfError(error, 'Failed to load orders.');
    return (data || []).map((o) => normalizeOrder(o as Record<string, unknown>));
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update order status.');
    return normalizeOrder(data as Record<string, unknown>);
  },

  async deleteOrder(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('orders').delete().eq('id', id);
    throwIfError(error, 'Failed to delete order.');
    return { ok: true };
  },

  // ---------- Banners CRUD ----------
  async getAdminBanners(): Promise<Banner[]> {
    const client = requireSupabase();
    const { data, error } = await client.from('banners').select('*');
    throwIfError(error, 'Failed to load banners.');
    return (data || []).map((b) => normalizeBanner(b as Record<string, unknown>));
  },

  async createBanner(banner: Omit<Banner, 'id'>): Promise<Banner> {
    const client = requireSupabase();
    if (banner.is_active) {
      await client
        .from('banners')
        .update({ is_active: false })
        .neq('id', '00000000-0000-0000-0000-000000000000');
    }

    const corePayload = {
      subtitle: (banner.subtitle || '').trim(),
      title: banner.title.trim(),
      image_url: validateSafeUrl(banner.image_url),
      is_active: Boolean(banner.is_active),
    };

    const fullPayload = {
      ...corePayload,
      subtitle_kh: (banner.subtitle_kh || '').trim(),
      title_kh: (banner.title_kh || '').trim(),
      sub_headline: (banner.sub_headline || '').trim(),
      sub_headline_kh: (banner.sub_headline_kh || '').trim(),
      description: (banner.description || '').trim(),
      description_kh: (banner.description_kh || '').trim(),
      primary_btn_label: (banner.primary_btn_label || '').trim(),
      primary_btn_label_kh: (banner.primary_btn_label_kh || '').trim(),
      primary_btn_href: validateSafeUrl(banner.primary_btn_href || '#menu-section', true),
      secondary_btn_label: (banner.secondary_btn_label || '').trim(),
      secondary_btn_label_kh: (banner.secondary_btn_label_kh || '').trim(),
      secondary_btn_href: validateSafeUrl(banner.secondary_btn_href || '/contact', true),
    };

    let { data, error } = await client
      .from('banners')
      .insert(fullPayload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const bilingualFallback = {
        ...corePayload,
        subtitle_kh: fullPayload.subtitle_kh,
        title_kh: fullPayload.title_kh,
      };
      ({ data, error } = await client
        .from('banners')
        .insert(bilingualFallback)
        .select('*')
        .single());
    }

    if (error && isMissingColumnError(error)) {
      ({ data, error } = await client
        .from('banners')
        .insert(corePayload)
        .select('*')
        .single());
    }

    throwIfError(error, 'Failed to create banner.');
    return normalizeBanner(data as Record<string, unknown>);
  },

  async updateBanner(id: string, banner: Partial<Omit<Banner, 'id'>>): Promise<Banner> {
    const client = requireSupabase();
    if (banner.is_active) {
      await client.from('banners').update({ is_active: false }).neq('id', id);
    }

    const payload: Record<string, unknown> = { ...banner };
    if (typeof payload.image_url === 'string') {
      payload.image_url = validateSafeUrl(payload.image_url);
    }
    if (typeof payload.primary_btn_href === 'string') {
      payload.primary_btn_href = validateSafeUrl(payload.primary_btn_href, true);
    }
    if (typeof payload.secondary_btn_href === 'string') {
      payload.secondary_btn_href = validateSafeUrl(payload.secondary_btn_href, true);
    }

    let { data, error } = await client
      .from('banners')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const extendedKeys = [
        'sub_headline',
        'sub_headline_kh',
        'description',
        'description_kh',
        'primary_btn_label',
        'primary_btn_label_kh',
        'primary_btn_href',
        'secondary_btn_label',
        'secondary_btn_label_kh',
        'secondary_btn_href',
      ];
      const bilingualFallback: Record<string, unknown> = { ...payload };
      extendedKeys.forEach((k) => delete bilingualFallback[k]);
      ({ data, error } = await client
        .from('banners')
        .update(bilingualFallback)
        .eq('id', id)
        .select('*')
        .single());

      if (error && isMissingColumnError(error)) {
        delete bilingualFallback.subtitle_kh;
        delete bilingualFallback.title_kh;
        ({ data, error } = await client
          .from('banners')
          .update(bilingualFallback)
          .eq('id', id)
          .select('*')
          .single());
      }
    }

    throwIfError(error, 'Failed to update banner.');
    return normalizeBanner(data as Record<string, unknown>);
  },

  async deleteBanner(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('banners').delete().eq('id', id);
    throwIfError(error, 'Failed to delete banner.');
    return { ok: true };
  },

  // ---------- Contact Messages (Get In Touch Form) ----------
  async submitContactMessage(payload: {
    full_name: string;
    phone: string;
    message: string;
  }): Promise<ContactMessage> {
    const client = requireSupabase();
    const fullName = payload.full_name.trim();
    const phone = payload.phone.trim();
    const message = payload.message.trim();

    if (!fullName) throw new Error('Please enter your name.');
    if (phone.length < 4) throw new Error('Please enter a valid phone number.');
    if (!message) throw new Error('Please enter your message.');

    const id = generateId();
    const created_at = new Date().toISOString();
    const newRow = {
      id,
      full_name: fullName,
      phone,
      message,
      is_read: false,
    };

    // Intentionally omit .select() so anon visitors can INSERT messages under strict
    // RLS without needing SELECT permission on other customers' messages.
    let { error } = await client.from('contact_messages').insert([newRow]);

    // Graceful fallback if an earlier schema still uses `name` instead of `full_name`
    if (error && isMissingColumnError(error)) {
      ({ error } = await client.from('contact_messages').insert([
        {
          id,
          name: fullName,
          phone,
          message,
          is_read: false,
        },
      ]));
    }

    if (error && isMissingTableError(error)) {
      throw new Error(
        'The contact_messages table is not created yet. Please run the SQL migration script in Supabase SQL Editor.'
      );
    }
    throwIfError(error, 'Failed to send message.');

    return { ...newRow, created_at };
  },

  async getContactMessages(): Promise<{
    messages: ContactMessage[];
    tableMissing: boolean;
  }> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error && isMissingTableError(error)) {
      return { messages: [], tableMissing: true };
    }
    throwIfError(error, 'Failed to load contact messages.');
    return {
      messages: (data || []).map((row) =>
        normalizeContactMessage(row as Record<string, unknown>)
      ),
      tableMissing: false,
    };
  },

  async markContactMessageRead(
    id: string,
    is_read: boolean
  ): Promise<ContactMessage> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('contact_messages')
      .update({ is_read })
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update message status.');
    return normalizeContactMessage(data as Record<string, unknown>);
  },

  async markAllContactMessagesRead(): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client
      .from('contact_messages')
      .update({ is_read: true })
      .eq('is_read', false);
    throwIfError(error, 'Failed to mark all messages as read.');
    return { ok: true };
  },

  async deleteContactMessage(id: string): Promise<{ ok: boolean }> {
    const client = requireSupabase();
    const { error } = await client.from('contact_messages').delete().eq('id', id);
    throwIfError(error, 'Failed to delete message.');
    return { ok: true };
  },

  // ---------- Site Settings ----------
  async getAdminSettings(): Promise<SiteSettings> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    throwIfError(error, 'Failed to load store settings.');
    return normalizeSettings((data as Record<string, unknown> | null) ?? null);
  },

  async updateAdminSettings(
    settings: Partial<Omit<SiteSettings, 'id'>>
  ): Promise<SiteSettings> {
    const client = requireSupabase();
    const payload: Record<string, unknown> = { id: 1, ...settings };
    if (typeof payload.logo_url === 'string') {
      payload.logo_url = validateSafeUrl(payload.logo_url);
    }
    if (typeof payload.telegram_link === 'string') {
      payload.telegram_link = validateSafeUrl(payload.telegram_link);
    }
    if (typeof payload.messenger_link === 'string') {
      payload.messenger_link = validateSafeUrl(payload.messenger_link);
    }
    if (typeof payload.google_maps_url === 'string') {
      payload.google_maps_url = validateSafeUrl(payload.google_maps_url);
    }
    if (typeof payload.google_maps_embed_url === 'string') {
      payload.google_maps_embed_url = validateSafeUrl(payload.google_maps_embed_url);
    }

    let { data, error } = await client
      .from('site_settings')
      .upsert(payload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      if (
        payload.seasonal_effect !== undefined ||
        payload.show_steam !== undefined
      ) {
        throw new Error(
          'Missing seasonal_effect / show_steam columns on site_settings table. Please run the updated SQL migration script in Supabase SQL Editor.'
        );
      }
      if (payload.show_customize_section === false) {
        throw new Error(
          'Missing show_customize_section column on site_settings table. Please run the SQL migration script in Supabase SQL Editor.'
        );
      }
      const extendedKeys = [
        'contact_intro',
        'contact_intro_kh',
        'contact_address',
        'contact_address_kh',
        'payment_title',
        'payment_title_kh',
        'payment_description',
        'payment_description_kh',
        'hours_mon_fri',
        'hours_sat_sun',
        'google_maps_url',
        'google_maps_embed_url',
        'contact_form_subtitle',
        'contact_form_subtitle_kh',
        'show_customize_section',
        'seasonal_effect',
        'show_steam',
      ];
      const fallback: Record<string, unknown> = { ...payload };
      extendedKeys.forEach((k) => delete fallback[k]);
      ({ data, error } = await client
        .from('site_settings')
        .upsert(fallback)
        .select('*')
        .single());

      if (error && isMissingColumnError(error)) {
        delete fallback.overview_text_kh;
        delete fallback.location_text_kh;
        ({ data, error } = await client
          .from('site_settings')
          .upsert(fallback)
          .select('*')
          .single());
      }
    }

    throwIfError(error, 'Failed to save store settings.');
    return normalizeSettings(data as Record<string, unknown>);
  },

  // ---------- Direct Supabase Storage Upload (bucket: coffee-assets) ----------
  async uploadImage(file: File): Promise<{ url: string }> {
    const client = requireSupabase();
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
    };
    const ext = extMap[file.type];
    if (!ext) {
      throw new Error('Please upload a PNG, JPG, WEBP, or GIF image.');
    }
    if (file.size === 0 || file.size > 4 * 1024 * 1024) {
      throw new Error('Image must be smaller than 4MB.');
    }

    const fileName = `${generateId()}.${ext}`;
    const { error: uploadError } = await client.storage
      .from('coffee-assets')
      .upload(fileName, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    throwIfError(uploadError, 'Failed to upload image to Supabase Storage.');

    const { data: urlData } = client.storage
      .from('coffee-assets')
      .getPublicUrl(fileName);

    return { url: urlData.publicUrl };
  },

  async uploadCategoryIcon(file: File): Promise<{ url: string }> {
    const client = requireSupabase();
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/svg+xml': 'svg',
      'image/webp': 'webp',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
    };
    const fileExtFromName = file.name.split('.').pop()?.toLowerCase() || '';
    const ext =
      extMap[file.type] ||
      (['png', 'svg', 'webp', 'jpg', 'jpeg'].includes(fileExtFromName)
        ? fileExtFromName === 'jpeg'
          ? 'jpg'
          : fileExtFromName
        : '');
    if (!ext) {
      throw new Error('Please upload a PNG, SVG, WEBP, or JPG icon image.');
    }
    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      throw new Error('Icon image must be smaller than 2MB.');
    }

    const contentType =
      file.type || (ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' ? 'image/jpeg' : `image/${ext}`);
    const objectPath = `category-icons/${generateId()}.${ext}`;
    const { error: uploadError } = await client.storage
      .from('coffee-assets')
      .upload(objectPath, file, {
        contentType,
        cacheControl: '3600',
        upsert: false,
      });

    throwIfError(uploadError, 'Failed to upload category icon to Supabase Storage.');

    const { data: urlData } = client.storage
      .from('coffee-assets')
      .getPublicUrl(objectPath);

    return { url: urlData.publicUrl };
  },
};

export function safeExternalUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}
