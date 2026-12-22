import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { setAdminToken } from '../lib/api';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface AdminAuthGateProps {
  onAuthenticated: (email: string | null) => void;
  onBackToStore: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  onAuthenticated,
  onBackToStore,
}) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setError(t.authNotConfigured);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError(t.authInvalidCredentials);
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (authError || !data.session) {
        setError(authError?.message || t.authInvalidCredentials);
        return;
      }

      setAdminToken(data.session.access_token);
      onAuthenticated(data.user?.email ?? trimmedEmail);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.authInvalidCredentials
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#EAEAEA] rounded-2xl p-8 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-[#DC2626] text-white font-bold text-sm flex items-center justify-center shrink-0">
              CC
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#171717] truncate">
                {t.adminBrand}
              </p>
              <p className="text-xs text-[#737373]">{t.authSignInPrompt}</p>
            </div>
          </div>
          <LanguageSwitcher variant="light" />
        </div>

        <div className="flex items-start gap-2 text-xs text-[#525252] bg-[#F7F7F7] border border-[#ECECEC] rounded-lg px-3 py-2.5 mb-5">
          <Lock className="w-3.5 h-3.5 text-[#737373] shrink-0 mt-0.5" />
          <span>{t.authLoginDesc}</span>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{t.authNotConfigured}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold text-[#262626] mb-1.5"
            >
              {t.authEmail}
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoFocus
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.authEmailPlaceholder}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[#262626] mb-1.5"
            >
              {t.authPassword}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.authPasswordPlaceholder}
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#E5E5E5] text-sm text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t.authHidePassword : t.authShowPassword}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#171717] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-[#DC2626]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="w-full h-10 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.authSigningIn}</span>
              </>
            ) : (
              t.authSignInBtn
            )}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-5 w-full flex items-center justify-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.authBackToStore}
        </button>
      </div>
    </div>
  );
};
