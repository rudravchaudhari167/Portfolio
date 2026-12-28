import { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const SEGMENTS = 9;
const PULL_THRESHOLD = 18;
const GRAVITY = 0.72;
const DAMPING = 0.965;
const ITERATIONS = 7;

interface NodePoint {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

/** Crisp muted mechanical pull-switch click via Web Audio API (no external audio assets). */
function playPullClick(goingDark: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(goingDark ? 210 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(goingDark ? 85 : 120, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 150);
  } catch {
    // Ignore audio errors silently
  }
}

export function PullCordSwitch() {
  const { theme, toggleTheme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const braidPatternId = `braid-${uid}`;
  const brassGradId = `brass-${uid}`;
  const woodGradId = `wood-${uid}`;
  const knobShadowId = `kshadow-${uid}`;
  const ropeShadowId = `rshadow-${uid}`;

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [dragging, setDragging] = useState(false);

  const restLength = isMobile ? 104 : 132;
  const segLen = restLength / SEGMENTS;
  const anchorX = 48; // centered inside the 96px SVG stage

  const svgRef = useRef<SVGSVGElement | null>(null);
  const cordShadowRef = useRef<SVGPathElement | null>(null);
  const cordBaseRef = useRef<SVGPathElement | null>(null);
  const cordBraidRef = useRef<SVGPathElement | null>(null);
  const knobGroupRef = useRef<SVGGElement | null>(null);
  const hitBtnRef = useRef<HTMLButtonElement | null>(null);

  const nodesRef = useRef<NodePoint[]>([]);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    pulled: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    currX: anchorX,
    currY: restLength,
    pulled: false,
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Re-seed Verlet chain whenever rest length changes
  useEffect(() => {
    const nodes: NodePoint[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      nodes.push({
        x: anchorX,
        y: i * segLen,
        ox: anchorX,
        oy: i * segLen,
      });
    }
    nodesRef.current = nodes;
  }, [segLen]);

  // Subtle greeting sway on mount & theme toggle
  const nudgeRope = (vx: number, vy = 0) => {
    const last = nodesRef.current[nodesRef.current.length - 1];
    if (!last) return;
    last.ox -= vx;
    last.oy -= vy;
  };

  useEffect(() => {
    const id = window.setTimeout(() => nudgeRope(2.4, 0), 900);
    return () => window.clearTimeout(id);
  }, []);

  // Verlet physics + SVG path update loop (60fps, zero React re-renders)
  useEffect(() => {
    let raf = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const buildPath = (pts: NodePoint[]) => {
      if (pts.length < 2) return '';
      let d = `M ${pts[0]!.x.toFixed(2)} ${pts[0]!.y.toFixed(2)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i]!.x + pts[i + 1]!.x) / 2;
        const yc = (pts[i]!.y + pts[i + 1]!.y) / 2;
        d += ` Q ${pts[i]!.x.toFixed(2)} ${pts[i]!.y.toFixed(2)} ${xc.toFixed(2)} ${yc.toFixed(2)}`;
      }
      const last = pts[pts.length - 1]!;
      d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
      return d;
    };

    const tick = () => {
      const pts = nodesRef.current;
      if (pts.length > 0) {
        if (!reduced) {
          for (let i = 1; i < pts.length; i++) {
            const p = pts[i]!;
            const vx = (p.x - p.ox) * DAMPING;
            const vy = (p.y - p.oy) * DAMPING;
            p.ox = p.x;
            p.oy = p.y;
            p.x += vx;
            p.y += vy + GRAVITY;
          }

          if (dragRef.current.active) {
            const tip = pts[pts.length - 1]!;
            tip.x = dragRef.current.currX;
            tip.y = dragRef.current.currY;
          }

          const currentSegLen = dragRef.current.active
            ? Math.max(
                segLen,
                Math.hypot(dragRef.current.currX - anchorX, dragRef.current.currY) / SEGMENTS
              )
            : segLen;

          for (let iter = 0; iter < ITERATIONS; iter++) {
            pts[0]!.x = anchorX;
            pts[0]!.y = 0;

            for (let i = 0; i < pts.length - 1; i++) {
              const a = pts[i]!;
              const b = pts[i + 1]!;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy) || 0.0001;
              const diff = (currentSegLen - dist) / dist;
              if (i === 0) {
                b.x += dx * diff;
                b.y += dy * diff;
              } else if (i === pts.length - 2 && dragRef.current.active) {
                a.x -= dx * diff;
                a.y -= dy * diff;
              } else {
                a.x -= dx * diff * 0.5;
                a.y -= dy * diff * 0.5;
                b.x += dx * diff * 0.5;
                b.y += dy * diff * 0.5;
              }
            }

            if (dragRef.current.active) {
              const tip = pts[pts.length - 1]!;
              tip.x = dragRef.current.currX;
              tip.y = dragRef.current.currY;
            }
          }
        }

        const pathD = buildPath(pts);
        cordShadowRef.current?.setAttribute('d', pathD);
        cordBaseRef.current?.setAttribute('d', pathD);
        cordBraidRef.current?.setAttribute('d', pathD);

        const prev = pts[pts.length - 2]!;
        const tip = pts[pts.length - 1]!;
        const angleDeg = (Math.atan2(tip.x - prev.x, tip.y - prev.y) * 180) / Math.PI;
        knobGroupRef.current?.setAttribute(
          'transform',
          `translate(${tip.x.toFixed(2)} ${tip.y.toFixed(2)}) rotate(${(-angleDeg).toFixed(2)})`
        );

        if (hitBtnRef.current) {
          hitBtnRef.current.style.transform = `translate3d(${(tip.x - 24).toFixed(1)}px, ${(tip.y - 4).toFixed(1)}px, 0)`;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [segLen]);

  const fireToggleFromTip = () => {
    const svg = svgRef.current;
    const tip = nodesRef.current[nodesRef.current.length - 1];
    let origin = { x: window.innerWidth - 36, y: restLength + 18 };
    if (svg && tip) {
      const r = svg.getBoundingClientRect();
      origin = { x: r.left + tip.x, y: r.top + tip.y + 18 };
    }
    const goingDark = theme !== 'dark';
    playPullClick(goingDark);
    toggleTheme(origin);
    // Crisp upward snap + natural sway like releasing a real cord
    nudgeRope(goingDark ? 5.5 : -5.5, -9);
  };

  const toLocal = (clientX: number, clientY: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return { x: anchorX, y: restLength };
    const x = Math.max(10, Math.min(86, clientX - r.left));
    const y = Math.max(restLength - 22, Math.min(restLength + 72, clientY - r.top));
    return { x, y };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const local = toLocal(e.clientX, e.clientY);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      currX: local.x,
      currY: local.y,
      pulled: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const local = toLocal(e.clientX, e.clientY);
    dragRef.current.currX = local.x;
    dragRef.current.currY = local.y;

    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.pulled && dy >= PULL_THRESHOLD) {
      dragRef.current.pulled = true;
      fireToggleFromTip();
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = Math.abs(e.clientX - dragRef.current.startX);
    const dy = Math.abs(e.clientY - dragRef.current.startY);
    const wasPulled = dragRef.current.pulled;
    dragRef.current.active = false;
    setDragging(false);

    // Quick click or tap also toggles the light switch cleanly
    if (!wasPulled && dx < 12 && dy < PULL_THRESHOLD) {
      fireToggleFromTip();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fireToggleFromTip();
    }
  };

  return (
    <div
      className="pointer-events-none fixed right-[2px] top-0 z-[95] h-[260px] w-[96px] sm:right-[10px] lg:right-[14px]"
      aria-label="Theme light switch"
    >
      <svg
        ref={svgRef}
        width="96"
        height="260"
        viewBox="0 0 96 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          {/* Braided ivory cotton rope texture matching the screen recording */}
          <pattern
            id={braidPatternId}
            width="6"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(24)"
          >
            <rect width="6" height="8" fill="#E8DFCE" />
            <path d="M 0 0 L 6 4 M 0 4 L 6 8" stroke="#BBA988" strokeWidth="1.5" />
            <path d="M 0 2 L 6 6" stroke="#FAF6EE" strokeWidth="0.9" strokeOpacity="0.85" />
          </pattern>

          {/* Antique brushed brass collar ferrule */}
          <linearGradient id={brassGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D531E" />
            <stop offset="28%" stopColor="#C8A85B" />
            <stop offset="52%" stopColor="#E6CE8C" />
            <stop offset="78%" stopColor="#9B772C" />
            <stop offset="100%" stopColor="#563F14" />
          </linearGradient>

          {/* Turned walnut-wood teardrop knob */}
          <linearGradient id={woodGradId} x1="0.15" y1="0.05" x2="0.92" y2="0.9">
            <stop offset="0%" stopColor="#B87E4E" />
            <stop offset="28%" stopColor="#8E582F" />
            <stop offset="58%" stopColor="#683B1C" />
            <stop offset="85%" stopColor="#3E210E" />
            <stop offset="100%" stopColor="#261207" />
          </linearGradient>

          <filter id={ropeShadowId} x="-50%" y="-10%" width="220%" height="130%">
            <feDropShadow dx="4" dy="2" stdDeviation="2.2" floodColor="#000000" floodOpacity={theme === 'dark' ? '0.65' : '0.26'} />
          </filter>

          <filter id={knobShadowId} x="-60%" y="-30%" width="260%" height="190%">
            <feDropShadow dx="6" dy="5" stdDeviation="4.5" floodColor="#000000" floodOpacity={theme === 'dark' ? '0.78' : '0.32'} />
          </filter>
        </defs>

        {/* Cast rope shadow */}
        <path
          ref={cordShadowRef}
          stroke="rgba(0,0,0,0.01)"
          strokeWidth="5"
          strokeLinecap="round"
          filter={`url(#${ropeShadowId})`}
        />

        {/* Rope base thickness for clean silhouette */}
        <path
          ref={cordBaseRef}
          stroke={theme === 'dark' ? '#C9BCA4' : '#B5A383'}
          strokeWidth="4.6"
          strokeLinecap="round"
        />

        {/* Braided cotton rope surface */}
        <path
          ref={cordBraidRef}
          stroke={`url(#${braidPatternId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Small ceiling grommet/mount at y=0 */}
        <rect
          x={anchorX - 5}
          y={0}
          width={10}
          height={3.5}
          rx={1.5}
          fill={theme === 'dark' ? '#484852' : '#9B8E78'}
        />

        {/* Turned Walnut Teardrop Knob + Brushed Brass Ferrule */}
        <g
          ref={knobGroupRef}
          transform={`translate(${anchorX} ${restLength})`}
          filter={`url(#${knobShadowId})`}
        >
          {/* Brass ferrule collar */}
          <path
            d="M -3.4 -1 L 3.4 -1 L 4.4 6.5 L -4.4 6.5 Z"
            fill={`url(#${brassGradId})`}
            stroke="rgba(40,28,8,0.45)"
            strokeWidth="0.4"
          />
          <line x1="-3.7" y1="1.6" x2="3.7" y2="1.6" stroke="rgba(255,244,210,0.5)" strokeWidth="0.6" />
          <line x1="-4.1" y1="4.4" x2="4.1" y2="4.4" stroke="rgba(40,28,8,0.45)" strokeWidth="0.7" />

          {/* Turned walnut teardrop body */}
          <path
            d="M -4.2 6.4 C -7 12.5, -10.8 18.8, -10.2 26.2 C -9.6 32.5, -5.5 36.2, 0 36.2 C 5.5 36.2, 9.6 32.5, 10.2 26.2 C 10.8 18.8, 7 12.5, 4.2 6.4 Z"
            fill={`url(#${woodGradId})`}
            stroke="rgba(30,14,5,0.45)"
            strokeWidth="0.4"
          />

          {/* Subtle vertical wood-grain streaks */}
          <path
            d="M -2.2 7.5 C -4 16, -4.4 26, -2.5 34.8"
            stroke="rgba(35,16,5,0.28)"
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d="M 1.8 7.5 C 4 16, 4.6 25, 2.8 34.6"
            stroke="rgba(35,16,5,0.26)"
            strokeWidth="1.0"
            fill="none"
          />
          <path
            d="M 4.6 10.5 C 7.2 18, 7.6 26, 5.2 33.4"
            stroke="rgba(20,8,2,0.32)"
            strokeWidth="1.1"
            fill="none"
          />

          {/* Crisp specular highlight along upper-left curve (matches recording) */}
          <path
            d="M -5.4 13.8 C -7.4 19, -7.8 25.2, -5.8 30.2"
            stroke="rgba(255,226,192,0.36)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="-4.8"
            cy="24.5"
            rx="1.2"
            ry="4.2"
            transform="rotate(-8 -4.8 24.5)"
            fill="rgba(255,235,210,0.22)"
          />
        </g>
      </svg>

      {/* Interactive Pointer/Touch/Keyboard Hit Area pinned live to knob coordinates */}
      <button
        ref={hitBtnRef}
        type="button"
        role="switch"
        aria-checked={theme === 'dark'}
        aria-label={theme === 'dark' ? 'Pull cord to switch to light mode' : 'Pull cord to switch to dark mode'}
        title={theme === 'dark' ? 'Pull or click for light mode' : 'Pull or click for dark mode'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => {
          if (!dragRef.current.active) nudgeRope(1.8, 0);
        }}
        onKeyDown={onKeyDown}
        className={`pointer-events-auto absolute left-0 top-0 h-[48px] w-[48px] rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] touch-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          transform: `translate3d(${anchorX - 24}px, ${restLength - 4}px, 0)`,
          WebkitTapHighlightColor: 'transparent',
        }}
      />
    </div>
  );
}
