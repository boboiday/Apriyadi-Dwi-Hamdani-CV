import React, { useEffect, useRef } from 'react';

interface InteractiveHoverGridProps {
  cellSize?: number;
}

interface ActiveCell {
  c: number;
  r: number;
  intensity: number;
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
    let isVisible = true;
    let rectDirty = true;
    let cachedRect: DOMRect | null = null;
    let gridPath: Path2D | null = null;

    // Integer-keyed map (c * 1024 + r) avoids string split/parse allocations every frame
    const activeCells = new Map<number, ActiveCell>();
    let hoveredCol = -1;
    let hoveredRow = -1;
    let lastCol = -1;
    let lastRow = -1;

    const cellKey = (c: number, r: number) => c * 1024 + r;

    const buildGridPath = () => {
      if (typeof Path2D === 'undefined') {
        gridPath = null;
        return;
      }
      const path = new Path2D();
      for (let c = 0; c <= cols; c++) {
        const x = c * cellSize + 0.5;
        path.moveTo(x, 0);
        path.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * cellSize + 0.5;
        path.moveTo(0, y);
        path.lineTo(width, y);
      }
      gridPath = path;
    };

    const drawGridLines = () => {
      ctx.strokeStyle = 'rgba(12, 4, 7, 0.055)';
      ctx.lineWidth = 1;
      if (gridPath) {
        ctx.stroke(gridPath);
        return;
      }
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

      drawGridLines();
      if (activeCells.size === 0) return;

      activeCells.forEach((cell) => {
        const x = cell.c * cellSize;
        const y = cell.r * cellSize;
        const isCurrent = cell.c === hoveredCol && cell.r === hoveredRow;

        const fillAlpha = cell.intensity * (isCurrent ? 0.09 : 0.055);
        ctx.fillStyle = isCurrent
          ? `rgba(30, 58, 138, ${fillAlpha.toFixed(3)})`
          : `rgba(12, 4, 7, ${fillAlpha.toFixed(3)})`;
        ctx.fillRect(x + 1, y + 1, cellSize - 1, cellSize - 1);

        const strokeAlpha = cell.intensity * (isCurrent ? 0.34 : 0.16);
        ctx.strokeStyle = isCurrent
          ? `rgba(30, 58, 138, ${strokeAlpha.toFixed(3)})`
          : `rgba(12, 4, 7, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cellSize, cellSize);
      });
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      cachedRect = rect;
      rectDirty = false;
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      buildGridPath();
      draw();
    };

    const tick = () => {
      if (!isVisible) {
        isRunning = false;
        return;
      }

      activeCells.forEach((cell, key) => {
        const isCurrent = cell.c === hoveredCol && cell.r === hoveredRow;
        cell.intensity = isCurrent
          ? Math.min(1, cell.intensity + 0.25)
          : cell.intensity * 0.92;
        if (cell.intensity < 0.015) {
          activeCells.delete(key);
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
      if (!isRunning && isVisible) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const igniteCell = (col: number, row: number, strength = 1) => {
      if (col < 0 || row < 0 || col > cols || row > rows) return;
      const key = cellKey(col, row);
      const existing = activeCells.get(key);
      if (!existing) {
        activeCells.set(key, { c: col, r: row, intensity: strength });
      } else if (strength > existing.intensity) {
        existing.intensity = strength;
      }
    };

    const markRectDirty = () => {
      rectDirty = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!interactive || !isVisible || event.pointerType !== 'mouse') return;

      if (rectDirty || !cachedRect) {
        cachedRect = container.getBoundingClientRect();
        rectDirty = false;
      }

      const rect = cachedRect;
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
        if (hoveredCol !== -1) {
          hoveredCol = -1;
          hoveredRow = -1;
          lastCol = -1;
          lastRow = -1;
        }
        return;
      }

      const col = Math.floor((event.clientX - rect.left) / cellSize);
      const row = Math.floor((event.clientY - rect.top) / cellSize);

      hoveredCol = col;
      hoveredRow = row;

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

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          rectDirty = true;
          if (activeCells.size > 0) ensureLoop();
        } else {
          hoveredCol = -1;
          hoveredRow = -1;
        }
      },
      { rootMargin: '100px 0px' }
    );
    visibilityObserver.observe(container);

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', markRectDirty, { passive: true });
      document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    }

    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.cancelAnimationFrame(rafId);
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', markRectDirty);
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
