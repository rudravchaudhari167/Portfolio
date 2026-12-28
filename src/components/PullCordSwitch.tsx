import { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const SEGMENTS = 10;
const PULL_THRESHOLD = 28;
const GRAVITY = 0.48;
const AIR_DAMPING = 0.945;
const CONSTRAINT_ITERS = 10;
const FIXED_DT = 1 / 60;

interface NodePoint {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

/** Crisp muted mechanical pull-switch click via Web Audio API. */
function playSwitchAudio(freqStart: number, freqEnd: number, volume: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.04);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
    window.setTimeout(() => void ctx.close().catch(() => {}), 140);
  } catch {
    // Ignore audio errors silently
  }
}

/** Soft rubbery resistance so dragging feels weighty instead of hitting a hard clamp wall. */
function softLimit(val: number, min: number, max: number, softness = 24): number {
  if (val < min) {
    const over = min - val;
    return min - (softness * over) / (softness + over);
  }
  if (val > max) {
    const over = val - max;
    return max + (softness * over) / (softness + over);
  }
  return val;
}

export function PullCordSwitch() {
  const { theme, toggleTheme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const braidPatternId = `braid-${uid}`;
  const brassGradId = `brass-${uid}`;
  const woodGradId = `wood-${uid}`;

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [dragging, setDragging] = useState(false);

  const restLength = isMobile ? 104 : 132;
  const segLen = restLength / SEGMENTS;
  const anchorX = 48;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const cordShadowRef = useRef<SVGPathElement | null>(null);
  const cordBaseRef = useRef<SVGPathElement | null>(null);
  const cordBraidRef = useRef<SVGPathElement | null>(null);
  const knobShadowRef = useRef<SVGGElement | null>(null);
  const knobGroupRef = useRef<SVGGElement | null>(null);
  const hitBtnRef = useRef<HTMLButtonElement | null>(null);

  const nodesRef = useRef<NodePoint[]>([]);
  const smoothAngleRef = useRef(0);
  const activeSegLenRef = useRef(segLen);
  const wakeRef = useRef<(() => void) | null>(null);
  const targetRef = useRef({ x: anchorX, y: restLength });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    latched: boolean;
    lastX: number;
    lastY: number;
    vx: number;
    vy: number;
    lastTime: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    latched: false,
    lastX: anchorX,
    lastY: restLength,
    vx: 0,
    vy: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
    activeSegLenRef.current = segLen;
    targetRef.current = { x: anchorX, y: restLength };
    smoothAngleRef.current = 0;
  }, [segLen, restLength]);

  const nudgeRope = (vx: number, vy = 0) => {
    const pts = nodesRef.current;
    if (pts.length < 3) return;
    const tip = pts[pts.length - 1]!;
    const mid = pts[pts.length - 2]!;
    tip.ox -= vx;
    tip.oy -= vy;
    mid.ox -= vx * 0.5;
    mid.oy -= vy * 0.5;
    wakeRef.current?.();
  };

  useEffect(() => {
    const id = window.setTimeout(() => nudgeRope(2.1, 0), 900);
    return () => window.clearTimeout(id);
  }, []);

  // Fixed-timestep Verlet rope simulation (consistent silky feel on 60Hz, 90Hz, and 120Hz!)
  useEffect(() => {
    let raf = 0;
    let lastNow = performance.now();
    let accumulator = 0;
    let sleeping = false;
    let stillFrames = 0;
    let lastPathD = '';
    let lastBtnTransform = '';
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

    const stepPhysics = () => {
      const pts = nodesRef.current;
      if (pts.length === 0) return;

      const isDragging = dragRef.current.active;
      const tip = pts[pts.length - 1]!;

      // Smoothly interpolate rope tension/length (eliminates teleport snap on release!)
      const desiredSegLen = isDragging
        ? Math.max(
            segLen,
            Math.hypot(targetRef.current.x - anchorX, targetRef.current.y) / SEGMENTS
          )
        : segLen;
      activeSegLenRef.current +=
        (desiredSegLen - activeSegLenRef.current) * (isDragging ? 0.35 : 0.22);

      // Integrate interior nodes with Verlet damping + gravity
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i]!;
        const vx = Math.max(-24, Math.min(24, (p.x - p.ox) * AIR_DAMPING));
        const vy = Math.max(-24, Math.min(24, (p.y - p.oy) * AIR_DAMPING));
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }

      if (isDragging) {
        // Silky spring tracking toward pointer instead of harsh direct teleport
        const prevX = tip.x;
        const prevY = tip.y;
        tip.x += (targetRef.current.x - tip.x) * 0.44;
        tip.y += (targetRef.current.y - tip.y) * 0.44;
        tip.ox = prevX;
        tip.oy = prevY;
      }

      // Distance constraints
      const cLen = activeSegLenRef.current;
      for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
        pts[0]!.x = anchorX;
        pts[0]!.y = 0;

        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i]!;
          const b = pts[i + 1]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (cLen - dist) / dist;

          if (i === 0) {
            b.x += dx * diff;
            b.y += dy * diff;
          } else if (i === pts.length - 2 && isDragging) {
            a.x -= dx * diff;
            a.y -= dy * diff;
          } else {
            a.x -= dx * diff * 0.5;
            a.y -= dy * diff * 0.5;
            b.x += dx * diff * 0.5;
            b.y += dy * diff * 0.5;
          }
        }

        if (isDragging) {
          tip.x += (targetRef.current.x - tip.x) * 0.5;
          tip.y += (targetRef.current.y - tip.y) * 0.5;
        }
      }
    };

    const renderDom = () => {
      const pts = nodesRef.current;
      if (pts.length === 0) return;

      const pathD = buildPath(pts);
      if (pathD !== lastPathD) {
        lastPathD = pathD;
        cordShadowRef.current?.setAttribute('d', pathD);
        cordBaseRef.current?.setAttribute('d', pathD);
        cordBraidRef.current?.setAttribute('d', pathD);
      }

      const prev = pts[pts.length - 2]!;
      const tip = pts[pts.length - 1]!;
      const targetAngle = (Math.atan2(tip.x - prev.x, tip.y - prev.y) * 180) / Math.PI;
      smoothAngleRef.current += (targetAngle - smoothAngleRef.current) * 0.35;

      const xform = `translate(${tip.x.toFixed(2)} ${tip.y.toFixed(2)}) rotate(${(-smoothAngleRef.current).toFixed(2)})`;
      knobGroupRef.current?.setAttribute('transform', xform);
      knobShadowRef.current?.setAttribute(
        'transform',
        `translate(${(tip.x + 5).toFixed(2)} ${(tip.y + 4).toFixed(2)}) rotate(${(-smoothAngleRef.current).toFixed(2)})`
      );

      if (hitBtnRef.current) {
        const bt = `translate3d(${(tip.x - 28).toFixed(1)}px, ${(tip.y - 6).toFixed(1)}px, 0)`;
        if (bt !== lastBtnTransform) {
          lastBtnTransform = bt;
          hitBtnRef.current.style.transform = bt;
        }
      }
      return Math.abs(targetAngle - smoothAngleRef.current);
    };

    const isRopeQuiet = (angleErr: number) => {
      if (dragRef.current.active) return false;
      if (angleErr > 0.05) return false;
      if (Math.abs(activeSegLenRef.current - segLen) > 0.01) return false;
      const pts = nodesRef.current;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i]!;
        if (Math.abs(p.x - p.ox) > 0.012 || Math.abs(p.y - p.oy) > 0.012) return false;
      }
      return true;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!reduced) {
        accumulator += dt;
        let steps = 0;
        while (accumulator >= FIXED_DT && steps < 4) {
          stepPhysics();
          accumulator -= FIXED_DT;
          steps++;
        }
      }

      const angleErr = renderDom() ?? 0;

      if (reduced || isRopeQuiet(angleErr)) {
        stillFrames += 1;
        if (stillFrames >= 12) {
          sleeping = true;
          raf = 0;
          return;
        }
      } else {
        stillFrames = 0;
      }

      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      stillFrames = 0;
      if (sleeping || !raf) {
        sleeping = false;
        lastNow = performance.now();
        accumulator = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    raf = requestAnimationFrame(tick);
    return () => {
      wakeRef.current = null;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [segLen]);

  const fireToggleFromTip = (releaseVx = 0) => {
    const svg = svgRef.current;
    const tip = nodesRef.current[nodesRef.current.length - 1];
    let origin = { x: window.innerWidth - 36, y: restLength + 18 };
    if (svg && tip) {
      const r = svg.getBoundingClientRect();
      origin = { x: r.left + tip.x, y: r.top + tip.y + 18 };
    }
    const goingDark = theme !== 'dark';
    playSwitchAudio(goingDark ? 210 : 285, goingDark ? 82 : 120, 0.085);
    toggleTheme(origin);

    // Smooth elastic whip-back & natural pendulum sway
    const clampedVx = Math.max(-10, Math.min(10, releaseVx));
    nudgeRope(clampedVx + (goingDark ? 3.8 : -3.8), -8.5);
  };

  const toLocal = (clientX: number, clientY: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return { x: anchorX, y: restLength };
    const rawX = clientX - r.left;
    const rawY = clientY - r.top;
    // Soft rubbery limits: smooth deceleration instead of rigid wall clamp
    return {
      x: softLimit(rawX, 18, 78, 22),
      y: softLimit(rawY, restLength - 12, restLength + 54, 28),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const local = toLocal(e.clientX, e.clientY);
    targetRef.current = local;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      latched: false,
      lastX: e.clientX,
      lastY: e.clientY,
      vx: 0,
      vy: 0,
      lastTime: performance.now(),
    };
    wakeRef.current?.();
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    const instVx = ((e.clientX - d.lastX) / dt) * 16;
    const instVy = ((e.clientY - d.lastY) / dt) * 16;
    d.vx = d.vx * 0.65 + instVx * 0.35;
    d.vy = d.vy * 0.65 + instVy * 0.35;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTime = now;

    // Offset pointer cleanly to knob center while dragging
    targetRef.current = toLocal(e.clientX, e.clientY - 14);

    // Subtle mechanical detent click when pulling past threshold (without triggering heavy shader mid-drag!)
    const dy = e.clientY - d.startY;
    if (!d.latched && dy >= PULL_THRESHOLD) {
      d.latched = true;
      playSwitchAudio(520, 320, 0.032);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    const dx = Math.abs(e.clientX - d.startX);
    const dy = Math.abs(e.clientY - d.startY);
    const wasLatched = d.latched;
    const releaseVx = d.vx;

    d.active = false;
    setDragging(false);

    // Trigger smoothly on release — zero shader stutter while dragging!
    if (wasLatched || (dx < 12 && dy < 16)) {
      fireToggleFromTip(releaseVx);
    } else {
      nudgeRope(Math.max(-9, Math.min(9, releaseVx)), Math.max(-7, Math.min(7, d.vy)));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fireToggleFromTip(0);
    }
  };

  const shadowColor = theme === 'dark' ? 'rgba(0,0,0,0.62)' : 'rgba(20,16,12,0.18)';

  return (
    <div
      className="pointer-events-none fixed right-[2px] top-0 z-[95] h-[270px] w-[96px] sm:right-[10px] lg:right-[14px]"
      aria-label="Theme light switch"
    >
      <svg
        ref={svgRef}
        width="96"
        height="270"
        viewBox="0 0 96 270"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <defs>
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

          <linearGradient id={brassGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D531E" />
            <stop offset="28%" stopColor="#C8A85B" />
            <stop offset="52%" stopColor="#E6CE8C" />
            <stop offset="78%" stopColor="#9B772C" />
            <stop offset="100%" stopColor="#563F14" />
          </linearGradient>

          <linearGradient id={woodGradId} x1="0.15" y1="0.05" x2="0.92" y2="0.9">
            <stop offset="0%" stopColor="#B87E4E" />
            <stop offset="28%" stopColor="#8E582F" />
            <stop offset="58%" stopColor="#683B1C" />
            <stop offset="85%" stopColor="#3E210E" />
            <stop offset="100%" stopColor="#261207" />
          </linearGradient>
        </defs>

        {/* Lightweight GPU-friendly offset cord shadow (no expensive per-frame SVG blur filter!) */}
        <path
          ref={cordShadowRef}
          transform="translate(4 2)"
          stroke={shadowColor}
          strokeWidth="4.4"
          strokeLinecap="round"
        />

        {/* Rope silhouette edge */}
        <path
          ref={cordBaseRef}
          stroke={theme === 'dark' ? '#C9BCA4' : '#B5A383'}
          strokeWidth="4.6"
          strokeLinecap="round"
        />

        {/* Braided cotton cord */}
        <path
          ref={cordBraidRef}
          stroke={`url(#${braidPatternId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Top ceiling mount */}
        <rect
          x={anchorX - 5}
          y={0}
          width={10}
          height={3.5}
          rx={1.5}
          fill={theme === 'dark' ? '#484852' : '#9B8E78'}
        />

        {/* Lightweight offset teardrop shadow */}
        <g
          ref={knobShadowRef}
          transform={`translate(${anchorX + 5} ${restLength + 4})`}
          opacity={theme === 'dark' ? 0.52 : 0.22}
        >
          <path d="M -4.2 6.4 C -7 12.5, -10.8 18.8, -10.2 26.2 C -9.6 32.5, -5.5 36.2, 0 36.2 C 5.5 36.2, 9.6 32.5, 10.2 26.2 C 10.8 18.8, 7 12.5, 4.2 6.4 Z" fill="#000000" />
        </g>

        {/* Turned Walnut Teardrop Knob + Brushed Brass Ferrule */}
        <g ref={knobGroupRef} transform={`translate(${anchorX} ${restLength})`}>
          <path
            d="M -3.4 -1 L 3.4 -1 L 4.4 6.5 L -4.4 6.5 Z"
            fill={`url(#${brassGradId})`}
            stroke="rgba(40,28,8,0.45)"
            strokeWidth="0.4"
          />
          <line x1="-3.7" y1="1.6" x2="3.7" y2="1.6" stroke="rgba(255,244,210,0.5)" strokeWidth="0.6" />
          <line x1="-4.1" y1="4.4" x2="4.1" y2="4.4" stroke="rgba(40,28,8,0.45)" strokeWidth="0.7" />

          <path
            d="M -4.2 6.4 C -7 12.5, -10.8 18.8, -10.2 26.2 C -9.6 32.5, -5.5 36.2, 0 36.2 C 5.5 36.2, 9.6 32.5, 10.2 26.2 C 10.8 18.8, 7 12.5, 4.2 6.4 Z"
            fill={`url(#${woodGradId})`}
            stroke="rgba(30,14,5,0.45)"
            strokeWidth="0.4"
          />

          {/* Wood grain streaks */}
          <path d="M -2.2 7.5 C -4 16, -4.4 26, -2.5 34.8" stroke="rgba(35,16,5,0.28)" strokeWidth="0.9" fill="none" />
          <path d="M 1.8 7.5 C 4 16, 4.6 25, 2.8 34.6" stroke="rgba(35,16,5,0.26)" strokeWidth="1.0" fill="none" />
          <path d="M 4.6 10.5 C 7.2 18, 7.6 26, 5.2 33.4" stroke="rgba(20,8,2,0.32)" strokeWidth="1.1" fill="none" />

          {/* Crisp specular highlight */}
          <path d="M -5.4 13.8 C -7.4 19, -7.8 25.2, -5.8 30.2" stroke="rgba(255,226,192,0.36)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <ellipse cx="-4.8" cy="24.5" rx="1.2" ry="4.2" transform="rotate(-8 -4.8 24.5)" fill="rgba(255,235,210,0.22)" />
        </g>
      </svg>

      {/* Generous touch/drag target pinned live to the knob */}
      <button
        ref={hitBtnRef}
        type="button"
        data-no-ripple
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
        className={`pointer-events-auto absolute left-0 top-0 h-[56px] w-[56px] rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] touch-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          transform: `translate3d(${anchorX - 28}px, ${restLength - 6}px, 0)`,
          willChange: 'transform',
          WebkitTapHighlightColor: 'transparent',
        }}
      />
    </div>
  );
}
