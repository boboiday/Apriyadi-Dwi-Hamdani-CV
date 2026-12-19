import React, { useState } from 'react';
import { ArrowDown, RotateCcw } from 'lucide-react';
import { Locale } from '../types/cv';

interface IntroSignatureProps {
  locale: Locale;
  onEnter: () => void;
}

/**
 * Full-page minimalist opening cover featuring one unified, organic hand-drawn
 * ink stroke flowing gently from the left edge, curling naturally into cursive
 * "HMDN" initials, and gliding smoothly out to the right edge.
 */
export const IntroSignature: React.FC<IntroSignatureProps> = ({ locale, onEnter }) => {
  const [replayKey, setReplayKey] = useState(0);
  const isId = locale === 'id';

  return (
    <section
      id="intro"
      aria-label={isId ? 'Pembuka HMDN' : 'HMDN opening signature'}
      className="no-print relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-white"
    >
      {/* Subtle Replay Trigger */}
      <button
        type="button"
        onClick={() => setReplayKey((k) => k + 1)}
        data-cursor-label={isId ? 'Ulang' : 'Replay'}
        className="sig-fade-in absolute top-5 right-5 z-20 inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#666666] transition-colors hover:bg-[#F3F3F3] hover:text-[#0C0407] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407] sm:top-7 sm:right-7"
        aria-label={isId ? 'Putar ulang animasi tanda tangan' : 'Replay signature animation'}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{isId ? 'Ulang' : 'Replay'}</span>
      </button>

      {/* Single Full-Width Unified Organic Pen-Stroke SVG */}
      <div key={replayKey} className="relative w-full">
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="HMDN"
          className="block h-auto w-full min-w-[680px] -translate-x-1/2 relative left-1/2 sm:min-w-full sm:left-0 sm:translate-x-0"
        >
          {/*
            Single unbroken hand-drawn calligraphy ribbon:
            - Organic undulating pen lead-in from x = -40 (off left edge)
            - Flows directly into cursive slanted H -> M -> D -> N
            - Continues seamlessly with a gentle matching organic sweep to x = 1480 (off right edge)
          */}
          <path
            d={[
              // Gentle organic wave lead-in from left edge (not ruler-straight)
              'M -40 124',
              'C 85 112, 165 142, 290 126',
              'C 375 115, 435 128, 488 122',
              // Sweeping entry up into cursive H left stem
              'C 518 118, 532 94, 544 68',
              'C 548 58, 549 64, 544 82',
              'C 537 108, 528 138, 522 158',
              // Soft pen bounce along left stem sweeping rightward into H crossbar
              'C 525 140, 532 120, 548 116',
              'C 568 112, 594 110, 610 106',
              // Rise up to H right stem top and pull down cleanly
              'C 622 86, 628 68, 631 62',
              'C 626 84, 616 122, 608 156',
              // Natural trailing loop directly into cursive M
              'C 624 148, 646 116, 666 76',
              'C 674 62, 678 60, 672 82',
              'C 665 108, 658 134, 654 156',
              'C 666 128, 686 84, 706 68',
              'C 716 60, 720 78, 718 106',
              'C 716 130, 718 148, 724 142',
              'C 738 124, 758 84, 778 68',
              'C 788 60, 790 78, 782 110',
              'C 776 134, 774 150, 786 150',
              // Smooth connector directly into sweeping calligraphic D
              'C 806 150, 822 118, 838 74',
              'C 844 58, 846 64, 836 96',
              'C 828 122, 820 144, 814 158',
              'C 826 164, 858 164, 886 146',
              'C 914 128, 922 92, 902 70',
              'C 884 52, 850 56, 824 72',
              'C 806 84, 804 106, 822 128',
              'C 842 150, 892 156, 926 124',
              // Rising straight from D flourish into flowing cursive N
              'C 942 108, 956 86, 968 68',
              'C 963 92, 954 126, 946 156',
              'C 964 128, 986 88, 1008 68',
              'C 1012 86, 1006 122, 1014 144',
              'C 1022 162, 1042 138, 1064 120',
              // Organic undulating exit stroke flowing seamlessly off right edge
              'C 1094 98, 1138 118, 1210 128',
              'C 1295 140, 1370 112, 1480 122',
            ].join(' ')}
            stroke="#0C0407"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className="sig-unified-path"
          />
        </svg>
      </div>

      {/* Subtle Scroll / Enter Affordance below the signature */}
      <div className="sig-fade-in absolute bottom-24 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 sm:bottom-28">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#666666] whitespace-nowrap">
          Apriyadi Dwi Hamdani
        </span>
        <button
          type="button"
          onClick={onEnter}
          data-cursor-label={isId ? 'Masuk' : 'Enter'}
          className="btn-anim btn-anim-light group inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
        >
          <span className="btn-roll">
            <span>{isId ? 'Jelajahi Profil' : 'Explore Profile'}</span>
            <span aria-hidden="true">{isId ? 'Jelajahi Profil' : 'Explore Profile'}</span>
          </span>
          <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  );
};
