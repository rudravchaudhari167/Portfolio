import { useEffect, useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type LookId = 'navy' | 'blush' | 'kraft' | 'emerald' | 'ivory' | 'custom';
type Pattern = 'auto' | 'sprigs' | 'dots' | 'stripes' | 'plain';
type Ornament = 'sprig' | 'heart' | 'rings' | 'star' | 'none';

interface Palette {
  envelope: string;
  envelopeShade: string;
  linerBg: string;
  linerInk: string;
  paper: string;
  ink: string;
  accent: string;
  script: string;
  muted: string;
  outsideInk: string;
  seal: string;
}

export interface WaxEnvelopeLetter {
  heading: string;
  subheading: string;
  names: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  note: string;
  reply: string;
  outside: string;
  seal: string;
}

export interface WaxEnvelopeProps {
  /** Real resume preview image URL printed onto the unfolding letter inside the envelope. */
  resumeImageUrl?: string;
  letter?: Partial<WaxEnvelopeLetter>;
  background?: string;
  look?: LookId;
  pattern?: Pattern;
  ornament?: Ornament;
  border?: boolean;
  showSeal?: boolean;
  sealSize?: number;
  scale?: number;
  speed?: number;
  openOn?: 'tap' | 'auto';
  shadowOpacity?: number;
  onInspectResume?: () => void;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

const LOOKS: Record<Exclude<LookId, 'custom'>, Palette & { pattern: Exclude<Pattern, 'auto'> }> = {
  navy: {
    envelope: '#24324f',
    envelopeShade: '#18223a',
    linerBg: '#17223a',
    linerInk: '#cda85e',
    paper: '#f8f2e6',
    ink: '#1e2a44',
    accent: '#cda85e',
    script: '#1e2a44',
    muted: '#8c8c8c',
    outsideInk: '#1e2a44',
    seal: '#8b1d24',
    pattern: 'sprigs',
  },
  blush: {
    envelope: '#e7b7b1',
    envelopeShade: '#c9938d',
    linerBg: '#f7ebe6',
    linerInk: '#c47f78',
    paper: '#fffaf6',
    ink: '#5b3a3a',
    accent: '#c29a58',
    script: '#8e4b57',
    muted: '#a8928f',
    outsideInk: '#8e4b57',
    seal: '#b8924f',
    pattern: 'sprigs',
  },
  kraft: {
    envelope: '#b88a5c',
    envelopeShade: '#93683f',
    linerBg: '#efe3cf',
    linerInk: '#8a5a35',
    paper: '#f4ebdd',
    ink: '#3b2a1e',
    accent: '#8a5a35',
    script: '#3b2a1e',
    muted: '#9a8a78',
    outsideInk: '#3b2a1e',
    seal: '#6b2a1e',
    pattern: 'dots',
  },
  emerald: {
    envelope: '#1f5a47',
    envelopeShade: '#143c30',
    linerBg: '#f3ead7',
    linerInk: '#1f5a47',
    paper: '#fbf7ee',
    ink: '#1b3a30',
    accent: '#b8913e',
    script: '#1b3a30',
    muted: '#8b9690',
    outsideInk: '#1f5a47',
    seal: '#c9a44c',
    pattern: 'stripes',
  },
  ivory: {
    envelope: '#f2ede3',
    envelopeShade: '#d6cdbd',
    linerBg: '#22304c',
    linerInk: '#d6b26a',
    paper: '#ffffff',
    ink: '#222222',
    accent: '#b89a5b',
    script: '#222222',
    muted: '#9a9a9a',
    outsideInk: '#222222',
    seal: '#1e2a44',
    pattern: 'sprigs',
  },
};

const DEFAULT_LETTER: WaxEnvelopeLetter = {
  heading: 'Curriculum Vitae',
  subheading: 'B.TECH CSE · DYPIU PUNE',
  names: 'Rudra Chaudhari',
  date: 'Java 21 · Spring Boot 4 · DSA',
  time: 'Pune, India',
  venue: 'SOFTWARE DEVELOPER',
  address: 'rudravchaudhari167@gmail.com',
  note: 'Open to engineering internships',
  reply: 'github.com/rudravchaudhari167',
  outside: 'Resume',
  seal: 'RC',
};

const REF_W = 1200;
const REF_H = 800;
const TOTAL = 3.7;
const CLOSE_RATE = 1.7;
const FLAP_LEN = 0.648;
const FLAP_HINGE_R = 0.0115;
const FLAP_ROWS = 40;
const FLAP_COLS = 20;
const FLAP_STEP = FLAP_LEN / (FLAP_ROWS * 6);
const SEAL_ROW = 31.049382716049383;
const LETTER_ROWS = 64;
const LETTER_COLS = 16;
const MAX_PIXELS = 4.2e6;

const PI = Math.PI;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
const easeIO = (t: number) => {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexRgb(h: string): [number, number, number] {
  const s = String(h || '').trim();
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (m) {
    let x = m[1];
    if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2];
    const n = parseInt(x, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return [0, 0, 0];
}
const toHex = (c: [number, number, number]) =>
  '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixHex = (a: string, b: string, t: number) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return toHex([lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)]);
};
const rgba = (h: string, a: number) => {
  const [r, g, b] = hexRgb(h);
  return `rgba(${r},${g},${b},${a})`;
};

let grainTile: HTMLCanvasElement | null = null;
function getGrainTile() {
  if (grainTile) return grainTile;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const d = x.createImageData(256, 256);
  const r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 80;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  grainTile = c;
  return c;
}

function grain(x: CanvasRenderingContext2D, w: number, h: number, a = 0.08) {
  x.save();
  x.globalAlpha = a;
  x.globalCompositeOperation = 'overlay';
  x.fillStyle = x.createPattern(getGrainTile(), 'repeat')!;
  x.fillRect(0, 0, w, h);
  x.restore();
}

function sprig(x: CanvasRenderingContext2D, cx: number, cy: number, len: number, rot: number, col: string) {
  x.save();
  x.translate(cx, cy);
  x.rotate(rot);
  x.strokeStyle = col;
  x.fillStyle = col;
  x.lineWidth = Math.max(1.5, 0.03 * len);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(-len / 2, 0);
  x.quadraticCurveTo(0, -(0.1 * len), len / 2, 0);
  x.stroke();
  for (let k = 0; k < 4; k++) {
    const a = -0.36 + 0.22 * k;
    const px = a * len;
    const py = -(0.05 * len) * (1 - 4 * a * a);
    for (const s of [-1, 1]) {
      x.save();
      x.translate(px, py);
      x.rotate(0.75 * s - 0.3);
      x.beginPath();
      x.ellipse(0.085 * len, 0, 0.09 * len, 0.032 * len, 0, 0, 2 * PI);
      x.fill();
      x.restore();
    }
  }
  x.beginPath();
  x.ellipse(len / 2 + 0.05 * len, 0, 0.07 * len, 0.028 * len, 0, 0, 2 * PI);
  x.fill();
  x.restore();
}

function ornament(x: CanvasRenderingContext2D, kind: Ornament, cx: number, cy: number, s: number, col: string) {
  if (kind === 'none') return;
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.translate(-560, -210);
  if (kind === 'sprig') sprig(x, 560, 210, 250, 0, col);
  else if (kind === 'heart') {
    x.translate(560, 222.5);
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(0, 28);
    x.bezierCurveTo(-76, -20, -36, -76, 0, -36);
    x.bezierCurveTo(36, -76, 76, -20, 0, 28);
    x.fill();
  } else if (kind === 'rings') {
    x.strokeStyle = col;
    x.lineWidth = 6;
    x.beginPath();
    x.arc(539.375, 210, 37.5, 0, 2 * PI);
    x.stroke();
    x.beginPath();
    x.arc(580.625, 210, 37.5, 0, 2 * PI);
    x.stroke();
  } else if (kind === 'star') {
    x.translate(560, 210);
    x.fillStyle = col;
    x.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4 - PI / 2;
      const r = k % 2 ? 0.28 * 50 : 50;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  }
  x.restore();
}

function liner(x: CanvasRenderingContext2D, w: number, h: number, pal: Palette, pattern: Exclude<Pattern, 'auto'>, seed: number) {
  x.fillStyle = pal.linerBg;
  x.fillRect(0, 0, w, h);
  const ink = rgba(pal.linerInk, 0.9);
  const r = rng(seed);
  if (pattern === 'sprigs') {
    const cell = Math.max(w, h) / 8;
    for (let j = -1; j < h / cell + 1; j++)
      for (let i = -1; i < w / cell + 1; i++)
        sprig(x, (i + (j % 2 ? 0.5 : 0)) * cell + (r() - 0.5) * cell * 0.3, j * cell + (r() - 0.5) * cell * 0.3, 0.46 * cell, r() * PI * 2, ink);
  } else if (pattern === 'dots') {
    const cell = Math.max(w, h) / 22;
    x.fillStyle = ink;
    for (let j = 0; j < h / cell + 1; j++)
      for (let i = 0; i < w / cell + 1; i++) {
        x.beginPath();
        x.arc((i + (j % 2 ? 0.5 : 0)) * cell, j * cell, 0.14 * cell, 0, 2 * PI);
        x.fill();
      }
  } else if (pattern === 'stripes') {
    const cell = Math.max(w, h) / 16;
    x.fillStyle = rgba(pal.linerInk, 0.75);
    x.save();
    x.translate(w / 2, h / 2);
    x.rotate(-PI / 4);
    for (let k = -30; k < 30; k++) x.fillRect(k * cell, -(2 * w), 0.42 * cell, 4 * w);
    x.restore();
  }
  grain(x, w, h, 0.07);
}

interface CanvasTex {
  c: HTMLCanvasElement;
  x: CanvasRenderingContext2D;
  t: THREE.CanvasTexture;
}
function canvasTex(w: number, h: number, srgb = true): CanvasTex {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return { c, x: c.getContext('2d')!, t };
}

function gridGeo(cols: number, rows: number) {
  const g = new THREE.BufferGeometry();
  const n = (cols + 1) * (rows + 1);
  const pos = new Float32Array(3 * n);
  const uv = new Float32Array(2 * n);
  const idx: number[] = [];
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= cols; c++) {
      const k = r * (cols + 1) + c;
      uv[2 * k] = c / cols;
      uv[2 * k + 1] = 1 - r / rows;
    }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = a + cols + 1;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

let softwareGL: boolean | null = null;
function isSoftwareGL(): boolean {
  if (softwareGL !== null) return softwareGL;
  softwareGL = false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const name = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      softwareGL = /swiftshader|llvmpipe|software|basic render/i.test(name);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    softwareGL = false;
  }
  return softwareGL;
}

interface EngineParams {
  pal: Palette;
  pattern: Exclude<Pattern, 'auto'>;
  ornament: Ornament;
  border: boolean;
  seal: boolean;
  sealSize: number;
  letter: WaxEnvelopeLetter;
  resumeImageUrl?: string;
  scale: number;
  speed: number;
  openOn: 'tap' | 'auto';
  shadowOpacity: number;
  onInspectResume?: () => void;
  onOpenChange?: (isOpen: boolean) => void;
}

interface Engine {
  set(p: EngineParams): void;
  dispose(): void;
}

function createEngine(root: HTMLDivElement, canvas: HTMLCanvasElement, initial: EngineParams): Engine {
  let P = initial;
  let disposed = false;
  const reduceMq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduce = !!reduceMq?.matches;

  const light = isSoftwareGL();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !light,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
  } catch {
    return { set() {}, dispose() {} };
  }
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const buildEnv = () => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    return rt;
  };
  let envRT = buildEnv();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(30, REF_W / REF_H, 0.05, 60);
  const hemi = new THREE.HemisphereLight('#ffffff', '#d9cbb8', 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff6ec', 2.25);
  key.castShadow = true;
  key.shadow.mapSize.set(light ? 1024 : 2048, light ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.1, far: 20 });
  key.shadow.bias = -4e-4;
  key.shadow.normalBias = 0.012;
  key.target.position.set(0, 0.9, 0);
  scene.add(key, key.target);

  const groundMat = new THREE.ShadowMaterial({ opacity: P.shadowOpacity, color: '#000000' });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat);
  ground.rotation.x = -PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const envOuter = new THREE.Group();
  const envLean = new THREE.Group();
  scene.add(envOuter);
  envOuter.add(envLean);

  const fibre = canvasTex(256, 256, false);
  {
    const x = fibre.x;
    x.fillStyle = '#808080';
    x.fillRect(0, 0, 256, 256);
    const r = rng(11);
    for (let k = 0; k < 900; k++) {
      const px = r() * 256;
      const py = r() * 256;
      const a = r() * PI;
      const l = 4 + r() * 14;
      x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      x.lineWidth = 0.6 + r() * 0.8;
      for (const ox of [-256, 0, 256])
        for (const oy of [-256, 0, 256]) {
          x.beginPath();
          x.moveTo(px + ox - Math.cos(a) * l, py + oy - Math.sin(a) * l);
          x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l);
          x.stroke();
        }
    }
    grain(x, 256, 256, 0.5);
    fibre.t.wrapS = fibre.t.wrapT = THREE.RepeatWrapping;
    fibre.t.repeat.set(4, 3);
    fibre.t.needsUpdate = true;
  }
  const fibreFor = (rx: number, ry: number) => {
    const t = fibre.t.clone();
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };
  const fibreEnv = fibreFor(5, 3.4);
  const fibreFlap = fibreFor(5, 2);
  const fibreLetter = fibreFor(4, 6);

  const paperMat = (map: THREE.Texture, bump: THREE.Texture, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ map, roughness: 0.78, shadowSide: THREE.DoubleSide, bumpMap: bump, bumpScale: 0.48, ...extra });

  const V = 691;
  const frontT = canvasTex(1024, V);
  const linerT = canvasTex(1024, V);
  const plainT = canvasTex(256, 256);
  const FH = 415;
  const flapOutT = canvasTex(1024, FH);
  const flapInT = canvasTex(1024, FH);
  const sealBumpT = canvasTex(256, 256, false);
  const LW = 1600;
  const LH = 2265;
  const letterInT = canvasTex(LW, LH);
  const letterOutT = canvasTex(LW, LH);
  const allTex = [frontT, linerT, plainT, flapOutT, flapInT, sealBumpT, letterInT, letterOutT];
  for (const t of allTex) t.t.anisotropy = aniso;

  const backMat = paperMat(linerT.t, fibreEnv);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), backMat);
  back.position.set(0, 0.54, -0.016);
  back.castShadow = back.receiveShadow = true;
  const backOutMat = paperMat(plainT.t, fibreEnv, { side: THREE.BackSide });
  const backOut = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), backOutMat);
  backOut.position.copy(back.position);

  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-0.8, 0);
  pocketShape.lineTo(0.8, 0);
  pocketShape.lineTo(0.8, 1.08);
  pocketShape.lineTo(0, 0.54);
  pocketShape.lineTo(-0.8, 1.08);
  pocketShape.closePath();
  const pocketGeo = new THREE.ShapeGeometry(pocketShape);
  {
    const p = pocketGeo.attributes.position;
    const uv = pocketGeo.attributes.uv;
    for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + 0.8) / 1.6, p.getY(k) / 1.08);
  }
  const pocketMat = paperMat(frontT.t, fibreEnv);
  const pocket = new THREE.Mesh(pocketGeo, pocketMat);
  pocket.position.z = 0.002;
  pocket.castShadow = pocket.receiveShadow = true;
  const pocketInMat = paperMat(plainT.t, fibreEnv, { side: THREE.BackSide });
  const pocketIn = new THREE.Mesh(pocketGeo, pocketInMat);
  pocketIn.position.z = 0.002;

  const edgeMat = paperMat(plainT.t, fibreEnv, { side: THREE.DoubleSide });
  const edges: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 1.08), edgeMat);
    m.rotation.y = PI / 2;
    m.position.set((1.6 * s) / 2, 0.54, -0.007);
    edges.push(m);
  }
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.018), edgeMat);
    m.rotation.x = PI / 2;
    m.position.set(0, 5e-4, -0.007);
    edges.push(m);
  }
  envLean.add(back, backOut, pocket, pocketIn, ...edges);

  const hingeRows = Math.ceil(((FLAP_HINGE_R * PI) / FLAP_LEN) * FH) + 3;
  const TIP_Y = 367;
  const TIP_HW = 70;
  const TIP_DEPTH = 44;
  const tipAt = (t: number): [number, number] => [512 + TIP_HW - 2 * TIP_HW * t, TIP_Y + 2 * TIP_DEPTH * t * (1 - t)];
  const flapOutline: [number, number][] = [
    [0, 0],
    [1024, 0],
    [1024, hingeRows],
  ];
  for (let i = 0; i <= 16; i++) flapOutline.push(tipAt(i / 16));
  flapOutline.push([0, hingeRows]);

  const flapInset = (o: number): [number, number][] => {
    const n = flapOutline.length;
    const lines: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = flapOutline[i];
      const b = flapOutline[(i + 1) % n];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      lines.push([nx, ny, a[0] * nx + a[1] * ny + (i === 0 ? 0 : o)]);
    }
    return flapOutline.map((p, i) => {
      const A = lines[(i + n - 1) % n];
      const B = lines[i];
      const det = A[0] * B[1] - A[1] * B[0];
      if (Math.abs(det) < 1e-4) return [p[0] + B[0] * o, p[1] + B[1] * o] as [number, number];
      return [(A[2] * B[1] - A[1] * B[2]) / det, (A[0] * B[2] - A[2] * B[0]) / det] as [number, number];
    });
  };
  const tracePoly = (x: CanvasRenderingContext2D, pts: [number, number][]) => {
    x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    x.closePath();
  };

  const flapRows: [number, number][] = [];
  for (let i = 0; i <= 4; i++) flapRows.push([(hingeRows * i) / 4, 512]);
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    flapRows.push([lerp(hingeRows, TIP_Y, t), lerp(512, TIP_HW, t)]);
  }
  for (let i = 1; i <= 12; i++) {
    const [cx, cy] = tipAt((i / 12) * 0.5);
    flapRows.push([cy, Math.max(0.5, cx - 512)]);
  }
  const flapGeo = gridGeo(FLAP_COLS, flapRows.length - 1);
  {
    const uv = flapGeo.attributes.uv.array as Float32Array;
    flapRows.forEach(([cy, hw], r) => {
      for (let k = 0; k <= FLAP_COLS; k++) {
        const j = (r * (FLAP_COLS + 1) + k) * 2;
        uv[j] = (512 - hw + (2 * hw * k) / FLAP_COLS) / 1024;
        uv[j + 1] = 1 - cy / FH;
      }
    });
  }
  const flapMat = new THREE.MeshStandardMaterial({ map: flapOutT.t, roughness: 0.78, shadowSide: THREE.DoubleSide, bumpMap: fibreFlap, bumpScale: 0.48 });
  const flapInMat = new THREE.MeshStandardMaterial({ map: flapInT.t, roughness: 0.8, side: THREE.BackSide, bumpMap: fibreFlap, bumpScale: 0.48 });
  const flap = new THREE.Mesh(flapGeo, flapMat);
  const flapIn = new THREE.Mesh(flapGeo, flapInMat);
  flap.castShadow = true;
  flap.receiveShadow = flapIn.receiveShadow = true;
  flap.frustumCulled = flapIn.frustumCulled = false;
  envLean.add(flap, flapIn);

  const sealGroup = new THREE.Group();
  envLean.add(sealGroup);
  const sealProfile = [
    [0, 0],
    [0.118, 0],
    [0.127, 0.005],
    [0.126, 0.014],
    [0.119, 0.021],
    [0.106, 0.024],
    [0, 0.024],
  ].map(([a, b]) => new THREE.Vector2(a, b));
  const sealRimMat = new THREE.MeshPhysicalMaterial({ color: P.pal.seal, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.32 });
  const sealRim = new THREE.Mesh(new THREE.LatheGeometry(sealProfile, 72), sealRimMat);
  sealRim.castShadow = true;
  const sealFaceMat = new THREE.MeshPhysicalMaterial({ color: P.pal.seal, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.3, bumpMap: sealBumpT.t, bumpScale: 4 });
  const sealFace = new THREE.Mesh(new THREE.CircleGeometry(0.106, 72), sealFaceMat);
  sealFace.rotation.x = -PI / 2;
  sealFace.position.y = 0.0244;
  const sealScale = new THREE.Group();
  sealScale.add(sealRim, sealFace);
  sealGroup.add(sealScale);

  const letterGeo = gridGeo(LETTER_COLS, LETTER_ROWS);
  const letterMat = new THREE.MeshStandardMaterial({ map: letterInT.t, roughness: 0.88, shadowSide: THREE.DoubleSide, bumpMap: fibreLetter, bumpScale: 0.25 });
  const letterOutMat = new THREE.MeshStandardMaterial({ map: letterOutT.t, roughness: 0.9, side: THREE.BackSide, bumpMap: fibreLetter, bumpScale: 0.45 });
  const letter = new THREE.Group();
  const letterFront = new THREE.Mesh(letterGeo, letterMat);
  const letterBack = new THREE.Mesh(letterGeo, letterOutMat);
  letterFront.castShadow = true;
  letterFront.receiveShadow = letterBack.receiveShadow = true;
  letterFront.frustumCulled = letterBack.frustumCulled = false;
  letter.add(letterFront, letterBack);
  scene.add(letter);

  // Resume image loader cache so switching EN/JP updates the letter live.
  const imgCache = new Map<string, HTMLImageElement>();
  let loadedImgUrl = '';
  let keyEnv = '';
  let keySeal = '';
  let keyLetter = '';

  function ensureResumeImage(url: string | undefined) {
    if (!url || imgCache.has(url)) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      imgCache.set(url, img);
      loadedImgUrl = url;
      keyLetter = '';
      paint();
      requestDraw();
    };
    img.src = url;
  }

  function paintEnvelope() {
    const pal = P.pal;
    {
      const x = frontT.x;
      const g = x.createLinearGradient(0, 0, 0, V);
      g.addColorStop(0, pal.envelope);
      g.addColorStop(1, pal.envelopeShade);
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, V);
      const top = 0.4 * V;
      x.save();
      x.beginPath();
      x.moveTo(-20, V + 20);
      x.quadraticCurveTo(245.76, 0.62 * V, 512, top);
      x.quadraticCurveTo(778.24, 0.62 * V, 1044, V + 20);
      x.closePath();
      x.shadowColor = 'rgba(0,0,0,0.42)';
      x.shadowBlur = 24;
      x.shadowOffsetY = -6;
      const g2 = x.createLinearGradient(0, top, 0, V);
      g2.addColorStop(0, pal.envelope);
      g2.addColorStop(1, mixHex(pal.envelope, pal.envelopeShade, 0.6));
      x.fillStyle = g2;
      x.fill();
      x.restore();
      x.strokeStyle = 'rgba(255,255,255,0.07)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(0, V);
      x.quadraticCurveTo(245.76, 0.62 * V, 512, top);
      x.quadraticCurveTo(778.24, 0.62 * V, 1024, V);
      x.stroke();
      grain(x, 1024, V, 0.08);
      frontT.t.needsUpdate = true;
    }
    liner(linerT.x, 1024, V, pal, P.pattern, 5);
    linerT.t.needsUpdate = true;
    {
      const x = plainT.x;
      x.fillStyle = mixHex(pal.envelope, pal.envelopeShade, 0.4);
      x.fillRect(0, 0, 256, 256);
      grain(x, 256, 256, 0.08);
      plainT.t.needsUpdate = true;
    }
    {
      const x = flapOutT.x;
      const g = x.createLinearGradient(0, 0, 0, FH);
      g.addColorStop(0, pal.envelopeShade);
      g.addColorStop(0.1, pal.envelope);
      g.addColorStop(1, mixHex(pal.envelope, pal.envelopeShade, 0.25));
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, FH);
      grain(x, 1024, FH, 0.08);
      tracePoly(x, flapOutline);
      x.rect(0, 0, 1024, FH);
      x.fillStyle = rgba(pal.envelopeShade, 0.85);
      x.fill('evenodd');
      x.save();
      tracePoly(x, flapOutline);
      x.clip();
      x.strokeStyle = rgba(pal.envelopeShade, 0.85);
      x.lineWidth = 7;
      x.lineJoin = 'round';
      x.stroke();
      x.restore();
      tracePoly(x, flapInset(5));
      x.strokeStyle = 'rgba(255,255,255,0.07)';
      x.lineWidth = 2;
      x.stroke();
      flapOutT.t.needsUpdate = true;
    }
    {
      const x = flapInT.x;
      x.fillStyle = pal.envelope;
      x.fillRect(0, 0, 1024, FH);
      tracePoly(x, flapInset(16));
      x.save();
      x.clip();
      liner(x, 1024, FH, pal, P.pattern, 9);
      x.restore();
      flapInT.t.needsUpdate = true;
    }
  }

  function paintSeal() {
    sealRimMat.color.set(P.pal.seal);
    sealFaceMat.color.set(P.pal.seal);
    const t = document.createElement('canvas');
    t.width = t.height = 256;
    const a = t.getContext('2d')!;
    a.fillStyle = '#7a7a7a';
    a.fillRect(0, 0, 256, 256);
    a.strokeStyle = '#c9c9c9';
    a.lineWidth = 9;
    a.beginPath();
    a.arc(128, 128, 100, 0, 2 * PI);
    a.stroke();
    const label = (P.letter.seal || '').trim();
    if (label) {
      a.font = 'italic 700 96px "Instrument Serif", "Playfair Display", Georgia, serif';
      a.fillStyle = '#dadada';
      a.textAlign = 'center';
      a.textBaseline = 'middle';
      a.fillText(label, 128, 134);
    } else {
      ornament(a, P.ornament === 'none' ? 'star' : P.ornament, 128, 128, 0.9, '#d8d8d8');
    }
    const x = sealBumpT.x;
    x.clearRect(0, 0, 256, 256);
    x.filter = 'blur(2px)';
    x.drawImage(t, 0, 0);
    x.filter = 'none';
    sealBumpT.t.needsUpdate = true;
  }

  function paintLetter() {
    const pal = P.pal;
    const L = P.letter;
    const x = letterInT.x;
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, LW, LH);

    const img = P.resumeImageUrl ? imgCache.get(P.resumeImageUrl) : undefined;
    if (img) {
      // Disable fibre bump noise across the printed resume so small text stays crisp on mobile & desktop.
      letterMat.bumpMap = null;
      letterMat.bumpScale = 0;
      letterMat.roughness = 0.96;
      letterMat.needsUpdate = true;

      // Print the real A4 resume 1:1 edge-to-edge on the unfolding card with high-quality resampling.
      x.imageSmoothingEnabled = true;
      x.imageSmoothingQuality = 'high';
      const pad = 8;
      const maxW = LW - pad * 2;
      const maxH = LH - pad * 2;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      x.drawImage(img, (LW - dw) / 2, (LH - dh) / 2, dw, dh);
      // Soft crease shadow across the horizontal center fold.
      const cg = x.createLinearGradient(0, LH * 0.485, 0, LH * 0.515);
      cg.addColorStop(0, 'rgba(0,0,0,0)');
      cg.addColorStop(0.5, 'rgba(0,0,0,0.045)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = cg;
      x.fillRect(0, LH * 0.485, LW, LH * 0.03);
    } else {
      letterMat.bumpMap = fibreLetter;
      letterMat.bumpScale = 0.25;
      letterMat.roughness = 0.88;
      letterMat.needsUpdate = true;
      x.fillStyle = pal.paper;
      x.fillRect(0, 0, LW, LH);
      grain(x, LW, LH, 0.05);
      if (P.border) {
        x.strokeStyle = pal.accent;
        x.lineWidth = 3;
        x.strokeRect(54, 54, 1012, 1492);
        x.lineWidth = 1.2;
        x.strokeRect(68, 68, 984, 1464);
      }
      ornament(x, P.ornament, 560, 210, 1, rgba(pal.accent, 0.95));
      x.textAlign = 'center';
      x.fillStyle = pal.ink;
      x.font = 'italic 500 102px "Instrument Serif", Georgia, serif';
      x.fillText(L.heading, 560, 460);
      x.font = '600 32px Inter, system-ui, sans-serif';
      x.fillStyle = mixHex(pal.accent, pal.ink, 0.35);
      x.fillText(L.subheading, 560, 560);
      x.font = '500 112px "Instrument Serif", Georgia, serif';
      x.fillStyle = pal.script;
      x.fillText(L.names, 560, 720);
      x.font = '500 40px Inter, system-ui, sans-serif';
      x.fillStyle = pal.ink;
      x.fillText(L.date, 560, 990);
      x.fillText(L.venue, 560, 1140);
      x.font = '400 30px Inter, system-ui, sans-serif';
      x.fillStyle = pal.muted;
      x.fillText(L.address, 560, 1220);
    }
    letterInT.t.needsUpdate = true;

    // Outside of folded letter (seen as it slides out of the envelope).
    const o = letterOutT.x;
    o.fillStyle = mixHex(pal.paper, '#000000', 0.035);
    o.fillRect(0, 0, LW, LH);
    grain(o, LW, LH, 0.06);
    o.save();
    o.translate(0, 400);
    o.scale(1, -1);
    o.translate(0, -400);
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = pal.outsideInk;
    o.font = 'italic 500 132px "Instrument Serif", Georgia, serif';
    o.fillText(L.outside || 'Resume', 560, 410);
    ornament(o, P.ornament === 'none' ? 'sprig' : P.ornament, 560, 540, 0.72, rgba(pal.accent, 0.9));
    o.restore();
    letterOutT.t.needsUpdate = true;
  }

  function paint() {
    ensureResumeImage(P.resumeImageUrl);
    const pal = P.pal;
    const ke = [pal.envelope, pal.envelopeShade, pal.linerBg, pal.linerInk, P.pattern].join('|');
    if (ke !== keyEnv) {
      keyEnv = ke;
      paintEnvelope();
    }
    const ks = [pal.seal, P.ornament, P.letter.seal].join('|');
    if (ks !== keySeal) {
      keySeal = ks;
      paintSeal();
    }
    const kl = [pal.paper, pal.accent, P.ornament, P.border, P.letter.outside, P.resumeImageUrl || '', loadedImgUrl].join('|');
    if (kl !== keyLetter) {
      keyLetter = kl;
      paintLetter();
    }
  }

  // State
  let progress = 0;
  let open = false;
  let dirSign = 1;
  let ptrTX = 0;
  let ptrTY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let hovered = false;
  let peek = 0;
  let nudgeT = -1;
  let floatT = 0;
  let spin = 0;
  let spinV = 0;
  let autoAt = 0;
  let visible = true;
  let pageVisible = document.visibilityState !== 'hidden';
  let everVisible = false;
  let ready = false;
  let lost = false;

  let dragId = -1;
  let dragMode: 'none' | 'pending' | 'scrub' | 'turn' = 'none';
  let dragX0 = 0;
  let dragY0 = 0;
  let dragRectW = 1;
  let dragRectH = 1;
  let dragP0 = 0;
  let spin0 = 0;
  const hist: { t: number; v: number }[] = [];

  const nowS = () => performance.now() / 1000;

  const fY = new Float32Array(FLAP_ROWS + 1);
  const fZ = new Float32Array(FLAP_ROWS + 1);
  const fA = new Float32Array(FLAP_ROWS + 1);
  const lY = new Float32Array(LETTER_ROWS + 1);
  const lZ = new Float32Array(LETTER_ROWS + 1);
  const m4a = new THREE.Matrix4();
  const m4b = new THREE.Matrix4();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const qs = new THREE.Quaternion();
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vs = new THREE.Vector3();
  const eul = new THREE.Euler();
  const target = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const xAxis = new THREE.Vector3(1, 0, 0);
  const yAxis = new THREE.Vector3(0, 1, 0);
  let aspect = REF_W / REF_H;
  let viewW = REF_W;
  let viewH = REF_H;

  const fitDist = (w: number, h: number, margin = 1.08) => {
    const t = Math.tan((camera.fov * PI) / 360);
    return Math.max(h / 2 / t, w / 2 / (t * aspect)) * margin;
  };

  function bendFlap(e: number) {
    const t = e - PI;
    const a = FLAP_HINGE_R * Math.abs(t);
    const o = Math.sign(t);
    const billow = 0.32 * Math.sin(clamp(e, 0, PI)) * dirSign;
    let y = 1.08;
    let z = -0.016;
    let d = PI;
    let c = 0;
    fY[0] = y;
    fZ[0] = z;
    fA[0] = d;
    for (let r = 1; r <= FLAP_ROWS; r++) {
      for (let k = 0; k < 6; k++) {
        const m = c + FLAP_STEP / 2;
        d = m < a ? PI + (o * m) / FLAP_HINGE_R : e - ((m - a) / FLAP_LEN) * billow;
        y += -Math.cos(d) * FLAP_STEP;
        z += Math.sin(d) * FLAP_STEP;
        c += FLAP_STEP;
      }
      fY[r] = y;
      fZ[r] = z;
      fA[r] = d;
    }
    const arr = flapGeo.attributes.position.array as Float32Array;
    for (let r = 0; r < flapRows.length; r++) {
      const [cy, hw] = flapRows[r];
      const s = Math.min((cy / FH) * FLAP_ROWS, FLAP_ROWS - 1e-6);
      const i0 = Math.floor(s);
      const f = s - i0;
      const ry = lerp(fY[i0], fY[i0 + 1], f);
      const rz = lerp(fZ[i0], fZ[i0 + 1], f);
      const x0 = ((512 - hw) / 1024) * 1.6 - 0.8;
      const dx = ((2 * hw) / 1024) * 1.6;
      for (let k = 0; k <= FLAP_COLS; k++) {
        const n = (r * (FLAP_COLS + 1) + k) * 3;
        arr[n] = x0 + (dx * k) / FLAP_COLS;
        arr[n + 1] = ry;
        arr[n + 2] = rz;
      }
    }
    flapGeo.attributes.position.needsUpdate = true;
    flapGeo.computeVertexNormals();

    const n0 = Math.floor(SEAL_ROW);
    const f = SEAL_ROW - n0;
    const sy = lerp(fY[n0], fY[n0 + 1], f);
    const sz = lerp(fZ[n0], fZ[n0 + 1], f);
    const sa = lerp(fA[n0], fA[n0 + 1], f);
    nrm.set(0, Math.sin(sa), Math.cos(sa));
    tan.set(0, -Math.cos(sa), Math.sin(sa));
    m4a.makeBasis(xAxis, nrm, tan);
    sealGroup.quaternion.setFromRotationMatrix(m4a);
    sealGroup.position.set(0, sy, sz).addScaledVector(nrm, 0.0012);
    sealGroup.visible = P.seal;
    sealScale.scale.setScalar(clamp(P.sealSize / 100, 0.4, 1.8));
  }

  function bendLetter(e: number) {
    const arr = letterGeo.attributes.position.array as Float32Array;
    for (let r = 32; r <= LETTER_ROWS; r++) {
      lY[r] = 2 * (1 - r / LETTER_ROWS);
      lZ[r] = 0;
    }
    const billow = 0.55 * Math.sin(clamp(e, 0, PI)) * dirSign;
    let y = 1;
    let z = 0;
    let l = 1;
    for (let r = 31; r >= 0; r--) {
      const st = (2 * (1 - r / LETTER_ROWS) - l) / 5;
      for (let k = 0; k < 5; k++) {
        const m = l + st / 2 - 1;
        const s = m < 0.004 * e ? m / 0.004 : Math.min(PI, e + billow * (m - 0.004 * e));
        y += Math.cos(s) * st;
        z += Math.sin(s) * st;
        l += st;
      }
      lY[r] = y;
      lZ[r] = z;
    }
    for (let r = 0; r <= LETTER_ROWS; r++)
      for (let k = 0; k <= LETTER_COLS; k++) {
        const n = (r * (LETTER_COLS + 1) + k) * 3;
        arr[n] = -0.7 + (1.4 * k) / LETTER_COLS;
        arr[n + 1] = lY[r];
        arr[n + 2] = lZ[r];
      }
    letterGeo.attributes.position.needsUpdate = true;
    letterGeo.computeVertexNormals();
  }

  function nudgeLift() {
    if (nudgeT < 0) return 0;
    const u = nudgeT / 1.1;
    if (u >= 1) return 0;
    return Math.sin(PI * Math.min(1, u / 0.55)) ** 2 * (u < 0.55 ? 1 : 0) + (u >= 0.55 ? 0.28 * Math.sin(PI * ((u - 0.55) / 0.45)) ** 2 : 0);
  }

  function pose() {
    const e = progress;
    const flapE = easeIO(span(e, 0, 0.85));
    const lift = (peek * 0.3 + nudgeLift() * 0.22) * (1 - flapE);
    const flapAngle = 1.12 * PI * flapE + lift;
    const slide = 1.2 * easeIO(span(e, 0.8, 1.9));
    const fwd = easeIO(span(e, 1.7, 2.8));
    const unfold = easeIO(span(e, 2.5, 3.6));
    const camH = easeIO(span(e, 0.05, 1.5));
    const fl = reduce ? 0 : 0.3;
    const ft = floatT;

    envOuter.position.set(-0.78 * fwd, 0, -0.95 * fwd);
    envOuter.rotation.set(0.05 * ptrY * (1 - fwd), 0.22 * ptrX * (1 - fwd) + 0.5 * fwd, 0);
    envLean.rotation.x = (-6 * PI) / 180;

    bendFlap(flapAngle);
    bendLetter(PI * (1 - unfold));

    scene.updateMatrixWorld(true);
    m4a.copy(envLean.matrixWorld).multiply(m4b.makeTranslation(0, 0.03 + slide, -0.012));
    m4a.decompose(va, qa, vs);
    vb.set(0.16, 0.2 + fl * fwd * 0.012 * Math.sin(ft * 1.15), 0.45);
    qb.setFromEuler(
      eul.set(
        -0.05 + 0.06 * ptrY + fl * fwd * 0.018 * Math.sin(ft * 0.83 + 1),
        -0.12 + 0.18 * ptrX + fl * fwd * 0.03 * Math.sin(ft * 0.61),
        fl * fwd * 0.012 * Math.sin(ft * 0.97 + 2)
      )
    );
    letter.position.lerpVectors(va, vb, fwd);
    letter.quaternion.slerpQuaternions(qa, qb, fwd);
    if (spin !== 0) {
      qs.setFromAxisAngle(yAxis, spin * fwd);
      letter.quaternion.multiply(qs);
    }

    target.set(lerp(0, -0.05, fwd), lerp(lerp(0.56, 1.12, camH), 1.18, fwd), lerp(0, 0.1, fwd));
    const zoom = clamp(P.scale / 100, 0.1, 3);
    const dist = lerp(lerp(fitDist(1.8, 1.55), fitDist(2, 2.45), camH), fitDist(2.4, 2.28), fwd) / zoom;
    const az = 0.05 * ptrX;
    const el = (11 * PI) / 180 - 0.03 * ptrY;
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * dist,
      target.y + Math.sin(el) * dist,
      target.z + Math.cos(az) * Math.cos(el) * dist
    );
    camera.lookAt(target);
    camera.setViewOffset(viewW, viewH, 0, 0, viewW, viewH);

    const lf = ((30 + ptrX * 10) * PI) / 180;
    const lh = (clamp(55 - ptrY * 5, 5, 89) * PI) / 180;
    key.position.set(-(Math.sin(lf) * Math.cos(lh) * 4), 4 * Math.sin(lh) + 0.9, Math.cos(lf) * Math.cos(lh) * 4);
  }

  let layoutW = 0;
  let layoutH = 0;
  let appliedPR = 0;
  let appliedW = 0;
  let appliedH = 0;

  function applySize() {
    if (layoutW < 2 || layoutH < 2) return;
    const dpr = light ? 1 : Math.min(3, window.devicePixelRatio || 1);
    const budget = Math.sqrt(MAX_PIXELS / (layoutW * layoutH));
    const pr = Math.max(0.25, Math.min(dpr, budget));
    if (Math.abs(pr - appliedPR) < 1e-3 && layoutW === appliedW && layoutH === appliedH) return;
    appliedPR = pr;
    appliedW = layoutW;
    appliedH = layoutH;
    renderer.setPixelRatio(pr);
    renderer.setSize(layoutW, layoutH, false);
    aspect = layoutW / layoutH;
    viewW = layoutW;
    viewH = layoutH;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (ready && !lost) {
      pose();
      renderer.render(scene, camera);
    }
  }

  const ro =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver((entries) => {
          const r = entries[0].contentRect;
          layoutW = Math.max(1, Math.round(r.width));
          layoutH = Math.max(1, Math.round(r.height));
          applySize();
          requestDraw();
        })
      : null;
  layoutW = Math.max(1, root.clientWidth || REF_W);
  layoutH = Math.max(1, root.clientHeight || REF_H);
  ro?.observe(root);

  let raf = 0;
  let lastDraw = 0;
  let wakeTimer = 0;
  let nudgeAt = 0;

  function requestDraw() {
    if (disposed || !ready || lost) return;
    if (!raf && visible && pageVisible) {
      lastDraw = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function wakeIn(sec: number) {
    clearTimeout(wakeTimer);
    wakeTimer = window.setTimeout(requestDraw, Math.max(0, sec) * 1000 + 30);
  }

  function step(dt: number): boolean {
    let busy = false;
    const sp = Math.pow(2, (clamp(P.speed, 0, 10) - 5) / 2.9);
    const prevP = progress;
    if (dragMode !== 'scrub') {
      const tgt = open ? TOTAL : 0;
      if (reduce) progress = tgt;
      else {
        const rate = (open ? 1 : CLOSE_RATE) * Math.max(0.05, sp);
        progress = progress < tgt ? Math.min(tgt, progress + dt * rate) : Math.max(tgt, progress - dt * rate);
      }
      dirSign = open ? 1 : -1;
    }
    if (progress !== prevP) busy = true;

    const k = 1 - Math.exp(-6 * dt);
    ptrX += (ptrTX - ptrX) * k;
    ptrY += (ptrTY - ptrY) * k;
    if (Math.abs(ptrTX - ptrX) + Math.abs(ptrTY - ptrY) > 2e-4) busy = true;
    else {
      ptrX = ptrTX;
      ptrY = ptrTY;
    }

    const peekT = hovered && !open && progress < 0.02 && dragMode === 'none' ? 1 : 0;
    if (reduce) peek = peekT;
    else peek += (peekT - peek) * (1 - Math.exp(-9 * dt));
    if (Math.abs(peekT - peek) > 1e-3) busy = true;
    else peek = peekT;

    if (nudgeT >= 0) {
      nudgeT += dt;
      busy = true;
      if (nudgeT > 1.1) nudgeT = -1;
    }

    if (dragMode !== 'turn') {
      let left = dt;
      while (left > 1e-6) {
        const h = Math.min(0.004, left);
        const w = 9;
        spinV += (-w * w * spin - 2 * w * spinV) * h;
        spin += spinV * h;
        left -= h;
      }
      if (Math.abs(spin) < 1e-4 && Math.abs(spinV) < 1e-3) {
        spin = 0;
        spinV = 0;
      } else busy = true;
    } else busy = true;
    if (dragMode === 'scrub') busy = true;
    return busy;
  }

  function scheduleIdle() {
    const t = nowS();
    if (P.openOn === 'auto' && everVisible && dragMode === 'none' && !open && progress === 0) {
      if (t >= autoAt) setOpen(true);
      else wakeIn(autoAt - t);
    }
    if (!reduce && !open && progress === 0 && !hovered && nudgeT < 0 && dragMode === 'none') {
      if (!nudgeAt) nudgeAt = t + 3.5;
      if (t >= nudgeAt) {
        nudgeT = 0;
        nudgeAt = t + 5.5;
        requestDraw();
      } else wakeIn(nudgeAt - t);
    }
  }

  function tick(now: number) {
    raf = 0;
    if (disposed || lost || !visible || !pageVisible) return;
    if (!lastDraw) lastDraw = now - 1000 / 60;
    const gap = now - lastDraw;
    const dt = Math.min(0.05, gap / 1000);
    lastDraw = now;

    const floating = !reduce && progress > 1.7;
    if (floating) floatT += dt;
    const busy = step(dt);
    pose();
    renderer.render(scene, camera);
    if (busy || floating) raf = requestAnimationFrame(tick);
    else {
      lastDraw = 0;
      scheduleIdle();
    }
  }

  let lastReportedOpen = false;

  function setOpen(v: boolean) {
    if (open === v) return;
    open = v;
    nudgeT = -1;
    if (!v) autoAt = nowS() + 1.2;
    if (lastReportedOpen !== v) {
      lastReportedOpen = v;
      P.onOpenChange?.(v);
    }
    requestDraw();
  }

  function onEnter(e: PointerEvent) {
    if (e.pointerType === 'mouse') {
      hovered = true;
      nudgeT = -1;
      requestDraw();
    }
  }
  function onMove(e: PointerEvent) {
    if (dragId === e.pointerId && dragMode !== 'none') {
      handleDrag(e);
      return;
    }
    if (e.pointerType !== 'mouse' && dragId !== e.pointerId) return;
    const r = root.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    ptrTX = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ptrTY = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    hovered = e.pointerType === 'mouse';
    requestDraw();
  }
  function onLeave() {
    if (dragMode !== 'none') return;
    hovered = false;
    ptrTX = ptrTY = 0;
    requestDraw();
  }
  function onDown(e: PointerEvent) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.pointerType === 'mouse') e.preventDefault();
    const r = root.getBoundingClientRect();
    dragId = e.pointerId;
    dragMode = 'pending';
    dragX0 = e.clientX;
    dragY0 = e.clientY;
    dragRectW = Math.max(1, r.width);
    dragRectH = Math.max(1, r.height);
    dragP0 = progress;
    spin0 = spin;
    hist.length = 0;
    nudgeT = -1;
    try {
      root.setPointerCapture(e.pointerId);
    } catch {}
  }
  function handleDrag(e: PointerEvent) {
    const dx = e.clientX - dragX0;
    const dy = e.clientY - dragY0;
    const up = -dy;
    const right = dx;
    if (dragMode === 'pending') {
      if (Math.hypot(dx, dy) < 8) return;
      const letterOut = open && progress > 2.75;
      if (Math.abs(right) > Math.abs(up) && letterOut) dragMode = 'turn';
      else if (Math.abs(up) >= Math.abs(right)) {
        dragMode = 'scrub';
        dragP0 = progress;
        dragY0 = e.clientY;
        dragX0 = e.clientX;
        return;
      } else return;
    }
    const t = performance.now();
    if (dragMode === 'scrub') {
      const nv = clamp(dragP0 + (up / (dragRectH * 0.55)) * TOTAL, 0, TOTAL);
      if (nv !== progress) dirSign = nv > progress ? 1 : -1;
      progress = nv;
      hist.push({ t, v: progress });
    } else if (dragMode === 'turn') {
      spin = clamp(spin0 + (right / (dragRectW * 0.32)) * PI, -PI, PI);
      spinV = 0;
      hist.push({ t, v: spin });
    }
    while (hist.length > 1 && t - hist[0].t > 100) hist.shift();
    requestDraw();
  }
  function velocity() {
    if (hist.length < 2) return 0;
    const a = hist[0];
    const b = hist[hist.length - 1];
    const dt = (b.t - a.t) / 1000;
    return dt > 0.008 ? (b.v - a.v) / dt : 0;
  }
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function hitLetter(clientX: number, clientY: number): boolean {
    const r = root.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects([letterFront, letterBack], false).length > 0;
  }

  function finishDrag(tap: boolean, clientX?: number, clientY?: number) {
    const mode = dragMode;
    dragMode = 'none';
    dragId = -1;
    if (mode === 'pending' && tap) {
      // Once unfolded, clicking the letter opens the crisp full-screen Resume Reader;
      // clicking outside the letter (on the envelope) folds it back closed.
      if (open && progress > 2.4 && clientX !== undefined && clientY !== undefined && hitLetter(clientX, clientY) && P.onInspectResume) {
        P.onInspectResume();
      } else {
        setOpen(!open);
      }
    } else if (mode === 'scrub') {
      const v = velocity();
      if (v > 1.2) setOpen(true);
      else if (v < -1.2) setOpen(false);
      else setOpen(progress > TOTAL * 0.32);
    } else if (mode === 'turn') {
      spinV = clamp(velocity(), -20, 20);
    }
    requestDraw();
  }
  function onUp(e: PointerEvent) {
    if (e.pointerId !== dragId) return;
    const moved = Math.hypot(e.clientX - dragX0, e.clientY - dragY0);
    finishDrag(dragMode === 'pending' && moved < 8, e.clientX, e.clientY);
    try {
      root.releasePointerCapture(e.pointerId);
    } catch {}
    if (e.pointerType !== 'mouse') {
      hovered = false;
      ptrTX = ptrTY = 0;
    }
  }
  function onCancel(e: PointerEvent) {
    if (e.pointerId !== dragId) return;
    finishDrag(false);
  }
  const onLostCapture = (e: PointerEvent) => {
    if (e.pointerId === dragId && dragMode !== 'none') finishDrag(false);
  };

  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onCancel);
  root.addEventListener('lostpointercapture', onLostCapture);

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((es) => {
          const was = visible;
          visible = es.some((x) => x.isIntersecting);
          if (visible && !everVisible) {
            everVisible = true;
            autoAt = nowS() + 1.2;
          }
          if (visible && !was) requestDraw();
          if (visible) scheduleIdle();
        })
      : null;
  if (io) io.observe(root);
  else {
    everVisible = true;
    autoAt = nowS() + 1.2;
  }

  const onVis = () => {
    pageVisible = document.visibilityState !== 'hidden';
    if (pageVisible) requestDraw();
  };
  document.addEventListener('visibilitychange', onVis);
  const onReduce = () => {
    reduce = !!reduceMq?.matches;
    requestDraw();
  };
  reduceMq?.addEventListener?.('change', onReduce);

  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.style.opacity = '0';
  };
  const onRestored = () => {
    lost = false;
    envRT.dispose();
    envRT = buildEnv();
    scene.environment = envRT.texture;
    for (const t of allTex) t.t.needsUpdate = true;
    fibre.t.needsUpdate = true;
    appliedPR = 0;
    applySize();
    if (ready) {
      pose();
      renderer.render(scene, camera);
      canvas.style.opacity = '1';
    }
    requestDraw();
  };
  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  paint();
  groundMat.opacity = clamp(P.shadowOpacity, 0, 1);
  applySize();
  pose();
  const reveal = () => {
    if (disposed) return;
    ready = true;
    appliedPR = 0;
    applySize();
    pose();
    renderer.render(scene, camera);
    canvas.style.opacity = '1';
    scheduleIdle();
  };
  renderer.compileAsync(scene, camera).then(reveal, reveal);

  return {
    set(p: EngineParams) {
      P = p;
      groundMat.opacity = clamp(p.shadowOpacity, 0, 1);
      paint();
      if (ready && !lost && !raf) {
        pose();
        renderer.render(scene, camera);
      }
      requestDraw();
      scheduleIdle();
    },
    dispose() {
      disposed = true;
      clearTimeout(wakeTimer);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      reduceMq?.removeEventListener?.('change', onReduce);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onCancel);
      root.removeEventListener('lostpointercapture', onLostCapture);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((x) => x.dispose());
        }
      });
      for (const t of allTex) t.t.dispose();
      fibre.t.dispose();
      fibreEnv.dispose();
      fibreFlap.dispose();
      fibreLetter.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function WaxEnvelope({
  resumeImageUrl,
  letter,
  background = 'transparent',
  look = 'navy',
  pattern = 'auto',
  ornament = 'sprig',
  border = true,
  showSeal = true,
  sealSize = 100,
  scale = 108,
  speed = 5,
  openOn = 'tap',
  shadowOpacity = 0.22,
  onInspectResume,
  onOpenChange,
  className = '',
  style,
}: WaxEnvelopeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const inspectRef = useRef(onInspectResume);
  inspectRef.current = onInspectResume;
  const openChangeRef = useRef(onOpenChange);
  openChangeRef.current = onOpenChange;

  const preset = LOOKS[look === 'custom' ? 'navy' : look] || LOOKS.navy;
  const resolvedPattern: Exclude<Pattern, 'auto'> = pattern === 'auto' ? preset.pattern : pattern;

  const params: EngineParams = {
    pal: preset,
    pattern: resolvedPattern,
    ornament,
    border,
    seal: showSeal,
    sealSize,
    letter: { ...DEFAULT_LETTER, ...letter },
    resumeImageUrl,
    scale,
    speed,
    openOn,
    shadowOpacity,
    onInspectResume: () => inspectRef.current?.(),
    onOpenChange: (isOpen) => openChangeRef.current?.(isOpen),
  };
  const paramsKey = JSON.stringify({
    pal: preset,
    pattern: resolvedPattern,
    ornament,
    border,
    seal: showSeal,
    sealSize,
    letter: { ...DEFAULT_LETTER, ...letter },
    resumeImageUrl,
    scale,
    speed,
    openOn,
    shadowOpacity,
  });
  const latest = useRef(params);
  latest.current = params;

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const engine = createEngine(root, canvas, latest.current);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.set(latest.current);
  }, [paramsKey]);

  return (
    <div
      ref={rootRef}
      data-no-ripple
      role="button"
      tabIndex={0}
      aria-label="Interactive sealed resume envelope — click or drag up to open and inspect resume"
      className={`relative w-full overflow-hidden select-none cursor-pointer ${className}`}
      style={{
        aspectRatio: '4 / 3',
        background,
        touchAction: 'pan-y',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          opacity: 0,
          transition: 'opacity 0.35s ease',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

export default WaxEnvelope;
