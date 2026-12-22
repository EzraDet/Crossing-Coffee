import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { api, setAdminToken } from '../lib/api';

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
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (setupRequired) {
      if (password.length < 6) {
        setError('Please choose a password with at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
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
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#EAEAEA] rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-[#DC2626] text-white font-bold text-sm flex items-center justify-center">
            CC
          </div>
          <div>
            <p className="text-sm font-bold text-[#171717]">Crossing Coffee Admin</p>
            <p className="text-xs text-[#737373]">
              {setupRequired ? 'First-time setup' : 'Sign in to manage your store'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#525252] bg-[#F7F7F7] border border-[#ECECEC] rounded-lg px-3 py-2.5 mb-5">
          <Lock className="w-3.5 h-3.5 text-[#737373] shrink-0" />
          <span>
            {setupRequired
              ? 'Create your admin password to unlock menu, orders, and store settings.'
              : 'Enter your admin password to access the dashboard.'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              {setupRequired ? 'New Admin Password' : 'Admin Password'}
            </label>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={setupRequired ? 'Minimum 6 characters' : 'Enter password'}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm text-[#171717] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
            />
          </div>

          {setupRequired && (
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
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
              ? setupRequired
                ? 'Saving Password...'
                : 'Signing In...'
              : setupRequired
                ? 'Set Password & Continue'
                : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-5 w-full flex items-center justify-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Storefront
        </button>
      </div>
    </div>
  );
};
