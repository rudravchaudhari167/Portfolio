import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { LEETCODE_STATS, PROFILE, RESUMES } from '../data/portfolioData';
import { smoothScrollTo } from './SmoothScroll';
import { BookChapterDock, type DockChapter } from './BookChapterDock';
import {
  ChessSticker,
  CricketSticker,
  FlightTicketSticker,
  FootballSticker,
  GlassesSticker,
  GradCapSticker,
  JavaCupSticker,
  KeycapSticker,
  PillSticker,
  RamenSticker,
  SakuraSticker,
  SparkleSticker,
  ToriiSticker,
} from './BookStickers';

const FLIP_MS = 1650;
const FLIP_EASE = 'cubic-bezier(0.45, 0.05, 0.25, 1)';
const LEAF_COUNT = 6; // Cover + 5 inner spreads + Back cover = spreads 0..6

const DOT_META = [
  { label: 'Cover', color: '#1B1D24' },
  { label: 'About & Stats', color: '#EDD1CA' },
  { label: 'Curiosity', color: '#CF5F47' },
  { label: 'Hobbies', color: '#E5A946' },
  { label: 'Japan', color: '#222949' },
  { label: 'Build', color: '#2F5C52' },
  { label: 'The End', color: '#23262F' },
];

const DOCK_CHAPTERS: DockChapter[] = [
  {
    label: 'Cover',
    arcLabel: 'The Cover',
    color: '#181A20',
    accent: '#E5A946',
    thumb: (
      <span className="font-serif text-[14px] font-bold italic text-[#F5F1E8]" style={{ fontSize: '42%' }}>
        R
      </span>
    ),
  },
  {
    label: 'About & Stats',
    arcLabel: 'About & stats',
    color: '#EDD1CA',
    accent: '#2A1F21',
    thumb: (
      <svg viewBox="0 0 40 40" className="h-[68%] w-[68%]" fill="none">
        <path d="M20 11L5 18l15 7 15-7-15-7Z" fill="#2A1F21" />
        <path d="M12 22v6c0 2.5 3.6 4.5 8 4.5s8-2 8-4.5v-6L20 26l-8-4Z" fill="#493335" />
        <path d="M31 19v8" stroke="#E5A946" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: 'Curiosity',
    arcLabel: 'How I think',
    color: '#CF5F47',
    accent: '#FFF5EA',
    thumb: (
      <svg viewBox="0 0 48 30" className="h-[64%] w-[64%]" fill="none">
        <rect x="3" y="6" width="18" height="16" rx="6" fill="#1E2028" />
        <rect x="27" y="6" width="18" height="16" rx="6" fill="#1E2028" />
        <rect x="6" y="9" width="12" height="10" rx="4" fill="#7AC2F2" />
        <rect x="30" y="9" width="12" height="10" rx="4" fill="#7AC2F2" />
        <rect x="20" y="10" width="8" height="3" fill="#1E2028" />
      </svg>
    ),
  },
  {
    label: 'Hobbies',
    arcLabel: 'Chess & sports',
    color: '#E5A946',
    accent: '#2A1D08',
    thumb: (
      <svg viewBox="0 0 40 40" className="h-[66%] w-[66%]" fill="none">
        <rect x="11" y="29" width="18" height="4" rx="2" fill="#2A1D08" />
        <path d="M13 29c0-4 2.5-6 6-8 1.2-.8 1-2.5-.4-3l-3-1.4-2 1.2-2-1.5 1.2-3.5c1.5-2.8 4-4.5 7-5.2L21 5l2.2 2.8c4 .8 7 4 7 8.5 0 4.2-1.2 8.8-3 12.7H13Z" fill="#2A1D08" />
        <circle cx="19" cy="13.5" r="1.4" fill="#FFF9EC" />
      </svg>
    ),
  },
  {
    label: 'Japan',
    arcLabel: 'Dream: Japan',
    color: '#212848',
    accent: '#F6A6B8',
    thumb: (
      <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
        <circle cx="20" cy="16" r="7.5" fill="#D94A4A" />
        <path d="M-2 40 Q10 31 16 20 L24 20 Q30 31 42 40 Z" fill="#11152A" />
        <path d="M16 20 L24 20 L27 25 L23 23.5 L20 26 L17 23.5 L13 25 Z" fill="#F2F4FC" />
      </svg>
    ),
  },
  {
    label: 'Build',
    arcLabel: 'Build snapshot',
    color: '#2D5A50',
    accent: '#F3F8F5',
    thumb: (
      <svg viewBox="0 0 40 40" className="h-[64%] w-[64%]" fill="none">
        <path d="M10 17h17v9c0 5-3.3 8-8.5 8S10 31 10 26v-9Z" fill="#E06D44" />
        <path d="M27 20h2.5a3 3 0 0 1 0 6H27" stroke="#FFF5EA" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M15 12c0-2 2-2 2-4M21 12c0-2 2-2 2-4" stroke="#FFF5EA" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: 'The End',
    arcLabel: 'The end',
    color: '#1E2129',
    accent: '#F6A6B8',
    thumb: (
      <svg viewBox="0 0 40 40" className="h-[60%] w-[60%]" fill="none">
        <g transform="translate(20 20)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0 C-5 -4 -6 -11 -2 -12.5 L0 -10 L2 -12.5 C6 -11 5 -4 0 0 Z"
              fill="#F6A6B8"
            />
          ))}
          <circle r="2.2" fill="#FFFDF7" />
        </g>
      </svg>
    ),
  },
];

const paperDots = (color: string, opacity = 0.08) => ({
  backgroundImage: `radial-gradient(${color} 1.4px, transparent 1.4px)`,
  backgroundSize: '18px 18px',
  opacity,
});

function scrollToId(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) smoothScrollTo(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 56));
}

/* ───────────────────────── Individual Book Faces ───────────────────────── */

function CoverFront({ onOpen }: { onOpen: () => void }) {
  return (
    <div
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label="Open Rudra's story book"
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-r-[26px] rounded-l-[3px] bg-[#181A20] p-7 text-[#F5F1E8] select-none sm:p-9"
    >
      {/* Subtle diagonal chalk strokes texture echoing the reference cover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-38deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 2px, transparent 2px, transparent 26px)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-r-[26px] ring-1 ring-inset ring-white/10"
      />

      {/* Playful corner stickers */}
      <div className="pointer-events-none absolute left-5 top-5">
        <GlassesSticker size={54} rotate={-11} />
      </div>
      <div className="pointer-events-none absolute right-6 top-6">
        <ToriiSticker size={48} rotate={10} />
      </div>
      <div className="pointer-events-none absolute bottom-16 left-6">
        <ChessSticker size={46} rotate={-12} />
      </div>
      <div className="pointer-events-none absolute bottom-14 right-6">
        <SakuraSticker size={36} rotate={16} />
      </div>

      <span className="relative z-10 mt-1 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/45">
        Field Guide · Vol. 01
      </span>

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="font-serif text-[20px] italic text-white/75 sm:text-[23px]">
          The little book of
        </p>
        <h3 className="mt-1 text-[clamp(2.3rem,4.6vw,3.4rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[#F7F3EA]">
          RUDRA
        </h3>
        <svg
          aria-hidden="true"
          viewBox="0 0 180 14"
          className="mt-2 h-3.5 w-36 text-[#E5A946]"
          fill="none"
        >
          <path
            d="M4 9 C48 2, 128 2, 176 8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <p className="mt-3 max-w-[230px] font-serif text-[14px] leading-[1.45] text-white/62">
          A short illustrated guide to code, games &amp; aiming for Japan.
        </p>
      </div>

      <div className="relative z-10 inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/88 transition-colors hover:bg-white/15">
        <span>Open Book</span>
        <span aria-hidden="true">→</span>
      </div>
    </div>
  );
}

function IntroLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[26px] rounded-r-[2px] bg-[#EDD1CA] p-7 text-[#2A1F21] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8E5D59', 0.14)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#6B4A4A]">
          01 / Intro
        </span>
        <PillSticker text="PUNE, IN" bg="#FFFDF7" fg="#2A1F21" rotate={4} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-start">
        <div className="mb-4 flex items-center gap-3">
          <GradCapSticker size={58} rotate={-8} />
          <SparkleSticker color="#E5A946" size={28} rotate={12} />
        </div>
        <h3 className="font-serif text-[clamp(2rem,3.4vw,2.75rem)] italic leading-[1.04] tracking-[-0.02em] text-[#2A1F21]">
          Hello,
          <br />
          I&apos;m Rudra.
        </h3>
        <p className="mt-3 max-w-[260px] text-[13.5px] leading-[1.58] text-[#4E3839]">
          2nd-year B.Tech CSE student at DYPIU Pune building clean backend &amp; full-stack tools.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7A5656]">
        <span>{PROFILE.fullName}</span>
        <span>2nd Year</span>
      </div>
    </div>
  );
}

function IntroRight() {
  const { totalSolved, easy, medium, hard, username, profileUrl } = LEETCODE_STATS;
  const easyPct = (easy / totalSolved) * 100;
  const mediumPct = (medium / totalSolved) * 100;
  const hardPct = (hard / totalSolved) * 100;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[26px] rounded-l-[2px] bg-[#F3DDD7] p-7 text-[#2A1F21] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8E5D59', 0.1)} />

      <div className="relative z-10 space-y-3.5 my-auto">
        {/* Education compact card */}
        <div className="rounded-2xl border border-[#2A1F21]/10 bg-[#FFFBF8]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7D5858]">
            <span>Education</span>
            <span className="rounded-full bg-[#EDD1CA] px-2 py-0.5 text-[#2A1F21]">2nd Year</span>
          </div>
          <p className="mt-1.5 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#2A1F21]">
            {PROFILE.degree}
          </p>
          <p className="mt-0.5 text-[12.5px] text-[#5E4344]">{PROFILE.university}</p>
        </div>

        {/* LeetCode compact card */}
        <div className="rounded-2xl border border-[#2A1F21]/10 bg-[#FFFBF8]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7D5858]">
            <span>LeetCode</span>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-0.5 text-[#2A1F21] underline decoration-[#2A1F21]/30 underline-offset-2 hover:decoration-[#2A1F21]"
            >
              @{username}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-[-0.04em] text-[#2A1F21] tabular-nums">
              {totalSolved}
            </span>
            <span className="text-[12.5px] text-[#5E4344]">problems solved</span>
          </div>
          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-[#E6CFC9]">
            <div className="h-full bg-emerald-600" style={{ width: `${easyPct}%` }} />
            <div className="h-full bg-amber-500" style={{ width: `${mediumPct}%` }} />
            <div className="h-full bg-rose-500" style={{ width: `${hardPct}%` }} />
          </div>
          <div className="mt-2 flex items-center gap-3 font-mono text-[10px] text-[#5E4344] tabular-nums">
            <span>● {easy} Easy</span>
            <span>● {medium} Med</span>
            <span>● {hard} Hard</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-end gap-2">
        <KeycapSticker label="DSA" bg="#2A1F21" fg="#FFFDF7" rotate={-5} />
        <PillSticker text="JAVA 21" bg="#E5A946" fg="#1E170A" rotate={4} />
      </div>
    </div>
  );
}

function CuriosityLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[26px] rounded-r-[2px] bg-[#CF5F47] p-7 text-[#FFF5EA] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#7A2A1A', 0.22)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#FFF5EA]/75">
          02 / Mindset
        </span>
        <PillSticker text="0x21" bg="#1E2028" fg="#F6D365" rotate={6} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <div className="mb-3 flex items-center gap-2">
          <GlassesSticker size={88} rotate={-7} />
        </div>
        <h3 className="text-[clamp(2.6rem,4.9vw,3.75rem)] font-black leading-[0.9] tracking-[-0.045em] text-[#FFF6EC] drop-shadow-[0_4px_0_rgba(122,42,26,0.35)]">
          CURIOUS
        </h3>
        <p className="mt-2 font-serif text-[17px] italic text-[#FFE7D4]">
          Always asking how &amp; why.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <KeycapSticker label="</>" bg="#1E2028" fg="#FFF6EC" rotate={-8} />
        <SparkleSticker color="#FFE082" size={30} rotate={14} />
      </div>
    </div>
  );
}

function CuriosityRight() {
  const things = [
    { label: 'Algorithms & DSA', note: 'Graphs, DP & daily LeetCode puzzles' },
    { label: 'Backend craft', note: 'Java 21, Spring Boot & clean APIs' },
    { label: 'Deep debugging', note: 'Tracing down every tricky edge case' },
    { label: 'Tinkering with AI', note: 'Turning ideas into real working tools' },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[26px] rounded-l-[2px] bg-[#D96D54] p-7 text-[#FFF5EA] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#7A2A1A', 0.16)} />

      <div className="relative z-10 flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFE5D8]">
          How I think &amp; learn
        </p>
        <JavaCupSticker size={48} rotate={9} />
      </div>

      <div className="relative z-10 my-auto space-y-2.5">
        {things.map((t) => (
          <div
            key={t.label}
            className="rounded-xl border border-[#FFF5EA]/22 bg-black/14 px-3.5 py-2.5"
          >
            <p className="text-[13.5px] font-semibold leading-tight text-[#FFF8F0]">{t.label}</p>
            <p className="mt-0.5 text-[11.5px] text-[#FFE7D4]/88">{t.note}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#FFE5D8]/80">
        <span>Always learning</span>
        <PillSticker text="NO BUGS*" bg="#FFFDF7" fg="#8C311D" rotate={-4} />
      </div>
    </div>
  );
}

function HobbiesLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[26px] rounded-r-[2px] bg-[#E5A946] p-7 text-[#2A1D08] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8B5E12', 0.16)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#5C3D0A]">
          03 / Hobbies
        </span>
        <SparkleSticker color="#FFFDF7" size={26} rotate={-10} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center">
        <h3 className="text-[clamp(3rem,5.8vw,4.3rem)] font-black leading-[0.88] tracking-[-0.05em] text-[#FFF9EC] drop-shadow-[0_4px_0_rgba(115,74,10,0.28)]">
          PLAY
        </h3>
        {/* Playful sticker collage for all 3 hobbies */}
        <div className="relative mt-4 flex items-center justify-center gap-2">
          <ChessSticker size={64} rotate={-12} />
          <CricketSticker size={68} rotate={4} />
          <FootballSticker size={58} rotate={11} />
        </div>
        <p className="mt-3 font-serif text-[16px] italic text-[#4D3408]">
          Off the keyboard.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-center">
        <PillSticker text="CHESS · CRICKET · FOOTBALL" bg="#2A1D08" fg="#FFF9EC" rotate={-2} />
      </div>
    </div>
  );
}

function HobbiesRight() {
  const hobbies = [
    {
      title: 'Chess',
      note: 'Tactics, calm thinking & endgames.',
      icon: <ChessSticker size={30} rotate={-4} className="hover:scale-100 hover:translate-y-0" />,
    },
    {
      title: 'Cricket',
      note: 'Weekend matches & big chases.',
      icon: <CricketSticker size={30} rotate={5} className="hover:scale-100 hover:translate-y-0" />,
    },
    {
      title: 'Football',
      note: 'Fast games, teamwork & pure energy.',
      icon: <FootballSticker size={28} rotate={-3} className="hover:scale-100 hover:translate-y-0" />,
    },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[26px] rounded-l-[2px] bg-[#EBB65A] p-7 text-[#2A1D08] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8B5E12', 0.1)} />

      <div className="relative z-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C3D0A]">
          When I close VS Code
        </p>
      </div>

      <div className="relative z-10 my-auto space-y-3">
        {hobbies.map((h) => (
          <div
            key={h.title}
            className="flex items-center gap-3.5 rounded-2xl border border-[#2A1D08]/12 bg-[#FFFDF6]/90 px-4 py-3 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4D58D]/55">
              {h.icon}
            </span>
            <div>
              <h4 className="text-[15px] font-bold leading-tight text-[#231806]">{h.title}</h4>
              <p className="text-[12px] text-[#5C4111]">{h.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5C3D0A]">
        <span>Balance matters</span>
        <CricketSticker size={36} rotate={12} />
      </div>
    </div>
  );
}

function JapanLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[26px] rounded-r-[2px] bg-[#212848] p-7 text-[#F5F2EC] sm:p-8">
      {/* Night sky dot pattern + soft rising sun + Mt Fuji silhouette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#A8B7F5', 0.14)} />
      <svg
        aria-hidden="true"
        viewBox="0 0 360 220"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-95"
      >
        <circle cx="180" cy="84" r="52" fill="#D94A4A" opacity="0.94" />
        {/* Iconic graceful curved Mt. Fuji slope with flat crater peak */}
        <path
          d="M-20 220 Q85 190 154 110 L206 110 Q275 190 380 220 Z"
          fill="#141933"
        />
        <path
          d="M154 110 L206 110 Q218 126 232 142 L212 135 L196 146 L180 132 L164 146 L148 135 L128 142 Q142 126 154 110 Z"
          fill="#F4F6FD"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#B8C4F0]">
          04 / My Aim
        </span>
        <SakuraSticker size={40} rotate={-14} />
      </div>

      <div className="relative z-10 mt-6 flex flex-col items-center text-center">
        <p className="font-serif text-[20px] tracking-[0.28em] text-[#F6A6B8]">日本</p>
        <h3 className="mt-1 text-[clamp(2.8rem,5.2vw,3.9rem)] font-black leading-[0.9] tracking-[-0.045em] text-[#FFFDF7]">
          JAPAN
        </h3>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <ToriiSticker size={52} rotate={-6} />
        <SakuraSticker size={32} rotate={18} />
      </div>
    </div>
  );
}

function JapanRight() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[26px] rounded-l-[2px] bg-[#283157] p-7 text-[#F5F2EC] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#A8B7F5', 0.1)} />

      <div className="relative z-10 flex items-center justify-between">
        <FlightTicketSticker rotate={-4} />
        <RamenSticker size={48} rotate={8} />
      </div>

      <div className="relative z-10 my-auto">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F6A6B8]">
          The Dream Destination
        </p>
        <h4 className="mt-2 font-serif text-[25px] leading-[1.15] text-[#FFFDF7]">
          My aim is to live &amp; build software in Japan.
        </h4>
        <p className="mt-3 text-[13px] leading-[1.6] text-[#C8D0EC]">
          Drawn to the craft, precision engineering, and culture — already keeping a Japanese resume ready.
        </p>
        <a
          href={RESUMES.jp.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFFDF7] transition-colors hover:bg-white/22"
        >
          <span>日本語 Resume</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#B8C4F0]/80">
        <span>Tokyo · Soon</span>
        <PillSticker text="GOAL" bg="#F6A6B8" fg="#211626" rotate={4} />
      </div>
    </div>
  );
}

function BuildLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[26px] rounded-r-[2px] bg-[#2D5A50] p-7 text-[#F3F8F5] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8FD4C0', 0.14)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#BCE5D8]">
          05 / Craft
        </span>
        <PillSticker text="SHIP IT" bg="#E5A946" fg="#1E170A" rotate={5} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <JavaCupSticker size={62} rotate={-9} className="mb-3" />
        <h3 className="text-[clamp(2.8rem,5.2vw,4rem)] font-black leading-[0.88] tracking-[-0.05em] text-[#F5FBF8]">
          BUILD
        </h3>
        <p className="mt-3 max-w-[230px] font-serif text-[15.5px] italic text-[#D3EFE5]">
          Turning ideas into dependable software, one commit at a time.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#BCE5D8]/80">
        <span>Spendl · Examia</span>
        <span>FreeCanvas · FROST</span>
      </div>
    </div>
  );
}

function BuildRight() {
  const stats = [
    { value: '04', label: 'Projects', href: 'work' },
    { value: '14', label: 'Certificates', href: 'certificates' },
    { value: '45', label: 'LeetCode', href: '' },
    { value: 'Java 21', label: 'Core Stack', href: 'skills' },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[26px] rounded-l-[2px] bg-[#366A5E] p-7 text-[#F3F8F5] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8FD4C0', 0.1)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BCE5D8]">
          Snapshot
        </span>
        <SparkleSticker color="#F6D365" size={26} rotate={-12} />
      </div>

      <div className="relative z-10 my-auto grid grid-cols-2 gap-3">
        {stats.map((s) =>
          s.href ? (
            <a
              key={s.label}
              href={`#${s.href}`}
              onClick={(e) => {
                e.stopPropagation();
                scrollToId(e, s.href);
              }}
              className="rounded-2xl border border-white/15 bg-white/10 p-3.5 transition-colors hover:bg-white/18"
            >
              <p className="text-[22px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums">
                {s.value}
              </p>
              <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#CDEEE3]">
                {s.label} ↓
              </p>
            </a>
          ) : (
            <div
              key={s.label}
              className="rounded-2xl border border-white/15 bg-white/10 p-3.5"
            >
              <p className="text-[22px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums">
                {s.value}
              </p>
              <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#CDEEE3]">
                {s.label}
              </p>
            </div>
          )
        )}
      </div>

      <div className="relative z-10 flex items-center justify-end gap-2">
        <KeycapSticker label="SQL" bg="#1E2028" fg="#BCE5D8" rotate={-4} />
        <KeycapSticker label="AI" bg="#1E2028" fg="#F6D365" rotate={6} />
      </div>
    </div>
  );
}

function BackCoverFace({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-l-[26px] rounded-r-[3px] bg-[#181A20] p-8 text-[#F5F1E8] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-38deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 2px, transparent 2px, transparent 26px)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-black/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-l-[26px] ring-1 ring-inset ring-white/10"
      />

      <span className="relative z-10 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/45">
        Back Cover
      </span>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="mb-4 flex items-center gap-2">
          <SakuraSticker size={36} rotate={-10} />
          <ChessSticker size={44} rotate={8} />
        </div>
        <h3 className="font-serif text-[36px] leading-none text-[#F7F3EA]">The End.</h3>
        <p className="mt-2.5 max-w-[210px] font-serif text-[14px] italic text-white/60">
          Still learning, building &amp; aiming east.
        </p>
      </div>

      <button
        type="button"
        data-no-ripple
        onClick={(e) => {
          e.stopPropagation();
          onRestart();
        }}
        className="relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/90 transition-colors hover:bg-white/20"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Read Again</span>
      </button>
    </div>
  );
}

/* ───────────────────────── Main Interactive Book ───────────────────────── */

export function AboutBook() {
  const [spread, setSpread] = useState(0); // 0 = Cover, 1..5 = Inner Spreads, 6 = Back Cover
  const [direction, setDirection] = useState<1 | -1>(1);
  const [prevSpread, setPrevSpread] = useState<number | null>(null);
  const [flippingIdx, setFlippingIdx] = useState<number | null>(null);
  const [jumpInfo, setJumpInfo] = useState<{ from: number; to: number } | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Subtle GPU-only mouse tilt (zero React re-renders per pointermove)
  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (!stage || !tilt) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;
      tilt.style.transform = `perspective(1800px) rotateX(${cx.toFixed(3)}deg) rotateY(${cy.toFixed(3)}deg)`;
      if (Math.abs(tx - cx) > 0.015 || Math.abs(ty - cy) > 0.015) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      ty = nx * 6.5;
      tx = -ny * 4.5;
      schedule();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      schedule();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(LEAF_COUNT, next));
    if (clamped === spread) return;
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    const diff = clamped - spread;
    const isMulti = Math.abs(diff) > 1;
    setDirection(diff > 0 ? 1 : -1);
    setPrevSpread(spread);
    setFlippingIdx(isMulti ? null : diff > 0 ? spread : spread - 1);
    setJumpInfo(isMulti ? { from: spread, to: clamped } : null);
    setSpread(clamped);
    const totalMs = isMulti ? 680 + (Math.abs(diff) - 1) * 85 + 80 : FLIP_MS + 40;
    flipTimerRef.current = window.setTimeout(() => {
      setFlippingIdx(null);
      setPrevSpread(null);
      setJumpInfo(null);
    }, totalMs);
  };

  const next = () => goTo(spread + 1);
  const prev = () => goTo(spread - 1);

  const leaves = [
    { front: <CoverFront onOpen={() => goTo(1)} />, back: <IntroLeft /> },
    { front: <IntroRight />, back: <CuriosityLeft /> },
    { front: <CuriosityRight />, back: <HobbiesLeft /> },
    { front: <HobbiesRight />, back: <JapanLeft /> },
    { front: <JapanRight />, back: <BuildLeft /> },
    { front: <BuildRight />, back: <BackCoverFace onRestart={() => goTo(0)} /> },
  ];

  // Mobile card deck slides (readable full-width cards with all stickers + full details)
  const mobileCards = [
    <CoverFront key="m0" onOpen={() => goTo(1)} />,
    <div key="m1" className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#EDD1CA] p-5 text-[#2A1F21]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8E5D59', 0.12)} />
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#6B4A4A]">01 / Intro</span>
        <PillSticker text="PUNE, IN" bg="#FFFDF7" fg="#2A1F21" rotate={4} />
      </div>
      <div className="relative z-10 my-auto space-y-3">
        <div className="flex items-center gap-2.5">
          <GradCapSticker size={44} rotate={-8} />
          <h3 className="font-serif text-[28px] italic leading-none text-[#2A1F21]">Hello, I&apos;m Rudra.</h3>
        </div>
        <div className="rounded-2xl border border-[#2A1F21]/10 bg-[#FFFBF8]/92 p-3.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#7D5858]">Education · 2nd Year</p>
          <p className="mt-1 text-[14px] font-semibold text-[#2A1F21]">{PROFILE.degree}</p>
          <p className="text-[12px] text-[#5E4344]">{PROFILE.university}</p>
        </div>
        <div className="rounded-2xl border border-[#2A1F21]/10 bg-[#FFFBF8]/92 p-3.5">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#7D5858]">
            <span>LeetCode</span>
            <a href={LEETCODE_STATS.profileUrl} target="_blank" rel="noopener noreferrer" className="text-[#2A1F21] underline">@{LEETCODE_STATS.username}</a>
          </div>
          <p className="mt-1 text-[24px] font-bold leading-none text-[#2A1F21] tabular-nums">{LEETCODE_STATS.totalSolved} <span className="text-[12px] font-normal text-[#5E4344]">solved</span></p>
          <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[#E6CFC9]">
            <div className="h-full bg-emerald-600" style={{ width: `${(LEETCODE_STATS.easy / LEETCODE_STATS.totalSolved) * 100}%` }} />
            <div className="h-full bg-amber-500" style={{ width: `${(LEETCODE_STATS.medium / LEETCODE_STATS.totalSolved) * 100}%` }} />
            <div className="h-full bg-rose-500" style={{ width: `${(LEETCODE_STATS.hard / LEETCODE_STATS.totalSolved) * 100}%` }} />
          </div>
          <p className="mt-1.5 font-mono text-[9.5px] text-[#5E4344]">● {LEETCODE_STATS.easy}E · ● {LEETCODE_STATS.medium}M · ● {LEETCODE_STATS.hard}H</p>
        </div>
      </div>
      <div className="relative z-10 flex items-center justify-end gap-2">
        <KeycapSticker label="DSA" bg="#2A1F21" fg="#FFFDF7" rotate={-5} />
        <PillSticker text="JAVA 21" bg="#E5A946" fg="#1E170A" rotate={4} />
      </div>
    </div>,
    <div key="m2" className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#CF5F47] p-6 text-[#FFF5EA]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#7A2A1A', 0.2)} />
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#FFF5EA]/80">02 / Mindset</span>
        <PillSticker text="0x21" bg="#1E2028" fg="#F6D365" rotate={6} />
      </div>
      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <GlassesSticker size={66} rotate={-7} />
        <h3 className="mt-1 text-[38px] font-black leading-[0.9] tracking-[-0.045em] text-[#FFF6EC]">CURIOUS</h3>
        <div className="mt-3 w-full space-y-1.5 text-left">
          {[
            { l: 'Algorithms & DSA', n: 'Graphs, DP & LeetCode puzzles' },
            { l: 'Backend craft', n: 'Java 21, Spring Boot & APIs' },
            { l: 'Deep debugging', n: 'Tracing down tricky edge cases' },
            { l: 'Tinkering with AI', n: 'Building useful tools from scratch' },
          ].map((t) => (
            <div key={t.l} className="rounded-xl border border-[#FFF5EA]/22 bg-black/14 px-3 py-2">
              <p className="text-[12.5px] font-semibold leading-tight text-[#FFF8F0]">{t.l}</p>
              <p className="text-[10.5px] text-[#FFE7D4]/88">{t.n}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 flex items-center justify-between">
        <KeycapSticker label="</>" bg="#1E2028" fg="#FFF6EC" rotate={-7} />
        <JavaCupSticker size={44} rotate={8} />
      </div>
    </div>,
    <div key="m3" className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#E5A946] p-5 text-[#2A1D08]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8B5E12', 0.14)} />
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C3D0A]">03 / Hobbies</span>
        <SparkleSticker color="#FFFDF7" size={24} rotate={-10} />
      </div>
      <div className="relative z-10 my-auto">
        <div className="mb-3 flex items-center justify-center gap-1.5">
          <ChessSticker size={48} rotate={-10} />
          <CricketSticker size={52} rotate={3} />
          <FootballSticker size={44} rotate={10} />
        </div>
        <h3 className="text-center text-[34px] font-black leading-none tracking-[-0.04em] text-[#FFF9EC]">PLAY</h3>
        <div className="mt-3 space-y-2">
          {[
            { t: 'Chess', d: 'Tactics, calm thinking & endgames.', icon: <ChessSticker size={26} rotate={-4} className="hover:scale-100 hover:translate-y-0" /> },
            { t: 'Cricket', d: 'Weekend matches & big chases.', icon: <CricketSticker size={26} rotate={4} className="hover:scale-100 hover:translate-y-0" /> },
            { t: 'Football', d: 'Fast games, teamwork & energy.', icon: <FootballSticker size={24} rotate={-3} className="hover:scale-100 hover:translate-y-0" /> },
          ].map((h) => (
            <div key={h.t} className="flex items-center gap-3 rounded-xl border border-[#2A1D08]/12 bg-[#FFFDF6]/92 px-3 py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4D58D]/55">{h.icon}</span>
              <div>
                <p className="text-[13.5px] font-bold leading-tight text-[#231806]">{h.t}</p>
                <p className="text-[11px] text-[#5C4111]">{h.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 flex justify-center">
        <PillSticker text="OFF THE KEYBOARD" bg="#2A1D08" fg="#FFF9EC" rotate={-2} />
      </div>
    </div>,
    <div key="m4" className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#212848] p-6 text-[#F5F2EC]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#A8B7F5', 0.14)} />
      <svg aria-hidden="true" viewBox="0 0 360 160" className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-92">
        <circle cx="180" cy="62" r="40" fill="#D94A4A" opacity="0.92" />
        <path d="M-20 160 Q85 135 154 78 L206 78 Q275 135 380 160 Z" fill="#141933" />
        <path d="M154 78 L206 78 Q218 92 230 104 L211 98 L196 107 L180 96 L164 107 L149 98 L130 104 Q142 92 154 78 Z" fill="#F4F6FD" />
      </svg>
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#B8C4F0]">04 / My Aim</span>
        <FlightTicketSticker rotate={4} />
      </div>
      <div className="relative z-10 my-auto text-center">
        <p className="font-serif text-[18px] tracking-[0.26em] text-[#F6A6B8]">日本</p>
        <h3 className="text-[44px] font-black leading-[0.9] tracking-[-0.04em] text-[#FFFDF7]">JAPAN</h3>
        <p className="mx-auto mt-3 max-w-[250px] text-[13px] leading-[1.55] text-[#D7DEF5]">
          My aim is to live &amp; build software in Japan — drawn to the craft &amp; culture.
        </p>
        <a
          href={RESUMES.jp.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFFDF7]"
        >
          <span>日本語 Resume</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="relative z-10 flex items-center justify-between">
        <ToriiSticker size={46} rotate={-6} />
        <RamenSticker size={42} rotate={8} />
      </div>
    </div>,
    <BuildRight key="m5" />,
    <BackCoverFace key="m6" onRestart={() => goTo(0)} />,
  ];

  const bookShiftX = spread === 0 ? '-25%' : '0%';

  return (
    <div
      className="relative mx-auto flex w-full max-w-[1080px] flex-col items-center outline-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 48) {
          if (dx < 0) next();
          else prev();
        }
      }}
      aria-label="Interactive book about Rudra Chaudhari — use left and right arrows to turn pages"
    >
      {/* ── DESKTOP / TABLET 3D TWO-PAGE BOARD BOOK ── */}
      <div className="relative hidden w-full items-center justify-center md:flex">
        {/* Hand-drawn Left Arrow */}
        <button
          type="button"
          data-no-ripple
          onClick={prev}
          disabled={spread === 0}
          aria-label="Previous page"
          className={`mr-4 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95 lg:mr-6 ${
            spread === 0 ? 'pointer-events-none opacity-0' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <svg width="40" height="22" viewBox="0 0 40 22" fill="none">
            <path d="M38 14 C28 9, 14 9, 3 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M10 6 L3 13 L11 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* 3D Perspective Stage */}
        <div ref={stageRef} className="relative w-full max-w-[840px] py-4">
          <div
            ref={tiltRef}
            style={{
              transformStyle: 'preserve-3d',
              transform: 'perspective(1800px) rotateX(0deg) rotateY(0deg)',
            }}
          >
            {/* Outer book frame (shifts -25% when cover is closed so it sits dead-center) */}
            <div
              style={{
                transform: `translate3d(${bookShiftX}, 0, 0)`,
                transition: `transform ${FLIP_MS}ms ${FLIP_EASE}`,
                transformStyle: 'preserve-3d',
              }}
              className="relative mx-auto aspect-[16/10] w-full"
            >
              {/* Grounded contact shadow beneath the book */}
              <div
                aria-hidden="true"
                style={{
                  left: spread === 0 ? '50%' : '2%',
                  right: spread === LEAF_COUNT ? '50%' : '2%',
                  transition: `left ${FLIP_MS}ms ${FLIP_EASE}, right ${FLIP_MS}ms ${FLIP_EASE}`,
                }}
                className="pointer-events-none absolute -bottom-5 h-10 rounded-full bg-black/35 blur-2xl"
              />

              {/* Stacked page-thickness edge on closed front cover (only once Cover finishes closing) */}
              {spread === 0 && !jumpInfo && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[-4px] left-[50%] right-[-6px] top-[5px] rounded-r-[26px] border-b-[4px] border-r-[5px] border-[#C9C1B4]/85 bg-[#E6DFD2]"
                />
              )}

              {/* Right-side closing links panel (mirrors frame f_14 of the reference video!) */}
              <div
                style={{
                  opacity: spread === LEAF_COUNT ? 1 : 0,
                  transform: spread === LEAF_COUNT ? 'translate3d(0, 0, 0)' : 'translate3d(16px, 0, 0)',
                  transition: 'opacity 550ms cubic-bezier(0.22,1,0.36,1) 250ms, transform 650ms cubic-bezier(0.22,1,0.36,1) 250ms',
                  pointerEvents: spread === LEAF_COUNT ? 'auto' : 'none',
                }}
                className="absolute inset-y-0 left-[50%] right-0 flex flex-col justify-center gap-5 pl-12 pr-6 text-[var(--ink)]"
              >
                <p className="font-serif text-[14px] italic text-[var(--ink-muted)]">
                  More places to find me
                </p>
                {[
                  { kind: 'Code', label: 'GitHub', href: PROFILE.github },
                  { kind: 'Connect', label: 'LinkedIn', href: PROFILE.linkedin },
                  { kind: 'Practice', label: 'LeetCode', href: PROFILE.leetcode },
                  { kind: 'Japan Goal', label: 'Resume (日本語)', href: RESUMES.jp.pdfUrl },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-0.5 border-b border-[var(--rule-subtle)] pb-3 transition-opacity hover:opacity-75"
                  >
                    <span className="font-serif text-[12px] italic text-[var(--ink-muted)]">
                      {item.kind}:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[18px] font-medium tracking-[-0.02em]">
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                ))}
              </div>

              {/* 6 Physical 3D Leaves */}
              {leaves.map((leaf, i) => {
                const isFlipped = i < spread;
                const inForwardJump = jumpInfo !== null && jumpInfo.to > jumpInfo.from && i >= jumpInfo.from && i < jumpInfo.to;
                const inBackwardJump = jumpInfo !== null && jumpInfo.to < jumpInfo.from && i >= jumpInfo.to && i < jumpInfo.from;
                const inMultiJump = inForwardJump || inBackwardJump;

                const order = inForwardJump
                  ? i - jumpInfo!.from
                  : inBackwardJump
                    ? jumpInfo!.from - 1 - i
                    : 0;
                const dur = inMultiJump ? 680 : FLIP_MS;
                const delay = inMultiJump ? order * 85 : 0;

                const zIndex =
                  flippingIdx === i ? 50 : isFlipped ? 20 + i : 20 + (leaves.length - i);

                // Hide buried leaves behind the active spread so their rounded edges never bleed through!
                const isLeafVisible =
                  i === spread - 1 ||
                  i === spread ||
                  inMultiJump ||
                  (flippingIdx !== null && i === flippingIdx) ||
                  (prevSpread !== null && (i === prevSpread - 1 || i === prevSpread));

                return (
                  <div
                    key={i}
                    style={{
                      transformOrigin: 'left center',
                      transform: isFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)',
                      transition: inMultiJump
                        ? `transform ${dur}ms ${FLIP_EASE} ${delay}ms, z-index 0s linear ${delay + dur * 0.5}ms`
                        : `transform ${dur}ms ${FLIP_EASE}`,
                      transformStyle: 'preserve-3d',
                      zIndex,
                      visibility: isLeafVisible ? 'visible' : 'hidden',
                    }}
                    className="absolute inset-y-0 left-1/2 w-1/2"
                  >
                    {/* Front Face (Right page before flip — click turns forward) */}
                    <div
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('a, button')) return;
                        if (i > 0 && i < leaves.length) next();
                      }}
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)',
                        pointerEvents: !isFlipped && i === spread ? 'auto' : 'none',
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-r-[26px] rounded-l-[2px] ${
                        !isFlipped && i === spread
                          ? i > 0
                            ? 'cursor-pointer'
                            : ''
                          : 'pointer-events-none [&_*]:!pointer-events-none'
                      }`}
                    >
                      {leaf.front}
                      {/* Inner spine crease shadow */}
                      {i > 0 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/22 via-black/6 to-transparent"
                        />
                      )}
                    </div>

                    {/* Back Face (Left page after flip — click turns back, including Back Cover) */}
                    <div
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('a, button')) return;
                        prev();
                      }}
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)',
                        pointerEvents: isFlipped && i === spread - 1 ? 'auto' : 'none',
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-l-[26px] rounded-r-[2px] ${
                        isFlipped && i === spread - 1
                          ? 'cursor-pointer'
                          : 'pointer-events-none [&_*]:!pointer-events-none'
                      }`}
                    >
                      {leaf.back}
                      {/* Inner spine crease shadow */}
                      {i < leaves.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/22 via-black/6 to-transparent"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hand-drawn Right Arrow */}
        <button
          type="button"
          data-no-ripple
          onClick={next}
          disabled={spread === LEAF_COUNT}
          aria-label="Next page"
          className={`ml-4 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95 lg:ml-6 ${
            spread === LEAF_COUNT ? 'pointer-events-none opacity-0' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <svg width="40" height="22" viewBox="0 0 40 22" fill="none">
            <path d="M2 14 C12 9, 26 9, 37 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M30 6 L37 13 L29 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* ── MOBILE SINGLE-PAGE INTERACTIVE CARD DECK ── */}
      <div className="relative w-full max-w-[380px] md:hidden">
        <div
          onClick={(e) => {
            if (spread === 0) return;
            if ((e.target as HTMLElement).closest('a, button')) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const isRightHalf = e.clientX - rect.left >= rect.width / 2;
            if (isRightHalf) next();
            else prev();
          }}
          className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[26px] shadow-[0_24px_48px_rgba(0,0,0,0.35)]"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={spread}
              custom={direction}
              initial={{ opacity: 0, x: direction * 36, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -direction * 36, scale: 0.97 }}
              transition={{ duration: 0.72, ease: [0.45, 0.05, 0.25, 1] }}
              className="h-full w-full [&>div]:h-full [&>div]:w-full [&>div]:rounded-[26px]"
            >
              {mobileCards[spread]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Prev/Next buttons */}
        <div className="mt-4 flex items-center justify-between px-1">
          <button
            type="button"
            data-no-ripple
            onClick={prev}
            disabled={spread === 0}
            className="rounded-full border border-[var(--rule-strong)] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink)] disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
            {spread + 1} / {DOT_META.length}
          </span>
          <button
            type="button"
            data-no-ripple
            onClick={next}
            disabled={spread === LEAF_COUNT}
            className="rounded-full border border-[var(--rule-strong)] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink)] disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </div>

      {/* ── BOTTOM MAGNIFYING CHAPTER DOCK WITH CURVED ORBIT LABELS ── */}
      <BookChapterDock
        chapters={DOCK_CHAPTERS}
        activeIndex={spread}
        onSelect={goTo}
      />

      {/* Subtle hint caption */}
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
        {spread === 0 ? 'Click cover or hover chapters' : DOT_META[spread].label}
      </p>
    </div>
  );
}
