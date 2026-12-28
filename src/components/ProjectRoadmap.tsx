import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

interface Waypoint {
  x: number;
  y: number;
  label: string;
}

interface ProjectRoadmapProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Minimal, scroll-drawn monochrome S-curve roadmap connecting alternating
 * project rows (01 -> 02 -> 03 -> 04) through their open center gutter on
 * desktop and along a hairline left rail on mobile.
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

  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const lengthRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 72%', 'end 62%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    restDelta: 0.001,
  });

  // Recompute pixel-exact S-curve through each project row's open gutter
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

      const parentTop = el.getBoundingClientRect().top;

      if (!isDesktop) {
        // Sleek left-edge vertical hairline tucked inside the page's left gutter
        const x = -9;
        const points: Waypoint[] = articles.map((a, i) => {
          const r = a.getBoundingClientRect();
          return {
            x,
            y: r.top - parentTop + Math.min(44, r.height * 0.08),
            label: String(i + 1).padStart(2, '0'),
          };
        });
        const d = `M ${x} 0 L ${x} ${h}`;
        setGeom({ w, h, d, points, isDesktop: false });
        return;
      }

      // Desktop: weave gracefully through the exact 7/12 <-> 5/12 gutter seam
      // Row 0 (image left, text right): seam ~58.3%
      // Row 1 (text left, image right): seam ~41.7%
      const pts: Waypoint[] = articles.map((a, i) => {
        const r = a.getBoundingClientRect();
        const isOdd = i % 2 === 1;
        const x = isOdd ? w * 0.4167 : w * 0.5833;
        const y = r.top - parentTop + r.height * 0.5;
        return { x, y, label: String(i + 1).padStart(2, '0') };
      });

      const anchors: { x: number; y: number }[] = [
        { x: w * 0.5, y: 0 },
        ...pts,
        { x: w * 0.5, y: h },
      ];

      let d = `M ${anchors[0].x.toFixed(1)} ${anchors[0].y.toFixed(1)}`;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        const midY = (a.y + b.y) * 0.5;
        d += ` C ${a.x.toFixed(1)} ${midY.toFixed(1)}, ${b.x.toFixed(1)} ${midY.toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      setGeom({ w, h, d, points: pts, isDesktop: true });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef]);

  // Cache total path length whenever geometry updates
  useEffect(() => {
    if (!pathRef.current || !geom) return;
    try {
      lengthRef.current = pathRef.current.getTotalLength();
    } catch {
      lengthRef.current = 0;
    }
  }, [geom]);

  // Drive leading traveler dot & milestone dot illumination smoothly along the SVG curve
  useEffect(() => {
    if (!geom) return;

    const update = (raw: number) => {
      const p = reduced ? 1 : Math.max(0, Math.min(1, raw));
      const path = pathRef.current;
      const total = lengthRef.current;
      if (path && total > 0 && dotRef.current) {
        try {
          const pt = path.getPointAtLength(p * total);
          dotRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
          dotRef.current.style.opacity = p > 0.01 && p < 0.995 ? '1' : '0';
        } catch {}
      }
      // Illuminate milestone rings as scroll progress passes each row
      const count = geom.points.length;
      for (let i = 0; i < count; i++) {
        const node = nodeRefs.current[i];
        if (!node) continue;
        const threshold = (i + 0.5) / (count + 0.4);
        const active = p >= threshold;
        node.setAttribute('fill', active ? 'var(--ink)' : 'var(--bg)');
        node.setAttribute('stroke', active ? 'var(--ink)' : 'var(--rule-strong)');
      }
    };

    update(smoothProgress.get());
    return smoothProgress.on('change', update);
  }, [geom, smoothProgress, reduced]);

  if (!geom) return null;

  return (
    <svg
      aria-hidden="true"
      width={geom.w}
      height={geom.h}
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      className="pointer-events-none absolute inset-0 z-0 overflow-visible"
    >
      {/* Subtle dashed base route */}
      <path
        ref={pathRef}
        d={geom.d}
        fill="none"
        stroke="var(--rule-strong)"
        strokeWidth={geom.isDesktop ? 1.25 : 1}
        strokeDasharray={geom.isDesktop ? '3 6' : '2 5'}
        strokeLinecap="round"
        opacity={0.7}
      />

      {/* Scroll-drawn crisp active ink path */}
      <motion.path
        d={geom.d}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={geom.isDesktop ? 1.5 : 1.25}
        strokeLinecap="round"
        style={reduced ? undefined : { pathLength: smoothProgress }}
        opacity={0.85}
      />

      {/* Minimal milestone waypoint dots */}
      {geom.points.map((pt, i) => (
        <g key={pt.label} transform={`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`}>
          <circle
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            r={geom.isDesktop ? 4.5 : 3}
            fill="var(--bg)"
            stroke="var(--rule-strong)"
            strokeWidth={1.5}
            style={{ transition: 'fill 0.3s ease, stroke 0.3s ease' }}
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

      {/* Leading traveler indicator riding the tip of the scroll curve */}
      <g ref={dotRef} style={{ opacity: 0, transition: 'opacity 0.25s ease' }}>
        <circle r={geom.isDesktop ? 8 : 5.5} fill="var(--ink)" opacity={0.14} />
        <circle r={geom.isDesktop ? 3.5 : 2.5} fill="var(--ink)" />
      </g>
    </svg>
  );
}
