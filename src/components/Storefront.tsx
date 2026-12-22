import React, { useMemo, useState } from 'react';
import { Coffee } from 'lucide-react';
import type { AddOn, Banner, Category, Product, SiteSettings } from '../types';
import { safeExternalUrl } from '../lib/api';
import { localizedName, translateNavLabel } from '../lib/translations';
import { useLanguage } from '../contexts/LanguageContext';
import { CategoryIcon } from './CategoryIcon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductImage } from './ProductImage';
import { ProductModal } from './ProductModal';

interface StorefrontProps {
  categories: Category[];
  products: Product[];
  addOns: AddOn[];
  banner: Banner | null;
  settings: SiteSettings;
  loading: boolean;
  onNavigateAdmin: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  categories,
  products,
  addOns,
  banner,
  settings,
  loading,
  onNavigateAdmin,
}) => {
  const { lang, t, isKhmer } = useLanguage();
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');
  const [activeNav, setActiveNav] = useState<string>('HOME');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const filteredSections = useMemo(() => {
    const isFood = (p: Product) => {
      const cat = categoryById.get(p.category_id);
      return p.options_type === 'add_ons' || cat?.slug === 'food';
    };

    if (activeCategorySlug === 'all') {
      const drinks = products.filter((p) => !isFood(p));
      const food = products.filter((p) => isFood(p));
      const sections: { title: string; items: Product[] }[] = [];
      if (drinks.length > 0) sections.push({ title: t.sectionCoffeeDrink, items: drinks });
      if (food.length > 0) sections.push({ title: t.sectionFood, items: food });
      return sections;
    }

    const activeCat = categories.find((c) => c.slug === activeCategorySlug);
    if (!activeCat) return [];

    const matched = products.filter((p) => p.category_id === activeCat.id);
    const label = localizedName(activeCat, lang);
    const title = isKhmer ? label : label.toUpperCase();
    return [{ title, items: matched }];
  }, [activeCategorySlug, categories, categoryById, products, lang, isKhmer, t]);

  const scrollToSection = (sectionId: string, label: string) => {
    setActiveNav(label);
    const el = document.getElementById(sectionId.replace(/^#/, ''));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navLinks =
    settings.nav_links && settings.nav_links.length > 0
      ? settings.nav_links
      : [
          { label: 'HOME', href: '#home' },
          { label: 'MENU', href: '#menu' },
          { label: 'CONTACT', href: '#contact' },
        ];

  return (
    <div id="home" className="min-h-screen flex flex-col bg-white text-[#1E1815]">
      {/* Dark Espresso Top Navbar */}
      <header className="sticky top-0 z-40 h-16 bg-gradient-to-r from-[#191310] via-[#1E1815] to-[#261D18] border-b border-white/5">
        <div className="max-w-[1200px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-8">
          {/* Brand Zone */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home', 'HOME');
            }}
            className="flex items-center gap-3 whitespace-nowrap shrink-0"
          >
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.shop_name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover bg-[#E8DFD5]"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#DDD7D2] flex items-center justify-center text-[#1E1815]">
                <Coffee className="w-5 h-5" strokeWidth={2} />
              </div>
            )}
            <span className="text-sm font-bold tracking-wider text-white uppercase">
              {settings.shop_name || 'CROSSING COFFEE'}
            </span>
          </a>

          {/* Navigation Links + Language Switcher */}
          <div className="flex items-center gap-4 md:gap-6 shrink-0">
            <nav className="hidden md:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = activeNav.toUpperCase() === link.label.toUpperCase();
                const isAnchor = link.href.startsWith('#');
                return (
                  <a
                    key={link.label}
                    href={isAnchor ? link.href : safeExternalUrl(link.href)}
                    onClick={(e) => {
                      if (isAnchor) {
                        e.preventDefault();
                        scrollToSection(link.href, link.label);
                      }
                    }}
                    className={`relative py-1 text-xs font-semibold tracking-wider whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#D4A373]'
                        : 'text-white/85 hover:text-[#D4A373]'
                    }`}
                  >
                    {translateNavLabel(link.label, t)}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#D4A373]" />
                    )}
                  </a>
                );
              })}
            </nav>

            <LanguageSwitcher variant="dark" />
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative h-[450px] sm:h-[520px] md:h-[600px] max-h-[600px] w-full overflow-hidden hero-espresso-gradient">
        {banner?.image_url && (
          <>
            <img
              src={banner.image_url}
              alt={banner.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 object-cover w-full h-full opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815]/90 via-[#1E1815]/55 to-[#191310]/70" />
          </>
        )}
        <div className="relative z-10 flex flex-col items-center justify-center text-center h-full px-4">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#E8DFD5]/90 tracking-wide">
            {isKhmer && banner?.subtitle_kh
              ? banner.subtitle_kh
              : banner?.subtitle || t.defaultHeroSubtitle}
          </p>
          <h1
            className={`mt-1.5 text-3xl sm:text-5xl font-extrabold tracking-wide text-white [text-wrap:balance] ${
              isKhmer ? 'font-khmer' : 'uppercase'
            }`}
          >
            {isKhmer && banner?.title_kh
              ? banner.title_kh
              : banner?.title || settings.shop_name || 'CROSSING COFFEE'}
          </h1>
        </div>
      </section>

      {/* Main Menu Catalog */}
      <main id="menu" className="flex-1 max-w-[1200px] w-full mx-auto px-5 md:px-8 py-10 md:py-14">
        {/* Category Filter Section */}
        <section className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E1815] tracking-tight">
            {t.amazingDelicious}
          </h2>

          <div className="mt-6 flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
            {sortedCategories.map((cat) => {
              const isActive = activeCategorySlug === cat.slug;
              const catLabel =
                cat.slug === 'all' ? t.categoryAll : localizedName(cat, lang);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategorySlug(cat.slug)}
                  className={`flex flex-col items-center justify-center min-w-[78px] px-2 h-[86px] sm:min-w-[88px] sm:h-[94px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] ${
                    isActive
                      ? 'bg-[#D4A373] text-[#1E1815]'
                      : 'bg-transparent text-[#2C221E] hover:bg-[#F7EFE6]'
                  }`}
                >
                  <CategoryIcon icon={cat.icon} active={isActive} className="w-10 h-10 sm:w-11 sm:h-11" />
                  <span
                    className={`mt-2 text-[11px] font-bold tracking-wider whitespace-nowrap ${
                      isKhmer ? 'font-khmer' : 'uppercase'
                    }`}
                  >
                    {catLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Sections */}
        {loading ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E8DFD5] overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#F4ECE3]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 w-2/3 bg-[#EFE5DA] rounded" />
                  <div className="h-3 w-full bg-[#F5EEE6] rounded" />
                  <div className="h-5 w-16 bg-[#EFE5DA] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredSections.every((s) => s.items.length === 0) ? (
          <div className="mt-14 py-16 text-center rounded-xl border border-dashed border-[#E4D7C8] bg-[#FFFCFA]">
            <p className="text-sm font-semibold text-[#2C221E]">
              {t.noItemsInCategory}
            </p>
            <button
              type="button"
              onClick={() => setActiveCategorySlug('all')}
              className="mt-4 px-5 py-2 rounded-md bg-[#D4A373] text-[#1E1815] text-xs font-bold hover:bg-[#C3905E] transition-colors"
            >
              {t.showAllItems}
            </button>
          </div>
        ) : (
          <div className="mt-12 space-y-12">
            {filteredSections.map((section) => {
              if (section.items.length === 0) return null;
              return (
                <section key={section.title}>
                  <h3 className="pb-2.5 border-b border-[#E8DFD5] text-xs font-bold tracking-wider text-[#2C221E] uppercase">
                    {section.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {section.items.map((product) => {
                      const hasPromo =
                        product.promotion_price !== null &&
                        product.promotion_price < product.price;
                      const displayPrice = hasPromo
                        ? (product.promotion_price as number)
                        : product.price;
                      const isFoodCard = product.options_type === 'add_ons';

                      const displayTitle = localizedName(product, lang);
                      const hasKhmerChars = /[\u1780-\u17FF]/.test(displayTitle);

                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="group text-left rounded-xl border border-[#E8DFD5] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4A373] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] flex flex-col"
                        >
                          <div className="aspect-square w-full overflow-hidden bg-[#F5EFE8]">
                            <ProductImage
                              src={product.image_url}
                              alt={displayTitle}
                              fallbackType={isFoodCard ? 'food' : 'drink'}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>
                          <div className="p-4 flex flex-col flex-1 justify-between">
                            <div>
                              <h4
                                className={`text-sm font-bold text-[#1E1815] leading-snug line-clamp-1 ${
                                  hasKhmerChars || isKhmer ? 'font-khmer' : 'uppercase tracking-wide'
                                }`}
                              >
                                {displayTitle}
                              </h4>
                              <p className="mt-1 text-[11px] text-[#7D6E64] line-clamp-2">
                                {isKhmer
                                  ? t.defaultProductDesc
                                  : product.description || t.defaultProductDesc}
                              </p>
                            </div>
                            <div className="mt-3.5 flex items-baseline gap-2 tabular-nums">
                              <span className="text-base font-bold text-[#D4A373]">
                                ${displayPrice.toFixed(2)}
                              </span>
                              {hasPromo && (
                                <span className="text-xs text-[#9A8B81] line-through">
                                  ${product.price.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Dark Espresso Footer */}
      <footer id="contact" className="bg-[#382D26] text-[#F2EAE2] mt-12">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-3">
              {t.footerOverview}
            </h4>
            <p className="text-xs leading-relaxed text-[#D8CEC4] max-w-sm whitespace-pre-line">
              {isKhmer && settings.overview_text_kh
                ? settings.overview_text_kh
                : settings.overview_text}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-3">
              {t.footerContactInfo}
            </h4>
            <div className="text-xs leading-relaxed text-[#D8CEC4] space-y-1.5">
              {settings.contact_email && (
                <p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="hover:text-[#D4A373] transition-colors"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}
              {settings.opening_hours && (
                <p className="whitespace-pre-line">{settings.opening_hours}</p>
              )}
              {settings.contact_phones && (
                <p className="tabular-nums">{settings.contact_phones}</p>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-3">
              {t.footerLocation}
            </h4>
            <p className="text-xs leading-relaxed text-[#D8CEC4] whitespace-pre-line">
              {isKhmer && settings.location_text_kh
                ? settings.location_text_kh
                : settings.location_text}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-4 flex items-center justify-between gap-4 text-[11px] text-[#BCAE9E]">
            <span>
              {settings.copyright_text || '© 2026 CROSSING COFFEE. All rights reserved.'}
            </span>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="bg-transparent border-none p-0 text-xs text-white/50 hover:text-white/90 transition-colors cursor-pointer"
            >
              {t.navAdmin}
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Product Detail & Quick Order Modal */}
      <ProductModal
        product={selectedProduct}
        addOns={addOns}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onContactClick={() => scrollToSection('contact', 'CONTACT')}
      />
    </div>
  );
};
