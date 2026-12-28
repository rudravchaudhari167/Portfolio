import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface LayeredStackCard {
  id: string;
  image: string;
  alt: string;
  title?: string;
  issuer?: string;
  date?: string;
  offsetY?: number;
}

export interface LayeredStackProps {
  items: LayeredStackCard[];
  scale?: number;
  cardWidth?: number;
  cardHeight?: number;
  gap?: number;
  tilt?: number;
  radius?: number;
  inset?: number;
  background?: string;
  onCardClick?: (item: LayeredStackCard, index: number) => void;
  className?: string;
  ariaLabel?: string;
}

// gsap's expo.out over 0.8s, and 0.1s total stagger when dealing out
const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const DURATION = 0.8;
const STAGGER_TOTAL = 0.1;

// Reference frame defaults matching landscape certificate cards
const REF_CARD_W = 240;
const REF_CARD_H = 185;

/** Random tilts in [-max, max]; seeded for the first render so renders are deterministic. */
function tilts(n: number, max: number, seeded = false) {
  return Array.from({ length: n }, (_, i) => {
    const r = seeded ? (((Math.sin((i + 1) * 12.9898) * 43758.5453) % 1) + 1) % 1 : Math.random();
    return (r * 2 - 1) * max;
  });
}

export function LayeredStack({
  items,
  scale = 100,
  cardWidth = 240,
  cardHeight = 185,
  gap = 18,
  tilt = 10,
  radius = 12,
  inset = 28,
  background = 'transparent',
  onCardClick,
  className = '',
  ariaLabel = 'Layered certificate stack',
}: LayeredStackProps) {
  const n = items.length;
  const reduce = useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ w: 1200, h: 340 });
  const [zoom, setZoom] = useState(1);
  const [loaded, setLoaded] = useState<Record<string, true>>({});
  const [spread, setSpread] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [angles, setAngles] = useState(() => tilts(n, tilt, true));

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      if (el.clientWidth && el.clientHeight) {
        setFrame({ w: el.clientWidth, h: el.clientHeight });
      }
      const z = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
      if (z > 0) {
        setZoom((prev) =>
          Math.abs(z - prev) / prev > 0.005 ? Math.min(4, Math.max(0.1, z)) : prev
        );
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    items.forEach(({ image }) => {
      if (!image || loaded[image]) return;
      const probe = new window.Image();
      probe.onload = () => setLoaded((m) => (m[image] ? m : { ...m, [image]: true }));
      probe.src = image;
    });
  }, [items, loaded]);

  useEffect(() => {
    setAngles(tilts(n, tilt, true));
    setHoveredIdx(null);
  }, [n, tilt]);

  const w = cardWidth;
  const h = cardHeight;
  const a = (Math.min(Math.abs(tilt), 90) * Math.PI) / 180;

  const stageOf = (cw: number, ch: number) => [
    Math.max(n * cw + (n - 1) * gap, cw * Math.cos(a) + ch * Math.sin(a)) + inset * 2,
    Math.max(ch, cw * Math.sin(a) + ch * Math.cos(a)) + inset * 2,
  ];

  const rowW = n * w + (n - 1) * gap;
  const [stageW, stageH] = stageOf(w, h);
  const [refW, refH] = stageOf(REF_CARD_W, REF_CARD_H);
  const fit = Math.min(1, frame.w / Math.max(refW, 1), frame.h / Math.max(refH, 1));
  const k =
    Math.min(
      fit * (Math.max(1, scale) / 100),
      frame.w / Math.max(stageW, 1),
      frame.h / Math.max(stageH, 1)
    ) * zoom;

  const layout = `${w}|${h}|${gap}|${n}|${k.toFixed(4)}`;
  const lastLayout = useRef(layout);
  const relayout = lastLayout.current !== layout;
  useEffect(() => {
    lastLayout.current = layout;
  });

  const open = () => setSpread(true);
  const close = () => {
    setSpread(false);
    setHoveredIdx(null);
    setAngles(tilts(n, tilt));
  };

  if (n === 0) return null;

  return (
    <div
      ref={rootRef}
      role="group"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-expanded={spread}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
        else if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          if (spread) close();
          else open();
        }
      }}
      className={`relative w-full select-none outline-none focus-visible:ring-2 focus-visible:ring-[#1d1d1f]/25 rounded-3xl ${className}`}
      style={{
        background,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Interactive Stage */}
      <div
        className="relative w-full h-full"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' && !spread) {
            open();
          }
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: stageW * k,
            height: stageH * k,
            marginLeft: (-stageW * k) / 2,
            marginTop: (-stageH * k) / 2,
            transform: zoom === 1 ? undefined : `scale(${1 / zoom})`,
          }}
        >
          {items.map((card, i) => {
            const home = n === 1 ? 0 : -rowW / 2 + i * (w + gap) + w / 2;
            const photo = loaded[card.image] ? card.image : null;
            const isHovered = hoveredIdx === i;
            const t =
              reduce || relayout
                ? { duration: 0 }
                : {
                    duration: DURATION,
                    ease: EXPO_OUT,
                    delay: spread && n > 1 ? (i / (n - 1)) * STAGGER_TOTAL : 0,
                  };

            return (
              <motion.button
                key={card.id}
                type="button"
                aria-label={`${card.title ?? card.alt}${card.issuer ? ` — ${card.issuer}` : ''}`}
                initial={false}
                animate={{
                  x: spread ? home * k : 0,
                  y: spread && isHovered ? -8 * k : 0,
                  rotate: spread ? 0 : (angles[i] ?? 0),
                  scale: spread && isHovered ? 1.03 : 1,
                }}
                transition={t}
                onMouseEnter={() => {
                  if (spread) setHoveredIdx(i);
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!spread) {
                    open();
                    return;
                  }
                  onCardClick?.(card, i);
                }}
                className="cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: w * k,
                  height: h * k,
                  marginLeft: (-w * k) / 2,
                  marginTop: (-h * k) / 2,
                  zIndex: isHovered ? 200 : 100 - i,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: Math.max(6, radius * k),
                    overflow: 'hidden',
                    background: photo ? '#ffffff' : '#e5e5e7',
                    border: '1px solid rgba(29,29,31,0.1)',
                    boxShadow: isHovered
                      ? `0 ${20 * k}px ${38 * k}px ${-12 * k}px rgba(0,0,0,0.28)`
                      : `0 ${1 * k}px 0 rgba(255,255,255,0.6) inset, 0 ${14 * k}px ${30 * k}px ${-12 * k}px rgba(0,0,0,0.22)`,
                    transform: spread || !angles[i] ? 'none' : 'translateZ(0)',
                  }}
                >
                  {photo && (
                    <img
                      src={photo}
                      alt={card.alt}
                      draggable={false}
                      decoding="async"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: `50% ${50 - ((card.offsetY ?? 0) / 250) * 50}%`,
                        display: 'block',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Subtle Interactive Hint / Active Card Readout */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2 sm:bottom-3 flex items-center justify-center px-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/95 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-[#3f3f46] shadow-sm backdrop-blur-sm transition-all duration-300 sm:text-[11px] whitespace-nowrap">
          {spread && hoveredIdx !== null && items[hoveredIdx] ? (
            <>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              <span className="max-w-[230px] truncate sm:max-w-[440px]">
                {items[hoveredIdx].title} · {items[hoveredIdx].issuer}
              </span>
            </>
          ) : spread ? (
            <>
              <span className="hidden sm:inline">Click any certificate to inspect PDF</span>
              <span className="sm:hidden">Tap any card to inspect PDF</span>
            </>
          ) : (
            <>
              <span className="hidden sm:inline">Hover to fan out</span>
              <span className="sm:hidden">Tap stack to fan out</span>
              <span className="text-black/25">·</span>
              <span>{n} Credentials</span>
            </>
          )}
        </span>
      </div>
    </div>
  );
}
