import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { Locale } from '../types/cv';

interface TimelineMilestone {
  id: string;
  expId: string;
  dateLabel: {
    id: string;
    en: string;
  };
  yearShort: string;
  roleTitle: {
    id: string;
    en: string;
  };
  organization: string;
  location: string;
  summary: {
    id: string;
    en: string;
  };
  isCurrent?: boolean;
}

interface CareerTimelineProps {
  locale: Locale;
  onSelectExperience: (expId: string) => void;
}

const MILESTONES: TimelineMilestone[] = [
  {
    id: 'tl-1',
    expId: 'exp-4',
    dateLabel: { id: 'Jul 2019 – Jul 2020', en: 'Jul 2019 – Jul 2020' },
    yearShort: '2019',
    roleTitle: { id: 'Finance Assistant', en: 'Finance Assistant' },
    organization: 'PT Wahyu Putra Mandiri Perkasa',
    location: 'Balikpapan',
    summary: {
      id: 'Mengelola timesheet multi-lokasi untuk perhitungan jam kerja dan lembur karyawan sebagai fondasi administrasi keuangan & operasional.',
      en: 'Collected multi-site timesheets to calculate working hours and overtime, building a disciplined financial and operational foundation.',
    },
  },
  {
    id: 'tl-2',
    expId: 'exp-4',
    dateLabel: { id: 'Jul 2020 – Des 2024', en: 'Jul 2020 – Dec 2024' },
    yearShort: '2020',
    roleTitle: { id: 'General Affairs', en: 'General Affairs' },
    organization: 'PT Wahyu Putra Mandiri Perkasa',
    location: 'East & West Kalimantan',
    summary: {
      id: 'Memimpin fasilitas kantor, pengadaan APD & seragam, negosiasi vendor, aset TI, pajak kendaraan & uji keur lintas site Kalimantan.',
      en: 'Directed office facilities, PPE & uniform procurement, vendor negotiations, IT assets, vehicle tax renewals, and keur inspections across Kalimantan sites.',
    },
  },
  {
    id: 'tl-3',
    expId: 'exp-5',
    dateLabel: { id: 'Sep 2020 – Des 2024', en: 'Sep 2020 – Dec 2024' },
    yearShort: '2020+',
    roleTitle: { id: 'Freelance HR-GA', en: 'Freelance HR-GA' },
    organization: 'PT Variza Mitra Abadi',
    location: 'Project-Based',
    summary: {
      id: 'Menjalankan dukungan HR-GA berbasis proyek paralel dengan peran utama: rekrutmen end-to-end, kontrak kerja, dan koordinasi vendor.',
      en: 'Delivered concurrent project-based HR-GA support alongside the primary role: end-to-end recruitment, contracts, and site vendor coordination.',
    },
  },
  {
    id: 'tl-4',
    expId: 'exp-3',
    dateLabel: { id: 'Mei 2025 – Jun 2025', en: 'May 2025 – Jun 2025' },
    yearShort: 'Mei 2025',
    roleTitle: { id: 'HR Representative', en: 'HR Representative' },
    organization: 'PT Sahabat Optimis Bersama',
    location: 'East Java',
    summary: {
      id: 'Penugasan klien di PT Surya Inti Aneka Pangan untuk rekrutmen, pelatihan tenaga kerja, absensi, pengupahan, dan hubungan industrial.',
      en: 'Client-site assignment at PT Surya Inti Aneka Pangan covering recruitment, training, attendance & wage administration, and employee relations.',
    },
  },
  {
    id: 'tl-5',
    expId: 'exp-2',
    dateLabel: { id: 'Agu 2025 – Des 2025', en: 'Aug 2025 – Dec 2025' },
    yearShort: 'Agu 2025',
    roleTitle: { id: 'HRGA Officer — KIA Wiyung', en: 'HRGA Officer — KIA Wiyung' },
    organization: 'Indomobil Group',
    location: 'Surabaya',
    summary: {
      id: 'Masuk ekosistem dealer Indomobil Group untuk mendukung operasional harian, perawatan fasilitas, inventaris, dan pengadaan cabang KIA Wiyung.',
      en: 'Joined Indomobil Group to manage daily General Affairs, facility upkeep, asset tracking, and vendor procurement at KIA Wiyung.',
    },
  },
  {
    id: 'tl-6',
    expId: 'exp-1',
    dateLabel: { id: 'Jan 2026 – Sekarang', en: 'Jan 2026 – Present' },
    yearShort: '2026',
    roleTitle: { id: 'HRGA Officer — Multi-Branch', en: 'HRGA Officer — Multi-Branch' },
    organization: 'Indomobil Group · 4 Cabang',
    location: 'Sidoarjo & Surabaya',
    summary: {
      id: 'Mendirikan AION Sidoarjo dan diperluas mengawasi 3 cabang tambahan di Surabaya (AION–Nissan Jemursari, Jeep/Citroën/Leapmotor A.Yani, Maxus Basuki Rahmat).',
      en: 'Established AION Sidoarjo and expanded to oversee 3 additional Surabaya branches (AION–Nissan Jemursari, Jeep/Citroën/Leapmotor A.Yani, Maxus Basuki Rahmat).',
    },
    isCurrent: true,
  },
];

export const CareerTimeline: React.FC<CareerTimelineProps> = ({
  locale,
  onSelectExperience,
}) => {
  const isId = locale === 'id';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const desktopLineRef = useRef<HTMLDivElement | null>(null);
  const mobileLineRef = useRef<HTMLDivElement | null>(null);
  const [reachedCount, setReachedCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState(MILESTONES.length - 1);

  const thresholdSteps = useMemo(
    () => MILESTONES.map((_, idx) => idx / Math.max(1, MILESTONES.length - 1)),
    []
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      if (desktopLineRef.current) desktopLineRef.current.style.transform = 'scaleX(1)';
      if (mobileLineRef.current) mobileLineRef.current.style.transform = 'scaleY(1)';
      setReachedCount(MILESTONES.length);
      return;
    }

    let rafId = 0;
    let lastReached = -1;

    const updateProgress = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const start = viewportH * 0.85;
      const end = viewportH * 0.32;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0, Math.min(1, raw));

      // Update line transform directly without triggering React re-renders
      if (desktopLineRef.current) {
        desktopLineRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }
      if (mobileLineRef.current) {
        mobileLineRef.current.style.transform = `scaleY(${clamped.toFixed(4)})`;
      }

      // Only trigger state update when an actual milestone dot threshold is crossed
      let reached = 0;
      for (let i = 0; i < thresholdSteps.length; i++) {
        if (clamped >= thresholdSteps[i] - 0.05) reached = i + 1;
      }
      if (reached !== lastReached) {
        lastReached = reached;
        setReachedCount(reached);
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [thresholdSteps]);

  const activeMilestone = MILESTONES[activeIndex] ?? MILESTONES[MILESTONES.length - 1];

  return (
    <div
      ref={containerRef}
      className="no-print mt-12 border-t border-[#E5E5E5] pt-10 sm:mt-14 sm:pt-12"
      aria-label={isId ? 'Linimasa perjalanan karier 2019 hingga sekarang' : 'Career journey timeline from 2019 to present'}
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-[#0C0407] sm:text-xl">
            {isId ? 'Perjalanan Karier (2019 – Sekarang)' : 'Career Journey (2019 – Present)'}
          </h3>
          <p className="mt-1 text-xs text-[#666666] sm:text-sm">
            {isId
              ? 'Pilih titik tahun untuk melihat transisi peran dan melompat ke detail pengalaman.'
              : 'Select any milestone to inspect the transition and jump to the corresponding role.'}
          </p>
        </div>
        <div className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums whitespace-nowrap">
          {String(activeIndex + 1).padStart(2, '0')} / {String(MILESTONES.length).padStart(2, '0')}
        </div>
      </div>

      {/* Desktop Horizontal Scroll-Drawn Timeline */}
      <div className="relative mt-8 hidden md:block">
        {/* Base Hairline Track */}
        <div
          aria-hidden="true"
          className="absolute top-[11px] right-0 left-0 h-[1.5px] bg-[#E5E5E5]"
        />
        {/* Active Scroll-Drawn Line (compositor-only scaleX via ref) */}
        <div
          ref={desktopLineRef}
          aria-hidden="true"
          className="absolute top-[11px] right-0 left-0 h-[1.5px] origin-left bg-[#0C0407] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />

        <div className="relative grid grid-cols-6 gap-4">
          {MILESTONES.map((milestone, idx) => {
            const isActive = idx === activeIndex;
            const isReached = idx < reachedCount;

            return (
              <button
                key={milestone.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className="group flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] rounded-lg"
              >
                {/* Node Dot aligned with hairline */}
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <span
                    className={`h-3 w-3 rounded-full border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? 'scale-125 border-[#1E3A8A] bg-[#1E3A8A] shadow-[0_0_0_4px_rgba(30,58,138,0.14)]'
                        : isReached
                          ? 'border-[#0C0407] bg-[#0C0407]'
                          : 'border-[#CCCCCC] bg-white'
                    }`}
                  />
                </span>

                {/* Clean Unboxed Metadata */}
                <span
                  className={`mt-3 font-mono text-xs font-semibold tabular-nums transition-colors duration-200 ${
                    isActive
                      ? 'text-[#1E3A8A]'
                      : isReached
                        ? 'text-[#0C0407]'
                        : 'text-[#888888]'
                  }`}
                >
                  {milestone.yearShort}
                </span>
                <span
                  className={`mt-1 text-sm font-semibold leading-snug transition-colors duration-200 ${
                    isActive ? 'text-[#0C0407]' : 'text-[#4C4C4C] group-hover:text-[#0C0407]'
                  }`}
                >
                  {milestone.roleTitle[locale]}
                </span>
                <span className="mt-0.5 text-xs text-[#666666] leading-snug">
                  {milestone.organization}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Scroll-Drawn Timeline */}
      <div className="relative mt-7 pl-7 md:hidden">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[11px] w-[1.5px] bg-[#E5E5E5]"
        />
        <div
          ref={mobileLineRef}
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[11px] w-[1.5px] origin-top bg-[#0C0407] will-change-transform"
          style={{ transform: 'scaleY(0)' }}
        />

        <div className="space-y-4">
          {MILESTONES.map((milestone, idx) => {
            const isActive = idx === activeIndex;
            const isReached = idx < reachedCount;

            return (
              <button
                key={milestone.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                }}
                aria-pressed={isActive}
                className="relative flex min-h-[44px] w-full flex-col items-start rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-2.5 -left-[21px] h-3 w-3 rounded-full border transition-all duration-300 ${
                    isActive
                      ? 'scale-125 border-[#1E3A8A] bg-[#1E3A8A] shadow-[0_0_0_4px_rgba(30,58,138,0.14)]'
                      : isReached
                        ? 'border-[#0C0407] bg-[#0C0407]'
                        : 'border-[#CCCCCC] bg-white'
                  }`}
                />
                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      isActive ? 'text-[#1E3A8A]' : 'text-[#4C4C4C]'
                    }`}
                  >
                    {milestone.dateLabel[locale]}
                  </span>
                  <span aria-hidden="true" className="text-[#CCCCCC]">·</span>
                  <span className="text-[#666666]">{milestone.location}</span>
                </div>
                <span
                  className={`mt-0.5 text-sm font-semibold ${
                    isActive ? 'text-[#0C0407]' : 'text-[#333333]'
                  }`}
                >
                  {milestone.roleTitle[locale]}
                </span>
                <span className="text-xs text-[#666666]">{milestone.organization}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Milestone Detail Strip (Single-level clean elevation) */}
      <div
        key={activeMilestone.id}
        className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E5E5] bg-[#F9F9F9] p-5 transition-opacity duration-300 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666666]">
            <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
              {activeMilestone.dateLabel[locale]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#0C0407]">{activeMilestone.organization}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMilestone.location}</span>
          </div>
          <h4 className="mt-1.5 text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg">
            {activeMilestone.roleTitle[locale]}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-[#4C4C4C]">
            {activeMilestone.summary[locale]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectExperience(activeMilestone.expId)}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#0C0407] bg-white px-4 py-2 text-xs font-semibold text-[#0C0407] transition-colors duration-200 hover:bg-[#0C0407] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
        >
          <span>{isId ? 'Lihat Detail Peran' : 'View Role Details'}</span>
          <ArrowDownRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
