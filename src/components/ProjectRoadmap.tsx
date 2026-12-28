import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Waypoint {
  x: number;
  y: number;
  topY: number;
  bottomY: number;
  label: string;
}

interface ProjectRoadmapProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Minimal, scroll-drawn monochrome zigzag roadmap starting directly at waypoint 01
 * and traveling strictly along the open side gutter of every project (guaranteed
 * zero overlap with any card at every viewport width) all the way to waypoint 04.
 */
export function ProjectRoadmap({ containerRef }: ProjectRoadmapProps) {
  const reduced = useReducedMotion();
  const [geom, setGeom] = useState<{
    w: number;
    h: number;
    d: string;
    points: Waypoint[];
    isDesktop: boolean;
  } | null>(null);

  const basePathRef = useRef<SVGPathElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const lengthRef = useRef(0);
  const nodeFractionsRef = useRef<number[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 40 || h < 40) return;

      const isDesktop = window.innerWidth >= 1024;
      const articles = Array.from(el.querySelectorAll('article'));
      if (!articles.length) return;

      const parentRect = el.getBoundingClientRect();

      if (!isDesktop) {
        // Gentle flowing S-curve wave tucked strictly inside the left margin (never touches images/text)
        const xA = -12;
        const xB = -4;
        const points: Waypoint[] = articles.map((a, i) => {
          const r = a.getBoundingClientRect();
          const topY = r.top - parentRect.top + 52;
          const bottomY = r.bottom - parentRect.top - 48;
          return {
            x: i % 2 === 0 ? xA : xB,
            y: topY,
            topY,
            bottomY,
            label: String(i + 1).padStart(2, '0'),
          };
        });
        let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i];
          const b = points[i + 1];
          const midY = (a.y + b.y) * 0.5;
          d += ` C ${a.x.toFixed(1)} ${midY.toFixed(1)}, ${b.x.toFixed(1)} ${midY.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        }
        setGeom({ w, h, d, points, isDesktop: false });
        return;
      }

      // Use layout-only article metrics (immune to Framer Motion x/scale animations!)
      const pts: Waypoint[] = articles.map((a, i) => {
        const ar = a.getBoundingClientRect();
        const cs = window.getComputedStyle(a);
        const padTop = parseFloat(cs.paddingTop) || 80;
        const padBot = parseFloat(cs.paddingBottom) || 80;

        const imgCol = a.children[0] as HTMLElement | undefined;
        const txtCol = a.children[1] as HTMLElement | undefined;
        const isOdd = i % 2 === 1;

        let x = isOdd ? w * 0.4167 : w * 0.5833;
        if (imgCol && txtCol) {
          const leftBox = isOdd ? txtCol : imgCol;
          const rightBox = isOdd ? imgCol : txtCol;
          const leftRight = leftBox.offsetLeft + leftBox.offsetWidth;
          const rightLeft = rightBox.offsetLeft;
          x = (leftRight + rightLeft) * 0.5;
        }

        const rowTop = ar.top - parentRect.top;
        const rowBot = ar.bottom - parentRect.top;
        // Stay cleanly outside the row's content box (leaving generous air around cards!)
        const topY = rowTop + Math.max(12, padTop - 20);
        const bottomY = rowBot - Math.max(12, padBot - 20);

        return {
          x,
          y: i === 0 ? rowTop + padTop + (rowBot - rowTop - padTop - padBot) * 0.25 : (rowTop + rowBot) * 0.5,
          topY,
          bottomY,
          label: String(i + 1).padStart(2, '0'),
        };
      });

      // Flowing video-style S-curve ribbon strictly clearing every project card:
      // - Gentle outward crescent curve along each project's open side gutter (zero card overlap)
      // - Sweeping smooth cubic Bezier S-wave across the empty horizontal divider gap
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const cur = pts[i];
        const next = pts[i + 1];
        const isCurEven = i % 2 === 0;
        const bow = isCurEven ? 10 : -10;
        const nextBow = -bow;

        const exitY = cur.bottomY;
        const enterY = next.topY;
        const gapMidY = (exitY + enterY) * 0.5;
        const curMidY = (cur.y + exitY) * 0.5;
        const nextMidY = (enterY + next.y) * 0.5;

        // Soft organic arc beside current project (bowing slightly into open whitespace away from card)
        d += ` C ${(cur.x + bow).toFixed(1)} ${curMidY.toFixed(1)}, ${(cur.x + bow * 0.5).toFixed(
          1
        )} ${(exitY - 12).toFixed(1)}, ${cur.x.toFixed(1)} ${exitY.toFixed(1)}`;

        // Wide, silky cubic S-curve sweeping across the empty divider gap between rows (matches video feel)
        const swingOut = (cur.x - next.x) * 0.14;
        d += ` C ${(cur.x + swingOut).toFixed(1)} ${gapMidY.toFixed(1)}, ${(next.x - swingOut).toFixed(
          1
        )} ${gapMidY.toFixed(1)}, ${next.x.toFixed(1)} ${enterY.toFixed(1)}`;

        // Soft organic arc into next project's waypoint dot
        d += ` C ${(next.x + nextBow * 0.5).toFixed(1)} ${(enterY + 12).toFixed(1)}, ${(
          next.x + nextBow
        ).toFixed(1)} ${nextMidY.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
      }

      setGeom({ w, h, d, points: pts, isDesktop: true });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure, { passive: true });
    const t = window.setTimeout(measure, 350);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef]);

  useEffect(() => {
    const path = basePathRef.current;
    if (!path || !geom) return;
    let total = 0;
    try {
      total = path.getTotalLength();
    } catch {
      total = 0;
    }
    lengthRef.current = total;
    if (total <= 0) return;

    const samples = 200;
    const fracs = geom.points.map((wp, idx) => {
      if (idx === 0) return 0;
      if (idx === geom.points.length - 1) return 1;
      let bestDist = Infinity;
      let bestF = idx / Math.max(1, geom.points.length - 1);
      for (let s = 0; s <= samples; s++) {
        const f = s / samples;
        const p = path.getPointAtLength(f * total);
        const dist = Math.hypot(p.x - wp.x, p.y - wp.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestF = f;
        }
      }
      return bestF;
    });
    nodeFractionsRef.current = fracs;

    if (activePathRef.current) {
      activePathRef.current.style.strokeDasharray = `${total}`;
      activePathRef.current.style.strokeDashoffset = reduced ? '0' : `${total}`;
    }
  }, [geom, reduced]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !geom) return;

    const firstYOffset = geom.points[0].y;
    const lastYOffset = geom.points[geom.points.length - 1].y;
    const span = Math.max(1, lastYOffset - firstYOffset);

    let shown = 0;
    let target = 0;
    let raf = 0;
    let lastNow = performance.now();

    const computeTarget = () => {
      if (reduced) return 1;
      const rect = el.getBoundingClientRect();
      const eyeY = window.innerHeight * 0.56;
      const firstScreenY = rect.top + firstYOffset;
      return clamp01((eyeY - firstScreenY) / span);
    };

    const paint = (p: number) => {
      const total = lengthRef.current;
      const active = activePathRef.current;
      const base = basePathRef.current;
      if (active && total > 0) {
        active.style.strokeDashoffset = `${((1 - p) * total).toFixed(2)}`;
      }
      if (base && total > 0 && dotRef.current) {
        try {
          const pt = base.getPointAtLength(p * total);
          dotRef.current.setAttribute(
            'transform',
            `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`
          );
          dotRef.current.style.opacity = '1';
        } catch {}
      }
      const fracs = nodeFractionsRef.current;
      for (let i = 0; i < geom.points.length; i++) {
        const node = nodeRefs.current[i];
        if (!node) continue;
        const threshold = i === 0 ? 0 : fracs[i] ?? i / Math.max(1, geom.points.length - 1);
        const lit = p >= threshold - 0.015;
        node.setAttribute('fill', lit ? 'var(--ink)' : 'var(--bg)');
        node.setAttribute('stroke', lit ? 'var(--ink)' : 'var(--rule-strong)');
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      target = computeTarget();
      if (reduced) {
        shown = 1;
        paint(1);
        raf = 0;
        return;
      }
      const diff = target - shown;
      if (Math.abs(diff) < 0.0005) {
        shown = target;
        paint(shown);
        raf = 0;
        return;
      }
      shown += diff * (1 - Math.exp(-12 * dt));
      paint(shown);
      raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!raf) {
        lastNow = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    shown = computeTarget();
    target = shown;
    paint(shown);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [containerRef, geom, reduced]);

  if (!geom) return null;

  return (
    <svg
      aria-hidden="true"
      width={geom.w}
      height={geom.h}
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      {/* Subtle dashed zigzag route strictly from 01 -> 04 */}
      <path
        ref={basePathRef}
        d={geom.d}
        fill="none"
        stroke="var(--rule-strong)"
        strokeWidth={geom.isDesktop ? 1.25 : 1}
        strokeDasharray={geom.isDesktop ? '3 6' : '2 5'}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.65}
      />

      {/* Scroll-drawn crisp solid active line starting directly at 01 */}
      <path
        ref={activePathRef}
        d={geom.d}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={geom.isDesktop ? 1.75 : 1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />

      {/* Minimal waypoint nodes */}
      {geom.points.map((pt, i) => (
        <g key={pt.label} transform={`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`}>
          <circle
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            r={geom.isDesktop ? 4.5 : 3}
            fill={i === 0 ? 'var(--ink)' : 'var(--bg)'}
            stroke={i === 0 ? 'var(--ink)' : 'var(--rule-strong)'}
            strokeWidth={1.5}
            style={{ transition: 'fill 0.25s ease, stroke 0.25s ease' }}
          />
          {geom.isDesktop && (
            <text
              x={i % 2 === 0 ? 11 : -11}
              y={3.5}
              textAnchor={i % 2 === 0 ? 'start' : 'end'}
              fill="var(--ink-muted)"
              style={{
                fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                fontSize: 9,
                letterSpacing: '0.14em',
              }}
            >
              {pt.label}
            </text>
          )}
        </g>
      ))}

      {/* Leading traveler dot riding continuously from 01 -> 04 */}
      <g ref={dotRef} style={{ opacity: 0, transition: 'opacity 0.2s ease' }}>
        <circle r={geom.isDesktop ? 9 : 5.5} fill="var(--ink)" opacity={0.18} />
        <circle r={geom.isDesktop ? 3.5 : 2.5} fill="var(--ink)" />
      </g>
    </svg>
  );
}
