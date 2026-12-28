import { useEffect, useRef } from 'react';

interface CountUpNumberProps {
  /** Formatted string such as "04", "14", "45", or "Java 21". */
  value: string;
  /** Duration in milliseconds for the count-up roll. */
  duration?: number;
  /** Optional delay in milliseconds after entering viewport. */
  delay?: number;
  /** Easing exponent (lower = steadier pace for small numbers). */
  easePower?: number;
  className?: string;
}

/** Splits "Java 21" into { prefix: "Java ", target: 21, pad: 2, suffix: "" }. */
function parseStatValue(value: string) {
  const m = value.match(/^(.*?)(\d+)(.*)$/);
  if (!m) return null;
  const [, prefix, digits, suffix] = m;
  return {
    prefix,
    target: parseInt(digits, 10),
    pad: digits.length > 1 && digits.startsWith('0') ? digits.length : 0,
    suffix,
  };
}

function formatNumber(n: number, pad: number) {
  return pad > 0 ? String(n).padStart(pad, '0') : String(n);
}

/** Smoothly counts numbers from 0 to target every time the element enters view. */
export function CountUpNumber({
  value,
  duration = 1300,
  delay = 180,
  easePower = 3.6,
  className = '',
}: CountUpNumberProps) {
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const parsed = parseStatValue(value);
    if (!parsed) {
      el.textContent = value;
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      el.textContent = value;
      return;
    }

    let raf = 0;
    let timer = 0;
    let lastText = '';
    let wasVisible = false;

    const setText = (next: string) => {
      if (next !== lastText) {
        el.textContent = next;
        lastText = next;
      }
    };

    const run = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      setText(`${parsed.prefix}${formatNumber(0, parsed.pad)}${parsed.suffix}`);

      timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          // Smooth exponential-cubic deceleration matching the reference count-up feel
          const eased = 1 - Math.pow(1 - t, easePower);
          const current = Math.round(parsed.target * eased);
          setText(`${parsed.prefix}${formatNumber(current, parsed.pad)}${parsed.suffix}`);
          if (t < 1) {
            raf = requestAnimationFrame(tick);
          } else {
            setText(value);
          }
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        if (nowVisible && !wasVisible) {
          run();
        } else if (!nowVisible && wasVisible) {
          cancelAnimationFrame(raf);
          window.clearTimeout(timer);
          setText(`${parsed.prefix}${formatNumber(0, parsed.pad)}${parsed.suffix}`);
        }
        wasVisible = nowVisible;
      },
      { threshold: 0 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [value, duration, delay, easePower]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {value}
    </span>
  );
}
