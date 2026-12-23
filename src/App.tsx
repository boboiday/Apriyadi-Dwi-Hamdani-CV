import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Globe,
  Mail,
  Phone,
  X,
} from 'lucide-react';
import { DEFAULT_CV_DATA } from './data/defaultCV';
import { CertificationItem, ExperienceTrack, Locale } from './types/cv';
import { CompanyLogo } from './components/CompanyLogo';
import { InteractiveHoverGrid } from './components/InteractiveHoverGrid';
import { SlidingList } from './components/SlidingList';
import { BottomNav } from './components/BottomNav';
import { ScrollProgress } from './components/ScrollProgress';
import { InteractiveMetrics } from './components/InteractiveMetrics';
import { CareerTimeline } from './components/CareerTimeline';
import { IntroSignature } from './components/IntroSignature';
import { ATSResume } from './components/ATSResume';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { useScrollParallax } from './hooks/useScrollParallax';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const LOCALE_KEY = 'apriyadi_dwi_hamdani_locale_v2';

export default function App() {
  const cv = DEFAULT_CV_DATA;

  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      return saved === 'id' ? 'id' : 'en';
    } catch {
      return 'en';
    }
  });

  const [trackFilter, setTrackFilter] = useState<ExperienceTrack>('all');
  const [openCertId, setOpenCertId] = useState<string>(
    () => DEFAULT_CV_DATA.certifications[0]?.id ?? 'cert-1'
  );
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const [portraitError, setPortraitError] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [highlightedExpId, setHighlightedExpId] = useState<string | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LOCALE_KEY, locale);
      document.documentElement.lang = locale;
    } catch {
      // Ignore storage issues
    }
  }, [locale]);

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;

    const updateHeroEntrance = () => {
      rafId = 0;
      const el = heroContentRef.current;
      const intro = document.getElementById('intro');
      if (!el || !intro) return;

      const introH = Math.max(1, intro.offsetHeight);
      const scrollY = window.scrollY || window.pageYOffset || 0;
      // Progress from 0 (at top of intro) to 1 (hero reaches viewport top)
      const t = Math.max(0, Math.min(1, (scrollY - introH * 0.08) / (introH * 0.72)));
      // Smooth cubic ease-out for calm, cinematic settling
      const eased = 1 - Math.pow(1 - t, 3);

      const translateY = (1 - eased) * 32;
      const scale = 0.98 + eased * 0.02;
      const opacity = 0.35 + eased * 0.65;

      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateHeroEntrance);
    };

    updateHeroEntrance();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>('[data-spotlight]');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const isId = locale === 'id';
  useScrollParallax(`${locale}-${trackFilter}`);
  const lenisRef = useSmoothScroll(Boolean(selectedCert));

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const focusExperience = (expId: string) => {
    setTrackFilter('all');
    setHighlightedExpId(expId);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`exp-card-${expId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    window.setTimeout(() => {
      setHighlightedExpId((prev) => (prev === expId ? null : prev));
    }, 1800);
  };

  const handleMetricClick = (index: number) => {
    if (index === 0) {
      setTrackFilter('all');
      document.getElementById('experience-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (index === 1) {
      focusExperience('exp-1');
      return;
    }
    if (index === 2) {
      focusExperience('exp-4');
      return;
    }
    if (index === 3) {
      document.getElementById('kredensial')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredExperiences = cv.experiences.filter((exp) => {
    if (trackFilter === 'all') return true;
    return exp.track === trackFilter || exp.track === 'both';
  });

  const linkedinHandle = cv.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#0C0407]">
      <ScrollProgress />

      {/* Dedicated Print-Only ATS-Friendly Resume */}
      <ATSResume cv={cv} locale={locale} />

      <main className="pb-24 sm:pb-28 print:hidden">
        {/* Full-page Handwritten HMDN Opening Cover */}
        <IntroSignature
          locale={locale}
          onEnter={() => {
            const target = document.getElementById('profil');
            if (!target) return;
            if (lenisRef.current) {
              lenisRef.current.scrollTo(target, { offset: -8, duration: 1.2 });
            } else {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        />

        {/* SECTION 1: EASTON-STYLE HERO CENTERPIECE (#profil) — glides up OVER receding intro cover */}
        <section
          id="profil"
          className="relative z-10 scroll-mt-24 bg-[linear-gradient(180deg,#FFFFFF_0%,#F9F9F9_100%)] pt-10 pb-14 shadow-[0_-24px_60px_rgba(12,4,7,0.045)] sm:pt-16 sm:pb-20 print:bg-white print:pt-0 print:pb-4 print:shadow-none"
        >
          <div
            data-parallax-y="-44"
            className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
          >
            <InteractiveHoverGrid cellSize={56} />
          </div>
          <div
            ref={heroContentRef}
            className="relative z-10 mx-auto max-w-6xl px-4 will-change-transform sm:px-6 print:px-0"
          >
            {/* Top Language Switcher + Centered Display Headline */}
            <div data-parallax-y="18" className="will-change-transform print:hidden">
              <div className="mx-auto max-w-4xl text-center reveal-up">
              <div className="mb-5 flex justify-center">
                <div
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F3F3F3] p-1"
                  role="group"
                  aria-label={isId ? 'Pilihan bahasa' : 'Language selector'}
                >
                  <Globe className="ml-2 mr-0.5 h-3.5 w-3.5 text-[#666666]" />
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'en'
                        ? 'bg-white text-[#0C0407] shadow-xs'
                        : 'text-[#666666] hover:text-[#0C0407]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('id')}
                    className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'id'
                        ? 'bg-white text-[#0C0407] shadow-xs'
                        : 'text-[#666666] hover:text-[#0C0407]'
                    }`}
                  >
                    ID
                  </button>
                </div>
              </div>

              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[#0C0407] text-balance sm:text-6xl lg:text-[4.25rem] lg:leading-[1.05]">
                {isId ? (
                  <>
                    Halo, saya {cv.fullName.split(' ')[0]}
                    <span className="mt-1 block text-[#4C4C4C]">Human Resource &amp; General Affair</span>
                  </>
                ) : (
                  <>
                    Hey, I&apos;m {cv.fullName.split(' ')[0]}
                    <span className="mt-1 block text-[#4C4C4C]">Human Resource &amp; General Affair</span>
                  </>
                )}
              </h1>
              </div>
            </div>

            {/* Middle 3-Column Balanced Grid: Left Contacts/LinkedIn, Center Portrait, Right Bio */}
            <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10 print:hidden">
              {/* Left Column: Email, Phone, LinkedIn */}
              <div data-parallax-y="32" className="order-2 w-full will-change-transform lg:order-1 lg:col-span-4">
                <div className="reveal-up reveal-delay-1">
                <div className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                  {isId ? 'Profil & Kontak' : 'Profile & Contact'}
                </div>

                <SlidingList
                  className="mt-3 border-y border-[#E5E5E5] text-xs"
                  highlightClassName="bg-[#0C0407]/[0.045]"
                >
                  <div className="divide-y divide-[#E5E5E5]">
                    <div
                      data-sliding-item
                      className="flex items-center justify-between gap-2 px-2 py-3 transition-opacity duration-200 group-hover/sliding:opacity-55 hover:!opacity-100"
                    >
                      <a
                        href={`mailto:${cv.email}`}
                        className="inline-flex min-w-0 items-center gap-2 font-medium text-[#0C0407] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1 hover:underline underline-offset-4"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                        <span className="truncate">{cv.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(cv.email, 'email')}
                        className="inline-flex shrink-0 items-center gap-1 text-[#666666] hover:text-[#0C0407]"
                      >
                        {copiedField === 'email' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                            <span className="font-semibold text-[#1E3A8A]">{isId ? 'Tersalin' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{isId ? 'Salin' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div
                      data-sliding-item
                      className="flex items-center justify-between gap-2 px-2 py-3 transition-opacity duration-200 group-hover/sliding:opacity-55 hover:!opacity-100"
                    >
                      <a
                        href={`tel:${cv.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 font-mono font-medium text-[#0C0407] tabular-nums transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1 hover:underline underline-offset-4"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                        <span>{cv.phone}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(cv.phone, 'phone')}
                        className="inline-flex shrink-0 items-center gap-1 text-[#666666] hover:text-[#0C0407]"
                      >
                        {copiedField === 'phone' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                            <span className="font-semibold text-[#1E3A8A]">{isId ? 'Tersalin' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{isId ? 'Salin' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div
                      data-sliding-item
                      className="flex items-center justify-between gap-2 px-2 py-3 transition-opacity duration-200 group-hover/sliding:opacity-55 hover:!opacity-100"
                    >
                      <a
                        href={cv.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-w-0 items-center gap-2 font-medium text-[#0C0407] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1 hover:text-[#1E3A8A] hover:underline underline-offset-4"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                        <span className="truncate">{linkedinHandle}</span>
                      </a>
                      <span className="shrink-0 text-[#666666]">LinkedIn</span>
                    </div>
                  </div>
                </SlidingList>
                </div>
              </div>

              {/* Center Column: Clean Elevated Portrait (counter-parallax + image glide inside frame) */}
              <div data-parallax-y="-26" className="order-1 will-change-transform lg:order-2 lg:col-span-4">
                <div className="flex flex-col items-center reveal-up reveal-delay-2">
                <div
                  className="group/portrait aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#0F3460] shadow-[0_8px_30px_rgba(12,4,7,0.06)] transition-shadow duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_18px_45px_rgba(12,4,7,0.12)]"
                >
                  {!portraitError && cv.portraitUrl ? (
                    <img
                      src={cv.portraitUrl}
                      alt={cv.fullName}
                      data-parallax-img="9"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="h-full w-full object-cover object-top will-change-transform transition-transform duration-300 ease-out"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#F3F3F3] p-6 text-center">
                      <span className="text-5xl font-semibold tracking-tight text-[#0C0407]">
                        {cv.initials}
                      </span>
                      <span className="mt-2 text-xs text-[#4C4C4C]">{cv.fullName}</span>
                    </div>
                  )}
                </div>

                {/* Clean Centered Experience Summary beneath portrait */}
                <div className="mt-4 text-center">
                  <div className="font-mono text-sm font-semibold tracking-tight text-[#0C0407] tabular-nums">
                    7+ {isId ? 'Tahun Pengalaman' : 'Years Experience'}
                  </div>
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {isId
                      ? 'Operasional Multi-Cabang · Jawa Timur & Kalimantan'
                      : 'Multi-Branch Operations · East Java & Kalimantan'}
                  </p>
                </div>
                </div>
              </div>

              {/* Right Column: Positioning Paragraph */}
              <div data-parallax-y="44" className="order-3 will-change-transform lg:col-span-4">
                <p className="text-[15px] leading-[1.75] text-[#4C4C4C] reveal-up reveal-delay-3">
                  {isId
                    ? 'Memastikan kesiapan cabang dealer, infrastruktur fasilitas, perizinan usaha, serta koordinasi vendor dan administrasi HR berjalan tertib tanpa hambatan.'
                    : 'Ensuring dealer branch readiness, facility infrastructure, business licensing, vendor coordination, and HR workflows run seamlessly every day.'}
                </p>
              </div>
            </div>

            {/* Bottom Centered Lead Bio */}
            <div data-parallax-y="20" className="mx-auto mt-12 max-w-3xl text-center will-change-transform print:mt-0 print:max-w-none print:text-left">
              <p className="text-[15px] leading-[1.8] text-[#4C4C4C] sm:text-base print:text-sm print:text-neutral-800 reveal-up reveal-delay-3">
                {cv.summary[locale]}
              </p>
            </div>
          </div>
        </section>

        {/* Subtle Editorial Marquee Divider */}
        <MarqueeRibbon
          tone="light"
          durationSec={38}
          items={
            isId
              ? [
                  'General Affairs',
                  'Operasional Multi-Cabang',
                  'Infrastruktur Fasilitas',
                  'Perizinan & NIB',
                  'Negosiasi Vendor',
                  'Manajemen Aset & Armada',
                  'Rekrutmen & Onboarding',
                ]
              : [
                  'General Affairs',
                  'Multi-Branch Operations',
                  'Facility Infrastructure',
                  'NIB & Business Licensing',
                  'Vendor Negotiation',
                  'Asset & Fleet Control',
                  'Recruitment & Onboarding',
                ]
          }
        />

        {/* SECTION 2: METRICS & PROFESSIONAL EXPERIENCE (#pengalaman) */}
        <section id="pengalaman" className="relative z-10 scroll-mt-24 bg-white py-14 sm:py-20 print:border-0 print:py-4">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 print:px-0">
            <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end print:pb-2">
              <div data-parallax-y="22" className="will-change-transform">
                <div className="mb-2 font-mono text-xs font-medium text-[#666666] tabular-nums print:hidden">
                  01 · {isId ? 'Karier' : 'Experience'}
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0C0407] sm:text-5xl print:text-xl">
                  {isId ? 'Rekam Jejak & Karier' : 'Track Record & Career'}
                </h2>
              </div>
              <p data-parallax-y="34" className="max-w-md text-sm leading-relaxed text-[#4C4C4C] will-change-transform print:hidden">
                {isId
                  ? 'Kepercayaan dibangun melalui konsistensi eksekusi operasional cabang, kepatuhan regulasi, dan layanan karyawan.'
                  : 'Trust earned through steady execution across dealer launches, regulatory administration, and day-to-day branch reliability.'}
              </p>
            </div>

            {/* 4 Interactive Animated KPI Metric Blocks (mobile overflow-safe) */}
            <div data-parallax-y="-14" className="will-change-transform">
              <InteractiveMetrics
                metrics={cv.metrics}
                locale={locale}
                onMetricClick={handleMetricClick}
              />
            </div>

            {/* Interactive Scroll-Drawn Career Journey Timeline (2019–Present) */}
            <CareerTimeline
              locale={locale}
              onSelectExperience={focusExperience}
            />

            {/* Experience Filter Bar */}
            <div
              id="experience-list"
              className="mt-12 flex scroll-mt-10 flex-col justify-between gap-3 border-b border-[#E5E5E5] pb-4 sm:flex-row sm:items-center print:mt-6 print:border-neutral-900 print:pb-2"
            >
              <h3 className="text-xl font-semibold tracking-tight text-[#0C0407] sm:text-2xl print:text-lg">
                {isId ? 'Riwayat Pengalaman Profesional' : 'Professional Experience'}
              </h3>

              <div className="grid w-full grid-cols-3 gap-1 rounded-full border border-[#E5E5E5] bg-[#F3F3F3] p-1 sm:inline-flex sm:w-auto no-print">
                <button
                  type="button"
                  onClick={() => setTrackFilter('all')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'all'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  {isId ? `Semua (${cv.experiences.length})` : `All (${cv.experiences.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('ga')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'ga'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  GA &amp; Ops
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('hr')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'hr'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  HR &amp; Admin
                </button>
              </div>
            </div>

            {/* Experience Stack with smooth sliding highlight & sibling fade */}
            <SlidingList
              className="mt-6 print:mt-2"
              highlightClassName="rounded-2xl border border-[#0C0407]/15 bg-[#F9F9F9]"
            >
              <div className="space-y-4 print:space-y-0 print:divide-y print:divide-neutral-200">
                {filteredExperiences.map((exp, idx) => {
                  const isHighlighted = highlightedExpId === exp.id;
                  return (
                  <div
                    key={exp.id}
                    data-scroll-reveal
                    style={{ transitionDelay: `${Math.min(idx * 55, 220)}ms` }}
                  >
                  <article
                    id={`exp-card-${exp.id}`}
                    data-sliding-item
                    data-spotlight
                    className={`group/row grid scroll-mt-24 grid-cols-1 gap-5 rounded-2xl border bg-transparent p-5 transition-[opacity,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/sliding:opacity-55 hover:!opacity-100 hover:border-transparent sm:p-7 md:grid-cols-12 md:gap-8 print:rounded-none print:border-0 print:px-0 print:py-4 print-break-inside-avoid print:!opacity-100 ${
                      isHighlighted
                        ? 'border-[#1E3A8A] ring-2 ring-[#1E3A8A]/20 !opacity-100'
                        : 'border-[#E5E5E5]'
                    }`}
                  >
                    <div className="min-w-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:translate-x-1 md:col-span-4">
                      <div className="flex items-start gap-3.5">
                        <CompanyLogo company={exp.company} logoUrl={exp.logoUrl} />
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                            {exp.period}
                          </div>
                          <div className="mt-1 break-words text-sm font-semibold leading-snug text-[#0C0407]">
                            {exp.company}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#666666]">
                            <span>{exp.employmentType[locale]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{exp.location}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0 md:col-span-8">
                      <h4 className="text-lg font-semibold leading-snug tracking-tight text-[#0C0407] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:translate-x-1 sm:text-xl print:text-base">
                        {exp.role[locale]}
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4C4C4C] sm:mt-3.5 print:mt-2 print:space-y-1.5">
                        {exp.highlights[locale].map((point, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0C0407]"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 break-words">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                  </div>
                  );
                })}
              </div>
            </SlidingList>
          </div>
        </section>

        {/* Secondary Reverse Editorial Marquee Divider */}
        <MarqueeRibbon
          tone="muted"
          direction="right"
          durationSec={42}
          items={
            isId
              ? [
                  'Indomobil Group',
                  'AION Sidoarjo',
                  'Surabaya Multi-Branch',
                  'Jawa Timur & Kalimantan',
                  '7+ Tahun Pengalaman',
                  '4 Sertifikasi HR Kelas.com',
                ]
              : [
                  'Indomobil Group',
                  'AION Sidoarjo',
                  'Surabaya Multi-Branch',
                  'East Java & Kalimantan',
                  '7+ Years Track Record',
                  '4 Kelas.com HR Certifications',
                ]
          }
        />

        {/* SECTION 6: EDUCATION, LANGUAGES & CERTIFICATIONS ACCORDION (#kredensial — Sticky Editorial Split) */}
        <section
          id="kredensial"
          className="relative z-10 scroll-mt-24 bg-[#F9F9F9] py-14 sm:py-20 print:border-0 print:bg-white print:py-4"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 print:px-0">
            <div data-parallax-y="22" className="flex flex-col justify-between gap-4 pb-8 will-change-transform sm:flex-row sm:items-end print:border-b print:border-neutral-900 print:pb-2">
              <div>
                <div className="mb-2 font-mono text-xs font-medium text-[#666666] tabular-nums print:hidden">
                  02 · {isId ? 'Kredensial' : 'Credentials'}
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0C0407] sm:text-5xl print:text-xl">
                  {isId ? 'Pendidikan & Sertifikasi' : 'Education & Certifications'}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:gap-5">
              {/* Left Column: Education & Languages — smoothly pinned on desktop while scrolling certifications */}
              <div className="space-y-5 lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
                <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 print:rounded-none print:border-0 print:p-0">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                    {isId ? 'Pendidikan Tinggi' : 'Education'}
                  </h3>
                  <div className="mt-4 divide-y divide-[#E5E5E5]">
                    {cv.education.map((edu) => (
                      <div key={edu.id} className="py-4 first:pt-0 last:pb-0 print-break-inside-avoid">
                        <div className="flex items-start gap-3.5">
                          <CompanyLogo company={edu.institution} logoUrl={edu.logoUrl} size="md" />
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                              {edu.period}
                            </div>
                            <h4 className="mt-1 text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg print:text-base">
                              {edu.degree[locale]}
                            </h4>
                            <div className="mt-0.5 text-sm text-[#333333]">{edu.field[locale]}</div>
                            <div className="mt-1 text-xs text-[#666666]">
                              {edu.institution} · {edu.location}
                            </div>
                            {edu.notes && (
                              <p className="mt-2.5 text-xs leading-relaxed text-[#4C4C4C]">
                                {edu.notes[locale]}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 print:rounded-none print:border-0 print:p-0 print-break-inside-avoid">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                    {isId ? 'Bahasa' : 'Languages'}
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    {cv.languages.map((lang) => (
                      <div
                        key={lang.name.en}
                        className="flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-2.5 last:border-0 last:pb-0"
                      >
                        <dt className="font-medium text-[#0C0407]">{lang.name[locale]}</dt>
                        <dd className="text-xs text-[#666666]">{lang.proficiency[locale]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Right Column: Interactive Certifications Accordion with smooth sliding hover */}
              <div className="lg:col-span-7">
                <SlidingList
                  className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white print:rounded-none print:border-x-0"
                  highlightClassName="bg-[#0C0407]/[0.035]"
                  selector="[data-sliding-cert]"
                >
                  <div className="divide-y divide-[#E5E5E5]">
                    {cv.certifications.map((cert) => {
                      const isOpen = openCertId === cert.id;
                      return (
                        <div key={cert.id} className="print-break-inside-avoid">
                          <button
                            type="button"
                            data-sliding-cert
                            onClick={() =>
                              setOpenCertId((prev) => (prev === cert.id ? '' : cert.id))
                            }
                            aria-expanded={isOpen}
                            className="group/cert flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-opacity duration-200 group-hover/sliding:opacity-65 hover:!opacity-100 sm:px-6 sm:py-5 no-print"
                          >
                            <div className="flex min-w-0 items-start gap-3.5 transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cert:translate-x-1">
                              <CompanyLogo company={cert.issuer} size="sm" />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666666]">
                                  <span>{cert.issuer}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                                    {cert.year}
                                  </span>
                                  {cert.credentialId && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono text-[#4C4C4C] tabular-nums">
                                        {cert.credentialId}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h3 className="mt-1 break-words text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg">
                                  {cert.title}
                                </h3>
                              </div>
                            </div>

                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-[#4C4C4C] transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-[#0C0407]' : ''
                              }`}
                            />
                          </button>

                        <div
                          className={`${
                            isOpen ? 'block' : 'hidden print:block'
                          } border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-4 sm:px-6 print:bg-white print:px-0 print:py-2`}
                        >
                          <div className="hidden print:flex items-center justify-between gap-4 text-xs font-semibold text-[#0C0407] mb-1">
                            <span>{cert.title}</span>
                            <span className="font-mono text-[#1E3A8A] tabular-nums">
                              {cert.issuer} · {cert.year}
                              {cert.credentialId ? ` · ${cert.credentialId}` : ''}
                            </span>
                          </div>

                          {cert.instructor && (
                            <div className="mb-2 text-xs text-[#666666]">
                              {isId ? 'Instruktur' : 'Instructor'}:{' '}
                              <span className="font-medium text-[#0C0407]">{cert.instructor}</span>
                            </div>
                          )}

                          <p className="text-xs leading-relaxed text-[#4C4C4C] sm:text-sm">
                            {cert.competencies[locale]}
                          </p>

                          {(cert.imageUrl || cert.pdfUrl) && (
                            <div className="mt-4 flex flex-col gap-4 border-t border-[#E5E5E5] pt-4 sm:flex-row sm:items-center sm:justify-between no-print">
                              {cert.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCert(cert)}
                                  className="group relative aspect-[1.414/1] w-44 shrink-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white text-left transition-colors hover:border-[#0C0407] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
                                  aria-label={
                                    isId
                                      ? `Lihat sertifikat ${cert.title}`
                                      : `View certificate ${cert.title}`
                                  }
                                >
                                  <img
                                    src={cert.imageUrl}
                                    alt={cert.title}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                                  />
                                </button>
                              )}

                              <div className="flex flex-wrap items-center gap-2.5">
                                {cert.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCert(cert)}
                                    className="btn-anim btn-anim-light group inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
                                  >
                                    <Eye className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
                                    <span className="btn-roll">
                                      <span>{isId ? 'Lihat Sertifikat' : 'View Certificate'}</span>
                                      <span aria-hidden="true">
                                        {isId ? 'Lihat Sertifikat' : 'View Certificate'}
                                      </span>
                                    </span>
                                  </button>
                                )}
                                {cert.pdfUrl && (
                                  <a
                                    href={cert.pdfUrl}
                                    download={`${cert.credentialId ?? cert.id}.pdf`}
                                    className="btn-anim btn-anim-dark group inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
                                  >
                                    <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                                    <span className="btn-roll">
                                      <span>{isId ? 'Unduh PDF' : 'Download PDF'}</span>
                                      <span aria-hidden="true">
                                        {isId ? 'Unduh PDF' : 'Download PDF'}
                                      </span>
                                    </span>
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </SlidingList>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Certificate Lightbox Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs sm:p-6 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666666]">
                  <span>{selectedCert.issuer}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                    {selectedCert.year}
                  </span>
                  {selectedCert.credentialId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#4C4C4C] tabular-nums">
                        {selectedCert.credentialId}
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="certificate-modal-title"
                  className="mt-1 text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg"
                >
                  {selectedCert.title}
                </h3>
                {selectedCert.instructor && (
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {isId ? 'Instruktur' : 'Instructor'}:{' '}
                    <span className="font-medium text-[#0C0407]">{selectedCert.instructor}</span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label={isId ? 'Tutup pratinjau sertifikat' : 'Close certificate preview'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E5E5] text-[#4C4C4C] transition-colors hover:border-[#0C0407] hover:text-[#0C0407]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto bg-[#F9F9F9] p-4 sm:p-6">
              {selectedCert.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
                  <img
                    src={selectedCert.imageUrl}
                    alt={selectedCert.title}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="mx-auto max-h-[60vh] w-auto object-contain"
                  />
                </div>
              )}
              <p className="mt-4 text-xs leading-relaxed text-[#4C4C4C] sm:text-sm">
                {selectedCert.competencies[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E5E5] bg-white px-5 py-3.5 sm:px-6">
              {selectedCert.pdfUrl && (
                <a
                  href={selectedCert.pdfUrl}
                  download={`${selectedCert.credentialId ?? selectedCert.id}.pdf`}
                  className="btn-anim btn-anim-dark group inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
                >
                  <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                  <span className="btn-roll">
                    <span>{isId ? 'Unduh PDF Asli' : 'Download Original PDF'}</span>
                    <span aria-hidden="true">
                      {isId ? 'Unduh PDF Asli' : 'Download Original PDF'}
                    </span>
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="btn-anim btn-anim-light inline-flex min-h-[38px] items-center whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
              >
                <span className="btn-roll">
                  <span>{isId ? 'Tutup' : 'Close'}</span>
                  <span aria-hidden="true">{isId ? 'Tutup' : 'Close'}</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav
        fullName={cv.fullName}
        initials={cv.initials}
        linkedinUrl={cv.linkedinUrl}
        locale={locale}
        onChangeLocale={setLocale}
        onPrint={handlePrint}
      />
    </div>
  );
}
