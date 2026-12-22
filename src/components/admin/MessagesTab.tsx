import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Inbox,
  Mail,
  MailOpen,
  Phone,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type { ContactMessage } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

type MessageFilter = 'all' | 'unread' | 'read';

interface MessagesTabProps {
  messages: ContactMessage[];
  tableMissing: boolean;
  onToggleRead: (id: string, is_read: boolean) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function buildTelegramPhoneUrl(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[^0-9+]/g, '');
  if (!digits || digits.length < 6) return null;
  const normalized = digits.startsWith('+')
    ? digits
    : digits.startsWith('0')
      ? `+855${digits.slice(1)}`
      : `+${digits}`;
  return `https://t.me/${normalized}`;
}

export const MessagesTab: React.FC<MessagesTabProps> = ({
  messages,
  tableMissing,
  onToggleRead,
  onMarkAllRead,
  onDelete,
}) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<MessageFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  );
  const readCount = messages.length - unreadCount;

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && m.is_read) return false;
      if (filter === 'read' && !m.is_read) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, searchQuery]);

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) || null,
    [messages, selectedId]
  );

  // If the selected message was deleted, clear selection cleanly
  useEffect(() => {
    if (selectedId && !messages.some((m) => m.id === selectedId)) {
      setSelectedId(null);
      setMobileModalOpen(false);
      setConfirmDeleteId(null);
    }
  }, [messages, selectedId]);

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const handleOpenMessage = async (msg: ContactMessage) => {
    setSelectedId(msg.id);
    setConfirmDeleteId(null);
    setMobileModalOpen(true);

    if (!msg.is_read) {
      setBusyId(msg.id);
      try {
        await onToggleRead(msg.id, true);
      } finally {
        setBusyId(null);
      }
    }
  };

  const handleCopyPhone = async (e: React.MouseEvent, msg: ContactMessage) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(msg.phone);
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === msg.id ? null : curr));
      }, 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleToggleReadClick = async (
    e: React.MouseEvent | null,
    msg: ContactMessage
  ) => {
    e?.stopPropagation();
    setBusyId(msg.id);
    try {
      await onToggleRead(msg.id, !msg.is_read);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setMarkingAll(true);
    try {
      await onMarkAllRead();
    } finally {
      setMarkingAll(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setBusyId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
      if (selectedId === id) {
        setSelectedId(null);
        setMobileModalOpen(false);
      }
    } finally {
      setBusyId(null);
    }
  };

  const renderDetailContent = (msg: ContactMessage) => {
    const telegramUrl = buildTelegramPhoneUrl(msg.phone);
    const isConfirming = confirmDeleteId === msg.id;

    return (
      <div className="flex flex-col h-full">
        <div className="pb-4 border-b border-[#F2F2F2] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-[#171717] break-words">
                {msg.full_name}
              </h3>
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

            <div className="mt-2 flex items-center gap-4 text-xs text-[#525252] flex-wrap">
              <a
                href={`tel:${msg.phone}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#171717] hover:text-[#DC2626] tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{msg.phone}</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-[#737373]">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimestamp(msg.created_at)}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileModalOpen(false)}
            aria-label="Close message details"
            className="lg:hidden p-1.5 rounded-lg text-[#737373] hover:bg-[#F5F5F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full Message Body */}
        <div className="py-5 flex-1 overflow-y-auto">
          <div className="rounded-xl bg-[#FAFAFA] border border-[#F0F0F0] p-4 sm:p-5">
            <p className="text-sm text-[#171717] whitespace-pre-line leading-relaxed break-words">
              {msg.message}
            </p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="pt-4 border-t border-[#F2F2F2] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`tel:${msg.phone}`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#171717] hover:bg-[#333333] text-white text-xs font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{t.msgCallAction}</span>
            </a>

            {telegramUrl && (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-semibold text-[#171717] transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.msgTelegramAction}</span>
              </a>
            )}

            <button
              type="button"
              onClick={(e) => void handleCopyPhone(e, msg)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-semibold text-[#525252] transition-colors cursor-pointer"
            >
              {copiedId === msg.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">{t.msgCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.msgCopyPhone}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={busyId === msg.id}
              onClick={(e) => void handleToggleReadClick(e, msg)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-semibold text-[#262626] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {msg.is_read ? (
                <>
                  <Mail className="w-3.5 h-3.5" />
                  <span>{t.msgMarkUnread}</span>
                </>
              ) : (
                <>
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{t.msgMarkRead}</span>
                </>
              )}
            </button>
          </div>

          {isConfirming ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => void handleConfirmDelete(msg.id)}
                className="h-9 px-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {t.msgDeleteConfirm}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-medium text-[#525252] cursor-pointer"
              >
                {t.msgDeleteCancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteId(msg.id)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-semibold text-[#DC2626] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.msgDeleteBtn}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {tableMissing && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t.msgTableMissingWarning}</span>
        </div>
      )}

      {/* Filter, Search & Mark All Read Bar */}
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-3 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F5F5F5] rounded-lg shrink-0 overflow-x-auto">
          {(
            [
              { id: 'all', label: t.msgFilterAll, count: messages.length },
              { id: 'unread', label: t.msgFilterUnread, count: unreadCount },
              { id: 'read', label: t.msgFilterRead, count: readCount },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#171717] shadow-sm'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none ${
                  tab.id === 'unread' && tab.count > 0
                    ? 'bg-red-600 text-white'
                    : 'bg-[#E5E5E5] text-[#525252]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.msgSearchPlaceholder}
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FAFAFA] border border-[#ECECEC] text-xs text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:bg-white focus:border-[#D4D4D4]"
          />
        </div>

        <button
          type="button"
          disabled={unreadCount === 0 || markingAll}
          onClick={() => void handleMarkAllRead()}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#FEF2F2] hover:border-red-200 hover:text-[#DC2626] disabled:opacity-45 disabled:hover:bg-white disabled:hover:border-[#E5E5E5] disabled:hover:text-[#525252] text-xs font-semibold text-[#262626] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          <span>{t.msgMarkAllRead}</span>
        </button>
      </div>

      {/* Empty States */}
      {messages.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-xl py-16 px-6 text-center">
          <Inbox className="w-10 h-10 mx-auto text-[#A3A3A3] mb-3" />
          <h3 className="text-sm font-bold text-[#171717]">{t.msgEmptyTitle}</h3>
          <p className="mt-1 text-xs text-[#737373] max-w-sm mx-auto">
            {t.msgEmptyDesc}
          </p>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-xl py-14 px-6 text-center text-xs text-[#737373]">
          {t.msgNoMatches}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Message List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-0.5">
            {filteredMessages.map((msg) => {
              const isSelected = selectedId === msg.id;
              return (
                <div
                  key={msg.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => void handleOpenMessage(msg)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleOpenMessage(msg);
                    }
                  }}
                  className={`rounded-xl border p-4 transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#FEF2F2]/60 border-[#DC2626]/50 ring-1 ring-[#DC2626]/20'
                      : msg.is_read
                        ? 'bg-white border-[#EAEAEA] hover:border-[#D4D4D4]'
                        : 'bg-white border-[#EAEAEA] border-l-4 border-l-red-600 hover:border-red-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.is_read && (
                        <span
                          className="h-2 w-2 rounded-full bg-red-600 shrink-0"
                          aria-label={t.msgUnread}
                        />
                      )}
                      <span
                        className={`text-sm truncate ${
                          msg.is_read
                            ? 'font-semibold text-[#262626]'
                            : 'font-bold text-[#171717]'
                        }`}
                      >
                        {msg.full_name}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#737373] whitespace-nowrap shrink-0">
                      {(() => {
                        try {
                          const d = new Date(msg.created_at);
                          return d.toLocaleDateString();
                        } catch {
                          return '';
                        }
                      })()}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#525252]">
                    <a
                      href={`tel:${msg.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 hover:text-[#DC2626] tabular-nums"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{msg.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={(e) => void handleCopyPhone(e, msg)}
                      aria-label={t.msgCopyPhone}
                      className="p-0.5 rounded text-[#737373] hover:text-[#171717] cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-[#525252] line-clamp-2 leading-relaxed">
                    {msg.message}
                  </p>

                  <div className="mt-3 pt-2 border-t border-[#F5F5F5] flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#9CA3AF]">
                      {formatTimestamp(msg.created_at)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === msg.id}
                        onClick={(e) => void handleToggleReadClick(e, msg)}
                        title={msg.is_read ? t.msgMarkUnread : t.msgMarkRead}
                        className="p-1.5 rounded-md text-[#737373] hover:bg-[#F5F5F5] hover:text-[#171717] cursor-pointer"
                      >
                        {msg.is_read ? (
                          <Mail className="w-3.5 h-3.5" />
                        ) : (
                          <MailOpen className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(msg.id);
                          setConfirmDeleteId(msg.id);
                          setMobileModalOpen(true);
                        }}
                        title={t.msgDeleteBtn}
                        className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Desktop Detail Panel */}
          <div className="hidden lg:block lg:col-span-7 bg-white border border-[#EAEAEA] rounded-xl p-6 min-h-[420px]">
            {selectedMessage ? (
              renderDetailContent(selectedMessage)
            ) : (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center text-[#737373]">
                <Mail className="w-9 h-9 text-[#D4D4D4] mb-3" />
                <p className="text-xs font-medium">{t.msgSelectPrompt}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Detail Modal */}
      {mobileModalOpen && selectedMessage && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/45 p-4 flex items-center justify-center"
          onClick={() => setMobileModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] bg-white rounded-2xl p-5 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderDetailContent(selectedMessage)}
          </div>
        </div>
      )}
    </div>
  );
};
