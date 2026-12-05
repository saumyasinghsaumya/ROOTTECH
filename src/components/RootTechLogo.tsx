import React from 'react';

interface RootTechLogoProps {
  /** 'dark' renders dark ink text on light surfaces; 'light' renders cream text on dark surfaces */
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const RootTechLogo: React.FC<RootTechLogoProps> = ({
  tone = 'dark',
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconDim =
    size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-9 h-9' : 'w-7 h-7';
  const textClass =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
        ? 'text-2xl sm:text-[26px]'
        : 'text-xl sm:text-2xl';
  const wordColor = tone === 'light' ? 'text-[#F5F2EA]' : 'text-[#1A2E22]';
  const badgeFill = tone === 'light' ? '#F5F2EA' : '#1A2E22';
  const leafFill = tone === 'light' ? '#1A2E22' : '#E8EFE2';
  const accentFill = tone === 'light' ? '#4A5D46' : '#A6C48A';
  const rootStroke = tone === 'light' ? '#9A5E3B' : '#D49B6A';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${iconDim} shrink-0`}
      >
        <rect width="40" height="40" rx="6" fill={badgeFill} />
        {/* Horizon soil line */}
        <path
          d="M8 21.5H32"
          stroke={rootStroke}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Left botanical leaf */}
        <path
          d="M20 19.5C20 13.5 15.8 9.4 10.6 9.8C10.4 15.2 14.1 19 20 19.5Z"
          fill={leafFill}
        />
        {/* Right botanical leaf */}
        <path
          d="M20 17.5C20 12.2 23.9 8.6 29.2 9.1C29.4 14.1 25.6 17.3 20 17.5Z"
          fill={accentFill}
        />
        {/* Central stem */}
        <path
          d="M20 13V22"
          stroke={leafFill}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Deep branching roots */}
        <path
          d="M20 22V32M20 23.5L13.5 29.5M20 23.5L26.5 29.5M20 27L16.2 31.2M20 27L23.8 31.2"
          stroke={rootStroke}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className={`font-display font-semibold tracking-tight leading-none ${textClass} ${wordColor}`}>
          RootTech
        </span>
      )}
    </span>
  );
};
