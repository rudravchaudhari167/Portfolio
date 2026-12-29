import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { smoothScrollTo } from './SmoothScroll';

type RGBA = [number, number, number, number];
type Kind =
  | 'tulip'
  | 'pinkTulip'
  | 'poppy'
  | 'cosmos'
  | 'daisy'
  | 'blue'
  | 'lavender'
  | 'aster'
  | 'bud';

interface Leaf {
  f: number;
  side: number;
}
interface Slot {
  t: number;
  kind: Kind;
  len: number;
  lean: number;
  curve: number;
  phase: number;
  period: number;
  leaves: Leaf[];
  bud: number;
  alive: boolean;
  age: number;
  delay: number;
  s: number;
  h: number;
  bend: number;
}
interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  spin: number;
  life: number;
  max: number;
  color: string;
  len: number;
  round: boolean;
}
interface Tuft {
  d: number;
  h: number;
  lean: number;
}

const FIXED_SLOTS: [number, Kind, number][] = [
  [0.014, 'tulip', 104],
  [0.036, 'poppy', 115],
  [0.066, 'daisy', 124],
  [0.101, 'lavender', 83],
  [0.123, 'daisy', 101],
  [0.151, 'blue', 50],
  [0.173, 'blue', 87],
  [0.221, 'poppy', 116],
  [0.252, 'cosmos', 59],
  [0.273, 'pinkTulip', 99],
  [0.297, 'poppy', 71],
];

const KIND_W: [Kind, number][] = [
  ['daisy', 3],
  ['cosmos', 2],
  ['poppy', 2],
  ['aster', 1.3],
  ['blue', 1.5],
  ['lavender', 0.6],
  ['pinkTulip', 1],
  ['bud', 1.4],
];

const TAIL_W: [Kind, number][] = [
  ['bud', 4],
  ['daisy', 1.5],
  ['aster', 1],
  ['blue', 1],
  ['cosmos', 1],
  ['lavender', 0.6],
];

// Tuned Originkit preset + warm #fa7319 accent
const CONFIG = {
  accent: '#fa7319',
  flowerCount: 44,
  seed: 7,
  stemMin: 52,
  stemMax: 112,
  headScale: 108,
  stemWidth: 2.2,
  growMs: 340,
  popMs: 250,
  staggerMs: 10,
  wiltMs: 420,
  petalCount: 6,
  petalMs: 1400,
  petalRise: 66,
  beeSpring: 7.5,
  beeOffset: 2,
  beeBob: 4,
  beeSize: 108,
  swayDeg: 2.4,
  trackThick: 5,
  tuftColor: '#5A6E54',
  tulipColor: '#E3B65C',
  poppyColor: '#F08A78',
  pinkColor: '#F7A2A7',
  daisyColor: '#F0E3DA',
  centreColor: '#E9B44C',
  blueColor: '#8FB6F0',
  lilacColor: '#A99BE0',
  asterColor: '#BBA6EA',
  beeColor: '#F2C14E',
};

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

function clamp01(x: number) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}
function backOut(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function pickKind(r: number, tail: boolean): Kind {
  const w = tail ? TAIL_W : KIND_W;
  let sum = 0;
  for (const [, x] of w) sum += x;
  let q = r * sum;
  for (const [k, x] of w) {
    q -= x;
    if (q <= 0) return k;
  }
  return w[0]![0];
}

function makeSlot(r: () => number, t: number, kind: Kind, len: number): Slot {
  const leafN = kind === 'bud' ? (r() < 0.5 ? 0 : 1) : r() < 0.55 ? 1 : 2;
  const leaves: Leaf[] = [];
  let side = r() < 0.5 ? -1 : 1;
  for (let i = 0; i < leafN; i++) {
    leaves.push({ f: 0.2 + r() * 0.35, side });
    side = -side;
  }
  return {
    t,
    kind,
    len,
    lean: (r() - 0.5) * 0.12,
    curve: (r() - 0.5) * 0.14,
    phase: r() * Math.PI * 2,
    period: 2.5 + r() * 1.5,
    leaves,
    bud: Math.floor(r() * 3),
    alive: false,
    age: 0,
    delay: 0,
    s: 0,
    h: 0,
    bend: 0,
  };
}

function buildSlots(): Slot[] {
  const r = rng(Math.round(CONFIG.seed) * 9973 + 1);
  const out: Slot[] = FIXED_SLOTS.map(([t, k, l]) =>
    makeSlot(r, t, k, Math.min(CONFIG.stemMax, Math.max(CONFIG.stemMin, l * 0.85)))
  );
  const rest = CONFIG.flowerCount - FIXED_SLOTS.length;
  const a = 0.322;
  const b = 0.992;
  let prev: Kind = 'poppy';
  for (let i = 0; i < rest; i++) {
    const t = a + ((b - a) * (i + 0.5 + (r() - 0.5) * 0.5)) / rest;
    const tail = t > 0.86;
    let kind = pickKind(r(), tail);
    if (kind === prev) kind = pickKind(r(), tail);
    prev = kind;
    const taper = tail ? 1 - ((t - 0.86) / 0.14) * 0.45 : 1;
    let len = (CONFIG.stemMin + (CONFIG.stemMax - CONFIG.stemMin) * r()) * taper;
    if (kind === 'bud') len *= 0.9;
    const sl = makeSlot(r, t, kind, len);
    if (i === rest - 1) {
      sl.kind = 'bud';
      sl.lean = 0.16;
      sl.leaves = [];
    }
    out.push(sl);
  }
  return out;
}

function buildTufts(): Tuft[] {
  const r = rng(4242);
  const out: Tuft[] = [];
  for (let d = 2; d < 946; d += 6 + r() * 4) {
    out.push({ d, h: 6 + r() * 8, lean: (r() - 0.5) * 0.52 });
  }
  return out;
}

function kindColor(k: Kind, bud: number): string {
  switch (k) {
    case 'tulip':
      return CONFIG.tulipColor;
    case 'poppy':
      return CONFIG.poppyColor;
    case 'pinkTulip':
    case 'cosmos':
      return CONFIG.pinkColor;
    case 'daisy':
      return CONFIG.daisyColor;
    case 'blue':
      return CONFIG.blueColor;
    case 'lavender':
      return CONFIG.lilacColor;
    case 'aster':
      return CONFIG.asterColor;
    default:
      return bud === 0 ? CONFIG.daisyColor : bud === 1 ? CONFIG.pinkColor : CONFIG.asterColor;
  }
}

function ringOfCircles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  n: number,
  rr: number,
  pr: number,
  rot: number
) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    ctx.moveTo(x + pr, y);
    ctx.arc(x, y, pr, 0, Math.PI * 2);
  }
  ctx.fill();
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function petalRing(
  ctx: CanvasRenderingContext2D,
  cy: number,
  n: number,
  rr: number,
  rx: number,
  ry: number
) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    ctx.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx);
    ctx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
  }
  ctx.fill();
}

function drawHead(ctx: CanvasRenderingContext2D, sl: Slot, isLight: boolean) {
  ctx.fillStyle = kindColor(sl.kind, sl.bud);
  switch (sl.kind) {
    case 'tulip':
    case 'pinkTulip': {
      const k = sl.kind === 'pinkTulip' ? 0.9 : 1;
      ctx.beginPath();
      ctx.moveTo(-10 * k, -16 * k);
      ctx.lineTo(-5 * k, -11 * k);
      ctx.lineTo(0, -18 * k);
      ctx.lineTo(5 * k, -11 * k);
      ctx.lineTo(10 * k, -16 * k);
      ctx.quadraticCurveTo(11 * k, 0, 0, 1 * k);
      ctx.quadraticCurveTo(-11 * k, 0, -10 * k, -16 * k);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'poppy': {
      ringOfCircles(ctx, 0, -12, 8, 9, 6, sl.phase);
      disc(ctx, 0, -12, 10);
      ctx.fillStyle = '#7A3A34';
      disc(ctx, 0, -12, 3.5);
      break;
    }
    case 'cosmos': {
      ringOfCircles(ctx, 0, -11, 6, 7.5, 6.5, sl.phase);
      disc(ctx, 0, -11, 10);
      ctx.fillStyle = '#E0707A';
      disc(ctx, 0, -11, 4.5);
      break;
    }
    case 'daisy': {
      petalRing(ctx, -10, 11, 6.5, 5, 2.4);
      if (isLight) {
        ctx.strokeStyle = 'rgba(29,29,31,0.12)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      ctx.fillStyle = CONFIG.centreColor;
      disc(ctx, 0, -10, 4);
      break;
    }
    case 'aster': {
      petalRing(ctx, -10, 12, 7, 5.5, 1.9);
      ctx.fillStyle = '#EFE6F2';
      disc(ctx, 0, -10, 3.5);
      break;
    }
    case 'blue': {
      ringOfCircles(ctx, 0, -9, 5, 5, 4.3, -Math.PI / 2);
      ctx.fillStyle = CONFIG.centreColor;
      disc(ctx, 0, -9, 2);
      break;
    }
    case 'lavender': {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const s = 0.7 + (0.3 * i) / 5;
        const x = i % 2 ? 1.5 : -1.5;
        const y = -6 + i * 6.5;
        ctx.moveTo(x + 4.2 * s, y);
        ctx.ellipse(x, y, 4.2 * s, 4 * s, 0, 0, Math.PI * 2);
      }
      ctx.fill();
      break;
    }
    default:
      disc(ctx, 0, -2, 2.8);
  }
}

function drawBee(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  k: number,
  tilt: number,
  flap: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(k, k);
  ctx.fillStyle = CONFIG.beeColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#3A3530';
  ctx.fillRect(-8, -14, 3.5, 28);
  ctx.fillRect(0, -14, 3.5, 28);
  ctx.restore();
  ctx.fillStyle = '#3A3530';
  disc(ctx, 11, -3, 1.8);
  ctx.strokeStyle = '#3A3530';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -9);
  ctx.quadraticCurveTo(15, -13, 18, -14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214, 218, 222, 0.78)';
  ctx.beginPath();
  ctx.ellipse(-2, -15, 5.5, 8 * flap, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function GardenScrollSidebar({ hidden = false }: { hidden?: boolean }) {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const slots = buildSlots();
    const tufts = buildTufts();
    let petals: Petal[] = [];
    let beeX = 0;
    let beeV = 0;
    let shown = 0;
    let prevV = 0;
    let first = true;
    let clock = 0;
    let last = -1;
    let raf = 0;
    let lastPct = '';

    // Logical canvas dimensions (horizontal layout, rotated 90° onto the left sidebar edge!)
    // Track runs left->right (becomes top->bottom), stems grow upward (-y) (becomes rightward into page!)
    const W = 500;
    const H = 104;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const spawnPetals = (sl: Slot, x: number, y: number, u: number) => {
      const n = 3 + Math.floor(Math.random() * Math.max(1, CONFIG.petalCount - 2));
      const color = kindColor(sl.kind, sl.bud);
      const round = sl.kind === 'blue' || sl.kind === 'bud' || sl.kind === 'lavender';
      const rise = CONFIG.petalRise * u;
      const life = Math.max(0.1, CONFIG.petalMs / 1000);
      for (let i = 0; i < n; i++) {
        if (petals.length > 260) break;
        const l = life * (0.8 + Math.random() * 0.4);
        petals.push({
          x: x + (Math.random() - 0.5) * 16 * u,
          y: y - 10 * u + (Math.random() - 0.5) * 12 * u,
          vx: (Math.random() * 1.6 - 0.5) * rise * 0.7,
          vy: -(0.4 + Math.random() * 0.8) * rise,
          a: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 6,
          life: l,
          max: l,
          color,
          len: round ? 2.4 * u : (3 + Math.random() * 3) * u,
          round,
        });
      }
    };

    // Cache scroll range outside rAF to prevent sync layout read every single frame
    let cachedMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const updateMax = () => {
      cachedMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const ro = new ResizeObserver(updateMax);
    ro.observe(document.documentElement);
    window.addEventListener('resize', updateMax, { passive: true });

    const getScrollProgress = () => clamp01(window.scrollY / cachedMax);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const rawDt = last < 0 ? 0.016 : (now - last) / 1000;
      const target = getScrollProgress();
      const scrollActive =
        Math.abs(target - shown) > 0.0008 ||
        Math.abs(beeV) > 0.2 ||
        petals.length > 0 ||
        first;

      // Throttle idle flower sway to ~24fps so scrolling & animations elsewhere get full 60/120fps headroom
      if (!scrollActive && !reduced && rawDt < 0.042) {
        return;
      }
      const dt = Math.min(rawDt, 1 / 20);
      last = now;
      clock += dt;

      shown += (target - shown) * (reduced ? 1 : 1 - Math.exp(-5.8 * dt));
      const v = shown;

      if (pctRef.current) {
        const nextPct = `${Math.round(v * 100)}%`;
        if (nextPct !== lastPct) {
          lastPct = nextPct;
          pctRef.current.textContent = nextPct;
        }
      }

      const isLight = themeRef.current !== 'dark';
      const padX = 18;
      const L = W - padX * 2;
      const u = L / 946;
      const x0 = padX;
      const trackY = H - 10;
      const headX = x0 + v * L;
      const growS = CONFIG.growMs / 1000;
      const popS = CONFIG.popMs / 1000;
      const wiltS = CONFIG.wiltMs / 1000;
      const staggerS = CONFIG.staggerMs / 1000;
      const swayRad = reduced ? 0 : (CONFIG.swayDeg * Math.PI) / 180;
      const green = CONFIG.accent;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Track background
      const thick = Math.max(1.5, CONFIG.trackThick * u * 1.35);
      ctx.lineCap = 'round';
      ctx.lineWidth = thick;
      const trackRgba: RGBA = isLight ? [56 / 255, 57 / 255, 54 / 255, 0.22] : [220 / 255, 220 / 255, 232 / 255, 0.2];
      ctx.strokeStyle = `rgba(${Math.round(trackRgba[0] * 255)},${Math.round(trackRgba[1] * 255)},${Math.round(trackRgba[2] * 255)},${trackRgba[3]})`;
      ctx.beginPath();
      ctx.moveTo(x0, trackY);
      ctx.lineTo(x0 + L, trackY);
      ctx.stroke();

      // Active progress track + tufts
      if (v > 0.001) {
        ctx.strokeStyle = green;
        ctx.beginPath();
        ctx.moveTo(x0, trackY);
        ctx.lineTo(headX, trackY);
        ctx.stroke();

        ctx.strokeStyle = CONFIG.tuftColor;
        ctx.lineWidth = 1.3 * u;
        ctx.beginPath();
        for (const tf of tufts) {
          const x = x0 + tf.d * u;
          if (x > headX) break;
          const y = trackY - thick / 2;
          ctx.moveTo(x, y + 0.5 * u);
          ctx.lineTo(x + Math.sin(tf.lean) * tf.h * u * 1.2, y - Math.cos(tf.lean) * tf.h * u * 1.2);
        }
        ctx.stroke();
      }

      // Flowers
      const n = slots.length;
      const headK = (CONFIG.headScale / 100) * u * 1.15;
      const stemW = CONFIG.stemWidth * u * 1.2;
      const instant = first || reduced;

      for (const sl of slots) {
        let justDied = false;
        if (!sl.alive && sl.t <= v) {
          sl.alive = true;
          if (instant) {
            sl.age = 99;
            sl.delay = 0;
          } else {
            sl.age = (1 - Math.cbrt(1 - Math.min(1, sl.s))) * growS;
            sl.delay = sl.s > 0 ? 0 : Math.max(0, sl.t - prevV) * n * staggerS;
          }
        } else if (sl.alive && sl.t > v + 0.002) {
          sl.alive = false;
          justDied = true;
        }
        if (sl.alive) {
          if (sl.delay > 0) sl.delay -= dt;
          else sl.age += dt;
          sl.s = easeOut(clamp01(sl.age / growS));
          sl.h = sl.age > 0.7 * growS ? backOut(clamp01((sl.age - 0.7 * growS) / popS)) : 0;
        }

        const th =
          sl.lean + Math.sin((clock * Math.PI * 2) / sl.period + sl.phase) * swayRad;
        const len = sl.len * u * sl.s * 1.12;
        const bx = x0 + sl.t * L;
        const tx = bx + Math.sin(th) * len;
        const ty = trackY - Math.cos(th) * len;
        const head = sl.h;

        if (justDied && !reduced && sl.h > 0.3) spawnPetals(sl, tx, ty, u);
        if (!sl.alive) {
          sl.s = reduced ? 0 : Math.max(0, sl.s - dt / wiltS);
          sl.h = 0;
        }
        if (len < 0.5) continue;

        const cpx = (bx + tx) / 2 + Math.cos(th) * sl.curve * len;
        const cpy = (trackY + ty) / 2 + Math.sin(th) * sl.curve * len;
        ctx.strokeStyle = green;
        ctx.fillStyle = green;
        ctx.lineWidth = sl.kind === 'bud' ? stemW * 0.65 : stemW;
        ctx.beginPath();
        ctx.moveTo(bx, trackY);
        ctx.quadraticCurveTo(cpx, cpy, tx, ty);
        ctx.stroke();

        const g = clamp01((sl.s - 0.4) / 0.35);
        if (g > 0) {
          for (const lf of sl.leaves) {
            const f = lf.f;
            const q = 1 - f;
            const px = q * q * bx + 2 * q * f * cpx + f * f * tx;
            const py = q * q * trackY + 2 * q * f * cpy + f * f * ty;
            const la = th + lf.side * 0.75;
            const lx = Math.sin(la);
            const ly = -Math.cos(la);
            ctx.beginPath();
            ctx.ellipse(
              px + lx * 5.5 * u * g,
              py + ly * 5.5 * u * g,
              5.5 * u * g,
              2.5 * u * g,
              la - Math.PI / 2,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
        if (head > 0.01 && !justDied) {
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(th * 0.7);
          const k = headK * head;
          ctx.scale(k, k);
          drawHead(ctx, sl, isLight);
          ctx.restore();
        }
      }

      // Drifting petals when scrolling back up
      const keep: Petal[] = [];
      for (const pt of petals) {
        pt.life -= dt;
        if (pt.life <= 0) continue;
        pt.vy += 18 * u * dt;
        const drag = Math.exp(-1.0 * dt);
        pt.vx *= drag;
        pt.vy *= drag;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.a += pt.spin * dt;
        ctx.globalAlpha = clamp01(pt.life / (0.35 * pt.max));
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.len * 1.2, pt.round ? pt.len * 1.2 : pt.len * 0.55, pt.a, 0, Math.PI * 2);
        ctx.fill();
        keep.push(pt);
      }
      ctx.globalAlpha = 1;
      petals = keep;

      // Bumblebee spring tracking scroll head
      const beeTarget = Math.min(x0 + L, Math.max(x0, headX + CONFIG.beeOffset * u));
      if (instant) {
        beeX = beeTarget;
        beeV = 0;
      } else {
        const w = CONFIG.beeSpring;
        beeV += (w * w * (beeTarget - beeX) - 2 * w * beeV) * dt;
        beeX += beeV * dt;
      }
      const bob = reduced ? 0 : Math.sin(clock * Math.PI * 2 * 3) * CONFIG.beeBob * u;
      const tilt = reduced ? 0 : Math.max(-0.3, Math.min(0.3, (beeV / Math.max(1, 1500 * u)) * 0.25));
      const flap = reduced ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(clock * 55));
      drawBee(ctx, beeX, trackY - 22 * u + bob, u * (CONFIG.beeSize / 100) * 1.25, tilt, flap);

      prevV = v;
      first = false;
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', updateMax);
    };
  }, []);

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = clamp01((e.clientY - r.top - 18) / Math.max(1, r.height - 36));
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    smoothScrollTo(frac * max);
  };

  return (
    <aside
      aria-label="Scroll progress garden"
      style={{ contain: 'layout style', transform: 'translate3d(0, -50%, 0)' }}
      className={`pointer-events-none fixed right-0.5 top-[56%] z-30 flex w-[54px] flex-col items-end transition-opacity duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] sm:right-1.5 sm:w-[70px] xl:right-2 xl:w-[92px] ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top tiny label aligned cleanly over the right-edge stem line */}
      <span className="mb-1 rounded-full bg-[var(--bg)]/90 px-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] sm:text-[8.5px] xl:mb-2 xl:bg-transparent xl:px-0 xl:pr-0.5 xl:text-[9.5px] xl:tracking-[0.16em] xl:opacity-80">
        Grow
      </span>

      {/* Vertical Garden Track — interactive click-to-jump on desktop, non-blocking on touch */}
      <div
        onClick={handleTrackClick}
        title="Scroll progress — click to jump"
        className="pointer-events-none relative h-[250px] w-[54px] sm:h-[336px] sm:w-[70px] xl:pointer-events-auto xl:h-[480px] xl:w-[92px] xl:cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          width={500}
          height={104}
          className="block h-[52px] w-[250px] sm:h-[70px] sm:w-[336px] xl:h-[100px] xl:w-[480px]"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%) scaleX(-1) rotate(90deg)',
            transformOrigin: 'center center',
          }}
        />
      </div>

      {/* Bottom live percentage readout */}
      <span
        ref={pctRef}
        className="mt-1 rounded-full bg-[var(--bg)]/90 px-1 font-mono text-[8.5px] font-medium text-[var(--ink-secondary)] tabular-nums sm:text-[9.5px] xl:mt-2 xl:bg-transparent xl:px-0 xl:pr-0.5 xl:text-[10.5px]"
      >
        0%
      </span>
    </aside>
  );
}
