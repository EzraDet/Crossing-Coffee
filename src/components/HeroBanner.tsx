import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Banner, SiteSettings } from '../types';
import { DEFAULT_BANNER_FIELDS } from '../lib/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useParallax } from '../hooks/useParallax';
import { SeasonalEffectOverlay } from './common/SeasonalEffectOverlay';

interface HeroBannerProps {
  banner: Banner | null;
  settings: SiteSettings;
  onAction: (rawHref: string, defaultAction: () => void) => void;
  onScrollMenu: () => void;
  onNavigateContact: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  banner,
  settings,
  onAction,
  onScrollMenu,
  onNavigateContact,
}) => {
  const { t, isKhmer } = useLanguage();
  const heroParallax = useParallax(0.25, 68);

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
    <section className="relative h-[450px] sm:h-[520px] md:h-[600px] max-h-[600px] w-full overflow-hidden hero-espresso-gradient">
      {/* Parallax Background Image & Espresso Overlay (z-0) */}
      {banner?.image_url && (
        <div
          ref={heroParallax.ref}
          style={heroParallax.style}
          className="absolute -inset-y-14 inset-x-0 z-0 parallax-layer pointer-events-none"
        >
          <img
            src={banner.image_url}
            alt={banner.title}
            referrerPolicy="no-referrer"
            className="object-cover w-full h-full opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815]/90 via-[#1E1815]/55 to-[#191310]/70" />
        </div>
      )}

      {/* Pure-CSS Coffee Steam & Seasonal Effect Overlays (z-10) */}
      {settings.show_steam !== false && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          <span className="steam-wisp steam-wisp-1" />
          <span className="steam-wisp steam-wisp-2" />
          <span className="steam-wisp steam-wisp-3" />
          <span className="steam-wisp steam-wisp-4" />
        </div>
      )}
      <SeasonalEffectOverlay effect={settings.seasonal_effect ?? 'snow'} />

      {/* Centered Bilingual Content & CTAs (z-20) */}
      <div className="relative z-20 flex flex-col items-center justify-center text-center h-full px-4 max-w-3xl mx-auto">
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
            onClick={() => onAction(primaryBtnHref, onScrollMenu)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#D4A373] hover:bg-[#C69260] text-[#1E1815] text-xs font-extrabold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{primaryBtnLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onAction(secondaryBtnHref, onNavigateContact)}
            className="inline-flex items-center justify-center px-6 py-3 border border-[#D4A373]/50 bg-[#1E1815]/35 hover:border-[#D4A373] hover:bg-[#1E1815]/60 text-white text-xs font-extrabold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
          >
            {secondaryBtnLabel}
          </button>
        </div>
      </div>
    </section>
  );
};
