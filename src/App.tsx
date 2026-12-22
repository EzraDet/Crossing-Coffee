import React, { useCallback, useEffect, useState } from 'react';
import type { AddOn, Banner, Category, Product, SiteSettings } from './types';
import { api } from './lib/api';
import { useLanguage } from './contexts/LanguageContext';
import { Storefront } from './components/Storefront';
import { AdminAuthGate } from './components/AdminAuthGate';
import {
  AdminDashboard,
  type AdminTab,
} from './components/admin/AdminDashboard';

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
  contact_email: 'hello@crossingcoffee.com',
  opening_hours: 'Mon–Fri: 6:30 AM – 8:00 PM\nSat–Sun: 7:00 AM – 9:00 PM',
  contact_phones: '012 345 678 / 098 765 432',
  location_text: 'Crossing Coffee, Cambodia\nStreet 271, Toul Kork, Phnom Penh',
  copyright_text: '© 2026 CROSSING COFFEE. All rights reserved.',
  telegram_link: 'https://t.me/crossingcoffee',
  messenger_link: 'https://m.me/crossingcoffee',
};

function parseRoute(pathname: string): { isAdmin: boolean; tab: AdminTab } {
  if (!pathname.startsWith('/admin')) {
    return { isAdmin: false, tab: 'products' };
  }
  const sub = pathname.replace(/^\/admin\/?/, '').split('/')[0];
  const validTabs: AdminTab[] = [
    'overview',
    'products',
    'categories',
    'add-ons',
    'orders',
    'banners',
    'settings',
    'migration',
  ];
  if (!sub) return { isAdmin: true, tab: 'products' };
  if (validTabs.includes(sub as AdminTab)) {
    return { isAdmin: true, tab: sub as AdminTab };
  }
  return { isAdmin: true, tab: 'products' };
}

export default function App() {
  const { t } = useLanguage();
  const [route, setRoute] = useState<{ isAdmin: boolean; tab: AdminTab }>(() =>
    parseRoute(window.location.pathname)
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loadingStore, setLoadingStore] = useState(true);

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const loadStorefront = useCallback(async () => {
    setLoadingStore(true);
    try {
      const data = await api.getStorefront();
      setCategories(data.categories);
      setProducts(data.products);
      setAddOns(Array.isArray(data.addOns) ? data.addOns : []);
      setBanner(data.banner);
      setSettings(data.settings);
    } catch (err) {
      console.error('Failed to load storefront:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const status = await api.getAuthStatus();
      setAuthenticated(status.authenticated);
      setSetupRequired(status.setupRequired);
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    if (route.isAdmin) {
      checkAuth();
    }
  }, [route.isAdmin, checkAuth]);

  if (route.isAdmin) {
    if (!authChecked) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-xs text-[#737373]">
          {t.adminLoading}
        </div>
      );
    }

    if (!authenticated) {
      return (
        <AdminAuthGate
          setupRequired={setupRequired}
          onAuthenticated={() => {
            setAuthenticated(true);
            setSetupRequired(false);
          }}
          onBackToStore={() => navigate('/')}
        />
      );
    }

    return (
      <AdminDashboard
        initialTab={route.tab}
        onTabChange={(tab) => navigate(`/admin/${tab}`)}
        onViewStorefront={() => navigate('/')}
        onSignedOut={() => {
          setAuthenticated(false);
          checkAuth();
        }}
        onDataMutated={loadStorefront}
      />
    );
  }

  return (
    <Storefront
      categories={categories}
      products={products}
      addOns={addOns}
      banner={banner}
      settings={settings}
      loading={loadingStore}
      onNavigateAdmin={() => navigate('/admin/products')}
    />
  );
}
