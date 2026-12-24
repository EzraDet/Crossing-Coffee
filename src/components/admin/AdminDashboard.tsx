import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BellRing,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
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
  SiteSettings,
  SugarLevelOption,
} from '../../types';
import { api, setAdminToken } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import {
  getSoundAlertsEnabled,
  playMessageChime,
  setSoundAlertsEnabled,
  triggerOrderAlert,
  unlockOrderAudio,
} from '../../lib/orderAlerts';
import { useLanguage } from '../../contexts/LanguageContext';
import { localizedName } from '../../lib/translations';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { ProductImage } from '../ProductImage';
import { ProductFormModal } from './ProductFormModal';
import {
  BannersView,
  CategoriesView,
  MigrationView,
  OrdersView,
  SettingsView,
} from './AdminViews';
import { CustomizeManagerView } from './CustomizeManagerView';
import { ReportsView } from './ReportsView';
import { GetInTouchView } from './GetInTouchView';
import { MessagesTab } from './MessagesTab';
import {
  OrderAlertToastStack,
  type IncomingAlertToast,
} from './OrderAlertToast';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'add-ons'
  | 'orders'
  | 'reports'
  | 'banners'
  | 'get-in-touch'
  | 'messages'
  | 'settings'
  | 'migration';

interface AdminDashboardProps {
  initialTab?: AdminTab;
  adminEmail?: string | null;
  onTabChange?: (tab: AdminTab) => void;
  onViewStorefront: () => void;
  onSignedOut: () => void;
  onDataMutated: () => void;
}

const NAV_ITEMS: { id: AdminTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', icon: LayoutGrid },
  { id: 'products', icon: Package },
  { id: 'categories', icon: FolderTree },
  { id: 'add-ons', icon: UtensilsCrossed },
  { id: 'orders', icon: ShoppingBag },
  { id: 'reports', icon: BarChart3 },
  { id: 'banners', icon: ImageIcon },
  { id: 'get-in-touch', icon: MessageSquare },
  { id: 'messages', icon: Mail },
  { id: 'settings', icon: Settings },
  { id: 'migration', icon: ArrowLeftRight },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialTab = 'products',
  adminEmail = null,
  onTabChange,
  onViewStorefront,
  onSignedOut,
  onDataMutated,
}) => {
  const { t, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [cupSizes, setCupSizes] = useState<CupSize[]>([]);
  const [sugarLevels, setSugarLevels] = useState<SugarLevelOption[]>([]);
  const [customizeTablesMissing, setCustomizeTablesMissing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [messagesTableMissing, setMessagesTableMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Real-time incoming order alert state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    getSoundAlertsEnabled()
  );
  const [orderToasts, setOrderToasts] = useState<IncomingAlertToast[]>([]);
  const seenOrderIdsRef = useRef<Set<string>>(new Set());
  const seenMessageIdsRef = useRef<Set<string>>(new Set());
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  // Products filter & modal state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'unpublished'>('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const dismissToast = useCallback((toastId: string) => {
    setOrderToasts((prev) => prev.filter((item) => item.toastId !== toastId));
    const timer = toastTimersRef.current.get(toastId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(toastId);
    }
  }, []);

  const pushOrderToast = useCallback(
    (toast: IncomingAlertToast) => {
      setOrderToasts((prev) => [toast, ...prev].slice(0, 3));
      const timerId = window.setTimeout(() => {
        dismissToast(toast.toastId);
      }, 12000);
      toastTimersRef.current.set(toast.toastId, timerId);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  // Live pending orders & unread messages counts synced across sidebar badges & realtime updates
  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  );
  const unreadMessagesCount = useMemo(
    () => contactMessages.filter((m) => !m.is_read).length,
    [contactMessages]
  );

  // Unlock audio context smoothly on the first user gesture in Admin
  useEffect(() => {
    const onFirstInteraction = () => {
      void unlockOrderAudio();
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
    window.addEventListener('pointerdown', onFirstInteraction, { once: true });
    window.addEventListener('keydown', onFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        dashRes,
        prodRes,
        catRes,
        addOnRes,
        cupSizeRes,
        sugarRes,
        ordRes,
        banRes,
        setRes,
        msgRes,
      ] = await Promise.all([
        api.getDashboard(),
        api.getAdminProducts(),
        api.getAdminCategories(),
        api.getAdminAddOns(),
        api.getAdminCupSizes(),
        api.getAdminSugarLevels(),
        api.getAdminOrders(),
        api.getAdminBanners(),
        api.getAdminSettings(),
        api.getContactMessages(),
      ]);
      setSummary(dashRes);
      setProducts(prodRes);
      setCategories(catRes);
      setAddOns(addOnRes);
      setCupSizes(cupSizeRes.items);
      setSugarLevels(sugarRes.items);
      setCustomizeTablesMissing(cupSizeRes.tableMissing || sugarRes.tableMissing);
      setOrders(ordRes);
      ordRes.forEach((o) => seenOrderIdsRef.current.add(o.id));
      setBanners(banRes);
      setSettings(setRes);
      setContactMessages(msgRes.messages);
      msgRes.messages.forEach((m) => seenMessageIdsRef.current.add(m.id));
      setMessagesTableMissing(msgRes.tableMissing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Keep Dashboard KPI summary synced whenever orders mutate in real time
  useEffect(() => {
    setSummary((prev) => {
      if (!prev) return prev;
      const revenue = orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
      return {
        ...prev,
        totalOrders: orders.length,
        revenue: Number(revenue.toFixed(2)),
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        recentOrders: orders.slice(0, 5),
      };
    });
  }, [orders]);

  // Supabase Realtime subscription on public.orders across all Admin tabs
  useEffect(() => {
    if (!supabase) return;

    const normalizeRealtimeOrder = (row: Record<string, unknown>): Order => ({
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
    });

    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const newOrder = normalizeRealtimeOrder(
            (payload.new || {}) as Record<string, unknown>
          );
          if (!newOrder.id || seenOrderIdsRef.current.has(newOrder.id)) return;
          seenOrderIdsRef.current.add(newOrder.id);

          setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);

          const firstItem = newOrder.items[0];
          const itemSummary = firstItem
            ? `${firstItem.product_name_kh || firstItem.product_name} × ${firstItem.quantity}`
            : undefined;

          pushOrderToast({
            toastId: `order-${newOrder.id}-${Date.now()}`,
            kind: 'order',
            recordId: newOrder.id,
            customerName: newOrder.customer_name || 'Customer',
            phoneNumber: newOrder.phone_number || '',
            totalAmount: newOrder.total_amount,
            previewText: itemSummary,
          });

          void triggerOrderAlert();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          const updated = normalizeRealtimeOrder(
            (payload.new || {}) as Record<string, unknown>
          );
          if (!updated.id) return;
          setOrders((prev) => {
            const exists = prev.some((o) => o.id === updated.id);
            if (!exists) return [updated, ...prev];
            return prev.map((o) => (o.id === updated.id ? updated : o));
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'orders' },
        (payload) => {
          const deletedId = String(
            ((payload.old || {}) as Record<string, unknown>).id || ''
          );
          if (!deletedId) return;
          seenOrderIdsRef.current.delete(deletedId);
          setOrders((prev) => prev.filter((o) => o.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [pushOrderToast]);

  // Supabase Realtime subscription on public.contact_messages across all Admin tabs
  useEffect(() => {
    if (!supabase) return;

    const normalizeRealtimeMessage = (
      row: Record<string, unknown>
    ): ContactMessage => ({
      id: String(row.id || ''),
      full_name: String(row.full_name ?? row.name ?? ''),
      phone: String(row.phone || ''),
      message: String(row.message || ''),
      is_read: Boolean(row.is_read),
      created_at: String(row.created_at || new Date().toISOString()),
    });

    const channel = supabase
      .channel('messages-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'contact_messages' },
        (payload) => {
          const newMsg = normalizeRealtimeMessage(
            (payload.new || {}) as Record<string, unknown>
          );
          if (!newMsg.id || seenMessageIdsRef.current.has(newMsg.id)) return;
          seenMessageIdsRef.current.add(newMsg.id);

          setMessagesTableMissing(false);
          setContactMessages((prev) => [
            newMsg,
            ...prev.filter((m) => m.id !== newMsg.id),
          ]);

          const preview =
            newMsg.message.length > 60
              ? `${newMsg.message.slice(0, 60)}…`
              : newMsg.message;

          pushOrderToast({
            toastId: `message-${newMsg.id}-${Date.now()}`,
            kind: 'message',
            recordId: newMsg.id,
            customerName: newMsg.full_name || 'Guest',
            phoneNumber: newMsg.phone || '',
            previewText: preview,
          });

          playMessageChime();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'contact_messages' },
        (payload) => {
          const updated = normalizeRealtimeMessage(
            (payload.new || {}) as Record<string, unknown>
          );
          if (!updated.id) return;
          setContactMessages((prev) => {
            const exists = prev.some((m) => m.id === updated.id);
            if (!exists) return [updated, ...prev];
            return prev.map((m) => (m.id === updated.id ? updated : m));
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'contact_messages' },
        (payload) => {
          const deletedId = String(
            ((payload.old || {}) as Record<string, unknown>).id || ''
          );
          if (!deletedId) return;
          seenMessageIdsRef.current.delete(deletedId);
          setContactMessages((prev) => prev.filter((m) => m.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [pushOrderToast]);

  const handleToggleSound = async () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundAlertsEnabled(next);
    if (next) {
      await unlockOrderAudio();
    }
  };

  const handleTestAlert = async () => {
    await unlockOrderAudio();
    pushOrderToast({
      toastId: `test-alert-${Date.now()}`,
      kind: 'order',
      recordId: 'TEST',
      customerName: 'Sophea Chan',
      phoneNumber: '012 345 678',
      totalAmount: 2.5,
      previewText: 'ICE LATTE × 2',
      isTest: true,
    });
    await triggerOrderAlert({ force: true });
  };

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
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // ignore sign-out transport errors
    }
    setAdminToken(null);
    onSignedOut();
  };

  const pageMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: { title: t.tabOverview, subtitle: t.subOverview },
    products: { title: t.tabProducts, subtitle: t.subProducts },
    categories: { title: t.tabCategories, subtitle: t.subCategories },
    'add-ons': { title: t.tabAddOns, subtitle: t.subAddOns },
    orders: { title: t.tabOrders, subtitle: t.subOrders },
    reports: { title: t.tabReports, subtitle: t.subReports },
    banners: { title: t.tabBanners, subtitle: t.subBanners },
    'get-in-touch': { title: t.tabGetInTouch, subtitle: t.subGetInTouch },
    messages: { title: t.tabMessages, subtitle: t.subMessages },
    settings: { title: t.tabSettings, subtitle: t.subSettings },
    migration: { title: t.tabMigration, subtitle: t.subMigration },
  };

  const orderStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'pending':
        return t.orderPending;
      case 'preparing':
        return t.orderPreparing;
      case 'completed':
        return t.orderCompleted;
      case 'cancelled':
        return t.orderCancelled;
    }
  };

  const statusFilterLabel = (s: 'all' | 'published' | 'unpublished'): string => {
    if (s === 'published') return t.statusPublished;
    if (s === 'unpublished') return t.statusUnpublished;
    return t.statusAll;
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
              {t.adminBrand}
            </span>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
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
                  <span className="truncate">{pageMeta[id].title}</span>
                  {id === 'orders' && pendingCount > 0 && (
                    <span
                      className="ml-auto bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5 tabular-nums leading-none"
                      aria-label={`${pendingCount} pending orders`}
                    >
                      {pendingCount}
                    </span>
                  )}
                  {id === 'messages' && unreadMessagesCount > 0 && (
                    <span
                      className="ml-auto bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5 tabular-nums leading-none"
                      aria-label={`${unreadMessagesCount} unread messages`}
                    >
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#F2F2F2] space-y-1">
          {adminEmail && (
            <div className="px-3 py-1.5 text-[11px] text-[#737373] truncate" title={adminEmail}>
              {adminEmail}
            </div>
          )}
          <button
            type="button"
            onClick={onViewStorefront}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>{t.adminViewStorefront}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.adminSignOut}</span>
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
                  <span className="text-sm font-bold text-[#171717] truncate">
                    {t.adminBrand}
                  </span>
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
                {NAV_ITEMS.map(({ id, icon: Icon }) => {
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
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{pageMeta[id].title}</span>
                      {id === 'orders' && pendingCount > 0 && (
                        <span
                          className="ml-auto bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5 tabular-nums leading-none"
                          aria-label={`${pendingCount} pending orders`}
                        >
                          {pendingCount}
                        </span>
                      )}
                      {id === 'messages' && unreadMessagesCount > 0 && (
                        <span
                          className="ml-auto bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5 tabular-nums leading-none"
                          aria-label={`${unreadMessagesCount} unread messages`}
                        >
                          {unreadMessagesCount}
                        </span>
                      )}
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
                <span>{t.adminViewStorefront}</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#525252]"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.adminSignOut}</span>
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

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => void handleToggleSound()}
              className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#737373] hover:bg-[#F0F0F0]'
              }`}
              title={soundEnabled ? t.alertSoundOn : t.alertSoundMuted}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? t.alertSoundOn : t.alertSoundMuted}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleTestAlert()}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#FEF2F2] hover:border-red-200 hover:text-[#DC2626] text-xs font-semibold text-[#262626] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{t.alertTestBtn}</span>
            </button>

            <LanguageSwitcher variant="light" />
            {activeTab === 'products' && (
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addProduct}
              </button>
            )}
          </div>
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
                      <p className="text-xs font-medium text-[#737373]">{t.kpiTotalOrders}</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        {summary.totalOrders}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">{t.kpiRevenue}</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        ${summary.revenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">{t.kpiTotalProducts}</p>
                      <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
                        {summary.totalProducts}
                      </p>
                    </div>
                    <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
                      <p className="text-xs font-medium text-[#737373]">{t.kpiPendingOrders}</p>
                      <p className="mt-2 text-2xl font-bold text-[#DC2626] tabular-nums">
                        {summary.pendingOrders}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#F2F2F2] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#171717]">{t.recentOrders}</h2>
                      <button
                        type="button"
                        onClick={() => selectTab('orders')}
                        className="text-xs font-medium text-[#DC2626] hover:underline"
                      >
                        {t.viewAllOrders}
                      </button>
                    </div>
                    {summary.recentOrders.length === 0 ? (
                      <div className="py-12 text-center text-xs text-[#737373]">
                        {t.noOrdersYet}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#F2F2F2] text-[11px] font-semibold text-[#737373]">
                              <th className="py-3 px-5">{t.colCustomer}</th>
                              <th className="py-3 px-4">{t.itemLabel}</th>
                              <th className="py-3 px-4">{t.colStatus}</th>
                              <th className="py-3 px-5 text-right">{t.total}</th>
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
                                  {lang === 'km' && order.items[0]?.product_name_kh
                                    ? order.items[0].product_name_kh
                                    : order.items[0]?.product_name}{' '}
                                  × {order.items[0]?.quantity}
                                </td>
                                <td className="py-3.5 px-4 text-[#525252]">
                                  {orderStatusLabel(order.status)}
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
                        placeholder={t.searchProductsPlaceholder}
                        className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FAFAFA] border border-[#ECECEC] text-xs text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:bg-white focus:border-[#D4D4D4]"
                      />
                    </div>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-9 px-3 rounded-lg border border-[#ECECEC] bg-white text-xs font-medium text-[#262626] focus:outline-none focus:border-[#D4D4D4]"
                    >
                      <option value="all">{t.allCategories}</option>
                      {categories
                        .filter((c) => c.slug !== 'all')
                        .map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {localizedName(cat, lang)}
                          </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-1 p-1 bg-[#F5F5F5] rounded-lg shrink-0">
                      {(['all', 'published', 'unpublished'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                            statusFilter === status
                              ? 'bg-white text-[#171717] shadow-sm'
                              : 'text-[#525252] hover:text-[#171717]'
                          }`}
                        >
                          {statusFilterLabel(status)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Data Table */}
                  <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
                    {filteredProducts.length === 0 ? (
                      <div className="py-16 text-center text-xs text-[#737373]">
                        {t.noMatchingProducts}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#F0F0F0] text-[11px] font-semibold text-[#737373]">
                              <th className="py-3.5 px-5">{t.colProduct}</th>
                              <th className="py-3.5 px-4">{t.colCategory}</th>
                              <th className="py-3.5 px-4 text-right">{t.colStock}</th>
                              <th className="py-3.5 px-4 text-right">{t.colPrice}</th>
                              <th className="py-3.5 px-4">{t.colVisibility}</th>
                              <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2F2F2] text-xs">
                            {filteredProducts.map((product) => {
                              const cat = categoryMap.get(product.category_id);
                              const hasPromo =
                                product.promotion_price !== null &&
                                product.promotion_price < product.price;
                              const primaryName = localizedName(product, lang);
                              const secondaryName =
                                lang === 'km' ? product.name_en : product.name_kh;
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
                                          alt={primaryName}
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
                                          {primaryName}
                                        </div>
                                        <div className="text-[11px] text-[#737373] font-khmer truncate">
                                          {secondaryName && secondaryName !== primaryName
                                            ? `${secondaryName} · `
                                            : ''}
                                          {product.options_type === 'sugar_level'
                                            ? t.optSugarLevel
                                            : t.optFoodAddOns}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-[#525252]">
                                    {cat ? localizedName(cat, lang) : '—'}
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
                                      {product.is_published
                                        ? t.statusPublished
                                        : t.statusUnpublished}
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

              {/* CUSTOMIZE & ADD-ONS TAB */}
              {activeTab === 'add-ons' && (
                <CustomizeManagerView
                  cupSizes={cupSizes}
                  sugarLevels={sugarLevels}
                  addOns={addOns}
                  tablesMissing={customizeTablesMissing}
                  showSectionOnHome={settings?.show_customize_section !== false}
                  onToggleShowSection={async (show) => {
                    await api.updateAdminSettings({ show_customize_section: show });
                    await loadAll();
                    onDataMutated();
                  }}
                  onOpenMigration={() => selectTab('migration')}
                  onCreateCupSize={async (payload) => {
                    await api.createCupSize(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onUpdateCupSize={async (id, payload) => {
                    await api.updateCupSize(id, payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onToggleCupSizeActive={async (id, is_active) => {
                    await api.toggleCupSizeActive(id, is_active);
                    await loadAll();
                    onDataMutated();
                  }}
                  onDeleteCupSize={async (id) => {
                    await api.deleteCupSize(id);
                    await loadAll();
                    onDataMutated();
                  }}
                  onCreateSugarLevel={async (payload) => {
                    await api.createSugarLevel(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onUpdateSugarLevel={async (id, payload) => {
                    await api.updateSugarLevel(id, payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onToggleSugarLevelActive={async (id, is_active) => {
                    await api.toggleSugarLevelActive(id, is_active);
                    await loadAll();
                    onDataMutated();
                  }}
                  onDeleteSugarLevel={async (id) => {
                    await api.deleteSugarLevel(id);
                    await loadAll();
                    onDataMutated();
                  }}
                  onCreateAddOn={async (payload) => {
                    await api.createAddOn(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onUpdateAddOn={async (id, payload) => {
                    await api.updateAddOn(id, payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onToggleAddOnActive={async (id, is_active) => {
                    await api.toggleAddOnActive(id, is_active);
                    await loadAll();
                    onDataMutated();
                  }}
                  onDeleteAddOn={async (id) => {
                    await api.deleteAddOn(id);
                    await loadAll();
                    onDataMutated();
                  }}
                />
              )}

              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <OrdersView
                  orders={orders}
                  settings={settings}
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

              {/* REPORTS TAB */}
              {activeTab === 'reports' && <ReportsView orders={orders} />}

              {/* BANNERS TAB */}
              {activeTab === 'banners' && (
                <BannersView
                  banners={banners}
                  settings={settings}
                  onSaveEffects={async (payload) => {
                    await api.updateAdminSettings(payload);
                    await loadAll();
                    onDataMutated();
                  }}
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

              {/* GET IN TOUCH TAB */}
              {activeTab === 'get-in-touch' && settings && (
                <GetInTouchView
                  banners={banners}
                  settings={settings}
                  messages={contactMessages}
                  messagesTableMissing={messagesTableMissing}
                  onSaveSettings={async (payload) => {
                    await api.updateAdminSettings(payload);
                    await loadAll();
                    onDataMutated();
                  }}
                  onSaveBanner={async (bannerId, payload) => {
                    if (bannerId) {
                      await api.updateBanner(bannerId, payload);
                    } else {
                      await api.createBanner({
                        subtitle: payload.subtitle || 'Welcome To',
                        subtitle_kh: payload.subtitle_kh || 'សូមស្វាគមន៍មកកាន់',
                        title: payload.title || settings.shop_name || 'CROSSING COFFEE',
                        title_kh: payload.title_kh || 'ក្រស៊ីង កាហ្វេ',
                        sub_headline: payload.sub_headline,
                        sub_headline_kh: payload.sub_headline_kh,
                        description: payload.description,
                        description_kh: payload.description_kh,
                        primary_btn_label: payload.primary_btn_label,
                        primary_btn_label_kh: payload.primary_btn_label_kh,
                        primary_btn_href: payload.primary_btn_href,
                        secondary_btn_label: payload.secondary_btn_label,
                        secondary_btn_label_kh: payload.secondary_btn_label_kh,
                        secondary_btn_href: payload.secondary_btn_href,
                        image_url: payload.image_url || '',
                        is_active: true,
                      });
                    }
                    await loadAll();
                    onDataMutated();
                  }}
                  onToggleMessageRead={async (id, is_read) => {
                    await api.markContactMessageRead(id, is_read);
                    await loadAll();
                  }}
                  onDeleteMessage={async (id) => {
                    await api.deleteContactMessage(id);
                    await loadAll();
                  }}
                />
              )}

              {/* MESSAGES TAB */}
              {activeTab === 'messages' && (
                <MessagesTab
                  messages={contactMessages}
                  tableMissing={messagesTableMissing}
                  onToggleRead={async (id, is_read) => {
                    setContactMessages((prev) =>
                      prev.map((m) => (m.id === id ? { ...m, is_read } : m))
                    );
                    try {
                      await api.markContactMessageRead(id, is_read);
                    } catch (err) {
                      await loadAll();
                      throw err;
                    }
                  }}
                  onMarkAllRead={async () => {
                    setContactMessages((prev) =>
                      prev.map((m) => ({ ...m, is_read: true }))
                    );
                    try {
                      await api.markAllContactMessagesRead();
                    } catch (err) {
                      await loadAll();
                      throw err;
                    }
                  }}
                  onDelete={async (id) => {
                    seenMessageIdsRef.current.delete(id);
                    setContactMessages((prev) => prev.filter((m) => m.id !== id));
                    try {
                      await api.deleteContactMessage(id);
                    } catch (err) {
                      await loadAll();
                      throw err;
                    }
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
        addOns={addOns}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />
      {/* Real-time Incoming Order & Message Toast Notifications */}
      <OrderAlertToastStack
        toasts={orderToasts}
        onViewOrders={(toastId) => {
          dismissToast(toastId);
          selectTab('orders');
        }}
        onViewMessages={(toastId) => {
          dismissToast(toastId);
          selectTab('messages');
        }}
        onDismiss={dismissToast}
      />
    </div>
  );
};
