import React, { useCallback, useRef, useState } from 'react';

interface SlidingHighlightState {
  top: number;
  height: number;
  opacity: number;
}

interface SlidingListProps {
  children: React.ReactNode;
  className?: string;
  highlightClassName?: string;
  selector?: string;
}

/**
 * Smooth Webflow-style shared sliding background highlight for interactive lists.
 * Animates strictly via compositor `transform` and `opacity`.
 */
export const SlidingList: React.FC<SlidingListProps> = ({
  children,
  className = '',
  highlightClassName = 'bg-[#F3F3F3] rounded-xl',
  selector = '[data-sliding-item]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [highlight, setHighlight] = useState<SlidingHighlightState>({
    top: 0,
    height: 0,
    opacity: 0,
  });

  const handlePointerOver = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== 'mouse') return;
      const container = containerRef.current;
      if (!container || !(event.target instanceof Element)) return;

      const item = event.target.closest<HTMLElement>(selector);
      if (!item || !container.contains(item)) {
        setHighlight((prev) => ({ ...prev, opacity: 0 }));
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      setHighlight({
        top: itemRect.top - containerRect.top,
        height: itemRect.height,
        opacity: 1,
      });
    },
    [selector]
  );

  const handlePointerLeave = useCallback(() => {
    setHighlight((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerOver={handlePointerOver}
      onPointerLeave={handlePointerLeave}
      className={`group/sliding relative ${className}`}
    >
      <div
        aria-hidden="true"
        className={`no-print pointer-events-none absolute inset-x-0 top-0 origin-top will-change-transform transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${highlightClassName}`}
        style={{
          height: highlight.height > 0 ? `${highlight.height}px` : '0px',
          transform: `translate3d(0, ${highlight.top}px, 0)`,
          opacity: highlight.opacity,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
