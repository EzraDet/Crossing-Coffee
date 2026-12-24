import React, { useState } from 'react';
import {
  AlertTriangle,
  Coffee,
  Droplets,
  Eye,
  EyeOff,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AddOn, CupSize, SugarLevelOption } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { localizedName } from '../../lib/translations';
import { AddOnsView } from './AdminViews';

type CustomizeSubTab = 'sizes' | 'sugar' | 'toppings';

interface CustomizeManagerViewProps {
  cupSizes: CupSize[];
  sugarLevels: SugarLevelOption[];
  addOns: AddOn[];
  tablesMissing: boolean;
  showSectionOnHome: boolean;
  onToggleShowSection: (show: boolean) => Promise<void>;
  onOpenMigration: () => void;
  // Cup Sizes CRUD
  onCreateCupSize: (payload: Omit<CupSize, 'id'>) => Promise<void>;
  onUpdateCupSize: (id: string, payload: Partial<Omit<CupSize, 'id'>>) => Promise<void>;
  onToggleCupSizeActive: (id: string, is_active: boolean) => Promise<void>;
  onDeleteCupSize: (id: string) => Promise<void>;
  // Sugar Levels CRUD
  onCreateSugarLevel: (payload: Omit<SugarLevelOption, 'id'>) => Promise<void>;
  onUpdateSugarLevel: (
    id: string,
    payload: Partial<Omit<SugarLevelOption, 'id'>>
  ) => Promise<void>;
  onToggleSugarLevelActive: (id: string, is_active: boolean) => Promise<void>;
  onDeleteSugarLevel: (id: string) => Promise<void>;
  // Add-Ons CRUD
  onCreateAddOn: (payload: Omit<AddOn, 'id'>) => Promise<void>;
  onUpdateAddOn: (id: string, payload: Partial<Omit<AddOn, 'id'>>) => Promise<void>;
  onToggleAddOnActive: (id: string, is_active: boolean) => Promise<void>;
  onDeleteAddOn: (id: string) => Promise<void>;
}

export const CustomizeManagerView: React.FC<CustomizeManagerViewProps> = ({
  cupSizes,
  sugarLevels,
  addOns,
  tablesMissing,
  showSectionOnHome,
  onToggleShowSection,
  onOpenMigration,
  onCreateCupSize,
  onUpdateCupSize,
  onToggleCupSizeActive,
  onDeleteCupSize,
  onCreateSugarLevel,
  onUpdateSugarLevel,
  onToggleSugarLevelActive,
  onDeleteSugarLevel,
  onCreateAddOn,
  onUpdateAddOn,
  onToggleAddOnActive,
  onDeleteAddOn,
}) => {
  const { t, lang } = useLanguage();
  const [subTab, setSubTab] = useState<CustomizeSubTab>('sizes');
  const [togglingHome, setTogglingHome] = useState(false);
  const [homeError, setHomeError] = useState<string | null>(null);

  // Cup Size Form State
  const [editingSizeId, setEditingSizeId] = useState<string | null>(null);
  const [sizeNameEn, setSizeNameEn] = useState('');
  const [sizeNameKh, setSizeNameKh] = useState('');
  const [sizeCode, setSizeCode] = useState('');
  const [sizeExtraPrice, setSizeExtraPrice] = useState('0.00');
  const [sizeOrder, setSizeOrder] = useState(String(cupSizes.length));
  const [sizeActive, setSizeActive] = useState(true);
  const [sizeSaving, setSizeSaving] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);

  // Sugar Level Form State
  const [editingSugarId, setEditingSugarId] = useState<string | null>(null);
  const [sugarLabelEn, setSugarLabelEn] = useState('');
  const [sugarLabelKh, setSugarLabelKh] = useState('');
  const [sugarPercent, setSugarPercent] = useState('');
  const [sugarOrder, setSugarOrder] = useState(String(sugarLevels.length));
  const [sugarActive, setSugarActive] = useState(true);
  const [sugarSaving, setSugarSaving] = useState(false);
  const [sugarError, setSugarError] = useState<string | null>(null);

  const resetSizeForm = () => {
    setEditingSizeId(null);
    setSizeNameEn('');
    setSizeNameKh('');
    setSizeCode('');
    setSizeExtraPrice('0.00');
    setSizeOrder(String(cupSizes.length));
    setSizeActive(true);
    setSizeError(null);
  };

  const resetSugarForm = () => {
    setEditingSugarId(null);
    setSugarLabelEn('');
    setSugarLabelKh('');
    setSugarPercent('');
    setSugarOrder(String(sugarLevels.length));
    setSugarActive(true);
    setSugarError(null);
  };

  const handleEditSize = (size: CupSize) => {
    setEditingSizeId(size.id);
    setSizeNameEn(size.name_en);
    setSizeNameKh(size.name_kh || '');
    setSizeCode(size.short_code || '');
    setSizeExtraPrice(Number(size.extra_price || 0).toFixed(2));
    setSizeOrder(String(size.sort_order));
    setSizeActive(size.is_active);
    setSizeError(null);
  };

  const handleEditSugar = (level: SugarLevelOption) => {
    setEditingSugarId(level.id);
    setSugarLabelEn(level.label_en);
    setSugarLabelKh(level.label_kh || '');
    setSugarPercent(level.percentage || '');
    setSugarOrder(String(level.sort_order));
    setSugarActive(level.is_active);
    setSugarError(null);
  };

  const handleToggleHomeSection = async () => {
    setHomeError(null);
    setTogglingHome(true);
    try {
      await onToggleShowSection(!showSectionOnHome);
    } catch (err) {
      setHomeError(
        err instanceof Error
          ? err.message
          : 'Unable to update Home page section visibility.'
      );
    } finally {
      setTogglingHome(false);
    }
  };

  const handleSubmitSize = async (e: React.FormEvent) => {
    e.preventDefault();
    setSizeError(null);
    const parsedExtra = Number(sizeExtraPrice);
    if (!sizeNameEn.trim()) {
      setSizeError(
        lang === 'km' ? 'សូមបញ្ចូលឈ្មោះភាសាអង់គ្លេស។' : 'English name is required.'
      );
      return;
    }
    if (!Number.isFinite(parsedExtra) || parsedExtra < 0) {
      setSizeError(
        lang === 'km'
          ? 'សូមបញ្ចូលតម្លៃបន្ថែមឱ្យបានត្រឹមត្រូវ។'
          : 'Enter a valid non-negative extra price.'
      );
      return;
    }
    setSizeSaving(true);
    try {
      const payload: Omit<CupSize, 'id'> = {
        name_en: sizeNameEn.trim(),
        name_kh: sizeNameKh.trim(),
        short_code: sizeCode.trim().toUpperCase(),
        extra_price: Number(parsedExtra.toFixed(2)),
        sort_order: Math.max(0, Math.round(Number(sizeOrder) || 0)),
        is_active: sizeActive,
      };
      if (editingSizeId) {
        await onUpdateCupSize(editingSizeId, payload);
      } else {
        await onCreateCupSize(payload);
      }
      resetSizeForm();
    } catch (err) {
      setSizeError(err instanceof Error ? err.message : 'Unable to save cup size.');
    } finally {
      setSizeSaving(false);
    }
  };

  const handleSubmitSugar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSugarError(null);
    if (!sugarLabelEn.trim() || !sugarPercent.trim()) {
      setSugarError(
        lang === 'km'
          ? 'សូមបញ្ចូលឈ្មោះ និងភាគរយ។'
          : 'English label and percentage are required.'
      );
      return;
    }
    setSugarSaving(true);
    try {
      const normalizedPercent = sugarPercent.trim().endsWith('%')
        ? sugarPercent.trim()
        : `${sugarPercent.trim()}%`;
      const payload: Omit<SugarLevelOption, 'id'> = {
        label_en: sugarLabelEn.trim(),
        label_kh: sugarLabelKh.trim(),
        percentage: normalizedPercent,
        sort_order: Math.max(0, Math.round(Number(sugarOrder) || 0)),
        is_active: sugarActive,
      };
      if (editingSugarId) {
        await onUpdateSugarLevel(editingSugarId, payload);
      } else {
        await onCreateSugarLevel(payload);
      }
      resetSugarForm();
    } catch (err) {
      setSugarError(
        err instanceof Error ? err.message : 'Unable to save sugar level.'
      );
    } finally {
      setSugarSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Home Page Section Visibility Toggle */}
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#171717]">
            {t.customizeHomeVisibilityTitle}
          </h2>
          <p className="text-xs text-[#737373] mt-0.5">
            {t.customizeHomeVisibilityDesc}
          </p>
          {homeError && (
            <p className="text-xs font-medium text-[#DC2626] mt-1.5">{homeError}</p>
          )}
        </div>
        <button
          type="button"
          disabled={togglingHome}
          onClick={() => void handleToggleHomeSection()}
          className={`h-9 px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 ${
            showSectionOnHome
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
          }`}
        >
          {showSectionOnHome ? (
            <Eye className="w-3.5 h-3.5" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
          <span>
            {showSectionOnHome ? t.customizeShowOnHome : t.customizeHideOnHome}
          </span>
        </button>
      </div>

      {/* Warning Banner if SQL migration not yet run */}
      {tablesMissing && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{t.customizeTablesMissing}</span>
          </div>
          <button
            type="button"
            onClick={onOpenMigration}
            className="h-8 px-3 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.tabMigration}
          </button>
        </div>
      )}

      {/* 3 Sub-Tabs: Cup Sizes | Sugar Levels | Toppings / Add-Ons */}
      <div className="flex items-center gap-1 p-1 bg-[#F2F2F2] rounded-xl w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setSubTab('sizes')}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            subTab === 'sizes'
              ? 'bg-white text-[#171717] shadow-xs'
              : 'text-[#525252] hover:text-[#171717]'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>{t.customizeTabSizes}</span>
          <span className="text-[11px] text-[#737373] tabular-nums">
            ({cupSizes.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('sugar')}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            subTab === 'sugar'
              ? 'bg-white text-[#171717] shadow-xs'
              : 'text-[#525252] hover:text-[#171717]'
          }`}
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>{t.customizeTabSugar}</span>
          <span className="text-[11px] text-[#737373] tabular-nums">
            ({sugarLevels.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('toppings')}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            subTab === 'toppings'
              ? 'bg-white text-[#171717] shadow-xs'
              : 'text-[#525252] hover:text-[#171717]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.customizeTabToppings}</span>
          <span className="text-[11px] text-[#737373] tabular-nums">
            ({addOns.length})
          </span>
        </button>
      </div>

      {/* TAB 1: CUP SIZES */}
      {subTab === 'sizes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
            {cupSizes.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#737373]">
                {t.customizeNoSizes}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                      <th className="py-3.5 px-5">{t.colName}</th>
                      <th className="py-3.5 px-4">{t.customizeShortCode}</th>
                      <th className="py-3.5 px-4 text-right">{t.colExtraPrice}</th>
                      <th className="py-3.5 px-4 text-right">{t.colOrder}</th>
                      <th className="py-3.5 px-4">{t.colVisibility}</th>
                      <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F2F2] text-xs">
                    {cupSizes.map((size) => {
                      const primaryName = localizedName(size, lang);
                      const secondaryName =
                        lang === 'km' ? size.name_en : size.name_kh;
                      const isFallback = size.id.startsWith('default-size-');
                      return (
                        <tr key={size.id} className="hover:bg-[#FAFAFA]">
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
                          <td className="py-3.5 px-4 font-mono font-bold text-[#171717]">
                            {size.short_code || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums font-medium text-[#171717]">
                            {Number(size.extra_price) > 0
                              ? `+$${Number(size.extra_price).toFixed(2)}`
                              : '$0.00'}
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums text-[#525252]">
                            {size.sort_order}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={isFallback}
                              onClick={() =>
                                onToggleCupSizeActive(size.id, !size.is_active)
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer ${
                                size.is_active
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                              }`}
                            >
                              {size.is_active ? (
                                <Eye className="w-3 h-3" />
                              ) : (
                                <EyeOff className="w-3 h-3" />
                              )}
                              {size.is_active ? t.statusActive : t.statusInactive}
                            </button>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isFallback}
                                onClick={() => handleEditSize(size)}
                                aria-label={`${t.adminEdit} ${size.name_en}`}
                                className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717] disabled:opacity-40 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isFallback}
                                onClick={async () => {
                                  try {
                                    await onDeleteCupSize(size.id);
                                    if (editingSizeId === size.id) resetSizeForm();
                                  } catch (err) {
                                    setSizeError(
                                      err instanceof Error
                                        ? err.message
                                        : 'Unable to delete cup size.'
                                    );
                                  }
                                }}
                                aria-label={`${t.adminDelete} ${size.name_en}`}
                                className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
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
            onSubmit={handleSubmitSize}
            className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
          >
            <h3 className="text-sm font-bold text-[#171717]">
              {editingSizeId ? t.customizeEditSize : t.customizeAddSize}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                {t.labelEnglishName}
              </label>
              <input
                type="text"
                required
                value={sizeNameEn}
                onChange={(e) => setSizeNameEn(e.target.value)}
                placeholder="e.g., Large"
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                {t.labelKhmerName}
              </label>
              <input
                type="text"
                value={sizeNameKh}
                onChange={(e) => setSizeNameKh(e.target.value)}
                placeholder="e.g., ទំហំធំ"
                className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.customizeShortCode}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={sizeCode}
                  onChange={(e) => setSizeCode(e.target.value.toUpperCase())}
                  placeholder="M / L"
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E5E5] text-xs font-mono uppercase focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.labelExtraPrice}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={sizeExtraPrice}
                  onChange={(e) => setSizeExtraPrice(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.colOrder}
                </label>
                <input
                  type="number"
                  min="0"
                  value={sizeOrder}
                  onChange={(e) => setSizeOrder(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sizeActive}
                onChange={(e) => setSizeActive(e.target.checked)}
                className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626] focus:ring-[#DC2626]"
              />
              <span className="text-xs font-medium text-[#262626]">
                {t.labelActiveToggle}
              </span>
            </label>

            {sizeError && (
              <p className="text-xs font-medium text-[#DC2626]">{sizeError}</p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={sizeSaving || tablesMissing}
                className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {sizeSaving
                  ? t.adminSaving
                  : editingSizeId
                    ? t.customizeSaveSize
                    : t.customizeAddSize}
              </button>
              {editingSizeId && (
                <button
                  type="button"
                  onClick={resetSizeForm}
                  className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  {t.adminCancel}
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: SUGAR LEVELS */}
      {subTab === 'sugar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
            {sugarLevels.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#737373]">
                {t.customizeNoSugar}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                      <th className="py-3.5 px-5">{t.colName}</th>
                      <th className="py-3.5 px-4 text-right">{t.customizePercentage}</th>
                      <th className="py-3.5 px-4 text-right">{t.colOrder}</th>
                      <th className="py-3.5 px-4">{t.colVisibility}</th>
                      <th className="py-3.5 px-5 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F2F2] text-xs">
                    {sugarLevels.map((lvl) => {
                      const primaryLabel =
                        lang === 'km' && lvl.label_kh
                          ? lvl.label_kh
                          : lvl.label_en;
                      const secondaryLabel =
                        lang === 'km' ? lvl.label_en : lvl.label_kh;
                      const isFallback = lvl.id.startsWith('default-sugar-');
                      return (
                        <tr key={lvl.id} className="hover:bg-[#FAFAFA]">
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-[#171717] font-khmer">
                              {primaryLabel}
                            </div>
                            {secondaryLabel && secondaryLabel !== primaryLabel && (
                              <div className="font-khmer text-[11px] text-[#737373] mt-0.5">
                                {secondaryLabel}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold tabular-nums text-[#171717]">
                            {lvl.percentage}
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums text-[#525252]">
                            {lvl.sort_order}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={isFallback}
                              onClick={() =>
                                onToggleSugarLevelActive(lvl.id, !lvl.is_active)
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer ${
                                lvl.is_active
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                              }`}
                            >
                              {lvl.is_active ? (
                                <Eye className="w-3 h-3" />
                              ) : (
                                <EyeOff className="w-3 h-3" />
                              )}
                              {lvl.is_active ? t.statusActive : t.statusInactive}
                            </button>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isFallback}
                                onClick={() => handleEditSugar(lvl)}
                                aria-label={`${t.adminEdit} ${lvl.label_en}`}
                                className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717] disabled:opacity-40 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isFallback}
                                onClick={async () => {
                                  try {
                                    await onDeleteSugarLevel(lvl.id);
                                    if (editingSugarId === lvl.id) resetSugarForm();
                                  } catch (err) {
                                    setSugarError(
                                      err instanceof Error
                                        ? err.message
                                        : 'Unable to delete sugar level.'
                                    );
                                  }
                                }}
                                aria-label={`${t.adminDelete} ${lvl.label_en}`}
                                className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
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
            onSubmit={handleSubmitSugar}
            className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
          >
            <h3 className="text-sm font-bold text-[#171717]">
              {editingSugarId ? t.customizeEditSugar : t.customizeAddSugar}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                {t.customizeLabelEn}
              </label>
              <input
                type="text"
                required
                value={sugarLabelEn}
                onChange={(e) => setSugarLabelEn(e.target.value)}
                placeholder="e.g., Less Sugar"
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                {t.customizeLabelKh}
              </label>
              <input
                type="text"
                value={sugarLabelKh}
                onChange={(e) => setSugarLabelKh(e.target.value)}
                placeholder="e.g., ផ្អែមតិច"
                className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#262626] mb-1">
                  {t.customizePercentage}
                </label>
                <input
                  type="text"
                  required
                  value={sugarPercent}
                  onChange={(e) => setSugarPercent(e.target.value)}
                  placeholder="e.g., 30%"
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
                  value={sugarOrder}
                  onChange={(e) => setSugarOrder(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sugarActive}
                onChange={(e) => setSugarActive(e.target.checked)}
                className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626] focus:ring-[#DC2626]"
              />
              <span className="text-xs font-medium text-[#262626]">
                {t.labelActiveToggle}
              </span>
            </label>

            {sugarError && (
              <p className="text-xs font-medium text-[#DC2626]">{sugarError}</p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={sugarSaving || tablesMissing}
                className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {sugarSaving
                  ? t.adminSaving
                  : editingSugarId
                    ? t.customizeSaveSugar
                    : t.customizeAddSugar}
              </button>
              {editingSugarId && (
                <button
                  type="button"
                  onClick={resetSugarForm}
                  className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  {t.adminCancel}
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: TOPPINGS / ADD-ONS */}
      {subTab === 'toppings' && (
        <AddOnsView
          addOns={addOns}
          onCreate={onCreateAddOn}
          onUpdate={onUpdateAddOn}
          onToggleActive={onToggleAddOnActive}
          onDelete={onDeleteAddOn}
        />
      )}
    </div>
  );
};
