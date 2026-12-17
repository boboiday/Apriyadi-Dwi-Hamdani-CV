import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import { DEFAULT_CV_DATA } from './data/defaultCV';
import { CVData, ExperienceTrack, Locale, ProjectItem } from './types/cv';
import { CVEditorModal } from './components/CVEditorModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CompanyLogo } from './components/CompanyLogo';

const STORAGE_KEY = 'apriyadi_dwi_hamdani_cv_v2';
const LOCALE_KEY = 'apriyadi_dwi_hamdani_locale_v2';

export default function App() {
  const [cv, setCv] = useState<CVData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CVData;
        if (parsed && parsed.fullName && Array.isArray(parsed.experiences)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default CV data
    }
    return DEFAULT_CV_DATA;
  });

  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      return saved === 'id' ? 'id' : 'en';
    } catch {
      return 'en';
    }
  });

  const [trackFilter, setTrackFilter] = useState<ExperienceTrack>('all');
  const [portraitError, setPortraitError] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
    } catch {
      // Ignore storage quota issues
    }
  }, [cv]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCALE_KEY, locale);
      document.documentElement.lang = locale;
    } catch {
      // Ignore storage issues
    }
  }, [locale]);

  const isId = locale === 'id';

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setCv(DEFAULT_CV_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage issues
    }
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

  const filteredExperiences = cv.experiences.filter((exp) => {
    if (trackFilter === 'all') return true;
    return exp.track === trackFilter || exp.track === 'both';
  });

  const linkedinHandle = cv.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F5F6F8] text-[#0F172A]">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/90 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-8 sm:px-6 sm:py-4">
          {/* Zone 1: Wordmark */}
          <a
            href="#profil"
            className="max-w-[195px] truncate font-serif text-base font-semibold tracking-tight text-[#0F172A] sm:max-w-none sm:text-lg"
          >
            {cv.fullName}
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label={isId ? 'Navigasi utama' : 'Primary navigation'}
            className="hidden items-center gap-6 text-sm font-medium text-[#475569] md:flex"
          >
            <a
              href="#profil"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              {isId ? 'Profil' : 'Profile'}
            </a>
            <a
              href="#pengalaman"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              {isId ? 'Pengalaman' : 'Experience'}
            </a>
            <a
              href="#mandat"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              {isId ? 'Mandat' : 'Mandates'}
            </a>
            <a
              href="#kredensial"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              {isId ? 'Kredensial' : 'Credentials'}
            </a>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] sm:px-4"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{isId ? 'Cetak / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 print:max-w-none print:px-0 print:py-0">
        {/* Mobile Section Quick-Jump Bar */}
        <nav
          aria-label={isId ? 'Navigasi cepat mobile' : 'Mobile quick navigation'}
          className="mb-5 flex items-center gap-5 overflow-x-auto border-b border-[#E2E8F0] pb-3 text-xs font-medium text-[#475569] md:hidden no-print"
        >
          <a href="#profil" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F172A]">
            {isId ? 'Profil' : 'Profile'}
          </a>
          <a href="#pengalaman" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F172A]">
            {isId ? 'Pengalaman' : 'Experience'}
          </a>
          <a href="#mandat" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F172A]">
            {isId ? 'Mandat' : 'Mandates'}
          </a>
          <a href="#kredensial" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F172A]">
            {isId ? 'Kredensial' : 'Credentials'}
          </a>
        </nav>

        {/* Print-only executive CV header */}
        <section className="hidden print:block border-b-2 border-neutral-900 pb-4 mb-5">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-neutral-950">
                {cv.fullName}
              </h1>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                {cv.headline[locale]}
              </p>
              <p className="mt-2 font-mono text-[10pt] text-neutral-700 tabular-nums">
                {cv.location} · {cv.phone} · {cv.email} · {linkedinHandle}
              </p>
            </div>
            {!portraitError && cv.portraitUrl && (
              <img
                src={cv.portraitUrl}
                alt={cv.fullName}
                referrerPolicy="no-referrer"
                className="h-20 w-16 shrink-0 rounded border border-neutral-300 object-cover object-top"
              />
            )}
          </div>
        </section>

        {/* BENTO GRID SECTION 1: HERO MOSAIC (#profil) */}
        <section id="profil" className="scroll-mt-24 space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bento Tile 1: Main Identity & Summary */}
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-8 lg:col-span-8 print:border-0 print:p-0 print:shadow-none">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#475569] no-print">
                  <span>Curriculum Vitae</span>
                  <span aria-hidden="true">·</span>
                  <span>{cv.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{cv.availability[locale]}</span>
                </div>

                <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] text-balance sm:mt-4 sm:text-5xl lg:leading-[1.08] print:hidden">
                  {cv.fullName}
                </h1>

                <p className="mt-2.5 text-base font-semibold leading-snug tracking-tight text-[#1E3A8A] sm:mt-3 sm:text-lg print:hidden">
                  {cv.headline[locale]}
                </p>

                <p className="mt-5 max-w-2xl text-[15px] leading-[1.75] text-[#334155] print:mt-0 print:max-w-none print:text-sm">
                  {cv.summary[locale]}
                </p>
              </div>

              {/* Clean Utility Controls (Sunting CV & Language Toggle — NO Cloudflare button) */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5 print:hidden">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#1E3A8A]" />
                  {isId ? 'Sunting Isi CV' : 'Edit CV Content'}
                </button>

                <div
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
                  role="group"
                  aria-label={isId ? 'Pilihan bahasa' : 'Language selector'}
                >
                  <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#475569]" />
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`min-h-[34px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'en'
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('id')}
                    className={`min-h-[34px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'id'
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    ID
                  </button>
                </div>
              </div>
            </div>

            {/* Bento Tile 2: Executive Portrait */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5 lg:col-span-4 print:hidden">
              <div className="mx-auto aspect-[3/4] w-full max-w-[260px] flex-1 overflow-hidden rounded-xl bg-[#0F3460] lg:max-w-none">
                {!portraitError && cv.portraitUrl ? (
                  <img
                    src={cv.portraitUrl}
                    alt={cv.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] w-full flex-col items-center justify-center bg-[#E2E8F0] p-6 text-center">
                    <span className="font-serif text-5xl font-semibold tracking-tight text-[#0F172A]">
                      {cv.initials}
                    </span>
                    <span className="mt-2 text-xs text-[#475569]">{cv.fullName}</span>
                  </div>
                )}
              </div>
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#475569]">
                <span className="font-medium text-[#0F172A]">
                  {isId ? 'Potret Resmi' : 'Executive Portrait'}
                </span>
                <span>Sidoarjo, East Java</span>
              </div>
            </div>
          </div>

          {/* Bento Row 2: 4 KPI Bento Tiles */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5 print:gap-3">
            {cv.metrics.map((metric, idx) => (
              <div
                key={metric.value + idx}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5 print:rounded-none print:border-neutral-300 print:p-3 print:shadow-none"
              >
                <div className="font-mono text-xl font-semibold tracking-tight text-[#1E3A8A] tabular-nums sm:text-2xl print:text-lg">
                  {metric.value}
                </div>
                <div className="mt-1.5 text-xs leading-snug text-[#475569]">
                  {metric.label[locale]}
                </div>
              </div>
            ))}
          </div>

          {/* Bento Row 3: Direct Contact Tile + Core Competencies Bento Tile */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 print:hidden">
            {/* Contact Bento Tile */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#475569]">
                {isId ? 'Kontak Langsung' : 'Direct Contact'}
              </h2>

              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#475569]">Email</dt>
                    <dd className="mt-0.5 font-medium text-[#0F172A]">
                      <a
                        href={`mailto:${cv.email}`}
                        className="inline-flex max-w-full items-center gap-2 break-all hover:text-[#1E3A8A] hover:underline underline-offset-4"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
                        <span>{cv.email}</span>
                      </a>
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(cv.email, 'email')}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                        <span>{isId ? 'Tersalin' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isId ? 'Salin' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#475569]">{isId ? 'Telepon / WhatsApp' : 'Phone / WhatsApp'}</dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      <a
                        href={`tel:${cv.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 hover:text-[#1E3A8A] hover:underline underline-offset-4"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
                        <span>{cv.phone}</span>
                      </a>
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(cv.phone, 'phone')}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                        <span>{isId ? 'Tersalin' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isId ? 'Salin' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#475569]">LinkedIn</dt>
                    <dd className="mt-1 font-medium text-[#0F172A]">
                      <a
                        href={cv.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-full items-center gap-1 break-all text-xs hover:text-[#1E3A8A] hover:underline underline-offset-4"
                      >
                        <span>{linkedinHandle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
                      </a>
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-[#475569]">{isId ? 'Domisili' : 'Location'}</dt>
                    <dd className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#0F172A]">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475569]" />
                      <span>{cv.location}</span>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Core Competencies Bento Preview */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#475569]">
                {isId ? 'Kompetensi Inti & Keahlian' : 'Core Competencies & Skills'}
              </h2>

              <div className="mt-4 divide-y divide-[#E2E8F0]">
                {cv.skills.map((group) => (
                  <div
                    key={group.id}
                    className="grid grid-cols-1 gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-4">
                      <h3 className="font-sans text-xs font-semibold text-[#0F172A]">
                        {group.category[locale]}
                      </h3>
                    </div>
                    <div className="sm:col-span-8">
                      <p className="text-xs leading-relaxed text-[#475569]">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 01. Professional Experience Bento Stack (#pengalaman) */}
        <section id="pengalaman" className="mt-12 scroll-mt-24 sm:mt-14 print:mt-6">
          <div className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-end print:border-b print:border-neutral-900 print:pb-2">
            <div>
              <h2 className="font-serif text-xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl print:text-xl">
                {isId ? '01. Pengalaman Profesional' : '01. Professional Experience'}
              </h2>
            </div>

            {/* Segmented Filter Control */}
            <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1 sm:inline-flex sm:w-auto no-print">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-xs font-semibold transition-colors sm:px-3.5 ${
                  trackFilter === 'all'
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {isId ? `Semua (${cv.experiences.length})` : `All (${cv.experiences.length})`}
              </button>
              <button
                type="button"
                onClick={() => setTrackFilter('ga')}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-xs font-semibold transition-colors sm:px-3.5 ${
                  trackFilter === 'ga'
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                GA &amp; Ops
              </button>
              <button
                type="button"
                onClick={() => setTrackFilter('hr')}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-xs font-semibold transition-colors sm:px-3.5 ${
                  trackFilter === 'hr'
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                HR &amp; Admin
              </button>
            </div>
          </div>

          <div className="space-y-4 print:space-y-0 print:divide-y print:divide-neutral-200">
            {filteredExperiences.map((exp) => (
              <article
                key={exp.id}
                className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 md:grid-cols-12 md:gap-8 print:rounded-none print:border-0 print:px-0 print:py-4 print:shadow-none print-break-inside-avoid"
              >
                <div className="min-w-0 md:col-span-4">
                  <div className="flex items-start gap-3.5">
                    <CompanyLogo company={exp.company} logoUrl={exp.logoUrl} />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                        {exp.period}
                      </div>
                      <div className="mt-1 break-words text-sm font-semibold leading-snug text-[#0F172A]">
                        {exp.company}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#475569]">
                        <span>{exp.employmentType[locale]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{exp.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 md:col-span-8">
                  <h3 className="font-serif text-lg font-semibold leading-snug text-[#0F172A] sm:text-xl print:text-base">
                    {exp.role[locale]}
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155] sm:mt-3.5 print:mt-2 print:space-y-1.5">
                    {exp.highlights[locale].map((point, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-3">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E3A8A]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 02. Asymmetric Bento Mandates Grid (#mandat) */}
        <section id="mandat" className="mt-12 scroll-mt-24 sm:mt-14 print:mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 print:border-b print:border-neutral-900 print:pb-2">
            <h2 className="font-serif text-xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl print:text-xl">
              {isId ? '02. Mandat Cabang & Operasional' : '02. Branch Mandates & Operations'}
            </h2>
            <span className="font-mono text-xs text-[#475569] tabular-nums">
              {cv.projects.length} {isId ? 'Cakupan Utama' : 'Key Scopes'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12 print:grid-cols-1 print:gap-3">
            {cv.projects.map((proj, index) => {
              const spanClass =
                cv.projects.length === 3
                  ? index === 0
                    ? 'md:col-span-7'
                    : index === 1
                    ? 'md:col-span-5'
                    : 'md:col-span-12'
                  : 'md:col-span-6';

              return (
                <article
                  key={proj.id}
                  className={`group flex min-w-0 flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#1E3A8A]/40 sm:p-6 print:rounded-none print:border-0 print:border-b print:border-neutral-200 print:p-0 print:pb-3 print:shadow-none print-break-inside-avoid ${spanClass}`}
                >
                  <div className={index === 2 && cv.projects.length === 3 ? 'grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-8' : ''}>
                    <div className={index === 2 && cv.projects.length === 3 ? 'md:col-span-7' : ''}>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#475569]">
                        <span>{proj.category[locale]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{proj.year}</span>
                      </div>

                      <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#0F172A] sm:text-xl print:text-base">
                        {proj.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                        {proj.summary[locale]}
                      </p>
                    </div>

                    <div className={index === 2 && cv.projects.length === 3 ? 'flex flex-col justify-center md:col-span-5 md:border-l md:border-[#E2E8F0] md:pl-6' : 'mt-3 border-t border-[#E2E8F0] pt-3'}>
                      <p className="text-xs font-medium leading-relaxed text-[#0F172A]">
                        {proj.impact[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-[#E2E8F0] pt-4 print:mt-2 print:border-0 print:pt-1">
                    <div className="min-w-0 flex-1 font-mono text-[11px] leading-relaxed text-[#475569]">
                      {proj.stack.join(' · ')}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(proj)}
                      className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap shrink-0 text-xs font-semibold text-[#1E3A8A] hover:underline underline-offset-4 no-print"
                    >
                      {isId ? 'Detail' : 'Inspect'}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 03. Education, Languages & Certifications Bento Mosaic (#kredensial) */}
        <section id="kredensial" className="mt-12 scroll-mt-24 sm:mt-14 print:mt-6">
          <div className="pb-4 print:border-b print:border-neutral-900 print:pb-2">
            <h2 className="font-serif text-xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl print:text-xl">
              {isId ? '03. Pendidikan & Sertifikasi' : '03. Education & Certifications'}
            </h2>
          </div>

          {/* Print-only core competencies block */}
          <div className="hidden print:block mt-4 mb-5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-600 mb-2">
              {isId ? 'Kompetensi Inti & Keahlian' : 'Core Competencies & Skills'}
            </h3>
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {cv.skills.map((group) => (
                <div key={group.id} className="grid grid-cols-12 gap-4 py-2 text-xs">
                  <div className="col-span-4 font-semibold">{group.category[locale]}</div>
                  <div className="col-span-8 text-neutral-700">{group.items.join(' · ')}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 print:gap-5">
            {/* Left Stack: Education Tile + Languages Tile */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] print:rounded-none print:border-0 print:p-0 print:shadow-none">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#475569]">
                  {isId ? 'Pendidikan' : 'Education'}
                </h3>
                <div className="mt-4 divide-y divide-[#E2E8F0]">
                  {cv.education.map((edu) => (
                    <div key={edu.id} className="py-4 first:pt-0 last:pb-0 print-break-inside-avoid">
                      <div className="flex items-start gap-3.5">
                        <CompanyLogo company={edu.institution} logoUrl={edu.logoUrl} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                            {edu.period}
                          </div>
                          <h4 className="mt-1 font-serif text-base font-semibold text-[#0F172A] sm:text-lg print:text-base">
                            {edu.degree[locale]}
                          </h4>
                          <div className="mt-0.5 text-sm text-[#334155]">{edu.field[locale]}</div>
                          <div className="mt-1 text-xs text-[#475569]">
                            {edu.institution} · {edu.location}
                          </div>
                          {edu.notes && (
                            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                              {edu.notes[locale]}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] print:rounded-none print:border-0 print:p-0 print:shadow-none print-break-inside-avoid">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#475569]">
                  {isId ? 'Bahasa' : 'Languages'}
                </h3>
                <dl className="mt-4 space-y-2.5 text-sm">
                  {cv.languages.map((lang) => (
                    <div
                      key={lang.name.en}
                      className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-2.5 last:border-0 last:pb-0"
                    >
                      <dt className="font-medium text-[#0F172A]">{lang.name[locale]}</dt>
                      <dd className="text-xs text-[#475569]">{lang.proficiency[locale]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right: 2x2 Bento Grid of Professional Certifications */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:gap-3">
                {cv.certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] print:rounded-none print:border-neutral-300 print:p-3 print:shadow-none print-break-inside-avoid"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                        <span>{cert.issuer}</span>
                        <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                          {cert.year}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-base font-semibold text-[#0F172A]">
                        {cert.title}
                      </h3>
                    </div>
                    <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
                      {cert.competencies[locale]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer (NO Cloudflare button) */}
      <footer className="mt-14 border-t border-[#E2E8F0] bg-white sm:mt-20 no-print">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-7 text-xs text-[#475569] sm:flex-row sm:items-center sm:px-6 sm:py-8">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© {new Date().getFullYear()} {cv.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>{cv.location}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <a
              href={cv.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="py-1 hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${cv.email}`}
              className="py-1 hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              Email
            </a>
            <button
              type="button"
              onClick={handlePrint}
              className="py-1 hover:text-[#0F172A] hover:underline underline-offset-4"
            >
              {isId ? 'Cetak PDF' : 'Print PDF'}
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <CVEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        cv={cv}
        locale={locale}
        onSave={setCv}
        onReset={handleReset}
      />

      <ProjectDetailModal
        project={selectedProject}
        locale={locale}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
