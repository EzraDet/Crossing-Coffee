import React, { useEffect, useRef, useState } from 'react';
import {
  Ban,
  Check,
  CloudFog,
  CloudRain,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  Flower2,
  Heart,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  Snowflake,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AddOn,
  Banner,
  Category,
  NavLink,
  Order,
  OrderStatus,
  SeasonalEffect,
  SiteSettings,
} from '../../types';
import { api } from '../../lib/api';
import { SUPABASE_SQL_MIGRATION } from '../../lib/sqlMigration';
import { useLanguage } from '../../contexts/LanguageContext';
import { localizedName } from '../../lib/translations';
import { CategoryIcon } from '../CategoryIcon';
import { SeasonalEffectOverlay } from '../common/SeasonalEffectOverlay';
import { ImageUploadField } from './ImageUploadField';
import { InvoiceModal } from '../InvoiceModal';

/* -------------------------------------------------------------------------- */
/*                               Categories View                              */
/* -------------------------------------------------------------------------- */
interface CategoriesViewProps {
  categories: Category[];
  onCreate: (payload: Omit<Category, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<Omit<Category, 'id'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { t, lang } = useLanguage();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameKh, setNameKh] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('coffee');
  const [iconUrl, setIconUrl] = useState<string | null>(null);
  const [iconMode, setIconMode] = useState<'preset' | 'custom'>('preset');
  const [isPublic, setIsPublic] = useState(true);
  const [sortOrder, setSortOrder] = useState(String(categories.length));
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const iconFileInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setNameEn('');
    setNameKh('');
    setSlug('');
    setIcon('coffee');
    setIconUrl(null);
    setIconMode('preset');
    setIsPublic(true);
    setSortOrder(String(categories.length));
    setError(null);
    if (iconFileInputRef.current) {
      iconFileInputRef.current.value = '';
    }
  };

  const handleEdit = (cat: Category) => {
    const existingIconUrl =
      cat.icon_url && cat.icon_url.trim() ? cat.icon_url.trim() : null;
    setEditingId(cat.id);
    setNameEn(cat.name_en);
    setNameKh(cat.name_kh);
    setSlug(cat.slug);
    setIcon(cat.icon || 'coffee');
    setIconUrl(existingIconUrl);
    setIconMode(existingIconUrl ? 'custom' : 'preset');
    setIsPublic(cat.is_public !== false);
    setSortOrder(String(cat.sort_order));
    setError(null);
    if (iconFileInputRef.current) {
      iconFileInputRef.current.value = '';
    }
  };

  const handleCustomIconChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingIcon(true);
    try {
      const uploaded = await api.uploadCategoryIcon(file);
      setIconUrl(uploaded.url);
      setIconMode('custom');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to upload custom category icon.'
      );
    } finally {
      setUploadingIcon(false);
      if (iconFileInputRef.current) {
        iconFileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveCustomIcon = () => {
    setIconUrl(null);
    setIconMode('preset');
    if (iconFileInputRef.current) {
      iconFileInputRef.current.value = '';
    }
  };

  const handleQuickToggleStatus = async (cat: Category) => {
    const currentlyPublic = cat.is_public !== false;
    setTableError(null);
    setTogglingId(cat.id);
    try {
      await onUpdate(cat.id, { is_public: !currentlyPublic });
    } catch (err) {
      setTableError(
        err instanceof Error
          ? err.message
          : 'Unable to update category visibility.'
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');
    if (!nameEn.trim() || !cleanedSlug) {
      setError('English name and slug are required.');
      return;
    }
    setSaving(true);
    try {
      const payload: Omit<Category, 'id'> = {
        name_en: nameEn.trim(),
        name_kh: nameKh.trim(),
        slug: cleanedSlug,
        icon,
        icon_url: iconMode === 'custom' && iconUrl ? iconUrl : null,
        is_public: isPublic,
        sort_order: Number(sortOrder) || 0,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const presetIconLabel = (val: string) => {
    switch (val) {
      case 'grid':
        return t.catPresetGrid;
      case 'cup':
        return t.catPresetCup;
      case 'utensils':
        return t.catPresetUtensils;
      default:
        return t.catPresetCoffee;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        {tableError && (
          <div className="p-3 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-[#DC2626] flex items-center justify-between gap-2">
            <span>{tableError}</span>
            <button
              type="button"
              onClick={() => setTableError(null)}
              aria-label="Dismiss error"
              className="p-0.5 rounded hover:bg-red-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                  <th className="py-3.5 px-5">{t.colName}</th>
                  <th className="py-3.5 px-4">{t.colSlug}</th>
                  <th className="py-3.5 px-4">{t.colIcon}</th>
                  <th className="py-3.5 px-4 text-right">{t.colOrder}</th>
                  <th className="py-3.5 px-4">{t.colStatus}</th>
                  <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F2] text-xs">
                {categories.map((cat) => {
                  const primaryName = localizedName(cat, lang);
                  const secondaryName = lang === 'km' ? cat.name_en : cat.name_kh;
                  const catIsPublic = cat.is_public !== false;
                  const isToggling = togglingId === cat.id;
                  return (
                    <tr key={cat.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#171717]">
                          {primaryName}
                        </div>
                        {secondaryName && secondaryName !== primaryName && (
                          <div className="font-khmer text-[#737373] mt-0.5">
                            {secondaryName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#525252]">
                        {cat.slug}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-2 text-[#525252]">
                          <div className="h-7 w-7 rounded-md border border-[#EFEFEF] bg-[#FAFAFA] flex items-center justify-center shrink-0">
                            <CategoryIcon
                              icon={cat.icon}
                              iconUrl={cat.icon_url}
                              alt={primaryName}
                              className="w-6 h-6"
                            />
                          </div>
                          {!cat.icon_url && (
                            <span className="capitalize text-[11px] text-[#737373]">
                              {cat.icon}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-[#525252]">
                        {cat.sort_order}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => void handleQuickToggleStatus(cat)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                            catIsPublic
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          {isToggling ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : catIsPublic ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          <span>
                            {catIsPublic ? t.statusPublic : t.statusPrivate}
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(cat)}
                            aria-label={`Edit ${cat.name_en}`}
                            className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {cat.slug !== 'all' && (
                            <button
                              type="button"
                              onClick={async () => {
                                setTableError(null);
                                try {
                                  await onDelete(cat.id);
                                  if (editingId === cat.id) resetForm();
                                } catch (err) {
                                  setTableError(
                                    err instanceof Error
                                      ? err.message
                                      : 'Unable to delete category.'
                                  );
                                }
                              }}
                              aria-label={`Delete ${cat.name_en}`}
                              className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
      >
        <h3 className="text-sm font-bold text-[#171717]">
          {editingId ? t.editCategory : t.addCategory}
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            {t.labelEnglishName}
          </label>
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => {
              setNameEn(e.target.value);
              if (!editingId && !slug) {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }
            }}
            placeholder="e.g., Tea"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            {t.labelKhmerName}
          </label>
          <input
            type="text"
            value={nameKh}
            onChange={(e) => setNameKh(e.target.value)}
            placeholder="e.g., តែ"
            className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.colSlug}
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g., tea"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-mono focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.colOrder}
            </label>
            <input
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        {/* Icon Source Tabs: Preset Icon vs Upload Custom Icon */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-[#262626]">
            {t.colIcon}
          </label>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F5F5] rounded-lg">
            <button
              type="button"
              onClick={() => setIconMode('preset')}
              className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                iconMode === 'preset'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {t.catIconPresetTab}
            </button>
            <button
              type="button"
              onClick={() => setIconMode('custom')}
              className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                iconMode === 'custom'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {t.catIconCustomTab}
            </button>
          </div>

          {iconMode === 'preset' ? (
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 shrink-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-center">
                <CategoryIcon icon={icon} className="w-6 h-6" />
              </div>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                aria-label={presetIconLabel(icon)}
                className="flex-1 h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs focus:outline-none focus:border-[#DC2626]"
              >
                <option value="grid">{t.catPresetGrid}</option>
                <option value="cup">{t.catPresetCup}</option>
                <option value="coffee">{t.catPresetCoffee}</option>
                <option value="utensils">{t.catPresetUtensils}</option>
              </select>
            </div>
          ) : (
            <div className="space-y-2.5">
              <input
                ref={iconFileInputRef}
                type="file"
                accept=".png,.svg,.webp,.jpg,.jpeg,image/png,image/svg+xml,image/webp,image/jpeg"
                onChange={handleCustomIconChange}
                className="hidden"
              />

              {iconUrl ? (
                <div className="flex items-center gap-3 p-2.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA]">
                  <img
                    src={iconUrl}
                    alt="Category icon preview"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 object-contain rounded-md border border-[#E5E5E5] bg-white p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <button
                      type="button"
                      disabled={uploadingIcon}
                      onClick={() => iconFileInputRef.current?.click()}
                      className="text-[11px] font-semibold text-[#171717] hover:text-[#DC2626] underline-offset-2 hover:underline block cursor-pointer"
                    >
                      {uploadingIcon ? t.catUploadingIcon : t.catUploadIconLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveCustomIcon}
                      className="text-[11px] font-medium text-[#737373] hover:text-[#DC2626] block cursor-pointer"
                    >
                      {t.catRemoveCustomIcon}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingIcon}
                  onClick={() => iconFileInputRef.current?.click()}
                  className="w-full py-3.5 px-3 rounded-lg border border-dashed border-[#D4D4D4] bg-[#FAFAFA] hover:border-[#DC2626] hover:bg-[#FEF2F2]/40 transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  {uploadingIcon ? (
                    <Loader2 className="w-4 h-4 text-[#DC2626] animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 text-[#525252]" />
                  )}
                  <span className="text-xs font-semibold text-[#262626]">
                    {uploadingIcon ? t.catUploadingIcon : t.catUploadIconLabel}
                  </span>
                  <span className="text-[10px] text-[#737373]">
                    {t.catUploadIconHint}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Status (Public / Private) Toggle */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#262626]">
            {t.colStatus}
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5F5F5] rounded-lg">
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={`h-8 px-2.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isPublic
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.statusPublic}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={`h-8 px-2.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                !isPublic
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.statusPrivate}</span>
            </button>
          </div>
          <p className="text-[11px] text-[#737373]">{t.catStatusHint}</p>
        </div>

        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving || uploadingIcon}
            className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {saving ? t.adminSaving : editingId ? t.saveCategory : t.addCategory}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] cursor-pointer"
            >
              {t.adminCancel}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Add-Ons View                                */
/* -------------------------------------------------------------------------- */
interface AddOnsViewProps {
  addOns: AddOn[];
  onCreate: (payload: Omit<AddOn, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<Omit<AddOn, 'id'>>) => Promise<void>;
  onToggleActive: (id: string, is_active: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const AddOnsView: React.FC<AddOnsViewProps> = ({
  addOns,
  onCreate,
  onUpdate,
  onToggleActive,
  onDelete,
}) => {
  const { t, lang } = useLanguage();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameKh, setNameKh] = useState('');
  const [extraPrice, setExtraPrice] = useState('0.00');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setNameEn('');
    setNameKh('');
    setExtraPrice('0.00');
    setSortOrder(String(addOns.length));
    setIsActive(true);
    setError(null);
  };

  const handleEdit = (item: AddOn) => {
    setEditingId(item.id);
    setNameEn(item.name_en);
    setNameKh(item.name_kh || '');
    setExtraPrice(Number(item.extra_price || 0).toFixed(2));
    setSortOrder(String(item.sort_order));
    setIsActive(item.is_active);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedExtra = Number(extraPrice);
    if (!nameEn.trim()) {
      setError(
        lang === 'km' ? 'សូមបញ្ចូលឈ្មោះភាសាអង់គ្លេស។' : 'English name is required.'
      );
      return;
    }
    if (!Number.isFinite(parsedExtra) || parsedExtra < 0) {
      setError(
        lang === 'km'
          ? 'សូមបញ្ចូលតម្លៃបន្ថែមឱ្យបានត្រឹមត្រូវ។'
          : 'Enter a valid non-negative extra price.'
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name_en: nameEn.trim(),
        name_kh: nameKh.trim(),
        extra_price: Number(parsedExtra.toFixed(2)),
        sort_order: Math.max(0, Math.round(Number(sortOrder) || 0)),
        is_active: isActive,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'km'
            ? 'មិនអាចរក្សាទុកបានទេ។'
            : 'Unable to save add-on.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
        {addOns.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#737373]">
            {t.noAddOnsYet}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                  <th className="py-3.5 px-5">{t.colName}</th>
                  <th className="py-3.5 px-4 text-right">{t.colExtraPrice}</th>
                  <th className="py-3.5 px-4 text-right">{t.colOrder}</th>
                  <th className="py-3.5 px-4">{t.colVisibility}</th>
                  <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F2] text-xs">
                {addOns.map((item) => {
                  const primaryName = localizedName(item, lang);
                  const secondaryName = lang === 'km' ? item.name_en : item.name_kh;
                  return (
                    <tr key={item.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#171717] font-khmer">
                          {primaryName}
                        </div>
                        {secondaryName && secondaryName !== primaryName && (
                          <div className="font-khmer text-[11px] text-[#737373] mt-0.5">
                            {secondaryName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums font-medium text-[#171717]">
                        {Number(item.extra_price) > 0
                          ? `+$${Number(item.extra_price).toFixed(2)}`
                          : '$0.00'}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-[#525252]">
                        {item.sort_order}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onToggleActive(item.id, !item.is_active)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            item.is_active
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          {item.is_active ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          {item.is_active ? t.statusActive : t.statusInactive}
                        </button>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            aria-label={`${t.adminEdit} ${item.name_en}`}
                            className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await onDelete(item.id);
                                if (editingId === item.id) resetForm();
                              } catch (err) {
                                setError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to delete add-on.'
                                );
                              }
                            }}
                            aria-label={`${t.adminDelete} ${item.name_en}`}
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

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
      >
        <h3 className="text-sm font-bold text-[#171717]">
          {editingId ? t.editAddOn : t.addAddOn}
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            {t.labelEnglishName}
          </label>
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="e.g., Fried Egg"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            {t.labelKhmerName}
          </label>
          <input
            type="text"
            value={nameKh}
            onChange={(e) => setNameKh(e.target.value)}
            placeholder="e.g., ពងទាចៀន"
            className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.labelExtraPrice}
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={extraPrice}
              onChange={(e) => setExtraPrice(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.colOrder}
            </label>
            <input
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626] focus:ring-[#DC2626]"
          />
          <span className="text-xs font-medium text-[#262626]">
            {t.labelActiveToggle}
          </span>
        </label>

        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            {saving ? t.adminSaving : editingId ? t.saveAddOn : t.addAddOn}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252] hover:bg-[#F5F5F5]"
            >
              {t.adminCancel}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                 Orders View                                */
/* -------------------------------------------------------------------------- */
interface OrdersViewProps {
  orders: Order[];
  settings?: SiteSettings | null;
  onUpdateStatus: (id: string, status: OrderStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  settings = null,
  onUpdateStatus,
  onDelete,
}) => {
  const { t, lang } = useLanguage();
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const statusText = (s: 'all' | OrderStatus): string => {
    switch (s) {
      case 'pending':
        return t.orderPending;
      case 'preparing':
        return t.orderPreparing;
      case 'completed':
        return t.orderCompleted;
      case 'cancelled':
        return t.orderCancelled;
      default:
        return t.statusAll;
    }
  };

  const visibleOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-1 bg-[#F5F5F5] rounded-lg w-fit overflow-x-auto max-w-full">
        {(['all', 'pending', 'preparing', 'completed', 'cancelled'] as const).map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-white text-[#171717] shadow-sm'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {statusText(status)}
            </button>
          )
        )}
      </div>

      <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
        {visibleOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#737373]">
            {t.noOrdersYet}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                  <th className="py-3.5 px-5">{t.colCustomer}</th>
                  <th className="py-3.5 px-4">{t.colOrderDetails}</th>
                  <th className="py-3.5 px-4">{t.colNoteAddress}</th>
                  <th className="py-3.5 px-4 text-right">{t.total}</th>
                  <th className="py-3.5 px-4">{t.colStatus}</th>
                  <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F2] text-xs">
                {visibleOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAFA] align-top">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-[#171717]">
                        {order.customer_name}
                      </div>
                      <div className="text-[#737373] tabular-nums mt-0.5">
                        {order.phone_number}
                      </div>
                      <div className="text-[11px] text-[#A3A3A3] mt-0.5 tabular-nums">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          title={t.invoiceOpenTooltip}
                          className="font-mono hover:text-[#DC2626] underline-offset-2 hover:underline cursor-pointer"
                        >
                          #{order.id.slice(0, 8).toUpperCase()}
                        </button>{' '}
                        · {new Date(order.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-4 px-4 space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div key={idx}>
                          <div className="font-medium text-[#171717] font-khmer">
                            {lang === 'km' && item.product_name_kh
                              ? item.product_name_kh
                              : item.product_name}{' '}
                            × {item.quantity}
                          </div>
                          <div className="text-[11px] text-[#737373] font-khmer">
                            {item.option_type === 'sugar_level' && item.selected_sugar
                              ? `${t.sugarLabel}: ${item.selected_sugar}`
                              : item.selected_add_ons && item.selected_add_ons.length > 0
                                ? `${t.addOn}: ${item.selected_add_ons.join(', ')}`
                                : 'Standard'}
                          </div>
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-4 text-[#525252] max-w-[220px]">
                      {order.address && <div>{order.address}</div>}
                      {order.note && (
                        <div className="text-[#737373] mt-0.5">{order.note}</div>
                      )}
                      {!order.address && !order.note && (
                        <span className="text-[#A3A3A3]">—</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-[#171717] tabular-nums">
                      ${Number(order.total_amount).toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Order status for ${order.customer_name}`}
                        className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold focus:outline-none ${
                          ORDER_STATUS_STYLES[order.status]
                        }`}
                      >
                        <option value="pending">{t.orderPending}</option>
                        <option value="preparing">{t.orderPreparing}</option>
                        <option value="completed">{t.orderCompleted}</option>
                        <option value="cancelled">{t.orderCancelled}</option>
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          title={t.invoiceOpenTooltip}
                          aria-label={t.invoiceOpenTooltip}
                          className="p-1.5 rounded-md text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(order.id)}
                          aria-label="Delete order"
                          className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InvoiceModal
        order={invoiceOrder}
        settings={settings}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Banners View                                */
/* -------------------------------------------------------------------------- */
interface BannersViewProps {
  banners: Banner[];
  settings?: SiteSettings | null;
  onSaveEffects?: (payload: {
    seasonal_effect?: SeasonalEffect;
    show_steam?: boolean;
  }) => Promise<void>;
  onCreate: (payload: Omit<Banner, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<Omit<Banner, 'id'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const SEASONAL_OPTIONS: {
  id: SeasonalEffect;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'none', icon: Ban },
  { id: 'gold_sparkles', icon: Sparkles },
  { id: 'snow', icon: Snowflake },
  { id: 'rain', icon: CloudRain },
  { id: 'petals', icon: Flower2 },
  { id: 'hearts', icon: Heart },
  { id: 'festive', icon: Flame },
];

export const BannersView: React.FC<BannersViewProps> = ({
  banners,
  settings = null,
  onSaveEffects,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { t, lang } = useLanguage();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [effectSaving, setEffectSaving] = useState(false);
  const [effectSaved, setEffectSaved] = useState(false);
  const [effectError, setEffectError] = useState<string | null>(null);

  const activeSeasonalEffect: SeasonalEffect = settings?.seasonal_effect ?? 'snow';
  const steamEnabled = settings?.show_steam !== false;

  const effectLabel = (id: SeasonalEffect): string => {
    switch (id) {
      case 'none':
        return t.seasonalEffectNone;
      case 'gold_sparkles':
        return t.seasonalEffectGoldSparkles;
      case 'snow':
        return t.seasonalEffectSnow;
      case 'rain':
        return t.seasonalEffectRain;
      case 'petals':
        return t.seasonalEffectPetals;
      case 'hearts':
        return t.seasonalEffectHearts;
      case 'festive':
        return t.seasonalEffectFestive;
    }
  };

  const applyEffectChange = async (payload: {
    seasonal_effect?: SeasonalEffect;
    show_steam?: boolean;
  }) => {
    if (!onSaveEffects) return;
    setEffectError(null);
    setEffectSaved(false);
    setEffectSaving(true);
    try {
      await onSaveEffects(payload);
      setEffectSaved(true);
      window.setTimeout(() => setEffectSaved(false), 2600);
    } catch (err) {
      setEffectError(
        err instanceof Error ? err.message : 'Unable to save banner effect settings.'
      );
    } finally {
      setEffectSaving(false);
    }
  };
  const [subtitle, setSubtitle] = useState('Welcome to');
  const [subtitleKh, setSubtitleKh] = useState('');
  const [title, setTitle] = useState('CROSSING COFFEE');
  const [titleKh, setTitleKh] = useState('');
  const [subHeadline, setSubHeadline] = useState('Speciality Fine Coffee');
  const [subHeadlineKh, setSubHeadlineKh] = useState('');
  const [description, setDescription] = useState(
    'Sip into bliss with our handcrafted specialty brews. Check our live café menu, sizes, and toppings before you visit Crossing Coffee in Phnom Penh, Cambodia.'
  );
  const [descriptionKh, setDescriptionKh] = useState('');
  const [primaryBtnLabel, setPrimaryBtnLabel] = useState('EXPLORE OUR MENU');
  const [primaryBtnLabelKh, setPrimaryBtnLabelKh] = useState('');
  const [primaryBtnHref, setPrimaryBtnHref] = useState('#menu-section');
  const [secondaryBtnLabel, setSecondaryBtnLabel] = useState('HOURS & LOCATION');
  const [secondaryBtnLabelKh, setSecondaryBtnLabelKh] = useState('');
  const [secondaryBtnHref, setSecondaryBtnHref] = useState('/contact');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setSubtitle('Welcome to');
    setSubtitleKh('');
    setTitle('');
    setTitleKh('');
    setSubHeadline('Speciality Fine Coffee');
    setSubHeadlineKh('');
    setDescription('');
    setDescriptionKh('');
    setPrimaryBtnLabel('EXPLORE OUR MENU');
    setPrimaryBtnLabelKh('');
    setPrimaryBtnHref('#menu-section');
    setSecondaryBtnLabel('HOURS & LOCATION');
    setSecondaryBtnLabelKh('');
    setSecondaryBtnHref('/contact');
    setImageUrl('');
    setIsActive(false);
  };

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setSubtitle(banner.subtitle);
    setSubtitleKh(banner.subtitle_kh || '');
    setTitle(banner.title);
    setTitleKh(banner.title_kh || '');
    setSubHeadline(banner.sub_headline || 'Speciality Fine Coffee');
    setSubHeadlineKh(banner.sub_headline_kh || '');
    setDescription(banner.description || '');
    setDescriptionKh(banner.description_kh || '');
    setPrimaryBtnLabel(banner.primary_btn_label || 'EXPLORE OUR MENU');
    setPrimaryBtnLabelKh(banner.primary_btn_label_kh || '');
    setPrimaryBtnHref(banner.primary_btn_href || '#menu-section');
    setSecondaryBtnLabel(banner.secondary_btn_label || 'HOURS & LOCATION');
    setSecondaryBtnLabelKh(banner.secondary_btn_label_kh || '');
    setSecondaryBtnHref(banner.secondary_btn_href || '/contact');
    setImageUrl(banner.image_url);
    setIsActive(banner.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        subtitle: subtitle.trim(),
        subtitle_kh: subtitleKh.trim(),
        title: title.trim(),
        title_kh: titleKh.trim(),
        sub_headline: subHeadline.trim(),
        sub_headline_kh: subHeadlineKh.trim(),
        description: description.trim(),
        description_kh: descriptionKh.trim(),
        primary_btn_label: primaryBtnLabel.trim(),
        primary_btn_label_kh: primaryBtnLabelKh.trim(),
        primary_btn_href: primaryBtnHref.trim() || '#menu-section',
        secondary_btn_label: secondaryBtnLabel.trim(),
        secondary_btn_label_kh: secondaryBtnLabelKh.trim(),
        secondary_btn_href: secondaryBtnHref.trim() || '/contact',
        image_url: imageUrl.trim(),
        is_active: isActive,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Seasonal Effect Switcher & Coffee Steam Controls */}
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-sm font-bold text-[#171717]">{t.seasonalTitle}</h2>
              {effectSaving && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737373]">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {t.adminSaving}
                </span>
              )}
              {effectSaved && !effectSaving && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <Check className="w-3 h-3" />
                  {t.seasonalSaved}
                </span>
              )}
            </div>
            <p className="text-xs text-[#737373] mt-0.5">{t.seasonalDesc}</p>
          </div>

          <button
            type="button"
            disabled={effectSaving || !onSaveEffects}
            onClick={() => void applyEffectChange({ show_steam: !steamEnabled })}
            className={`h-9 px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 ${
              steamEnabled
                ? 'border-[#D4A373] bg-[#FBF4EC] text-[#7A532E] hover:bg-[#F5E8D8]'
                : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252] hover:bg-[#F0F0F0]'
            }`}
            title={t.seasonalSteamDesc}
          >
            <CloudFog className="w-3.5 h-3.5 shrink-0" />
            <span>{steamEnabled ? t.seasonalSteamOn : t.seasonalSteamOff}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {SEASONAL_OPTIONS.map(({ id, icon: Icon }) => {
            const selected = activeSeasonalEffect === id;
            return (
              <button
                key={id}
                type="button"
                disabled={effectSaving || !onSaveEffects}
                onClick={() => void applyEffectChange({ seasonal_effect: id })}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                  selected
                    ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]'
                    : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:bg-[#FAFAFA] hover:text-[#171717]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[11px] text-center leading-tight font-khmer">
                  {effectLabel(id)}
                </span>
              </button>
            );
          })}
        </div>

        {effectError && (
          <p className="text-xs font-medium text-[#DC2626]">{effectError}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {banners.map((banner) => {
            const displaySub =
              lang === 'km' && banner.subtitle_kh?.trim()
                ? banner.subtitle_kh
                : banner.subtitle;
            const displayTitle =
              lang === 'km' && banner.title_kh?.trim()
                ? banner.title_kh
                : banner.title;
            const displayHeadline =
              lang === 'km' && banner.sub_headline_kh?.trim()
                ? banner.sub_headline_kh
                : banner.sub_headline;
            const displayDesc =
              lang === 'km' && banner.description_kh?.trim()
                ? banner.description_kh
                : banner.description;
            const displayBtn1 =
              lang === 'km' && banner.primary_btn_label_kh?.trim()
                ? banner.primary_btn_label_kh
                : banner.primary_btn_label || t.heroDefaultPrimaryBtn;
            const displayBtn2 =
              lang === 'km' && banner.secondary_btn_label_kh?.trim()
                ? banner.secondary_btn_label_kh
                : banner.secondary_btn_label || t.heroDefaultSecondaryBtn;
            return (
              <div
                key={banner.id}
                className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden"
              >
                <div className="relative min-h-[196px] py-6 overflow-hidden hero-espresso-gradient flex flex-col items-center justify-center px-6 text-center">
                  {banner.image_url && (
                    <>
                      <img
                        src={banner.image_url}
                        alt={displayTitle}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 z-0 w-full h-full object-cover opacity-45"
                      />
                      <div className="absolute inset-0 z-0 bg-black/50" />
                    </>
                  )}
                  {steamEnabled && (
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
                  <SeasonalEffectOverlay effect={activeSeasonalEffect} />
                  <div className="relative z-20 max-w-lg mx-auto">
                  <p className="font-editorial italic text-sm text-[#E8DFD5]">
                    {displaySub}
                  </p>
                  <h3 className="text-xl font-extrabold tracking-wide text-white uppercase mt-0.5">
                    {displayTitle}
                  </h3>
                  {displayHeadline && (
                    <p className="text-xs font-bold text-white/95 mt-2">
                      {displayHeadline}
                    </p>
                  )}
                  {displayDesc && (
                    <p className="text-[11px] text-[#E8DFD5]/85 mt-1 line-clamp-2">
                      {displayDesc}
                    </p>
                  )}
                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                    <span className="px-3 py-1.5 bg-[#D4A373] text-[#1E1815] text-[10px] font-extrabold uppercase tracking-wider">
                      {displayBtn1} →
                    </span>
                    <span className="px-3 py-1.5 border border-[#D4A373]/60 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {displayBtn2}
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="text-xs text-[#525252]">
                  {banner.is_active ? (
                    <span className="font-semibold text-emerald-700">
                      {t.bannerActiveLabel}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdate(banner.id, { is_active: true })}
                      className="font-medium text-[#525252] hover:text-[#DC2626]"
                    >
                      {t.bannerSetActive}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(banner)}
                    className="p-1.5 rounded-md text-[#525252] hover:bg-[#F5F5F5]"
                    aria-label={t.editBanner}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {banners.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDelete(banner.id)}
                      className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626]"
                      aria-label={t.adminDelete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-sm font-bold text-[#171717]">
          {editingId ? t.editBanner : t.addBanner}
        </h3>

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.bannerSubtitleEn}
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Welcome to"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.bannerSubtitleKh}
            </label>
            <input
              type="text"
              value={subtitleKh}
              onChange={(e) => setSubtitleKh(e.target.value)}
              placeholder="សូមស្វាគមន៍មកកាន់"
              className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.bannerTitleEn}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="CROSSING COFFEE"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.bannerTitleKh}
            </label>
            <input
              type="text"
              value={titleKh}
              onChange={(e) => setTitleKh(e.target.value)}
              placeholder="ក្រស៊ីង កាហ្វេ"
              className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.gitBannerSubHeadlineEn}
            </label>
            <input
              type="text"
              value={subHeadline}
              onChange={(e) => setSubHeadline(e.target.value)}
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
              value={subHeadlineKh}
              onChange={(e) => setSubHeadlineKh(e.target.value)}
              placeholder="កាហ្វេពិសេសគុណភាពខ្ពស់"
              className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.gitBannerDescEn}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              {t.gitBannerDescKh}
            </label>
            <textarea
              rows={2}
              value={descriptionKh}
              onChange={(e) => setDescriptionKh(e.target.value)}
              className="font-khmer w-full p-2.5 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626] resize-y"
            />
          </div>

          <div className="pt-2 border-t border-[#F0F0F0] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#737373]">
              Primary CTA Button
            </p>
            <input
              type="text"
              value={primaryBtnLabel}
              onChange={(e) => setPrimaryBtnLabel(e.target.value)}
              placeholder="EXPLORE OUR MENU"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
            <input
              type="text"
              value={primaryBtnLabelKh}
              onChange={(e) => setPrimaryBtnLabelKh(e.target.value)}
              placeholder="មើលម៉ឺនុយរបស់យើង"
              className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
            <input
              type="text"
              value={primaryBtnHref}
              onChange={(e) => setPrimaryBtnHref(e.target.value)}
              placeholder="#menu-section"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div className="pt-2 border-t border-[#F0F0F0] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#737373]">
              Secondary CTA Button
            </p>
            <input
              type="text"
              value={secondaryBtnLabel}
              onChange={(e) => setSecondaryBtnLabel(e.target.value)}
              placeholder="HOURS & LOCATION"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
            <input
              type="text"
              value={secondaryBtnLabelKh}
              onChange={(e) => setSecondaryBtnLabelKh(e.target.value)}
              placeholder="ម៉ោងបើក និងទីតាំង"
              className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
            <input
              type="text"
              value={secondaryBtnHref}
              onChange={(e) => setSecondaryBtnHref(e.target.value)}
              placeholder="/contact"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <ImageUploadField
          label={lang === 'km' ? 'រូបភាពផ្ទៃខាងក្រោយ' : 'Background Image (optional)'}
          value={imageUrl}
          onChange={setImageUrl}
          previewClass="w-20 h-14 rounded-lg object-cover"
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626]"
          />
          <span className="text-xs font-medium text-[#262626]">
            {t.bannerSetActiveCheck}
          </span>
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold"
          >
            {saving ? t.adminSaving : editingId ? t.saveBanner : t.createBanner}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252]"
            >
              {t.adminCancel}
            </button>
          )}
        </div>
      </form>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Settings View                               */
/* -------------------------------------------------------------------------- */
interface SettingsViewProps {
  settings: SiteSettings;
  onSave: (payload: Partial<Omit<SiteSettings, 'id'>>) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSave }) => {
  const { t } = useLanguage();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateNavLink = (index: number, patch: Partial<NavLink>) => {
    setForm((prev) => ({
      ...prev,
      nav_links: prev.nav_links.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await onSave({
        shop_name: form.shop_name,
        logo_url: form.logo_url,
        nav_links: form.nav_links.filter((l) => l.label.trim() && l.href.trim()),
        overview_text: form.overview_text,
        overview_text_kh: form.overview_text_kh || '',
        contact_email: form.contact_email,
        opening_hours: form.opening_hours,
        contact_phones: form.contact_phones,
        location_text: form.location_text,
        location_text_kh: form.location_text_kh || '',
        copyright_text: form.copyright_text,
        telegram_link: form.telegram_link,
        messenger_link: form.messenger_link,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-6 max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            {t.shopNameLabel}
          </label>
          <input
            type="text"
            required
            value={form.shop_name}
            onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            {t.copyrightLabel}
          </label>
          <input
            type="text"
            value={form.copyright_text}
            onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </div>

      <ImageUploadField
        label={t.logoLabel}
        value={form.logo_url}
        onChange={(url) => setForm({ ...form, logo_url: url })}
        previewClass="w-12 h-12 rounded-full object-cover"
      />

      <div className="space-y-2.5 pt-2 border-t border-[#F0F0F0]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#262626]">{t.navLinksLabel}</label>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                nav_links: [...prev.nav_links, { label: 'NEW LINK', href: '#menu' }],
              }))
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> {t.addLink}
          </button>
        </div>
        <div className="space-y-2">
          {form.nav_links.map((link, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateNavLink(idx, { label: e.target.value })}
                placeholder="Label"
                className="col-span-5 h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => updateNavLink(idx, { href: e.target.value })}
                placeholder="#menu or https://..."
                className="col-span-6 h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-mono focus:outline-none focus:border-[#DC2626]"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    nav_links: prev.nav_links.filter((_, i) => i !== idx),
                  }))
                }
                aria-label="Remove nav link"
                className="col-span-1 flex items-center justify-center rounded-lg border border-[#E5E5E5] text-[#737373] hover:text-[#DC2626]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#F0F0F0]">
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            {t.telegramLinkLabel}
          </label>
          <input
            type="url"
            value={form.telegram_link}
            onChange={(e) => setForm({ ...form, telegram_link: e.target.value })}
            placeholder="https://t.me/crossingcoffee"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            {t.messengerLinkLabel}
          </label>
          <input
            type="url"
            value={form.messenger_link}
            onChange={(e) => setForm({ ...form, messenger_link: e.target.value })}
            placeholder="https://m.me/crossingcoffee"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-[#F0F0F0]">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#525252]">
          {t.footerContentHeading}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.overviewEnLabel}
            </label>
            <textarea
              rows={3}
              value={form.overview_text}
              onChange={(e) => setForm({ ...form, overview_text: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.overviewKhLabel}
            </label>
            <textarea
              rows={3}
              value={form.overview_text_kh || ''}
              onChange={(e) => setForm({ ...form, overview_text_kh: e.target.value })}
              placeholder="ការពិពណ៌នាអំពីហាងជាភាសាខ្មែរ..."
              className="font-khmer w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.contactEmailLabel}
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.contactPhonesLabel}
            </label>
            <input
              type="text"
              value={form.contact_phones}
              onChange={(e) => setForm({ ...form, contact_phones: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            {t.openingHoursLabel}
          </label>
          <textarea
            rows={2}
            value={form.opening_hours}
            onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.locationEnLabel}
            </label>
            <textarea
              rows={3}
              value={form.location_text}
              onChange={(e) => setForm({ ...form, location_text: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {t.locationKhLabel}
            </label>
            <textarea
              rows={3}
              value={form.location_text_kh || ''}
              onChange={(e) => setForm({ ...form, location_text_kh: e.target.value })}
              placeholder="អាសយដ្ឋានហាងជាភាសាខ្មែរ..."
              className="font-khmer w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#F0F0F0] flex items-center justify-end gap-3">
        {savedToast && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <Check className="w-3.5 h-3.5" /> {t.adminSaved}
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="h-9 px-5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
        >
          {saving ? t.adminSaving : t.saveSettings}
        </button>
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/*                               Migration View                               */
/* -------------------------------------------------------------------------- */
export const MigrationView: React.FC<{
  supabaseConnected: boolean;
  supabaseStatus?: 'connected' | 'needs_migration' | 'local';
}> = ({ supabaseConnected, supabaseStatus }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const statusMessage =
    supabaseStatus === 'connected' || (supabaseConnected && !supabaseStatus)
      ? 'Connected directly to Supabase via @supabase/supabase-js.'
      : supabaseStatus === 'needs_migration'
        ? 'Supabase is connected, but the tables are missing. Run the SQL script below in your Supabase SQL Editor.'
        : 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment settings to connect Supabase.';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(SUPABASE_SQL_MIGRATION);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([SUPABASE_SQL_MIGRATION], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crossing-coffee-supabase-schema.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#171717]">{t.migrationTitle}</h3>
          <p className="text-xs text-[#737373] mt-0.5">{statusMessage}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3.5 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-semibold text-[#262626] flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.copied : t.copySql}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="h-9 px-3.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            {t.downloadSql}
          </button>
        </div>
      </div>

      <pre className="bg-[#171717] text-[#F5F5F5] rounded-xl p-5 text-[11px] leading-relaxed overflow-x-auto max-h-[520px] font-mono">
        {SUPABASE_SQL_MIGRATION}
      </pre>
    </div>
  );
};
