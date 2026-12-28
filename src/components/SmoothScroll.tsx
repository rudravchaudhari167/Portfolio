import { useEffect } from 'react';

const WHEEL_DAMPING = 6.0; // ultra-silky luxury glide for discrete mouse wheel ticks
const TRACKPAD_DAMPING = 10.5; // velvety, zero-stutter glide for Mac trackpads
const PROGRAMMATIC_DAMPING = 5.8; // calm cinematic glide for nav/button jumps
const WHEEL_MULTIPLIER = 1.0;
const STOP_THRESHOLD = 0.08;

/** Routes programmatic scrolls through the unified inertia engine when active. */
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

/** Checks whether an element or any ancestor wants native scrolling (modals, horizontal rails, etc.). */
function hasScrollableParent(target: EventTarget | null, deltaX: number, deltaY: number): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.getAttribute('role') === 'dialog' || el.dataset.nativeScroll !== undefined) {
      return true;
    }
    const style = window.getComputedStyle(el);
    if (
      Math.abs(deltaY) >= Math.abs(deltaX) &&
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 1
    ) {
      const atTop = el.scrollTop <= 0 && deltaY < 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
      if (!atTop && !atBottom) return true;
    }
    if (
      Math.abs(deltaX) > Math.abs(deltaY) &&
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 1
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Zero-dependency, frame-rate-independent damped inertia smooth scroll engine
 * (Lenis-style silky wheel glide on desktop while keeping native hardware touch
 * momentum on mobile and respecting prefers-reduced-motion).
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    if (reduced.matches || coarse.matches) return;

    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    // Prevent native CSS smooth scrolling from fighting per-frame inertia updates
    html.style.scrollBehavior = 'auto';

    let current = window.scrollY;
    let target = window.scrollY;
    let activeDamping = WHEEL_DAMPING;
    let raf = 0;
    let lastNow = performance.now();
    let isAnimating = false;
    let isProgrammatic = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clamp = (v: number) => Math.max(0, Math.min(maxScroll(), v));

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

      // Exponential frame-rate-independent smoothing (identical feel on 60Hz/90Hz/120Hz)
      const factor = 1 - Math.exp(-activeDamping * dt);
      current += diff * factor;

      isProgrammatic = true;
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      isProgrammatic = false;

      raf = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      // Allow browser zoom (Ctrl/Cmd + wheel) and open dialogs/scroll containers
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.body.style.overflow === 'hidden') return;
      if (hasScrollableParent(e.target, e.deltaX, e.deltaY)) return;
      if (Math.abs(e.deltaY) < 0.1) return;

      e.preventDefault();

      // Normalize deltaMode (lines/pages -> pixels)
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

      // Preserve full scroll distance (only guard extreme bogus events)
      delta = Math.max(-1200, Math.min(1200, delta));

      // Detect fine continuous trackpad deltas vs discrete mouse wheel clicks
      const isTrackpad = e.deltaMode === 0 && Math.abs(delta) < 42;
      activeDamping = isTrackpad ? TRACKPAD_DAMPING : WHEEL_DAMPING;

      // Keep target anchored if the user jumped before scrolling again
      if (!isAnimating) {
        current = window.scrollY;
        target = window.scrollY;
      }

      target = clamp(target + delta * WHEEL_MULTIPLIER);
      startLoop();
    };

    // Sync silently when the user drags the native scrollbar or presses PageDown/Home/End
    const onScroll = () => {
      if (isProgrammatic || isAnimating) return;
      current = window.scrollY;
      target = window.scrollY;
    };

    // Silky damped glide for all in-page #anchor links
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
      const top = dest
        ? clamp(dest.getBoundingClientRect().top + window.scrollY - 56)
        : 0;
      activeDamping = PROGRAMMATIC_DAMPING;
      target = top;
      history.replaceState(null, '', href);
      startLoop();
    };

    const onSmoothTo = (e: Event) => {
      const detail = (e as CustomEvent<{ top?: number }>).detail;
      if (typeof detail?.top !== 'number' || !Number.isFinite(detail.top)) return;
      if (!isAnimating) current = window.scrollY;
      activeDamping = PROGRAMMATIC_DAMPING;
      target = clamp(detail.top);
      startLoop();
    };

    const onResize = () => {
      target = clamp(target);
      current = clamp(current);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('smooth-scroll-to', onSmoothTo);
    document.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('smooth-scroll-to', onSmoothTo);
      document.removeEventListener('click', onClick);
      html.style.scrollBehavior = prevScrollBehavior;
    };
  }, []);

  return null;
}
