import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { smoothScrollTo } from './SmoothScroll';

/** Isolated leaf clock so updating IST seconds never re-renders the entire footer. */
function IstClock() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      try {
        const str = new Intl.DateTimeFormat('en-IN', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date());
        ref.current.textContent = `${PROFILE.location} · ${str} IST`;
      } catch {
        ref.current.textContent = PROFILE.location;
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span ref={ref} className="font-mono text-[11.5px] tabular-nums">
      {PROFILE.location}
    </span>
  );
}

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const socials = [
    { label: 'GitHub', handle: PROFILE.githubHandle, href: PROFILE.github },
    { label: 'LinkedIn', handle: PROFILE.linkedinHandle, href: PROFILE.linkedin },
    { label: 'LeetCode', handle: PROFILE.leetcodeHandle, href: PROFILE.leetcode },
  ];

  return (
    <footer
      id="contact"
      className="border-t border-[var(--rule)] bg-[var(--bg-footer)] px-4 pb-10 pt-20 text-white sm:px-6 sm:pb-12 sm:pt-28 lg:px-10 lg:pt-32 xl:pr-[140px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div>
          <FadeUp>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-white/45">
              Contact · {PROFILE.availability}
            </p>
          </FadeUp>
          <h2 className="mt-4 max-w-[960px] text-[clamp(2.35rem,6.4vw,5.4rem)] font-normal leading-[1.0] tracking-[-0.04em] text-white">
            <LineReveal delay={0.05}>Let&apos;s build something</LineReveal>
            <LineReveal delay={0.13}>
              <span className="font-serif italic font-normal text-white/90">
                worth shipping
              </span>
              .
            </LineReveal>
          </h2>
          <FadeUp delay={0.18}>
            <p className="mt-5 max-w-[420px] text-[15.5px] leading-[1.6] text-white/65 sm:text-[17px]">
              Open to SDE &amp; backend engineering internships.
            </p>
          </FadeUp>

          {/* Direct Contact Actions */}
          <FadeUp delay={0.22}>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#1d1d1f] transition-colors"
            >
              <Mail className="h-4 w-4" strokeWidth={1.75} />
              Send Email
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[14px] font-medium text-white transition-colors hover:bg-white/10 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" strokeWidth={2} />
                  Copied Email
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-white/70" strokeWidth={1.75} />
                  {PROFILE.email}
                </>
              )}
            </button>
            <a
              href={PROFILE.phoneHref}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/15 px-5 py-3 font-mono text-[13px] text-white/80 transition-colors hover:bg-white/10 hover:text-white tabular-nums"
            >
              <Phone className="h-4 w-4 text-white/60" strokeWidth={1.75} />
              {PROFILE.phone}
            </a>
          </div>
          </FadeUp>
        </div>

        {/* Social Directory */}
        <div className="mt-16 divide-y divide-white/10 border-y border-white/10 sm:mt-20">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-1 py-5 transition-colors duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between sm:px-2"
            >
              <span className="text-[19px] font-normal tracking-[-0.02em] text-white sm:text-[22px]">
                {social.label}
              </span>
              <span className="inline-flex items-center gap-2 font-mono text-[12.5px] text-white/55 transition-colors group-hover:text-white break-all sm:break-normal">
                {social.handle}
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.65}
                />
              </span>
            </a>
          ))}
        </div>

        {/* Bottom Colophon */}
        <div className="mt-10 flex flex-col gap-4 text-[12.5px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 {PROFILE.name}</span>
            <span className="hidden sm:inline text-white/20">·</span>
            <IstClock />
          </div>

          <button
            type="button"
            onClick={() => smoothScrollTo(0)}
            className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-[12.5px] text-white/80 transition-colors duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </footer>
  );
}
