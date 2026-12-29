import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { NAV_LINKS, PROFILE, RESUMES } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { smoothScrollTo } from './SmoothScroll';

const SILK_EASE = [0.16, 1, 0.3, 1] as const;

function WaveLabel({ text }: { text: string }) {
  return (
    <span className="inline-flex">
      {Array.from(text).map((char, i) => (
        <span
          key={i}
          style={{ transitionDelay: `${Math.min(i, 14) * 16}ms` }}
          className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[2.5px]"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const pctRef = useRef<HTMLSpanElement>(null);
  const pillWrapRef = useRef<HTMLDivElement>(null);

  // Zero-re-render live scroll percentage & active section tracker (cached layout bounds)
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    let raf = 0;
    let docHeight = 0;
    let vh = window.innerHeight;
    let maxScroll = 1;
    let lastPct = '';
    let sections: { id: string; top: number; bottom: number }[] = [];

    const measure = () => {
      vh = window.innerHeight;
      docHeight = document.documentElement.scrollHeight;
      maxScroll = Math.max(1, docHeight - vh);
      sections = ids.map((id) => {
        const el = document.getElementById(id);
        if (!el) return { id, top: Infinity, bottom: Infinity };
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        return { id, top, bottom: top + rect.height };
      });
    };

    const update = () => {
      raf = 0;
      const scrollY = window.scrollY;

      // Update % pill text directly (skips React re-render entirely during scroll)
      const pct = Math.max(0, Math.min(100, Math.round((scrollY / maxScroll) * 100)));
      const nextPct = `${pct}%`;
      if (pctRef.current && nextPct !== lastPct) {
        lastPct = nextPct;
        pctRef.current.textContent = nextPct;
      }

      const first = sections[0];
      if (!first || !Number.isFinite(first.top)) {
        setActiveSection('');
        return;
      }
      if (scrollY < 140 || first.top - scrollY > vh * 0.68) {
        setActiveSection('');
        return;
      }
      if (scrollY > 0 && scrollY + vh >= docHeight - 64) {
        setActiveSection(ids[ids.length - 1]);
        return;
      }

      const probe = scrollY + vh * 0.5;
      let current = ids[0];
      for (const s of sections) {
        if (s.top <= probe && s.bottom > probe) {
          current = s.id;
          break;
        }
        if (s.top <= probe) {
          current = s.id;
        }
      }
      setActiveSection(current);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.documentElement);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Close menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (pillWrapRef.current && target && !pillWrapRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const id = href.slice(1);
    const dest = id === 'top' ? null : document.getElementById(id);
    setMenuOpen(false);
    if (id === 'top') {
      smoothScrollTo(0);
      return;
    }
    if (dest) {
      const top = Math.max(0, dest.getBoundingClientRect().top + window.scrollY - 56);
      smoothScrollTo(top);
    }
  };

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  return (
    <>
      {/* Minimal corner wordmark (compact RC on narrow mobile so center pill has generous room) */}
      <a
        href="#top"
        onClick={(e) => handleNavClick(e, '#top')}
        className="fixed left-4 top-4 z-[60] inline-flex h-[34px] items-center rounded-full px-1 text-[13.5px] font-medium tracking-[-0.02em] text-[var(--ink)] transition-opacity duration-300 hover:opacity-65 sm:left-6 sm:top-[18px] sm:text-[14px] lg:left-10"
        aria-label="Rudra Chaudhari — back to top"
      >
        <span className="sm:hidden font-semibold tracking-[-0.03em]">RC</span>
        <span className="hidden sm:inline">Rudra Chaudhari</span>
      </a>

      {/* Floating Dynamic-Island Expanding Navigation Pill (centered) */}
      <div
        ref={pillWrapRef}
        className="fixed left-1/2 top-3 z-[60] -translate-x-1/2 sm:top-3.5"
      >
        <div
          style={{ borderRadius: menuOpen ? 24 : 21 }}
          className={`relative overflow-hidden transition-[width,padding,border-color,box-shadow,border-radius] duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen
              ? isDark
                ? 'w-[min(276px,calc(100vw-24px))] max-h-[calc(100svh-28px)] overflow-y-auto border border-white/10 bg-[#17171d] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.58)] sm:w-[272px] lg:w-[280px]'
                : 'w-[min(276px,calc(100vw-24px))] max-h-[calc(100svh-28px)] overflow-y-auto border border-black/[0.06] bg-[#e1e1e3] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.16)] sm:w-[272px] lg:w-[280px]'
              : 'w-[184px] border border-transparent bg-transparent p-0 shadow-none sm:w-[202px]'
          }`}
        >
          {/* Compact Pill Header Bar (Menu/Close + Theme Icon + Live Scroll %) */}
          <div
            className={`flex h-[42px] w-full items-center justify-between gap-2 rounded-full pl-3.5 pr-1.5 transition-[background-color,color,box-shadow] duration-[540ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isDark
                ? 'bg-[#f4f4f6] text-[#0d0d10] shadow-[0_8px_28px_rgba(0,0,0,0.45)]'
                : 'bg-[#0d0d10] text-white shadow-[0_8px_28px_rgba(0,0,0,0.16)]'
            }`}
          >
            {/* Morphing Two-Line Hamburger <-> X Trigger */}
            <button
              type="button"
              data-no-ripple
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="floating-island-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="group inline-flex h-[32px] items-center gap-2.5 pr-1 text-[13px] font-medium tracking-[-0.01em] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.95] cursor-pointer touch-manipulation focus-visible:outline-offset-2"
            >
              <span className="relative flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
                <span
                  className={`absolute h-[1.5px] w-3.5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    menuOpen ? 'translate-y-0 rotate-45' : '-translate-y-[3px] rotate-0'
                  }`}
                />
                <span
                  className={`absolute h-[1.5px] w-3.5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    menuOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[3px] rotate-0'
                  }`}
                />
              </span>
              <span className="relative inline-grid overflow-hidden">
                <span
                  className={`col-start-1 row-start-1 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    menuOpen ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                  }`}
                >
                  Menu
                </span>
                <span
                  className={`col-start-1 row-start-1 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                  }`}
                >
                  Close
                </span>
              </span>
            </button>

            <div className="flex items-center gap-1.5">
              {/* Theme Switch Icon (Moon/Sun) */}
              <button
                type="button"
                data-no-ripple
                onClick={handleThemeToggle}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className={`inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border transition-colors duration-300 cursor-pointer ${
                  isDark
                    ? 'border-black/15 text-[#0d0d10]/80 hover:bg-black/10 hover:text-[#0d0d10]'
                    : 'border-white/20 text-white/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                {isDark ? (
                  <Sun className="h-[13.5px] w-[13.5px]" strokeWidth={1.85} />
                ) : (
                  <Moon className="h-[13.5px] w-[13.5px]" strokeWidth={1.85} />
                )}
              </button>

              {/* Live Scroll Percentage Badge */}
              <span
                ref={pctRef}
                aria-label="Page scroll progress"
                className={`inline-flex h-[30px] min-w-[46px] items-center justify-center rounded-full border px-2 font-mono text-[11px] font-medium tabular-nums ${
                  isDark
                    ? 'border-black/12 bg-black/[0.06] text-[#0d0d10]'
                    : 'border-white/20 bg-white/[0.1] text-white'
                }`}
              >
                0%
              </span>
            </div>
          </div>

          {/* Expandable Menu Card Body */}
          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.nav
                id="floating-island-menu"
                aria-label="Site navigation"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.66, ease: SILK_EASE }}
                className="overflow-hidden"
              >
                <div className="px-3 pb-3 pt-4">
                  {/* Primary Sections */}
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.06, duration: 0.44, ease: SILK_EASE }}
                    className={`mb-2 text-[10.5px] font-medium tracking-[0.04em] ${
                      isDark ? 'text-white/40' : 'text-black/40'
                    }`}
                  >
                    Menu
                  </motion.p>
                  <ul className="flex flex-col gap-0.5">
                    {NAV_LINKS.map((link, i) => {
                      const isActive = activeSection === link.href.slice(1);
                      return (
                        <motion.li
                          key={link.href}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{
                            delay: 0.08 + i * 0.055,
                            duration: 0.56,
                            ease: SILK_EASE,
                          }}
                        >
                          <a
                            href={link.href}
                            onClick={(e) => handleNavClick(e, link.href)}
                            className={`group flex items-center justify-between py-1 text-[20px] font-medium leading-[1.32] tracking-[-0.025em] transition-colors duration-250 ${
                              isActive
                                ? isDark
                                  ? 'text-white'
                                  : 'text-[#0d0d10]'
                                : isDark
                                  ? 'text-white/75 hover:text-white'
                                  : 'text-[#1d1d1f]/80 hover:text-[#0d0d10]'
                            }`}
                          >
                            <WaveLabel text={link.label} />
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isDark ? 'bg-white' : 'bg-[#0d0d10]'
                                }`}
                              />
                            )}
                          </a>
                        </motion.li>
                      );
                    })}
                  </ul>

                  {/* Resources */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ delay: 0.28, duration: 0.52, ease: SILK_EASE }}
                  >
                  <div
                    className={`my-3.5 border-t ${
                      isDark ? 'border-white/10' : 'border-black/10'
                    }`}
                  />
                  <p
                    className={`mb-2 text-[10.5px] font-medium tracking-[0.04em] ${
                      isDark ? 'text-white/40' : 'text-black/40'
                    }`}
                  >
                    Resources
                  </p>
                  <ul className="flex flex-col gap-1">
                    <li>
                      <a
                        href={RESUMES.en.pdfUrl}
                        download={RESUMES.en.downloadName}
                        onClick={() => setMenuOpen(false)}
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="Resume (English)" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={RESUMES.jp.pdfUrl}
                        download={RESUMES.jp.downloadName}
                        onClick={() => setMenuOpen(false)}
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="Resume (日本語)" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        onClick={() => setMenuOpen(false)}
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="Send Email" />
                      </a>
                    </li>
                  </ul>
                  </motion.div>

                  {/* Social */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ delay: 0.38, duration: 0.52, ease: SILK_EASE }}
                  >
                  <div
                    className={`my-3.5 border-t ${
                      isDark ? 'border-white/10' : 'border-black/10'
                    }`}
                  />
                  <p
                    className={`mb-2 text-[10.5px] font-medium tracking-[0.04em] ${
                      isDark ? 'text-white/40' : 'text-black/40'
                    }`}
                  >
                    Social media
                  </p>
                  <ul className="flex flex-col gap-1">
                    <li>
                      <a
                        href={PROFILE.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="GitHub" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="LinkedIn" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={PROFILE.leetcode}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex text-[13px] font-medium transition-colors duration-200 ${
                          isDark
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#1d1d1f]/75 hover:text-[#0d0d10]'
                        }`}
                      >
                        <WaveLabel text="LeetCode" />
                      </a>
                    </li>
                  </ul>
                  </motion.div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
