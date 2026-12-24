export type OptionsType = 'sugar_level' | 'add_ons';

export type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';

export type SeasonalEffect =
  | 'none'
  | 'gold_sparkles'
  | 'snow'
  | 'rain'
  | 'petals'
  | 'hearts'
  | 'festive';

export interface Category {
  id: string;
  name_en: string;
  name_kh: string;
  slug: string;
  icon: string;
  icon_url?: string | null;
  is_public?: boolean;
  sort_order: number;
}

export interface AddOn {
  id: string;
  name_en: string;
  name_kh: string;
  extra_price: number;
  is_active: boolean;
  sort_order: number;
}

export interface CupSize {
  id: string;
  name_en: string;
  name_kh: string;
  short_code: string;
  extra_price: number;
  is_active: boolean;
  sort_order: number;
}

export interface SugarLevelOption {
  id: string;
  label_en: string;
  label_kh: string;
  percentage: string;
  is_active: boolean;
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
  add_on_ids?: string[];
  created_at: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_name_kh?: string;
  option_type: OptionsType;
  selected_sugar?: string | null;
  selected_cup_size?: string | null;
  selected_cup_size_id?: string | null;
  cup_size_extra?: number;
  selected_add_ons?: string[];
  selected_add_on_ids?: string[];
  add_ons_total?: number;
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
  subtitle_kh?: string;
  title: string;
  title_kh?: string;
  sub_headline?: string;
  sub_headline_kh?: string;
  description?: string;
  description_kh?: string;
  primary_btn_label?: string;
  primary_btn_label_kh?: string;
  primary_btn_href?: string;
  secondary_btn_label?: string;
  secondary_btn_label_kh?: string;
  secondary_btn_href?: string;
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
  overview_text_kh?: string;
  contact_email: string;
  opening_hours: string;
  contact_phones: string;
  location_text: string;
  location_text_kh?: string;
  copyright_text: string;
  telegram_link: string;
  messenger_link: string;
  contact_intro?: string;
  contact_intro_kh?: string;
  contact_address?: string;
  contact_address_kh?: string;
  payment_title?: string;
  payment_title_kh?: string;
  payment_description?: string;
  payment_description_kh?: string;
  hours_mon_fri?: string;
  hours_sat_sun?: string;
  google_maps_url?: string;
  google_maps_embed_url?: string;
  contact_form_subtitle?: string;
  contact_form_subtitle_kh?: string;
  show_customize_section?: boolean;
  seasonal_effect?: SeasonalEffect;
  show_steam?: boolean;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  phone: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface StorefrontData {
  categories: Category[];
  products: Product[];
  addOns: AddOn[];
  cupSizes: CupSize[];
  sugarLevels: SugarLevelOption[];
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

export const SUGAR_LEVELS = ['0%', '20%', '30%', '40%', '50%', '60%', '70%', '100%'] as const;
