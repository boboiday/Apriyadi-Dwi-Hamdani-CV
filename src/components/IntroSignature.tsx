import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, RotateCcw } from 'lucide-react';
import { Locale } from '../types/cv';

interface IntroSignatureProps {
  locale: Locale;
  onEnter: () => void;
}

const SVG_WIDTH = 960;
const SVG_HEIGHT = 280;
const CENTER_X = SVG_WIDTH / 2;
const BASELINE_Y = 186;
// Mid-lower connection height matching the natural entry/exit tail of Dancing Script "hmdn"
const JOIN_Y = 160;
const SWASH_LEN = 225;

/**
 * Full-page minimalist opening cover inspired by modern brush calligraphy:
 * - Graceful wavy left swash drawing inward
 * - Bold thick-thin cursive "hmdn" wordmark revealed seamlessly left-to-right
 * - Matching wavy right swash continuing outward into a delicate upward flick
 *
 * Dynamically measures the rendered font width after fonts load so both wavy
 * swashes fuse flush to the exact edges of "hmdn" on every browser/device.
 */
export const IntroSignature: React.FC<IntroSignatureProps> = ({ locale, onEnter }) => {
  const [replayKey, setReplayKey] = useState(0);
  const [textWidth, setTextWidth] = useState(332);
  const textRef = useRef<SVGTextElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);
  const leftSwashWrapRef = useRef<SVGGElement | null>(null);
  const rightSwashWrapRef = useRef<SVGGElement | null>(null);
  const captionWrapRef = useRef<HTMLDivElement | null>(null);
  const replayBtnRef = useRef<HTMLDivElement | null>(null);
  const isId = locale === 'id';

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;

    const applyParallax = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;

      const height = Math.max(1, section.offsetHeight);
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const progress = Math.max(0, Math.min(1, scrollY / height));

      // True depth parallax: cover moves DOWNWARD slower than scroll so #profil slides up OVER it
      if (wordmarkWrapRef.current) {
        const scale = 1 - progress * 0.2;
        const translateY = progress * Math.min(240, height * 0.28);
        const fade = Math.max(0, Math.min(1, 1 - Math.pow(progress, 1.35) * 1.12));
        wordmarkWrapRef.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        wordmarkWrapRef.current.style.opacity = fade.toFixed(3);
      }

      // Wavy left & right swashes softly part outward as you enter the portfolio
      if (leftSwashWrapRef.current) {
        leftSwashWrapRef.current.style.transform = `translate3d(${(-progress * 52).toFixed(2)}px, 0, 0)`;
      }
      if (rightSwashWrapRef.current) {
        rightSwashWrapRef.current.style.transform = `translate3d(${(progress * 52).toFixed(2)}px, 0, 0)`;
      }

      // Bottom name & CTA sink gently and fade ahead of the oncoming #profil sheet
      if (captionWrapRef.current) {
        const captionFade = Math.max(0, Math.min(1, 1 - progress / 0.42));
        const captionY = progress * 110;
        captionWrapRef.current.style.transform = `translate3d(0, ${captionY.toFixed(2)}px, 0)`;
        captionWrapRef.current.style.opacity = captionFade.toFixed(3);
      }

      // Subtle fade on replay button once user leaves top cover
      if (replayBtnRef.current) {
        const btnFade = Math.max(0, Math.min(1, 1 - progress / 0.28));
        replayBtnRef.current.style.opacity = btnFade.toFixed(3);
        replayBtnRef.current.style.pointerEvents = btnFade < 0.1 ? 'none' : 'auto';
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyParallax);
    };

    applyParallax();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const measure = () => {
      if (cancelled || !textRef.current) return;
      try {
        const bbox = textRef.current.getBBox();
        if (bbox.width > 120) {
          setTextWidth(bbox.width);
        }
      } catch {
        // Fallback width stays active if SVG isn't laid out yet
      }
    };

    measure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          window.requestAnimationFrame(measure);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [replayKey]);

  // Slight inward tuck so the round-capped swashes fuse seamlessly into the brush letter stems
  const leftJoinX = CENTER_X - textWidth / 2 + 12;
  const rightJoinX = CENTER_X + textWidth / 2 - 12;

  const leftStartX = leftJoinX - SWASH_LEN;
  const rightEndX = rightJoinX + SWASH_LEN;

  // Wavy left swash matching the reference "hello" opening flourish:
  // rises gently from a soft downward tip, glides down through a subtle trough, meets "h"
  const leftSwashPath = [
    `M ${leftStartX} ${JOIN_Y + 14}`,
    `C ${leftStartX + 26} ${JOIN_Y - 18}, ${leftStartX + 78} ${JOIN_Y - 16}, ${leftStartX + 122} ${JOIN_Y - 2}`,
    `C ${leftStartX + 162} ${JOIN_Y + 10}, ${leftJoinX - 28} ${JOIN_Y + 12}, ${leftJoinX} ${JOIN_Y + 2}`,
  ].join(' ');

  // Wavy right swash matching the reference "hello" closing flourish:
  // emerges smoothly from "n", rises over a gentle crest, dips through a trough, flicks upward
  const rightSwashPath = [
    `M ${rightJoinX} ${JOIN_Y}`,
    `C ${rightJoinX + 34} ${JOIN_Y - 14}, ${rightJoinX + 74} ${JOIN_Y - 10}, ${rightJoinX + 114} ${JOIN_Y + 4}`,
    `C ${rightJoinX + 156} ${JOIN_Y + 18}, ${rightEndX - 26} ${JOIN_Y + 16}, ${rightEndX} ${JOIN_Y - 10}`,
  ].join(' ');

  return (
    <section
      ref={sectionRef}
      id="intro"
      aria-label={isId ? 'Pembuka HMDN' : 'HMDN opening signature'}
      className="no-print relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-white px-4"
    >
      {/* Subtle Replay Trigger (outer wrapper handles scroll parallax independently of .sig-fade-in) */}
      <div
        ref={replayBtnRef}
        className="absolute top-5 right-5 z-20 will-change-transform sm:top-7 sm:right-7"
      >
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="sig-fade-in inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#666666] transition-colors hover:bg-[#F3F3F3] hover:text-[#0C0407] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
          aria-label={isId ? 'Putar ulang animasi tanda tangan' : 'Replay signature animation'}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isId ? 'Ulang' : 'Replay'}</span>
        </button>
      </div>

      {/* Brush-Calligraphy HMDN Wordmark with Integrated Wavy Swashes */}
      <div
        ref={wordmarkWrapRef}
        className="w-full max-w-[980px] origin-center will-change-transform"
      >
        <div key={replayKey} className="w-full">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="HMDN"
          className="block h-auto w-full overflow-visible"
        >
          {/* Left Wavy Brush Swash */}
          <g ref={leftSwashWrapRef} style={{ willChange: 'transform' }}>
            <path
              d={leftSwashPath}
              stroke="#0C0407"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              className="sig-swash-left"
            />
          </g>

          {/* Center Modern Brush Calligraphy Wordmark */}
          <text
            ref={textRef}
            x={CENTER_X}
            y={BASELINE_Y}
            textAnchor="middle"
            fill="#0C0407"
            className="sig-text-wipe"
            style={{
              fontFamily: "'Dancing Script', 'Brush Script MT', cursive",
              fontSize: '164px',
              fontWeight: 700,
              letterSpacing: '-0.015em',
            }}
          >
            hmdn
          </text>

          {/* Right Wavy Brush Swash */}
          <g ref={rightSwashWrapRef} style={{ willChange: 'transform' }}>
            <path
              d={rightSwashPath}
              stroke="#0C0407"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              className="sig-swash-right"
            />
          </g>
        </svg>
        </div>
      </div>

      {/* Quiet Subtitle & Explore Action (outer wrapper handles scroll parallax independently of .sig-fade-in) */}
      <div
        ref={captionWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-24 flex justify-center will-change-transform sm:bottom-28"
      >
        <div className="sig-fade-in pointer-events-auto flex flex-col items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#666666] whitespace-nowrap">
            Apriyadi Dwi Hamdani
          </span>
          <button
            type="button"
            onClick={onEnter}
            className="btn-anim btn-anim-light group inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
          >
            <span className="btn-roll">
              <span>{isId ? 'Jelajahi Profil' : 'Explore Profile'}</span>
              <span aria-hidden="true">{isId ? 'Jelajahi Profil' : 'Explore Profile'}</span>
            </span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
