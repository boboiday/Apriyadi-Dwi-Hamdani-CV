import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'pointer' | 'label' | 'hidden';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');

  const dotRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({
    x: -100,
    y: -100,
    labelX: -100,
    labelY: -100,
    rafId: 0,
    hasMoved: false,
  });

  useEffect(() => {
    const finePointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateAvailability = () => {
      setEnabled(finePointerQuery.matches && !reducedMotionQuery.matches);
    };

    updateAvailability();
    finePointerQuery.addEventListener('change', updateAvailability);
    reducedMotionQuery.addEventListener('change', updateAvailability);

    return () => {
      finePointerQuery.removeEventListener('change', updateAvailability);
      reducedMotionQuery.removeEventListener('change', updateAvailability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    document.documentElement.classList.add('has-custom-cursor');
    const state = posRef.current;

    const resolveTargetState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setMode('default');
        setLabel('');
        return;
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setMode('hidden');
        setLabel('');
        return;
      }

      const labelEl = target.closest('[data-cursor-label]');
      if (labelEl) {
        const text = labelEl.getAttribute('data-cursor-label') ?? '';
        if (text) {
          setMode('label');
          setLabel(text);
          return;
        }
      }

      if (target.closest('a, button, [role="button"], summary')) {
        setMode('pointer');
        setLabel('');
        return;
      }

      setMode('default');
      setLabel('');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      const { clientX, clientY } = event;
      if (!state.hasMoved) {
        state.x = clientX;
        state.y = clientY;
        state.labelX = clientX;
        state.labelY = clientY;
        state.hasMoved = true;
      } else {
        state.x = clientX;
        state.y = clientY;
      }

      setVisible(true);
      resolveTargetState(event.target);

      const spotlightCard =
        event.target instanceof Element ? event.target.closest<HTMLElement>('[data-spotlight]') : null;
      if (spotlightCard) {
        const rect = spotlightCard.getBoundingClientRect();
        spotlightCard.style.setProperty('--spot-x', `${clientX - rect.left}px`);
        spotlightCard.style.setProperty('--spot-y', `${clientY - rect.top}px`);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      setPressed(true);
    };

    const handlePointerUp = () => {
      setPressed(false);
    };

    const handleMouseLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    const handleMouseEnter = () => {
      if (state.hasMoved) setVisible(true);
    };

    const handleWindowBlur = () => {
      setVisible(false);
      setPressed(false);
    };

    const handleScroll = () => {
      const el = document.elementFromPoint(state.x, state.y);
      if (state.hasMoved && el) {
        resolveTargetState(el);
      }
    };

    const animate = () => {
      const lerp = 0.2;
      state.labelX += (state.x - state.labelX) * lerp;
      state.labelY += (state.y - state.labelY) * lerp;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) translate(-50%, -50%)`;
      }

      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${state.labelX}px, ${state.labelY}px, 0) translate(-50%, -50%)`;
      }

      state.rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);

    state.rafId = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.cancelAnimationFrame(state.rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('scroll', handleScroll);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isVisible = visible && mode !== 'hidden';
  const isLabel = mode === 'label';
  const isPointer = mode === 'pointer';

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Floating Contextual Label Pill (no outer ring) */}
      <div
        ref={labelRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible && isLabel ? 1 : 0,
          transition: 'opacity 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className="flex h-8 min-w-[64px] items-center justify-center whitespace-nowrap rounded-full bg-[#0C0407] px-3.5 text-[11px] font-semibold tracking-wide text-white shadow-[0_10px_26px_rgba(12,4,7,0.25)] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: pressed ? 'scale(0.88)' : 'scale(1)',
          }}
        >
          {label}
        </div>
      </div>

      {/* Solid Black Center Dot (always clearly visible on light and dark areas) */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible && !isLabel ? 1 : 0,
          transition: 'opacity 140ms ease',
        }}
      >
        <div
          className={`rounded-full bg-[#0C0407] ring-1 ring-white/85 shadow-[0_2px_6px_rgba(12,4,7,0.28)] transition-[width,height,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isPointer ? 'h-4 w-4' : 'h-2.5 w-2.5'
          }`}
          style={{
            transform: pressed ? 'scale(0.7)' : 'scale(1)',
          }}
        />
      </div>
    </div>
  );
};
