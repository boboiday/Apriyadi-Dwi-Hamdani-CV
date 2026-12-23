import React, { useEffect, useRef } from 'react';

/**
 * Ultra-subtle 2px reading progress hairline fixed at the very top edge.
 * Caches maxScroll on resize/layout changes to avoid reading scrollHeight every frame.
 */
export const ScrollProgress: React.FC = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let maxScroll = 1;

    const recalcBounds = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      recalcBounds();
      onScroll();
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(document.documentElement);

    recalcBounds();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      resizeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#0C0407] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
