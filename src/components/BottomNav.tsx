import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Globe, Menu, Printer, X } from 'lucide-react';
import { Locale } from '../types/cv';

interface BottomNavProps {
  fullName: string;
  initials: string;
  linkedinUrl: string;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onPrint: () => void;
}

type SectionId = 'profil' | 'pengalaman' | 'kredensial';

export const BottomNav: React.FC<BottomNavProps> = ({
  fullName,
  initials,
  linkedinUrl,
  locale,
  onChangeLocale,
  onPrint,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const isId = locale === 'id';

  const navItems: { id: SectionId; label: string; desc: string }[] = [
    {
      id: 'profil',
      label: isId ? 'Profil' : 'Profile',
      desc: isId ? 'Ringkasan eksekutif & kontak langsung' : 'Executive summary & direct contact',
    },
    {
      id: 'pengalaman',
      label: isId ? 'Karier' : 'Career',
      desc: isId ? 'Rekam jejak multi-cabang & pencapaian' : 'Multi-branch track record & outcomes',
    },
    {
      id: 'kredensial',
      label: isId ? 'Kredensial' : 'Credentials',
      desc: isId ? 'Pendidikan & 4 sertifikasi Kelas.com' : 'Education & 4 Kelas.com certifications',
    },
  ];

  // Track active section smoothly via scroll position
  useEffect(() => {
    const ids: SectionId[] = ['profil', 'pengalaman', 'kredensial'];

    const updateActive = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current: SectionId | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  // Close drawer on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const firstName = fullName.split(' ')[0];

  const handleNavigate = (id: SectionId) => {
    setMenuOpen(false);
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Subtle scrim when expanded menu is open */}
      <div
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={`no-print fixed inset-0 z-30 bg-black/25 backdrop-blur-[2px] transition-opacity duration-250 ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Omakase-style Floating Bottom Dock + Expandable Hamburger Drawer */}
      <div className="no-print fixed bottom-4 left-1/2 z-40 w-[calc(100%-24px)] max-w-[540px] -translate-x-1/2 sm:bottom-6">
        {/* Expanded Drawer Panel positioned cleanly above the bottom dock */}
        <div
          role="dialog"
          aria-modal="false"
          aria-label={isId ? 'Menu navigasi' : 'Navigation menu'}
          className={`mb-2.5 overflow-hidden rounded-2xl border border-white/12 bg-[#0C0407]/95 p-3 text-white shadow-[0_20px_50px_rgba(12,4,7,0.35)] backdrop-blur-md transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom ${
            menuOpen
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-3 scale-[0.97] opacity-0'
          }`}
        >
          <div className="divide-y divide-white/10">
            {navItems.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className="group flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/[0.07]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] text-white/45 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span
                        className={`text-sm font-semibold tracking-tight transition-transform duration-200 group-hover:translate-x-0.5 ${
                          isActive ? 'text-white' : 'text-white/85'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-6 text-xs text-white/50 truncate">{item.desc}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 px-1">
            <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] p-1">
              <Globe className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-white/60" />
              <button
                type="button"
                onClick={() => onChangeLocale('en')}
                className={`min-h-[28px] rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                  locale === 'en' ? 'bg-white text-[#0C0407]' : 'text-white/65 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLocale('id')}
                className={`min-h-[28px] rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                  locale === 'id' ? 'bg-white text-[#0C0407]' : 'text-white/65 hover:text-white'
                }`}
              >
                ID
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
                className="btn-anim btn-anim-ghost-dark group inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium"
              >
                <span className="btn-roll">
                  <span>LinkedIn</span>
                  <span aria-hidden="true">LinkedIn</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onPrint();
                }}
                data-cursor-label="PDF"
                className="btn-anim btn-anim-inverse group inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
                <span className="btn-roll">
                  <span>{isId ? 'Cetak / PDF' : 'Print / PDF'}</span>
                  <span aria-hidden="true">{isId ? 'Cetak / PDF' : 'Print / PDF'}</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Floating Bottom Navigation Pill Bar */}
        <nav
          aria-label={isId ? 'Navigasi bawah' : 'Bottom navigation'}
          className="flex h-[54px] items-center justify-between gap-2 rounded-full border border-white/12 bg-[#0C0407]/95 px-2.5 text-white shadow-[0_14px_40px_rgba(12,4,7,0.3)] backdrop-blur-md"
        >
          {/* Left: Compact Brand Trigger (returns to HMDN cover) */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setActiveSection(null);
              document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="flex h-9 shrink-0 items-center gap-2 rounded-full px-2.5 text-left transition-colors hover:bg-white/10"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-bold tracking-tight text-[#0C0407]">
              {initials.slice(0, 2)}
            </span>
            <span className="text-xs font-semibold tracking-tight whitespace-nowrap sm:text-[13px]">
              {firstName}
            </span>
          </button>

          {/* Center: Single-line Quick Links */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:px-3.5 sm:text-xs ${
                    isActive
                      ? 'bg-white text-[#0C0407] font-semibold'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right: Hamburger Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={
              menuOpen
                ? isId
                  ? 'Tutup menu'
                  : 'Close menu'
                : isId
                  ? 'Buka menu'
                  : 'Open menu'
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white hover:text-[#0C0407]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </>
  );
};
