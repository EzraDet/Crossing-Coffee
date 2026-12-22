export type OptionsType = 'sugar_level' | 'add_ons';

export type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';

export interface Category {
  id: string;
  name_en: string;
  name_kh: string;
  slug: string;
  icon: string;
  sort_order: number;
}

export interface Product {
  id: string;
  name_en: string;
  name_kh: string;
  description: string;
  price: number;
  promotion_price: number | null;
  category_id: string;
  image_url: string;
  stock: number;
  is_published: boolean;
  options_type: OptionsType;
  created_at: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_name_kh?: string;
  option_type: OptionsType;
  selected_sugar?: string | null;
  selected_add_ons?: string[];
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  customer_name: string;
  phone_number: string;
  address: string;
  note: string;
  items: OrderItem[];
  total_amount: number;
  status: OrderStatus;
  created_at: string;
}

export interface Banner {
  id: string;
  subtitle: string;
  title: string;
  image_url: string;
  is_active: boolean;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SiteSettings {
  id: number;
  shop_name: string;
  logo_url: string;
  nav_links: NavLink[];
  overview_text: string;
  contact_email: string;
  opening_hours: string;
  contact_phones: string;
  location_text: string;
  copyright_text: string;
  telegram_link: string;
  messenger_link: string;
}

export interface StorefrontData {
  categories: Category[];
  products: Product[];
  banner: Banner | null;
  settings: SiteSettings;
}

export interface DashboardSummary {
  totalOrders: number;
  revenue: number;
  totalProducts: number;
  pendingOrders: number;
  recentOrders: Order[];
  supabaseConnected: boolean;
  supabaseStatus?: 'connected' | 'needs_migration' | 'local';
}

export interface AuthStatusResponse {
  authenticated: boolean;
  setupRequired: boolean;
  envControlled: boolean;
}

export const SUGAR_LEVELS = ['0%', '20%', '30%', '40%', '50%', '60%', '70%', '100%'] as const;
export const FOOD_ADD_ONS = ['ទឹកស៊ុប', 'ស៊ុប', 'បន្លែថែម'] as const;
