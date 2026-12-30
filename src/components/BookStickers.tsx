import type { ReactNode } from 'react';

interface StickerProps {
  className?: string;
  rotate?: number;
  size?: number;
  children: ReactNode;
  title?: string;
}

/**
 * Tactile die-cut sticker wrapper with thick warm-white contour,
 * grounded paper drop shadow, playful tilt, and smooth spring hover.
 */
export function Sticker({ className = '', rotate = 0, children, title }: StickerProps) {
  return (
    <span
      title={title}
      aria-hidden={!title}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`group/sticker pointer-events-auto inline-flex select-none items-center justify-center drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:-translate-y-1.5 hover:scale-110 ${className}`}
    >
      {children}
    </span>
  );
}

/** Die-cut round/pill stamp badge sticker */
export function PillSticker({
  text,
  bg = '#FFFDF7',
  fg = '#17171B',
  border = '#FFFDF7',
  rotate = -4,
  className = '',
  icon,
}: {
  text: string;
  bg?: string;
  fg?: string;
  border?: string;
  rotate?: number;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <Sticker rotate={rotate} className={className}>
      <span
        style={{ backgroundColor: bg, color: fg, borderColor: border }}
        className="inline-flex items-center gap-1.5 rounded-full border-[3px] px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] sm:text-[10px]"
      >
        {icon}
        {text}
      </span>
    </Sticker>
  );
}

/** Chess Knight die-cut sticker */
export function ChessSticker({ size = 56, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Chess">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M21 53h22c2 0 4-2 4-4v-3c0-3-2-5-5-6 2-5 3-11 2-17 0-7-5-13-13-13l-2-4-4 5c-4 1-7 4-9 8l-3 5c-1 2 0 5 2 6l4 1 3-2-1 5c-3 2-5 4-5 7v2c-2 1-3 3-3 6v3c0 2 2 4 4 4Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect x="18" y="46" width="28" height="6" rx="3" fill="#1C1D24" />
        <path
          d="M21 46c0-6 4-9 9-12 2-1 2-4 0-5l-4-2-4 2-3-2 2-5c2-4 6-7 10-8l2-4 3 4c6 1 11 6 11 13 0 6-2 13-5 19H21Z"
          fill="#262834"
        />
        <path d="M29 14c4 1 7 4 8 8" stroke="#F4D58D" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="29.5" cy="21.5" r="2" fill="#FFFDF7" />
        <path d="M18 46h28" stroke="#F4D58D" strokeWidth="2" />
      </svg>
    </Sticker>
  );
}

/** Cricket Bat & Red Ball die-cut sticker */
export function CricketSticker({ size = 58, rotate = 7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Cricket">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <g transform="rotate(-32 30 32)">
          <rect x="24" y="8" width="12" height="44" rx="4" fill="#FFFDF7" stroke="#FFFDF7" strokeWidth="6" />
          <rect x="27" y="8" width="6" height="17" rx="2.5" fill="#2A2B32" />
          <rect x="27" y="13" width="6" height="2.2" fill="#F4D58D" />
          <rect x="27" y="18" width="6" height="2.2" fill="#F4D58D" />
          <rect x="23" y="25" width="14" height="28" rx="3" fill="#D99B52" />
          <path d="M30 25v28" stroke="#B77832" strokeWidth="1.8" />
        </g>
        <circle cx="44" cy="43" r="10.5" fill="#FFFDF7" />
        <circle cx="44" cy="43" r="8" fill="#C9373B" />
        <path d="M38 38c3 3 9 7 12 10" stroke="#FFFDF7" strokeWidth="1.6" strokeDasharray="2 2" strokeLinecap="round" />
      </svg>
    </Sticker>
  );
}

/** Football (Soccer ball) die-cut sticker */
export function FootballSticker({ size = 50, rotate = -5, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Football">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="24" fill="#FFFDF7" />
        <circle cx="32" cy="32" r="19" fill="#F6F4EE" stroke="#1E2028" strokeWidth="2.4" />
        <polygon points="32,22 40,28 37,37 27,37 24,28" fill="#1E2028" />
        <path d="M32 22v-8M40 28l8-3M37 37l5 7M27 37l-5 7M24 28l-8-3" stroke="#1E2028" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M25 14l7 2 7-2" stroke="#1E2028" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Sticker>
  );
}

/** Torii Gate die-cut sticker */
export function ToriiSticker({ size = 60, rotate = -6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Japan — Torii Gate">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M8 17c14 3 34 3 48 0l2 6-8 1v4h4v5h-6v22h-7V33H23v22h-7V33h-6v-5h4v-4l-8-1 2-6Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M8 17c15 3.5 33 3.5 48 0l1.5 4.8c-16 3-35 3-51 0L8 17Z" fill="#D9383A" />
        <path d="M11 16.2c14 3 28 3 42 0" stroke="#1F1F25" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="12" y="27" width="40" height="4.5" rx="1.5" fill="#D9383A" />
        <rect x="18" y="22" width="5.5" height="31" rx="1" fill="#D9383A" />
        <rect x="40.5" y="22" width="5.5" height="31" rx="1" fill="#D9383A" />
        <rect x="29" y="21" width="6" height="7" rx="1" fill="#1F1F25" />
        <rect x="16" y="49" width="9.5" height="4" rx="1" fill="#1F1F25" />
        <rect x="38.5" y="49" width="9.5" height="4" rx="1" fill="#1F1F25" />
      </svg>
    </Sticker>
  );
}

/** Sakura (Cherry Blossom) die-cut sticker */
export function SakuraSticker({ size = 44, rotate = 12, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Sakura">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <g transform="translate(32 32)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0 C-10 -8 -12 -22 -4 -25 L0 -20 L4 -25 C12 -22 10 -8 0 0 Z"
              fill="#FFFDF7"
              stroke="#FFFDF7"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          ))}
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={`p-${a}`}
              transform={`rotate(${a})`}
              d="M0 -2 C-8 -8 -9.5 -20 -3.2 -22.5 L0 -18 L3.2 -22.5 C9.5 -20 8 -8 0 -2 Z"
              fill="#F6A6B8"
            />
          ))}
          <circle r="5" fill="#FFFDF7" />
          <circle r="3.2" fill="#E85A79" />
        </g>
      </svg>
    </Sticker>
  );
}

/** Boarding pass / Flight Ticket PNQ → NRT die-cut sticker */
export function FlightTicketSticker({ rotate = 5, className = '' }: { rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="PNQ → Tokyo">
      <div className="inline-flex items-center gap-2 rounded-lg border-[3px] border-[#FFFDF7] bg-[#F5EFE2] px-2.5 py-1.5 font-mono text-[9.5px] font-bold tracking-[0.06em] text-[#1A1B24] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]">
        <span className="text-[#D9383A]">✈</span>
        <span>PNQ</span>
        <span className="text-[#7A7C88]">→</span>
        <span>TYO</span>
      </div>
    </Sticker>
  );
}

/** Ramen Bowl die-cut sticker */
export function RamenSticker({ size = 50, rotate = -7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Ramen">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M11 30h42c-1 14-9 22-21 22S12 44 11 30Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M22 14c-2 3-2 6 0 9M32 11c-2 3-2 6 0 9M42 14c-2 3-2 6 0 9" stroke="#FFFDF7" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 14c-2 3-2 6 0 9M32 11c-2 3-2 6 0 9M42 14c-2 3-2 6 0 9" stroke="#F6A6B8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M36 27l18-10M39 30l17-8" stroke="#8E5B32" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M13 31h38c-1 12-8 19-19 19S14 43 13 31Z" fill="#D9383A" />
        <rect x="24" y="48" width="16" height="4" rx="1.5" fill="#1F1F25" />
        <ellipse cx="32" cy="31" rx="18" ry="4.5" fill="#F4C97A" />
        <circle cx="24" cy="30" r="3" fill="#FFFDF7" />
        <circle cx="24" cy="30" r="1.4" fill="#F08A3C" />
        <circle cx="38" cy="30" r="2.8" fill="#467E56" />
        <path d="M17 37h30" stroke="#FFFDF7" strokeWidth="1.6" strokeDasharray="3 2" />
      </svg>
    </Sticker>
  );
}

/** Nerd Glasses die-cut sticker */
export function NerdGlassesSticker({ size = 60, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Certified Nerd">
      <svg width={size} height={size * 0.56} viewBox="0 0 80 44" fill="none">
        <path
          d="M6 12h28c2 0 3 2 3 4v7c0 8-6 14-14 14h-4C11 37 5 31 5 23v-7c0-2 0-4 1-4Zm40 0h28c1 0 1 2 1 4v7c0 8-6 14-14 14h-4c-8 0-14-6-14-14v-7c0-2 1-4 3-4Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect x="34" y="15" width="12" height="5" rx="2" fill="#FFFDF7" />
        <rect x="7" y="12" width="28" height="22" rx="9" fill="#1E2028" />
        <rect x="45" y="12" width="28" height="22" rx="9" fill="#1E2028" />
        <rect x="11" y="16" width="20" height="14" rx="6" fill="#77BCEF" opacity="0.88" />
        <rect x="49" y="16" width="20" height="14" rx="6" fill="#77BCEF" opacity="0.88" />
        <path d="M14 25l6-7M52 25l6-7" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <rect x="35" y="16" width="10" height="4" rx="1.5" fill="#1E2028" />
        <rect x="37.5" y="14.5" width="5" height="7" rx="1" fill="#F4EFE6" />
      </svg>
    </Sticker>
  );
}

/** Code Keycap die-cut sticker */
export function KeycapSticker({ label = '</>', bg = '#22242E', fg = '#F4EFE6', rotate = 6, className = '' }: { label?: string; bg?: string; fg?: string; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className}>
      <span
        style={{ backgroundColor: bg, color: fg }}
        className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-xl border-[3px] border-[#FFFDF7] px-2.5 font-mono text-[11px] font-bold shadow-[inset_0_-3px_0_rgba(0,0,0,0.35)]"
      >
        {label}
      </span>
    </Sticker>
  );
}

/** Graduation Cap die-cut sticker */
export function GradCapSticker({ size = 50, rotate = -9, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="B.Tech CSE">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M32 14L6 26l26 12 26-12L32 14Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M18 32v10c0 4 6 7 14 7s14-3 14-7V32" stroke="#FFFDF7" strokeWidth="6" strokeLinecap="round" />
        <path d="M18 32v9c0 3.5 6.3 6.5 14 6.5s14-3 14-6.5v-9L32 38 18 32Z" fill="#2A2B36" />
        <path d="M32 15L8 26l24 11 24-11-24-11Z" fill="#1B1D24" />
        <path d="M51 27v13" stroke="#EAB84A" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="51" cy="41.5" r="3" fill="#EAB84A" />
      </svg>
    </Sticker>
  );
}

/** Java Coffee Cup die-cut sticker */
export function JavaCupSticker({ size = 48, rotate = 6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="Java 21">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M16 26h26v14c0 8-5 13-13 13s-13-5-13-13V26Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M42 30h4a5 5 0 0 1 0 10h-4" stroke="#FFFDF7" strokeWidth="6" strokeLinecap="round" />
        <path d="M42 30h4a5 5 0 0 1 0 10h-4" stroke="#D95F3B" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M17 26h24v13c0 7.5-4.8 12-12 12s-12-4.5-12-12V26Z" fill="#E06D44" />
        <ellipse cx="29" cy="26" rx="12" ry="3.2" fill="#5A3320" />
        <path d="M24 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" stroke="#76A5D6" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </Sticker>
  );
}

/** Tiny 4-point sparkle sticker */
export function SparkleSticker({ color = '#F6D365', size = 28, rotate = 10, className = '' }: { color?: string; size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <path
          d="M20 3l3.8 12.2L36 19l-12.2 3.8L20 35l-3.8-12.2L4 19l12.2-3.8L20 3Z"
          fill={color}
          stroke="#FFFDF7"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </Sticker>
  );
}
