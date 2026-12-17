import React, { useState } from 'react';

interface CompanyLogoProps {
  company: string;
  logoUrl?: string;
  size?: 'sm' | 'md';
}

type MatchedBrand = 'indomobil' | 'sahabat' | 'wahyu' | 'brawijaya' | 'kelas' | 'generic';

const BRAND_LOGO_MAP: Record<Exclude<MatchedBrand, 'generic'>, { src: string; alt: string }> = {
  indomobil: {
    src: '/assets/aistudio/image_51b872fa.png',
    alt: 'Indomobil Group',
  },
  wahyu: {
    src: '/assets/logo-wpmp.png',
    alt: 'PT Wahyu Putra Mandiri Perkasa',
  },
  sahabat: {
    src: '/assets/logo-sob.png',
    alt: 'PT Sahabat Optimis Bersama',
  },
  brawijaya: {
    src: '/assets/logo-ub.png',
    alt: 'Universitas Brawijaya',
  },
  kelas: {
    src: '/assets/logo-kelas.png',
    alt: 'Kelas.com',
  },
};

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
  if (normalized.includes('brawijaya')) {
    return 'brawijaya';
  }
  if (normalized.includes('kelas')) {
    return 'kelas';
  }
  return 'generic';
}

function getInitials(company: string): string {
  const cleaned = company
    .replace(/^(PT|CV|UD)\.?\s+/i, '')
    .split(/[\s—-]+/)
    .filter(Boolean);
  if (cleaned.length === 0) return 'CO';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  if (cleaned.length >= 3) return `${cleaned[0][0]}${cleaned[1][0]}${cleaned[2][0]}`.toUpperCase();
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
      ? 'h-10 w-10 rounded-lg border border-[#E2E8F0] bg-white p-1 print:h-8 print:w-8 print:border-neutral-300'
      : 'h-12 w-12 rounded-lg border border-[#E2E8F0] bg-white p-1 print:h-10 print:w-10 print:border-neutral-300';

  const resolvedAsset =
    logoUrl && !imgError
      ? { src: logoUrl, alt: company }
      : brand !== 'generic' && !imgError
        ? BRAND_LOGO_MAP[brand]
        : null;

  if (resolvedAsset) {
    return (
      <div
        className={`shrink-0 flex items-center justify-center overflow-hidden ${boxClass}`}
        title={resolvedAsset.alt}
      >
        <img
          src={resolvedAsset.src}
          alt={resolvedAsset.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 flex items-center justify-center ${
        size === 'sm'
          ? 'h-10 w-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 print:h-8 print:w-8 print:border-neutral-300'
          : 'h-12 w-12 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 print:h-10 print:w-10 print:border-neutral-300'
      }`}
      title={company}
    >
      <span className="font-mono text-[11px] font-semibold tracking-tight text-[#1E3A8A]">
        {getInitials(company)}
      </span>
    </div>
  );
};
