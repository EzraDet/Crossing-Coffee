import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Receipt, X } from 'lucide-react';
import {
  SUGAR_LEVELS,
  type AddOn,
  type CupSize,
  type Order,
  type Product,
  type SiteSettings,
  type SugarLevelOption,
} from '../types';
import { api, safeExternalUrl } from '../lib/api';
import { localizedName } from '../lib/translations';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductImage } from './ProductImage';
import { InvoiceModal } from './InvoiceModal';

interface ProductModalProps {
  product: Product | null;
  addOns: AddOn[];
  cupSizes?: CupSize[];
  sugarLevels?: SugarLevelOption[];
  settings: SiteSettings;
  onClose: () => void;
  onContactClick: () => void;
  onOrderPlaced?: (order: Order) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  addOns,
  cupSizes = [],
  sugarLevels = [],
  settings,
  onClose,
  onContactClick,
  onOrderPlaced,
}) => {
  const { lang, t, isKhmer } = useLanguage();
  const [selectedSugar, setSelectedSugar] = useState<string>('50%');
  const [selectedCupSizeId, setSelectedCupSizeId] = useState<string | null>(null);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showOrderForm, setShowOrderForm] = useState(false);

  // Quick order form state
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const activeCupSizes = cupSizes.filter((s) => s.is_active);
  const activeSugarLevels: { id: string; percentage: string; label: string }[] =
    sugarLevels.length > 0
      ? sugarLevels
          .filter((l) => l.is_active)
          .map((l) => ({
            id: l.id,
            percentage: l.percentage,
            label: lang === 'km' && l.label_kh ? l.label_kh : l.label_en,
          }))
      : SUGAR_LEVELS.map((pct) => ({ id: pct, percentage: pct, label: pct }));

  useEffect(() => {
    if (product) {
      const defaultSugar =
        activeSugarLevels.find((l) => l.percentage === '50%')?.percentage ||
        activeSugarLevels[0]?.percentage ||
        '50%';
      setSelectedSugar(defaultSugar);
      setSelectedCupSizeId(activeCupSizes[0]?.id || null);
      setSelectedAddOnIds([]);
      setNote('');
      setQuantity(1);
      setShowOrderForm(false);
      setCustomerName('');
      setPhoneNumber('');
      setAddress('');
      setErrorMsg(null);
      setConfirmedOrder(null);
      setShowInvoice(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  useEffect(() => {
    if (!product || showInvoice) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, showInvoice, onClose]);

  if (!product) return null;

  const displayTitle = localizedName(product, lang);
  const secondaryTitle =
    lang === 'en'
      ? product.name_kh && product.name_kh !== product.name_en
        ? product.name_kh
        : ''
      : product.name_en && product.name_en !== displayTitle
        ? product.name_en
        : '';
  const hasPromo =
    product.promotion_price !== null && product.promotion_price < product.price;
  const baseUnitPrice = hasPromo ? (product.promotion_price as number) : product.price;

  // Dynamic add-ons: filter active add-ons by product.add_on_ids if restricted
  const availableAddOns = addOns.filter((addon) => {
    if (!addon.is_active) return false;
    if (Array.isArray(product.add_on_ids) && product.add_on_ids.length > 0) {
      return product.add_on_ids.includes(addon.id);
    }
    return true;
  });

  const selectedAddOnItems =
    product.options_type === 'add_ons'
      ? availableAddOns.filter((a) => selectedAddOnIds.includes(a.id))
      : [];
  const selectedCupSize =
    product.options_type === 'sugar_level'
      ? activeCupSizes.find((s) => s.id === selectedCupSizeId) || null
      : null;
  const cupSizeExtra = selectedCupSize
    ? Number(selectedCupSize.extra_price || 0)
    : 0;
  const addOnsExtra = selectedAddOnItems.reduce(
    (sum, a) => sum + Number(a.extra_price || 0),
    0
  );
  const unitPrice = baseUnitPrice + cupSizeExtra + addOnsExtra;
  const totalPrice = unitPrice * quantity;

  const formatAddOnLabel = (addon: AddOn) => {
    const name = localizedName(addon, lang);
    const extra = Number(addon.extra_price || 0);
    return extra > 0 ? `${name} (+$${extra.toFixed(2)})` : name;
  };

  const toggleAddOn = (addonId: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((item) => item !== addonId)
        : [...prev, addonId]
    );
  };

  const buildOrderSummaryText = () => {
    const details: string[] = [
      `Order: ${product.name_en}${product.name_kh && product.name_kh !== product.name_en ? ` (${product.name_kh})` : ''}`,
      `Qty: ${quantity} x $${unitPrice.toFixed(2)} = $${totalPrice.toFixed(2)}`,
    ];
    if (product.options_type === 'sugar_level') {
      if (selectedCupSize) {
        const sizeLabel = selectedCupSize.short_code
          ? `${selectedCupSize.name_en} (${selectedCupSize.short_code})`
          : selectedCupSize.name_en;
        details.push(`Cup Size: ${sizeLabel}`);
      }
      details.push(`Sugar Level: ${selectedSugar}`);
    } else if (selectedAddOnItems.length > 0) {
      details.push(`Add On: ${selectedAddOnItems.map(formatAddOnLabel).join(', ')}`);
    }
    if (note.trim()) {
      details.push(`Note: ${note.trim()}`);
    }
    return details.join('\n');
  };

  const handleTelegramClick = () => {
    const base = safeExternalUrl(settings.telegram_link);
    const summary = encodeURIComponent(buildOrderSummaryText());
    if (base === '#') return;
    const separator = base.includes('?') ? '&' : '?';
    window.open(`${base}${separator}text=${summary}`, '_blank', 'noopener,noreferrer');
  };

  const handleMessengerClick = () => {
    const base = safeExternalUrl(settings.messenger_link);
    if (base === '#') return;
    window.open(base, '_blank', 'noopener,noreferrer');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim()) {
      setErrorMsg(t.errorNameRequired);
      return;
    }
    if (phoneNumber.trim().length < 4) {
      setErrorMsg(t.errorPhoneInvalid);
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.placeOrder({
        customer_name: customerName.trim(),
        phone_number: phoneNumber.trim(),
        address: address.trim(),
        note: note.trim(),
        product_id: product.id,
        quantity,
        selected_sugar:
          product.options_type === 'sugar_level' ? selectedSugar : null,
        selected_cup_size_id:
          product.options_type === 'sugar_level' ? selectedCupSizeId : null,
        selected_cup_size:
          product.options_type === 'sugar_level' && selectedCupSize
            ? selectedCupSize.short_code
              ? `${selectedCupSize.name_en} (${selectedCupSize.short_code})`
              : selectedCupSize.name_en
            : null,
        selected_add_on_ids:
          product.options_type === 'add_ons'
            ? selectedAddOnItems.map((a) => a.id)
            : [],
        selected_add_ons:
          product.options_type === 'add_ons'
            ? selectedAddOnItems.map((a) => localizedName(a, lang))
            : [],
      });
      setConfirmedOrder(order);
      setShowOrderForm(false);
      onOrderPlaced?.(order);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errorSubmitOrder);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="relative w-full max-w-[820px] max-h-[92vh] overflow-y-auto md:overflow-hidden bg-white rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeDialog}
          className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1E1815] shadow-sm hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373]"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Column */}
        <div className="relative bg-[#F5EFE8] min-h-[260px] md:min-h-[460px]">
          <ProductImage
            src={product.image_url}
            alt={displayTitle}
            fallbackType={product.options_type === 'add_ons' ? 'food' : 'drink'}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Details & Quick Order Controls */}
        <div className="flex flex-col justify-between p-6 md:p-7 max-h-[92vh] md:overflow-y-auto">
          <div>
            <div className="pr-8">
              <h2
                id="product-modal-title"
                className={`text-xl font-bold text-[#1E1815] tracking-tight leading-snug ${
                  isKhmer ? 'font-khmer' : ''
                }`}
              >
                {displayTitle}
              </h2>
              {secondaryTitle && (
                <p className="font-khmer text-sm font-medium text-[#6B5B51] mt-0.5">
                  {secondaryTitle}
                </p>
              )}
              <p className="text-xs text-[#7D6E64] mt-1">
                {isKhmer
                  ? t.defaultProductDesc
                  : product.description || t.defaultProductDesc}
              </p>
            </div>

            <div className="mt-3 pb-3 border-b border-[#EFE7DE] flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-bold text-[#D4A373]">
                ${unitPrice.toFixed(2)}
              </span>
              {hasPromo && (
                <span className="text-sm text-[#9A8B81] line-through">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>

            {/* Confirmation State */}
            {confirmedOrder ? (
              <div className="mt-5 rounded-xl border border-[#D4A373]/40 bg-[#FBF6F0] p-5 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="mt-2.5 text-base font-bold text-[#1E1815]">
                  {t.orderReceivedTitle}
                </h3>
                <p className="mt-1 text-xs text-[#6B5B51]">
                  {t.orderReceivedBody.replace('{name}', confirmedOrder.customer_name)}
                </p>
                <div className="mt-4 pt-3 border-t border-[#E8DFD5] text-left text-xs text-[#4B3E36] space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#7D6E64]">{t.orderIdLabel}</span>
                    <span className="font-mono font-semibold">
                      #{confirmedOrder.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6E64]">{t.itemLabel}</span>
                    <span className="font-medium font-khmer truncate max-w-[180px]">
                      {displayTitle} × {confirmedOrder.items[0]?.quantity}
                    </span>
                  </div>
                  {product.options_type === 'sugar_level' && selectedCupSize && (
                    <div className="flex justify-between">
                      <span className="text-[#7D6E64]">{t.customizeCupSizeLabel}</span>
                      <span className="font-medium font-khmer">
                        {localizedName(selectedCupSize, lang)}
                        {selectedCupSize.short_code ? ` (${selectedCupSize.short_code})` : ''}
                      </span>
                    </div>
                  )}
                  {product.options_type === 'sugar_level' && (
                    <div className="flex justify-between">
                      <span className="text-[#7D6E64]">{t.sugarLabel}</span>
                      <span className="font-medium">{selectedSugar}</span>
                    </div>
                  )}
                  {product.options_type === 'add_ons' && selectedAddOnItems.length > 0 && (
                    <div className="flex justify-between gap-3">
                      <span className="text-[#7D6E64] shrink-0">{t.addOn}</span>
                      <span className="font-khmer font-medium text-right">
                        {selectedAddOnItems.map(formatAddOnLabel).join(', ')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-[#E8DFD5] text-sm font-bold text-[#1E1815]">
                    <span>{t.total}</span>
                    <span>${confirmedOrder.total_amount.toFixed(2)}</span>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowInvoice(true)}
                    className="w-full py-2.5 rounded-lg bg-[#D4A373] text-[#1E1815] text-xs font-bold hover:bg-[#C3905E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>{t.invoiceViewReceiptBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-lg bg-[#1E1815] text-white text-xs font-semibold hover:bg-[#2C221E] transition-colors cursor-pointer"
                  >
                    {t.backToMenu}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Cup Sizes + Sugar Level or Khmer Add-Ons */}
                {product.options_type === 'sugar_level' ? (
                  <div className="mt-4 space-y-4">
                    {activeCupSizes.length > 0 && (
                      <div>
                        <p className="text-[11px] font-bold tracking-wider text-[#2C221E] uppercase mb-2">
                          {t.customizeCupSizeLabel}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {activeCupSizes.map((size) => {
                            const active = selectedCupSizeId === size.id;
                            const extra = Number(size.extra_price || 0);
                            return (
                              <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedCupSizeId(size.id)}
                                className={`h-9 px-3 rounded-md border text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] ${
                                  active
                                    ? 'bg-[#D4A373] border-[#D4A373] text-[#1E1815]'
                                    : 'bg-white border-[#E4D7C8] text-[#2C221E] hover:border-[#D4A373] hover:bg-[#FBF6F0]'
                                }`}
                              >
                                <span className="font-khmer">
                                  {localizedName(size, lang)}
                                  {size.short_code ? ` (${size.short_code})` : ''}
                                </span>
                                {extra > 0 && (
                                  <span
                                    className={`text-[11px] tabular-nums ${
                                      active ? 'text-[#1E1815]/80' : 'text-[#D4A373]'
                                    }`}
                                  >
                                    +${extra.toFixed(2)}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-[#2C221E] uppercase mb-2">
                        {t.sugarLevel}
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                        {activeSugarLevels.map((lvl) => {
                          const active = selectedSugar === lvl.percentage;
                          return (
                            <button
                              key={lvl.id}
                              type="button"
                              title={lvl.label}
                              onClick={() => setSelectedSugar(lvl.percentage)}
                              className={`h-9 rounded-md border text-xs font-bold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] ${
                                active
                                  ? 'bg-[#D4A373] border-[#D4A373] text-[#1E1815]'
                                  : 'bg-white border-[#E4D7C8] text-[#2C221E] hover:border-[#D4A373] hover:bg-[#FBF6F0]'
                              }`}
                            >
                              {lvl.percentage}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="text-[11px] font-bold tracking-wider text-[#2C221E] mb-2">
                      {t.addOn}
                    </p>
                    {availableAddOns.length === 0 ? (
                      <p className="text-xs text-[#9A8B81]">{t.noAddOnsForDish}</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {availableAddOns.map((addon) => {
                          const active = selectedAddOnIds.includes(addon.id);
                          const extra = Number(addon.extra_price || 0);
                          return (
                            <button
                              key={addon.id}
                              type="button"
                              onClick={() => toggleAddOn(addon.id)}
                              className={`font-khmer px-3.5 h-9 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] ${
                                active
                                  ? 'bg-[#D4A373] border-[#D4A373] text-[#1E1815]'
                                  : 'bg-white border-[#E4D7C8] text-[#2C221E] hover:border-[#D4A373] hover:bg-[#FBF6F0]'
                              }`}
                            >
                              <span>{localizedName(addon, lang)}</span>
                              {extra > 0 && (
                                <span
                                  className={`text-[11px] tabular-nums ${
                                    active ? 'text-[#1E1815]/80' : 'text-[#D4A373]'
                                  }`}
                                >
                                  +${extra.toFixed(2)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Note Input */}
                <div className="mt-4">
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.optionalNotePlaceholder}
                    className="w-full h-9 px-3 rounded-md border border-[#E4D7C8] text-xs text-[#1E1815] placeholder:text-[#A4968B] focus:outline-none focus:border-[#D4A373] focus:ring-1 focus:ring-[#D4A373]"
                  />
                </div>

                {/* Inline Quick Order Form Card */}
                {showOrderForm ? (
                  <form
                    onSubmit={handleSubmitOrder}
                    className="mt-4 rounded-xl border border-[#E8DFD5] bg-[#FFFCFA] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-xs font-bold text-[#1E1815]">{t.quantity}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="h-7 w-7 flex items-center justify-center rounded border border-[#E4D7C8] bg-white text-[#1E1815] hover:border-[#D4A373]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                          aria-label="Increase quantity"
                          className="h-7 w-7 flex items-center justify-center rounded border border-[#E4D7C8] bg-white text-[#1E1815] hover:border-[#D4A373]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.yourNamePlaceholder}
                      className="w-full h-9 px-3 rounded-md border border-[#E4D7C8] bg-white text-xs text-[#1E1815] placeholder:text-[#A4968B] focus:outline-none focus:border-[#D4A373]"
                    />
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full h-9 px-3 rounded-md border border-[#E4D7C8] bg-white text-xs text-[#1E1815] placeholder:text-[#A4968B] focus:outline-none focus:border-[#D4A373]"
                    />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.addressPlaceholder}
                      className="w-full h-9 px-3 rounded-md border border-[#E4D7C8] bg-white text-xs text-[#1E1815] placeholder:text-[#A4968B] focus:outline-none focus:border-[#D4A373]"
                    />

                    {errorMsg && (
                      <p className="text-[11px] font-medium text-red-600">{errorMsg}</p>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-3">
                      <div className="text-xs text-[#4B3E36] tabular-nums">
                        {t.total}{' '}
                        <span className="font-bold text-sm text-[#1E1815]">
                          ${totalPrice.toFixed(2)}
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 h-9 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        {submitting ? t.submitting : t.submitOrder}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1E1815]">{t.quantity}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="h-8 w-8 flex items-center justify-center rounded border border-[#E4D7C8] bg-white text-[#1E1815] hover:border-[#D4A373] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        aria-label="Increase quantity"
                        className="h-8 w-8 flex items-center justify-center rounded border border-[#E4D7C8] bg-white text-[#1E1815] hover:border-[#D4A373] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 2x2 Action Buttons Grid */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setShowOrderForm((open) => !open);
                    }}
                    className={`h-9 rounded-md text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap ${
                      showOrderForm
                        ? 'bg-[#111111] text-white hover:bg-[#2A2A2A]'
                        : 'bg-[#D4A373] text-white hover:bg-[#C3905E]'
                    }`}
                  >
                    {showOrderForm ? t.hideOrderForm : t.quickOrder}
                  </button>
                  <button
                    type="button"
                    onClick={handleTelegramClick}
                    className="h-9 rounded-md bg-[#D4A373] hover:bg-[#C3905E] text-white text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap"
                  >
                    {t.telegram}
                  </button>
                  <button
                    type="button"
                    onClick={handleMessengerClick}
                    className="h-9 rounded-md bg-[#D4A373] hover:bg-[#C3905E] text-white text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap"
                  >
                    {t.messenger}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onContactClick();
                    }}
                    className="h-9 rounded-md bg-[#D4A373] hover:bg-[#C3905E] text-white text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap"
                  >
                    {t.contact}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
    <InvoiceModal
      order={showInvoice ? confirmedOrder : null}
      settings={settings}
      onClose={() => setShowInvoice(false)}
    />
    </>
  );
};
