import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Banner,
  Category,
  DashboardSummary,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
} from '../../types';
import { api, setAdminToken } from '../../lib/api';
import { ProductImage } from '../ProductImage';
import { ProductFormModal } from './ProductFormModal';
import {
  BannersView,
  CategoriesView,
  MigrationView,
  OrdersView,
  SettingsView,
} from './AdminViews';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'banners'
  | 'settings'
  | 'migration';

interface AdminDashboardProps {
  initialTab?: AdminTab;
  onTabChange?: (tab: AdminTab) => void;
  onViewStorefront: () => void;
  onSignedOut: () => void;
  onDataMutated: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'banners', label: 'Banners', icon: ImageIcon },
  { id: 'settings', label: 'Store Settings', icon: Settings },
  { id: 'migration', label: 'Migration', icon: ArrowLeftRight },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialTab = 'products',
  onTabChange,
  onViewStorefront,
  onSignedOut,
  onDataMutated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Products filter & modal state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'unpublished'>('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, prodRes, catRes, ordRes, banRes, setRes] = await Promise.all([
        api.getDashboard(),
        api.getAdminProducts(),
        api.getAdminCategories(),
        api.getAdminOrders(),
        api.getAdminBanners(),
        api.getAdminSettings(),
      ]);
      setSummary(dashRes);
      setProducts(prodRes);
      setCategories(catRes);
      setOrders(ordRes);
      setBanners(banRes);
      setSettings(setRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
    setMobileMenuOpen(false);
  };

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name_en.toLowerCase().includes(q) ||
        (p.name_kh && p.name_kh.toLowerCase().includes(q));
      const matchesCategory =
        categoryFilter === 'all' || p.category_id === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && p.is_published) ||
        (statusFilter === 'unpublished' && !p.is_published);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const handleSaveProduct = async (
    payload: Omit<Product, 'id' | 'created_at'>,
    id?: string
  ) => {
    if (id) {
      await api.updateProduct(id, payload);
    } else {
      await api.createProduct(payload);
    }
    await loadAll();
    onDataMutated();
  };

  const handleTogglePublish = async (product: Product) => {
    await api.toggleProductPublish(product.id, !product.is_published);
    await loadAll();
    onDataMutated();
  };

  const handleDeleteProduct = async (id: string) => {
    await api.deleteProduct(id);
    await loadAll();
    onDataMutated();
  };

  const handleSignOut = async () => {
    try {
      await api.logoutAdmin();
    } catch {
      // ignore sign-out transport errors
    }
    setAdminToken(null);
    onSignedOut();
  };

  const pageMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Overview',
      subtitle: 'Monitor incoming quick orders, revenue, and menu catalog health.',
    },
    products: {
      title: 'Products',
      subtitle: 'Manage coffee, drinks, food items, stock quantities, pricing, and options.',
    },
    categories: {
      title: 'Categories',
      subtitle: 'Organize menu categories with English & Khmer names and display order.',
    },
    orders: {
      title: 'Orders',
      subtitle: 'Track customer orders, sugar levels, food add-ons, and fulfillment status.',
    },
    banners: {
      title: 'Banners',
      subtitle: 'Customize the storefront hero subtitle, title, and background imagery.',
    },
    settings: {
      title: 'Store Settings',
      subtitle: 'Edit shop name, logo, navbar links, footer content, and contact channels.',
    },
    migration: {
      title: 'Migration',
      subtitle: 'Supabase SQL schema, RLS policies, and coffee-assets storage setup script.',
    },
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-[#EAEAEA] flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="h-16 px-5 border-b border-[#F2F2F2] flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#DC2626] text-white font-bold text-xs flex items-center justify-center shrink-0">
              CC
            </div>
            <span className="text-sm font-bold text-[#171717] truncate">
              Crossing Coffee Admin
            </span>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTab(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#FEF2F2] text-[#DC2626] font-semibold'
                      : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#F2F2F2] space-y-1">
          <button
            type="button"
            onClick={onViewStorefront}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/40"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white flex flex-col justify-between shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="h-16 px-5 border-b border-[#F2F2F2] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-[#DC2626] text-white font-bold text-xs flex items-center justify-center">
                    CC
                  </div>
                  <span className="text-sm font-bold text-[#171717]">Admin</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5 text-[#525252]" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectTab(id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium ${
                        active
                          ? 'bg-[#FEF2F2] text-[#DC2626] font-semibold'
                          : 'text-[#525252] hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-3 border-t border-[#F2F2F2] space-y-1">
              <button
                type="button"
                onClick={onViewStorefront}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Storefront</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252]"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-[#EAEAEA] px-5 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#E5E5E5] text-[#525252]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-[#171717] truncate">
                {pageMeta[activeTab].title}
              </h1>
              <p className="text-xs text-[#737373] truncate">
                {pageMeta[activeTab].subtitle}
              </p>
            </div>
          </div>

          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
          )}
        </header>

        {/* Body Viewport */}
        <main className="flex-1 p-5 md:p-8 max-w-[1280px] w-full">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-[#DC2626]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-14 rounded-xl bg-white border border-[#EAEAEA]" />
              <div className="h-64 rounded-xl bg-white border border-[#EAEAEA]" />
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && summary && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">Total Orders</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        {summary.totalOrders}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">Revenue</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        ${summary.revenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">Total Products</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        {summary.totalProducts}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">Pending Orders</p>
                      <p className="mt-2 text-2xl font-bold text-[#DC2626] tabular-nums">
                        {summary.pendingOrders}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#F2F2F2] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#171717]">Recent Orders</h2>
                      <button
                        type="button"
                        onClick={() => selectTab('orders')}
                        className="text-xs font-medium text-[#DC2626] hover:underline"
                      >
                        View all orders
                      </button>
                    </div>
                    {summary.recentOrders.length === 0 ? (
                      <div className="py-12 text-center text-xs text-[#737373]">
                        No orders yet.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#F2F2F2] text-[11px] font-semibold text-[#737373]">
                              <th className="py-3 px-5">Customer</th>
                              <th className="py-3 px-4">Item</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-5 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F5F5F5] text-xs">
                            {summary.recentOrders.map((order) => (
                              <tr key={order.id} className="hover:bg-[#FAFAFA]">
                                <td className="py-3.5 px-5 font-medium text-[#171717]">
                                  {order.customer_name}
                                  <span className="block text-[11px] font-normal text-[#737373] tabular-nums">
                                    {order.phone_number}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 font-khmer text-[#525252]">
                                  {order.items[0]?.product_name} ×{' '}
                                  {order.items[0]?.quantity}
                                </td>
                                <td className="py-3.5 px-4 capitalize text-[#525252]">
                                  {order.status}
                                </td>
                                <td className="py-3.5 px-5 text-right font-semibold tabular-nums text-[#171717]">
                                  ${Number(order.total_amount).toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PRODUCTS TAB */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  {/* Search / Category / Status Filter Bar */}
                  <div className="bg-white border border-[#EAEAEA] rounded-xl p-3 flex flex-col md:flex-row md:items-center gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products by English or Khmer name..."
                        className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FAFAFA] border border-[#ECECEC] text-xs text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:bg-white focus:border-[#D4D4D4]"
                      />
                    </div>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-9 px-3 rounded-lg border border-[#ECECEC] bg-white text-xs font-medium text-[#262626] focus:outline-none focus:border-[#D4D4D4]"
                    >
                      <option value="all">All Categories</option>
                      {categories
                        .filter((c) => c.slug !== 'all')
                        .map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name_en}
                          </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-1 p-1 bg-[#F5F5F5] rounded-lg shrink-0">
                      {(['all', 'published', 'unpublished'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                            statusFilter === status
                              ? 'bg-white text-[#171717] shadow-sm'
                              : 'text-[#525252] hover:text-[#171717]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Data Table */}
                  <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
                    {filteredProducts.length === 0 ? (
                      <div className="py-16 text-center text-xs text-[#737373]">
                        No matching products found.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#F0F0F0] text-[11px] font-semibold text-[#737373]">
                              <th className="py-3.5 px-5">Product</th>
                              <th className="py-3.5 px-4">Category</th>
                              <th className="py-3.5 px-4 text-right">Stock</th>
                              <th className="py-3.5 px-4 text-right">Price</th>
                              <th className="py-3.5 px-4">Visibility</th>
                              <th className="py-3.5 px-5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2F2F2] text-xs">
                            {filteredProducts.map((product) => {
                              const cat = categoryMap.get(product.category_id);
                              const hasPromo =
                                product.promotion_price !== null &&
                                product.promotion_price < product.price;
                              return (
                                <tr
                                  key={product.id}
                                  className="hover:bg-[#FAFAFA] transition-colors"
                                >
                                  <td className="py-3.5 px-5">
                                    <div className="flex items-center gap-3">
                                      <div className="h-11 w-11 rounded-lg overflow-hidden bg-[#F5F5F5] border border-[#EAEAEA] shrink-0">
                                        <ProductImage
                                          src={product.image_url}
                                          alt={product.name_en}
                                          fallbackType={
                                            product.options_type === 'add_ons'
                                              ? 'food'
                                              : 'drink'
                                          }
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="font-semibold text-[#171717] truncate">
                                          {product.name_en}
                                        </div>
                                        <div className="text-[11px] text-[#737373] font-khmer truncate">
                                          {product.name_kh || product.name_en} ·{' '}
                                          {product.options_type === 'sugar_level'
                                            ? 'Sugar Level'
                                            : 'Food Add-ons'}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-[#525252]">
                                    {cat?.name_en || '—'}
                                  </td>
                                  <td className="py-3.5 px-4 text-right tabular-nums text-[#262626] font-medium">
                                    {product.stock}
                                  </td>
                                  <td className="py-3.5 px-4 text-right tabular-nums">
                                    {hasPromo ? (
                                      <div className="flex flex-col items-end">
                                        <span className="font-bold text-[#DC2626]">
                                          ${(product.promotion_price as number).toFixed(2)}
                                        </span>
                                        <span className="text-[11px] text-[#A3A3A3] line-through">
                                          ${product.price.toFixed(2)}
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="font-bold text-[#171717]">
                                        ${product.price.toFixed(2)}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <button
                                      type="button"
                                      onClick={() => handleTogglePublish(product)}
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                        product.is_published
                                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                      }`}
                                    >
                                      {product.is_published ? (
                                        <Eye className="w-3 h-3" />
                                      ) : (
                                        <EyeOff className="w-3 h-3" />
                                      )}
                                      {product.is_published ? 'Published' : 'Unpublished'}
                                    </button>
                                  </td>
                                  <td className="py-3.5 px-5">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={onViewStorefront}
                                        aria-label="Preview storefront"
                                        className="p-1.5 rounded-md text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProduct(product);
                                          setProductModalOpen(true);
                                        }}
                                        aria-label={`Edit ${product.name_en}`}
                                        className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717]"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProduct(product.id)}
                                        aria-label={`Delete ${product.name_en}`}
                                        className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626]"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CATEGORIES TAB */}
              {activeTab === 'categories' && (
                <CategoriesView
                  categories={categories}
                  onCreate={async (payload) => {
                    await api.createCategory(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onUpdate={async (id, payload) => {
                    await api.updateCategory(id, payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onDelete={async (id) => {
                    await api.deleteCategory(id);
                    await loadAll();
                    onDataMutated();
                  }}
                />
              )}

              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <OrdersView
                  orders={orders}
                  onUpdateStatus={async (id: string, status: OrderStatus) => {
                    await api.updateOrderStatus(id, status);
                    await loadAll();
                  }}
                  onDelete={async (id: string) => {
                    await api.deleteOrder(id);
                    await loadAll();
                  }}
                />
              )}

              {/* BANNERS TAB */}
              {activeTab === 'banners' && (
                <BannersView
                  banners={banners}
                  onCreate={async (payload) => {
                    await api.createBanner(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onUpdate={async (id, payload) => {
                    await api.updateBanner(id, payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onDelete={async (id) => {
                    await api.deleteBanner(id);
                    await loadAll();
                    onDataMutated();
                  }}
                />
              )}

              {/* SETTINGS TAB */}
              {activeTab === 'settings' && settings && (
                <SettingsView
                  settings={settings}
                  onSave={async (payload) => {
                    await api.updateAdminSettings(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                />
              )}

              {/* MIGRATION TAB */}
              {activeTab === 'migration' && (
                <MigrationView
                  supabaseConnected={Boolean(summary?.supabaseConnected)}
                  supabaseStatus={summary?.supabaseStatus}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        open={productModalOpen}
        editingProduct={editingProduct}
        categories={categories}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />
    </div>
  );
};
