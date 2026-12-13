import React from 'react';

export type WasteCategoryVisualKey =
  | 'plastic'
  | 'paper'
  | 'cardboard'
  | 'glass'
  | 'metal'
  | 'organic'
  | 'ewaste'
  | 'hazardous'
  | 'other';

export const BotanicalSprig: React.FC<{ className?: string }> = ({
  className = 'w-44 h-44 text-[#91A779]',
}) => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M36 196C66 154 102 110 176 34"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M74 150C54 142 44 124 48 104C68 108 82 124 74 150Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M90 132C112 138 134 128 144 108C122 102 102 112 90 132Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M112 104C94 94 86 76 92 56C110 62 122 78 112 104Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M132 82C152 86 172 78 182 60C162 56 144 64 132 82Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M150 60C140 44 142 28 156 18C166 32 164 48 150 60Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.08"
    />
  </svg>
);

export const WasteCategoryIllustration: React.FC<{
  category: WasteCategoryVisualKey;
  className?: string;
}> = ({ category, className = 'w-11 h-11' }) => {
  switch (category) {
    case 'plastic':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="20" y="6" width="8" height="4" rx="1.5" stroke="#30483B" strokeWidth="1.5" />
          <path
            d="M20 10L16.5 16.5C15.5 18.2 15 20.1 15 22V38C15 40.2 16.8 42 19 42H29C31.2 42 33 40.2 33 38V22C33 20.1 32.5 18.2 31.5 16.5L28 10"
            stroke="#30483B"
            strokeWidth="1.5"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <path d="M15 24H33" stroke="#526B50" strokeWidth="1.3" />
          <path d="M15 33H33" stroke="#526B50" strokeWidth="1.3" />
          <path d="M24 26.5L26.5 30.5H21.5L24 26.5Z" stroke="#30483B" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'paper':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 8H28L36 16V40H14V8Z"
            stroke="#30483B"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <path d="M28 8V16H36" stroke="#30483B" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M19 22H31" stroke="#526B50" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M19 27H31" stroke="#526B50" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M19 32H26" stroke="#526B50" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'cardboard':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 17L24 10L39 17V34L24 41L9 34V17Z"
            stroke="#30483B"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <path d="M9 17L24 24L39 17" stroke="#30483B" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M24 24V41" stroke="#30483B" strokeWidth="1.5" />
          <path d="M16.5 13.5L31.5 20.5" stroke="#526B50" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'glass':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="17" y="8" width="14" height="4" rx="1.5" stroke="#30483B" strokeWidth="1.5" />
          <path
            d="M18 12V15.5C15 17 13 20 13 23.5V37C13 39.8 15.2 42 18 42H30C32.8 42 35 39.8 35 37V23.5C35 20 33 17 30 15.5V12"
            stroke="#30483B"
            strokeWidth="1.5"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <path d="M18 22V35" stroke="#526B50" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'metal':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <ellipse cx="24" cy="12" rx="10" ry="3.5" stroke="#30483B" strokeWidth="1.5" fill="#E5EBD8" fillOpacity="0.7" />
          <path
            d="M14 12V36C14 38 18.5 39.5 24 39.5C29.5 39.5 34 38 34 36V12"
            stroke="#30483B"
            strokeWidth="1.5"
            fill="#E5EBD8"
            fillOpacity="0.45"
          />
          <path d="M14 21C17 22.8 31 22.8 34 21" stroke="#526B50" strokeWidth="1.3" />
          <path d="M14 30C17 31.8 31 31.8 34 30" stroke="#526B50" strokeWidth="1.3" />
          <circle cx="24" cy="12" r="1.4" fill="#30483B" />
        </svg>
      );

    case 'organic':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 37C12 22 22 11 37 11C37 26 27 37 12 37Z"
            stroke="#30483B"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="#E5EBD8"
            fillOpacity="0.65"
          />
          <path d="M11 38L31 18" stroke="#30483B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M22 27H30" stroke="#526B50" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M25 24V16" stroke="#526B50" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'ewaste':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect
            x="14"
            y="14"
            width="20"
            height="20"
            rx="3.5"
            stroke="#30483B"
            strokeWidth="1.5"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <rect x="20" y="20" width="8" height="8" rx="1.5" stroke="#526B50" strokeWidth="1.4" />
          <path d="M20 8V14M28 8V14M20 34V40M28 34V40M8 20H14M8 28H14M34 20H40M34 28H40" stroke="#30483B" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'hazardous':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 9L40 37H8L24 9Z"
            stroke="#30483B"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="#E5EBD8"
            fillOpacity="0.6"
          />
          <path d="M24 20V28" stroke="#30483B" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="24" cy="32.5" r="1.2" fill="#30483B" />
        </svg>
      );

    case 'other':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 16H36L33.5 38C33.3 39.7 31.9 41 30.2 41H17.8C16.1 41 14.7 39.7 14.5 38L12 16Z"
            stroke="#30483B"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="#E5EBD8"
            fillOpacity="0.55"
          />
          <path d="M9 16H39" stroke="#30483B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M19 16V12C19 10.9 19.9 10 21 10H27C28.1 10 29 10.9 29 12V16" stroke="#30483B" strokeWidth="1.5" />
          <path d="M20 23V34M28 23V34" stroke="#526B50" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
  }
};
