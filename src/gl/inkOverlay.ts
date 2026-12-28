import { createNoiseTexture, NOISE_CELLS } from './noiseTexture';
import { createProgram, type Program } from './program';

export type Theme = 'light' | 'dark';

const FULLSCREEN_VERT = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

/**
 * Exact organic ink-bleed shader math from ink-bleed-theme-changer (domain-warped fbm5,
 * anisotropic lobes, branching curling tendrils, static paper fibres, diffusion haze,
 * isolated speckles, and pooled pigment rim), rendered as a GPU alpha overlay so it
 * runs at 60fps over live Tailwind v4 / 3D CSS content with zero snapshot delay.
 */
const INK_OVERLAY_FRAG = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform float uCanvasScale;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uCleanup;
uniform float uTime;
uniform float uRef;
uniform vec2 uSeed;
uniform mat2 uSeedRot;
uniform vec3 uInkColor;
uniform vec3 uRimColor;
uniform float uOpacity;
uniform sampler2D uNoise;

out vec4 outColor;

const float A_LOBE = 0.22;
const float A_BLOB = 0.20;
const float A_SUM = A_LOBE + A_BLOB;
const float TENDRIL_REACH = 0.24;
const float FIBRE_PX = 1.8;
const float THIN_MAX_PX = 26.0;
const float SPECK_PX = 18.0;
const float HAZE_PX = 16.0;
const float INV_CELLS = 1.0 / ${NOISE_CELLS.toFixed(1)};

float gnoise(vec2 p) {
  return textureLod(uNoise, p * INV_CELLS, 0.0).r * 2.0 - 1.0;
}

float gnoise2(vec2 p) {
  return textureLod(uNoise, p * INV_CELLS, 0.0).g * 2.0 - 1.0;
}

const mat2 OCT = mat2(0.8, 0.6, -0.6, 0.8) * 2.03;

float fbm3(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.875;
}

float fbm4(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.9375;
}

float fbm5(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.96875;
}

void main() {
  vec2 devPx = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 css = devPx / uCanvasScale;
  vec2 rel = css - uCenter;
  float d = length(rel);
  float R = uRadius;
  float cleanup = uCleanup;
  float softness = 1.4;
  float tendril = 1.0;

  float inner = R * (1.0 - A_SUM) + cleanup - FIBRE_PX - THIN_MAX_PX - softness * 2.0;
  float outer = R * (1.0 + A_SUM) * (1.0 + TENDRIL_REACH * tendril) + cleanup + FIBRE_PX + SPECK_PX + softness * 2.0;
  if (d < inner) {
    outColor = vec4(uInkColor * uOpacity, uOpacity);
    return;
  }
  if (d > outer) {
    outColor = vec4(0.0);
    return;
  }

  float t = uTime;
  vec2 p = rel / uRef;
  vec2 dir = uSeedRot * (rel / max(d, 1e-3));

  vec2 q = p * 2.4 + uSeed;
  vec2 w = vec2(
    fbm3(q + vec2(0.0, 0.31 * t)),
    fbm3(q + vec2(5.2, 1.3) - vec2(0.27 * t, 0.0))
  );

  float blob = fbm5(q + 2.3 * w + vec2(0.12 * t, -0.08 * t));
  vec2 lq = dir * 0.9 + uSeed.yx * 0.37 + vec2(0.06 * t);
  float lobes = gnoise(lq) * 0.75 + gnoise(lq * 2.1 + 9.1) * 0.25;
  float reach = clamp(1.0 + A_LOBE * 1.6 * lobes + A_BLOB * 1.5 * blob, 1.0 - A_SUM, 1.0 + A_SUM);
  float f = d - R * reach;

  // Branching curling tendrils
  float gate = smoothstep(-0.35, 0.4, fbm3(dir * 1.6 + uSeed * 0.61 + 3.7));
  vec2 tq = dir * 2.2 + (d / uRef) * vec2(2.6, -1.9) + 1.2 * w + uSeed * 1.7 + vec2(0.0, 0.18 * t);
  float n = fbm4(tq);
  float ridgePx = abs(n) * max(d, 24.0) / 4.0;
  float lenN = gnoise(dir * 3.1 + uSeed * 0.43 + vec2(0.1 * t)) * 0.5 + 0.5;
  float L = tendril * TENDRIL_REACH * R * gate * (0.35 + 0.65 * lenN);
  float along = clamp(f / max(L, 1.0), 0.0, 1.0);
  float width = clamp(R * 0.022, 1.5, 9.0) * (1.0 - along * along) * gate;
  float ft = max(f - L, ridgePx - width);
  float k = 6.0;
  float hh = clamp(0.5 + 0.5 * (ft - f) / k, 0.0, 1.0);
  f = mix(ft, f, hh) - k * hh * (1.0 - hh);

  // Paper fibres
  vec2 fq = css * 0.34 + uSeed * 13.0;
  float fibre = gnoise2(fq) * 0.65 + gnoise2(OCT * fq + 5.3) * 0.35;
  f += fibre * FIBRE_PX;
  f -= cleanup;

  float inked = 1.0 - smoothstep(-softness, softness, f);
  float thinW = mix(3.0, THIN_MAX_PX, clamp(blob * 0.8 + 0.3, 0.0, 1.0));
  float density = mix(0.62, 1.0, smoothstep(0.0, thinW, -f));
  float cov = inked * density;

  // Diffusion haze
  float hazeW = mix(4.0, HAZE_PX, clamp(0.5 + 0.5 * blob, 0.0, 1.0));
  float haze = (1.0 - smoothstep(0.0, hazeW, f)) * smoothstep(-0.3, 0.6, 0.35 * fibre + w.x);
  cov = max(cov, haze * 0.24 * step(0.0, f));

  // Speckles ahead of frontier
  float ahead = clamp(f / SPECK_PX, 0.0, 1.0);
  if (f > 0.0 && ahead < 1.0) {
    float sn = gnoise2(css * 0.55 + uSeed * 7.0 + 41.0) * 0.5 + 0.5;
    float th = mix(0.80, 0.96, ahead);
    cov = max(cov, smoothstep(th, th + 0.04, sn) * 0.78 * (1.0 - ahead));
  }

  float rimX = (f + softness * 1.1) / (softness * 1.4 + 1.2);
  float rim = exp(-rimX * rimX) * inked;
  vec3 col = mix(uInkColor, uRimColor, rim * 0.45);
  float alpha = clamp(cov * uOpacity, 0.0, 1.0);

  outColor = vec4(col * alpha, alpha);
}
`;

const INK_RGB: Record<Theme, [number, number, number]> = {
  dark: [0.043, 0.043, 0.059], // #0b0b0f
  light: [1.0, 1.0, 1.0], // #ffffff
};

const RIM_RGB: Record<Theme, [number, number, number]> = {
  dark: [0.0, 0.0, 0.01], // deeper ink edge
  light: [0.96, 0.95, 0.92], // warm bleach paper edge
};

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function farthestCorner(x: number, y: number): number {
  const w = document.documentElement.clientWidth || window.innerWidth;
  const h = document.documentElement.clientHeight || window.innerHeight;
  return (
    Math.max(
      Math.hypot(x, y),
      Math.hypot(w - x, y),
      Math.hypot(x, h - y),
      Math.hypot(w - x, h - y)
    ) + 8
  );
}

export class InkBleedOverlay {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private program: Program | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private noise: WebGLTexture | null = null;
  private raf = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return;
    try {
      this.gl = gl;
      this.program = createProgram(gl, FULLSCREEN_VERT, INK_OVERLAY_FRAG);
      this.vao = gl.createVertexArray();
      this.noise = createNoiseTexture(gl);
    } catch (err) {
      console.error('[ink-bleed] WebGL2 init failed, using CSS fallback', err);
      this.gl = null;
    }
  }

  get available(): boolean {
    return this.gl !== null && this.program !== null && this.vao !== null && this.noise !== null;
  }

  run(to: Theme, origin: { x: number; y: number }, onMidpoint: () => void, onDone?: () => void) {
    if (!this.available || !this.gl || !this.program || !this.vao || !this.noise) {
      onMidpoint();
      onDone?.();
      return;
    }

    cancelAnimationFrame(this.raf);
    this.running = true;

    const gl = this.gl;
    this.canvas.style.opacity = '1';
    this.canvas.style.display = 'block';

    const scale = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width > 0 ? rect.width : window.innerWidth;
    const cssH = rect.height > 0 ? rect.height : window.innerHeight;
    const cw = Math.max(1, Math.round(cssW * scale));
    const ch = Math.max(1, Math.round(cssH * scale));
    if (this.canvas.width !== cw) this.canvas.width = cw;
    if (this.canvas.height !== ch) this.canvas.height = ch;
    const canvasScale = cw / cssW;

    const maxDist = farthestCorner(origin.x, origin.y);
    const seedX = Math.random() * 64 - 32;
    const seedY = Math.random() * 64 - 32;
    const angle = Math.random() * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const spreadMs = 880;
    const fadeMs = 340;
    const start = performance.now();
    let flipped = false;

    const draw = (radius: number, cleanup: number, timeS: number, opacity: number) => {
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.program!.program);
      gl.bindVertexArray(this.vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.noise);
      gl.uniform1i(this.program!.uniform('uNoise'), 0);
      gl.uniform1f(this.program!.uniform('uCanvasScale'), canvasScale);
      gl.uniform2f(this.program!.uniform('uRes'), this.canvas.width, this.canvas.height);
      gl.uniform2f(this.program!.uniform('uCenter'), origin.x, origin.y);
      gl.uniform1f(this.program!.uniform('uRadius'), radius);
      gl.uniform1f(this.program!.uniform('uCleanup'), cleanup);
      gl.uniform1f(this.program!.uniform('uTime'), timeS);
      gl.uniform1f(
        this.program!.uniform('uRef'),
        Math.max(this.canvas.width, this.canvas.height) / canvasScale
      );
      gl.uniform2f(this.program!.uniform('uSeed'), seedX, seedY);
      gl.uniformMatrix2fv(this.program!.uniform('uSeedRot'), false, [cos, sin, -sin, cos]);
      gl.uniform3fv(this.program!.uniform('uInkColor'), INK_RGB[to]);
      gl.uniform3fv(this.program!.uniform('uRimColor'), RIM_RGB[to]);
      gl.uniform1f(this.program!.uniform('uOpacity'), opacity);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      if (!this.running) return;
      const elapsed = now - start;

      if (elapsed < spreadMs) {
        const linear = Math.min(1, elapsed / spreadMs);
        const progress = easeOutCubic(linear);
        const ramp = Math.max(0, (linear - 0.42) / 0.58);
        const cleanup =
          ramp * ramp * maxDist * 0.45 + Math.max(0, (linear - 0.92) / 0.08) * maxDist;
        const radius = progress * maxDist * 0.72;
        draw(radius, cleanup, elapsed / 1000, 1);
        this.raf = requestAnimationFrame(tick);
      } else if (elapsed < spreadMs + fadeMs) {
        if (!flipped) {
          flipped = true;
          onMidpoint();
          draw(maxDist * 0.72, maxDist * 1.45, spreadMs / 1000, 1);
        }
        const f = Math.min(1, (elapsed - spreadMs) / fadeMs);
        const opacity = 1 - f * f;
        draw(maxDist * 0.72, maxDist * 1.45, spreadMs / 1000, opacity);
        this.raf = requestAnimationFrame(tick);
      } else {
        if (!flipped) {
          flipped = true;
          onMidpoint();
        }
        this.running = false;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        this.canvas.style.display = 'none';
        onDone?.();
      }
    };

    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
}
