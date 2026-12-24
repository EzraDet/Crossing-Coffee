import React, { useEffect, useMemo, useState } from 'react';
import type {
  AddOn,
  Banner,
  Category,
  CupSize,
  Product,
  SiteSettings,
  SugarLevelOption,
} from '../types';
import { safeExternalUrl } from '../lib/api';
import { localizedName } from '../lib/translations';
import { useLanguage } from '../contexts/LanguageContext';
import { useScrollReveal } from '../hooks/useParallax';
import { CategoryIcon } from './CategoryIcon';
import { HeroBanner } from './HeroBanner';
import { ProductImage } from './ProductImage';
import { ProductModal } from './ProductModal';
import { StoreFooter, StoreHeader } from './StoreChrome';

interface StorefrontProps {
  categories: Category[];
  products: Product[];
  addOns: AddOn[];
  cupSizes: CupSize[];
  sugarLevels: SugarLevelOption[];
  banner: Banner | null;
  settings: SiteSettings;
  loading: boolean;
  onNavigateContact: () => void;
  onNavigateAdmin: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  categories,
  products,
  addOns,
  cupSizes,
  sugarLevels,
  banner,
  settings,
  loading,
  onNavigateContact,
  onNavigateAdmin,
}) => {
  const { lang, t, isKhmer } = useLanguage();
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');
  const [activeNav, setActiveNav] = useState<string>('HOME');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categoryReveal = useScrollReveal<HTMLElement>(0.08);
  const customizeReveal = useScrollReveal<HTMLElement>(0.08);

  const activeCupSizes = useMemo(
    () =>
      cupSizes
        .filter((s) => s.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [cupSizes]
  );

  const activeSugarLevels = useMemo(
    () =>
      sugarLevels
        .filter((l) => l.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [sugarLevels]
  );

  const activeAddOns = useMemo(
    () =>
      addOns
        .filter((a) => a.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [addOns]
  );

  const sortedCategories = useMemo(
    () =>
      categories
        .filter((c) => c.is_public !== false)
        .sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  useEffect(() => {
    if (sortedCategories.length === 0) return;
    if (!sortedCategories.some((c) => c.slug === activeCategorySlug)) {
      const hasAll = sortedCategories.some((c) => c.slug === 'all');
      setActiveCategorySlug(hasAll ? 'all' : sortedCategories[0].slug);
    }
  }, [sortedCategories, activeCategorySlug]);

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

    const activeCat = sortedCategories.find((c) => c.slug === activeCategorySlug);
    if (!activeCat) return [];

    const matched = products.filter((p) => p.category_id === activeCat.id);
    const label = localizedName(activeCat, lang);
    const title = isKhmer ? label : label.toUpperCase();
    return [{ title, items: matched }];
  }, [activeCategorySlug, sortedCategories, categoryById, products, lang, isKhmer, t]);

  const scrollToSection = (sectionId: string, label: string) => {
    setActiveNav(label);
    const cleanId = sectionId.replace(/^#/, '');
    const el =
      document.getElementById(cleanId) ||
      (cleanId === 'menu-section' ? document.getElementById('menu') : null);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBannerAction = (rawHref: string, defaultAction: () => void) => {
    const trimmed = (rawHref || '').trim();
    if (!trimmed) {
      defaultAction();
      return;
    }
    if (trimmed === '#menu' || trimmed === '#menu-section') {
      scrollToSection('menu-section', 'MENU');
      return;
    }
    if (trimmed === '/contact' || trimmed === '#contact') {
      onNavigateContact();
      return;
    }
    if (trimmed.startsWith('#')) {
      scrollToSection(trimmed, activeNav);
      return;
    }
    const safe = safeExternalUrl(trimmed);
    if (safe !== '#') {
      window.location.href = safe;
    } else {
      defaultAction();
    }
  };

  const showCustomizeSection =
    settings.show_customize_section !== false &&
    (activeCupSizes.length > 0 ||
      activeSugarLevels.length > 0 ||
      activeAddOns.length > 0);

  return (
    <div id="home" className="min-h-screen flex flex-col bg-white text-[#1E1815]">
      <StoreHeader
        settings={settings}
        activeNav={activeNav}
        onNavigateHome={() => scrollToSection('home', 'HOME')}
        onNavigateMenu={() => scrollToSection('menu-section', 'MENU')}
        onNavigateContact={onNavigateContact}
      />

      <HeroBanner
        banner={banner}
        settings={settings}
        onAction={handleBannerAction}
        onScrollMenu={() => scrollToSection('menu-section', 'MENU')}
        onNavigateContact={onNavigateContact}
      />

      {/* Main Menu Catalog */}
      <main
        id="menu-section"
        className="flex-1 max-w-[1200px] w-full mx-auto px-3.5 sm:px-5 md:px-8 py-10 md:py-14 scroll-mt-16"
      >
        <div id="menu" className="sr-only" aria-hidden="true" />
        {/* Category Filter Section */}
        <section
          ref={categoryReveal.ref}
          className={`text-center reveal-section ${
            categoryReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E1815] tracking-tight">
            {t.amazingDelicious}
          </h2>

          <div className="mt-6 flex items-center justify-center gap-2.5 sm:gap-5 flex-wrap">
            {sortedCategories.map((cat) => {
              const isActive = activeCategorySlug === cat.slug;
              const catLabel =
                cat.slug === 'all' ? t.categoryAll : localizedName(cat, lang);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategorySlug(cat.slug)}
                  className={`flex flex-col items-center justify-center min-w-[74px] px-2 h-[82px] sm:min-w-[88px] sm:h-[94px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] cursor-pointer ${
                    isActive
                      ? 'bg-[#D4A373] text-[#1E1815]'
                      : 'bg-transparent text-[#2C221E] hover:bg-[#F7EFE6]'
                  }`}
                >
                  <CategoryIcon
                    icon={cat.icon}
                    iconUrl={cat.icon_url}
                    alt={catLabel}
                    active={isActive}
                    className="w-9 h-9 sm:w-11 sm:h-11"
                  />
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
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E8DFD5] overflow-hidden animate-pulse"
              >
                <div className="h-32 sm:h-44 bg-[#F4ECE3]" />
                <div className="p-2.5 sm:p-4 space-y-2">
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
              className="mt-4 px-5 py-2 rounded-md bg-[#D4A373] text-[#1E1815] text-xs font-bold hover:bg-[#C3905E] transition-colors cursor-pointer"
            >
              {t.showAllItems}
            </button>
          </div>
        ) : (
          <div className="mt-10 sm:mt-12 space-y-10 sm:space-y-12">
            {filteredSections.map((section) => {
              if (section.items.length === 0) return null;
              return (
                <section key={section.title}>
                  <h3 className="pb-2.5 border-b border-[#E8DFD5] text-xs font-bold tracking-wider text-[#2C221E] uppercase">
                    {section.title}
                  </h3>

                  <div className="mt-4 sm:mt-5 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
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
                          className="group text-left rounded-xl border border-[#E8DFD5] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4A373] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] flex flex-col cursor-pointer"
                        >
                          <div className="h-32 sm:h-44 w-full overflow-hidden bg-[#F5EFE8]">
                            <ProductImage
                              src={product.image_url}
                              alt={displayTitle}
                              fallbackType={isFoodCard ? 'food' : 'drink'}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>
                          <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between">
                            <div>
                              <h4
                                className={`text-sm sm:text-base font-bold text-[#1E1815] leading-snug line-clamp-1 ${
                                  hasKhmerChars || isKhmer
                                    ? 'font-khmer'
                                    : 'uppercase tracking-wide'
                                }`}
                              >
                                {displayTitle}
                              </h4>
                              <p className="mt-1 text-[11px] sm:text-xs text-[#7D6E64] line-clamp-2">
                                {isKhmer
                                  ? t.defaultProductDesc
                                  : product.description || t.defaultProductDesc}
                              </p>
                            </div>
                            <div className="mt-2.5 sm:mt-3.5 flex items-baseline gap-1.5 sm:gap-2 tabular-nums">
                              <span className="text-sm sm:text-lg font-bold text-[#D4A373]">
                                ${displayPrice.toFixed(2)}
                              </span>
                              {hasPromo && (
                                <span className="text-[11px] sm:text-xs text-[#9A8B81] line-through">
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

      {/* Customize: Sizes, Sweetness & Add-Ons Section (Directly Above Footer) */}
      {showCustomizeSection && (
        <section
          ref={customizeReveal.ref}
          id="customize-section"
          className={`w-full bg-[#FAF6F1] border-t border-[#ECE2D6] py-12 md:py-16 reveal-section ${
            customizeReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-5 md:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p
                className={`text-lg sm:text-xl text-[#A87E55] ${
                  isKhmer ? 'font-khmer font-semibold' : 'font-editorial italic'
                }`}
              >
                {t.customizeSubtitle}
              </p>
              <h2
                className={`mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E1815] tracking-tight ${
                  isKhmer ? 'font-khmer' : ''
                }`}
              >
                {t.customizeHeading}
              </h2>
            </div>

            <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Cup Sizes (Gold accent border) */}
              <div className="rounded-xl border border-[#D4A373]/40 bg-white p-6 flex flex-col">
                <h3
                  className={`text-sm font-extrabold tracking-wider text-[#1E1815] pb-3 border-b border-[#D4A373]/30 ${
                    isKhmer ? 'font-khmer' : 'uppercase'
                  }`}
                >
                  {t.customizeCupSizesTitle}
                </h3>
                <ul className="divide-y divide-[#EFE7DE] flex-1">
                  {activeCupSizes.map((size) => {
                    const extra = Number(size.extra_price || 0);
                    return (
                      <li
                        key={size.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <span
                          className={`font-medium text-[#2C221E] ${
                            isKhmer ? 'font-khmer' : ''
                          }`}
                        >
                          {localizedName(size, lang)}
                        </span>
                        <span className="flex items-center gap-2 shrink-0 tabular-nums">
                          {size.short_code && (
                            <span className="text-xs font-bold text-[#1E1815] bg-[#F5EFE8] px-2 py-0.5 rounded">
                              {size.short_code}
                            </span>
                          )}
                          {extra > 0 && (
                            <span className="text-xs font-bold text-[#A87E55]">
                              +${extra.toFixed(2)}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Card 2: Sugar Levels */}
              <div className="rounded-xl border border-[#E8DFD5] bg-white p-6 flex flex-col">
                <h3
                  className={`text-sm font-extrabold tracking-wider text-[#1E1815] pb-3 border-b border-[#EFE7DE] ${
                    isKhmer ? 'font-khmer' : 'uppercase'
                  }`}
                >
                  {t.customizeSugarLevelsTitle}
                </h3>
                <ul className="divide-y divide-[#EFE7DE] flex-1">
                  {activeSugarLevels.map((lvl) => {
                    const label =
                      isKhmer && lvl.label_kh ? lvl.label_kh : lvl.label_en;
                    return (
                      <li
                        key={lvl.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <span
                          className={`font-medium text-[#2C221E] ${
                            isKhmer ? 'font-khmer' : ''
                          }`}
                        >
                          {label}
                        </span>
                        <span className="text-xs font-bold text-[#1E1815] tabular-nums shrink-0">
                          {lvl.percentage}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Card 3: Toppings & Add-Ons */}
              <div className="rounded-xl border border-[#E8DFD5] bg-white p-6 flex flex-col">
                <h3
                  className={`text-sm font-extrabold tracking-wider text-[#1E1815] pb-3 border-b border-[#EFE7DE] ${
                    isKhmer ? 'font-khmer' : 'uppercase'
                  }`}
                >
                  {t.customizeToppingsTitle}
                </h3>
                <ul className="divide-y divide-[#EFE7DE] flex-1">
                  {activeAddOns.map((addon) => {
                    const extra = Number(addon.extra_price || 0);
                    return (
                      <li
                        key={addon.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <span
                          className={`font-medium text-[#2C221E] ${
                            isKhmer ? 'font-khmer' : ''
                          }`}
                        >
                          {localizedName(addon, lang)}
                        </span>
                        <span
                          className={`text-xs font-bold tabular-nums shrink-0 ${
                            extra > 0 ? 'text-[#A87E55]' : 'text-[#7D6E64]'
                          }`}
                        >
                          {extra > 0
                            ? `+$${extra.toFixed(2)}`
                            : t.customizeFreeLabel}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <StoreFooter settings={settings} onNavigateAdmin={onNavigateAdmin} />

      {/* Interactive Product Detail & Quick Order Modal */}
      <ProductModal
        product={selectedProduct}
        addOns={addOns}
        cupSizes={cupSizes}
        sugarLevels={sugarLevels}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onContactClick={onNavigateContact}
      />
    </div>
  );
};
