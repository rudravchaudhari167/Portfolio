import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTheme } from '../context/ThemeContext';

/* ------------------------------------------------------------------ *
 *  ClayRobot — Transparent tiny SDF companion adapted from Originkit.
 *  Tracks the cursor page-wide on critically damped springs (eyes lead,
 *  head follows, body lags), blinks, glances when idle, waves hello,
 *  and hops happily on tap/click.
 * ------------------------------------------------------------------ */

const REF_W = 1200;
const REF_H = 900;
const REF_ASPECT = REF_W / REF_H;

const DEFAULT_BACKGROUND = {
  top: '#909EA9',
  bottom: '#CCD0D3',
  shadow: '#1D1D1F',
  shadowDepth: 34,
};

const DEFAULT_COLORS = {
  clay: '#D8D8DF',
  visor: '#18181F',
  eyes: '#FFFFFF',
};

const DEFAULT_RESPONSE = {
  track: 'page' as 'page' | 'frame',
  headTurn: 8,
  eyeTravel: 7,
  followSpeed: 6.5,
  hop: 6,
};

const DEFAULT_ADVANCED = {
  cameraDistance: 30,
  sunAngle: 14,
  sunElevation: 62,
  sunStrength: 1.0,
  skyStrength: 1.05,
  shadowSoftness: 6,
  occlusion: 1.0,
  eyeGlow: 0.38,
  gradientCurve: 1.3,
};

const CAM_Y = 3.33;
const FRAME_UNITS = REF_H / 100;
const ROLL_CY = 2.95 - CAM_Y;
const HEAD_Y = 4.08;
const PIVOT_Y = 2.55;
const LOOK_Z = 7;
const BODY_SHARE = 0.28;
const HEAD_ROLL = -0.16;
const EYE_X = 0.62;
const EYE_UP = 0.46;
const EYE_DOWN = 0.2;
const BLINK_S = 0.17;
const HOP_CROUCH = 0.09;
const HOP_AIR = 0.46;
const LAND_S = 0.55;
const JOY_S = 0.95;
const DROP_S = 0.62;
const DROP_FROM = 9.5;
const ARM_REST = 0.28;
const WAVE_UP = 0.35;
const WAVE_HOLD = 1.4;
const WAVE_DOWN = 0.4;
const WAVE_RAISE = 2.0;
const WAVE_SWAY = 0.3;
const WAVE_HZ = 2.3;

const SKY = [0.456, 0.52, 0.541];
const SKY_UP = [0.03, 0.019, 0.011];
const SKY_SIDE = [0.01, 0.052, 0.081];
const SKY_AWAY = [-0.151, -0.124, -0.087];
const SUN = [0.293, 0.227, 0.17];

const DPR_CAP = 2;

export interface ClayRobotProps {
  colors?: Partial<typeof DEFAULT_COLORS>;
  shadow?: string;
  shadowDepth?: number;
  scale?: number;
  animate?: boolean;
  delay?: number;
  wave?: boolean;
  blink?: boolean;
  glance?: number;
  eyeGlow?: number;
  transparent?: boolean;
  followCursor?: boolean;
  followRef?: React.RefObject<HTMLDivElement | null>;
  style?: CSSProperties;
  className?: string;
}

const colorCache = new Map<string, [number, number, number]>();

function toRGB(input: string | undefined, fallback: string): [number, number, number] {
  const key = input || fallback;
  const hit = colorCache.get(key);
  if (hit) return hit;
  const s = key.trim();
  let out: [number, number, number] | null = null;
  const hex = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) {
      h = h
        .slice(0, 3)
        .split('')
        .map((c) => c + c)
        .join('');
    }
    out = [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  } else {
    const m = /rgba?\(([^)]+)\)/i.exec(s);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      if (p.length >= 3) out = [p[0] / 255, p[1] / 255, p[2] / 255];
    }
  }
  if (!out) out = key === fallback ? [0.5, 0.5, 0.5] : toRGB(fallback, fallback);
  colorCache.set(key, out);
  return out;
}

const lin = (c: number) => Math.pow(c, 2.2);
const CLAY_LIN = [0xee, 0xef, 0xeb].map((c) => lin(c / 255));

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uRes;
uniform float uS;
uniform vec2 uOff;
uniform vec2 uRoll;
uniform float uD;
uniform mat3 uW2S;
uniform float uScale;
uniform float uHop;
uniform vec2 uSq;
uniform mat3 uBody;
uniform mat3 uHead;
uniform vec4 uEye;
uniform vec3 uBoxMin;
uniform vec3 uBoxMax;
uniform vec3 uSun;
uniform vec3 uSunCol;
uniform vec3 uSky;
uniform vec3 uSkyUp;
uniform vec3 uSkySide;
uniform vec3 uSkyAway;
uniform float uSoft;
uniform float uAO;
uniform vec3 uBgTop;
uniform vec3 uBgBot;
uniform float uCurve;
uniform vec3 uShadowCol;
uniform float uShDepth;
uniform vec3 uClay;
uniform vec3 uVisor;
uniform vec3 uEyeCol;
uniform float uGlow;
uniform float uWalkX;
uniform vec2 uFeet;
uniform vec4 uArms;
uniform vec2 uArmExt;
uniform vec4 uBodyBox;
uniform int uSamples;
uniform float uTransparent;

out vec4 fragColor;

#define CAM_Y ${CAM_Y.toFixed(3)}
#define FRAME_UNITS ${FRAME_UNITS.toFixed(3)}
#define ROLL_CY ${ROLL_CY.toFixed(3)}
#define HEAD_C vec3(0.0, ${HEAD_Y.toFixed(3)}, 0.0)
#define PIVOT vec3(0.0, ${PIVOT_Y.toFixed(3)}, 0.0)

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }

float sdRR(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float sdRBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float sdEll(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float sdArc(vec2 p, vec2 sc, float ra, float rb) {
  p.x = abs(p.x);
  return ((sc.y * p.x > sc.x * p.y) ? length(p - sc * ra) : abs(length(p) - ra)) - rb;
}
float sdEll2(vec2 p, vec2 r) {
  float k0 = length(p / r);
  float k1 = max(length(p / (r * r)), 1e-4);
  return k0 * (k0 - 1.0) / k1;
}
float extrude(float d2, float z, float hz, float re) {
  vec2 w = vec2(d2 + re, abs(z) - hz + re);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - re;
}

vec2 head(vec3 p, bool fine) {
  float sh = extrude(sdEll2(p.xy, vec2(2.5, 2.3)), p.z, 0.95, 0.8);
  vec2 v = p.xy - vec2(0.0, -0.1);
  sh = smax(sh, -extrude(sdEll2(v, vec2(2.02, 1.8)), p.z - 0.95, 0.3, 0.05), 0.16);

  vec3 e = vec3(abs(p.x) - 2.6, p.y, p.z + 0.05);
  vec2 we = vec2(length(e.yz) - 0.42, abs(e.x) - 0.06);
  float ear = min(max(we.x, we.y), 0.0) + length(max(we, 0.0)) - 0.2;
  sh = smin(sh, ear, 0.05);
  if (!fine) return vec2(sh, 1.0);

  vec2 n = v / vec2(1.98, 1.76);
  float sz = p.z - 0.62 + 0.12 * dot(n, n);
  float scr = extrude(sdEll2(v, vec2(1.98, 1.76)), sz, 0.34, 0.17) * 0.9;
  return sh < scr ? vec2(sh, 1.0) : vec2(scr, 2.0);
}

#define SHOULDER vec3(1.017, 1.62, 0.05)

float body(vec3 p) {
  float lift = mix(uFeet.x, uFeet.y, smoothstep(-0.3, 0.3, p.x));
  vec3 q = p;
  q.y -= lift * (1.0 - smoothstep(0.0, 1.0, q.y));
  float d = sdRBox(q - vec3(0.0, 1.05, 0.0), vec3(0.99, 1.05, 0.72), 0.5);
  vec2 ta = vec2(abs(q.x), q.y + 0.06);
  float tri = max(dot(ta, vec2(0.33, 0.944)) - 0.3 * 0.944, -ta.y);
  d = smax(d, -max(tri, abs(q.z) - 1.4), 0.17);
  d *= 1.0 - 1.1 * max(uFeet.x, uFeet.y);

  vec2 arm = p.x > 0.0 ? uArms.zw : uArms.xy;
  float ext = p.x > 0.0 ? uArmExt.y : uArmExt.x;
  vec3 a = p;
  a.x = abs(a.x);
  a -= SHOULDER;
  float c1 = cos(arm.y), s1 = sin(arm.y);
  a.yz = mat2(c1, s1, -s1, c1) * a.yz;
  float c2 = cos(arm.x), s2 = sin(arm.x);
  a.xy = vec2(a.x * c2 + a.y * s2, -a.x * s2 + a.y * c2);
  a.y += 0.3 + 0.5 * ext;
  return smin(d, sdEll(a, vec3(0.24 - 0.03 * ext, 0.37 + 0.5 * ext, 0.25 - 0.03 * ext)), 0.06);
}

vec3 toBody(vec3 ps) {
  vec3 pr = ps;
  pr.x -= uWalkX;
  pr.y -= uHop;
  pr /= vec3(uSq.x, uSq.y, uSq.x);
  return uBody * pr;
}
vec3 toHead(vec3 pr) { return uHead * (pr - PIVOT) + PIVOT - HEAD_C; }

#define HEAD_B vec3(2.9, 2.32, 1.0)
#define BODY_C vec3(0.0, uBodyBox.x, 0.0)
#define BODY_B uBodyBox.yzw
#define REACH 1.5

vec2 sceneD(vec3 ps, bool fine) {
  float kq = min(uSq.x, uSq.y);
  vec3 pr = toBody(ps);
  vec3 ph = toHead(pr);
  float bh = sdBox(ph, HEAD_B) * kq;
  float bb = sdBox(pr - BODY_C, BODY_B) * kq;
  float far = min(bh, bb);
  if (far > REACH) return vec2(far, 1.0);
  vec2 res = vec2(1e5, 1.0);
  if (bh < bb) {
    res = head(ph, fine);
    res.x *= kq;
    if (bb < res.x) {
      float d = body(pr) * kq;
      if (d < res.x) res = vec2(d, 1.0);
    }
  } else {
    res = vec2(body(pr) * kq, 1.0);
    if (bh < res.x) {
      vec2 h = head(ph, fine);
      h.x *= kq;
      if (h.x < res.x) res = h;
    }
  }
  return res;
}

float mapD(vec3 p) { return sceneD(uW2S * p, true).x * uScale; }
float mapC(vec3 p) { return sceneD(uW2S * p, false).x * uScale; }

vec3 calcN(vec3 p, float d0, float e) {
  return normalize(vec3(
    mapD(p + vec3(e, 0.0, 0.0)),
    mapD(p + vec3(0.0, e, 0.0)),
    mapD(p + vec3(0.0, 0.0, e))) - d0);
}

vec2 boxT(vec3 ro, vec3 rd) {
  vec3 o = uW2S * ro;
  vec3 d = uW2S * rd;
  vec3 inv = 1.0 / d;
  vec3 t0 = (uBoxMin - o) * inv;
  vec3 t1 = (uBoxMax - o) * inv;
  vec3 lo = min(t0, t1), hi = max(t0, t1);
  return vec2(max(max(lo.x, lo.y), lo.z), min(min(hi.x, hi.y), hi.z));
}

vec2 slab(vec3 o, vec3 d, vec3 c, vec3 b) {
  vec3 inv = 1.0 / d;
  vec3 t0 = (c - b - o) * inv;
  vec3 t1 = (c + b - o) * inv;
  vec3 lo = min(t0, t1), hi = max(t0, t1);
  return vec2(max(max(lo.x, lo.y), lo.z), min(min(hi.x, hi.y), hi.z));
}
vec2 spanWith(vec2 s, vec2 b) {
  return b.y > max(b.x, 0.0) ? vec2(min(s.x, b.x), max(s.y, b.y)) : s;
}

float softShadow(vec3 ro, vec3 rd) {
  vec2 bt = boxT(ro, rd);
  if (bt.y <= max(bt.x, 0.0)) return 1.0;
  float t = max(bt.x, 0.03 * uScale);
  float res = 1.0;
  for (int i = 0; i < 20; i++) {
    float h = mapC(ro + rd * t);
    res = min(res, uSoft * h / t);
    t += clamp(h, 0.04 * uScale, 0.8 * uScale);
    if (res < 0.003 || t > bt.y) break;
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sc = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = (0.03 + 0.14 * float(i)) * uScale;
    occ += (h - mapD(p + n * h)) * sc;
    sc *= 0.72;
  }
  return mix(0.3, 1.0, clamp(1.0 - uAO * 1.5 * occ / uScale, 0.0, 1.0));
}

float skyVis(vec3 p, vec3 n) {
  vec3 dir = normalize(n + vec3(0.0, 1.0, 0.0));
  float occ = 0.0;
  for (int i = 0; i < 3; i++) {
    float h = (0.4 + 0.5 * float(i)) * uScale;
    occ += clamp(1.0 - mapC(p + dir * h) / h, 0.0, 1.0);
  }
  return 1.0 - uAO * 0.5 * occ / 3.0;
}

float eyeSD(vec2 p) {
  vec2 q = p - vec2(uEye.x, -0.5 + uEye.y);
  q.x = abs(q.x) - 0.5;
  float hy = max(0.4 * uEye.z, 0.03);
  float rect = sdRR(q, vec2(0.39, hy), min(0.13, hy));
  float arc = sdArc(q + vec2(0.0, 0.15), vec2(0.906, 0.423), 0.28, 0.07);
  return mix(rect, arc, uEye.w);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 ro = vec3(0.0, CAM_Y, uD);
  float pxk = FRAME_UNITS / (uS * uD);
  vec3 os = uW2S * ro;
  vec3 sqv = vec3(uSq.x, uSq.y, uSq.x);
  vec3 ob = uBody * ((os - vec3(uWalkX, uHop, 0.0)) / sqv);
  vec3 ohd = uHead * (ob - PIVOT) + PIVOT - HEAD_C;
  float kq = min(uSq.x, uSq.y);

  float v = 1.0 - gl_FragCoord.y / uRes.y;
  vec3 bg = mix(uBgTop, uBgBot, 1.0 - pow(1.0 - v, uCurve));

  vec4 acc = vec4(0.0);
  float cnt = 0.0;
  bool edge = false;
  vec4 colC = vec4(bg, 1.0 - uTransparent);
  vec4 colO = colC;
  bool hitC = false, haveO = false;
  float idC = 0.0, tWarm = 0.0;

  for (int s = 0; s < uSamples; s++) {
    if (s > 0 && !edge) break;
    float a = 0.4636 + float(s - 1) * 1.5708;
    vec2 off = s == 0 ? vec2(0.0) : 0.395 * vec2(cos(a), sin(a));
    vec2 fc = gl_FragCoord.xy + off - 0.5 * uRes - uOff;
    vec2 q = fc / uS * FRAME_UNITS - vec2(0.0, ROLL_CY);
    q = mat2(uRoll.x, uRoll.y, -uRoll.y, uRoll.x) * q + vec2(0.0, ROLL_CY);
    vec3 rd = normalize(vec3(q, -uD));
    float tf = rd.y < 0.0 ? -ro.y / rd.y : 1e9;

    vec3 ds = uW2S * rd;
    vec3 db = uBody * (ds / sqv);
    vec2 span = vec2(1e9, -1e9);
    span = spanWith(span, slab(ohd, uHead * db, vec3(0.0), HEAD_B + 0.02));
    span = spanWith(span, slab(ob, db, BODY_C, BODY_B + 0.02));
    bool hit = false;
    float t = max(max(span.x, 0.0), tWarm);
    float tEnd = min(span.y, tf);
    float hitAt = s == 0 ? 0.25 : 0.4;
    int steps = s == 0 ? 96 : 40;
    float rmin = 1e9, near = 1e9, prevR = 1e9;
    vec2 hitD = vec2(0.0, 1.0);
    if (tEnd > t) {
      float w = 1.4, lastD = 0.0, step = 0.0;
      for (int i = 0; i < 96; i++) {
        if (i >= steps) break;
        vec2 dd = sceneD(uW2S * (ro + rd * t), true);
        float d = dd.x * uScale;
        bool fail = w > 1.0 && d + lastD < step;
        if (fail) {
          step -= w * step;
          w = 1.0;
        } else {
          float fp = pxk * t;
          if (d < hitAt * fp) { hit = true; hitD = vec2(d, dd.y); break; }
          float r = d / fp;
          if (s == 0 && r < 1.5 && rmin >= 1.5) tWarm = t;
          rmin = min(rmin, r);
          if (r > prevR) near = min(near, prevR);
          prevR = r;
          step = d * w;
        }
        lastD = d;
        t += step;
        if (t > tEnd) break;
      }
      if (s == 0 && hit && rmin >= 1.5) tWarm = t;
    }

    bool same = s > 0 && hit == hitC && (!hit || abs(hitD.y - idC) < 0.5);
    vec4 col = same ? colC : colO;
    if (s == 0 || (!same && !haveO)) {
      vec3 rgb = bg;
      float alpha = 1.0 - uTransparent;
      vec3 n = vec3(0.0, 1.0, 0.0);
      vec3 p = ro + rd * t;
      vec3 pf = ro + rd * min(tf, 1e4);
      float ao = 1.0;
      float ndl = 0.0;
      if (hit) {
        n = calcN(p, hitD.x, max(pxk * t * 0.5, 0.0015 * uScale));
        ao = calcAO(p, n) * skyVis(p, n);
        ndl = dot(n, uSun);
      }
      bool wantSh = hit ? ndl > 0.03 : tf < 1e8;
      float sh = wantSh ? softShadow(hit ? p + n * 0.01 * uScale : pf, uSun) : (hit ? 0.0 : 1.0);
      if (hit) sh = mix(1.0, sh, uShDepth);

      if (hit) {
        float id = hitD.y;
        vec3 alb = id > 1.5 ? uVisor : uClay;
        vec2 sxz = normalize(uSun.xz + 1e-5);
        float side = dot(n.xz, sxz);
        vec3 lit = (uSky + uSkyUp * n.y + uSkySide * max(side, 0.0) + uSkyAway * max(-side, 0.0)) * ao
                 + uSunCol * max(ndl, 0.0) * sh;
        rgb = pow(max(alb * lit, 0.0), vec3(1.0 / 2.2));
        alpha = 1.0;
        if (id > 1.5 && id < 2.5) {
          vec3 ph = toHead(toBody(uW2S * p));
          float eD = eyeSD(ph.xy);
          float eW = 0.75 * pxk * t / (uScale * kq);
          float eye = 1.0 - smoothstep(-eW, eW, eD);
          float front = smoothstep(0.3, 0.5, ph.z);
          float halo = uGlow * exp(-max(eD, 0.0) * 7.0) * (1.0 - eye);
          rgb += uEyeCol * halo * 0.35 * front;
          rgb = mix(rgb, uEyeCol, eye * front);
        }
        if (s == 0) edge = near < 1.5 || dot(n, -rd) < 0.3;
      } else {
        if (tf < 1e8) {
          vec3 fs = uW2S * pf;
          vec3 m = clamp(fs, uBoxMin, uBoxMax);
          if (distance(fs.xz, m.xz) < 0.6) {
            float h = 0.3 * uScale;
            sh *= mix(0.55, 1.0, clamp(mapD(pf + vec3(0.0, h, 0.0)) / h, 0.0, 1.0));
          }
          float shAmt = (1.0 - sh) * uShDepth;
          if (uTransparent > 0.5) {
            float edgeFade = smoothstep(0.0, 0.16, gl_FragCoord.x / uRes.x) * smoothstep(1.0, 0.84, gl_FragCoord.x / uRes.x);
            rgb = uShadowCol;
            alpha = clamp(shAmt * edgeFade, 0.0, 0.42);
          } else {
            rgb = mix(uShadowCol, bg, 1.0 - shAmt);
            alpha = 1.0;
          }
        }
        if (s == 0) {
          if (tf <= span.y) rmin = min(rmin, mapD(pf) / (pxk * tf));
          edge = rmin < 1.5;
        }
      }
      // Premultiply RGB by alpha for clean WebGL compositing over any background
      col = vec4(rgb * alpha, alpha);
      if (s == 0) {
        colC = col;
        hitC = hit;
        idC = hitD.y;
      } else {
        colO = col;
        haveO = true;
      }
    }
    acc += col;
    cnt += 1.0;
  }
  vec4 outCol = acc / cnt;
  if (uTransparent < 0.5) {
    outCol.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  }
  fragColor = outCol;
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

type M3 = Float32Array;
function rotX(a: number, o: M3): M3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  o[0] = 1;
  o[1] = 0;
  o[2] = 0;
  o[3] = 0;
  o[4] = c;
  o[5] = -s;
  o[6] = 0;
  o[7] = s;
  o[8] = c;
  return o;
}
function rotY(a: number, o: M3): M3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  o[0] = c;
  o[1] = 0;
  o[2] = s;
  o[3] = 0;
  o[4] = 1;
  o[5] = 0;
  o[6] = -s;
  o[7] = 0;
  o[8] = c;
  return o;
}
function rotZ(a: number, o: M3): M3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  o[0] = c;
  o[1] = -s;
  o[2] = 0;
  o[3] = s;
  o[4] = c;
  o[5] = 0;
  o[6] = 0;
  o[7] = 0;
  o[8] = 1;
  return o;
}
function mul3(a: M3, b: M3, out: M3) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + c] =
        a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
    }
  }
}

interface Spring {
  x: number;
  v: number;
}
function stepSpring(s: Spring, target: number, T: number, dt: number) {
  const w = 5.8 / Math.max(T, 0.02);
  let left = dt;
  while (left > 0) {
    const h = Math.min(left, 0.004);
    const a = w * w * (target - s.x) - 2 * w * s.v;
    s.v += a * h;
    s.x += s.v * h;
    left -= h;
  }
}
const springBusy = (s: Spring, target: number) =>
  Math.abs(s.x - target) > 1e-4 || Math.abs(s.v) > 1e-3;

function makeRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hopPose(h: number, height: number) {
  if (h < HOP_CROUCH) {
    return {
      lift: 0,
      squash: 0.13 * Math.sin((Math.PI / 2) * (h / HOP_CROUCH)),
      done: false,
    };
  }
  const a = h - HOP_CROUCH;
  if (a < HOP_AIR) {
    const u = a / HOP_AIR;
    return {
      lift: 4 * height * u * (1 - u),
      squash: -0.09 * (1 - 2 * u) * (1 - 2 * u) + 0.13 * Math.max(0, 1 - a / 0.06),
      done: false,
    };
  }
  return landPose(a - HOP_AIR);
}
function landPose(l: number) {
  if (l > LAND_S) return { lift: 0, squash: 0, done: true };
  const env = Math.exp(-l * 7) * (1 - l / LAND_S);
  return { lift: 0, squash: 0.16 * env * Math.cos(l * 19), done: false };
}

export function ClayRobot({
  colors,
  shadow = DEFAULT_BACKGROUND.shadow,
  shadowDepth = DEFAULT_BACKGROUND.shadowDepth,
  scale = 112,
  animate = true,
  delay = 0.3,
  wave = true,
  blink = true,
  glance = 5,
  eyeGlow = DEFAULT_ADVANCED.eyeGlow,
  transparent = true,
  followCursor = false,
  followRef,
  style,
  className = '',
}: ClayRobotProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  const col = { ...DEFAULT_COLORS, ...colors };
  const live = {
    clay: col.clay,
    visor: col.visor,
    eyes: col.eyes,
    shadow,
    shadowDepth,
    scale,
    animate,
    delay,
    wave,
    blink,
    glance,
    eyeGlow,
    transparent,
    followCursor,
  };
  const propsRef = useRef(live);
  propsRef.current = live;
  const followRefLatest = useRef(followRef);
  followRefLatest.current = followRef;
  const wakeRef = useRef<() => void>(() => {});
  const propKey = `${col.clay}|${col.visor}|${col.eyes}|${shadow}|${shadowDepth}|${scale}|${eyeGlow}|${transparent}`;
  useEffect(() => {
    wakeRef.current();
  }, [propKey]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let disposed = false;
    let raf = 0;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    const uni: Record<string, WebGLUniformLocation | null> = {};

    let layoutW = 1;
    let layoutH = 1;
    let needResize = true;
    let onScreen = true;
    let pageVisible = true;
    let reduceMotion = false;

    let ptrX = 0;
    let ptrY = 0;
    let ptrNew = false;
    let ptrInPage = false;
    let ptrSeen = false;
    let touchUntil = 0;
    let scrolled = false;
    let ptrU = 0.5;
    let ptrV = 0.5;

    const yaw: Spring = { x: 0, v: 0 };
    const pitch: Spring = { x: 0, v: 0 };
    const bodyYaw: Spring = { x: 0, v: 0 };
    const eyeX: Spring = { x: 0, v: 0 };
    const eyeY: Spring = { x: 0, v: 0 };
    let tYaw = 0,
      tPitch = 0,
      tEyeX = 0,
      tEyeY = 0;
    let clock = 0;
    let hopAt = -1;
    let joyAt = -1;
    let blinkAt = -1;
    let nextBlink = 2.4;
    let nextGlance = 1.8;
    let glanceYaw = 0;
    let glancePitch = 0;
    let dropAt = -1;
    let dropDone = false;
    let waveAt = -1;
    let waveSide = 1;
    let greet = false;
    let lastActive = -1e9;
    let wasActive = false;
    const rand = makeRandom(0x5eed);

    // Cursor- and touch-following locomotion state (100% GPU translate3d, zero React re-renders)
    const isFineDesktop = () =>
      window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 640;
    let fineDesktop = isFineDesktop();
    let followEnabled = true;
    let posX = fineDesktop ? 20 : 12;
    let posY = fineDesktop ? Math.max(68, window.innerHeight - 84) : 64;
    let vx = 0;
    let vy = 0;
    let goalX = posX;
    let goalY = posY;
    let gait = 0;
    let walkAmt = 0;
    let lastFollowTransform = '';
    let hasTouchTarget = false;

    let lastTick = 0;
    let lastDraw = 0;
    let dirty = true;

    const mHead = new Float32Array(9);
    const mBody = new Float32Array(9);
    const mW2S = new Float32Array(9);
    const tmp = new Float32Array(9);
    const tA = new Float32Array(9);
    const tB = new Float32Array(9);

    function init(): boolean {
      const ctx = canvas!.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
      }) as WebGL2RenderingContext | null;
      if (!ctx) return false;
      gl = ctx;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      const prog = gl.createProgram();
      if (!prog) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.bindAttribLocation(prog, 0, 'aPos');
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      program = prog;
      gl.useProgram(prog);
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const names = [
        'uRes', 'uS', 'uOff', 'uRoll', 'uD', 'uW2S', 'uScale', 'uHop', 'uSq',
        'uBody', 'uHead', 'uEye', 'uBoxMin', 'uBoxMax', 'uSun', 'uSunCol', 'uSky',
        'uSkyUp', 'uSkySide', 'uSkyAway', 'uSoft', 'uAO', 'uBgTop', 'uBgBot', 'uCurve',
        'uShadowCol', 'uShDepth', 'uClay', 'uVisor', 'uEyeCol', 'uGlow', 'uSamples',
        'uWalkX', 'uFeet', 'uArms', 'uArmExt', 'uBodyBox', 'uTransparent',
      ];
      for (const n of names) uni[n] = gl.getUniformLocation(prog, n);
      needResize = true;
      dirty = true;
      return true;
    }

    function applySize() {
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const w = Math.max(1, Math.round(layoutW * dpr));
      const h = Math.max(1, Math.round(layoutH * dpr));
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
      }
      gl.viewport(0, 0, w, h);
      needResize = false;
    }

    function setAim(yawRaw: number, pitchRaw: number) {
      const maxYaw = (DEFAULT_RESPONSE.headTurn / 10) * 0.87;
      const maxPitch = maxYaw * 0.55;
      tYaw = maxYaw > 0 ? maxYaw * Math.tanh(yawRaw / maxYaw) : 0;
      tPitch = maxPitch > 0 ? maxPitch * Math.tanh(pitchRaw / maxPitch) : 0;
      const et = DEFAULT_RESPONSE.eyeTravel / 10;
      tEyeX = et * EYE_X * Math.tanh(yawRaw / 0.55);
      const py = Math.tanh(pitchRaw / 0.4);
      tEyeY = et * (py > 0 ? EYE_UP : EYE_DOWN) * py;
    }

    function aimAt(u: number, v: number) {
      const p = propsRef.current;
      const W = layoutW,
        H = layoutH;
      const S = Math.min(H, W / REF_ASPECT);
      const fx = u * W - W / 2;
      const fy = H / 2 - v * H;
      const qx = (fx / S) * FRAME_UNITS;
      const qy = (fy / S) * FRAME_UNITS;
      const D = DEFAULT_ADVANCED.cameraDistance;
      const len = Math.hypot(qx, qy, D);
      const dx = qx / len,
        dy = qy / len,
        dz = -D / len;
      const tt = (LOOK_Z - D) / dz;
      const k = p.scale / 100;
      const Tx = (dx * tt) / k;
      const Ty = (CAM_Y + dy * tt) / k;
      const Tz = (D + dz * tt) / k;
      const ox = Tx,
        oy = Ty - HEAD_Y,
        oz = Tz;
      const yawRaw = Math.atan2(ox, Math.max(oz, 0.5));
      const pitchRaw = Math.atan2(oy, Math.hypot(ox, oz));
      setAim(yawRaw, pitchRaw);
    }

    function startWave(side: number) {
      if (!propsRef.current.wave || reduceMotion || waveAt >= 0) return;
      waveAt = clock;
      waveSide = side >= 0 ? 1 : -1;
    }

    function waveUp(w: number) {
      const ease = (x: number) => x * x * (3 - 2 * x);
      if (w < WAVE_UP) return ease(w / WAVE_UP);
      if (w < WAVE_UP + WAVE_HOLD) return 1;
      if (w < WAVE_UP + WAVE_HOLD + WAVE_DOWN) {
        return 1 - ease((w - WAVE_UP - WAVE_HOLD) / WAVE_DOWN);
      }
      return 0;
    }

    function draw() {
      if (!gl || !program) return;
      const p = propsRef.current;
      if (needResize) applySize();
      const W = canvas!.width,
        H = canvas!.height;
      const bs = W / layoutW;
      const S = Math.min(layoutH, layoutW / REF_ASPECT) * bs;

      let lift = 0;
      let squash = 0;
      if (dropAt >= 0 && !dropDone) {
        const d = clock - dropAt;
        if (d < 0) lift = DROP_FROM;
        else if (d < DROP_S) {
          const u = d / DROP_S;
          lift = DROP_FROM * (1 - u * u);
          squash = -0.08 * u;
        } else {
          const lp = landPose(d - DROP_S);
          squash = lp.squash;
          if (lp.done) dropDone = true;
        }
      }
      const hopH = (DEFAULT_RESPONSE.hop / 10) * 1.45;
      if (hopAt >= 0) {
        const hp = hopPose(clock - hopAt, hopH);
        lift += hp.lift;
        squash += hp.squash;
        if (hp.done) hopAt = -1;
      }
      let joy = 0;
      if (joyAt >= 0) {
        const j = clock - joyAt;
        joy = j < 0.08 ? j / 0.08 : j < JOY_S ? 1 : Math.max(0, 1 - (j - JOY_S) / 0.15);
        if (j > JOY_S + 0.15) joyAt = -1;
      }

      let armL = ARM_REST,
        armR = ARM_REST;
      let swingL = 0,
        swingR = 0;
      let extL = 0,
        extR = 0;
      // Waddle gait tied directly to actual movement speed
      const gs = Math.sin(gait);
      lift += walkAmt * 0.06 * Math.abs(gs);
      const roll = -walkAmt * 0.08 * gs;
      const liftL = walkAmt * 0.17 * Math.max(0, gs);
      const liftR = walkAmt * 0.17 * Math.max(0, -gs);
      swingL = walkAmt * 0.5 * gs;
      swingR = -swingL;

      if (waveAt >= 0) {
        const w = clock - waveAt;
        const up = waveUp(w);
        const sway = WAVE_SWAY * up * up * Math.sin((w - WAVE_UP) * Math.PI * 2 * WAVE_HZ);
        const raise = ARM_REST + (WAVE_RAISE - ARM_REST) * up + sway;
        if (waveSide > 0) {
          armR = raise;
          swingR *= 1 - up;
          extR = up;
        } else {
          armL = raise;
          swingL *= 1 - up;
          extL = up;
        }
        joy = Math.max(joy, up);
        if (w > WAVE_UP + WAVE_HOLD + WAVE_DOWN) waveAt = -1;
      }

      let open = 1;
      if (blinkAt >= 0) {
        const b = (clock - blinkAt) / BLINK_S;
        if (b >= 1) blinkAt = -1;
        else open = 1 - 0.94 * Math.sin(Math.PI * b);
      }
      if (dropAt >= 0 && !dropDone && clock - dropAt < DROP_S + 0.1) open = 0.12;

      const k = p.scale / 100;
      rotX(0, mW2S);
      for (let i = 0; i < 9; i++) mW2S[i] /= k;
      const hy = yaw.x - bodyYaw.x;
      mul3(rotY(hy, tA), rotX(-pitch.x, tB), tmp);
      mul3(tmp, rotZ(HEAD_ROLL * hy, tA), mHead);
      mul3(rotY(bodyYaw.x, tA), rotZ(roll, tB), mBody);

      const az = (DEFAULT_ADVANCED.sunAngle * Math.PI) / 180;
      const el = (DEFAULT_ADVANCED.sunElevation * Math.PI) / 180;
      const sunX = Math.sin(az) * Math.cos(el);
      const sunY = Math.sin(el);
      const sunZ = Math.cos(az) * Math.cos(el);

      const bgTop = toRGB(DEFAULT_BACKGROUND.top, DEFAULT_BACKGROUND.top);
      const bgBot = toRGB(DEFAULT_BACKGROUND.bottom, DEFAULT_BACKGROUND.bottom);
      const shc = toRGB(p.shadow, DEFAULT_BACKGROUND.shadow);
      const clay = toRGB(p.clay, DEFAULT_COLORS.clay);
      const visor = toRGB(p.visor, DEFAULT_COLORS.visor);
      const eyes = toRGB(p.eyes, DEFAULT_COLORS.eyes);
      const ss = DEFAULT_ADVANCED.sunStrength;
      const sk = DEFAULT_ADVANCED.skyStrength;

      const g = gl;
      g.useProgram(program);
      g.uniform2f(uni.uRes, W, H);
      g.uniform1f(uni.uS, S);
      g.uniform2f(uni.uOff, 0, 0);
      g.uniform2f(uni.uRoll, 1, 0);
      g.uniform1f(uni.uD, DEFAULT_ADVANCED.cameraDistance);
      g.uniformMatrix3fv(uni.uW2S, false, mW2S);
      g.uniform1f(uni.uScale, k);
      g.uniform1f(uni.uHop, lift);
      const sq = Math.max(-0.3, Math.min(0.4, squash));
      g.uniform2f(uni.uSq, 1 + sq * 0.5, 1 - sq);
      g.uniformMatrix3fv(uni.uBody, false, mBody);
      g.uniformMatrix3fv(uni.uHead, false, mHead);
      g.uniform4f(uni.uEye, eyeX.x, eyeY.x, open, joy);
      g.uniform3f(uni.uBoxMin, -3.25, -0.05, -2.7);
      g.uniform3f(uni.uBoxMax, 3.25, 6.55 + lift + Math.max(0, -sq) * 6, 2.7);
      g.uniform3f(uni.uSun, sunX, sunY, sunZ);
      g.uniform3f(uni.uSunCol, SUN[0] * ss, SUN[1] * ss, SUN[2] * ss);
      g.uniform3f(uni.uSky, SKY[0] * sk, SKY[1] * sk, SKY[2] * sk);
      g.uniform3f(uni.uSkyUp, SKY_UP[0] * sk, SKY_UP[1] * sk, SKY_UP[2] * sk);
      g.uniform3f(uni.uSkySide, SKY_SIDE[0] * sk, SKY_SIDE[1] * sk, SKY_SIDE[2] * sk);
      g.uniform3f(uni.uSkyAway, SKY_AWAY[0] * sk, SKY_AWAY[1] * sk, SKY_AWAY[2] * sk);
      g.uniform1f(uni.uSoft, DEFAULT_ADVANCED.shadowSoftness);
      g.uniform1f(uni.uAO, DEFAULT_ADVANCED.occlusion);
      g.uniform3f(uni.uBgTop, bgTop[0], bgTop[1], bgTop[2]);
      g.uniform3f(uni.uBgBot, bgBot[0], bgBot[1], bgBot[2]);
      g.uniform1f(uni.uCurve, DEFAULT_ADVANCED.gradientCurve);
      g.uniform3f(uni.uShadowCol, shc[0], shc[1], shc[2]);
      g.uniform1f(uni.uShDepth, Math.max(0, Math.min(100, p.shadowDepth)) / 100);
      g.uniform3f(
        uni.uClay,
        lin(clay[0]) / CLAY_LIN[0],
        lin(clay[1]) / CLAY_LIN[1],
        lin(clay[2]) / CLAY_LIN[2]
      );
      g.uniform3f(
        uni.uVisor,
        lin(visor[0]) / CLAY_LIN[0],
        lin(visor[1]) / CLAY_LIN[1],
        lin(visor[2]) / CLAY_LIN[2]
      );
      g.uniform3f(uni.uEyeCol, eyes[0], eyes[1], eyes[2]);
      g.uniform1f(uni.uGlow, p.eyeGlow);
      g.uniform1f(uni.uWalkX, 0);
      g.uniform2f(uni.uFeet, liftL, liftR);
      g.uniform4f(uni.uArms, armL, swingL, armR, swingR);
      g.uniform2f(uni.uArmExt, extL, extR);
      if (extL + extR > 0) g.uniform4f(uni.uBodyBox, 1.48, 3.0, 1.55, 0.9);
      else g.uniform4f(uni.uBodyBox, 1.05, 1.45, 1.12, 0.85);
      g.uniform1i(uni.uSamples, 5);
      g.uniform1f(uni.uTransparent, p.transparent ? 1.0 : 0.0);

      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }

    function wake() {
      dirty = true;
    }
    wakeRef.current = wake;

    function loop(now: number) {
      if (disposed) return;
      raf = requestAnimationFrame(loop);
      const tickGap = lastTick ? now - lastTick : 16.7;
      lastTick = now;
      if (!onScreen || !pageVisible) {
        lastDraw = 0;
        return;
      }

      const p = propsRef.current;
      const dt = Math.min(tickGap / 1000, 0.05);
      clock += dt;
      const rm = reduceMotion;

      if (dropAt < 0 && !dropDone) {
        if (p.animate && !rm) {
          dropAt = clock + Math.max(0, p.delay);
          greet = true;
        } else dropDone = true;
      }
      if (greet && dropDone) {
        greet = false;
        startWave(1);
      }

      const active = ptrInPage || clock < touchUntil;
      const canFollow = p.followCursor && followEnabled && !rm;
      const follower = followRefLatest.current?.current;

      // Update cursor- and touch-follow goal position (sits softly beside pointer/tap, never blocks clicking)
      if (canFollow && follower) {
        const maxX = Math.max(10, window.innerWidth - layoutW - 10);
        const maxY = Math.max(60, window.innerHeight - layoutH - 12);
        if (fineDesktop) {
          if (active && ptrSeen) {
            const preferRight = ptrX + 26 + layoutW <= window.innerWidth - 12;
            goalX = Math.max(12, Math.min(maxX, preferRight ? ptrX + 26 : ptrX - layoutW - 22));
            goalY = Math.max(66, Math.min(maxY, ptrY + 20));
          } else if (clock - lastActive > 6) {
            // Rest gently in the bottom-left corner when cursor leaves window
            goalX = 20;
            goalY = maxY;
          }
        } else if (hasTouchTarget) {
          // Mobile/touch: walk to the exact tapped spot and wait calmly there
          goalX = Math.max(10, Math.min(maxX, goalX));
          goalY = Math.max(60, Math.min(maxY, goalY));
        }
        const errX = goalX - posX;
        const errY = goalY - posY;
        const moving =
          Math.abs(errX) > 0.6 ||
          Math.abs(errY) > 0.6 ||
          Math.hypot(vx, vy) > 2;

        if (moving) {
          const damp = Math.min(1, dt * (fineDesktop ? 3.8 : 2.8));
          const gain = fineDesktop ? 1.9 : 1.05;
          vx += (errX * gain - vx) * damp;
          vy += (errY * gain - vy) * damp;
          const spd = Math.hypot(vx, vy);
          const maxSpd = fineDesktop ? 125 : 62;
          if (spd > maxSpd) {
            vx = (vx / spd) * maxSpd;
            vy = (vy / spd) * maxSpd;
          }
          posX = Math.max(8, Math.min(maxX + 4, posX + vx * dt));
          posY = Math.max(60, Math.min(maxY + 4, posY + vy * dt));
          const curSpd = Math.hypot(vx, vy);
          gait = (gait + (curSpd * dt) / (fineDesktop ? 8 : 9)) % (Math.PI * 2);
          const targetWalk = Math.min(1, curSpd / (fineDesktop ? 48 : 30));
          walkAmt += (targetWalk - walkAmt) * Math.min(1, dt * 7);
        } else {
          posX = goalX;
          posY = goalY;
          vx = 0;
          vy = 0;
          walkAmt += (0 - walkAmt) * Math.min(1, dt * 10);
          if (walkAmt < 0.01) walkAmt = 0;
        }

        const ft = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
        if (ft !== lastFollowTransform) {
          lastFollowTransform = ft;
          follower.style.transform = ft;
        }
      }

      if (active && ptrSeen) {
        if (canFollow && follower) {
          // Compute exact relative angle from robot center to cursor tip
          ptrU = (ptrX - posX) / Math.max(1, layoutW);
          ptrV = (ptrY - posY) / Math.max(1, layoutH);
          aimAt(ptrU, ptrV);
        } else {
          if ((ptrNew || scrolled) && ptrSeen) {
            const r = host!.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              ptrU = (ptrX - r.left) / r.width;
              ptrV = (ptrY - r.top) / r.height;
            }
            ptrNew = false;
            scrolled = false;
          }
          aimAt(ptrU, ptrV);
        }
        nextGlance = clock + 2.5;
        if (!wasActive && clock - lastActive > 5 && dropDone) startWave(1);
        lastActive = clock;
      } else if (p.glance > 0 && !rm) {
        if (clock >= nextGlance) {
          const home = rand() < 0.3;
          glanceYaw = home ? 0 : (rand() * 2 - 1) * 0.5;
          glancePitch = home ? 0 : (rand() * 1.1 - 0.4) * 0.3;
          nextGlance = clock + (1.4 + rand() * 2.6) * (10 / (4 + p.glance * 1.2));
        }
        setAim(glanceYaw, glancePitch);
      } else {
        setAim(0, 0);
      }
      wasActive = active && ptrSeen;

      if (p.blink && !rm) {
        if (blinkAt < 0 && clock >= nextBlink) {
          blinkAt = clock;
          nextBlink = clock + (rand() < 0.2 ? 0.28 : 2.2 + rand() * 3.6);
        }
      } else {
        blinkAt = -1;
      }

      const walkTurn = Math.abs(vx) > 6 ? Math.sign(vx) * 0.42 * walkAmt : 0;
      const faceT = tYaw * BODY_SHARE + walkTurn;
      const busy =
        dirty ||
        springBusy(yaw, tYaw) ||
        springBusy(pitch, tPitch) ||
        springBusy(bodyYaw, faceT) ||
        walkAmt > 0.01 ||
        Math.hypot(vx, vy) > 2 ||
        waveAt >= 0 ||
        springBusy(eyeX, tEyeX) ||
        springBusy(eyeY, tEyeY) ||
        hopAt >= 0 ||
        joyAt >= 0 ||
        blinkAt >= 0 ||
        (dropAt >= 0 && !dropDone);

      if (!busy) {
        lastDraw = 0;
        return;
      }

      const sdt = lastDraw ? Math.min((now - lastDraw) / 1000, 0.05) : 1 / 60;
      const T = 0.5 - (DEFAULT_RESPONSE.followSpeed / 10) * 0.42;
      if (rm) {
        yaw.x = tYaw;
        pitch.x = tPitch;
        bodyYaw.x = faceT;
        eyeX.x = tEyeX;
        eyeY.x = tEyeY;
        yaw.v = pitch.v = bodyYaw.v = eyeX.v = eyeY.v = 0;
      } else {
        stepSpring(yaw, tYaw, T, sdt);
        stepSpring(pitch, tPitch, T, sdt);
        stepSpring(bodyYaw, faceT, T * 1.7, sdt);
        stepSpring(eyeX, tEyeX, T * 0.45, sdt);
        stepSpring(eyeY, tEyeY, T * 0.45, sdt);
      }

      draw();
      dirty = false;
      lastDraw = now;
    }

    if (!init()) {
      setFailed(true);
      return;
    }

    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      layoutW = Math.max(1, e.contentRect.width);
      layoutH = Math.max(1, e.contentRect.height);
      fineDesktop = isFineDesktop();
      followEnabled = true;
      const maxX = Math.max(10, window.innerWidth - layoutW - 10);
      const maxY = Math.max(60, window.innerHeight - layoutH - 12);
      posX = Math.max(10, Math.min(maxX, posX));
      posY = Math.max(60, Math.min(maxY, posY));
      goalX = Math.max(10, Math.min(maxX, goalX));
      goalY = Math.max(60, Math.min(maxY, goalY));
      needResize = true;
      wake();
    });
    ro.observe(host);
    layoutW = Math.max(1, host.clientWidth);
    layoutH = Math.max(1, host.clientHeight);

    const onVisibility = () => {
      pageVisible = document.visibilityState !== 'hidden';
      if (pageVisible) wake();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = mq.matches;
    const onMQ = (ev: MediaQueryListEvent) => {
      reduceMotion = ev.matches;
      wake();
    };
    mq.addEventListener('change', onMQ);

    const record = (e: PointerEvent) => {
      if (e.clientX === ptrX && e.clientY === ptrY && ptrSeen) return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      ptrSeen = true;
      ptrNew = true;
      if (e.pointerType === 'touch') touchUntil = clock + 1.5;
    };
    const onWinMove = (e: PointerEvent) => {
      ptrInPage = true;
      record(e);
    };
    const onDocLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) ptrInPage = false;
    };
    const onBlur = () => {
      ptrInPage = false;
    };
    const onDown = (e: PointerEvent) => {
      ptrInPage = true;
      record(e);
      if (e.pointerType === 'touch') {
        touchUntil = clock + 2.5;
      }
      // On mobile / touch (or coarse pointers), walk smoothly right to where the user tapped
      if (!fineDesktop) {
        const maxX = Math.max(10, window.innerWidth - layoutW - 10);
        const maxY = Math.max(60, window.innerHeight - layoutH - 12);
        goalX = Math.max(10, Math.min(maxX, e.clientX - layoutW / 2));
        goalY = Math.max(60, Math.min(maxY, e.clientY - layoutH * 0.72));
        hasTouchTarget = true;
        wake();
      }
      if (reduceMotion || (dropAt >= 0 && !dropDone)) return;
      // Trigger hop when tapping directly on the robot without blocking clicks behind it
      const hitX = propsRef.current.followCursor && followEnabled ? posX : host!.getBoundingClientRect().left;
      const hitY = propsRef.current.followCursor && followEnabled ? posY : host!.getBoundingClientRect().top;
      const inside =
        e.clientX >= hitX &&
        e.clientX <= hitX + layoutW &&
        e.clientY >= hitY &&
        e.clientY <= hitY + layoutH;
      if (!inside) return;
      const h = hopAt >= 0 ? clock - hopAt : 1e9;
      if (h > HOP_CROUCH + HOP_AIR) hopAt = clock;
      joyAt = clock;
    };
    const onScroll = () => {
      scrolled = true;
    };

    window.addEventListener('pointermove', onWinMove, { passive: true });
    document.addEventListener('mouseout', onDocLeave);
    window.addEventListener('blur', onBlur);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    const onLost = (ev: Event) => {
      ev.preventDefault();
      cancelAnimationFrame(raf);
      gl = null;
      program = null;
    };
    const onRestored = () => {
      if (disposed) return;
      lastTick = 0;
      lastDraw = 0;
      if (init()) raf = requestAnimationFrame(loop);
      else setFailed(true);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    // Seed initial position cleanly on both desktop and mobile so there is zero jump
    const seedFollower = followRefLatest.current?.current;
    if (propsRef.current.followCursor && followEnabled && seedFollower) {
      const initX = fineDesktop ? 20 : 12;
      const initY = fineDesktop ? Math.max(66, window.innerHeight - (host.clientHeight || 68) - 16) : 64;
      posX = initX;
      posY = initY;
      goalX = posX;
      goalY = posY;
      seedFollower.style.left = '0px';
      seedFollower.style.top = '0px';
      seedFollower.style.bottom = 'auto';
      lastFollowTransform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
      seedFollower.style.transform = lastFollowTransform;
    }

    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      wakeRef.current = () => {};
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      mq.removeEventListener('change', onMQ);
      window.removeEventListener('pointermove', onWinMove);
      document.removeEventListener('mouseout', onDocLeave);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  if (failed) return null;

  return (
    <div
      ref={hostRef}
      data-no-ripple
      role="img"
      aria-label="Tiny clay robot that watches your cursor"
      title="Tap me!"
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        aspectRatio: `${REF_W} / ${REF_H}`,
        cursor: 'pointer',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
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
        }}
      />
    </div>
  );
}

/**
 * Tiny monochrome ClayRobot companion that follows the cursor smoothly across
 * the screen on desktop (with stepping waddle gait and 100% click-through) and
 * sits neatly in the top-left corner on touch devices.
 */
export function ClayRobotCompanion() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const wrapRef = useRef<HTMLDivElement>(null);

  // Aesthetic matte porcelain (dark mode) & soft cool-stone studio clay (light mode)
  const palette = isDark
    ? {
        colors: { clay: '#E4E4EA', visor: '#131318', eyes: '#C4F7EC' },
        shadow: '#000000',
        shadowDepth: 36,
        eyeGlow: 0.42,
      }
    : {
        colors: { clay: '#B9BFC8', visor: '#2A303C', eyes: '#C4F7EC' },
        shadow: '#6B7280',
        shadowDepth: 24,
        eyeGlow: 0.45,
      };

  return (
    <div
      ref={wrapRef}
      aria-hidden="false"
      className="pointer-events-none fixed left-2 top-[62px] z-[65] h-[48px] w-[64px] sm:bottom-3.5 sm:left-4 sm:top-auto sm:h-[64px] sm:w-[84px] lg:h-[68px] lg:w-[90px]"
    >
      <ClayRobot
        colors={palette.colors}
        shadow={palette.shadow}
        shadowDepth={palette.shadowDepth}
        eyeGlow={palette.eyeGlow}
        scale={114}
        animate
        delay={0.5}
        wave
        blink
        glance={5}
        transparent
        followCursor
        followRef={wrapRef}
      />
    </div>
  );
}

export default ClayRobot;
