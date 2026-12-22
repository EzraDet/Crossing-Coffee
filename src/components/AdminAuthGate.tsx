import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { api, setAdminToken } from '../lib/api';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface AdminAuthGateProps {
  setupRequired: boolean;
  onAuthenticated: () => void;
  onBackToStore: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  setupRequired,
  onAuthenticated,
  onBackToStore,
}) => {
  const { t, lang } = useLanguage();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (setupRequired) {
      if (password.length < 6) {
        setError(
          lang === 'km'
            ? 'សូមជ្រើសរើសពាក្យសម្ងាត់យ៉ាងតិច 6 តួអក្សរ។'
            : 'Please choose a password with at least 6 characters.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          lang === 'km' ? 'ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ។' : 'Passwords do not match.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = setupRequired
        ? await api.setupAdminPassword(password)
        : await api.loginAdmin(password);
      setAdminToken(res.token);
      onAuthenticated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'km'
            ? 'ការចូលប្រើបានបរាជ័យ។'
            : 'Sign-in failed.'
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
              <p className="text-xs text-[#737373]">
                {setupRequired ? t.authFirstTime : t.authSignInPrompt}
              </p>
            </div>
          </div>
          <LanguageSwitcher variant="light" />
        </div>

        <div className="flex items-center gap-2 text-xs text-[#525252] bg-[#F7F7F7] border border-[#ECECEC] rounded-lg px-3 py-2.5 mb-5">
          <Lock className="w-3.5 h-3.5 text-[#737373] shrink-0" />
          <span>{setupRequired ? t.authSetupDesc : t.authLoginDesc}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {setupRequired ? t.authNewPassword : t.authPassword}
            </label>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                setupRequired
                  ? lang === 'km'
                    ? 'យ៉ាងតិច 6 តួអក្សរ'
                    : 'Minimum 6 characters'
                  : lang === 'km'
                    ? 'បញ្ចូលពាក្យសម្ងាត់'
                    : 'Enter password'
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm text-[#171717] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
            />
          </div>

          {setupRequired && (
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                {t.authConfirmPassword}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={
                  lang === 'km' ? 'បញ្ចូលពាក្យសម្ងាត់ម្តងទៀត' : 'Re-enter password'
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm text-[#171717] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-[#DC2626]">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {submitting
              ? t.adminSaving
              : setupRequired
                ? t.authSetPasswordBtn
                : t.authSignInBtn}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-5 w-full flex items-center justify-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.authBackToStore}
        </button>
      </div>
    </div>
  );
};
