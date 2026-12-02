import React, { useState } from 'react';
import { Package } from 'lucide-react';

export function BrandEmblem({
  className = 'w-8 h-8',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const bagColor = inverted ? '#FFFFFF' : '#0E4D2D';
  const handleColor = inverted ? '#F2B705' : '#0E4D2D';
  const accentColor = '#F2B705';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Bag Handle */}
      <path
        d="M16.5 16.5V12.5C16.5 8.35786 19.8579 5 24 5C28.1421 5 31.5 8.35786 31.5 12.5V16.5"
        stroke={handleColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Bag Silhouette */}
      <path
        d="M9 16.5H39L41.8 40.2C41.98 41.75 40.77 43 39.21 43H8.79C7.23 43 6.02 41.75 6.2 40.2L9 16.5Z"
        fill={bagColor}
      />
      {/* Architectural Monogram "I" & Gold Ribbon Arc */}
      <path
        d="M14 32.5C18.5 27.2 25.8 24.4 34.5 24"
        stroke={accentColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Four-point luxury star */}
      <path
        d="M31.5 18.8L32.5 21.4L35.1 22.4L32.5 23.4L31.5 26L30.5 23.4L27.9 22.4L30.5 21.4L31.5 18.8Z"
        fill={accentColor}
      />
      {/* Inner clasp detail */}
      <circle cx="18" cy="21" r="1.4" fill={inverted ? '#0E4D2D' : '#FFFFFF'} />
      <circle cx="30" cy="21" r="1.4" fill={inverted ? '#0E4D2D' : '#FFFFFF'} />
    </svg>
  );
}

export function BrandLogo({
  variant = 'light',
  compact = false,
}: {
  variant?: 'light' | 'dark';
  compact?: boolean;
}) {
  const isDark = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <BrandEmblem
        className={compact ? 'w-7 h-7 sm:w-8 sm:h-8 shrink-0' : 'w-8 h-8 sm:w-9 sm:h-9 shrink-0'}
        inverted={isDark}
      />
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-display font-bold tracking-[0.14em] ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[26px]'
          } ${isDark ? 'text-white' : 'text-[#0E4D2D]'}`}
        >
          IRMAAZ
        </span>
        <span className="flex items-center gap-1.5 mt-0.5">
          <span className="h-[1px] w-2.5 bg-[#D49B0A]" />
          <span
            className={`text-[9px] sm:text-[10px] font-bold tracking-[0.26em] uppercase ${
              isDark ? 'text-[#F2B705]' : 'text-[#C88F00]'
            }`}
          >
            STORE
          </span>
          <span className="h-[1px] w-2.5 bg-[#D49B0A]" />
        </span>
      </span>
    </span>
  );
}

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageWithFallback({ src, alt, className = '' }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2F5F3] text-[#55665C] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-6 h-6 text-[#0E4D2D] opacity-70 mb-1.5" strokeWidth={1.5} />
        <span className="text-[11px] font-medium text-[#112218] line-clamp-2 max-w-[160px]">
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
}
