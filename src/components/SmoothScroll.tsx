import { useEffect } from 'react';

const PROGRAMMATIC_DAMPING = 6.2; // calm cinematic glide for anchor/button jumps
const STOP_THRESHOLD = 0.25;

/** Routes programmatic scrolls through the unified inertia glide when active. */
export function smoothScrollTo(top: number) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;
  if (reduced || coarse) {
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    return;
  }
  window.dispatchEvent(new CustomEvent('smooth-scroll-to', { detail: { top } }));
}

/**
 * Leaves wheel, trackpad, and touch scrolling 100% native so the browser's
 * GPU compositor thread runs at locked 60Hz/120Hz with zero main-thread lag,
 * while giving all in-page #anchor links and programmatic scroll buttons a
 * silky frame-rate-independent exponential glide.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    if (reduced.matches || coarse.matches) return;

    let current = window.scrollY;
    let target = window.scrollY;
    let raf = 0;
    let lastNow = performance.now();
    let isAnimating = false;
    let isProgrammatic = false;

    let cachedMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const updateMax = () => {
      cachedMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };
    const ro = new ResizeObserver(updateMax);
    ro.observe(document.documentElement);

    const clamp = (v: number) => Math.max(0, Math.min(cachedMax, v));

    const cancelGlide = () => {
      if (!isAnimating) return;
      cancelAnimationFrame(raf);
      raf = 0;
      isAnimating = false;
    };

    const startLoop = () => {
      if (isAnimating) return;
      isAnimating = true;
      lastNow = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const diff = target - current;
      if (Math.abs(diff) <= STOP_THRESHOLD) {
        current = target;
        isProgrammatic = true;
        window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
        isProgrammatic = false;
        isAnimating = false;
        raf = 0;
        return;
      }

      const factor = 1 - Math.exp(-PROGRAMMATIC_DAMPING * dt);
      current += diff * factor;

      isProgrammatic = true;
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      isProgrammatic = false;

      raf = requestAnimationFrame(tick);
    };

    // Let user wheel/touch immediately cancel any in-flight anchor jump with zero fight
    const onUserScrollIntent = () => {
      if (isAnimating) cancelGlide();
    };

    const onScroll = () => {
      if (isProgrammatic || isAnimating) return;
      current = window.scrollY;
      target = window.scrollY;
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const id = href.slice(1);
      const dest = id === 'top' ? null : document.getElementById(id);
      if (id !== 'top' && !dest) return;

      e.preventDefault();
      current = window.scrollY;
      target = dest
        ? clamp(dest.getBoundingClientRect().top + window.scrollY - 56)
        : 0;
      history.replaceState(null, '', href);
      startLoop();
    };

    const onSmoothTo = (e: Event) => {
      const detail = (e as CustomEvent<{ top?: number }>).detail;
      if (typeof detail?.top !== 'number' || !Number.isFinite(detail.top)) return;
      current = window.scrollY;
      target = clamp(detail.top);
      startLoop();
    };

    const onResize = () => {
      updateMax();
      target = clamp(target);
      current = clamp(current);
    };

    window.addEventListener('wheel', onUserScrollIntent, { passive: true });
    window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('smooth-scroll-to', onSmoothTo);
    document.addEventListener('click', onClick);

    return () => {
      cancelGlide();
      ro.disconnect();
      window.removeEventListener('wheel', onUserScrollIntent);
      window.removeEventListener('touchstart', onUserScrollIntent);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('smooth-scroll-to', onSmoothTo);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return null;
}
