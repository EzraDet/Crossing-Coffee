import type {
  AddOn,
  Banner,
  Category,
  DashboardSummary,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SiteSettings,
  StorefrontData,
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

const DEFAULT_SETTINGS: SiteSettings = {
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
  location_text: 'Crossing Coffee, Cambodia\nStreet 271, Toul Kork, Phnom Penh',
  location_text_kh:
    'Crossing Coffee កម្ពុជា\nផ្លូវ 271 សង្កាត់ទួលគោក រាជធានីភ្នំពេញ',
  copyright_text: '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link: 'https://t.me/crossingcoffee',
  messenger_link: 'https://m.me/crossingcoffee',
};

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
    image_url: String(row.image_url || ''),
    is_active: Boolean(row.is_active),
  };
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
  };
}

function validateSafeUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    throw new Error('Image or link URL must be a relative path or http/https URL.');
  }
  throw new Error('Image or link URL must use http:// or https://.');
}

// Direct Supabase Client API (works on Vercel static SPA & AI Studio preview)
export const api = {
  // ---------- Public Storefront ----------
  async getStorefront(): Promise<StorefrontData> {
    const client = requireSupabase();
    const [categoriesRes, productsRes, addOnsRes, bannersRes, settingsRes] =
      await Promise.all([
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
        client.from('banners').select('*').eq('is_active', true).limit(1),
        client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

    throwIfError(categoriesRes.error, 'Failed to load categories.');
    throwIfError(productsRes.error, 'Failed to load products.');
    if (addOnsRes.error && !isMissingTableError(addOnsRes.error)) {
      throwIfError(addOnsRes.error, 'Failed to load add-ons.');
    }
    throwIfError(bannersRes.error, 'Failed to load banner.');
    throwIfError(settingsRes.error, 'Failed to load site settings.');

    const categories = (categoriesRes.data || []) as Category[];
    const products = (productsRes.data || []).map((p) =>
      normalizeProduct(p as Record<string, unknown>)
    );
    const addOns = addOnsRes.error
      ? []
      : (addOnsRes.data || []).map((a) =>
          normalizeAddOn(a as Record<string, unknown>)
        );
    const bannerRow = (bannersRes.data || [])[0] as Record<string, unknown> | undefined;
    const banner = bannerRow ? normalizeBanner(bannerRow) : null;
    const settings = normalizeSettings(
      (settingsRes.data as Record<string, unknown> | null) ?? null
    );

    return { categories, products, addOns, banner, settings };
  },

  async placeOrder(payload: {
    customer_name: string;
    phone_number: string;
    address: string;
    note: string;
    product_id: string;
    quantity: number;
    selected_sugar?: string | null;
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

    const unitPrice = Number((baseUnitPrice + addOnsTotal).toFixed(2));
    const totalAmount = Number((unitPrice * quantity).toFixed(2));

    const item: OrderItem = {
      product_id: product.id,
      product_name: product.name_en,
      product_name_kh: product.name_kh || product.name_en,
      option_type: product.options_type,
      selected_sugar:
        product.options_type === 'sugar_level' ? payload.selected_sugar || '50%' : null,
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
    return (data || []) as Category[];
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('categories')
      .insert({
        name_en: category.name_en.trim(),
        name_kh: (category.name_kh || '').trim(),
        slug: category.slug.trim().toLowerCase(),
        icon: category.icon || 'coffee',
        sort_order: Number(category.sort_order || 0),
      })
      .select('*')
      .single();
    throwIfError(error, 'Failed to create category.');
    return data as Category;
  },

  async updateCategory(
    id: string,
    category: Partial<Omit<Category, 'id'>>
  ): Promise<Category> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('categories')
      .update(category)
      .eq('id', id)
      .select('*')
      .single();
    throwIfError(error, 'Failed to update category.');
    return data as Category;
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

    const payload = {
      subtitle: (banner.subtitle || '').trim(),
      subtitle_kh: (banner.subtitle_kh || '').trim(),
      title: banner.title.trim(),
      title_kh: (banner.title_kh || '').trim(),
      image_url: validateSafeUrl(banner.image_url),
      is_active: Boolean(banner.is_active),
    };

    let { data, error } = await client
      .from('banners')
      .insert(payload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const { subtitle_kh: _sk, title_kh: _tk, ...fallback } = payload;
      ({ data, error } = await client
        .from('banners')
        .insert(fallback)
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

    let { data, error } = await client
      .from('banners')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const { subtitle_kh: _sk, title_kh: _tk, ...fallback } = payload;
      ({ data, error } = await client
        .from('banners')
        .update(fallback)
        .eq('id', id)
        .select('*')
        .single());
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

    let { data, error } = await client
      .from('site_settings')
      .upsert(payload)
      .select('*')
      .single();

    if (error && isMissingColumnError(error)) {
      const { overview_text_kh: _ok, location_text_kh: _lk, ...fallback } = payload;
      ({ data, error } = await client
        .from('site_settings')
        .upsert(fallback)
        .select('*')
        .single());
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
