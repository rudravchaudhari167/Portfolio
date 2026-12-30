import { useId, type ReactNode } from 'react';

interface StickerProps {
  className?: string;
  rotate?: number;
  children: ReactNode;
  title?: string;
}

/**
 * Tactile 3D puffy vinyl die-cut sticker wrapper:
 * - subtle resting 3D tilt (perspective + rotateX/Y/Z)
 * - layered ambient + contact drop-shadow for physical lift off the page
 * - smooth hover pop toward the viewer
 */
export function Sticker({ className = '', rotate = 0, children, title }: StickerProps) {
  return (
    <span
      title={title}
      aria-hidden={!title}
      style={{
        transform: `perspective(420px) rotateX(10deg) rotateY(-6deg) rotateZ(${rotate}deg)`,
        filter:
          'drop-shadow(0 2px 0 rgba(18,16,22,0.22)) drop-shadow(0 7px 10px rgba(0,0,0,0.24)) drop-shadow(0 14px 20px rgba(0,0,0,0.16))',
      }}
      className={`group/sticker pointer-events-auto inline-flex select-none items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:scale-110 hover:[transform:perspective(420px)_rotateX(-4deg)_rotateY(8deg)_rotateZ(0deg)_translateY(-5px)] ${className}`}
    >
      {children}
    </span>
  );
}

/** Puffy 3D die-cut pill badge sticker with domed sheen and extruded rim */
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
        style={{
          backgroundColor: bg,
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 46%, rgba(0,0,0,0.14) 100%)',
          color: fg,
          borderColor: border,
          boxShadow:
            '0 3px 0 rgba(0,0,0,0.22), inset 0 1.5px 1px rgba(255,255,255,0.7), inset 0 -1.5px 2px rgba(0,0,0,0.14)',
        }}
        className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border-[3px] px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em] sm:text-[10px]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-[1px] h-[42%] rounded-full bg-gradient-to-b from-white/45 to-transparent"
        />
        {icon}
        <span className="relative z-10">{text}</span>
      </span>
    </Sticker>
  );
}

/** 3D sculpted mechanical keycap die-cut sticker */
export function KeycapSticker({
  label = '</>',
  bg = '#22242E',
  fg = '#F4EFE6',
  rotate = 6,
  className = '',
}: {
  label?: string;
  bg?: string;
  fg?: string;
  rotate?: number;
  className?: string;
}) {
  return (
    <Sticker rotate={rotate} className={className}>
      <span
        style={{
          backgroundColor: bg,
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.28) 100%)',
          color: fg,
          boxShadow:
            '0 4px 0 #DFD9CD, 0 5px 0 rgba(0,0,0,0.22), inset 0 2px 1px rgba(255,255,255,0.34), inset 0 -4px 0 rgba(0,0,0,0.38)',
        }}
        className="relative inline-flex h-10 min-w-[46px] items-center justify-center overflow-hidden rounded-xl border-[3px] border-[#FFFDF7] px-2.5 font-mono text-[11px] font-bold"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-0.5 h-[40%] rounded-lg bg-gradient-to-b from-white/25 to-transparent"
        />
        <span className="relative z-10 -translate-y-[1px]">{label}</span>
      </span>
    </Sticker>
  );
}

/** 3D Boarding pass / Flight Ticket PNQ → TYO die-cut sticker */
export function FlightTicketSticker({ rotate = 5, className = '' }: { rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="PNQ → Tokyo">
      <div
        style={{
          backgroundImage:
            'linear-gradient(155deg, #FFFDF8 0%, #F5EFE2 55%, #E7DEC9 100%)',
          boxShadow:
            '0 3px 0 #CFC5B0, inset 0 1.5px 1px rgba(255,255,255,0.85), inset 0 -2px 3px rgba(0,0,0,0.08)',
        }}
        className="relative inline-flex items-center gap-2 overflow-hidden rounded-lg border-[3px] border-[#FFFDF7] px-2.5 py-1.5 font-mono text-[9.5px] font-bold tracking-[0.06em] text-[#1A1B24]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-3 -top-3 h-7 w-16 rotate-[-22deg] bg-white/45 blur-[2px]"
        />
        <span className="relative z-10 text-[#D9383A]">✈</span>
        <span className="relative z-10">PNQ</span>
        <span className="relative z-10 text-[#7A7C88]">→</span>
        <span className="relative z-10">TYO</span>
      </div>
    </Sticker>
  );
}

/** 3D Chess Knight vinyl sticker */
export function ChessSticker({ size = 56, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bodyId = `chess-body-${uid}`;
  const goldId = `chess-gold-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Chess">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={bodyId} x1="16" y1="8" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#434759" />
            <stop offset="50%" stopColor="#262834" />
            <stop offset="100%" stopColor="#13141B" />
          </linearGradient>
          <linearGradient id={goldId} x1="18" y1="45" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE8A6" />
            <stop offset="100%" stopColor="#D3A244" />
          </linearGradient>
        </defs>
        {/* 3D extruded lip */}
        <path
          d="M21 56h22c2 0 4-2 4-4v-3c0-3-2-5-5-6 2-5 3-11 2-17 0-7-5-13-13-13l-2-4-4 5c-4 1-7 4-9 8l-3 5c-1 2 0 5 2 6l4 1 3-2-1 5c-3 2-5 4-5 7v2c-2 1-3 3-3 6v3c0 2 2 4 4 4Z"
          fill="#DED8CA"
          stroke="#DED8CA"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Die-cut white top border */}
        <path
          d="M21 53h22c2 0 4-2 4-4v-3c0-3-2-5-5-6 2-5 3-11 2-17 0-7-5-13-13-13l-2-4-4 5c-4 1-7 4-9 8l-3 5c-1 2 0 5 2 6l4 1 3-2-1 5c-3 2-5 4-5 7v2c-2 1-3 3-3 6v3c0 2 2 4 4 4Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect x="18" y="46" width="28" height="6" rx="3" fill={`url(#${bodyId})`} />
        <path
          d="M21 46c0-6 4-9 9-12 2-1 2-4 0-5l-4-2-4 2-3-2 2-5c2-4 6-7 10-8l2-4 3 4c6 1 11 6 11 13 0 6-2 13-5 19H21Z"
          fill={`url(#${bodyId})`}
        />
        <path d="M29 14c4 1 7 4 8 8" stroke={`url(#${goldId})`} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="29.5" cy="21.5" r="2.2" fill="#FFFDF7" />
        <path d="M18.5 46h27" stroke={`url(#${goldId})`} strokeWidth="2.2" />
        {/* Glossy vinyl highlight */}
        <path d="M22 25c2-4 5-7 9-8" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
      </svg>
    </Sticker>
  );
}

/** 3D Cricket Bat & Red Ball vinyl sticker */
export function CricketSticker({ size = 58, rotate = 7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const woodId = `bat-wood-${uid}`;
  const ballId = `cricket-ball-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Cricket">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={woodId} x1="22" y1="25" x2="38" y2="53" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0BC73" />
            <stop offset="55%" stopColor="#D99B52" />
            <stop offset="100%" stopColor="#9E6222" />
          </linearGradient>
          <radialGradient id={ballId} cx="41" cy="39" r="9" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F05D61" />
            <stop offset="65%" stopColor="#C9373B" />
            <stop offset="100%" stopColor="#7C1B1E" />
          </radialGradient>
        </defs>
        <g transform="rotate(-32 30 32)">
          <rect x="24" y="11" width="12" height="44" rx="4" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="6" />
          <rect x="24" y="8" width="12" height="44" rx="4" fill="#FFFDF7" stroke="#FFFDF7" strokeWidth="6" />
          <rect x="27" y="8" width="6" height="17" rx="2.5" fill="#2A2B32" />
          <rect x="27" y="13" width="6" height="2.2" fill="#F4D58D" />
          <rect x="27" y="18" width="6" height="2.2" fill="#F4D58D" />
          <rect x="23" y="25" width="14" height="28" rx="3" fill={`url(#${woodId})`} />
          <path d="M30 25v28" stroke="#9C6020" strokeWidth="1.6" />
          <path d="M25.5 27v21" stroke="white" strokeWidth="1.6" strokeLinecap="round" opacity="0.38" />
        </g>
        <circle cx="44" cy="46" r="10.5" fill="#DDD6C7" />
        <circle cx="44" cy="43" r="10.5" fill="#FFFDF7" />
        <circle cx="44" cy="43" r="8" fill={`url(#${ballId})`} />
        <path d="M38 38c3 3 9 7 12 10" stroke="#FFFDF7" strokeWidth="1.6" strokeDasharray="2 2" strokeLinecap="round" />
        <ellipse cx="41" cy="39.5" rx="2.4" ry="1.4" transform="rotate(-25 41 39.5)" fill="white" opacity="0.45" />
      </svg>
    </Sticker>
  );
}

/** 3D Football vinyl sticker */
export function FootballSticker({ size = 50, rotate = -5, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const ballId = `ball-3d-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Football">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <radialGradient id={ballId} cx="25" cy="22" r="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EAE6DD" />
            <stop offset="100%" stopColor="#BDB6A8" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="35" r="24" fill="#DCD5C6" />
        <circle cx="32" cy="32" r="24" fill="#FFFDF7" />
        <circle cx="32" cy="32" r="19" fill={`url(#${ballId})`} stroke="#1E2028" strokeWidth="2.4" />
        <polygon points="32,22 40,28 37,37 27,37 24,28" fill="#1E2028" />
        <path d="M32 22v-8M40 28l8-3M37 37l5 7M27 37l-5 7M24 28l-8-3" stroke="#1E2028" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M25 14l7 2 7-2" stroke="#1E2028" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="26" cy="20" rx="5.5" ry="2.8" transform="rotate(-24 26 20)" fill="white" opacity="0.65" />
      </svg>
    </Sticker>
  );
}

/** 3D Torii Gate vinyl sticker */
export function ToriiSticker({ size = 60, rotate = -6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const redId = `torii-red-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Japan — Torii Gate">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={redId} x1="12" y1="16" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F05658" />
            <stop offset="55%" stopColor="#D9383A" />
            <stop offset="100%" stopColor="#8E1E20" />
          </linearGradient>
        </defs>
        <path
          d="M8 20c14 3 34 3 48 0l2 6-8 1v4h4v5h-6v22h-7V36H23v22h-7V36h-6v-5h4v-4l-8-1 2-6Z"
          fill="#DDD6C7"
          stroke="#DDD6C7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M8 17c14 3 34 3 48 0l2 6-8 1v4h4v5h-6v22h-7V33H23v22h-7V33h-6v-5h4v-4l-8-1 2-6Z"
          fill="#FFFDF7"
          stroke="#FFFDF7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M8 17c15 3.5 33 3.5 48 0l1.5 4.8c-16 3-35 3-51 0L8 17Z" fill={`url(#${redId})`} />
        <path d="M11 16.2c14 3 28 3 42 0" stroke="#1F1F25" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="12" y="27" width="40" height="4.5" rx="1.5" fill={`url(#${redId})`} />
        <rect x="18" y="22" width="5.5" height="31" rx="1" fill={`url(#${redId})`} />
        <rect x="40.5" y="22" width="5.5" height="31" rx="1" fill={`url(#${redId})`} />
        <rect x="29" y="21" width="6" height="7" rx="1" fill="#1F1F25" />
        <rect x="16" y="49" width="9.5" height="4" rx="1" fill="#1F1F25" />
        <rect x="38.5" y="49" width="9.5" height="4" rx="1" fill="#1F1F25" />
        <path d="M14 19.5c12 2.2 24 2.2 36 0" stroke="white" strokeWidth="1.2" opacity="0.35" strokeLinecap="round" />
      </svg>
    </Sticker>
  );
}

/** 3D Sakura Blossom vinyl sticker */
export function SakuraSticker({ size = 44, rotate = 12, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const petalId = `sakura-petal-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Sakura">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <radialGradient id={petalId} cx="0" cy="-12" r="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD8E2" />
            <stop offset="65%" stopColor="#F6A6B8" />
            <stop offset="100%" stopColor="#DE738D" />
          </radialGradient>
        </defs>
        <g transform="translate(32 35)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={`lip-${a}`}
              transform={`rotate(${a})`}
              d="M0 0 C-10 -8 -12 -22 -4 -25 L0 -20 L4 -25 C12 -22 10 -8 0 0 Z"
              fill="#DDD6C7"
              stroke="#DDD6C7"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          ))}
        </g>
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
              fill={`url(#${petalId})`}
            />
          ))}
          <circle r="5.2" fill="#FFFDF7" />
          <circle r="3.4" fill="#E85A79" />
          <circle cx="-1" cy="-1" r="1.1" fill="#FFD1DC" />
        </g>
      </svg>
    </Sticker>
  );
}

/** 3D Ramen Bowl vinyl sticker */
export function RamenSticker({ size = 50, rotate = -7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bowlId = `ramen-bowl-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Ramen">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={bowlId} x1="13" y1="31" x2="51" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F05658" />
            <stop offset="55%" stopColor="#D9383A" />
            <stop offset="100%" stopColor="#8C1D1F" />
          </linearGradient>
        </defs>
        <path
          d="M11 33h42c-1 14-9 22-21 22S12 47 11 33Z"
          fill="#DDD6C7"
          stroke="#DDD6C7"
          strokeWidth="6"
          strokeLinejoin="round"
        />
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
        <path d="M13 31h38c-1 12-8 19-19 19S14 43 13 31Z" fill={`url(#${bowlId})`} />
        <rect x="24" y="48" width="16" height="4" rx="1.5" fill="#1F1F25" />
        <ellipse cx="32" cy="31" rx="18" ry="4.5" fill="#F6D081" />
        <circle cx="24" cy="30" r="3" fill="#FFFDF7" />
        <circle cx="24" cy="30" r="1.4" fill="#F08A3C" />
        <circle cx="38" cy="30" r="2.8" fill="#467E56" />
        <path d="M17 37h30" stroke="#FFFDF7" strokeWidth="1.6" strokeDasharray="3 2" />
        <path d="M17 34c2 6 5 10 8 12" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
      </svg>
    </Sticker>
  );
}

/** 3D Glossy Glasses vinyl sticker */
export function GlassesSticker({ size = 60, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const lensId = `lens-3d-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Focus & Curiosity">
      <svg width={size} height={size * 0.56} viewBox="0 0 80 44" fill="none">
        <defs>
          <linearGradient id={lensId} x1="10" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8E4FF" />
            <stop offset="55%" stopColor="#69B3EA" />
            <stop offset="100%" stopColor="#3B79B5" />
          </linearGradient>
        </defs>
        <path
          d="M6 15h28c2 0 3 2 3 4v7c0 8-6 14-14 14h-4C11 40 5 34 5 26v-7c0-2 0-4 1-4Zm40 0h28c1 0 1 2 1 4v7c0 8-6 14-14 14h-4c-8 0-14-6-14-14v-7c0-2 1-4 3-4Z"
          fill="#DCD5C6"
          stroke="#DCD5C6"
          strokeWidth="6"
          strokeLinejoin="round"
        />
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
        <rect x="11" y="16" width="20" height="14" rx="6" fill={`url(#${lensId})`} />
        <rect x="49" y="16" width="20" height="14" rx="6" fill={`url(#${lensId})`} />
        <path d="M14 25l6-7M52 25l6-7" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.82" />
        <rect x="35" y="16" width="10" height="4" rx="1.5" fill="#1E2028" />
      </svg>
    </Sticker>
  );
}

/** 3D Graduation Cap vinyl sticker */
export function GradCapSticker({ size = 50, rotate = -9, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const capId = `cap-top-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="B.Tech CSE">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={capId} x1="8" y1="14" x2="56" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B3E4F" />
            <stop offset="100%" stopColor="#14161D" />
          </linearGradient>
        </defs>
        <path d="M32 17L6 29l26 12 26-12L32 17Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="6" strokeLinejoin="round" />
        <path d="M18 35v10c0 4 6 7 14 7s14-3 14-7V35" stroke="#DDD6C7" strokeWidth="6" strokeLinecap="round" />
        <path d="M32 14L6 26l26 12 26-12L32 14Z" fill="#FFFDF7" stroke="#FFFDF7" strokeWidth="6" strokeLinejoin="round" />
        <path d="M18 32v10c0 4 6 7 14 7s14-3 14-7V32" stroke="#FFFDF7" strokeWidth="6" strokeLinecap="round" />
        <path d="M18 32v9c0 3.5 6.3 6.5 14 6.5s14-3 14-6.5v-9L32 38 18 32Z" fill="#2A2B36" />
        <path d="M32 15L8 26l24 11 24-11-24-11Z" fill={`url(#${capId})`} />
        <path d="M17 24l15-7 9 4" stroke="white" strokeWidth="1.5" opacity="0.28" strokeLinecap="round" />
        <path d="M51 27v13" stroke="#EAB84A" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="51" cy="41.5" r="3" fill="#FFD970" />
      </svg>
    </Sticker>
  );
}

/** 3D Java Coffee Cup vinyl sticker */
export function JavaCupSticker({ size = 48, rotate = 6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const cupId = `cup-3d-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Java 21">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id={cupId} x1="17" y1="26" x2="41" y2="51" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F58D64" />
            <stop offset="55%" stopColor="#E06D44" />
            <stop offset="100%" stopColor="#A63F1E" />
          </linearGradient>
        </defs>
        <path d="M16 29h26v14c0 8-5 13-13 13s-13-5-13-13V29Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="6" strokeLinejoin="round" />
        <path d="M42 33h4a5 5 0 0 1 0 10h-4" stroke="#DDD6C7" strokeWidth="6" strokeLinecap="round" />
        <path d="M16 26h26v14c0 8-5 13-13 13s-13-5-13-13V26Z" fill="#FFFDF7" stroke="#FFFDF7" strokeWidth="6" strokeLinejoin="round" />
        <path d="M42 30h4a5 5 0 0 1 0 10h-4" stroke="#FFFDF7" strokeWidth="6" strokeLinecap="round" />
        <path d="M42 30h4a5 5 0 0 1 0 10h-4" stroke="#C8502C" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M17 26h24v13c0 7.5-4.8 12-12 12s-12-4.5-12-12V26Z" fill={`url(#${cupId})`} />
        <ellipse cx="29" cy="26" rx="12" ry="3.2" fill="#5A3320" />
        <path d="M21 31v11c0 3 2 5 4 6" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        <path d="M24 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" stroke="#76A5D6" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </Sticker>
  );
}

/** 3D Compass / Sparkle Star vinyl sticker */
export function SparkleSticker({ color = '#F6D365', size = 28, rotate = 10, className = '' }: { color?: string; size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <path
          d="M20 5.5l3.8 12.2L36 21.5l-12.2 3.8L20 37.5l-3.8-12.2L4 21.5l12.2-3.8L20 5.5Z"
          fill="#DDD6C7"
          stroke="#DDD6C7"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M20 3l3.8 12.2L36 19l-12.2 3.8L20 35l-3.8-12.2L4 19l12.2-3.8L20 3Z"
          fill={color}
          stroke="#FFFDF7"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M20 7l-1.8 6.5L13 15.5l5.2-0.5L20 7Z" fill="white" opacity="0.55" />
      </svg>
    </Sticker>
  );
}
