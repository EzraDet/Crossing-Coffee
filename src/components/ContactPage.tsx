import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Send,
} from 'lucide-react';
import type { SiteSettings } from '../types';
import { api, safeEmbedMapUrl, safeExternalUrl } from '../lib/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useParallax, useScrollReveal } from '../hooks/useParallax';
import { StoreFooter, StoreHeader } from './StoreChrome';

interface ContactPageProps {
  settings: SiteSettings;
  onNavigateHome: () => void;
  onNavigateMenu: () => void;
  onNavigateAdmin: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  settings,
  onNavigateHome,
  onNavigateMenu,
  onNavigateAdmin,
}) => {
  const { t, isKhmer } = useLanguage();
  const heroParallax = useParallax(0.28, 64);
  const infoReveal = useScrollReveal<HTMLElement>(0.1);
  const mapReveal = useScrollReveal<HTMLElement>(0.1);
  const formReveal = useScrollReveal<HTMLElement>(0.1);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const shopName = settings.shop_name || 'CROSSING COFFEE';
  const contactIntro =
    (isKhmer ? settings.contact_intro_kh : settings.contact_intro) ||
    settings.contact_intro ||
    '';
  const contactAddress =
    (isKhmer ? settings.contact_address_kh : settings.contact_address) ||
    settings.contact_address ||
    '#211, Toulkork, Sensok, PhnomPenh';
  const paymentTitle =
    (isKhmer ? settings.payment_title_kh : settings.payment_title) ||
    settings.payment_title ||
    'IN-STORE PAYMENT OPTION';
  const paymentDesc =
    (isKhmer ? settings.payment_description_kh : settings.payment_description) ||
    settings.payment_description ||
    'Cash and instant Bakong KHQR accepted at the counter.';
  const hoursMonFri = settings.hours_mon_fri || '6:30 AM - 7:30 PM';
  const hoursSatSun = settings.hours_sat_sun || '6:30 AM - 8:00 PM';
  const formSubtitle =
    (isKhmer
      ? settings.contact_form_subtitle_kh
      : settings.contact_form_subtitle) ||
    settings.contact_form_subtitle ||
    'Questions about our drinks, group orders, or private coffee catering? Write us a note.';

  const mapsDirectUrl = safeExternalUrl(
    settings.google_maps_url ||
      'https://www.google.com/maps/search/?api=1&query=Toul+Kork+Phnom+Penh+Cambodia'
  );
  const embedMapUrl = safeEmbedMapUrl(settings.google_maps_embed_url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);

    if (!name.trim()) {
      setErrorMsg(t.errorNameRequired);
      return;
    }
    if (phone.trim().length < 4) {
      setErrorMsg(t.errorPhoneInvalid);
      return;
    }
    if (!message.trim()) {
      setErrorMsg(t.formMessagePlaceholder);
      return;
    }

    setSubmitting(true);
    try {
      await api.submitContactMessage({
        full_name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.messageSentError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E1815]">
      <StoreHeader
        settings={settings}
        activeNav="CONTACT"
        onNavigateHome={onNavigateHome}
        onNavigateMenu={onNavigateMenu}
        onNavigateContact={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Top Dark Espresso Hero Header with Parallax Background */}
      <section
        ref={heroParallax.ref}
        className="relative h-[220px] sm:h-[260px] md:h-[280px] w-full overflow-hidden flex flex-col items-center justify-center text-center px-4"
      >
        <div
          aria-hidden="true"
          style={heroParallax.style}
          className="parallax-layer absolute -inset-y-12 inset-x-0 hero-espresso-gradient"
        />
        <div className="relative z-10 flex flex-col items-center justify-center">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#E8DFD5]/90 tracking-wide">
            {t.contactHeroScript}
          </p>
          <h1
            className={`mt-1 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-wide text-white ${
              isKhmer ? 'font-khmer' : 'uppercase'
            }`}
          >
            {t.contactHeroTitle}
          </h1>
        </div>
      </section>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-5 md:px-8 py-12 md:py-16 space-y-16">
        {/* Section A: Two-Column Contact Info & Open Hours */}
        <section
          ref={infoReveal.ref}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start reveal-section ${
            infoReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          {/* Left Column: CONTACT */}
          <div className="space-y-6">
            <div>
              <h2
                className={`text-2xl sm:text-3xl font-extrabold text-[#1E1815] tracking-tight ${
                  isKhmer ? 'font-khmer' : 'uppercase'
                }`}
              >
                {t.contactSectionTitle}
              </h2>
              {contactIntro && (
                <p className="mt-3 text-sm leading-relaxed text-[#5C4E45] max-w-lg">
                  {contactIntro}
                </p>
              )}
            </div>

            <div className="space-y-5 pt-1">
              {/* Address Row */}
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 shrink-0 rounded-sm bg-[#E7E5E2] flex items-center justify-center text-[#2C221E]">
                  <MapPin className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#1E1815]">{shopName}</h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C4E45] whitespace-pre-line">
                    {contactAddress}
                  </p>
                </div>
              </div>

              {/* In-Store Payment Option Row */}
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 shrink-0 rounded-sm bg-[#E7E5E2] flex items-center justify-center text-[#2C221E]">
                  <CreditCard className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`text-xs sm:text-sm font-bold text-[#1E1815] ${
                      isKhmer ? 'font-khmer' : 'uppercase tracking-wide'
                    }`}
                  >
                    {paymentTitle}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C4E45]">
                    {paymentDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: OPEN HOURS Bordered Card */}
          <div className="border border-[#E8DFD5] bg-white p-6 sm:p-8 shadow-xs">
            <h2
              className={`text-2xl sm:text-3xl font-extrabold text-[#1E1815] tracking-tight ${
                isKhmer ? 'font-khmer' : 'uppercase'
              }`}
            >
              {t.openHoursTitle}
            </h2>
            <p className="mt-1.5 text-xs font-bold text-[#2C221E]">{shopName}</p>

            <div className="mt-6 divide-y divide-[#EAE2D8]">
              <div className="py-3.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="font-bold text-[#1E1815] tracking-wide">
                  {t.monFriLabel}
                </span>
                <span className="font-semibold text-[#2C221E] tabular-nums">
                  {hoursMonFri}
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="font-bold text-[#1E1815] tracking-wide">
                  {t.satSunLabel}
                </span>
                <span className="font-semibold text-[#2C221E] tabular-nums">
                  {hoursSatSun}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateMenu}
              className="mt-7 w-full h-11 bg-[#0B0A09] hover:bg-[#261D18] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {t.viewMenuBtn}
            </button>
          </div>
        </section>

        {/* Section B: Google Maps Location */}
        <section
          ref={mapReveal.ref}
          className={`space-y-5 reveal-section ${
            mapReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E1815] tracking-tight">
                {shopName}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#5C4E45]">
                {contactAddress}
              </p>
            </div>
            <a
              href={mapsDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#1E1815] text-[#1E1815] hover:bg-[#1E1815] hover:text-white text-[11px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.openInGoogleMaps}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-[340px] sm:h-[400px] md:h-[440px] border border-[#E8DFD5] bg-[#F5F1EC] overflow-hidden">
            {embedMapUrl ? (
              <iframe
                title={`${shopName} Google Map`}
                src={embedMapUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 text-[#6B5D53]">
                <MapPin className="w-8 h-8 mb-2 text-[#D4A373]" />
                <p className="text-sm font-medium">{t.mapNotConfigured}</p>
              </div>
            )}
          </div>
        </section>

        {/* Section C: Get IN TOUCH Inquiry Form */}
        <section
          ref={formReveal.ref}
          className={`pt-4 pb-6 reveal-section ${
            formReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="text-center max-w-xl mx-auto">
            <p className="font-editorial italic text-xl sm:text-2xl text-[#6B5D53]">
              {t.getInTouchScript}
            </p>
            <h2
              className={`mt-0.5 text-3xl sm:text-4xl font-extrabold text-[#1E1815] tracking-tight ${
                isKhmer ? 'font-khmer' : 'uppercase'
              }`}
            >
              {t.getInTouchTitle}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#5C4E45] leading-relaxed">
              {formSubtitle}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 max-w-[700px] mx-auto border border-[#E8DFD5] bg-white p-6 sm:p-10 space-y-6"
          >
            {submitted && (
              <div className="flex items-start gap-2.5 p-3.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Thank you! Your message has been sent. / សូមអរគុណ! សាររបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded border border-red-200 bg-red-50 text-[#DC2626] text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-bold tracking-wider uppercase text-[#2C221E] mb-2"
                >
                  {t.formNameLabel} <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.formNamePlaceholder}
                  className="w-full h-11 px-3.5 border border-[#DCD4CA] bg-white text-sm text-[#1E1815] placeholder:text-[#A3968A] focus:outline-none focus:border-[#D4A373]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-[11px] font-bold tracking-wider uppercase text-[#2C221E] mb-2"
                >
                  {t.formPhoneLabel} <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.formPhonePlaceholder}
                  className="w-full h-11 px-3.5 border border-[#DCD4CA] bg-white text-sm text-[#1E1815] placeholder:text-[#A3968A] focus:outline-none focus:border-[#D4A373]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] font-bold tracking-wider uppercase text-[#2C221E] mb-2"
              >
                {t.formMessageLabel} <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="contact-message"
                required
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.formMessagePlaceholder}
                className="w-full p-3.5 border border-[#DCD4CA] bg-white text-sm text-[#1E1815] placeholder:text-[#A3968A] focus:outline-none focus:border-[#D4A373] resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-[#0B0A09] hover:bg-[#261D18] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.sendingMessageBtn}</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.sendMessageBtn}</span>
                </>
              )}
            </button>
          </form>
        </section>
      </main>

      <StoreFooter settings={settings} onNavigateAdmin={onNavigateAdmin} />
    </div>
  );
};
