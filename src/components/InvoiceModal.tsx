import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, Loader2, Printer, X } from 'lucide-react';
import type { Order, OrderStatus, SiteSettings } from '../types';
import { api } from '../lib/api';
import { useLanguage } from '../contexts/LanguageContext';

interface InvoiceModalProps {
  order: Order | null;
  settings?: SiteSettings | null;
  onClose: () => void;
}

const KHR_EXCHANGE_RATE = 4100;

const STATUS_BADGE_COLORS: Record<OrderStatus, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  preparing: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  completed: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
  cancelled: { bg: '#F5F5F5', color: '#525252', border: '#D4D4D4' },
};

function formatShortInvoiceId(id: string): string {
  return `INV-${id.slice(0, 8).toUpperCase()}`;
}

function formatKhr(usd: number): string {
  const riel = Math.round((usd * KHR_EXCHANGE_RATE) / 100) * 100;
  return `${riel.toLocaleString('en-US')} ៛`;
}

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  order,
  settings: settingsProp,
  onClose,
}) => {
  const { t, lang } = useLanguage();
  const invoiceRef = useRef<HTMLDivElement | null>(null);
  const [liveSettings, setLiveSettings] = useState<SiteSettings | null>(
    settingsProp ?? null
  );
  const [logoFailed, setLogoFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    setLogoFailed(false);
  }, [settingsProp?.logo_url, liveSettings?.logo_url]);

  useEffect(() => {
    if (!order) return;
    setPdfError(null);
    if (settingsProp) {
      setLiveSettings(settingsProp);
    }
    let active = true;
    api
      .getAdminSettings()
      .then((fresh) => {
        if (active && fresh) setLiveSettings(fresh);
      })
      .catch(() => {
        // Keep passed settings prop when anonymous or offline
      });
    return () => {
      active = false;
    };
  }, [order, settingsProp]);

  useEffect(() => {
    if (!order) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [order, onClose]);

  if (!order) return null;

  const shopName = liveSettings?.shop_name || 'CROSSING COFFEE';
  const shopLogo = !logoFailed ? liveSettings?.logo_url || '' : '';
  const shopAddress =
    (lang === 'km' && liveSettings?.location_text_kh
      ? liveSettings.location_text_kh
      : liveSettings?.location_text) || 'Crossing Coffee, Cambodia';
  const shopAddressLine = shopAddress.split('\n').slice(0, 2).join(', ');
  const shopPhone = liveSettings?.contact_phones || '';

  const invoiceCode = formatShortInvoiceId(order.id);
  const totalUsd = Number(order.total_amount || 0);
  const statusColors = STATUS_BADGE_COLORS[order.status] || STATUS_BADGE_COLORS.pending;

  const statusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'pending':
        return t.orderPending;
      case 'preparing':
        return t.orderPreparing;
      case 'completed':
        return t.orderCompleted;
      case 'cancelled':
        return t.orderCancelled;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    const node = invoiceRef.current;
    if (!node) return;
    setDownloading(true);
    setPdfError(null);
    try {
      // Ensure Kantumruy Pro and web fonts finish loading so Khmer glyphs shape properly
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const canvas = await html2canvas(node, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a6',
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // 105mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 148mm

      let renderWidth = pageWidth;
      let renderHeight = (canvas.height * renderWidth) / canvas.width;

      // Fit cleanly on a single A6 sheet if slightly taller than 148mm
      if (renderHeight > pageHeight) {
        const scaleRatio = pageHeight / renderHeight;
        renderWidth = renderWidth * scaleRatio;
        renderHeight = pageHeight;
      }

      const offsetX = (pageWidth - renderWidth) / 2;
      pdf.addImage(imgData, 'PNG', offsetX, 0, renderWidth, renderHeight, undefined, 'FAST');
      pdf.save(`Invoice-${invoiceCode}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setPdfError(t.invoicePdfError);
    } finally {
      setDownloading(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4 overflow-y-auto print:bg-transparent print:p-0 print:block"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.invoicePreviewLabel}
    >
      <div
        className="relative flex flex-col items-center gap-3 max-h-[96vh] my-auto print:block print:max-h-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Toolbar (Hidden when printing) */}
        <div className="print:hidden w-full max-w-[105mm] bg-[#1E1815] text-white rounded-xl px-3.5 py-2.5 shadow-xl flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-wide text-[#E8DFD5] truncate">
            {t.invoicePreviewLabel}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeDialog}
            className="h-7 w-7 rounded-full flex items-center justify-center text-white/75 hover:bg-white/15 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable A6 Receipt Sheet (105mm x 148mm) */}
        {/* Note: Uses explicit hex inline colors so html2canvas renders accurately without Tailwind v4 oklch() parse errors */}
        <div className="overflow-y-auto max-h-[70vh] rounded-lg shadow-2xl print:overflow-visible print:max-h-none print:shadow-none print:rounded-none">
          <div
            ref={invoiceRef}
            id="a6-invoice-print-area"
            style={{
              width: '105mm',
              minHeight: '148mm',
              padding: '6.5mm 6mm 6mm',
              backgroundColor: '#FFFFFF',
              color: '#1E1815',
              fontFamily: '"Kantumruy Pro", "Plus Jakarta Sans", sans-serif',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              {/* Shop Header */}
              <div style={{ textAlign: 'center', paddingBottom: '3.5mm' }}>
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt={shopName}
                    crossOrigin="anonymous"
                    onError={() => setLogoFailed(true)}
                    style={{
                      width: '14mm',
                      height: '14mm',
                      borderRadius: '9999px',
                      objectFit: 'cover',
                      margin: '0 auto 2mm',
                      display: 'block',
                      border: '1px solid #E8DFD5',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '12mm',
                      height: '12mm',
                      borderRadius: '9999px',
                      backgroundColor: '#1E1815',
                      color: '#D4A373',
                      fontSize: '11px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 2mm',
                      letterSpacing: '0.04em',
                    }}
                  >
                    CC
                  </div>
                )}

                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: '#1E1815',
                    textTransform: 'uppercase',
                    lineHeight: 1.25,
                  }}
                >
                  {shopName}
                </div>

                {shopAddressLine && (
                  <div
                    style={{
                      fontSize: '8.5px',
                      color: '#5C4F47',
                      marginTop: '1mm',
                      lineHeight: 1.35,
                    }}
                  >
                    {shopAddressLine}
                  </div>
                )}

                {shopPhone && (
                  <div
                    style={{
                      fontSize: '8.5px',
                      color: '#5C4F47',
                      marginTop: '0.6mm',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    Tel: {shopPhone}
                  </div>
                )}

                <div
                  style={{
                    marginTop: '2.5mm',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: '#8C6239',
                  }}
                >
                  {t.invoiceTitle}
                </div>
              </div>

              {/* Dashed Divider */}
              <div style={{ borderTop: '1px dashed #C7B9AC', margin: '1.5mm 0 2.5mm' }} />

              {/* Order Metadata */}
              <div
                style={{
                  fontSize: '9px',
                  lineHeight: 1.5,
                  color: '#2C221E',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ color: '#7D6E64' }}>{t.invoiceIdLabel}:</span>
                  <span style={{ fontWeight: 700, fontFamily: 'ui-monospace, monospace' }}>
                    #{invoiceCode}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ color: '#7D6E64' }}>{t.invoiceDateLabel}:</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {formatOrderDate(order.created_at)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ color: '#7D6E64' }}>{t.invoiceCustomerLabel}:</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>
                    {order.customer_name}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ color: '#7D6E64' }}>{t.invoicePhoneLabel}:</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>{order.phone_number}</span>
                </div>
                {order.address && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ color: '#7D6E64', flexShrink: 0 }}>
                      {t.invoiceAddressLabel}:
                    </span>
                    <span style={{ textAlign: 'right', wordBreak: 'break-word' }}>
                      {order.address}
                    </span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '1mm',
                  }}
                >
                  <span style={{ color: '#7D6E64' }}>{t.invoiceStatusLabel}:</span>
                  <span
                    style={{
                      fontSize: '8px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      backgroundColor: statusColors.bg,
                      color: statusColors.color,
                      border: `1px solid ${statusColors.border}`,
                    }}
                  >
                    {statusLabel(order.status)}
                  </span>
                </div>
              </div>

              {/* Dashed Divider */}
              <div style={{ borderTop: '1px dashed #C7B9AC', margin: '2.5mm 0 2mm' }} />

              {/* Itemized Table */}
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '8.8px',
                  color: '#1E1815',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: '1px solid #1E1815',
                      fontSize: '8px',
                      fontWeight: 700,
                      color: '#5C4F47',
                      textTransform: 'uppercase',
                    }}
                  >
                    <th style={{ textAlign: 'left', padding: '1.2mm 0' }}>
                      {t.invoiceColItem}
                    </th>
                    <th style={{ textAlign: 'center', padding: '1.2mm 2px', width: '10mm' }}>
                      {t.invoiceColQty}
                    </th>
                    <th style={{ textAlign: 'right', padding: '1.2mm 2px', width: '15mm' }}>
                      {t.invoiceColPrice}
                    </th>
                    <th style={{ textAlign: 'right', padding: '1.2mm 0', width: '16mm' }}>
                      {t.invoiceColSubtotal}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, idx) => {
                    const qty = Number(item.quantity || 1);
                    const unit = Number(item.unit_price || 0);
                    const subtotal = qty * unit;
                    const primaryName =
                      lang === 'km' && item.product_name_kh
                        ? item.product_name_kh
                        : item.product_name;
                    const secondaryName =
                      item.product_name_kh && item.product_name_kh !== primaryName
                        ? item.product_name_kh
                        : item.product_name !== primaryName
                          ? item.product_name
                          : '';

                    return (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px dotted #E8DFD5',
                          verticalAlign: 'top',
                        }}
                      >
                        <td style={{ padding: '2mm 4px 2mm 0' }}>
                          <div style={{ fontWeight: 700, lineHeight: 1.3 }}>
                            {primaryName}
                          </div>
                          {secondaryName && (
                            <div
                              style={{
                                fontSize: '7.8px',
                                color: '#6B5B51',
                                lineHeight: 1.25,
                              }}
                            >
                              {secondaryName}
                            </div>
                          )}
                          {item.option_type === 'sugar_level' && item.selected_cup_size && (
                            <div
                              style={{
                                fontSize: '7.8px',
                                color: '#7D6E64',
                                marginTop: '0.5mm',
                              }}
                            >
                              {t.customizeCupSizeLabel}: {item.selected_cup_size}
                            </div>
                          )}
                          {item.option_type === 'sugar_level' && item.selected_sugar && (
                            <div
                              style={{
                                fontSize: '7.8px',
                                color: '#7D6E64',
                                marginTop: '0.5mm',
                              }}
                            >
                              {t.sugarLabel}: {item.selected_sugar}
                            </div>
                          )}
                          {item.option_type === 'add_ons' &&
                            item.selected_add_ons &&
                            item.selected_add_ons.length > 0 && (
                              <div
                                style={{
                                  fontSize: '7.8px',
                                  color: '#7D6E64',
                                  marginTop: '0.5mm',
                                }}
                              >
                                {t.addOn}: {item.selected_add_ons.join(', ')}
                              </div>
                            )}
                        </td>
                        <td
                          style={{
                            padding: '2mm 2px',
                            textAlign: 'center',
                            fontVariantNumeric: 'tabular-nums',
                            fontWeight: 600,
                          }}
                        >
                          {qty}
                        </td>
                        <td
                          style={{
                            padding: '2mm 2px',
                            textAlign: 'right',
                            fontVariantNumeric: 'tabular-nums',
                            color: '#5C4F47',
                          }}
                        >
                          ${unit.toFixed(2)}
                        </td>
                        <td
                          style={{
                            padding: '2mm 0',
                            textAlign: 'right',
                            fontVariantNumeric: 'tabular-nums',
                            fontWeight: 700,
                          }}
                        >
                          ${subtotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Optional Customer Note */}
              {order.note && (
                <div
                  style={{
                    marginTop: '2.5mm',
                    padding: '2mm 2.5mm',
                    backgroundColor: '#FBF6F0',
                    border: '1px solid #E8DFD5',
                    borderRadius: '4px',
                    fontSize: '8.2px',
                    color: '#4B3E36',
                    lineHeight: 1.4,
                  }}
                >
                  <strong style={{ color: '#1E1815' }}>{t.invoiceNoteLabel}:</strong>{' '}
                  {order.note}
                </div>
              )}
            </div>

            {/* Totals & Bilingual Footer */}
            <div style={{ marginTop: '4mm' }}>
              <div style={{ borderTop: '1.5px solid #1E1815', paddingTop: '2.5mm' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                  }}
                >
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                      color: '#1E1815',
                    }}
                  >
                    {t.invoiceGrandTotal}
                  </span>
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 800,
                      color: '#1E1815',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    ${totalUsd.toFixed(2)}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginTop: '0.8mm',
                    fontSize: '8.5px',
                    color: '#6B5B51',
                  }}
                >
                  <span>{t.invoiceKhrApprox}</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                    ≈ {formatKhr(totalUsd)}
                  </span>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px dashed #C7B9AC',
                  marginTop: '3.5mm',
                  paddingTop: '3mm',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#1E1815' }}>
                  Thank you for your order!
                </div>
                <div style={{ fontSize: '8.5px', color: '#6B5B51', marginTop: '0.8mm' }}>
                  សូមអរគុណសម្រាប់ការគាំទ្រ!
                </div>
                <div
                  style={{
                    fontSize: '7.2px',
                    color: '#9A8B81',
                    marginTop: '1.8mm',
                    letterSpacing: '0.04em',
                  }}
                >
                  #{invoiceCode} · {shopName}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Print & Download Actions (Hidden when printing) */}
        <div className="print:hidden w-full max-w-[105mm] space-y-2">
          {pdfError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[11px] font-medium text-[#DC2626] text-center">
              {pdfError}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="h-10 rounded-lg bg-[#1E1815] hover:bg-[#2C221E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t.invoicePrintBtn}</span>
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="h-10 rounded-lg bg-[#D4A373] hover:bg-[#C3905E] disabled:opacity-65 text-[#1E1815] text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.invoiceGeneratingPdf}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{t.invoiceDownloadPdfBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
