import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { LEETCODE_STATS, PROFILE, RESUMES } from '../data/portfolioData';
import { smoothScrollTo } from './SmoothScroll';
import { BookChapterDock, type DockChapter } from './BookChapterDock';
import {
  ChessSticker,
  CricketSticker,
  FlightTicketSticker,
  FootballSticker,
  FujiSticker,
  GlassesSticker,
  GradCapSticker,
  JavaCupSticker,
  KeycapSticker,
  LaptopSticker,
  LightbulbSticker,
  PillSticker,
  RamenSticker,
  SakuraSticker,
  ShinkansenSticker,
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
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-r-[16px] rounded-l-[3px] bg-[#181A20] p-3 text-[#F5F1E8] select-none sm:rounded-r-[26px] sm:p-9"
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
        className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/45 to-transparent sm:w-3"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-r-[16px] ring-1 ring-inset ring-white/10 sm:rounded-r-[26px]"
      />

      {/* Playful studio 3D corner stickers */}
      <div className="pointer-events-none absolute left-2 top-2 sm:left-4 sm:top-4">
        <LaptopSticker size={80} rotate={-11} />
      </div>
      <div className="pointer-events-none absolute right-2 top-2 sm:right-4 sm:top-4">
        <FujiSticker size={82} rotate={8} />
      </div>
      <div className="pointer-events-none absolute bottom-8 left-2 sm:bottom-12 sm:left-5">
        <ChessSticker size={74} rotate={-10} />
      </div>
      <div className="pointer-events-none absolute bottom-8 right-2 sm:bottom-12 sm:right-4">
        <ShinkansenSticker size={78} rotate={-6} />
      </div>

      <span className="relative z-10 mt-0.5 font-mono text-[6.5px] uppercase tracking-[0.16em] text-white/45 sm:mt-1 sm:text-[9.5px] sm:tracking-[0.22em]">
        Field Guide · Vol. 01
      </span>

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="font-serif text-[12px] italic text-white/75 sm:text-[23px]">
          The little book of
        </p>
        <h3 className="mt-0.5 text-[28px] font-bold leading-[0.95] tracking-[-0.045em] text-[#F7F3EA] sm:mt-1 sm:text-[clamp(2.3rem,4.6vw,3.4rem)]">
          RUDRA
        </h3>
        <svg
          aria-hidden="true"
          viewBox="0 0 180 14"
          className="mt-1 h-2 w-20 text-[#E5A946] sm:mt-2 sm:h-3.5 sm:w-36"
          fill="none"
        >
          <path
            d="M4 9 C48 2, 128 2, 176 8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <p className="mt-1.5 max-w-[140px] font-serif text-[9px] leading-[1.35] text-white/62 sm:mt-3 sm:max-w-[230px] sm:text-[14px] sm:leading-[1.45]">
          A short illustrated guide to code, games &amp; aiming for Japan.
        </p>
      </div>

      <div className="relative z-10 inline-flex items-center gap-1 rounded-full border border-white/18 bg-white/8 px-2.5 py-1 font-mono text-[7px] uppercase tracking-[0.12em] text-white/88 transition-colors hover:bg-white/15 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.16em]">
        <span>Open Book</span>
        <span aria-hidden="true">→</span>
      </div>
    </div>
  );
}

function IntroLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[16px] rounded-r-[2px] bg-[#EDD1CA] p-3 text-[#2A1F21] sm:rounded-l-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8E5D59', 0.14)} />

      <div className="relative z-10 flex items-center justify-between gap-1">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#6B4A4A] sm:text-[9.5px] sm:tracking-[0.18em]">
          01 / Intro
        </span>
        <PillSticker text="PUNE, IN" bg="#FFFDF7" fg="#2A1F21" rotate={4} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-start">
        <div className="mb-1.5 flex items-center gap-1 sm:mb-3 sm:gap-2">
          <GradCapSticker size={84} rotate={-8} />
          <SparkleSticker color="#E5A946" size={32} rotate={12} />
        </div>
        <h3 className="font-serif text-[21px] italic leading-[1.03] tracking-[-0.02em] text-[#2A1F21] sm:text-[clamp(2rem,3.4vw,2.75rem)] sm:leading-[1.04]">
          Hello,
          <br />
          I&apos;m Rudra.
        </h3>
        <p className="mt-1.5 max-w-[160px] text-[9px] leading-[1.4] text-[#4E3839] sm:mt-3 sm:max-w-[260px] sm:text-[13.5px] sm:leading-[1.58]">
          2nd-year B.Tech CSE student at DYPIU Pune building clean backend &amp; full-stack tools.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#7A5656] sm:text-[9.5px] sm:tracking-[0.14em]">
        <span className="truncate">{PROFILE.fullName}</span>
        <span className="shrink-0">2nd Yr</span>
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
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[16px] rounded-l-[2px] bg-[#F3DDD7] p-3 text-[#2A1F21] sm:rounded-r-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8E5D59', 0.1)} />

      <div className="relative z-10 my-auto space-y-2 sm:space-y-3.5">
        {/* Education compact card */}
        <div className="rounded-xl border border-[#2A1F21]/10 bg-[#FFFBF8]/92 p-2.5 shadow-sm sm:rounded-2xl sm:p-4">
          <div className="flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#7D5858] sm:text-[9.5px] sm:tracking-[0.14em]">
            <span>Education</span>
            <span className="rounded-full bg-[#EDD1CA] px-1.5 py-[1px] text-[#2A1F21] sm:px-2 sm:py-0.5">2nd Year</span>
          </div>
          <p className="mt-1 text-[9.5px] font-semibold leading-snug tracking-[-0.015em] text-[#2A1F21] sm:mt-1.5 sm:text-[15px]">
            {PROFILE.degree}
          </p>
          <p className="mt-0.5 text-[8px] leading-tight text-[#5E4344] sm:text-[12.5px]">{PROFILE.university}</p>
        </div>

        {/* LeetCode compact card */}
        <div className="rounded-xl border border-[#2A1F21]/10 bg-[#FFFBF8]/92 p-2.5 shadow-sm sm:rounded-2xl sm:p-4">
          <div className="flex items-center justify-between gap-1.5 font-mono text-[6px] uppercase tracking-[0.08em] text-[#7D5858] sm:text-[9.5px] sm:tracking-[0.14em]">
            <span className="shrink-0">LeetCode</span>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-w-0 items-center gap-0.5 text-[#2A1F21] underline decoration-[#2A1F21]/30 underline-offset-2 hover:decoration-[#2A1F21]"
            >
              <span className="truncate">@{username}</span>
              <ArrowUpRight className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
            </a>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 sm:mt-1.5 sm:gap-2">
            <span className="text-[19px] font-bold leading-none tracking-[-0.04em] text-[#2A1F21] tabular-nums sm:text-[30px]">
              {totalSolved}
            </span>
            <span className="text-[8px] text-[#5E4344] sm:text-[12.5px]">problems solved</span>
          </div>
          <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-[#E6CFC9] sm:mt-2.5 sm:h-2">
            <div className="h-full bg-emerald-600" style={{ width: `${easyPct}%` }} />
            <div className="h-full bg-amber-500" style={{ width: `${mediumPct}%` }} />
            <div className="h-full bg-rose-500" style={{ width: `${hardPct}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-[6.5px] text-[#5E4344] tabular-nums sm:mt-2 sm:gap-3 sm:text-[10px]">
            <span>● {easy} Easy</span>
            <span>● {medium} Med</span>
            <span>● {hard} Hard</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-1 sm:gap-2">
        <LaptopSticker size={64} rotate={-6} />
        <div className="flex items-center gap-1 sm:gap-2">
          <KeycapSticker label="DSA" bg="#2A1F21" fg="#FFFDF7" rotate={-5} />
          <PillSticker text="JAVA 21" bg="#E5A946" fg="#1E170A" rotate={4} />
        </div>
      </div>
    </div>
  );
}

function CuriosityLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[16px] rounded-r-[2px] bg-[#CF5F47] p-3 text-[#FFF5EA] sm:rounded-l-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#7A2A1A', 0.22)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#FFF5EA]/75 sm:text-[9.5px] sm:tracking-[0.18em]">
          02 / Mindset
        </span>
        <PillSticker text="0x21" bg="#1E2028" fg="#F6D365" rotate={6} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <div className="mb-1 flex items-center gap-1 sm:mb-2 sm:gap-2">
          <LightbulbSticker size={72} rotate={-10} />
          <GlassesSticker size={70} rotate={6} />
        </div>
        <h3 className="text-[28px] font-black leading-[0.9] tracking-[-0.045em] text-[#FFF6EC] drop-shadow-[0_3px_0_rgba(122,42,26,0.35)] sm:text-[clamp(2.6rem,4.9vw,3.75rem)] sm:drop-shadow-[0_4px_0_rgba(122,42,26,0.35)]">
          CURIOUS
        </h3>
        <p className="mt-1 font-serif text-[10.5px] italic text-[#FFE7D4] sm:mt-2 sm:text-[17px]">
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
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[16px] rounded-l-[2px] bg-[#D96D54] p-3 text-[#FFF5EA] sm:rounded-r-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#7A2A1A', 0.16)} />

      <div className="relative z-10 flex items-center justify-between">
        <p className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#FFE5D8] sm:text-[10px] sm:tracking-[0.18em]">
          How I think &amp; learn
        </p>
        <JavaCupSticker size={66} rotate={9} />
      </div>

      <div className="relative z-10 my-auto space-y-1.5 sm:space-y-2.5">
        {things.map((t) => (
          <div
            key={t.label}
            className="rounded-lg border border-[#FFF5EA]/22 bg-black/14 px-2 py-1.5 sm:rounded-xl sm:px-3.5 sm:py-2.5"
          >
            <p className="text-[9px] font-semibold leading-tight text-[#FFF8F0] sm:text-[13.5px]">{t.label}</p>
            <p className="mt-0.5 text-[7.5px] leading-tight text-[#FFE7D4]/90 sm:text-[11.5px]">{t.note}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#FFE5D8]/80 sm:text-[9.5px] sm:tracking-[0.14em]">
        <span>Always learning</span>
        <PillSticker text="NO BUGS*" bg="#FFFDF7" fg="#8C311D" rotate={-4} />
      </div>
    </div>
  );
}

function HobbiesLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[16px] rounded-r-[2px] bg-[#E5A946] p-3 text-[#2A1D08] sm:rounded-l-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8B5E12', 0.16)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#5C3D0A] sm:text-[9.5px] sm:tracking-[0.18em]">
          03 / Hobbies
        </span>
        <SparkleSticker color="#FFFDF7" size={26} rotate={-10} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center">
        <h3 className="text-[32px] font-black leading-[0.88] tracking-[-0.05em] text-[#FFF9EC] drop-shadow-[0_3px_0_rgba(115,74,10,0.28)] sm:text-[clamp(3rem,5.8vw,4.3rem)] sm:drop-shadow-[0_4px_0_rgba(115,74,10,0.28)]">
          PLAY
        </h3>
        {/* Playful studio 3D sticker collage for all 3 hobbies */}
        <div className="relative mt-1.5 flex items-center justify-center gap-0.5 sm:mt-3 sm:gap-1">
          <ChessSticker size={84} rotate={-10} />
          <CricketSticker size={90} rotate={3} />
          <FootballSticker size={68} rotate={10} />
        </div>
        <p className="mt-1.5 font-serif text-[10.5px] italic text-[#4D3408] sm:mt-3 sm:text-[16px]">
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
      icon: <ChessSticker size={34} rotate={-4} className="hover:scale-100 hover:translate-y-0" />,
    },
    {
      title: 'Cricket',
      note: 'Weekend matches & big chases.',
      icon: <CricketSticker size={34} rotate={5} className="hover:scale-100 hover:translate-y-0" />,
    },
    {
      title: 'Football',
      note: 'Fast games, teamwork & pure energy.',
      icon: <FootballSticker size={30} rotate={-3} className="hover:scale-100 hover:translate-y-0" />,
    },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[16px] rounded-l-[2px] bg-[#EBB65A] p-3 text-[#2A1D08] sm:rounded-r-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8B5E12', 0.1)} />

      <div className="relative z-10">
        <p className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#5C3D0A] sm:text-[10px] sm:tracking-[0.16em]">
          When I close VS Code
        </p>
      </div>

      <div className="relative z-10 my-auto space-y-1.5 sm:space-y-3">
        {hobbies.map((h) => (
          <div
            key={h.title}
            className="flex items-center gap-2 rounded-xl border border-[#2A1D08]/12 bg-[#FFFDF6]/92 px-2 py-1.5 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:gap-3.5 sm:rounded-2xl sm:px-4 sm:py-3"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4D58D]/55 sm:h-10 sm:w-10 sm:rounded-xl">
              {h.icon}
            </span>
            <div className="min-w-0">
              <h4 className="text-[9.5px] font-bold leading-tight text-[#231806] sm:text-[15px]">{h.title}</h4>
              <p className="text-[7.5px] leading-tight text-[#5C4111] sm:text-[12px]">{h.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#5C3D0A] sm:text-[9.5px] sm:tracking-[0.14em]">
        <span>Balance matters</span>
        <CricketSticker size={54} rotate={10} />
      </div>
    </div>
  );
}

function JapanLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[16px] rounded-r-[2px] bg-[#212848] p-3 text-[#F5F2EC] sm:rounded-l-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#A8B7F5', 0.14)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#B8C4F0] sm:text-[9.5px] sm:tracking-[0.18em]">
          04 / My Aim
        </span>
        <SakuraSticker size={48} rotate={-14} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <p className="font-serif text-[11px] tracking-[0.22em] text-[#F6A6B8] sm:text-[20px] sm:tracking-[0.28em]">日本</p>
        <h3 className="mt-0.5 text-[28px] font-black leading-[0.9] tracking-[-0.045em] text-[#FFFDF7] sm:mt-1 sm:text-[clamp(2.8rem,5.2vw,3.9rem)]">
          JAPAN
        </h3>
        <div className="mt-1.5 flex items-center justify-center sm:mt-3">
          <FujiSticker size={146} rotate={-2} />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <ToriiSticker size={64} rotate={-6} />
        <ShinkansenSticker size={84} rotate={-4} />
      </div>
    </div>
  );
}

function JapanRight() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[16px] rounded-l-[2px] bg-[#283157] p-3 text-[#F5F2EC] sm:rounded-r-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#A8B7F5', 0.1)} />

      <div className="relative z-10 flex items-center justify-between gap-1">
        <FlightTicketSticker rotate={-4} />
        <RamenSticker size={82} rotate={8} />
      </div>

      <div className="relative z-10 my-auto">
        <p className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#F6A6B8] sm:text-[10px] sm:tracking-[0.16em]">
          The Dream Destination
        </p>
        <h4 className="mt-1 font-serif text-[13.5px] leading-[1.15] text-[#FFFDF7] sm:mt-2 sm:text-[25px]">
          My aim is to live &amp; build software in Japan.
        </h4>
        <p className="mt-1.5 text-[8.5px] leading-[1.42] text-[#C8D0EC] sm:mt-3 sm:text-[13px] sm:leading-[1.6]">
          Drawn to the craft, precision engineering, and culture — already keeping a Japanese resume ready.
        </p>
        <a
          href={RESUMES.jp.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2.5 py-1 font-mono text-[7px] uppercase tracking-[0.08em] text-[#FFFDF7] transition-colors hover:bg-white/22 sm:mt-4 sm:gap-1.5 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.12em]"
        >
          <span>日本語 Resume</span>
          <ArrowUpRight className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
        </a>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#B8C4F0]/80 sm:text-[9.5px] sm:tracking-[0.14em]">
        <span>Tokyo · Soon</span>
        <PillSticker text="GOAL" bg="#F6A6B8" fg="#211626" rotate={4} />
      </div>
    </div>
  );
}

function BuildLeft() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[16px] rounded-r-[2px] bg-[#2D5A50] p-3 text-[#F3F8F5] sm:rounded-l-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8FD4C0', 0.14)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#BCE5D8] sm:text-[9.5px] sm:tracking-[0.18em]">
          05 / Craft
        </span>
        <PillSticker text="SHIP IT" bg="#E5A946" fg="#1E170A" rotate={5} />
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <div className="mb-1 flex items-center justify-center gap-1 sm:mb-2 sm:gap-2">
          <LaptopSticker size={84} rotate={-8} />
          <JavaCupSticker size={66} rotate={8} />
        </div>
        <h3 className="text-[30px] font-black leading-[0.88] tracking-[-0.05em] text-[#F5FBF8] sm:text-[clamp(2.8rem,5.2vw,4rem)]">
          BUILD
        </h3>
        <p className="mt-1.5 max-w-[150px] font-serif text-[9.5px] italic leading-[1.35] text-[#D3EFE5] sm:mt-3 sm:max-w-[230px] sm:text-[15.5px]">
          Turning ideas into dependable software, one commit at a time.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-1 font-mono text-[6px] uppercase tracking-[0.06em] text-[#BCE5D8]/80 sm:text-[9.5px] sm:tracking-[0.14em]">
        <span className="truncate">Spendl · Examia</span>
        <span className="truncate">FreeCanvas</span>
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
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[16px] rounded-l-[2px] bg-[#366A5E] p-3 text-[#F3F8F5] sm:rounded-r-[26px] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paperDots('#8FD4C0', 0.1)} />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#BCE5D8] sm:text-[10px] sm:tracking-[0.16em]">
          Snapshot
        </span>
        <SparkleSticker color="#F6D365" size={26} rotate={-12} />
      </div>

      <div className="relative z-10 my-auto grid grid-cols-2 gap-1.5 sm:gap-3">
        {stats.map((s) =>
          s.href ? (
            <a
              key={s.label}
              href={`#${s.href}`}
              onClick={(e) => {
                e.stopPropagation();
                scrollToId(e, s.href);
              }}
              className="rounded-xl border border-white/15 bg-white/10 p-2 transition-colors hover:bg-white/18 sm:rounded-2xl sm:p-3.5"
            >
              <p className="text-[12.5px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[22px]">
                {s.value}
              </p>
              <p className="mt-1 font-mono text-[6.2px] uppercase tracking-[0.06em] text-[#CDEEE3] sm:mt-1.5 sm:text-[9.5px] sm:tracking-[0.12em]">
                {s.label} ↓
              </p>
            </a>
          ) : (
            <div
              key={s.label}
              className="rounded-xl border border-white/15 bg-white/10 p-2 sm:rounded-2xl sm:p-3.5"
            >
              <p className="text-[12.5px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[22px]">
                {s.value}
              </p>
              <p className="mt-1 font-mono text-[6.2px] uppercase tracking-[0.06em] text-[#CDEEE3] sm:mt-1.5 sm:text-[9.5px] sm:tracking-[0.12em]">
                {s.label}
              </p>
            </div>
          )
        )}
      </div>

      <div className="relative z-10 flex items-center justify-end gap-1 sm:gap-2">
        <KeycapSticker label="SQL" bg="#1E2028" fg="#BCE5D8" rotate={-4} />
        <KeycapSticker label="AI" bg="#1E2028" fg="#F6D365" rotate={6} />
      </div>
    </div>
  );
}

function BackCoverFace({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-l-[16px] rounded-r-[3px] bg-[#181A20] p-3.5 text-[#F5F1E8] select-none sm:rounded-l-[26px] sm:p-8">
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
        className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-black/45 to-transparent sm:w-3"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-l-[16px] ring-1 ring-inset ring-white/10 sm:rounded-l-[26px]"
      />

      <span className="relative z-10 font-mono text-[6.5px] uppercase tracking-[0.16em] text-white/45 sm:text-[9.5px] sm:tracking-[0.22em]">
        Back Cover
      </span>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="mb-2 flex items-center gap-1 sm:mb-4 sm:gap-2">
          <SakuraSticker size={46} rotate={-10} />
          <FujiSticker size={68} rotate={-4} />
          <ChessSticker size={64} rotate={8} />
        </div>
        <h3 className="font-serif text-[21px] leading-none text-[#F7F3EA] sm:text-[36px]">The End.</h3>
        <p className="mt-1.5 max-w-[140px] font-serif text-[9.5px] italic text-white/60 sm:mt-2.5 sm:max-w-[210px] sm:text-[14px]">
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
        className="relative z-10 inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[7px] uppercase tracking-[0.1em] text-white/90 transition-colors hover:bg-white/20 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.16em]"
      >
        <RotateCcw className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
        <span>Read Again</span>
      </button>
    </div>
  );
}

/* ───────────────────────── Main Interactive Book ───────────────────────── */

export function AboutBook() {
  const [spread, setSpread] = useState(0); // 0 = Cover, 1..5 = Inner Spreads, 6 = Back Cover
  const [prevSpread, setPrevSpread] = useState<number | null>(null);
  const [flippingIdx, setFlippingIdx] = useState<number | null>(null);
  const [jumpInfo, setJumpInfo] = useState<{ from: number; to: number } | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Subtle GPU-only mouse tilt on desktop fine pointers (never flattens/blurs mobile Retina text)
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
      tilt.style.transform = `rotateX(${cx.toFixed(3)}deg) rotateY(${cy.toFixed(3)}deg)`;
      if (Math.abs(tx - cx) > 0.015 || Math.abs(ty - cy) > 0.015) {
        raf = requestAnimationFrame(tick);
      } else {
        tilt.style.transform = '';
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
      {/* ── UNIFIED 3D TWO-PAGE BOARD BOOK (Desktop, Tablet & Mobile) ── */}
      <div className="relative flex w-full items-center justify-center">
        {/* Hand-drawn Left Arrow (Desktop/Tablet) */}
        <button
          type="button"
          data-no-ripple
          onClick={prev}
          disabled={spread === 0}
          aria-label="Previous page"
          className={`mr-4 hidden h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95 md:flex lg:mr-6 ${
            spread === 0 ? 'pointer-events-none opacity-0' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <svg width="40" height="22" viewBox="0 0 40 22" fill="none">
            <path d="M38 14 C28 9, 14 9, 3 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M10 6 L3 13 L11 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Native 1:1 Retina 3D Perspective Stage (zero CSS scale blur on mobile!) */}
        <div
          ref={stageRef}
          style={{ perspective: '1800px' }}
          className="relative aspect-[16/11.5] w-full max-w-[840px] py-2 sm:aspect-[8/5] sm:py-3"
        >
          <div
            ref={tiltRef}
            style={{
              transformStyle: 'preserve-3d',
            }}
            className="relative h-full w-full"
          >
            {/* Outer book frame (shifts -25% when cover is closed so it sits dead-center) */}
            <div
              style={{
                transform: `translate3d(${bookShiftX}, 0, 0)`,
                transition: `transform ${FLIP_MS}ms ${FLIP_EASE}`,
                transformStyle: 'preserve-3d',
              }}
              className="relative h-full w-full"
            >
              {/* Grounded contact shadow beneath the book */}
              <div
                aria-hidden="true"
                style={{
                  left: spread === 0 ? '50%' : '2%',
                  right: spread === LEAF_COUNT ? '50%' : '2%',
                  transition: `left ${FLIP_MS}ms ${FLIP_EASE}, right ${FLIP_MS}ms ${FLIP_EASE}`,
                }}
                className="pointer-events-none absolute -bottom-3 h-7 rounded-full bg-black/35 blur-xl sm:-bottom-5 sm:h-10 sm:blur-2xl"
              />

              {/* Stacked page-thickness edge on closed front cover (only once Cover finishes closing) */}
              {spread === 0 && !jumpInfo && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[-3px] left-[50%] right-[-4px] top-[3px] rounded-r-[16px] border-b-[3px] border-r-[3px] border-[#C9C1B4]/85 bg-[#E6DFD2] sm:bottom-[-4px] sm:right-[-6px] sm:top-[5px] sm:rounded-r-[26px] sm:border-b-[4px] sm:border-r-[5px]"
                />
              )}

              {/* Right-side closing links panel */}
              <div
                style={{
                  opacity: spread === LEAF_COUNT ? 1 : 0,
                  transform: spread === LEAF_COUNT ? 'translate3d(0, 0, 0)' : 'translate3d(16px, 0, 0)',
                  transition: 'opacity 550ms cubic-bezier(0.22,1,0.36,1) 250ms, transform 650ms cubic-bezier(0.22,1,0.36,1) 250ms',
                  pointerEvents: spread === LEAF_COUNT ? 'auto' : 'none',
                }}
                className="absolute inset-y-0 left-[50%] right-0 flex flex-col justify-center gap-2.5 pl-4 pr-2 text-[var(--ink)] sm:gap-5 sm:pl-12 sm:pr-6"
              >
                <p className="font-serif text-[10px] italic text-[var(--ink-muted)] sm:text-[14px]">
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
                    className="group flex flex-col gap-0.5 border-b border-[var(--rule-subtle)] pb-1.5 transition-opacity hover:opacity-75 sm:pb-3"
                  >
                    <span className="font-serif text-[8.5px] italic text-[var(--ink-muted)] sm:text-[12px]">
                      {item.kind}:
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium tracking-[-0.02em] sm:gap-1.5 sm:text-[18px]">
                      {item.label}
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4" />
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
                      className={`absolute inset-0 overflow-hidden rounded-r-[16px] rounded-l-[2px] sm:rounded-r-[26px] ${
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
                          className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/22 via-black/6 to-transparent sm:w-10"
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
                      className={`absolute inset-0 overflow-hidden rounded-l-[16px] rounded-r-[2px] sm:rounded-l-[26px] ${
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
                          className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-black/22 via-black/6 to-transparent sm:w-10"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hand-drawn Right Arrow (Desktop/Tablet) */}
        <button
          type="button"
          data-no-ripple
          onClick={next}
          disabled={spread === LEAF_COUNT}
          aria-label="Next page"
          className={`ml-4 hidden h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95 md:flex lg:ml-6 ${
            spread === LEAF_COUNT ? 'pointer-events-none opacity-0' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <svg width="40" height="22" viewBox="0 0 40 22" fill="none">
            <path d="M2 14 C12 9, 26 9, 37 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M30 6 L37 13 L29 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Compact Mobile Prev/Next buttons for thumb-friendly turning */}
      <div className="mt-4 flex w-full max-w-[360px] items-center justify-between px-1 md:hidden">
        <button
          type="button"
          data-no-ripple
          onClick={prev}
          disabled={spread === 0}
          className="rounded-full border border-[var(--rule-strong)] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] disabled:opacity-30"
        >
          ← Prev
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
          {spread + 1} / {DOT_META.length}
        </span>
        <button
          type="button"
          data-no-ripple
          onClick={next}
          disabled={spread === LEAF_COUNT}
          className="rounded-full border border-[var(--rule-strong)] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] disabled:opacity-30"
        >
          Next →
        </button>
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
