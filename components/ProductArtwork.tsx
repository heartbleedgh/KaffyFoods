import React from 'react';
import Image from 'next/image';
import { productImagePath } from '@/lib/catalog';
import type { ProductVisualVariant } from '@/lib/types';

interface ProductArtworkProps {
  variant: ProductVisualVariant;
  name: string;
  weightLabel: string;
  compact?: boolean;
  imagePath?: string;
  className?: string;
}

/**
 * Bespoke, offline-resilient culinary packaging artwork built with layered CSS surfaces.
 * Renders distinct proportional glass jars for Small/Medium/Large Shito, spice tins, and pantry pouches.
 */
export function ProductArtwork({
  variant,
  name,
  weightLabel,
  compact = false,
  imagePath,
  className = '',
}: ProductArtworkProps) {
  const photo = productImagePath({ imagePath });
  if (photo) return <div className={`relative overflow-hidden bg-[#F3F1E8] ${className}`}>
    <Image src={photo} alt={`${name} - ${weightLabel}`} fill sizes={compact ? '(max-width: 768px) 50vw, 33vw' : '(max-width: 768px) 100vw, 50vw'} className="object-contain" />
  </div>;
  if (variant === 'shito-small' || variant === 'shito-medium' || variant === 'shito-large') {
    const sizeClasses = compact
      ? variant === 'shito-small'
        ? 'w-[66px] sm:w-24 h-20 sm:h-28 lg:w-28 lg:h-32'
        : variant === 'shito-medium'
          ? 'w-[72px] sm:w-28 h-24 sm:h-36 lg:w-32 lg:h-40'
          : 'w-[78px] sm:w-32 h-28 sm:h-40 lg:w-36 lg:h-48'
      : variant === 'shito-small'
        ? 'w-28 h-32'
        : variant === 'shito-medium'
          ? 'w-32 h-40'
          : 'w-36 h-48';

    const sizeTag =
      variant === 'shito-small'
        ? 'Small'
        : variant === 'shito-medium'
          ? 'Medium'
          : 'Large';

    return (
      <div
        className={`relative flex items-center justify-center bg-[#F3F1E8] ${compact ? 'p-1.5 sm:p-3' : 'p-6'} select-none overflow-hidden ${className}`}
        role="img" aria-label={`${name} packaging illustration`}
      >
        {/* Subtle studio pedestal shadow */}
        <div
          className={`absolute ${compact ? 'bottom-1.5 w-16 sm:w-28 h-2' : 'bottom-5 w-36 h-4'} rounded-full bg-stone-900/12 blur-[2px]`}
        />

        {/* Glass Jar */}
        <div
          className={`relative flex flex-col items-center max-w-full ${sizeClasses} transition-transform duration-300 group-hover:-translate-y-1`}
        >
          {/* Screw Lid */}
          <div
            className={`w-[68%] ${compact ? 'h-3 sm:h-4' : 'h-5'} rounded-t-md bg-gradient-to-r from-[#92400E] via-[#D97706] to-[#78350F] border border-amber-900/40 shadow-sm relative z-10`}
          >
            <div className="absolute inset-x-1 bottom-0.5 h-[1px] bg-amber-200/40" />
          </div>
          {/* Glass Neck */}
          <div
            className={`w-[62%] ${compact ? 'h-1.5 sm:h-2' : 'h-2.5'} bg-gradient-to-r from-stone-300/80 via-white/90 to-stone-300/80 border-x border-stone-300`}
          />
          {/* Jar Body */}
          <div className="relative w-full flex-1 rounded-2xl border border-stone-300/80 bg-[#1B0D09] shadow-[inset_0_2px_10px_rgba(255,255,255,0.18)] overflow-hidden">
            {/* Chili Oil Top Meniscus */}
            <div
              className={`${compact ? 'h-2 sm:h-3.5' : 'h-4'} w-full bg-gradient-to-b from-[#991B1B] via-[#7F1D1D] to-[#2B120C] opacity-95`}
            />
            {/* Shito Texture */}
            <div
              className="absolute inset-x-0 top-3 bottom-0 opacity-45"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 22% 30%, #7C2D12 1.5px, transparent 1.5px), radial-gradient(circle at 68% 55%, #B91C1C 1.2px, transparent 1.2px), radial-gradient(circle at 45% 75%, #451A03 2px, transparent 2px)',
                backgroundSize: '18px 18px',
              }}
            />
            {/* Glass Reflection */}
            <div className="absolute inset-y-2 left-2 w-2 rounded-full bg-gradient-to-b from-white/30 via-white/10 to-transparent" />

            {/* Apothecary Label */}
            <div
              className={`absolute ${compact ? 'inset-x-1 px-1 py-1 sm:inset-x-1.5 sm:px-1.5 sm:py-1.5' : 'inset-x-2 px-2 py-2.5'} top-1/2 -translate-y-1/2 rounded-lg bg-[#FAF8F4] border border-amber-700/30 text-center shadow-sm`}
            >
              <p
                className={`${compact ? 'text-[6px] sm:text-[8px]' : 'text-[9px]'} font-semibold tracking-[0.12em] uppercase text-[#B91C1C] whitespace-nowrap`}
              >
                Kaffy
              </p>
              <p
                className={`font-display ${compact ? 'text-[9px] sm:text-xs' : 'text-sm'} font-bold text-stone-900 leading-tight mt-0.5 whitespace-nowrap`}
              >
                Black Shito
              </p>
              <div
                className={`mt-0.5 sm:mt-1 pt-0.5 sm:pt-1 border-t border-stone-200 flex items-center justify-center gap-0.5 sm:gap-1 ${compact ? 'text-[7px] sm:text-[9px]' : 'text-[10px]'} font-medium text-stone-600 whitespace-nowrap`}
              >
                <span>{sizeTag}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{weightLabel.replace(' Jar', '')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'spice-suya' || variant === 'spice-ginger' || variant === 'spice-banku') {
    const bandColor =
      variant === 'spice-suya'
        ? 'bg-[#991B1B]'
        : variant === 'spice-ginger'
          ? 'bg-[#B45309]'
          : 'bg-[#166534]';
    const shortTitle =
      variant === 'spice-suya'
        ? 'Suya Pepper'
        : variant === 'spice-ginger'
          ? 'Ginger Garlic'
          : 'Tilapia Grill';

    return (
      <div
        className={`relative flex items-center justify-center bg-[#F3F1E8] ${compact ? 'p-2 sm:p-3' : 'p-6'} select-none overflow-hidden ${className}`}
        role="img" aria-label={`${name} tin illustration`}
      >
        <div className="absolute bottom-5 w-32 h-3.5 rounded-full bg-stone-900/12 blur-[2px]" />
        <div className={`relative flex flex-col items-center ${compact ? 'w-[72px] h-[96px] sm:w-24 sm:h-32 lg:w-28 lg:h-40' : 'w-28 h-40'} transition-transform duration-300 group-hover:-translate-y-1`}>
          <div className="w-[96%] h-5 rounded-t-lg bg-gradient-to-r from-stone-700 via-stone-500 to-stone-800 border border-stone-900/30 shadow-sm" />
          <div className="relative w-full flex-1 rounded-b-xl bg-gradient-to-r from-[#292524] via-[#44403C] to-[#1C1917] border border-stone-800 overflow-hidden shadow-md">
            <div className={`mt-2 sm:mt-4 h-2 sm:h-3 w-full ${bandColor}`} />
            <div className="mx-1 sm:mx-2 mt-1 sm:mt-2 rounded bg-[#FAF8F4] px-0.5 sm:px-2 py-1 sm:py-3 text-center">
              <p className="text-[6px] sm:text-[8px] font-semibold tracking-wide uppercase text-stone-500">
                Kaffy Spices
              </p>
              <p className="font-display text-[8px] sm:text-xs font-bold text-stone-900 mt-0.5 leading-snug">
                {shortTitle}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[8px] sm:text-[10px] font-mono-tabular text-stone-600">{weightLabel}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pouchAccent =
    variant === 'food-groundnut'
      ? 'bg-[#B45309]'
      : variant === 'food-koko'
        ? 'bg-[#78350F]'
        : 'bg-[#581C87]';
  const foodTitle =
    variant === 'food-groundnut'
      ? 'Groundnut Paste'
      : variant === 'food-koko'
        ? 'Hausa Koko Mix'
        : 'Waakye Leaves';

  return (
    <div
      className={`relative flex items-center justify-center bg-[#F3F1E8] ${compact ? 'p-2 sm:p-3' : 'p-6'} select-none overflow-hidden ${className}`}
      role="img" aria-label={`${name} pantry pack illustration`}
    >
      <div className="absolute bottom-5 w-32 h-3.5 rounded-full bg-stone-900/12 blur-[2px]" />
      <div className={`relative flex flex-col items-center ${compact ? 'w-[82px] h-[98px] sm:w-28 sm:h-36 lg:w-32 lg:h-40' : 'w-32 h-40'} transition-transform duration-300 group-hover:-translate-y-1`}>
        <div className="w-[88%] h-3 rounded-t-md bg-[#D6CEBF] border border-stone-400/50" />
        <div className="relative w-full flex-1 rounded-b-xl rounded-t-sm bg-gradient-to-br from-[#E7E0D3] via-[#DDD3C0] to-[#CBBFA8] border border-stone-400/60 shadow-sm overflow-hidden">
          <div className={`h-2.5 w-full ${pouchAccent}`} />
          <div className="mx-1 sm:mx-2.5 mt-1.5 sm:mt-4 rounded-md bg-[#FAF8F4] border border-stone-300 px-0.5 sm:px-2 py-1 sm:py-3 text-center">
            <p className="text-[6px] sm:text-[8px] font-semibold tracking-wide uppercase text-[#B91C1C]">
              Kaffy Pantry
            </p>
            <p className="font-display text-[8px] sm:text-xs font-bold text-stone-900 mt-0.5 leading-snug">
              {foodTitle}
            </p>
            <p className="mt-0.5 sm:mt-1 text-[8px] sm:text-[10px] font-mono-tabular text-stone-600">{weightLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
