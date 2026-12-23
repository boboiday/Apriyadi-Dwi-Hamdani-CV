import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CVMetric, Locale } from '../types/cv';

interface InteractiveMetricsProps {
  metrics: CVMetric[];
  locale: Locale;
  onMetricClick: (index: number) => void;
}

function parseMetricValue(raw: string): { num: number; suffix: string; hasPlus: boolean } | null {
  const match = raw.match(/^(\d+)(\+?)(.*)$/);
  if (!match) return null;
  return {
    num: Number(match[1]),
    hasPlus: match[2] === '+',
    suffix: match[3] ?? '',
  };
}

function pickRandomDigit(prev: number): number {
  let next = Math.floor(Math.random() * 9) + 1;
  while (next === prev) {
    next = Math.floor(Math.random() * 9) + 1;
  }
  return next;
}

/**
 * Fast random 1-9 vertical rolling digit:
 * - Idle: rapidly cycles random digits (1-9, never repeating consecutively) at ~75ms.
 * - Hover / Focus (or reduced-motion): instantly locks onto the exact real digit.
 */
const RandomRollDigit: React.FC<{
  target: number;
  isLocked: boolean;
  index: number;
}> = ({ target, isLocked, index }) => {
  const [randomDigit, setRandomDigit] = useState<number>(() => ((index * 3) % 9) + 1);
  const [tick, setTick] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || isLocked) return;

    const intervalMs = 460 + index * 55;
    const timer = window.setInterval(() => {
      setRandomDigit((prev) => pickRandomDigit(prev));
      setTick((t) => t + 1);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isLocked, index, reducedMotion]);

  if (reducedMotion || isLocked) {
    return (
      <span
        className="inline-flex h-[1.15em] min-w-[0.65ch] items-center justify-center align-baseline tabular-nums no-print"
        aria-hidden="true"
      >
        {target}
      </span>
    );
  }

  return (
    <span
      className="relative inline-flex h-[1.15em] min-w-[0.65ch] items-center justify-center overflow-hidden align-baseline tabular-nums no-print"
      aria-hidden="true"
    >
      <span
        key={tick}
        className="inline-block leading-none"
        style={{
          animation: 'metricDigitRoll 280ms cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      >
        {randomDigit}
      </span>
    </span>
  );
};

const MetricCard: React.FC<{
  metric: CVMetric;
  index: number;
  locale: Locale;
  cursorLabel: string;
  actionHint: string;
  onClick: () => void;
}> = ({ metric, index, locale, cursorLabel, actionHint, onClick }) => {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const localizedValue = metric.value[locale];
  const parsed = parseMetricValue(localizedValue);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isLocked = isHovered || isFocused;

  const lock = () => setIsHovered(true);

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (!isHovered) setIsHovered(true);
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 9;
    const rotateX = (0.5 - py) * 9;

    card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    card.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
  };

  const handleLeave = () => {
    setIsHovered(false);
    const card = cardRef.current;
    if (card) {
      card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      data-spotlight
      data-cursor-label={cursorLabel}
      onClick={onClick}
      onMouseEnter={lock}
      onPointerEnter={lock}
      onPointerMove={handlePointerMove}
      onMouseLeave={handleLeave}
      onPointerLeave={handleLeave}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      aria-label={`${localizedValue} — ${metric.label[locale]}. ${actionHint}`}
      className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F9F9F9] p-4 text-left transition-[transform,background-color,border-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform hover:border-[#0C0407] hover:bg-[#0C0407] hover:text-white hover:shadow-[0_18px_38px_rgba(12,4,7,0.16)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407] sm:p-6 print:transform-none print:rounded-none print:border-neutral-300 print:bg-white print:p-3 print:text-[#0C0407] print:shadow-none"
      style={{
        transform: 'perspective(700px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      }}
    >
      {/* Top row: subtle index + gliding action arrow */}
      <div className="mb-3 flex w-full items-center justify-between gap-2 print:hidden">
        <span className="font-mono text-[10px] font-medium text-[#888888] tabular-nums transition-colors duration-250 group-hover:text-white/55">
          0{index + 1}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] font-medium transition-all duration-250 ${
            isLocked ? 'translate-x-0 opacity-100 text-white/80' : '-translate-x-1 opacity-0'
          }`}
        >
          <span className="hidden sm:inline">{actionHint}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>

      {/* Fast Random 1-9 Digit Reel -> Exact Digit Immediately on Hover/Focus */}
      <div className="min-w-0 font-sans text-[clamp(1rem,4.6vw,2.25rem)] font-semibold leading-tight tracking-tight text-[#0C0407] tabular-nums break-words transition-colors duration-250 group-hover:text-white print:text-lg print:text-[#0C0407]">
        {parsed && parsed.num >= 1 && parsed.num <= 9 ? (
          <span className="inline-flex items-center">
            <RandomRollDigit target={parsed.num} isLocked={isLocked} index={index} />
            <span className="hidden print:inline">{parsed.num}</span>
            {parsed.hasPlus && <span>+</span>}
            <span className="whitespace-pre">{parsed.suffix}</span>
          </span>
        ) : (
          localizedValue
        )}
      </div>

      {/* Label */}
      <p className="mt-2.5 text-xs leading-relaxed text-[#4C4C4C] transition-colors duration-250 group-hover:text-white/75 sm:mt-3 print:text-[#4C4C4C]">
        {metric.label[locale]}
      </p>

      {/* Bottom accent bar sliding across on hover */}
      <span
        aria-hidden="true"
        className="no-print pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[#1E3A8A] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
      />
    </button>
  );
};

export const InteractiveMetrics: React.FC<InteractiveMetricsProps> = ({
  metrics,
  locale,
  onMetricClick,
}) => {
  const isId = locale === 'id';

  const meta = [
    {
      cursor: isId ? 'Semua' : 'All',
      hint: isId ? 'Lihat semua' : 'View all',
    },
    {
      cursor: isId ? 'Cabang' : 'Branches',
      hint: isId ? 'Lihat cabang' : 'See branches',
    },
    {
      cursor: isId ? 'Wilayah' : 'Regions',
      hint: isId ? 'Lihat site' : 'See sites',
    },
    {
      cursor: isId ? 'Sertifikat' : 'Certs',
      hint: isId ? 'Lihat bukti' : 'View certs',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 print:gap-3">
      {metrics.map((metric, idx) => (
        <MetricCard
          key={`${metric.value.en}-${idx}`}
          metric={metric}
          index={idx}
          locale={locale}
          cursorLabel={meta[idx]?.cursor ?? (isId ? 'Lihat' : 'View')}
          actionHint={meta[idx]?.hint ?? (isId ? 'Lihat detail' : 'View details')}
          onClick={() => onMetricClick(idx)}
        />
      ))}
    </div>
  );
};
