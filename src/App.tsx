import React, { useCallback, useEffect, useState } from 'react';
import type {
  AddOn,
  Banner,
  Category,
  CupSize,
  Product,
  SiteSettings,
  SugarLevelOption,
} from './types';
import { api, DEFAULT_SETTINGS, setAdminToken } from './lib/api';
import { supabase } from './lib/supabase';
import { useLanguage } from './contexts/LanguageContext';
import { Storefront } from './components/Storefront';
import { ContactPage } from './components/ContactPage';
import { AdminAuthGate } from './components/AdminAuthGate';
import {
  AdminDashboard,
  type AdminTab,
} from './components/admin/AdminDashboard';

type AppRoute = {
  view: 'store' | 'contact' | 'admin';
  tab: AdminTab;
};

function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/contact') {
    return { view: 'contact', tab: 'products' };
  }
  if (!normalized.startsWith('/admin')) {
    return { view: 'store', tab: 'products' };
  }
  const sub = normalized.replace(/^\/admin\/?/, '').split('/')[0];
  const validTabs: AdminTab[] = [
    'overview',
    'products',
    'categories',
    'add-ons',
    'orders',
    'reports',
    'banners',
    'get-in-touch',
    'messages',
    'settings',
    'migration',
  ];
  if (!sub) return { view: 'admin', tab: 'products' };
  if (validTabs.includes(sub as AdminTab)) {
    return { view: 'admin', tab: sub as AdminTab };
  }
  return { view: 'admin', tab: 'products' };
}

export default function App() {
  const { t } = useLanguage();
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname)
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [cupSizes, setCupSizes] = useState<CupSize[]>([]);
  const [sugarLevels, setSugarLevels] = useState<SugarLevelOption[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loadingStore, setLoadingStore] = useState(true);

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const navigate = useCallback((path: string, scrollToMenu = false) => {
    window.history.pushState({}, '', path);
    setRoute(parseRoute(path));
    if (scrollToMenu) {
      window.setTimeout(() => {
        const el =
          document.getElementById('menu-section') ||
          document.getElementById('menu');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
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
      setCupSizes(Array.isArray(data.cupSizes) ? data.cupSizes : []);
      setSugarLevels(Array.isArray(data.sugarLevels) ? data.sugarLevels : []);
      setBanner(data.banner);
      setSettings(data.settings);
    } catch (err) {
      console.error('Failed to load storefront:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    if (!supabase) {
      setAdminToken(null);
      setAuthenticated(false);
      setAdminEmail(null);
      setAuthChecked(true);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const session = data.session;
        setAdminToken(session?.access_token ?? null);
        setAuthenticated(Boolean(session));
        setAdminEmail(session?.user?.email ?? null);
      })
      .catch(() => {
        if (!mounted) return;
        setAdminToken(null);
        setAuthenticated(false);
        setAdminEmail(null);
      })
      .finally(() => {
        if (mounted) setAuthChecked(true);
      });

    const { data: subscriptionData } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAdminToken(session?.access_token ?? null);
        setAuthenticated(Boolean(session));
        setAdminEmail(session?.user?.email ?? null);
        setAuthChecked(true);
      }
    );

    return () => {
      mounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, []);

  if (route.view === 'admin') {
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
          onAuthenticated={(email) => {
            setAuthenticated(true);
            setAdminEmail(email);
          }}
          onBackToStore={() => navigate('/')}
        />
      );
    }

    return (
      <AdminDashboard
        initialTab={route.tab}
        adminEmail={adminEmail}
        onTabChange={(tab) => navigate(`/admin/${tab}`)}
        onViewStorefront={() => navigate('/')}
        onSignedOut={() => {
          setAdminToken(null);
          setAuthenticated(false);
          setAdminEmail(null);
          navigate('/');
        }}
        onDataMutated={loadStorefront}
      />
    );
  }

  if (route.view === 'contact') {
    return (
      <ContactPage
        settings={settings}
        onNavigateHome={() => navigate('/')}
        onNavigateMenu={() => navigate('/', true)}
        onNavigateAdmin={() => navigate('/admin/products')}
      />
    );
  }

  return (
    <Storefront
      categories={categories}
      products={products}
      addOns={addOns}
      cupSizes={cupSizes}
      sugarLevels={sugarLevels}
      banner={banner}
      settings={settings}
      loading={loadingStore}
      onNavigateContact={() => navigate('/contact')}
      onNavigateAdmin={() => navigate('/admin/products')}
    />
  );
}
