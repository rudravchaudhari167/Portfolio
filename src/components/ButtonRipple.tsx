import { useEffect } from 'react';

const SELECTOR = 'button, a.rounded-full';

function parseRgb(color: string): [number, number, number, number] | null {
  const m = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
  if (!m) return null;
  return [
    parseFloat(m[1]),
    parseFloat(m[2]),
    parseFloat(m[3]),
    m[4] === undefined ? 1 : parseFloat(m[4]),
  ];
}

function luminance([r, g, b]: [number, number, number, number]): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Finds the nearest non-transparent background luminance (for transparent/outlined buttons). */
function getEffectiveBgLuminance(el: HTMLElement): { ownLum: number | null; surfaceLum: number } {
  const own = parseRgb(window.getComputedStyle(el).backgroundColor);
  const ownLum = own && own[3] >= 0.45 ? luminance(own) : null;

  let cur: HTMLElement | null = el.parentElement;
  while (cur) {
    const bg = parseRgb(window.getComputedStyle(cur).backgroundColor);
    if (bg && bg[3] >= 0.5) {
      return { ownLum, surfaceLum: luminance(bg) };
    }
    cur = cur.parentElement;
  }

  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  return { ownLum, surfaceLum: isDarkTheme ? 0.05 : 1 };
}

function shouldSkip(el: HTMLElement): boolean {
  if (el.hasAttribute('data-no-ripple')) return true;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return true;
  if (el.closest('[data-no-ripple]')) return true;
  if (el.closest('nav[aria-label="Primary navigation"]')) return true;
  return false;
}

function findButton(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(SELECTOR) as HTMLElement | null;
  if (!el || shouldSkip(el)) return null;
  return el;
}

function applyRippleTheme(el: HTMLElement) {
  const { ownLum, surfaceLum } = getEffectiveBgLuminance(el);
  const isDarkSurface = surfaceLum < 0.45;
  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';

  // Strictly pure black (#000000) and white (#ffffff) only — always inverting button fill
  if (ownLum !== null && ownLum < 0.45) {
    // Solid black/dark button -> white ripple circle, black text
    el.style.setProperty('--ripple-bg', '#ffffff');
    el.style.setProperty('--ripple-fg', '#000000');
    el.style.setProperty('--ripple-border', isDarkSurface || isDarkTheme ? '#ffffff' : '#000000');
  } else if (ownLum !== null && ownLum > 0.72 && isDarkSurface) {
    // Solid white button on dark surface -> black ripple circle, white text
    el.style.setProperty('--ripple-bg', '#000000');
    el.style.setProperty('--ripple-fg', '#ffffff');
    el.style.setProperty('--ripple-border', '#ffffff');
  } else if (isDarkSurface) {
    // Outlined/ghost button on dark surface -> white ripple circle, black text
    el.style.setProperty('--ripple-bg', '#ffffff');
    el.style.setProperty('--ripple-fg', '#000000');
    el.style.setProperty('--ripple-border', '#ffffff');
  } else {
    // Outlined/light button on light surface -> black ripple circle, white text
    el.style.setProperty('--ripple-bg', '#000000');
    el.style.setProperty('--ripple-fg', '#ffffff');
    el.style.setProperty('--ripple-border', '#000000');
  }
}

function setOriginAndDiameter(el: HTMLElement, clientX: number, clientY: number) {
  const rect = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
  const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
  const maxX = Math.max(x, rect.width - x);
  const maxY = Math.max(y, rect.height - y);
  const diameter = Math.ceil(Math.hypot(maxX, maxY) * 2) + 12;

  el.style.setProperty('--rx', `${x.toFixed(1)}px`);
  el.style.setProperty('--ry', `${y.toFixed(1)}px`);
  el.style.setProperty('--rd', `${diameter}px`);
}

/**
 * Global black-and-white cursor-origin circular ripple effect (modeled after the
 * "02 Ripple" reference) applied automatically to every button and pill CTA.
 */
export function ButtonRipple() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const touchTimers = new WeakMap<HTMLElement, number>();
    let hovered: HTMLElement | null = null;

    const ensureClass = (el: HTMLElement) => {
      if (!el.classList.contains('bw-ripple')) {
        el.classList.add('bw-ripple');
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = findButton(e.target);
      if (!el || el === hovered) return;

      // Close previous if pointer jumped directly between sibling buttons
      if (hovered) {
        hovered.classList.remove('is-rippled');
      }
      hovered = el;

      ensureClass(el);
      applyRippleTheme(el);
      setOriginAndDiameter(el, e.clientX, e.clientY);

      // Snap collapsed origin to entry point before expanding
      void el.offsetWidth;
      el.classList.add('is-rippled');
    };

    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!hovered) return;
      const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest(SELECTOR) : null;
      if (next === hovered) return;

      const el = hovered;
      hovered = null;
      setOriginAndDiameter(el, e.clientX, e.clientY);
      el.classList.remove('is-rippled');
    };

    const onPointerDown = (e: PointerEvent) => {
      const el = findButton(e.target);
      if (!el) return;
      ensureClass(el);
      applyRippleTheme(el);
      setOriginAndDiameter(el, e.clientX, e.clientY);
      el.classList.add('is-rippled');

      if (e.pointerType !== 'mouse') {
        const prev = touchTimers.get(el);
        if (prev) window.clearTimeout(prev);
        const timer = window.setTimeout(() => {
          el.classList.remove('is-rippled');
          touchTimers.delete(el);
        }, 760);
        touchTimers.set(el, timer);
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = findButton(e.target);
      if (!el) return;
      // Clear stale ripple when a button triggers navigation or closes a modal
      if (el.getAttribute('href')?.startsWith('#') || el.getAttribute('aria-label')?.startsWith('Close')) {
        window.setTimeout(() => {
          el.classList.remove('is-rippled');
          if (hovered === el) hovered = null;
        }, 320);
      }
    };

    const onScroll = () => {
      if (hovered && !hovered.matches(':hover')) {
        hovered.classList.remove('is-rippled');
        hovered = null;
      }
    };

    document.addEventListener('pointerover', onPointerOver, true);
    document.addEventListener('pointerout', onPointerOut, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('click', onClick, true);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      document.removeEventListener('pointerover', onPointerOver, true);
      document.removeEventListener('pointerout', onPointerOut, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return null;
}
