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
  const isId = locale === 'id';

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
      id="intro"
      aria-label={isId ? 'Pembuka HMDN' : 'HMDN opening signature'}
      className="no-print relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-white px-4"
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

      {/* Brush-Calligraphy HMDN Wordmark with Integrated Wavy Swashes */}
      <div key={replayKey} className="w-full max-w-[980px]">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="HMDN"
          className="block h-auto w-full overflow-visible"
        >
          {/* Left Wavy Brush Swash */}
          <path
            d={leftSwashPath}
            stroke="#0C0407"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className="sig-swash-left"
          />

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
          <path
            d={rightSwashPath}
            stroke="#0C0407"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className="sig-swash-right"
          />
        </svg>
      </div>

      {/* Quiet Subtitle & Explore Action */}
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
