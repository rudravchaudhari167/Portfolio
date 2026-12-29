import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_LINKS, PROFILE, RESUMES } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { smoothScrollTo } from './SmoothScroll';

const FOLDER_ENTER_EASE = [0.22, 1, 0.36, 1] as const;
const FOLDER_EXIT_EASE = [0.4, 0, 0.2, 1] as const;

interface BandMeta {
  href: string;
  index: string;
  label: string;
  side: 'left' | 'right';
  meta: string;
  sub: string;
  thumb?: string;
}

const BANDS: BandMeta[] = [
  {
    href: '#work',
    index: '01',
    label: 'WORK',
    side: 'left',
    meta: '04 Projects',
    sub: 'Spring Boot · React',
    thumb: '/projects/spendl.webp',
  },
  {
    href: '#about',
    index: '02',
    label: 'ABOUT',
    side: 'right',
    meta: '45 Solved',
    sub: 'LeetCode · DYPIU CSE',
  },
  {
    href: '#skills',
    index: '03',
    label: 'SKILLS',
    side: 'left',
    meta: 'Java 21',
    sub: 'Backend · DSA · AI',
  },
  {
    href: '#certificates',
    index: '04',
    label: 'CERTIFICATES',
    side: 'right',
    meta: '14 Verified',
    sub: 'IBM · Microsoft · BITS',
  },
  {
    href: '#resume',
    index: '05',
    label: 'RESUME',
    side: 'left',
    meta: 'A4 PDF',
    sub: 'English · 日本語',
  },
  {
    href: '#contact',
    index: '06',
    label: 'CONTACT',
    side: 'right',
    meta: 'Pune, IN',
    sub: 'Open to Internships',
  },
];

// Exact stepped curved folder-tab silhouettes matching the reference video (seamless edge-to-edge)
const TAB_PATH_LEFT =
  'M 0,48 L 42,48 C 72,48 76,6 108,6 L 444,6 C 476,6 480,48 510,48 L 1000,48 L 1000,52 L 0,52 Z';
const TAB_PATH_RIGHT =
  'M 0,48 L 430,48 C 460,48 464,6 496,6 L 892,6 C 924,6 928,48 958,48 L 1000,48 L 1000,52 L 0,52 Z';
const TAB_PATH_RIGHT_WIDE =
  'M 0,48 L 285,48 C 315,48 319,6 351,6 L 892,6 C 924,6 928,48 958,48 L 1000,48 L 1000,52 L 0,52 Z';

// Monochrome architectural tonal ramps tailored for Light and Dark modes
const LIGHT_PALETTE = [
  { bg: '#F4F3F0', fg: '#141416', muted: 'rgba(20,20,22,0.52)', border: 'rgba(20,20,22,0.12)', chipBg: 'rgba(20,20,22,0.07)' },
  { bg: '#EAEAEF', fg: '#141416', muted: 'rgba(20,20,22,0.52)', border: 'rgba(20,20,22,0.12)', chipBg: 'rgba(20,20,22,0.07)' },
  { bg: '#DDDDE4', fg: '#141416', muted: 'rgba(20,20,22,0.52)', border: 'rgba(20,20,22,0.12)', chipBg: 'rgba(20,20,22,0.07)' },
  { bg: '#CECFD7', fg: '#141416', muted: 'rgba(20,20,22,0.55)', border: 'rgba(20,20,22,0.14)', chipBg: 'rgba(20,20,22,0.08)' },
  { bg: '#222228', fg: '#F4F4F6', muted: 'rgba(244,244,246,0.55)', border: 'rgba(255,255,255,0.12)', chipBg: 'rgba(255,255,255,0.09)' },
  { bg: '#101014', fg: '#FFFFFF', muted: 'rgba(255,255,255,0.52)', border: 'rgba(255,255,255,0.14)', chipBg: 'rgba(255,255,255,0.1)' },
];

const DARK_PALETTE = [
  { bg: '#131318', fg: '#F4F4F6', muted: 'rgba(244,244,246,0.48)', border: 'rgba(255,255,255,0.1)', chipBg: 'rgba(255,255,255,0.07)' },
  { bg: '#1A1A21', fg: '#F4F4F6', muted: 'rgba(244,244,246,0.5)', border: 'rgba(255,255,255,0.1)', chipBg: 'rgba(255,255,255,0.08)' },
  { bg: '#23232C', fg: '#F4F4F6', muted: 'rgba(244,244,246,0.52)', border: 'rgba(255,255,255,0.11)', chipBg: 'rgba(255,255,255,0.09)' },
  { bg: '#2D2D38', fg: '#F4F4F6', muted: 'rgba(244,244,246,0.56)', border: 'rgba(255,255,255,0.12)', chipBg: 'rgba(255,255,255,0.1)' },
  { bg: '#DCDCE3', fg: '#121216', muted: 'rgba(18,18,22,0.56)', border: 'rgba(18,18,22,0.12)', chipBg: 'rgba(18,18,22,0.07)' },
  { bg: '#F4F4F6', fg: '#0B0B0F', muted: 'rgba(11,11,15,0.56)', border: 'rgba(11,11,15,0.14)', chipBg: 'rgba(11,11,15,0.07)' },
];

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
  const [navSettled, setNavSettled] = useState(false);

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
        if (s.top <= probe) current = s.id;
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

  useEffect(() => {
    setNavSettled(false);
    if (!menuOpen) {
      setHoveredIdx(null);
      return;
    }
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

  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
  const lastBand = palette[palette.length - 1];

  return (
    <>
      {/* Minimal Top-Left Brand + Role */}
      <a
        href="#top"
        onClick={(e) => handleNavClick(e, '#top')}
        className="fixed left-4 top-3.5 z-[70] inline-flex items-center gap-3 rounded-full py-1 text-[var(--ink)] transition-opacity duration-300 hover:opacity-65 sm:left-6 sm:top-4 lg:left-10"
        aria-label="Rudra Chaudhari — back to top"
      >
        <span className="font-mono text-[13px] font-medium uppercase tracking-[0.06em] sm:text-[14px]">
          <span className="sm:hidden">RC</span>
          <span className="hidden sm:inline">RUDRA CHAUDHARI</span>
        </span>
        <span
          className="hidden h-3 w-px bg-[var(--rule-strong)] md:inline-block"
          aria-hidden="true"
        />
        <span className="hidden font-mono text-[9.5px] uppercase leading-[1.2] tracking-[0.12em] text-[var(--ink-muted)] md:inline-block">
          JAVA / SPRING BOOT
          <br />
          DSA / FULL-STACK
        </span>
      </a>

      {/* Top-Right Compact Index Badge Trigger (matches video's bordered pill rectangle, clear of PullCordSwitch) */}
      <button
        type="button"
        data-no-ripple
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-controls="folder-index-menu"
        aria-label={menuOpen ? 'Close portfolio index' : 'Open portfolio index'}
        className="fixed right-14 top-3 z-[70] inline-flex min-h-[38px] items-center gap-2.5 rounded-lg border border-[var(--rule-strong)] bg-[var(--bg)]/95 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink)] transition-[border-color,background-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[var(--ink)] active:scale-[0.96] cursor-pointer touch-manipulation sm:right-20 sm:top-3.5 sm:px-3.5 lg:right-24"
      >
        <span className="flex flex-col text-left leading-[1.2]">
          <span className="font-medium sm:hidden">{menuOpen ? 'CLOSE' : 'INDEX'}</span>
          <span className="hidden font-medium sm:inline">{menuOpen ? 'CLOSE MENU' : 'PORTFOLIO INDEX'}</span>
          <span className="hidden text-[8.5px] text-[var(--ink-muted)] sm:inline">
            {menuOpen ? 'ESC TO RETURN' : '2026 · VER . 02'}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`inline-flex h-4 w-4 items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? 'rotate-45' : 'rotate-0'
          }`}
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <rect x="4.75" y="0.5" width="1.5" height="10" rx="0.5" fill="currentColor" />
            <rect x="0.5" y="4.75" width="10" height="1.5" rx="0.5" fill="currentColor" />
          </svg>
        </span>
      </button>

      {/* Full-Screen Layered Folder-Tab Index Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="folder-index-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio index navigation"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.35, ease: FOLDER_ENTER_EASE },
            }}
            exit={{
              opacity: 0,
              pointerEvents: 'none',
              transition: { duration: 0.56, delay: 0.76, ease: FOLDER_EXIT_EASE },
            }}
            className="fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden bg-[var(--bg)] pt-[64px] sm:pt-[70px]"
          >
            {/* Top Architectural Hairline */}
            <div className="border-t border-[var(--rule-strong)]" />

            {/* Stacked Stepped Curved Folder-Tab Bands */}
            <nav
              aria-label="Index sections"
              onMouseLeave={() => setHoveredIdx(null)}
              className={`relative flex flex-1 flex-col justify-end overflow-x-clip pt-10 sm:pt-12 ${
                navSettled ? 'overflow-y-auto' : 'overflow-y-hidden'
              }`}
            >
              <div className="relative flex flex-1 flex-col justify-end">
                {BANDS.map((band, i) => {
                  const tone = palette[i];
                  const isActive = activeSection === band.href.slice(1);
                  const isHovered = hoveredIdx === i;
                  const isLast = i === BANDS.length - 1;

                  return (
                    <motion.div
                      key={band.href}
                      initial={{ y: '105vh' }}
                      animate={{
                        y: 0,
                        transition: {
                          duration: 0.85,
                          delay: 0.04 + i * 0.095,
                          ease: FOLDER_ENTER_EASE,
                        },
                      }}
                      exit={{
                        y: '105vh',
                        transition: {
                          duration: 0.85,
                          delay: 0.04 + (BANDS.length - 1 - i) * 0.095,
                          ease: FOLDER_EXIT_EASE,
                        },
                      }}
                      onAnimationComplete={() => {
                        if (menuOpen && isLast) setNavSettled(true);
                      }}
                      style={{ zIndex: 10 + i, willChange: 'transform' }}
                      className={`relative flex-1 ${i === 0 ? '' : '-mt-[18px] sm:-mt-[22px]'}`}
                    >
                      {/* Separate hover-lift layer so enter/exit stagger never interferes with hover */}
                      <div
                        style={{
                          transform: isHovered ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
                          transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        className="relative flex h-full flex-col"
                      >
                        {/* Curved Stepped Folder-Tab Top Edge (SVG vector, crisp at every screen width) */}
                        <svg
                          viewBox="0 0 1000 52"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="pointer-events-none block h-[22px] w-full sm:h-[40px] lg:h-[46px]"
                        >
                          <path
                            d={
                              band.href === '#certificates'
                                ? TAB_PATH_RIGHT_WIDE
                                : band.side === 'left'
                                  ? TAB_PATH_LEFT
                                  : TAB_PATH_RIGHT
                            }
                            fill={tone.bg}
                          />
                        </svg>

                        {/* Main Band Body */}
                        <a
                          href={band.href}
                          onClick={(e) => handleNavClick(e, band.href)}
                          onMouseEnter={() => setHoveredIdx(i)}
                          onFocus={() => setHoveredIdx(i)}
                          onBlur={() => setHoveredIdx(null)}
                          style={{ backgroundColor: tone.bg, color: tone.fg }}
                          className={`group relative -mt-px flex h-full min-h-[70px] w-full items-start px-5 pb-5 pt-2 sm:min-h-[82px] sm:px-8 sm:pb-6 sm:pt-0 lg:px-14 ${
                            band.side === 'left'
                              ? 'justify-start sm:pl-[8%] lg:pl-[10%]'
                              : 'justify-start sm:justify-end sm:pr-[8%] lg:pr-[10%]'
                          }`}
                        >
                          <div className="relative flex items-center gap-3 sm:-mt-[30px] sm:gap-5 lg:-mt-[34px]">
                            {/* Index Number + Label */}
                            <div className="flex items-baseline gap-2.5 sm:gap-4">
                              <span
                                style={{ color: isActive ? tone.fg : tone.muted }}
                                className="font-mono text-[16px] font-medium tracking-[-0.02em] tabular-nums sm:text-[clamp(1.5rem,3vw,2.6rem)]"
                              >
                                {band.index}
                              </span>
                              <span className="font-mono text-[clamp(1.45rem,3.6vw,3rem)] font-medium leading-none tracking-[-0.04em] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                                {band.label}
                              </span>
                            </div>

                            {/* Subtle Tilted Preview Stamp (real assets & stats only) */}
                            {band.thumb ? (
                              <span
                                aria-hidden="true"
                                className="ml-2 hidden overflow-hidden rounded-md border border-black/15 bg-white p-0.5 shadow-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:rotate-[3deg] group-hover:scale-105 md:inline-block"
                                style={{ transform: 'rotate(-3deg)' }}
                              >
                                <img
                                  src={band.thumb}
                                  alt=""
                                  width={96}
                                  height={60}
                                  className="h-[46px] w-[74px] rounded-[4px] object-cover object-top"
                                />
                              </span>
                            ) : (
                              <span
                                aria-hidden="true"
                                style={{
                                  backgroundColor: tone.chipBg,
                                  borderColor: tone.border,
                                  color: tone.fg,
                                }}
                                className="hidden items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.04] md:inline-flex"
                              >
                                <span className="font-semibold">{band.meta}</span>
                                <span style={{ color: tone.muted }} className="hidden lg:inline">
                                  · {band.sub}
                                </span>
                              </span>
                            )}

                            {/* Active Section Indicator Dot */}
                            {isActive && (
                              <span
                                aria-label="Current section"
                                style={{ backgroundColor: tone.fg }}
                                className="h-2 w-2 rounded-full"
                              />
                            )}
                          </div>
                        </a>

                        {/* Seamless downward skirt so the curved SVG notch above the next band & -14px hover lift never reveal a background seam */}
                        <div
                          aria-hidden="true"
                          style={{ backgroundColor: tone.bg }}
                          className="pointer-events-none absolute inset-x-0 top-[calc(100%-2px)] h-[48px]"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Pinned Bottom Strip matching last folder band */}
              <motion.div
                initial={{ y: 32, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: {
                    duration: 0.48,
                    delay: 0.88,
                    ease: FOLDER_ENTER_EASE,
                  },
                }}
                exit={{
                  y: 32,
                  opacity: 0,
                  transition: {
                    duration: 0.3,
                    delay: 0,
                    ease: FOLDER_EXIT_EASE,
                  },
                }}
                style={{ backgroundColor: lastBand.bg, color: lastBand.muted, borderColor: lastBand.border }}
                className="relative z-30 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.14em] sm:px-8 lg:px-14"
              >
                <span>{PROFILE.location} · © 2026</span>
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <a
                    href={RESUMES.en.pdfUrl}
                    download={RESUMES.en.downloadName}
                    onClick={() => setMenuOpen(false)}
                    className="transition-opacity hover:opacity-100"
                    style={{ color: lastBand.fg }}
                  >
                    CV PDF ↗
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-opacity hover:opacity-100"
                    style={{ color: lastBand.fg }}
                  >
                    GitHub
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-opacity hover:opacity-100"
                    style={{ color: lastBand.fg }}
                  >
                    LinkedIn
                  </a>
                  <a
                    href={PROFILE.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-opacity hover:opacity-100"
                    style={{ color: lastBand.fg }}
                  >
                    LeetCode
                  </a>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
