import React from 'react';

export interface EcoSortLogoProps {
  /** Square sizing classes (e.g. w-11 h-11 or w-[46px] h-[46px]) */
  className?: string;
  /**
   * 'brand' uses deep forest green (#213829) & muted natural sage (#64805C),
   * adapting gracefully in dark mode (#E5ECE0 / #92AA85).
   * 'current' inherits currentColor (useful inside solid tinted icon tiles).
   */
  tone?: 'brand' | 'current';
  /** Accessible label; pass an empty string when wrapped inside a labeled link/button */
  alt?: string;
}

const ARC_TOP = 'M 9.21 32.80 A 22.8 22.8 0 0 1 44.75 13.10';
const CHV_TOP = 'M 40.91 12.14 L 44.75 13.10 L 43.47 9.36';
const ARC_BOT = 'M 54.79 31.20 A 22.8 22.8 0 0 1 19.25 50.90';
const CHV_BOT = 'M 23.09 51.86 L 19.25 50.90 L 20.53 54.64';

const RIGHT_LEAF_UPPER =
  'M 32.0 44.8 C 30.8 32.4 36.8 23.0 48.0 20.5 C 41.6 27.6 36.8 35.0 32.6 44.6 Z';
const RIGHT_LEAF_LOWER =
  'M 33.8 45.2 C 42.4 42.4 48.2 33.6 48.6 21.6 C 42.6 28.6 37.9 35.9 33.8 45.2 Z';
const LEFT_LEAF_UPPER =
  'M 29.8 44.2 C 31.2 33.4 26.2 26.0 17.6 24.8 C 22.6 30.4 26.2 36.6 29.3 44.0 Z';
const LEFT_LEAF_LOWER =
  'M 28.1 44.8 C 20.4 42.2 15.8 34.8 17.1 25.8 C 21.8 31.2 25.2 37.3 28.1 44.8 Z';

export const EcoSortLogo: React.FC<EcoSortLogoProps> = ({
  className = 'w-11 h-11',
  tone = 'brand',
  alt = 'EcoSort AI',
}) => {
  const isDecorative = alt === '';
  const primaryStroke =
    tone === 'current'
      ? 'stroke-current'
      : 'stroke-[#213829] dark:stroke-[#E5ECE0]';
  const secondaryStroke =
    tone === 'current'
      ? 'stroke-current opacity-80'
      : 'stroke-[#64805C] dark:stroke-[#92AA85]';
  const primaryFill =
    tone === 'current'
      ? 'fill-current'
      : 'fill-[#213829] dark:fill-[#E5ECE0]';
  const secondaryFill =
    tone === 'current'
      ? 'fill-current opacity-80'
      : 'fill-[#64805C] dark:fill-[#92AA85]';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : alt}
      aria-hidden={isDecorative ? true : undefined}
      focusable="false"
      className={`inline-block shrink-0 aspect-square select-none ${className}`}
    >
      <g
        className={primaryStroke}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ARC_TOP} />
        <path d={CHV_TOP} />
      </g>
      <g
        className={secondaryStroke}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ARC_BOT} />
        <path d={CHV_BOT} />
      </g>
      <g className={primaryFill}>
        <path d={RIGHT_LEAF_UPPER} />
        <path d={RIGHT_LEAF_LOWER} />
      </g>
      <g className={secondaryFill}>
        <path d={LEFT_LEAF_UPPER} />
        <path d={LEFT_LEAF_LOWER} />
      </g>
    </svg>
  );
};
