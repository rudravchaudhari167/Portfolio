import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const EFFECT_SIZE = 96;
const STROKE_WIDTH = 2.5;
const DURATION_MS = 340;
const CROSS_ANGLES = [0, 90, 180, 270];
const PARTICLE_ANGLES = [
  Math.PI / 3,
  (2 * Math.PI) / 3,
  (4 * Math.PI) / 3,
  (5 * Math.PI) / 3,
  Math.PI / 6,
  (5 * Math.PI) / 6,
  (7 * Math.PI) / 6,
  (11 * Math.PI) / 6,
];

/**
 * Global Originkit "sniper" click effect ported to the compositor-friendly
 * Web Animations API (zero extra deps, guaranteed crisp contrast in both
 * light/dark modes and dark footer/drawer surfaces).
 */
export function ClickEffects() {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const spawnSniper = (x: number, y: number, color: string) => {
      if (motionQuery.matches) return;

      const wrapper = document.createElement('div');
      wrapper.style.position = 'absolute';
      wrapper.style.left = `${x}px`;
      wrapper.style.top = `${y}px`;
      wrapper.style.width = '0px';
      wrapper.style.height = '0px';
      wrapper.style.pointerEvents = 'none';

      const anims: Animation[] = [];

      const lineLength = EFFECT_SIZE * 0.2;
      const startOffset = 5;
      const travel = startOffset + lineLength;

      for (const deg of CROSS_ANGLES) {
        const rad = (deg * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = -Math.sin(rad);

        const bar = document.createElement('span');
        bar.style.position = 'absolute';
        bar.style.left = '0px';
        bar.style.top = `${-STROKE_WIDTH / 2}px`;
        bar.style.width = `${lineLength}px`;
        bar.style.height = `${STROKE_WIDTH}px`;
        bar.style.backgroundColor = color;
        bar.style.borderRadius = '1px';
        bar.style.transformOrigin = 'left center';
        bar.style.willChange = 'transform, opacity';

        const baseAngle = -deg;
        wrapper.appendChild(bar);

        anims.push(
          bar.animate(
            [
              {
                transform: `translate3d(${dx * startOffset}px, ${dy * startOffset}px, 0) rotate(${baseAngle}deg) scaleX(1) scaleY(1)`,
                opacity: 1,
              },
              {
                transform: `translate3d(${dx * (startOffset + travel * 0.72)}px, ${dy * (startOffset + travel * 0.72)}px, 0) rotate(${baseAngle}deg) scaleX(0.48) scaleY(0.8)`,
                opacity: 0.92,
                offset: 0.58,
              },
              {
                transform: `translate3d(${dx * (startOffset + travel)}px, ${dy * (startOffset + travel)}px, 0) rotate(${baseAngle}deg) scaleX(0.05) scaleY(0)`,
                opacity: 0,
              },
            ],
            {
              duration: DURATION_MS,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards',
            }
          )
        );
      }

      const dist = EFFECT_SIZE * 0.4;
      for (const angle of PARTICLE_ANGLES) {
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;

        const dot = document.createElement('span');
        dot.style.position = 'absolute';
        dot.style.left = `${-STROKE_WIDTH / 2}px`;
        dot.style.top = `${-STROKE_WIDTH / 2}px`;
        dot.style.width = `${STROKE_WIDTH}px`;
        dot.style.height = `${STROKE_WIDTH}px`;
        dot.style.backgroundColor = color;
        dot.style.willChange = 'transform, opacity';

        wrapper.appendChild(dot);

        anims.push(
          dot.animate(
            [
              { transform: 'translate3d(0px, 0px, 0) scale(1)', opacity: 1 },
              {
                transform: `translate3d(${px * 0.76}px, ${py * 0.76}px, 0) scale(1.05)`,
                opacity: 0.95,
                offset: 0.56,
              },
              { transform: `translate3d(${px}px, ${py}px, 0) scale(0)`, opacity: 0 },
            ],
            {
              duration: DURATION_MS,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards',
            }
          )
        );
      }

      layer.appendChild(wrapper);
      Promise.allSettled(anims.map((a) => a.finished)).then(() => {
        wrapper.remove();
      });
    };

    const handleClick = (e: MouseEvent) => {
      if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return;
      const target = e.target instanceof Element ? e.target : null;
      const onDarkSurface =
        themeRef.current === 'dark' ||
        Boolean(target?.closest('footer, #mobile-editorial-menu'));
      spawnSniper(e.clientX, e.clientY, onDarkSurface ? '#ffffff' : '#1d1d1f');
    };

    document.addEventListener('click', handleClick, { passive: true });
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      data-click-effects
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    />
  );
}
