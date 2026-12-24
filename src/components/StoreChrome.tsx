import React, { useState } from 'react';
import { Coffee, Menu, X } from 'lucide-react';
import type { SiteSettings } from '../types';
import { safeExternalUrl } from '../lib/api';
import { translateNavLabel } from '../lib/translations';
import { useLanguage } from '../contexts/LanguageContext';
import { useScrollReveal } from '../hooks/useParallax';
import { LanguageSwitcher } from './LanguageSwitcher';

interface StoreHeaderProps {
  settings: SiteSettings;
  activeNav: 'HOME' | 'MENU' | 'CONTACT' | string;
  onNavigateHome: () => void;
  onNavigateMenu: () => void;
  onNavigateContact: () => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  settings,
  activeNav,
  onNavigateHome,
  onNavigateMenu,
  onNavigateContact,
}) => {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks =
    settings.nav_links && settings.nav_links.length > 0
      ? settings.nav_links
      : [
          { label: 'HOME', href: '#home' },
          { label: 'MENU', href: '#menu' },
          { label: 'CONTACT', href: '/contact' },
        ];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    label: string,
    href: string
  ) => {
    const upper = label.trim().toUpperCase();
    const trimmedHref = href.trim().toLowerCase();

    if (upper === 'HOME' || trimmedHref === '#home' || trimmedHref === '/') {
      e.preventDefault();
      setMobileOpen(false);
      onNavigateHome();
      return;
    }

    if (
      upper === 'MENU' ||
      trimmedHref === '#menu' ||
      trimmedHref === '#menu-section'
    ) {
      e.preventDefault();
      setMobileOpen(false);
      onNavigateMenu();
      return;
    }

    if (
      upper === 'CONTACT' ||
      trimmedHref === '/contact' ||
      trimmedHref === '#contact'
    ) {
      e.preventDefault();
      setMobileOpen(false);
      onNavigateContact();
      return;
    }

    if (trimmedHref.startsWith('#')) {
      e.preventDefault();
      setMobileOpen(false);
      const target = document.getElementById(href.trim().replace(/^#/, ''));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-gradient-to-r from-[#191310] via-[#1E1815] to-[#261D18] border-b border-white/5">
      <div className="max-w-[1200px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-6">
        {/* Brand Zone */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome();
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
        <div className="flex items-center gap-3 md:gap-6 shrink-0">
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive =
                activeNav.trim().toUpperCase() === link.label.trim().toUpperCase();
              const isAnchor = link.href.startsWith('#');
              return (
                <a
                  key={`${link.label}-${link.href}`}
                  href={isAnchor ? link.href : safeExternalUrl(link.href)}
                  onClick={(e) => handleLinkClick(e, link.label, link.href)}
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

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 rounded text-white/85 hover:text-[#D4A373] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <div className="md:hidden bg-[#1E1815] border-b border-white/10 px-5 py-3 space-y-1 shadow-lg">
          {navLinks.map((link) => {
            const isActive =
              activeNav.trim().toUpperCase() === link.label.trim().toUpperCase();
            const isAnchor = link.href.startsWith('#');
            return (
              <a
                key={`mobile-${link.label}-${link.href}`}
                href={isAnchor ? link.href : safeExternalUrl(link.href)}
                onClick={(e) => handleLinkClick(e, link.label, link.href)}
                className={`block py-2 text-xs font-semibold tracking-wider transition-colors ${
                  isActive
                    ? 'text-[#D4A373]'
                    : 'text-white/85 hover:text-[#D4A373]'
                }`}
              >
                {translateNavLabel(link.label, t)}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
};

interface StoreFooterProps {
  settings: SiteSettings;
  onNavigateAdmin: () => void;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  settings,
  onNavigateAdmin,
}) => {
  const { t, isKhmer } = useLanguage();
  const footerReveal = useScrollReveal<HTMLDivElement>(0.08);

  return (
    <footer id="contact" className="bg-[#382D26] text-[#F2EAE2] mt-12 overflow-hidden">
      <div
        ref={footerReveal.ref}
        className={`max-w-[1200px] mx-auto px-5 md:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 reveal-section ${
          footerReveal.isVisible ? 'is-visible' : ''
        }`}
      >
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
  );
};
