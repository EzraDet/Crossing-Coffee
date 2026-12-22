import React, { useState, useEffect } from 'react';
import { Coffee, UtensilsCrossed } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackType?: 'drink' | 'food';
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackType = 'drink',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7EFE6] via-[#EFE5DA] to-[#E6D7C5] text-[#8E6A46] ${className}`}
        aria-label={alt}
      >
        {fallbackType === 'food' ? (
          <UtensilsCrossed className="w-8 h-8 opacity-65" strokeWidth={1.6} />
        ) : (
          <Coffee className="w-8 h-8 opacity-65" strokeWidth={1.6} />
        )}
        <span className="mt-2 px-3 text-center text-xs font-medium text-[#6C5035] line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
