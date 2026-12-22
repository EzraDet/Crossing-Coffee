import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AddOn, Banner, Category, Product, SiteSettings } from '../types';
import { DEFAULT_BANNER_FIELDS, safeExternalUrl } from '../lib/api';
import { localizedName } from '../lib/translations';
import { useLanguage } from '../contexts/LanguageContext';
import { CategoryIcon } from './CategoryIcon';
import { ProductImage } from './ProductImage';
import { ProductModal } from './ProductModal';
import { StoreFooter, StoreHeader } from './StoreChrome';

interface StorefrontProps {
  categories: Category[];
  products: Product[];
  addOns: AddOn[];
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

  const heroSubHeadline =
    (isKhmer && banner?.sub_headline_kh?.trim()
      ? banner.sub_headline_kh
      : banner?.sub_headline?.trim()) ||
    (isKhmer ? t.heroDefaultSubHeadline : DEFAULT_BANNER_FIELDS.sub_headline);

  const heroDescription =
    (isKhmer && banner?.description_kh?.trim()
      ? banner.description_kh
      : banner?.description?.trim()) ||
    (isKhmer ? t.heroDefaultDescription : DEFAULT_BANNER_FIELDS.description);

  const primaryBtnLabel =
    (isKhmer && banner?.primary_btn_label_kh?.trim()
      ? banner.primary_btn_label_kh
      : banner?.primary_btn_label?.trim()) || t.heroDefaultPrimaryBtn;

  const secondaryBtnLabel =
    (isKhmer && banner?.secondary_btn_label_kh?.trim()
      ? banner.secondary_btn_label_kh
      : banner?.secondary_btn_label?.trim()) || t.heroDefaultSecondaryBtn;

  const primaryBtnHref =
    banner?.primary_btn_href?.trim() || DEFAULT_BANNER_FIELDS.primary_btn_href;
  const secondaryBtnHref =
    banner?.secondary_btn_href?.trim() || DEFAULT_BANNER_FIELDS.secondary_btn_href;

  return (
    <div id="home" className="min-h-screen flex flex-col bg-white text-[#1E1815]">
      <StoreHeader
        settings={settings}
        activeNav={activeNav}
        onNavigateHome={() => scrollToSection('home', 'HOME')}
        onNavigateMenu={() => scrollToSection('menu-section', 'MENU')}
        onNavigateContact={onNavigateContact}
      />

      {/* Hero Banner — capped at 600px desktop height */}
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
        <div className="relative z-10 flex flex-col items-center justify-center text-center h-full px-4 max-w-3xl mx-auto">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#E8DFD5]/95 tracking-wide">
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

          <p
            className={`mt-4 text-sm sm:text-base font-bold text-white/95 ${
              isKhmer ? 'font-khmer' : ''
            }`}
          >
            {heroSubHeadline}
          </p>

          <p className="mt-2 max-w-xl text-xs sm:text-sm leading-relaxed text-[#E8DFD5]/85">
            {heroDescription}
          </p>

          <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() =>
                handleBannerAction(primaryBtnHref, () =>
                  scrollToSection('menu-section', 'MENU')
                )
              }
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#D4A373] hover:bg-[#C69260] text-[#1E1815] text-xs font-extrabold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{primaryBtnLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleBannerAction(secondaryBtnHref, onNavigateContact)}
              className="inline-flex items-center justify-center px-6 py-3 border border-[#D4A373]/50 bg-[#1E1815]/35 hover:border-[#D4A373] hover:bg-[#1E1815]/60 text-white text-xs font-extrabold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              {secondaryBtnLabel}
            </button>
          </div>
        </div>
      </section>

      {/* Main Menu Catalog */}
      <main
        id="menu-section"
        className="flex-1 max-w-[1200px] w-full mx-auto px-5 md:px-8 py-10 md:py-14 scroll-mt-16"
      >
        <div id="menu" className="sr-only" aria-hidden="true" />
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
                  <CategoryIcon
                    icon={cat.icon}
                    iconUrl={cat.icon_url}
                    alt={catLabel}
                    active={isActive}
                    className="w-10 h-10 sm:w-11 sm:h-11"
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

      <StoreFooter settings={settings} onNavigateAdmin={onNavigateAdmin} />

      {/* Interactive Product Detail & Quick Order Modal */}
      <ProductModal
        product={selectedProduct}
        addOns={addOns}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onContactClick={onNavigateContact}
      />
    </div>
  );
};
