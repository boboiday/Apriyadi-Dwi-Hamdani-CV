import React, { useEffect, useRef, useState } from 'react';

interface MarqueeRibbonProps {
  items: string[];
  /** Animation duration in seconds for one complete loop */
  durationSec?: number;
  /** Scroll direction */
  direction?: 'left' | 'right';
  /** Surface tone to blend seamlessly with surrounding sections */
  tone?: 'light' | 'muted' | 'dark';
}

/**
 * Minimalist editorial marquee divider ribbon.
 * Uses pure CSS translate3d loop with seamless duplicate track,
 * pauses on hover AND automatically pauses when scrolled off-screen,
 * hidden from print/ATS PDF output, and respects prefers-reduced-motion.
 */
export const MarqueeRibbon: React.FC<MarqueeRibbonProps> = ({
  items,
  durationSec = 36,
  direction = 'left',
  tone = 'light',
}) => {
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = ribbonRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toneClasses =
    tone === 'dark'
      ? 'border-y border-[#1A1A1A] bg-[#0C0407] text-white/80'
      : tone === 'muted'
        ? 'border-y border-[#E5E5E5] bg-[#F9F9F9] text-[#4C4C4C]'
        : 'border-y border-[#E5E5E5] bg-white text-[#4C4C4C]';

  const separatorColor = tone === 'dark' ? 'text-white/30' : 'text-[#BBBBBB]';

  const renderSequence = (keyPrefix: string, ariaHidden?: boolean) => (
    <div
      key={keyPrefix}
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8"
    >
      {items.map((item, idx) => (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <span className="whitespace-nowrap text-xs font-medium tracking-[0.04em] sm:text-[13px]">
            {item}
          </span>
          <span
            aria-hidden="true"
            className={`select-none font-mono text-xs ${separatorColor}`}
          >
            ·
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      ref={ribbonRef}
      className={`no-print relative z-10 w-full overflow-hidden py-3.5 sm:py-4 ${toneClasses}`}
      aria-label={items.join(' · ')}
    >
      <div
        className={`marquee-track flex w-max ${
          direction === 'right' ? 'marquee-reverse' : ''
        }`}
        style={{
          animationDuration: `${durationSec}s`,
          animationPlayState: isVisible ? undefined : 'paused',
        }}
      >
        {renderSequence('a')}
        {renderSequence('b', true)}
        {renderSequence('c', true)}
      </div>
    </div>
  );
};
