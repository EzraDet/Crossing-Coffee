import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Inbox,
  Mail,
  MailOpen,
  MapPin,
  Phone,
  Save,
  Trash2,
} from 'lucide-react';
import type { Banner, ContactMessage, SiteSettings } from '../../types';
import { DEFAULT_BANNER_FIELDS } from '../../lib/api';
import { useLanguage } from '../../contexts/LanguageContext';

interface GetInTouchViewProps {
  banners: Banner[];
  settings: SiteSettings;
  messages: ContactMessage[];
  messagesTableMissing: boolean;
  onSaveSettings: (payload: Partial<Omit<SiteSettings, 'id'>>) => Promise<void>;
  onSaveBanner: (
    bannerId: string | null,
    payload: Partial<Omit<Banner, 'id'>>
  ) => Promise<void>;
  onToggleMessageRead: (id: string, is_read: boolean) => Promise<void>;
  onDeleteMessage: (id: string) => Promise<void>;
}

export const GetInTouchView: React.FC<GetInTouchViewProps> = ({
  banners,
  settings,
  messages,
  messagesTableMissing,
  onSaveSettings,
  onSaveBanner,
  onToggleMessageRead,
  onDeleteMessage,
}) => {
  const { t } = useLanguage();
  const [subTab, setSubTab] = useState<'settings' | 'messages'>('settings');

  const activeBanner = banners.find((b) => b.is_active) || banners[0] || null;

  // Banner description & CTA form state
  const [bannerForm, setBannerForm] = useState({
    sub_headline: activeBanner?.sub_headline || DEFAULT_BANNER_FIELDS.sub_headline,
    sub_headline_kh:
      activeBanner?.sub_headline_kh || DEFAULT_BANNER_FIELDS.sub_headline_kh,
    description: activeBanner?.description || DEFAULT_BANNER_FIELDS.description,
    description_kh:
      activeBanner?.description_kh || DEFAULT_BANNER_FIELDS.description_kh,
    primary_btn_label:
      activeBanner?.primary_btn_label || DEFAULT_BANNER_FIELDS.primary_btn_label,
    primary_btn_label_kh:
      activeBanner?.primary_btn_label_kh ||
      DEFAULT_BANNER_FIELDS.primary_btn_label_kh,
    primary_btn_href:
      activeBanner?.primary_btn_href || DEFAULT_BANNER_FIELDS.primary_btn_href,
    secondary_btn_label:
      activeBanner?.secondary_btn_label ||
      DEFAULT_BANNER_FIELDS.secondary_btn_label,
    secondary_btn_label_kh:
      activeBanner?.secondary_btn_label_kh ||
      DEFAULT_BANNER_FIELDS.secondary_btn_label_kh,
    secondary_btn_href:
      activeBanner?.secondary_btn_href ||
      DEFAULT_BANNER_FIELDS.secondary_btn_href,
  });

  // Contact page settings state
  const [settingsForm, setSettingsForm] = useState({
    contact_intro: settings.contact_intro || '',
    contact_intro_kh: settings.contact_intro_kh || '',
    contact_address: settings.contact_address || '',
    contact_address_kh: settings.contact_address_kh || '',
    payment_title: settings.payment_title || 'IN-STORE PAYMENT OPTION',
    payment_title_kh: settings.payment_title_kh || '',
    payment_description: settings.payment_description || '',
    payment_description_kh: settings.payment_description_kh || '',
    hours_mon_fri: settings.hours_mon_fri || '6:30 AM - 7:30 PM',
    hours_sat_sun: settings.hours_sat_sun || '6:30 AM - 8:00 PM',
    google_maps_url: settings.google_maps_url || '',
    google_maps_embed_url: settings.google_maps_embed_url || '',
    contact_form_subtitle: settings.contact_form_subtitle || '',
    contact_form_subtitle_kh: settings.contact_form_subtitle_kh || '',
  });

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busyMsgId, setBusyMsgId] = useState<string | null>(null);

  useEffect(() => {
    setBannerForm({
      sub_headline:
        activeBanner?.sub_headline || DEFAULT_BANNER_FIELDS.sub_headline,
      sub_headline_kh:
        activeBanner?.sub_headline_kh || DEFAULT_BANNER_FIELDS.sub_headline_kh,
      description:
        activeBanner?.description || DEFAULT_BANNER_FIELDS.description,
      description_kh:
        activeBanner?.description_kh || DEFAULT_BANNER_FIELDS.description_kh,
      primary_btn_label:
        activeBanner?.primary_btn_label ||
        DEFAULT_BANNER_FIELDS.primary_btn_label,
      primary_btn_label_kh:
        activeBanner?.primary_btn_label_kh ||
        DEFAULT_BANNER_FIELDS.primary_btn_label_kh,
      primary_btn_href:
        activeBanner?.primary_btn_href ||
        DEFAULT_BANNER_FIELDS.primary_btn_href,
      secondary_btn_label:
        activeBanner?.secondary_btn_label ||
        DEFAULT_BANNER_FIELDS.secondary_btn_label,
      secondary_btn_label_kh:
        activeBanner?.secondary_btn_label_kh ||
        DEFAULT_BANNER_FIELDS.secondary_btn_label_kh,
      secondary_btn_href:
        activeBanner?.secondary_btn_href ||
        DEFAULT_BANNER_FIELDS.secondary_btn_href,
    });
  }, [activeBanner]);

  useEffect(() => {
    setSettingsForm({
      contact_intro: settings.contact_intro || '',
      contact_intro_kh: settings.contact_intro_kh || '',
      contact_address: settings.contact_address || '',
      contact_address_kh: settings.contact_address_kh || '',
      payment_title: settings.payment_title || 'IN-STORE PAYMENT OPTION',
      payment_title_kh: settings.payment_title_kh || '',
      payment_description: settings.payment_description || '',
      payment_description_kh: settings.payment_description_kh || '',
      hours_mon_fri: settings.hours_mon_fri || '6:30 AM - 7:30 PM',
      hours_sat_sun: settings.hours_sat_sun || '6:30 AM - 8:00 PM',
      google_maps_url: settings.google_maps_url || '',
      google_maps_embed_url: settings.google_maps_embed_url || '',
      contact_form_subtitle: settings.contact_form_subtitle || '',
      contact_form_subtitle_kh: settings.contact_form_subtitle_kh || '',
    });
  }, [settings]);

  const unreadCount = messages.filter((m) => !m.is_read).length;

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSavedNotice(false);
    try {
      await Promise.all([
        onSaveSettings(settingsForm),
        onSaveBanner(activeBanner ? activeBanner.id : null, {
          ...bannerForm,
          ...(activeBanner
            ? {}
            : {
                subtitle: 'Welcome To',
                subtitle_kh: 'សូមស្វាគមន៍មកកាន់',
                title: settings.shop_name || 'CROSSING COFFEE',
                title_kh: 'ក្រស៊ីង កាហ្វេ',
                image_url: '',
                is_active: true,
              }),
        }),
      ]);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to save changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    setBusyMsgId(msg.id);
    try {
      await onToggleMessageRead(msg.id, !msg.is_read);
    } finally {
      setBusyMsgId(null);
    }
  };

  const handleDeleteMsg = async (id: string) => {
    setBusyMsgId(id);
    try {
      await onDeleteMessage(id);
    } finally {
      setBusyMsgId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="inline-flex items-center p-1 bg-white border border-[#EAEAEA] rounded-xl gap-1">
        <button
          type="button"
          onClick={() => setSubTab('settings')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'settings'
              ? 'bg-[#DC2626] text-white'
              : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717]'
          }`}
        >
          {t.gitTabSettings}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('messages')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'messages'
              ? 'bg-[#DC2626] text-white'
              : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717]'
          }`}
        >
          <span>{t.gitTabMessages}</span>
          {unreadCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                subTab === 'messages'
                  ? 'bg-white text-[#DC2626]'
                  : 'bg-[#DC2626] text-white'
              }`}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: PAGE & LOCATION SETTINGS */}
      {subTab === 'settings' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          {saveError && (
            <div className="p-3.5 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-[#DC2626]">
              {saveError}
            </div>
          )}

          {savedNotice && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.gitSavedSuccess}</span>
            </div>
          )}

          {/* Section 1: Hero Banner Description & CTA Buttons */}
          <div className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#171717]">
                {t.gitBannerSection}
              </h2>
              <p className="text-xs text-[#737373] mt-0.5">
                {t.gitBannerSectionDesc}
              </p>
              {!activeBanner && (
                <p className="text-[11px] text-amber-700 mt-1.5">
                  {t.gitNoBannerHint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitBannerSubHeadlineEn}
                </label>
                <input
                  type="text"
                  value={bannerForm.sub_headline}
                  onChange={(e) =>
                    setBannerForm((p) => ({ ...p, sub_headline: e.target.value }))
                  }
                  placeholder="Speciality Fine Coffee"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitBannerSubHeadlineKh}
                </label>
                <input
                  type="text"
                  value={bannerForm.sub_headline_kh}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      sub_headline_kh: e.target.value,
                    }))
                  }
                  placeholder="កាហ្វេពិសេសគុណភាពខ្ពស់"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitBannerDescEn}
                </label>
                <textarea
                  rows={3}
                  value={bannerForm.description}
                  onChange={(e) =>
                    setBannerForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitBannerDescKh}
                </label>
                <textarea
                  rows={3}
                  value={bannerForm.description_kh}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      description_kh: e.target.value,
                    }))
                  }
                  className="font-khmer w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#F2F2F2] grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPrimaryBtnEn}
                </label>
                <input
                  type="text"
                  value={bannerForm.primary_btn_label}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      primary_btn_label: e.target.value,
                    }))
                  }
                  placeholder="EXPLORE OUR MENU"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPrimaryBtnKh}
                </label>
                <input
                  type="text"
                  value={bannerForm.primary_btn_label_kh}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      primary_btn_label_kh: e.target.value,
                    }))
                  }
                  placeholder="មើលម៉ឺនុយរបស់យើង"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPrimaryBtnLink}
                </label>
                <input
                  type="text"
                  value={bannerForm.primary_btn_href}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      primary_btn_href: e.target.value,
                    }))
                  }
                  placeholder="#menu-section"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitSecondaryBtnEn}
                </label>
                <input
                  type="text"
                  value={bannerForm.secondary_btn_label}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      secondary_btn_label: e.target.value,
                    }))
                  }
                  placeholder="HOURS & LOCATION"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitSecondaryBtnKh}
                </label>
                <input
                  type="text"
                  value={bannerForm.secondary_btn_label_kh}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      secondary_btn_label_kh: e.target.value,
                    }))
                  }
                  placeholder="ម៉ោងបើក និងទីតាំង"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitSecondaryBtnLink}
                </label>
                <input
                  type="text"
                  value={bannerForm.secondary_btn_href}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      secondary_btn_href: e.target.value,
                    }))
                  }
                  placeholder="/contact"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Contact & In-Store Payment Info */}
          <div className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#171717]">
              {t.gitContactSection}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitContactIntroEn}
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.contact_intro}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      contact_intro: e.target.value,
                    }))
                  }
                  className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitContactIntroKh}
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.contact_intro_kh}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      contact_intro_kh: e.target.value,
                    }))
                  }
                  className="font-khmer w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitAddressEn}
                </label>
                <input
                  type="text"
                  value={settingsForm.contact_address}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      contact_address: e.target.value,
                    }))
                  }
                  placeholder="#211, Toulkork, Sensok, PhnomPenh"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitAddressKh}
                </label>
                <input
                  type="text"
                  value={settingsForm.contact_address_kh}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      contact_address_kh: e.target.value,
                    }))
                  }
                  placeholder="#211, ទួលគោក, សែនសុខ, ភ្នំពេញ"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPaymentTitleEn}
                </label>
                <input
                  type="text"
                  value={settingsForm.payment_title}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      payment_title: e.target.value,
                    }))
                  }
                  placeholder="IN-STORE PAYMENT OPTION"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPaymentTitleKh}
                </label>
                <input
                  type="text"
                  value={settingsForm.payment_title_kh}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      payment_title_kh: e.target.value,
                    }))
                  }
                  placeholder="ជម្រើសទូទាត់នៅហាង"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPaymentDescEn}
                </label>
                <input
                  type="text"
                  value={settingsForm.payment_description}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      payment_description: e.target.value,
                    }))
                  }
                  placeholder="Cash and instant Bakong KHQR accepted at the counter."
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitPaymentDescKh}
                </label>
                <input
                  type="text"
                  value={settingsForm.payment_description_kh}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      payment_description_kh: e.target.value,
                    }))
                  }
                  placeholder="ទទួលសាច់ប្រាក់ និងការទូទាត់ Bakong KHQR រហ័សនៅបញ្ជរ។"
                  className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Open Hours */}
          <div className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#DC2626]" />
              <h2 className="text-sm font-bold text-[#171717]">
                {t.gitHoursSection}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitHoursMonFri}
                </label>
                <input
                  type="text"
                  value={settingsForm.hours_mon_fri}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      hours_mon_fri: e.target.value,
                    }))
                  }
                  placeholder="6:30 AM - 7:30 PM"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitHoursSatSun}
                </label>
                <input
                  type="text"
                  value={settingsForm.hours_sat_sun}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      hours_sat_sun: e.target.value,
                    }))
                  }
                  placeholder="6:30 AM - 8:00 PM"
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Google Maps & Form Subtitle */}
          <div className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#DC2626]" />
              <h2 className="text-sm font-bold text-[#171717]">
                {t.gitMapsSection}
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitMapsUrlLabel}
                </label>
                <input
                  type="url"
                  value={settingsForm.google_maps_url}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      google_maps_url: e.target.value,
                    }))
                  }
                  placeholder="https://maps.google.com/..."
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.gitMapsEmbedUrlLabel}
                </label>
                <input
                  type="url"
                  value={settingsForm.google_maps_embed_url}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      google_maps_embed_url: e.target.value,
                    }))
                  }
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                />
                <p className="mt-1 text-[11px] text-[#737373]">
                  {t.gitMapsEmbedHint}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F2F2F2]">
                <div>
                  <label className="block text-xs font-semibold text-[#262626] mb-1">
                    {t.gitFormSubtitleEn}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.contact_form_subtitle}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        contact_form_subtitle: e.target.value,
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#262626] mb-1">
                    {t.gitFormSubtitleKh}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.contact_form_subtitle_kh}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        contact_form_subtitle_kh: e.target.value,
                      }))
                    }
                    className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 h-10 px-6 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? t.adminSaving : t.adminSaveChanges}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: CUSTOMER MESSAGES */}
      {subTab === 'messages' && (
        <div className="space-y-4">
          {messagesTableMissing && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t.msgTableMissingWarning}</span>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="bg-white border border-[#EAEAEA] rounded-xl py-16 px-6 text-center">
              <Inbox className="w-9 h-9 mx-auto text-[#A3A3A3] mb-3" />
              <h3 className="text-sm font-bold text-[#171717]">
                {t.msgEmptyTitle}
              </h3>
              <p className="mt-1 text-xs text-[#737373] max-w-sm mx-auto">
                {t.msgEmptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const formattedDate = (() => {
                  try {
                    return new Date(msg.created_at).toLocaleString();
                  } catch {
                    return msg.created_at;
                  }
                })();

                return (
                  <div
                    key={msg.id}
                    className={`bg-white border rounded-xl p-5 transition-colors ${
                      msg.is_read
                        ? 'border-[#EAEAEA]'
                        : 'border-[#DC2626]/40 bg-[#FFFCFC]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#171717]">
                            {msg.full_name}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              msg.is_read
                                ? 'bg-neutral-100 text-neutral-600'
                                : 'bg-[#FEF2F2] text-[#DC2626]'
                            }`}
                          >
                            {msg.is_read ? (
                              <MailOpen className="w-3 h-3" />
                            ) : (
                              <Mail className="w-3 h-3" />
                            )}
                            {msg.is_read ? t.msgRead : t.msgUnread}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-[#737373] flex-wrap">
                          <a
                            href={`tel:${msg.phone}`}
                            className="inline-flex items-center gap-1 hover:text-[#DC2626] tabular-nums"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{msg.phone}</span>
                          </a>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{formattedDate}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busyMsgId === msg.id}
                          onClick={() => handleToggleRead(msg)}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-medium text-[#262626] disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {msg.is_read ? t.msgMarkUnread : t.msgMarkRead}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={busyMsgId === msg.id}
                          onClick={() => handleDeleteMsg(msg.id)}
                          aria-label={t.adminDelete}
                          className="h-8 w-8 rounded-lg border border-[#E5E5E5] bg-white hover:bg-red-50 hover:text-[#DC2626] hover:border-red-200 flex items-center justify-center text-[#737373] disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3.5 pt-3 border-t border-[#F2F2F2] text-sm text-[#262626] whitespace-pre-line leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
