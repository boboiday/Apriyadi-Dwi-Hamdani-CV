import React, { useState } from 'react';

interface CompanyLogoProps {
  company: string;
  logoUrl?: string;
  size?: 'sm' | 'md';
}

type MatchedBrand = 'indomobil' | 'sahabat' | 'wahyu' | 'variza' | 'brawijaya' | 'generic';

function detectBrand(company: string): MatchedBrand {
  const normalized = company.toLowerCase();
  if (normalized.includes('indomobil') || normalized.includes('aion') || normalized.includes('kia')) {
    return 'indomobil';
  }
  if (normalized.includes('sahabat optimis') || normalized.includes('surya inti')) {
    return 'sahabat';
  }
  if (normalized.includes('wahyu putra')) {
    return 'wahyu';
  }
  if (normalized.includes('variza')) {
    return 'variza';
  }
  if (normalized.includes('brawijaya')) {
    return 'brawijaya';
  }
  return 'generic';
}

function getInitials(company: string): string {
  const cleaned = company
    .replace(/^(PT|CV|UD)\s+/i, '')
    .split(/[\s—-]+/)
    .filter(Boolean);
  if (cleaned.length === 0) return 'CO';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase();
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  company,
  logoUrl,
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);
  const brand = detectBrand(company);

  const boxClass =
    size === 'sm'
      ? 'h-10 w-10 rounded-lg border border-[#E2DDD3] bg-white p-1.5 print:h-8 print:w-8 print:border-neutral-300'
      : 'h-12 w-12 rounded-lg border border-[#E2DDD3] bg-white p-1.5 print:h-10 print:w-10 print:border-neutral-300';

  if (logoUrl && !imgError) {
    return (
      <div className={`shrink-0 flex items-center justify-center overflow-hidden ${boxClass}`} title={company}>
        <img
          src={logoUrl}
          alt={company}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  // 1. Indomobil Group — Official uploaded logo (/assets/aistudio/image_51b872fa.png)
  if (brand === 'indomobil') {
    return (
      <div
        className={`shrink-0 flex items-center justify-center overflow-hidden ${
          size === 'sm'
            ? 'h-10 w-10 rounded-lg border border-[#E2DDD3] bg-white p-1 print:h-8 print:w-8 print:border-neutral-300'
            : 'h-12 w-12 rounded-lg border border-[#E2DDD3] bg-white p-1 print:h-10 print:w-10 print:border-neutral-300'
        }`}
        title="Indomobil Group"
      >
        <img
          src="/assets/aistudio/image_51b872fa.png"
          alt="Indomobil Group"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  // 2. PT Wahyu Putra Mandiri Perkasa — Exact match to uploaded logo: 5-feather blue fan + W P M P stepped squares
  if (brand === 'wahyu') {
    return (
      <div
        className={`shrink-0 flex items-center justify-center ${boxClass}`}
        title="PT Wahyu Putra Mandiri Perkasa"
      >
        <svg viewBox="0 0 44 44" fill="none" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="wpmp-wing" x1="2" y1="38" x2="40" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E5CA8" />
              <stop offset="65%" stopColor="#5B91CC" />
              <stop offset="100%" stopColor="#C3D9F0" />
            </linearGradient>
          </defs>
          {/* Sweeping 5-feather blue wave fan */}
          <path d="M2 38C7 31 9 16 14 7C14 15 11 27 5 38Z" fill="url(#wpmp-wing)" />
          <path d="M3 39C11 32 16 17 26 5C21 15 15 29 7 39Z" fill="url(#wpmp-wing)" opacity="0.92" />
          <path d="M4 40C14 35 23 21 38 11C28 21 19 34 8 40Z" fill="url(#wpmp-wing)" opacity="0.82" />
          <path d="M4 40C17 37 28 28 41 21C30 29 19 37 9 40Z" fill="url(#wpmp-wing)" opacity="0.72" />
          <path d="M3 40C18 39 30 35 42 32C30 36 18 39 8 40Z" fill="url(#wpmp-wing)" opacity="0.62" />

          {/* Four staggered square tiles: W (Blue), P (Red), M (Silver), P (Green) */}
          <g>
            <rect x="2" y="26.5" width="11" height="11" rx="0.6" fill="#1D63B8" stroke="#164E94" strokeWidth="0.5" />
            <text x="7.5" y="34.2" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="800" fontFamily="sans-serif">
              W
            </text>
          </g>
          <g>
            <rect x="9.5" y="21.5" width="11" height="11" rx="0.6" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.5" />
            <text x="15" y="29.2" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="800" fontFamily="sans-serif">
              P
            </text>
          </g>
          <g>
            <rect x="17" y="16.5" width="11" height="11" rx="0.6" fill="#D4D4D8" stroke="#A1A1AA" strokeWidth="0.5" />
            <text x="22.5" y="24.2" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="800" fontFamily="sans-serif">
              M
            </text>
          </g>
          <g>
            <rect x="24.5" y="11" width="11" height="11" rx="0.6" fill="#84B82E" stroke="#658F22" strokeWidth="0.5" />
            <text x="30" y="18.7" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="800" fontFamily="sans-serif">
              P
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // 3. PT Sahabat Optimis Bersama — Clean 4-arm pinwheel cross + non-overlapping SOB wordmark
  if (brand === 'sahabat') {
    return (
      <div
        className={`shrink-0 flex items-center justify-center ${boxClass}`}
        title="PT Sahabat Optimis Bersama"
      >
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Centered 4-arm pinwheel cross in top area */}
          <g transform="translate(11, 2) scale(0.82)">
            {/* Top arm: Blue */}
            <path d="M12.5 2V9.5C12.5 13 15 15.5 18.5 16.5" stroke="#2574A9" strokeWidth="1.4" />
            <path d="M15 2V9C15 12 17 14.2 20.2 15.1" stroke="#2574A9" strokeWidth="1.4" />
            <path d="M17.5 2V8.5C17.5 11 19.2 13 22 13.8" stroke="#2574A9" strokeWidth="1.4" />

            {/* Right arm: Yellow */}
            <path d="M30 12.5H22.5C19 12.5 16.5 15 15.5 18.5" stroke="#F2CA27" strokeWidth="1.4" />
            <path d="M30 15H23C20 15 17.8 17 16.9 20.2" stroke="#F2CA27" strokeWidth="1.4" />
            <path d="M30 17.5H23.5C21 17.5 19 19.2 18.2 22" stroke="#F2CA27" strokeWidth="1.4" />

            {/* Bottom arm: Sky Cyan */}
            <path d="M19.5 30V22.5C19.5 19 17 16.5 13.5 15.5" stroke="#76C7DC" strokeWidth="1.4" />
            <path d="M17 30V23C17 20 15 17.8 11.8 16.9" stroke="#76C7DC" strokeWidth="1.4" />
            <path d="M14.5 30V23.5C14.5 21 12.8 19 10 18.2" stroke="#76C7DC" strokeWidth="1.4" />

            {/* Left arm: Fresh Green */}
            <path d="M2 19.5H9.5C13 19.5 15.5 17 16.5 13.5" stroke="#8BC34A" strokeWidth="1.4" />
            <path d="M2 17H9C12 17 14.2 15 15.1 11.8" stroke="#8BC34A" strokeWidth="1.4" />
            <path d="M2 14.5H8.5C11 14.5 13 12.8 13.8 10" stroke="#8BC34A" strokeWidth="1.4" />
          </g>

          {/* Clean non-overlapping SOB wordmark centered below */}
          <text
            x="24"
            y="41.5"
            textAnchor="middle"
            fill="#2574A9"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="1"
            fontFamily="sans-serif"
          >
            SOB
          </text>
        </svg>
      </div>
    );
  }

  // 4. PT Variza Mitra Abadi (VMA) — Corporate VMA chevron mark
  if (brand === 'variza') {
    return (
      <div
        className={`shrink-0 flex items-center justify-center ${boxClass}`}
        title="PT Variza Mitra Abadi"
      >
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <path
            d="M8 11L15 24L22 11"
            stroke="#1E3A8A"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19 24L25.5 11L32 24"
            stroke="#334155"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="20"
            y="33.5"
            textAnchor="middle"
            fill="#1E3A8A"
            fontSize="6.8"
            fontWeight="700"
            letterSpacing="1.2"
            fontFamily="sans-serif"
          >
            VMA
          </text>
        </svg>
      </div>
    );
  }

  // 5. Universitas Brawijaya — Official Navy & Gold Crest Seal
  if (brand === 'brawijaya') {
    return (
      <div
        className={`shrink-0 flex items-center justify-center ${boxClass}`}
        title="Universitas Brawijaya"
      >
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="20" cy="20" r="16.5" fill="#0B2D5C" stroke="#D97706" strokeWidth="1.8" />
          <circle cx="20" cy="20" r="12.5" stroke="#FBBF24" strokeWidth="0.9" strokeDasharray="2 1.5" />
          <text
            x="20"
            y="23.5"
            textAnchor="middle"
            fill="#FBBF24"
            fontSize="11.5"
            fontWeight="700"
            fontFamily="serif"
          >
            UB
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`shrink-0 flex items-center justify-center ${boxClass}`} title={company}>
      <span className="font-serif text-xs font-semibold tracking-tight text-[#1E3A8A]">
        {getInitials(company)}
      </span>
    </div>
  );
};
