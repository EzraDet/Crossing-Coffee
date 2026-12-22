import type {
  AddOn,
  AuthStatusResponse,
  Banner,
  Category,
  DashboardSummary,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
  StorefrontData,
} from '../types';

// Keep admin session token strictly in memory (never in localStorage/sessionStorage)
let adminToken: string | null = null;

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (requireAuth && adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

// Public Storefront API
export const api = {
  getStorefront(): Promise<StorefrontData> {
    return request<StorefrontData>('/api/storefront');
  },

  placeOrder(payload: {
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
    return request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Admin Auth
  getAuthStatus(): Promise<AuthStatusResponse> {
    return request<AuthStatusResponse>('/api/auth/status', {}, true);
  },

  setupAdminPassword(password: string): Promise<{ token: string }> {
    return request<{ token: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  loginAdmin(password: string): Promise<{ token: string }> {
    return request<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  logoutAdmin(): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      '/api/auth/logout',
      { method: 'POST' },
      true
    );
  },

  // Admin Dashboard & CMS
  getDashboard(): Promise<DashboardSummary> {
    return request<DashboardSummary>('/api/admin/dashboard', {}, true);
  },

  getAdminProducts(): Promise<Product[]> {
    return request<Product[]>('/api/admin/products', {}, true);
  },

  createProduct(product: Omit<Product, 'id' | 'created_at'>): Promise<Product> {
    return request<Product>(
      '/api/admin/products',
      { method: 'POST', body: JSON.stringify(product) },
      true
    );
  },

  updateProduct(
    id: string,
    product: Partial<Omit<Product, 'id' | 'created_at'>>
  ): Promise<Product> {
    return request<Product>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(product) },
      true
    );
  },

  toggleProductPublish(id: string, is_published: boolean): Promise<Product> {
    return request<Product>(
      `/api/admin/products/${encodeURIComponent(id)}/publish`,
      { method: 'PATCH', body: JSON.stringify({ is_published }) },
      true
    );
  },

  deleteProduct(id: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    );
  },

  getAdminCategories(): Promise<Category[]> {
    return request<Category[]>('/api/admin/categories', {}, true);
  },

  createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    return request<Category>(
      '/api/admin/categories',
      { method: 'POST', body: JSON.stringify(category) },
      true
    );
  },

  updateCategory(
    id: string,
    category: Partial<Omit<Category, 'id'>>
  ): Promise<Category> {
    return request<Category>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(category) },
      true
    );
  },

  deleteCategory(id: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    );
  },

  getAdminAddOns(): Promise<AddOn[]> {
    return request<AddOn[]>('/api/admin/add-ons', {}, true);
  },

  createAddOn(addOn: Omit<AddOn, 'id'>): Promise<AddOn> {
    return request<AddOn>(
      '/api/admin/add-ons',
      { method: 'POST', body: JSON.stringify(addOn) },
      true
    );
  },

  updateAddOn(
    id: string,
    addOn: Partial<Omit<AddOn, 'id'>>
  ): Promise<AddOn> {
    return request<AddOn>(
      `/api/admin/add-ons/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(addOn) },
      true
    );
  },

  toggleAddOnActive(id: string, is_active: boolean): Promise<AddOn> {
    return request<AddOn>(
      `/api/admin/add-ons/${encodeURIComponent(id)}/active`,
      { method: 'PATCH', body: JSON.stringify({ is_active }) },
      true
    );
  },

  deleteAddOn(id: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      `/api/admin/add-ons/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    );
  },

  getAdminOrders(): Promise<Order[]> {
    return request<Order[]>('/api/admin/orders', {}, true);
  },

  updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    return request<Order>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true
    );
  },

  deleteOrder(id: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    );
  },

  getAdminBanners(): Promise<Banner[]> {
    return request<Banner[]>('/api/admin/banners', {}, true);
  },

  createBanner(banner: Omit<Banner, 'id'>): Promise<Banner> {
    return request<Banner>(
      '/api/admin/banners',
      { method: 'POST', body: JSON.stringify(banner) },
      true
    );
  },

  updateBanner(id: string, banner: Partial<Omit<Banner, 'id'>>): Promise<Banner> {
    return request<Banner>(
      `/api/admin/banners/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(banner) },
      true
    );
  },

  deleteBanner(id: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(
      `/api/admin/banners/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    );
  },

  getAdminSettings(): Promise<SiteSettings> {
    return request<SiteSettings>('/api/admin/settings', {}, true);
  },

  updateAdminSettings(settings: Partial<Omit<SiteSettings, 'id'>>): Promise<SiteSettings> {
    return request<SiteSettings>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(settings) },
      true
    );
  },

  uploadImage(payload: {
    filename: string;
    mimeType: string;
    dataBase64: string;
  }): Promise<{ url: string }> {
    return request<{ url: string }>(
      '/api/admin/upload',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    );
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
