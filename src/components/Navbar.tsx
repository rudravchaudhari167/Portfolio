import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_LINKS, PROFILE, RESUMES } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { smoothScrollTo } from './SmoothScroll';

const SILK_EASE = [0.16, 1, 0.3, 1] as const;
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Crisp tactile scramble-highlight hover effect for monospace social links. */
function ScrambleLink({
  label,
  href,
  onClick,
  lightSurface,
}: {
  label: string;
  href: string;
  onClick?: () => void;
  lightSurface?: boolean;
}) {
  const [display, setDisplay] = useState(label);
  const rafRef = useRef(0);

  const startScramble = () => {
    cancelAnimationFrame(rafRef.current);
    const totalFrames = 14;
    let frame = 0;

    const tick = () => {
      frame += 1;
      const resolved = Math.floor((frame / totalFrames) * label.length);
      let next = '';
      for (let i = 0; i < label.length; i++) {
        if (i < resolved || label[i] === ' ') {
          next += label[i];
        } else {
          next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      setDisplay(next);
      if (frame < totalFrames) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(label);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    cancelAnimationFrame(rafRef.current);
    setDisplay(label);
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      onMouseEnter={startScramble}
      onMouseLeave={reset}
      className={`inline-block w-fit rounded-[2px] px-1 py-0.5 -ml-1 font-mono text-[11.5px] uppercase tracking-[0.14em] transition-colors duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        lightSurface
          ? 'text-[#111114]/65 hover:bg-[#111114] hover:text-white'
          : 'text-white/60 hover:bg-white hover:text-[#111114]'
      }`}
    >
      {display}
    </a>
  );
}

/** 5-dot plus/cross icon that smoothly rotates 45deg into an X when open. */
function DotCrossIcon({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-[18px] w-[18px] items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        open ? 'rotate-45' : 'rotate-0'
      }`}
    >
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <rect x="6.5" y="1" width="2" height="2" rx="0.4" fill="currentColor" />
        <rect x="6.5" y="12" width="2" height="2" rx="0.4" fill="currentColor" />
        <rect x="1" y="6.5" width="2" height="2" rx="0.4" fill="currentColor" />
        <rect x="12" y="6.5" width="2" height="2" rx="0.4" fill="currentColor" />
        <rect x="6.5" y="6.5" width="2" height="2" rx="0.4" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Navbar({
  open: controlledOpen,
  onOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [internalOpen, setInternalOpen] = useState(false);
  const menuOpen = controlledOpen ?? internalOpen;
  const setMenuOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof val === 'function' ? val(menuOpen) : val;
    if (onOpenChange) onOpenChange(next);
    else setInternalOpen(next);
  };
  const [activeSection, setActiveSection] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Cached active-section tracker (zero layout reads per scroll tick)
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    let raf = 0;
    let docHeight = 0;
    let vh = window.innerHeight;
    let sections: { id: string; top: number; bottom: number }[] = [];

    const measure = () => {
      vh = window.innerHeight;
      docHeight = document.documentElement.scrollHeight;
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

  // Lock background scroll & close on Escape while drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Monochrome editorial inversion: dark drawer on light mode, warm matte obsidian drawer on dark mode
  const drawerLight = false; // Crisp architectural obsidian drawer reads ultra-editorial in both modes

  return (
    <>
      {/* Minimal Corner Brand (top-left) */}
      <a
        href="#top"
        onClick={(e) => handleNavClick(e, '#top')}
        className={`fixed left-4 top-4 z-[65] inline-flex h-[36px] items-center rounded-full px-1 font-mono text-[12px] font-medium uppercase tracking-[0.14em] transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-65 sm:left-6 sm:top-5 lg:left-10 ${
          menuOpen ? 'text-white/90 md:text-white' : 'text-[var(--ink)]'
        }`}
        aria-label="Rudra Chaudhari — back to top"
      >
        <span className="sm:hidden">RC</span>
        <span className="hidden sm:inline">Rudra Chaudhari</span>
      </a>

      {/* Minimal Top-Right Menu / Close Trigger (shifted left of PullCordSwitch) */}
      <button
        type="button"
        data-no-ripple
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-controls="split-editorial-drawer"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className={`fixed right-14 top-4 z-[65] inline-flex h-[36px] items-center gap-2 rounded-full px-2 text-[13.5px] font-medium tracking-[-0.01em] transition-[color,opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-70 active:scale-[0.95] cursor-pointer touch-manipulation sm:right-20 sm:top-5 lg:right-24 ${
          menuOpen ? 'text-white' : 'text-[var(--ink)]'
        }`}
      >
        <span className="relative inline-grid overflow-hidden">
          <span
            className={`col-start-1 row-start-1 transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              menuOpen ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            Menu
          </span>
          <span
            className={`col-start-1 row-start-1 transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
            }`}
          >
            Close
          </span>
        </span>
        <DotCrossIcon open={menuOpen} />
      </button>

      {/* Split-Screen Right Editorial Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[60] flex justify-end">
            {/* Soft dimmed backdrop on the left half (click anywhere to close) */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: SILK_EASE }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-black/45 cursor-pointer"
            />

            {/* Right Half-Screen Architectural Panel */}
            <motion.aside
              id="split-editorial-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: '100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.68, ease: SILK_EASE }}
              className={`relative z-10 flex h-full w-full flex-col justify-between px-8 pb-7 pt-24 sm:px-14 md:w-[52vw] md:max-w-[740px] lg:w-[50vw] lg:px-20 ${
                isDark
                  ? 'border-l border-white/10 bg-[#111115] text-white shadow-[-30px_0_80px_rgba(0,0,0,0.55)]'
                  : 'bg-[#121211] text-white shadow-[-30px_0_80px_rgba(0,0,0,0.28)]'
              }`}
            >
              {/* Centered Primary Links with Masked Baseline Reveal */}
              <div className="flex flex-1 flex-col justify-center">
                <nav aria-label="Primary drawer navigation">
                  <ul
                    className="flex flex-col gap-1 sm:gap-1.5"
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {NAV_LINKS.map((link, i) => {
                      const isActive = activeSection === link.href.slice(1);
                      const isHighlighted =
                        hoveredIdx === i || (hoveredIdx === null && isActive);
                      const isDimmed = hoveredIdx !== null && hoveredIdx !== i;

                      return (
                        <li
                          key={link.href}
                          className="overflow-hidden py-0.5"
                        >
                          <motion.div
                            initial={{ y: '112%' }}
                            animate={{ y: '0%' }}
                            exit={{ y: '112%' }}
                            transition={{
                              duration: 0.62,
                              delay: 0.1 + i * 0.055,
                              ease: SILK_EASE,
                            }}
                          >
                            <a
                              href={link.href}
                              onClick={(e) => handleNavClick(e, link.href)}
                              onMouseEnter={() => setHoveredIdx(i)}
                              onFocus={() => setHoveredIdx(i)}
                              onBlur={() => setHoveredIdx(null)}
                              className="group relative inline-flex items-center gap-4 text-[clamp(2.25rem,4.6vw,3.85rem)] font-medium leading-[1.08] tracking-[-0.035em] transition-colors duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]"
                              style={{
                                color: isHighlighted
                                  ? '#ffffff'
                                  : isDimmed
                                    ? 'rgba(255,255,255,0.38)'
                                    : 'rgba(255,255,255,0.88)',
                              }}
                            >
                              {/* Crisp tiny active/hover square marker */}
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 shrink-0 rounded-[1px] bg-white transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                  isHighlighted
                                    ? 'scale-100 opacity-100'
                                    : 'scale-50 opacity-0 -translate-x-2'
                                }`}
                              />
                              <span
                                className={`inline-block transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                  isHighlighted ? 'translate-x-0' : '-translate-x-5'
                                }`}
                              >
                                {link.label}
                              </span>
                            </a>
                          </motion.div>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {/* Monospace Social Links with Kinetic Scramble Hover */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ delay: 0.44, duration: 0.52, ease: SILK_EASE }}
                  className="mt-10 flex flex-col gap-1 sm:mt-12"
                >
                  <ScrambleLink
                    label="GITHUB"
                    href={PROFILE.github}
                    lightSurface={drawerLight}
                  />
                  <ScrambleLink
                    label="LINKEDIN"
                    href={PROFILE.linkedin}
                    lightSurface={drawerLight}
                  />
                  <ScrambleLink
                    label="LEETCODE"
                    href={PROFILE.leetcode}
                    lightSurface={drawerLight}
                  />
                </motion.div>

                {/* Signature Cut-Corner Monochrome CTA Button */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ delay: 0.52, duration: 0.52, ease: SILK_EASE }}
                  className="mt-7 sm:mt-8"
                >
                  <a
                    href={RESUMES.en.pdfUrl}
                    download={RESUMES.en.downloadName}
                    data-no-ripple
                    onClick={() => setMenuOpen(false)}
                    style={{
                      clipPath:
                        'polygon(0 0, 100% 0, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0 100%)',
                    }}
                    className="inline-flex min-h-[42px] items-center bg-white px-6 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#111114] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.97]"
                  >
                    Download Resume
                  </a>
                </motion.div>
              </div>

              {/* Minimal Bottom Colophon */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5, duration: 0.45 }}
                className="flex items-center justify-between border-t border-white/10 pt-5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/35"
              >
                <span>© 2026 {PROFILE.name}</span>
                <span>{PROFILE.location}</span>
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
