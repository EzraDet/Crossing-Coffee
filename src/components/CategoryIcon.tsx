import React, { useEffect, useState } from 'react';

interface CategoryIconProps {
  icon: string;
  iconUrl?: string | null;
  alt?: string;
  active?: boolean;
  className?: string;
}

function isSafeIconUrl(raw?: string | null): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  iconUrl,
  alt = '',
  active = false,
  className = 'w-11 h-11',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeUrl = isSafeIconUrl(iconUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [safeUrl]);

  if (safeUrl && !imgFailed) {
    return (
      <img
        src={safeUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  const stroke = active ? '#1E1815' : '#C99B6B';
  const accent = active ? '#1E1815' : '#D4A373';

  switch ((icon || 'coffee').toLowerCase()) {
    case 'grid':
    case 'all':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="14" height="14" rx="3" stroke={stroke} strokeWidth="2.8" />
          <rect x="27" y="7" width="14" height="14" rx="3" stroke={stroke} strokeWidth="2.8" />
          <rect x="7" y="27" width="14" height="14" rx="3" stroke={stroke} strokeWidth="2.8" />
          <rect x="27" y="27" width="14" height="14" rx="3" stroke={stroke} strokeWidth="2.8" />
        </svg>
      );
    case 'cup':
    case 'drink':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M27 7L24 16" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 20C15 15.5 19 12 24 12C29 12 33 15.5 33 20" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M13 20H35L32.2 40C31.9 41.8 30.4 43 28.6 43H19.4C17.6 43 16.1 41.8 15.8 40L13 20Z" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M14.8 29H33.2" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 20H33V28C33 33.5 28.5 38 23 38H22C16.5 38 12 33.5 12 28V20Z" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M33 22H36C38.8 22 41 24.2 41 27C41 29.8 38.8 32 36 32H32.5" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M9 41H37" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M17 15C17 12 19 11 19 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23 15C23 12 25 11 25 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M29 15C29 12 31 11 31 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="22.5" cy="20" rx="10.5" ry="2.2" stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case 'utensils':
    case 'food':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="10.5" stroke={stroke} strokeWidth="2.4" />
          <circle cx="24" cy="25" r="6.5" stroke={accent} strokeWidth="1.8" />
          <path d="M8 10V21C8 23 9.5 24.5 11.5 24.5C13.5 24.5 15 23 15 21V10" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11.5 10V40" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M38 40V10C35.2 12.2 34 16 34 21C34 24.2 35.5 26 38 26" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
