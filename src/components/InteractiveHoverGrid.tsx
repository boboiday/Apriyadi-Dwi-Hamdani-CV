import React, { useEffect, useRef } from 'react';

interface InteractiveHoverGridProps {
  cellSize?: number;
}

export const InteractiveHoverGrid: React.FC<InteractiveHoverGridProps> = ({
  cellSize = 56,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const interactive = finePointer && !reducedMotion;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let isRunning = false;

    // Active fading cells keyed by "col:row" -> intensity (0..1)
    const activeCells = new Map<string, number>();
    let hoveredCol = -1;
    let hoveredRow = -1;
    let lastCol = -1;
    let lastRow = -1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);

      draw();
    };

    const drawGridLines = () => {
      ctx.strokeStyle = 'rgba(12, 4, 7, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let c = 0; c <= cols; c++) {
        const x = c * cellSize + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }

      for (let r = 0; r <= rows; r++) {
        const y = r * cellSize + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }

      ctx.stroke();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Base subtle architectural grid
      drawGridLines();

      if (activeCells.size === 0) return;

      activeCells.forEach((intensity, key) => {
        const [cStr, rStr] = key.split(':');
        const c = Number(cStr);
        const r = Number(rStr);
        const x = c * cellSize;
        const y = r * cellSize;

        // Soft tinted fill fading smoothly back to canvas
        const isCurrent = c === hoveredCol && r === hoveredRow;
        const fillAlpha = intensity * (isCurrent ? 0.09 : 0.055);
        ctx.fillStyle = isCurrent
          ? `rgba(30, 58, 138, ${fillAlpha.toFixed(4)})`
          : `rgba(12, 4, 7, ${fillAlpha.toFixed(4)})`;
        ctx.fillRect(x + 1, y + 1, cellSize - 1, cellSize - 1);

        // Crisp highlighted hairline border
        const strokeAlpha = intensity * (isCurrent ? 0.34 : 0.16);
        ctx.strokeStyle = isCurrent
          ? `rgba(30, 58, 138, ${strokeAlpha.toFixed(4)})`
          : `rgba(12, 4, 7, ${strokeAlpha.toFixed(4)})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cellSize, cellSize);
      });
    };

    const tick = () => {
      activeCells.forEach((value, key) => {
        const [cStr, rStr] = key.split(':');
        const isCurrent = Number(cStr) === hoveredCol && Number(rStr) === hoveredRow;
        const next = isCurrent ? Math.min(1, value + 0.25) : value * 0.92;
        if (next < 0.015) {
          activeCells.delete(key);
        } else {
          activeCells.set(key, next);
        }
      });

      draw();

      if (activeCells.size > 0 || hoveredCol !== -1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        isRunning = false;
      }
    };

    const ensureLoop = () => {
      if (!isRunning) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const igniteCell = (col: number, row: number, strength = 1) => {
      if (col < 0 || row < 0 || col > cols || row > rows) return;
      const key = `${col}:${row}`;
      const existing = activeCells.get(key) ?? 0;
      if (strength > existing) {
        activeCells.set(key, strength);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!interactive || event.pointerType !== 'mouse') return;

      const rect = container.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
        hoveredCol = -1;
        hoveredRow = -1;
        lastCol = -1;
        lastRow = -1;
        return;
      }

      const col = Math.floor((event.clientX - rect.left) / cellSize);
      const row = Math.floor((event.clientY - rect.top) / cellSize);

      hoveredCol = col;
      hoveredRow = row;

      // Interpolate between previous and current cell so fast sweeps leave a continuous trail
      if (lastCol !== -1 && lastRow !== -1 && (col !== lastCol || row !== lastRow)) {
        const steps = Math.max(Math.abs(col - lastCol), Math.abs(row - lastRow));
        for (let i = 1; i <= steps; i++) {
          const ic = Math.round(lastCol + ((col - lastCol) * i) / steps);
          const ir = Math.round(lastRow + ((row - lastRow) * i) / steps);
          igniteCell(ic, ir, 0.92);
        }
      } else {
        igniteCell(col, row, 1);
      }

      // Soft neighboring ripple
      igniteCell(col + 1, row, 0.3);
      igniteCell(col - 1, row, 0.3);
      igniteCell(col, row + 1, 0.3);
      igniteCell(col, row - 1, 0.3);

      lastCol = col;
      lastRow = row;
      ensureLoop();
    };

    const handlePointerLeave = () => {
      hoveredCol = -1;
      hoveredRow = -1;
      lastCol = -1;
      lastRow = -1;
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    }

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(rafId);
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
        document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      }
    };
  }, [cellSize]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_85%_80%_at_50%_42%,#000_48%,transparent_100%)]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
