import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageSwitcherProps {
  variant?: 'dark' | 'light';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dark',
}) => {
  const { lang, setLang } = useLanguage();

  if (variant === 'light') {
    return (
      <div
        role="group"
        aria-label="Language switcher"
        className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F3F3] border border-[#E6E6E6] shrink-0"
      >
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
            lang === 'en'
              ? 'bg-white text-[#DC2626] shadow-sm'
              : 'text-[#525252] hover:text-[#171717]'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLang('km')}
          className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
            lang === 'km'
              ? 'bg-white text-[#DC2626] shadow-sm'
              : 'text-[#525252] hover:text-[#171717]'
          }`}
        >
          KM
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center p-0.5 rounded-md border border-white/20 bg-white/5 shrink-0"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap ${
          lang === 'en'
            ? 'bg-[#D4A373] text-[#1E1815]'
            : 'text-white/80 hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('km')}
        className={`px-2.5 py-1 rounded text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap ${
          lang === 'km'
            ? 'bg-[#D4A373] text-[#1E1815]'
            : 'text-white/80 hover:text-white'
        }`}
      >
        KM
      </button>
    </div>
  );
};
