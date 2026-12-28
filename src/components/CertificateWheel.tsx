import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { CertificateItem } from '../data/portfolioData';

const CARD_COUNT = 34;
const CARD_W = 152;
const CARD_H = 216; // Larger editorial proportion so landscape certificates read clearly
const PIVOT_DEAL = 540;
const PIVOT_LIFT = 924;
const RADIUS_DEAL = 620;
const RADIUS_LIFT = 1120; // 2*pi*1120/34 = 207px spacing vs 205px card width at 1.35x lift
const DEAL_DURATION_MS = 3600;
const LIFT_DURATION_MS = 2600;
const DRIFT_DEG_PER_SEC = -4.5; // gentle calm rotation matching -28deg opening turn
const VISIBLE_ARC_DEG = 100;
const VELOCITY_PAUSE_MS = 80;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** Evaluates CSS cubic-bezier(x1, y1, x2, y2) with Newton-Raphson refinement. */
function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      const d = slopeX(t);
      if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sampleY(clamp01(t));
  };
}

const liftEase = makeCubicBezier(0.5, 0, 0.15, 1);

export interface CertificateWheelProps {
  certificates: CertificateItem[];
  onSelect: (cert: CertificateItem) => void;
  filterKey: string;
  className?: string;
}

/**
 * 34-card CSS 3D Certificate Wheel:
 *  - Deal (~2.6s linear): cards deal symmetrically outward from top, sweeping +70deg left
 *    while rising from below and flipping 180deg -> 0deg from ink monogram backs.
 *  - Lift (~1.9s cubic-bezier(.5,0,.15,1)): cards grow 35%, radius 580->1010,
 *    pivot 500->814, scene tips rotateX(12deg) & scales 1.14x, opening turn -28deg
 *    flowing directly into -7deg/s continuous drift.
 *  - Sky backdrop fades in behind; opaque cloud bank rises in front of lower half.
 */
export function CertificateWheel({
  certificates,
  onSelect,
  filterKey,
  className = '',
}: CertificateWheelProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const cloudsRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const [loadProgress, setLoadProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'deal' | 'lift' | 'ready'>('loading');
  const [activeIdx, setActiveIdx] = useState(0);

  // Fill 34 wheel slots by cycling verified certificates (zero fake items).
  const slots = useMemo(() => {
    if (!certificates.length) return [];
    return Array.from({ length: CARD_COUNT }, (_, i) => {
      const home = (i * 360) / CARD_COUNT;
      const order = Math.abs(wrap180(home)) / 180; // 0 = top, 1 = bottom
      return {
        slotIndex: i,
        home,
        order,
        cert: certificates[i % certificates.length],
      };
    });
  }, [certificates]);

  // Mutable animation state inside one rAF loop (zero React re-renders per frame).
  const stateRef = useRef({
    deal: 0,
    liftRaw: 0,
    lift: 0,
    assetsReady: false,
    started: false,
    escaped: false,
    reduced: false,
    userAngle: 0,
    targetAngle: 0,
    driftAngle: 0,
    velocity: 0,
    dragDist: 0,
    dragging: false,
    lastPointerX: 0,
    lastPointerTime: 0,
    lastMoveDeltaTime: 0,
    lastActiveIdx: -1,
    lastPhase: 'loading' as 'loading' | 'deal' | 'lift' | 'ready',
    fitScale: 0.62,
  });

  // Skip/escape entrance instantly.
  const finishEntrance = useCallback(() => {
    const s = stateRef.current;
    s.deal = 1;
    s.liftRaw = 1;
    s.lift = 1;
    s.assetsReady = true;
    s.started = true;
    s.escaped = true;
    setLoadProgress(100);
    setPhase('ready');
  }, []);

  // Replay entrance on demand.
  const replayEntrance = useCallback(() => {
    const s = stateRef.current;
    if (s.reduced) return;
    s.deal = 0;
    s.liftRaw = 0;
    s.lift = 0;
    s.driftAngle = 0;
    s.targetAngle = 0;
    s.userAngle = 0;
    s.velocity = 0;
    s.escaped = false;
    s.started = true;
    setPhase('deal');
  }, []);

  const stepBy = useCallback((dir: 1 | -1) => {
    const step = 360 / CARD_COUNT;
    stateRef.current.targetAngle -= dir * step;
  }, []);

  // Decode every unique certificate thumbnail before dealing (prevents mid-flight pop-in).
  useEffect(() => {
    let cancelled = false;
    const uniqueUrls = Array.from(new Set(certificates.map((c) => c.thumbUrl)));
    const s = stateRef.current;
    s.assetsReady = false;

    if (!uniqueUrls.length) {
      s.assetsReady = true;
      setLoadProgress(100);
      return;
    }

    let done = 0;
    const markOne = () => {
      if (cancelled) return;
      done += 1;
      setLoadProgress(Math.round((done / uniqueUrls.length) * 100));
      if (done >= uniqueUrls.length) {
        s.assetsReady = true;
      }
    };

    uniqueUrls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().then(markOne, markOne);
      } else {
        img.onload = markOne;
        img.onerror = markOne;
      }
    });

    // Safety cap so a stalled asset never locks the reveal.
    const timeout = window.setTimeout(() => {
      if (!cancelled && !s.assetsReady) {
        s.assetsReady = true;
        setLoadProgress(100);
      }
    }, 3500);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [certificates]);

  // Reset gently when switching category filter after entrance.
  useEffect(() => {
    const s = stateRef.current;
    if (s.lastPhase === 'ready' || s.escaped) {
      s.targetAngle = 0;
      s.userAngle = 0;
      s.velocity = 0;
      s.driftAngle = 0;
    }
  }, [filterKey]);

  // Escape & Tab end entrance instantly (accessibility requirement).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (s.deal >= 1 && s.liftRaw >= 1) return;
      if (e.key === 'Escape' || e.key === 'Tab') {
        finishEntrance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishEntrance]);

  // Main single-rAF animation & gesture loop with last-written style cache.
  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const sky = skyRef.current;
    const clouds = cloudsRef.current;
    const hud = hudRef.current;
    if (!stage || !scene) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const s = stateRef.current;
    s.reduced = mq.matches;

    if (s.reduced) {
      s.deal = 1;
      s.liftRaw = 1;
      s.lift = 1;
      s.assetsReady = true;
      s.started = true;
      s.escaped = true;
      setLoadProgress(100);
      setPhase('ready');
    }

    // Style caches — skip DOM writes when nothing changed.
    const lastTransform = new Array<string>(CARD_COUNT).fill('');
    const lastVis = new Array<string>(CARD_COUNT).fill('');
    const lastZ = new Array<string>(CARD_COUNT).fill('');
    let lastSceneTransform = '';
    let lastSkyOpacity = '';
    let lastCloudTransform = '';
    let lastCloudOpacity = '';
    let lastHudOpacity = '';

    let stageVisible = false;
    let wasVisible = false;

    const resetForReplay = () => {
      s.deal = 0;
      s.liftRaw = 0;
      s.lift = 0;
      s.driftAngle = 0;
      s.targetAngle = 0;
      s.userAngle = 0;
      s.velocity = 0;
      s.dragging = false;
      s.escaped = false;
      s.started = false;
      s.lastPhase = s.assetsReady ? 'deal' : 'loading';
      lastTransform.fill('');
      lastVis.fill('');
      lastZ.fill('');
      lastSceneTransform = '';
      lastSkyOpacity = '';
      lastCloudTransform = '';
      lastCloudOpacity = '';
      lastHudOpacity = '';
      if (sky) sky.style.opacity = '0';
      if (clouds) {
        clouds.style.opacity = '0';
        clouds.style.transform = 'translate3d(0, 58%, 0)';
      }
      if (hud) hud.style.opacity = '0';
      setPhase(s.assetsReady ? 'deal' : 'loading');
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        stageVisible = nowVisible;

        if (!s.reduced) {
          if (nowVisible && !wasVisible) {
            // Re-entered from above or below: always start Deal -> Lift fresh from frame 0.
            resetForReplay();
          } else if (!nowVisible && wasVisible) {
            // Completely exited viewport: reset silently so next entry never flashes settled state.
            resetForReplay();
          }
        }

        wasVisible = nowVisible;
        if (stageVisible && !raf) {
          lastNow = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0 }
    );
    io.observe(stage);

    const measureFit = () => {
      const h = stage.clientHeight || 560;
      // Size to frame height so the bigger lifted cards clear the top edge cleanly.
      s.fitScale = Math.min(1, h / 820);
    };
    measureFit();
    const ro = new ResizeObserver(measureFit);
    ro.observe(stage);

    let raf = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      if (!stageVisible) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Start deal once visible & images decoded.
      if (!s.started && !s.escaped && stageVisible && s.assetsReady) {
        s.started = true;
        s.lastPhase = 'deal';
        setPhase('deal');
      }

      // Advance DEAL (~2.6s linear)
      if (s.started && !s.escaped && s.deal < 1) {
        s.deal = Math.min(1, s.deal + (dt * 1000) / DEAL_DURATION_MS);
        if (s.deal >= 1 && s.assetsReady && s.lastPhase !== 'lift') {
          s.lastPhase = 'lift';
          setPhase('lift');
        }
      }

      // Advance LIFT (~1.9s cubic-bezier(.5, 0, .15, 1)) only after deal & assets ready.
      if (s.deal >= 1 && s.assetsReady && !s.escaped && s.liftRaw < 1) {
        s.liftRaw = Math.min(1, s.liftRaw + (dt * 1000) / LIFT_DURATION_MS);
        s.lift = liftEase(s.liftRaw);
        if (s.liftRaw >= 1 && s.lastPhase !== 'ready') {
          s.lastPhase = 'ready';
          setPhase('ready');
        }
      }

      // Continuous auto-drift (-7deg/s scaled by lift so it ramps in seamlessly).
      if (!s.reduced && !s.dragging && s.lift > 0) {
        s.driftAngle += DRIFT_DEG_PER_SEC * s.lift * dt;
      }

      // Release inertia decay (velocity *= exp(-dt * 3.2))
      if (!s.dragging && Math.abs(s.velocity) > 0.05) {
        s.targetAngle += s.velocity * dt;
        s.velocity *= Math.exp(-dt * 3.2);
      } else if (!s.dragging) {
        s.velocity = 0;
      }

      // Exponential follow toward target angle: 1 - exp(-dt * 9)
      const follow = 1 - Math.exp(-dt * 9);
      s.userAngle += (s.targetAngle - s.userAngle) * follow;

      const lift = s.lift;
      const deal = s.deal;
      const radius = lerp(RADIUS_DEAL, RADIUS_LIFT, lift);
      const pivotY = lerp(PIVOT_DEAL, PIVOT_LIFT, lift);
      const liftCardScale = 1 + 0.35 * lift;
      const openTurn = -28 * lift;
      const totalRotation = openTurn + s.driftAngle + s.userAngle;

      // Scene transform: tilt back 12deg around X, scale up 14%, fitted cleanly to frame.
      const sceneScale = s.fitScale * (1 + 0.14 * lift);
      const sceneTilt = 12 * lift;
      const sceneT = `rotateX(${sceneTilt.toFixed(3)}deg) scale(${sceneScale.toFixed(4)})`;
      if (sceneT !== lastSceneTransform) {
        scene.style.transform = sceneT;
        lastSceneTransform = sceneT;
      }

      // World: sky fades in behind; opaque cloud bank rises in front of lower half.
      if (sky) {
        const skyOp = lift.toFixed(3);
        if (skyOp !== lastSkyOpacity) {
          sky.style.opacity = skyOp;
          lastSkyOpacity = skyOp;
        }
      }
      if (clouds) {
        const cloudY = ((1 - lift) * 58).toFixed(2);
        const cloudT = `translate3d(0, ${cloudY}%, 0)`;
        if (cloudT !== lastCloudTransform) {
          clouds.style.transform = cloudT;
          lastCloudTransform = cloudT;
        }
        const cloudOp = clamp01(lift * 1.4).toFixed(3);
        if (cloudOp !== lastCloudOpacity) {
          clouds.style.opacity = cloudOp;
          lastCloudOpacity = cloudOp;
        }
      }
      if (hud) {
        // Controls & active card label fade in ~1s into the lift.
        const hudOp = clamp01((lift - 0.32) / 0.5).toFixed(3);
        if (hudOp !== lastHudOpacity) {
          hud.style.opacity = hudOp;
          lastHudOpacity = hudOp;
        }
      }

      // Pose all 34 cards (single transform per card, exact specified order).
      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < slots.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const slot = slots[i];
        const rawP = (deal - slot.order * 0.6) / 0.4;
        const p = s.reduced || s.escaped ? 1 : easeOutCubic(clamp01(rawP));

        const cardAngle = slot.home + (1 - p) * 70 + totalRotation;
        const rel = wrap180(cardAngle);
        const absRel = Math.abs(rel);

        if (absRel < closestDist) {
          closestDist = absRel;
          closestIdx = i;
        }

        // Cull cards outside ±100deg of the top so zero wrap-around seam ever appears.
        const vis = absRel > VISIBLE_ARC_DEG ? 'hidden' : 'visible';
        if (vis !== lastVis[i]) {
          el.style.visibility = vis;
          lastVis[i] = vis;
        }
        if (vis === 'hidden') continue;

        const dist = p * radius;
        const lowY = (1 - p) * 140;
        const flip = (1 - p) * 180;
        const scale = (0.7 + 0.3 * p) * liftCardScale;
        // Small negative z proportional to distance from top so center card overlaps symmetrically.
        const depth = -absRel * 0.65;

        const transform =
          `translate3d(0px, ${(pivotY + lowY).toFixed(2)}px, ${depth.toFixed(2)}px) ` +
          `rotateZ(${cardAngle.toFixed(3)}deg) ` +
          `translate3d(0px, ${(-dist).toFixed(2)}px, 0px) ` +
          `rotateY(${flip.toFixed(2)}deg) ` +
          `scale(${scale.toFixed(4)})`;

        if (transform !== lastTransform[i]) {
          el.style.transform = transform;
          lastTransform[i] = transform;
        }

        const z = String(Math.round(200 - absRel));
        if (z !== lastZ[i]) {
          el.style.zIndex = z;
          lastZ[i] = z;
        }
      }

      if (closestIdx !== s.lastActiveIdx && slots[closestIdx]) {
        s.lastActiveIdx = closestIdx;
        setActiveIdx(closestIdx);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [slots]);

  // Pointer drag/swipe handlers — never tilt cards, ignore stale velocity (>80ms pause).
  const capturedRef = useRef<number | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = stateRef.current;
    s.dragging = true;
    s.dragDist = 0;
    s.velocity = 0;
    s.lastPointerX = e.clientX;
    s.lastPointerTime = performance.now();
    s.lastMoveDeltaTime = s.lastPointerTime;
    capturedRef.current = null;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lastPointerX;
    const dtSec = Math.max(0.001, (now - s.lastPointerTime) / 1000);
    s.dragDist += Math.abs(dx);

    // Only capture pointer once drag passes threshold so normal <a> clicks still fire.
    if (s.dragDist > 4 && capturedRef.current === null) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
        capturedRef.current = e.pointerId;
      } catch {}
    }

    const degPerPx = 0.085;
    const deltaDeg = dx * degPerPx;
    s.targetAngle += deltaDeg;

    const instVel = deltaDeg / dtSec;
    s.velocity = s.velocity * 0.5 + instVel * 0.5;
    s.lastPointerX = e.clientX;
    s.lastPointerTime = now;
    if (Math.abs(dx) > 0.4) {
      s.lastMoveDeltaTime = now;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    const pauseMs = performance.now() - s.lastMoveDeltaTime;
    if (pauseMs > VELOCITY_PAUSE_MS) {
      s.velocity = 0;
    } else {
      s.velocity = Math.max(-180, Math.min(180, s.velocity));
    }
    if (capturedRef.current !== null) {
      try {
        e.currentTarget.releasePointerCapture(capturedRef.current);
      } catch {}
      capturedRef.current = null;
    }
  };

  // Horizontal wheel gesture moves wheel without hijacking normal vertical page scrolling.
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      e.preventDefault();
      stateRef.current.targetAngle -= e.deltaX * 0.14;
    }
  };

  const activeCert = slots[activeIdx]?.cert ?? certificates[0];
  const isAnimating = phase === 'loading' || phase === 'deal' || phase === 'lift';

  return (
    <div className="relative">
      {/* Main Hero Wheel Stage — sized to frame so lifted wheel clears top edge */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        role="region"
        aria-roledescription="carousel"
        aria-label="Interactive certificate wheel"
        className={`relative w-full overflow-hidden rounded-2xl border border-[var(--rule)] touch-pan-y select-none cursor-grab active:cursor-grabbing ${className}`}
        style={{
          perspective: 1400,
          backgroundColor: 'var(--wheel-bg)',
        }}
      >
        {/* Painted Sky Backdrop — fades in behind wheel as lift starts */}
        <div
          ref={skyRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0,
            background: 'var(--wheel-sky)',
          }}
        />

        {/* 3D Wheel Scene (pivot centered inside stage) */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            ref={sceneRef}
            style={{
              position: 'relative',
              width: 0,
              height: 0,
              transformStyle: 'preserve-3d',
              transformOrigin: 'center center',
            }}
          >
            {slots.map((slot, i) => (
              <a
                key={`${filterKey}-${i}-${slot.cert.id}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                href={slot.cert.pdfUrl}
                aria-label={`${slot.cert.title} — ${slot.cert.issuer} (${slot.cert.date}). Click to inspect PDF.`}
                onClick={(e) => {
                  if (stateRef.current.dragDist > 6) {
                    e.preventDefault();
                    return;
                  }
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                    e.preventDefault();
                    onSelect(slot.cert);
                  }
                }}
                draggable={false}
                className="pointer-events-auto group block focus-visible:outline-none"
                style={{
                  position: 'absolute',
                  width: CARD_W,
                  height: CARD_H,
                  left: -CARD_W / 2,
                  top: -CARD_H / 2,
                  transformStyle: 'preserve-3d',
                  visibility: 'hidden',
                  willChange: 'transform',
                }}
              >
                {/* Front Face: Real Certificate Preview */}
                <div
                  className="absolute inset-0 flex flex-col overflow-hidden rounded-[12px] border p-1.5 shadow-[0_14px_32px_rgba(0,0,0,0.22)] transition-colors"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    backgroundColor: 'var(--wheel-card-bg)',
                    borderColor: 'var(--wheel-card-border)',
                  }}
                >
                  <div className="flex w-full aspect-[4/3] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-white p-0.5">
                    <img
                      src={slot.cert.thumbUrl}
                      alt=""
                      draggable={false}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-1 flex-col justify-between px-0.5 pb-0.5">
                    <p
                      className="line-clamp-3 text-[10.5px] font-semibold leading-[1.22] tracking-[-0.015em]"
                      style={{ color: 'var(--ink)' }}
                    >
                      {slot.cert.title}
                    </p>
                    <p
                      className="mt-1 truncate font-mono text-[7px] uppercase tracking-[0.08em]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {slot.cert.issuer}
                    </p>
                  </div>
                </div>

                {/* Back Face: Deep Ink Panel with Serif Monogram (visible during flip!) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex flex-col items-center justify-between rounded-[12px] border p-3 shadow-[0_14px_32px_rgba(0,0,0,0.3)]"
                  style={{
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    backgroundColor: '#18181b',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <span className="font-mono text-[6.5px] uppercase tracking-[0.22em] text-white/40">
                    Verified
                  </span>
                  <span className="font-serif italic text-[36px] leading-none tracking-[-0.03em] text-white/90">
                    RC
                  </span>
                  <span className="font-mono text-[6.5px] uppercase tracking-[0.16em] text-white/35">
                    {String((i % certificates.length) + 1).padStart(2, '0')}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Fully Opaque Cloud Bank — wheel rises cleanly out of it (never shows through!) */}
        <div
          ref={cloudsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
          style={{
            height: '32%',
            opacity: 0,
            transform: 'translate3d(0, 58%, 0)',
          }}
        >
          <svg
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
            className="h-full w-full block"
          >
            {/* Back opaque puff ridge */}
            <path
              d="M0,150 C110,100 210,95 310,132 C410,75 545,68 650,120 C750,62 900,68 995,128 C1105,78 1255,75 1360,128 C1400,120 1425,118 1440,126 L1440,280 L0,280 Z"
              style={{ fill: 'var(--wheel-cloud-back)' }}
            />
            {/* Front fully opaque cloud bank matching card surface */}
            <path
              d="M0,185 C95,135 215,138 305,175 C410,118 530,118 625,168 C745,114 885,116 985,170 C1095,122 1235,124 1335,170 C1385,158 1420,156 1440,166 L1440,280 L0,280 Z"
              style={{ fill: 'var(--wheel-cloud-front)' }}
            />
          </svg>
        </div>

        {/* Loader Counter + Skip Button during Deal/Lift */}
        {isAnimating && (
          <div className="absolute inset-x-0 top-4 z-30 flex items-center justify-between px-4 sm:px-6">
            <span className="rounded-full border border-[var(--rule)] bg-[var(--bg-card)]/90 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] backdrop-blur-sm tabular-nums">
              {phase === 'loading'
                ? `Loading ${loadProgress}%`
                : phase === 'deal'
                  ? `Dealing · ${loadProgress}%`
                  : 'Lifting'}
            </span>
            <button
              type="button"
              onClick={finishEntrance}
              className="inline-flex min-h-[34px] items-center rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)]/95 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink)] backdrop-blur-sm cursor-pointer"
            >
              Skip
            </button>
          </div>
        )}

        {/* Active Credential HUD & Controls (fades in ~1s into lift) */}
        <div
          ref={hudRef}
          className="absolute inset-x-0 bottom-0 z-30 flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-5"
          style={{ opacity: 0 }}
        >
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
              {String((activeIdx % certificates.length) + 1).padStart(2, '0')} /{' '}
              {String(certificates.length).padStart(2, '0')} · {activeCert?.issuer} ·{' '}
              {activeCert?.date}
            </p>
            <p className="mt-0.5 truncate text-[15px] font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-[17px]">
              {activeCert?.title}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--bg-card)]/95 p-0.5 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous certificate"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next certificate"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {!stateRef.current.reduced && phase === 'ready' && (
              <button
                type="button"
                onClick={replayEntrance}
                aria-label="Replay wheel deal animation"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)]/95 px-2.5 sm:px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] backdrop-blur-sm cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}

            {activeCert && (
              <button
                type="button"
                onClick={() => onSelect(activeCert)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-3.5 sm:px-4 py-1.5 text-[12.5px] font-medium text-[var(--accent-btn-fg)] cursor-pointer whitespace-nowrap"
              >
                Inspect PDF
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
