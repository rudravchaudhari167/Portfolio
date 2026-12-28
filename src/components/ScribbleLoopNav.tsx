import React, { useEffect, useRef, useState } from 'react';

/** Tuning values preserved from Originkit Scribble Loop Nav. */
const ADVANCED_DEFAULTS = {
  hover: 50,
  grain: 0,
  vignette: 0,
  rowY: 50,
  loopPadX: 130,
  loopHeight: 264,
  loopOffsetY: 0,
  startAngle: 240,
  sweep: 310,
  spiral: 4,
  leadIn: 130,
  curl: 75,
  topFlatten: 8,
  bottomBulge: 6,
  tilt: -2,
  seed: 7,
  detail: 140,
  connectorSag: 15,
  moveMs: 850,
  skipExtra: 30,
  drawMs: 650,
  demoFirstMs: 1400,
  demoEveryMs: 2400,
  demoHideMs: 900,
  leanPx: 6,
  pressSquash: 6,
  strokeOpacity: 100,
  glow: 0,
  textOpacity: 100,
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type Loop = { cx: number; cy: number; rx: number; ry: number };
type Chain = {
  xs: Float32Array;
  ys: Float32Array;
  cum: Float32Array;
  bounds: number[];
  loops: Loop[];
};
/** One end of the visible stroke: a Hermite tween in arc length, endpoints kept in chain units. */
type End = { fromU: number; toU: number; t0: number; dur: number; v0: number };

export interface ScribbleNavItem {
  label: string;
  href: string;
}

export interface ScribbleLoopNavProps {
  items: ScribbleNavItem[];
  /** 0-based index of the currently active navigation item, or -1 when none (e.g. Hero). */
  activeIndex: number;
  strokeColor?: string;
  size?: number;
  gap?: number;
  strokeWidth?: number;
  speed?: number;
  stretch?: number;
  wobble?: number;
  leave?: 'return' | 'hide' | 'stay';
  demo?: boolean;
  onNavigate?: (item: ScribbleNavItem, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const num = (v: unknown, d: number) =>
  typeof v === 'number' && Number.isFinite(v) ? v : d;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function norm(x: number, y: number): Pt {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}

function quad(a: Pt, c: Pt, b: Pt, steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({
      x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    });
  }
  return out;
}

function cubic(a: Pt, b: Pt, c: Pt, d: Pt, steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const w0 = u * u * u;
    const w1 = 3 * u * u * t;
    const w2 = 3 * u * t * t;
    const w3 = t * t * t;
    out.push({
      x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x,
      y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y,
    });
  }
  return out;
}

/**
 * One continuous stroke: for each item a lead-in rising from inside the loop, the loop drawn
 * clockwise, and a short curl flicking right; between items a smooth, nearly straight
 * connector at text height running from one curl into the next lead-in.
 * Item i spans chain units [2i, 2i + 1]; the connector after it spans [2i + 1, 2i + 2].
 */
function buildChain(
  boxes: Box[],
  f: number,
  wob: number,
  adv: typeof ADVANCED_DEFAULTS
): Chain {
  const loops: Loop[] = [];
  const loopPts: Pt[][] = [];
  const starts: Pt[] = [];
  const startDirs: Pt[] = [];
  const ends: Pt[] = [];
  const endDirs: Pt[] = [];
  const detail = Math.max(24, Math.round(adv.detail));

  boxes.forEach((b, i) => {
    const rnd = rng(Math.round(adv.seed) * 977 + i * 131 + 1);
    const p1 = rnd() * TAU;
    const p2 = rnd() * TAU;
    const tj = rnd() - 0.5;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2 + (f * adv.loopOffsetY) / 100;
    const rx = b.w / 2 + (f * adv.loopPadX) / 100;
    const ry = (f * adv.loopHeight) / 200;
    const th0 = adv.startAngle * DEG;
    const th1 = th0 + Math.max(90, adv.sweep) * DEG;
    const tiltR = (adv.tilt + tj * 4 * wob) * DEG;
    const ct = Math.cos(tiltR);
    const st = Math.sin(tiltR);
    const at = (th: number, t: number): Pt => {
      const r =
        1 +
        wob *
        (0.035 * Math.sin(2 * th + p1) + 0.022 * Math.sin(3 * th + p2)) +
        (adv.spiral / 100) * (t - 0.5);
      const s = Math.sin(th);
      const c = Math.cos(th);
      const dx = rx * r * c;
      let dy = ry * r * s;
      if (s < 0) dy *= 1 - (adv.topFlatten / 100) * -s;
      if (s > 0 && c > 0) dy += ry * (adv.bottomBulge / 100) * 2.6 * s * c * c;
      return { x: cx + dx * ct - dy * st, y: cy + dx * st + dy * ct };
    };

    const J = at(th0, 0);
    const J2 = at(th0 + 0.01, 0);
    const T0 = norm(J2.x - J.x, J2.y - J.y);
    const li = (f * adv.leadIn) / 100;
    const L0 = { x: J.x - 0.6 * li, y: J.y + 0.8 * li };
    const C0 = { x: J.x - T0.x * li * 0.45, y: J.y - T0.y * li * 0.45 };
    const lead = quad(L0, C0, J, 12);

    const body: Pt[] = [];
    for (let k = 1; k <= detail; k++) {
      const t = k / detail;
      body.push(at(th0 + (th1 - th0) * t, t));
    }

    const E = at(th1, 1);
    const E0 = at(th1 - 0.01, 1);
    const T1 = norm(E.x - E0.x, E.y - E0.y);
    const cl = (f * adv.curl) / 100;
    const C2 = { x: E.x + T1.x * cl * 0.45, y: E.y + T1.y * cl * 0.45 };
    const TE = { x: E.x + cl * 0.95, y: E.y - cl * 0.45 };
    const curl = quad(E, C2, TE, 10).slice(1);

    loops.push({ cx, cy, rx, ry });
    loopPts.push([...lead, ...body, ...curl]);
    starts.push(L0);
    startDirs.push(norm(C0.x - L0.x, C0.y - L0.y));
    ends.push(TE);
    endDirs.push(norm(TE.x - C2.x, TE.y - C2.y));
  });

  const segs: Pt[][] = [];
  const sag = (f * adv.connectorSag) / 100;
  for (let i = 0; i < boxes.length; i++) {
    segs.push(loopPts[i]);
    if (i < boxes.length - 1) {
      const A = ends[i];
      const B = starts[i + 1];
      const D = Math.hypot(B.x - A.x, B.y - A.y);
      const c1 = {
        x: A.x + endDirs[i].x * D * 0.35,
        y: A.y + endDirs[i].y * D * 0.35 + sag,
      };
      const c2 = {
        x: B.x - startDirs[i + 1].x * D * 0.1,
        y: B.y - startDirs[i + 1].y * D * 0.1 + sag,
      };
      segs.push(cubic(A, c1, c2, B, 32));
    }
  }

  const all: Pt[] = [];
  const startIdx: number[] = [];
  for (const s of segs) {
    if (all.length === 0) {
      startIdx.push(0);
      all.push(...s);
    } else {
      startIdx.push(all.length - 1);
      for (let k = 1; k < s.length; k++) all.push(s[k]);
    }
  }
  startIdx.push(all.length - 1);

  const xs = new Float32Array(all.length);
  const ys = new Float32Array(all.length);
  const cum = new Float32Array(all.length);
  for (let i = 0; i < all.length; i++) {
    xs[i] = all[i].x;
    ys[i] = all[i].y;
    cum[i] =
      i === 0 ? 0 : cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
  }
  const bounds = startIdx.map((k) => cum[k]);
  return { xs, ys, cum, bounds, loops };
}

function search(cum: Float32Array, s: number) {
  let lo = 0;
  let hi = cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function pointAt(ch: Chain, s: number): Pt {
  const n = ch.cum.length;
  const i = search(ch.cum, s);
  if (i >= n - 1) return { x: ch.xs[n - 1], y: ch.ys[n - 1] };
  const span = ch.cum[i + 1] - ch.cum[i] || 1;
  const t = clamp((s - ch.cum[i]) / span, 0, 1);
  return {
    x: ch.xs[i] + (ch.xs[i + 1] - ch.xs[i]) * t,
    y: ch.ys[i] + (ch.ys[i + 1] - ch.ys[i]) * t,
  };
}

function uToS(ch: Chain, u: number) {
  const last = ch.bounds.length - 1;
  const uu = clamp(u, 0, last);
  const m = Math.min(Math.floor(uu), last - 1);
  const fr = uu - m;
  return ch.bounds[m] + fr * (ch.bounds[m + 1] - ch.bounds[m]);
}

function sToU(ch: Chain, s: number) {
  const b = ch.bounds;
  if (s <= b[0]) return 0;
  for (let m = 0; m < b.length - 1; m++) {
    if (s < b[m + 1]) return m + (s - b[m]) / (b[m + 1] - b[m] || 1);
  }
  return b.length - 1;
}

const fix = (v: number) => v.toFixed(2);

/**
 * The stretch of the chain from a to b as SVG path data: quadratics through the midpoints
 * of its segments, so the line is a true curve with no facets at any zoom level.
 */
function tracePath(ch: Chain, a: number, b: number) {
  const total = ch.cum[ch.cum.length - 1];
  const lo = clamp(a, 0, total);
  const hi = clamp(b, 0, total);
  const p0 = pointAt(ch, lo);
  const p1 = pointAt(ch, hi);
  let d = `M${fix(p0.x)} ${fix(p0.y)}`;
  let j = search(ch.cum, lo) + 1;
  while (j < ch.cum.length && ch.cum[j] < hi) {
    const inside = j + 1 < ch.cum.length && ch.cum[j + 1] < hi;
    const nx = inside ? ch.xs[j + 1] : p1.x;
    const ny = inside ? ch.ys[j + 1] : p1.y;
    d += `Q${fix(ch.xs[j])} ${fix(ch.ys[j])} ${fix((ch.xs[j] + nx) / 2)} ${fix((ch.ys[j] + ny) / 2)}`;
    j++;
  }
  return `${d}L${fix(p1.x)} ${fix(p1.y)}`;
}

function makeEnd(): End {
  return { fromU: 0, toU: 0, t0: 0, dur: 0, v0: 0 };
}

/** Arc length of an end at time t: cubic Hermite from the start point and velocity to rest at the goal. */
function endS(ch: Chain, e: End, t: number) {
  const to = uToS(ch, e.toU);
  if (e.dur <= 0 || t >= e.t0 + e.dur) return to;
  const from = uToS(ch, e.fromU);
  if (t <= e.t0) return from;
  const s = (t - e.t0) / e.dur;
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    from * (2 * s3 - 3 * s2 + 1) +
    to * (-2 * s3 + 3 * s2) +
    e.v0 * e.dur * (s3 - 2 * s2 + s)
  );
}

/**
 * Scribble Loop Nav — adapted from Originkit into an accessible, theme-aware header nav.
 * A hand-drawn loop circles the active or hovered link and travels along one continuous
 * stroke when the target changes.
 */
export function ScribbleLoopNav({
  items,
  activeIndex,
  strokeColor = '#EEC12A',
  size = 14,
  gap = 49,
  strokeWidth = 2.6,
  speed = 48,
  stretch = 35,
  wobble = 50,
  leave = 'return',
  demo = false,
  onNavigate,
  className = '',
  style,
}: ScribbleLoopNavProps) {
  const propsRef = useRef({
    items,
    activeIndex,
    strokeColor,
    size,
    gap,
    strokeWidth,
    speed,
    stretch,
    wobble,
    leave,
    demo,
  });
  propsRef.current = {
    items,
    activeIndex,
    strokeColor,
    size,
    gap,
    strokeWidth,
    speed,
    stretch,
    wobble,
    leave,
    demo,
  };

  const rootRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const focusIdxRef = useRef<number>(-1);
  const chosenRef = useRef<number>(-1);
  const resizeDirtyRef = useRef<boolean>(false);

  labelRefs.current.length = items.length;

  useEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    const row = rowRef.current;
    if (!root || !path || !row) return;

    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const ptr = { x: 0, y: 0, inside: false, down: false };

    const updatePtr = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.inside = true;
    };
    const onLeave = () => {
      ptr.inside = false;
      ptr.down = false;
      setHoveredIdx(-1);
    };
    const onDown = (e: PointerEvent) => {
      updatePtr(e);
      ptr.down = true;
    };
    const onUp = () => {
      ptr.down = false;
    };
    const onScroll = () => {
      // Scrolling means the user is reading sections, so release any stale link focus lock
      if (focusIdxRef.current >= 0) {
        focusIdxRef.current = -1;
        setHoveredIdx(-1);
      }
    };

    root.addEventListener('pointermove', updatePtr);
    root.addEventListener('pointerenter', updatePtr);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      resizeDirtyRef.current = true;
    });
    ro.observe(root);
    ro.observe(row);

    let chain: Chain | null = null;
    let cachedBoxes: Box[] | null = null;
    let cachedF = -1;
    let cachedWob = -1;
    let clock = 0;
    let last = -1;
    let raf = 0;
    let visible = true;
    const head = makeEnd();
    const tail = makeEnd();
    let initialized = false;
    let target = -1;
    let hidden = true;
    let wasIn = false;
    let prevAct = -999;
    let prevHovered = -1;
    let demoDir = -1;
    let nextDemo = -1;
    let curMove = 850;
    let curDraw = 650;
    let curSkip = 30;
    let curStretch = 0.35;
    let over = 0;
    let press = 0;
    let leanX = 0;
    let leanY = 0;
    let drawnChain: Chain | null = null;
    let drawnLo = -1;
    let drawnHi = -1;
    let drawnPose = '';

    const setEnd = (e: End, u: number) => {
      e.fromU = u;
      e.toU = u;
      e.dur = 0;
      e.v0 = 0;
      e.t0 = clock;
    };

    // Retarget from wherever the end is now, carrying velocity so the stroke never kinks
    const aim = (e: End, u: number, dur: number, delay: number) => {
      if (!chain) return;
      const ch = chain;
      const cur = endS(ch, e, clock);
      const v = (cur - endS(ch, e, clock - 8)) / 8;
      e.fromU = sToU(ch, cur);
      e.toU = u;
      e.dur = Math.max(0, dur);
      e.v0 = e.dur > 0 ? v : 0;
      e.t0 = clock + (Math.abs(v) > 0.001 ? 0 : delay);
      if (e.dur <= 0) e.fromU = u;
    };

    const go = (k: number) => {
      if (!chain) return;
      if (hidden || target < 0) {
        setEnd(tail, 2 * k);
        setEnd(head, 2 * k);
        aim(head, 2 * k + 1, curDraw, 0);
        hidden = false;
        target = k;
        return;
      }
      if (k === target) return;
      const steps = Math.max(1, Math.abs(k - target));
      const D = curMove * (1 + (curSkip / 100) * (steps - 1));
      const lag = D * curStretch;
      const curU = sToU(chain, endS(chain, tail, clock));
      if (2 * k > curU) {
        aim(head, 2 * k + 1, D, 0);
        aim(tail, 2 * k, D, lag);
      } else {
        aim(tail, 2 * k, D, 0);
        aim(head, 2 * k + 1, D, lag);
      }
      target = k;
    };

    const hide = () => {
      if (hidden) return;
      hidden = true;
      aim(tail, head.toU, curDraw, 0);
    };

    const frame = (t: number) => {
      if (!visible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const p = propsRef.current;
      const a = ADVANCED_DEFAULTS;
      const dt = last < 0 ? 0 : Math.min((t - last) / 1000, 1 / 20);
      last = t;
      const spd = clamp(num(p.speed, 32), 0, 100) / 50;
      clock += dt * 1000 * spd;
      const reduce = !!(mq && mq.matches);
      const hk = clamp(num(a.hover, 50), 0, 100) / 50;

      const n = p.items.length;
      if (n === 0) return;

      // Only measure label boxes on resize / font-load / item-count change (eliminates 7 sync layout reads EVERY frame!)
      if (!cachedBoxes || cachedBoxes.length !== n || resizeDirtyRef.current) {
        const rootRect = root.getBoundingClientRect();
        const nextBoxes: Box[] = [];
        for (let i = 0; i < n; i++) {
          const el = labelRefs.current[i];
          if (!el) break;
          const r = el.getBoundingClientRect();
          nextBoxes.push({
            x: r.left - rootRect.left,
            y: r.top - rootRect.top,
            w: r.width,
            h: r.height,
          });
        }
        if (nextBoxes.length !== n) return;
        cachedBoxes = nextBoxes;
      }
      const boxes = cachedBoxes;

      const f = Math.max(4, num(p.size, 14));
      const wob = clamp(num(p.wobble, 50), 0, 100) / 50;
      if (!chain || resizeDirtyRef.current || cachedF !== f || cachedWob !== wob) {
        chain = buildChain(boxes, f, wob, a);
        cachedF = f;
        cachedWob = wob;
        resizeDirtyRef.current = false;
      }
      const ch = chain as Chain;

      curMove = reduce ? 0 : Math.max(0, num(a.moveMs, 850));
      curDraw = reduce ? 0 : Math.max(0, num(a.drawMs, 650));
      curSkip = Math.max(0, num(a.skipExtra, 30));
      curStretch = clamp(num(p.stretch, 35), 0, 100) / 100;
      const demoFirst = Math.max(0, num(a.demoFirstMs, 1400));
      const demoEvery = Math.max(200, num(a.demoEveryMs, 2400));
      const demoHide = Math.max(0, num(a.demoHideMs, 900));

      const rawAct = Math.round(num(p.activeIndex, -1));
      const act = rawAct >= 0 && rawAct < n ? rawAct : -1;

      if (!initialized) {
        initialized = true;
        prevAct = act;
        if (act >= 0 && p.leave !== 'hide') {
          target = act;
          hidden = false;
          setEnd(tail, 2 * act);
          setEnd(head, 2 * act + 1);
          demoDir = act > 0 ? -1 : 1;
        } else {
          target = -1;
          hidden = true;
          setEnd(tail, 0);
          setEnd(head, 0);
          demoDir = 1;
        }
        nextDemo = clock + demoFirst;
      } else if (prevAct !== act) {
        prevAct = act;
        chosenRef.current = -1;
        if (!ptr.inside && focusIdxRef.current < 0) {
          if (act >= 0 && p.leave !== 'hide') {
            go(act);
            demoDir = act > 0 ? -1 : 1;
          } else {
            hide();
          }
          nextDemo = clock + demoEvery;
        }
      }

      // Hit-test pointer against loops with half-gap padding so there are no dead zones
      let hovered = -1;
      if (ptr.inside) {
        const gp = Math.max(0, num(p.gap, 49));
        let best = Infinity;
        ch.loops.forEach((L, i) => {
          if (Math.abs(ptr.y - L.cy) > L.ry * 1.45) return;
          const dx = Math.abs(ptr.x - L.cx);
          if (dx <= L.rx + gp / 2 && dx < best) {
            best = dx;
            hovered = i;
          }
        });
      }

      if (hovered !== prevHovered) {
        prevHovered = hovered;
        setHoveredIdx(hovered);
      }

      const focusIdx = focusIdxRef.current;
      const interactiveTarget = hovered >= 0 ? hovered : focusIdx;
      if (interactiveTarget >= 0 && (hidden || interactiveTarget !== target)) {
        go(interactiveTarget);
      }

      if (ptr.inside || focusIdx >= 0) {
        wasIn = true;
        nextDemo = clock + demoEvery;
      } else if (wasIn) {
        wasIn = false;
        if (p.leave === 'return') {
          const fallback = chosenRef.current >= 0 ? clamp(chosenRef.current, 0, n - 1) : act;
          if (fallback >= 0) go(fallback);
          else hide();
        } else if (p.leave === 'hide') {
          hide();
        }
        nextDemo = clock + demoEvery;
      }

      if (p.demo && !reduce && !ptr.inside && focusIdx < 0 && clock >= nextDemo) {
        if (hidden) {
          const start = act >= 0 ? act : 0;
          demoDir = start > 0 ? -1 : 1;
          go(start);
          nextDemo = clock + demoFirst;
        } else {
          const i = target + demoDir;
          if (n > 1 && i >= 0 && i < n) {
            go(i);
            nextDemo = clock + demoEvery;
          } else {
            hide();
            nextDemo = clock + curDraw + demoHide;
          }
        }
      }

      const kk = 1 - Math.exp(-dt * 8);
      over += ((ptr.inside ? 1 : 0) - over) * kk;
      press += ((ptr.down ? 1 : 0) - press) * (1 - Math.exp(-dt * 14));
      const L = ch.loops[clamp(target, 0, n - 1)];
      const lp = Math.max(0, num(a.leanPx, 6)) * hk * over;
      const tx = ptr.inside
        ? clamp((ptr.x - L.cx) / Math.max(1, L.rx * 2), -1, 1) * lp
        : 0;
      const ty = ptr.inside
        ? clamp((ptr.y - L.cy) / Math.max(1, L.ry * 2), -1, 1) * lp * 0.6
        : 0;
      leanX += (tx - leanX) * kk;
      leanY += (ty - leanY) * kk;
      const sq = press * (clamp(num(a.pressSquash, 6), 0, 100) / 100) * hk;

      const sT = endS(ch, tail, clock);
      const sH = endS(ch, head, clock);
      const lo = Math.min(sT, sH);
      const hi = Math.max(sT, sH);
      if (ch !== drawnChain || lo !== drawnLo || hi !== drawnHi) {
        path.setAttribute('d', hi - lo > 0.5 ? tracePath(ch, lo, hi) : '');
        drawnChain = ch;
        drawnLo = lo;
        drawnHi = hi;
      }
      const pose =
        sq > 0.0005
          ? `translate(${fix(leanX + L.cx)} ${fix(leanY + L.cy)}) scale(${(1 + sq * 0.5).toFixed(4)} ${(1 - sq).toFixed(4)}) translate(${fix(-L.cx)} ${fix(-L.cy)})`
          : `translate(${fix(leanX)} ${fix(leanY)})`;
      if (pose !== drawnPose) {
        path.setAttribute('transform', pose);
        drawnPose = pose;
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = -1;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      root.removeEventListener('pointermove', updatePtr);
      root.removeEventListener('pointerenter', updatePtr);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const glow = clamp(num(ADVANCED_DEFAULTS.glow, 0), 0, 100);

  return (
    <nav
      ref={rootRef}
      aria-label="Primary navigation"
      className={`relative items-center h-full select-none ${className || 'flex'}`}
      style={{
        background: 'transparent',
        isolation: 'isolate',
        ...style,
      }}
    >
      {/* Hand-drawn continuous SVG stroke rendered crisply at native DPR */}
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          overflow: 'visible',
          pointerEvents: 'none',
          filter: glow > 0 ? `drop-shadow(0 0 ${glow * 0.15}px ${strokeColor})` : undefined,
        }}
      >
        <path
          ref={pathRef}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            stroke: strokeColor,
            strokeWidth: Math.max(0.5, num(strokeWidth, 2.6)),
            strokeOpacity: clamp(num(ADVANCED_DEFAULTS.strokeOpacity, 100), 0, 100) / 100,
          }}
        />
      </svg>

      {/* Accessible nav links row */}
      <div
        ref={rowRef}
        className="relative flex items-center whitespace-nowrap"
        style={{ gap }}
      >
        {items.map((item, i) => {
          const isCurrent = activeIndex >= 0 && i === activeIndex;
          const isHighlighted =
            hoveredIdx >= 0 ? i === hoveredIdx : isCurrent;
          return (
            <a
              key={item.href}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              href={item.href}
              aria-current={isCurrent ? 'location' : undefined}
              onClick={(e) => {
                chosenRef.current = i;
                focusIdxRef.current = -1;
                // Prevent mouse clicks from leaving sticky keyboard focus that blocks scroll tracking
                if (e.detail > 0) {
                  e.currentTarget.blur();
                }
                onNavigate?.(item, i);
              }}
              onFocus={(e) => {
                // Only lock loop on keyboard navigation (:focus-visible), never on mouse click
                if (e.currentTarget.matches(':focus-visible')) {
                  focusIdxRef.current = i;
                  setHoveredIdx(i);
                }
              }}
              onBlur={() => {
                focusIdxRef.current = -1;
                setHoveredIdx(-1);
              }}
              className="relative z-10 inline-flex items-center font-sans font-medium tracking-[-0.01em] leading-[1.2] py-1.5 transition-colors duration-200 focus-visible:outline-none cursor-pointer"
              style={{
                fontSize: size,
                color: isHighlighted ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export default ScribbleLoopNav;
