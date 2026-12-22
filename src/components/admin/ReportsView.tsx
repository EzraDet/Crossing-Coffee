import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  FileSpreadsheet,
} from 'lucide-react';
import type { Order, OrderStatus } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface ReportsViewProps {
  orders: Order[];
}

type DatePreset = 'today' | 'last7' | 'thisMonth' | 'lastMonth' | 'custom';
type SortField =
  | 'date'
  | 'totalOrders'
  | 'validOrders'
  | 'cancelledOrders'
  | 'itemsSold'
  | 'revenue';

interface DailyBreakdownRow {
  date: string;
  totalOrders: number;
  validOrders: number;
  cancelledOrders: number;
  itemsSold: number;
  revenue: number;
}

function toLocalDateKey(input: Date | string): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPresetRange(preset: Exclude<DatePreset, 'custom'>): {
  from: string;
  to: string;
} {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (preset) {
    case 'today': {
      const key = toLocalDateKey(today);
      return { from: key, to: key };
    }
    case 'last7': {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      return { from: toLocalDateKey(start), to: toLocalDateKey(today) };
    }
    case 'thisMonth': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { from: toLocalDateKey(start), to: toLocalDateKey(end) };
    }
    case 'lastMonth': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth(), 0);
      return { from: toLocalDateKey(start), to: toLocalDateKey(end) };
    }
  }
}

// Neutralize spreadsheet formula prefixes in untrusted text fields
function safeExcelText(value: unknown): string {
  const str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ orders }) => {
  const { t, lang } = useLanguage();
  const initialRange = useMemo(() => getPresetRange('thisMonth'), []);

  const [preset, setPreset] = useState<DatePreset>('thisMonth');
  const [fromDate, setFromDate] = useState<string>(initialRange.from);
  const [toDate, setToDate] = useState<string>(initialRange.to);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const applyPreset = (nextPreset: Exclude<DatePreset, 'custom'>) => {
    const range = getPresetRange(nextPreset);
    setPreset(nextPreset);
    setFromDate(range.from);
    setToDate(range.to);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'date' ? 'desc' : 'desc');
    }
  };

  const filteredOrders = useMemo(() => {
    const startKey = fromDate <= toDate ? fromDate : toDate;
    const endKey = fromDate <= toDate ? toDate : fromDate;
    return orders.filter((order) => {
      const key = toLocalDateKey(order.created_at);
      if (!key) return false;
      if (startKey && key < startKey) return false;
      if (endKey && key > endKey) return false;
      return true;
    });
  }, [orders, fromDate, toDate]);

  const dailyRows = useMemo<DailyBreakdownRow[]>(() => {
    const grouped = new Map<string, DailyBreakdownRow>();

    for (const order of filteredOrders) {
      const key = toLocalDateKey(order.created_at);
      if (!key) continue;

      let row = grouped.get(key);
      if (!row) {
        row = {
          date: key,
          totalOrders: 0,
          validOrders: 0,
          cancelledOrders: 0,
          itemsSold: 0,
          revenue: 0,
        };
        grouped.set(key, row);
      }

      row.totalOrders += 1;
      if (order.status === 'cancelled') {
        row.cancelledOrders += 1;
      } else {
        row.validOrders += 1;
        row.revenue += Number(order.total_amount || 0);
        const qtySum = Array.isArray(order.items)
          ? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
          : 0;
        row.itemsSold += qtySum;
      }
    }

    const list = Array.from(grouped.values()).map((r) => ({
      ...r,
      revenue: Number(r.revenue.toFixed(2)),
    }));

    list.sort((a, b) => {
      const mult = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'date') {
        return a.date.localeCompare(b.date) * mult;
      }
      return (a[sortField] - b[sortField]) * mult;
    });

    return list;
  }, [filteredOrders, sortField, sortDir]);

  const totals = useMemo(() => {
    return dailyRows.reduce(
      (acc, r) => ({
        totalOrders: acc.totalOrders + r.totalOrders,
        validOrders: acc.validOrders + r.validOrders,
        cancelledOrders: acc.cancelledOrders + r.cancelledOrders,
        itemsSold: acc.itemsSold + r.itemsSold,
        revenue: Number((acc.revenue + r.revenue).toFixed(2)),
      }),
      {
        totalOrders: 0,
        validOrders: 0,
        cancelledOrders: 0,
        itemsSold: 0,
        revenue: 0,
      }
    );
  }, [dailyRows]);

  const statusText = (status: OrderStatus): string => {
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

  const handleExportExcel = () => {
    const startKey = fromDate <= toDate ? fromDate : toDate;
    const endKey = fromDate <= toDate ? toDate : fromDate;

    // Sheet 1: Daily Summary (always sorted chronologically ascending for reporting clarity)
    const chronoRows = [...dailyRows].sort((a, b) => a.date.localeCompare(b.date));
    const summaryData: Record<string, string | number>[] = chronoRows.map((row) => ({
      Date: row.date,
      'Total Orders': row.totalOrders,
      'Completed Orders': row.validOrders,
      'Cancelled Orders': row.cancelledOrders,
      'Items Sold': row.itemsSold,
      'Revenue ($)': Number(row.revenue.toFixed(2)),
    }));
    summaryData.push({
      Date: 'GRAND TOTAL',
      'Total Orders': totals.totalOrders,
      'Completed Orders': totals.validOrders,
      'Cancelled Orders': totals.cancelledOrders,
      'Items Sold': totals.itemsSold,
      'Revenue ($)': Number(totals.revenue.toFixed(2)),
    });

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    summarySheet['!cols'] = [
      { wch: 15 },
      { wch: 14 },
      { wch: 18 },
      { wch: 18 },
      { wch: 13 },
      { wch: 14 },
    ];

    // Sheet 2: Individual Order Details
    const detailData = [...filteredOrders]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .map((order) => {
        const itemsSummary = (order.items || [])
          .map((item) => {
            const name =
              lang === 'km' && item.product_name_kh
                ? item.product_name_kh
                : item.product_name;
            const opts: string[] = [];
            if (item.option_type === 'sugar_level' && item.selected_sugar) {
              opts.push(`Sugar ${item.selected_sugar}`);
            } else if (
              Array.isArray(item.selected_add_ons) &&
              item.selected_add_ons.length > 0
            ) {
              opts.push(`Add-On: ${item.selected_add_ons.join(', ')}`);
            }
            const optText = opts.length > 0 ? ` (${opts.join('; ')})` : '';
            return `${name} x${item.quantity}${optText}`;
          })
          .join(' | ');

        return {
          'Order ID': `#${order.id.slice(0, 8).toUpperCase()}`,
          'Date/Time': new Date(order.created_at).toLocaleString(),
          'Customer Name': safeExcelText(order.customer_name),
          Phone: safeExcelText(order.phone_number),
          'Items Ordered': safeExcelText(itemsSummary),
          'Total Amount ($)': Number(Number(order.total_amount || 0).toFixed(2)),
          Status: statusText(order.status),
        };
      });

    const detailSheet = XLSX.utils.json_to_sheet(
      detailData.length > 0
        ? detailData
        : [
            {
              'Order ID': '',
              'Date/Time': '',
              'Customer Name': 'No orders in selected date range',
              Phone: '',
              'Items Ordered': '',
              'Total Amount ($)': 0,
              Status: '',
            },
          ]
    );
    detailSheet['!cols'] = [
      { wch: 14 },
      { wch: 22 },
      { wch: 22 },
      { wch: 16 },
      { wch: 46 },
      { wch: 16 },
      { wch: 14 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Daily Summary');
    XLSX.utils.book_append_sheet(workbook, detailSheet, 'Order Details');

    XLSX.writeFile(
      workbook,
      `Crossing-Coffee-Sales-Report-${startKey}-to-${endKey}.xlsx`
    );
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-[#A3A3A3] shrink-0" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#DC2626] shrink-0" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#DC2626] shrink-0" />
    );
  };

  const presetButtons: { id: Exclude<DatePreset, 'custom'>; label: string }[] = [
    { id: 'today', label: t.reportPresetToday },
    { id: 'last7', label: t.reportPresetLast7 },
    { id: 'thisMonth', label: t.reportPresetThisMonth },
    { id: 'lastMonth', label: t.reportPresetLastMonth },
  ];

  return (
    <div className="space-y-5">
      {/* Date Filter Bar & Export Action */}
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Quick Preset Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {presetButtons.map((btn) => {
              const active = preset === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => applyPreset(btn.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#171717] text-white'
                      : 'bg-[#F5F5F5] text-[#525252] hover:bg-[#EAEAEA] hover:text-[#171717]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Prominent Green Export Excel Button */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>{t.reportExportExcel}</span>
          </button>
        </div>

        {/* Custom Date Range Picker */}
        <div className="pt-3 border-t border-[#F2F2F2] flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#525252]">
            <Calendar className="w-3.5 h-3.5 text-[#737373]" />
            <span>{t.reportCustomRange}</span>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#525252]">
            <span className="font-medium whitespace-nowrap">{t.reportFromDate}</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPreset('custom');
              }}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs text-[#171717] focus:outline-none focus:border-[#171717] tabular-nums"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-[#525252]">
            <span className="font-medium whitespace-nowrap">{t.reportToDate}</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPreset('custom');
              }}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs text-[#171717] focus:outline-none focus:border-[#171717] tabular-nums"
            />
          </label>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
          <p className="text-xs font-medium text-[#737373]">{t.reportTotalRevenue}</p>
          <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
            ${totals.revenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
          <p className="text-xs font-medium text-[#737373]">{t.reportTotalOrders}</p>
          <p className="mt-2 text-2xl font-bold text-[#171717] tabular-nums">
            {totals.totalOrders}
          </p>
        </div>
        <div className="bg-white border border-[#EAEAEA] rounded-xl p-5">
          <p className="text-xs font-medium text-[#737373]">{t.reportCompletedOrders}</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {totals.validOrders}
          </p>
        </div>
        <div className="bg-red-50/70 border border-red-200 rounded-xl p-5">
          <p className="text-xs font-medium text-[#B91C1C]">{t.reportCancelledOrders}</p>
          <p className="mt-2 text-2xl font-bold text-[#DC2626] tabular-nums">
            {totals.cancelledOrders}
          </p>
        </div>
      </div>

      {/* Daily Sales Breakdown Table */}
      <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F2F2F2] flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#171717]">{t.reportDailyBreakdownTitle}</h2>
          <span className="text-[11px] font-medium text-[#737373] tabular-nums">
            {fromDate} → {toDate}
          </span>
        </div>

        {dailyRows.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#737373]">
            {t.reportNoData}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373] bg-[#FAFAFA]">
                  <th className="py-3.5 px-5">
                    <button
                      type="button"
                      onClick={() => handleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer"
                    >
                      <span>{t.reportColDate}</span>
                      {renderSortIcon('date')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('totalOrders')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer ml-auto"
                    >
                      <span>{t.reportColTotalOrders}</span>
                      {renderSortIcon('totalOrders')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('validOrders')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer ml-auto"
                    >
                      <span>{t.reportColValidOrders}</span>
                      {renderSortIcon('validOrders')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('cancelledOrders')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer ml-auto"
                    >
                      <span>{t.reportColCancelledOrders}</span>
                      {renderSortIcon('cancelledOrders')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('itemsSold')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer ml-auto"
                    >
                      <span>{t.reportColItemsSold}</span>
                      {renderSortIcon('itemsSold')}
                    </button>
                  </th>
                  <th className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('revenue')}
                      className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer ml-auto"
                    >
                      <span>{t.reportColRevenue}</span>
                      {renderSortIcon('revenue')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F2] text-xs">
                {dailyRows.map((row) => (
                  <tr key={row.date} className="hover:bg-[#FAFAFA] transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-[#171717] tabular-nums whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#262626]">
                      {row.totalOrders}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium text-emerald-700">
                      {row.validOrders}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <span
                        className={
                          row.cancelledOrders > 0
                            ? 'font-semibold text-[#DC2626]'
                            : 'text-[#A3A3A3]'
                        }
                      >
                        {row.cancelledOrders}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#262626]">
                      {row.itemsSold}
                    </td>
                    <td className="py-3.5 px-5 text-right tabular-nums font-bold text-[#171717]">
                      ${row.revenue.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#171717]/15 bg-[#FAFAFA] text-xs font-bold text-[#171717]">
                  <td className="py-4 px-5">{t.reportGrandTotal}</td>
                  <td className="py-4 px-4 text-right tabular-nums">{totals.totalOrders}</td>
                  <td className="py-4 px-4 text-right tabular-nums text-emerald-700">
                    {totals.validOrders}
                  </td>
                  <td className="py-4 px-4 text-right tabular-nums text-[#DC2626]">
                    {totals.cancelledOrders}
                  </td>
                  <td className="py-4 px-4 text-right tabular-nums">{totals.itemsSold}</td>
                  <td className="py-4 px-5 text-right tabular-nums text-sm">
                    ${totals.revenue.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
