import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface SpiralSlide {
  id: string;
  image: string;
  alt: string;
  title?: string;
  issuer?: string;
  date?: string;
  offsetY?: number;
}

export interface Spiral3DSliderProps {
  items: SpiralSlide[];
  radius?: number;
  verticalGap?: number;
  cardWidth?: number;
  cardHeight?: number;
  autoRotate?: boolean;
  autoSpeed?: number;
  smoothing?: number;
  blur?: number;
  fov?: number;
  cornerRadius?: number;
  background?: string;
  onCardClick?: (slide: SpiralSlide, index: number) => void;
  className?: string;
  ariaLabel?: string;
}

// Scene constants matching the original Originkit / Componentry 3D helix
const CAMERA_Z = 10;
const DEPTH = 2.55;
const ANGLE_STEP = 0.78;
const TWIST = 1.12;
const MIN_SLIDES = 16;
const IDLE_MS = 900;

const REF_CARD_WIDTH = 255;
const REF_GAP = 64;
const cardScale = (fw: number) => Math.min(0.95, Math.max(0.52, (fw * 0.225) / REF_CARD_WIDTH));
const gapPx = (verticalGap: number, fh: number) =>
  verticalGap * Math.min(0.85, (fh * 0.082) / REF_GAP);

function wrapped(value: number, length: number) {
  const w = ((value % length) + length) % length;
  return w > length / 2 ? w - length : w;
}

export function Spiral3DSlider({
  items,
  radius = 199,
  verticalGap = 160,
  cardWidth = 239,
  cardHeight = 184,
  autoRotate = true,
  autoSpeed = 0.13,
  smoothing = 0.065,
  blur = 1.65,
  fov = 44,
  cornerRadius = 19,
  background = 'transparent',
  onCardClick,
  className = '',
  ariaLabel = '3D spiral certificate gallery',
}: Spiral3DSliderProps) {
  const n = items.length;
  const totalSlides = Math.max(n, MIN_SLIDES);
  const slides = Array.from({ length: totalSlides }, (_, i) => items[i % n]);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const target = useRef(0);
  const progress = useRef(0);
  const lastInput = useRef(-Infinity);
  const activeIdxRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const settings = useRef({
    radius,
    verticalGap,
    cardWidth,
    cardHeight,
    autoRotate,
    autoSpeed,
    smoothing,
    blur,
    fov,
    cornerRadius,
    n,
  });
  settings.current = {
    radius,
    verticalGap,
    cardWidth,
    cardHeight,
    autoRotate,
    autoSpeed,
    smoothing,
    blur,
    fov,
    cornerRadius,
    n,
  };

  // Reset position gently when the filtered item list changes
  useEffect(() => {
    target.current = 0;
    progress.current = 0;
    activeIdxRef.current = 0;
    setActiveIdx(0);
  }, [n]);

  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    v: number;
    id: number;
    far: number;
    hit: number;
  } | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let visible = true;
    let last = performance.now();
    const filters: string[] = [];

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = settings.current;
      const reduce = motionQuery.matches;

      if (s.autoRotate && !reduce && !drag.current && now - lastInput.current > IDLE_MS) {
        target.current += s.autoSpeed * dt;
      }

      const ease =
        reduce || drag.current
          ? 1
          : 1 - Math.pow(1 - s.smoothing, Math.min(dt * 60, 3));
      progress.current += (target.current - progress.current) * ease;

      const fw = root.clientWidth || 1000;
      const fh = root.clientHeight || 480;
      const factor = fh / (2 * CAMERA_Z * Math.tan((s.fov * Math.PI) / 360));
      const scale = cardScale(fw);
      const w = s.cardWidth * scale;
      const h = s.cardHeight * scale;
      const r = Math.min(s.radius * (fw < 640 ? 0.72 : 1.15), fw * 0.31);
      const gap = gapPx(s.verticalGap, fh);
      const depth = DEPTH * factor * (fw < 640 ? 0.68 : 0.82);
      const count = cardRefs.current.length;

      let closestSlot = 0;
      let closestAbs = Infinity;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const pos = wrapped(i - progress.current, count);
        const absPos = Math.abs(pos);
        if (absPos < closestAbs) {
          closestAbs = absPos;
          closestSlot = i;
        }

        const angle = pos * ANGLE_STEP;
        const near = (Math.cos(angle) + 1) / 2;
        const distance = Math.min(absPos / (count * 0.43), 1);
        const cardS = 0.68 + near * 0.28;
        const softness = Math.pow(distance, 1.3) * s.blur;
        const opacity = Math.max(0.16, Math.pow(near, 0.9));

        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.borderRadius = `${(
          ((Math.min(w, h) / 2) * Math.max(0, Math.min(100, s.cornerRadius))) /
          100
        ).toFixed(2)}px`;
        el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
        el.style.zIndex = String(Math.round(near * 1000));
        el.style.opacity = opacity.toFixed(3);
        el.style.transform =
          `translate3d(${(Math.sin(angle) * r).toFixed(2)}px, ${(pos * gap).toFixed(2)}px, ${(
            Math.cos(angle) * depth
          ).toFixed(2)}px) ` +
          `rotateY(${(-Math.sin(angle) * TWIST).toFixed(4)}rad) scale(${cardS.toFixed(4)})`;

        const px = absPos < 0.32 ? 0 : Math.round(softness * w * 0.008 * 10) / 10;
        const f = `blur(${px}px) saturate(1.06) contrast(1.04) brightness(${(
          1.01 - Math.min(softness * 0.025, 0.08)
        ).toFixed(3)})`;
        if (filters[i] !== f) {
          filters[i] = f;
          el.style.filter = f;
        }
      });

      if (s.n > 0) {
        const nextActive = ((closestSlot % s.n) + s.n) % s.n;
        if (nextActive !== activeIdxRef.current) {
          activeIdxRef.current = nextActive;
          setActiveIdx(nextActive);
        }
      }

      if (stageRef.current) {
        stageRef.current.style.perspective = `${(CAMERA_Z * factor).toFixed(1)}px`;
      }

      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [totalSlides]);

  const unitsPer = (dx: number, dy: number) => {
    const root = rootRef.current;
    if (!root) return 0;
    const r = Math.min(radius * (root.clientWidth < 640 ? 0.85 : 1.35), root.clientWidth * 0.34);
    const gap = Math.max(gapPx(verticalGap, root.clientHeight), 28);
    return Math.abs(dx) > Math.abs(dy) ? -dx / (r * ANGLE_STEP) : -dy / gap;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const hit = cardRefs.current.findIndex((el) => !!el && el.contains(e.target as Node));
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      v: 0,
      id: e.pointerId,
      far: 0,
      hit,
    };
    setIsDragging(true);
    lastInput.current = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const now = performance.now();
    d.far += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y);
    const delta = unitsPer(e.clientX - d.x, e.clientY - d.y);
    target.current += delta;
    d.v = d.v * 0.6 + (delta / Math.max(now - d.t, 1)) * 0.4;
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
    lastInput.current = now;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.far < 6 && d.hit >= 0) {
      const distFromFront = wrapped(d.hit - progress.current, cardRefs.current.length);
      if (Math.abs(distFromFront) < 0.42) {
        // Clicking the front-most focused certificate opens its PDF lightbox
        const item = items[d.hit % n];
        if (item) onCardClick?.(item, d.hit % n);
      } else {
        // Clicking any side card rotates it cleanly to the front
        target.current = progress.current + distFromFront;
      }
    } else {
      target.current += Math.max(-3, Math.min(3, d.v * 200));
    }
    drag.current = null;
    setIsDragging(false);
    lastInput.current = performance.now();
  };

  const stepBy = (dir: number) => {
    lastInput.current = performance.now();
    target.current = Math.round(target.current) + dir;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const current = items[activeIdx];
      if (current) onCardClick?.(current, activeIdx);
    }
  };

  const activeItem = items[activeIdx] ?? items[0];

  if (n === 0) return null;

  return (
    <div className="relative flex w-full flex-col">
      {/* 3D Helix Viewport */}
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative w-full overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-[#1d1d1f]/20 rounded-2xl ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${className}`}
        style={{
          background,
          touchAction: 'pan-y',
        }}
      >
        <div
          ref={stageRef}
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            perspective: 520,
            pointerEvents: 'none',
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={`${slide.id}-${i}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              aria-hidden={i >= n}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: cardWidth,
                height: cardHeight,
                margin: `${-cardHeight / 2}px 0 0 ${-cardWidth / 2}px`,
                overflow: 'hidden',
                background: '#ffffff',
                border: '1px solid rgba(29, 29, 31, 0.14)',
                boxShadow: '0 22px 48px -18px rgba(0, 0, 0, 0.22)',
                backfaceVisibility: 'visible',
                willChange: 'transform, filter, opacity',
                pointerEvents: 'auto',
              }}
            >
              <img
                src={slide.image}
                alt={i < n ? slide.alt : ''}
                draggable={false}
                decoding="async"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: '50% 50%',
                  display: 'block',
                  background: '#ffffff',
                  pointerEvents: 'none',
                }}
              />
            </div>
          ))}
        </div>

        {/* Side gradient fades to soften helix horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[var(--bg-card)] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--bg-card)] to-transparent sm:w-20"
        />
      </div>

      {/* Active Certificate Control Bar */}
      <div className="mt-4 flex flex-col gap-3 border-t border-[var(--rule)] px-2 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
            {String(activeIdx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14.5px] font-medium tracking-[-0.015em] text-[var(--ink)]">
              {activeItem.title}
            </p>
            <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.11em] text-[var(--ink-muted)]">
              {activeItem.issuer}
              {activeItem.date ? ` · ${activeItem.date}` : ''}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--bg-soft)] p-0.5">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous certificate"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--bg-card)] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next certificate"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--bg-card)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onCardClick?.(activeItem, activeIdx)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-4 py-2 text-[12.5px] font-medium text-[var(--accent-btn-fg)] transition-colors hover:bg-[var(--accent-btn-bg-hover)] cursor-pointer whitespace-nowrap"
          >
            Inspect PDF
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
