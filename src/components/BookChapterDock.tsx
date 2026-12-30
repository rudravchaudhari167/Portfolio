import { useEffect, useId, useRef, useState } from 'react';

export interface DockChapter {
  label: string;
  arcLabel: string;
  color: string;
  accent: string;
  thumb: React.ReactNode;
}

interface BookChapterDockProps {
  chapters: DockChapter[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

const BASE_PX = 28;
const ACTIVE_PX = 48;
const MAX_HOVER_PX = 68;
const NEIGHBOR_SIGMA = 68; // px falloff radius for macOS dock ripple

/**
 * Interactive magnifying thumbnail dock inspired by the reference video:
 * - Miniature illustrated chapter circles
 * - Smooth rAF-eased fisheye magnification wave following the pointer
 * - Curved SVG <textPath> chapter title orbiting the magnified dot
 * - Crisp textured halo ring around the active dot
 */
export function BookChapterDock({ chapters, activeIndex, onSelect }: BookChapterDockProps) {
  const uid = useId().replace(/:/g, '');
  const rowRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ringRefs = useRef<(SVGSVGElement | null)[]>([]);
  const mouseXRef = useRef<number | null>(null);
  const activeRef = useRef(activeIndex);
  activeRef.current = activeIndex;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Smooth rAF magnification loop — zero React re-renders while gliding across dots
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = chapters.length;
    const sizes: number[] = chapters.map((_, i) => (i === activeRef.current ? ACTIVE_PX : BASE_PX));
    let raf = 0;

    const tick = () => {
      const mx = mouseXRef.current;
      let moving = false;

      // Measure current item centers when hovering
      const centers: number[] = [];
      if (mx !== null) {
        for (let i = 0; i < n; i++) {
          const el = itemRefs.current[i];
          if (!el) {
            centers.push(0);
            continue;
          }
          const r = el.getBoundingClientRect();
          centers.push(r.left + r.width / 2);
        }
      }

      for (let i = 0; i < n; i++) {
        let target = i === activeRef.current ? ACTIVE_PX : BASE_PX;
        if (mx !== null) {
          const dist = Math.abs(mx - centers[i]);
          const wave = Math.exp(-(dist * dist) / (2 * NEIGHBOR_SIGMA * NEIGHBOR_SIGMA));
          const boosted = BASE_PX + (MAX_HOVER_PX - BASE_PX) * wave;
          target = Math.max(target * 0.92, boosted);
        }

        const prev = sizes[i];
        const next = prefersReduced ? target : prev + (target - prev) * 0.17;
        sizes[i] = Math.abs(target - next) < 0.15 ? target : next;
        if (Math.abs(target - next) >= 0.15) moving = true;

        const el = itemRefs.current[i];
        if (el) {
          const px = `${sizes[i].toFixed(2)}px`;
          el.style.width = px;
          el.style.height = px;
        }

        const ring = ringRefs.current[i];
        if (ring) {
          const showAmt = mx !== null ? Math.max(0, Math.min(1, (sizes[i] - 31) / 22)) : 0;
          const ringScale = 0.8 + (sizes[i] / MAX_HOVER_PX) * 0.3;
          ring.style.opacity = showAmt.toFixed(3);
          ring.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)}) rotate(${((1 - showAmt) * -12).toFixed(2)}deg)`;
        }
      }

      if (moving) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const row = rowRef.current;
    if (!row) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseXRef.current = e.clientX;
      kick();
    };
    const onLeave = () => {
      mouseXRef.current = null;
      setHoveredIdx(null);
      kick();
    };

    // Kick once on activeIndex change so active dot smoothly grows/shrinks
    kick();

    row.addEventListener('pointermove', onMove, { passive: true });
    row.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      row.removeEventListener('pointermove', onMove);
      row.removeEventListener('pointerleave', onLeave);
    };
  }, [activeIndex, chapters]);

  return (
    <div
      ref={rowRef}
      role="tablist"
      aria-label="Book chapters"
      className="relative mt-7 flex h-[82px] items-center justify-center gap-2.5 px-2 sm:gap-3.5"
    >
      {chapters.map((chapter, idx) => {
        const isActive = idx === activeIndex;
        const isHovered = idx === hoveredIdx;
        const arcId = `dock-arc-${uid}-${idx}`;

        return (
          <div key={chapter.label} className="relative flex shrink-0 items-center justify-center">
            {/* Orbiting curved SVG label (matches the reference recording!) */}
            <svg
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
              viewBox="0 0 120 120"
              aria-hidden="true"
              style={{
                opacity: 0,
                transform: 'translate(-50%, -50%) scale(0.82)',
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[112px] w-[112px] overflow-visible text-[var(--ink)] transition-none"
            >
              <defs>
                {/* Upper semicircle arc centered nicely above the magnified dot */}
                <path
                  id={arcId}
                  d="M 16,60 A 44,44 0 1,1 104,60"
                />
              </defs>
              <text
                fill="currentColor"
                className="font-serif text-[11px] italic tracking-[0.04em]"
                opacity={isHovered ? 0.96 : 0.6}
              >
                <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                  · {chapter.arcLabel} ·
                </textPath>
              </text>
            </svg>

            {/* Magnifying circular chapter thumbnail */}
            <button
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              data-no-ripple
              role="tab"
              aria-selected={isActive}
              aria-label={`Go to ${chapter.label}`}
              title={chapter.label}
              onClick={() => onSelect(idx)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHoveredIdx(idx);
              }}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              style={{
                width: isActive ? ACTIVE_PX : BASE_PX,
                height: isActive ? ACTIVE_PX : BASE_PX,
                backgroundColor: chapter.color,
              }}
              className={`relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full transition-[box-shadow,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? 'opacity-100 shadow-[0_0_0_2.5px_rgba(255,255,255,0.82),0_0_16px_rgba(255,255,255,0.28),0_10px_20px_rgba(0,0,0,0.42)] ring-2 ring-[var(--ink)]/25'
                  : isHovered
                    ? 'opacity-100 shadow-[0_0_0_2px_rgba(255,255,255,0.5),0_10px_22px_rgba(0,0,0,0.38)]'
                    : 'opacity-82 shadow-[0_4px_10px_rgba(0,0,0,0.32)] ring-1 ring-white/20 hover:opacity-100'
              }`}
            >
              {/* Tiny chapter artwork inside each circle */}
              <div className="pointer-events-none flex h-full w-full items-center justify-center">
                {chapter.thumb}
              </div>

              {/* Subtle tactile glass/paper vignette sheen matching the reference orbs */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.26)_0%,transparent_55%,rgba(0,0,0,0.28)_100%)]"
              />

              {/* Subtle active soft rim glow */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border border-white/60"
                />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
