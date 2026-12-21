import React from 'react';
import ecoSortIcon from '../assets/brand/ecosort-logo-icon.png';

export interface EcoSortLogoProps {
  /** Additional sizing / layout classes (keep square 1:1 dimensions, e.g. w-10 h-10) */
  className?: string;
  /**
   * 'transparent' renders the extracted transparent circular icon directly.
   * 'avatar' centers it inside a crisp circular warm-cream badge for strong contrast on light, dark, or photographic surfaces.
   */
  variant?: 'transparent' | 'avatar';
  /** Accessible image alt text; pass empty string when wrapped inside a labeled link/button */
  alt?: string;
}

export const EcoSortLogo: React.FC<EcoSortLogoProps> = ({
  className = 'w-10 h-10',
  variant = 'transparent',
  alt = 'EcoSort AI',
}) => {
  if (variant === 'avatar') {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 aspect-square rounded-full bg-[#F4F3EA] p-[3%] ring-1 ring-[#26382B]/12 dark:ring-white/15 shadow-xs overflow-hidden ${className}`}
      >
        <img
          src={ecoSortIcon}
          alt={alt}
          width={512}
          height={512}
          decoding="async"
          draggable={false}
          className="w-full h-full object-contain object-center select-none"
        />
      </span>
    );
  }

  return (
    <img
      src={ecoSortIcon}
      alt={alt}
      width={512}
      height={512}
      decoding="async"
      draggable={false}
      className={`inline-block shrink-0 aspect-square object-contain object-center select-none ${className}`}
    />
  );
};
