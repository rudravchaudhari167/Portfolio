import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { NAV_LINKS, PROFILE, RESUMES } from '../data/portfolioData';
import { ScribbleLoopNav } from './ScribbleLoopNav';
import { smoothScrollTo } from './SmoothScroll';

function usePuneTime() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime('');
      }
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const puneTime = usePuneTime();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
    restDelta: 0.0005,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    let raf = 0;
    let docHeight = 0;
    let vh = window.innerHeight;
    let sections: { id: string; top: number; bottom: number }[] = [];

    const measureSections = () => {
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

    const updateActive = () => {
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
      if (!raf) raf = requestAnimationFrame(updateActive);
    };

    const onResize = () => {
      measureSections();
      schedule();
    };

    measureSections();
    updateActive();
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
  }, [menuOpen]);

  const scrollToTop = () => {
    setMenuOpen(false);
    smoothScrollTo(0);
  };

  return (
    <>
      {/* 1px Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[1.5px] origin-left bg-[var(--ink)]"
      />

      <header
        style={{ transform: 'translate3d(0, 0, 0)' }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${menuOpen
          ? 'bg-[#0f0f10] text-white border-b border-white/10'
          : scrolled
            ? 'bg-[var(--bg-header-scrolled)] border-b border-[var(--rule)]'
            : 'bg-[var(--bg-header)] border-b border-[var(--rule-subtle)]'
          }`}
      >
        {/* Reserve right space so the hanging pull-cord switch never overlaps controls */}
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between pl-4 pr-14 sm:pl-6 sm:pr-20 lg:pl-10 lg:pr-24 overflow-visible">
          {/* Left: Brand + Location/Time on lg+, Location/Time on sm..md, Brand on mobile */}
          <div className={`flex min-w-0 items-center gap-2.5 text-[13px] ${menuOpen ? 'text-white/70' : 'text-[var(--ink-secondary)]'}`}>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className={`inline sm:hidden lg:inline font-sans text-[14px] lg:text-[14.5px] font-medium tracking-[-0.02em] whitespace-nowrap transition-opacity hover:opacity-65 ${menuOpen ? 'text-white' : 'text-[var(--ink)]'}`}
            >
              Rudra Chaudhari
            </a>
            <span className={`hidden xl:inline ${menuOpen ? 'text-white/25' : 'text-[var(--ink)]/20'}`} aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline lg:hidden xl:inline font-normal whitespace-nowrap">
              {PROFILE.location}
            </span>
            {puneTime && (
              <>
                <span className={`hidden md:inline lg:hidden 2xl:inline ${menuOpen ? 'text-white/25' : 'text-[var(--ink)]/20'}`} aria-hidden="true">
                  /
                </span>
                <span className={`hidden md:inline lg:hidden 2xl:inline font-mono text-[12px] tabular-nums whitespace-nowrap ${menuOpen ? 'text-white/60' : 'text-[var(--ink-muted)]'}`}>
                  {puneTime} IST
                </span>
              </>
            )}
          </div>

          {/* Center: Wordmark (Tablet only; left-aligned on lg+ so ScribbleLoopNav has generous room) */}
          <button
            type="button"
            data-no-ripple
            onClick={scrollToTop}
            className={`hidden sm:block lg:hidden absolute left-1/2 -translate-x-1/2 font-sans text-[14.5px] font-medium tracking-[-0.02em] transition-opacity hover:opacity-65 cursor-pointer whitespace-nowrap ${menuOpen ? 'text-white' : 'text-[var(--ink)]'}`}
          >
            Rudra Chaudhari
          </button>

          {/* Right: Originkit Scribble Loop Nav (desktop) + Contact/Menu trigger (mobile & tablet) */}
          <div className="flex h-full items-center gap-1 sm:gap-2 overflow-visible">
            <ScribbleLoopNav
              items={NAV_LINKS.map(({ label, href }) => ({ label, href }))}
              activeIndex={NAV_LINKS.findIndex((l) => l.href.slice(1) === activeSection)}
              size={14}
              gap={49}
              strokeColor="#EEC12A"
              strokeWidth={3}
              speed={48}
              stretch={35}
              wobble={50}
              leave="return"
              demo={false}
              onNavigate={(item) => setActiveSection(item.href.slice(1))}
              className="hidden lg:flex pr-3"
            />

            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className={`hidden sm:inline-flex lg:hidden items-center gap-1 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${menuOpen
                ? 'border-white/25 text-white hover:bg-white hover:text-[#1d1d1f]'
                : 'border-[var(--rule-strong)] text-[var(--ink)] hover:bg-[var(--accent-btn-bg)] hover:text-[var(--accent-btn-fg)] hover:border-[var(--accent-btn-bg)]'
                }`}
            >
              Contact
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-editorial-menu"
              className={`lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-opacity hover:opacity-65 cursor-pointer touch-manipulation ${menuOpen ? 'text-white' : 'text-[var(--ink)]'
                }`}
            >
              {menuOpen ? (
                <X className="h-[19px] w-[19px]" strokeWidth={1.75} />
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 127 126"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="transition-transform duration-500 ease-out"
                >
                  <path
                    d="M61.0839 1.81305C61.3108 -0.604446 64.8396 -0.604443 65.0664 1.81305L69.9628 53.9847C70.0528 54.9433 70.8129 55.7017 71.7716 55.7895L124.333 60.6043C126.756 60.8263 126.756 64.3656 124.333 64.5876L71.7716 69.4024C70.8129 69.4902 70.0528 70.2486 69.9628 71.2072L65.0664 123.379C64.8396 125.796 61.3108 125.796 61.0839 123.379L56.1876 71.2072C56.0976 70.2486 55.3375 69.4902 54.3788 69.4024L1.81745 64.5876C-0.60596 64.3656 -0.605969 60.8263 1.81744 60.6043L54.3788 55.7895C55.3375 55.7017 56.0976 54.9433 56.1876 53.9847L61.0839 1.81305Z"
                    fill="currentColor"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-editorial-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0f0f10] px-6 pb-8 pt-24 text-white sm:px-10 lg:px-16 overflow-y-auto"
          >
            <nav aria-label="Full screen navigation" className="mx-auto w-full max-w-[1200px]">
              <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
                Index
              </p>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.055, duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-baseline justify-between py-4 sm:py-5 transition-colors hover:text-white/75"
                    >
                      <div className="flex items-baseline gap-5 sm:gap-8">
                        <span className="font-mono text-[12px] text-white/40 tabular-nums">
                          {link.index}
                        </span>
                        <span className="text-[clamp(1.75rem,6vw,3.25rem)] font-light tracking-[-0.03em] leading-none">
                          {link.label}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="h-5 w-5 text-white/35 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white"
                        strokeWidth={1.5}
                      />
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="mx-auto mt-10 flex w-full max-w-[1200px] flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={RESUMES.en.pdfUrl}
                  download={RESUMES.en.downloadName}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-medium text-[#1d1d1f] transition-opacity hover:opacity-90"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  Download Resume
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 py-2.5 text-[13px] text-white/90 transition-colors hover:bg-white/10"
                >
                  {PROFILE.email}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/60">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  LeetCode <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
