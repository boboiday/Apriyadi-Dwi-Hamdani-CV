import { useEffect } from 'react';

interface ParallaxEntry {
  el: HTMLElement;
  speed: number;
}

interface ImageParallaxEntry {
  el: HTMLElement;
  parent: HTMLElement;
  amount: number;
}

/**
 * Lightweight, single-loop scroll parallax engine (compositor-only transforms).
 * Pre-parses attributes once on mount to avoid DOM attribute lookups during scrolling.
 */
export function useScrollParallax(depsKey?: string) {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const parallaxItems: ParallaxEntry[] = Array.from(
      document.querySelectorAll<HTMLElement>('[data-parallax-y]')
    )
      .map((el) => ({
        el,
        speed: Number(el.getAttribute('data-parallax-y') || 0),
      }))
      .filter((item) => item.speed !== 0);

    const imgItems: ImageParallaxEntry[] = Array.from(
      document.querySelectorAll<HTMLElement>('[data-parallax-img]')
    ).map((el) => ({
      el,
      parent: el.parentElement ?? el,
      amount: Number(el.getAttribute('data-parallax-img') || 8),
    }));

    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-reveal]'));

    if (reducedMotion) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });

    let rafId = 0;
    let isDesktop = window.innerWidth >= 768;

    const resetTransforms = () => {
      parallaxItems.forEach(({ el }) => {
        el.style.transform = '';
      });
      imgItems.forEach(({ el }) => {
        el.style.transform = '';
      });
    };

    const update = () => {
      rafId = 0;
      if (!isDesktop) return;

      const vh = window.innerHeight || 800;
      const vCenter = vh * 0.5;
      const normY = 1 / (vh * 0.72);
      const normImg = 1 / (vh * 0.75);

      for (let i = 0; i < parallaxItems.length; i++) {
        const { el, speed } = parallaxItems[i];
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) continue;

        const elCenter = rect.top + rect.height * 0.5;
        const normalized = Math.max(-1, Math.min(1, (elCenter - vCenter) * normY));
        el.style.transform = `translate3d(0, ${(normalized * speed).toFixed(1)}px, 0)`;
      }

      for (let i = 0; i < imgItems.length; i++) {
        const { el, parent, amount } = imgItems[i];
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -vh * 0.3 || rect.top > vh * 1.3) continue;

        const elCenter = rect.top + rect.height * 0.5;
        const normalized = Math.max(-1, Math.min(1, (elCenter - vCenter) * normImg));
        el.style.transform = `translate3d(0, ${(normalized * -amount).toFixed(2)}%, 0) scale(1.12)`;
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    const handleResize = () => {
      const nextDesktop = window.innerWidth >= 768;
      if (isDesktop && !nextDesktop) {
        resetTransforms();
      }
      isDesktop = nextDesktop;
      schedule();
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', handleResize);
    };
  }, [depsKey]);
}
