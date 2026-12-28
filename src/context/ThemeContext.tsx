import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { InkBleedOverlay, type Theme } from '../gl/inkOverlay';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyThemeToDom(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('rudra_theme', next);
  } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', next === 'dark' ? '#0b0b0f' : '#ffffff');
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<InkBleedOverlay | null>(null);
  const themeRef = useRef<Theme>(theme);
  const busyRef = useRef(false);

  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const overlay = new InkBleedOverlay(canvas);
    overlayRef.current = overlay;
    return () => {
      overlay.destroy();
      overlayRef.current = null;
    };
  }, []);

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    const current = themeRef.current;
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const overlay = overlayRef.current;

    const pt = origin ?? { x: window.innerWidth - 44, y: 120 };

    const commit = () => {
      themeRef.current = next;
      applyThemeToDom(next);
      setTheme(next);
    };

    if (!overlay || !overlay.available || reduced || busyRef.current) {
      // Graceful CSS cross-fade fallback
      const root = document.documentElement;
      if (!reduced) root.classList.add('theme-fade');
      commit();
      if (!reduced) {
        window.setTimeout(() => root.classList.remove('theme-fade'), 500);
      }
      return;
    }

    busyRef.current = true;
    overlay.run(
      next,
      pt,
      () => {
        commit();
      },
      () => {
        busyRef.current = false;
      }
    );
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 90,
          pointerEvents: 'none',
          display: 'none',
        }}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
