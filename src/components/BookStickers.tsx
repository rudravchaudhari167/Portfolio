import { useId, type CSSProperties, type ReactNode } from 'react';

interface StickerProps {
  className?: string;
  rotate?: number;
  children: ReactNode;
  title?: string;
}

/**
 * Tactile 3D vinyl die-cut sticker wrapper:
 * - gentle resting 3D perspective tilt on desktop (crisp native 2D rotation on mobile to prevent nested layer blur)
 * - crisp layered contact + ambient drop shadows
 * - springy lift toward the viewer on hover
 */
export function Sticker({ className = '', rotate = 0, children, title }: StickerProps) {
  return (
    <span
      title={title}
      aria-hidden={!title}
      style={{ '--stk-rot': `${rotate}deg` } as CSSProperties}
      className={`group/sticker pointer-events-auto inline-flex select-none items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.26))] [transform:rotate(var(--stk-rot))] hover:z-20 hover:scale-110 sm:[filter:drop-shadow(0_2px_0_rgba(18,16,22,0.18))_drop-shadow(0_7px_11px_rgba(0,0,0,0.28))_drop-shadow(0_14px_20px_rgba(0,0,0,0.18))] sm:[transform:perspective(480px)_rotateX(8deg)_rotateY(-5deg)_rotateZ(var(--stk-rot))] sm:hover:[transform:perspective(480px)_rotateX(-4deg)_rotateY(7deg)_rotateZ(0deg)_translateY(-6px)] ${className}`}
    >
      {children}
    </span>
  );
}

/** Shared renderer for studio-rendered 3D transparent WebP vinyl stickers */
function ImageSticker({
  src,
  alt,
  size = 64,
  rotate = 0,
  className = '',
}: {
  src: string;
  alt: string;
  size?: number;
  rotate?: number;
  className?: string;
}) {
  return (
    <Sticker rotate={rotate} className={className} title={alt}>
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        decoding="async"
        draggable={false}
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="pointer-events-none h-[calc(var(--stk-size)*0.54)] w-[calc(var(--stk-size)*0.54)] object-contain sm:h-[var(--stk-size)] sm:w-[var(--stk-size)]"
      />
    </Sticker>
  );
}

/* ────────────────── Studio-Rendered 3D Vinyl Stickers (WebP) ────────────────── */

export function ChessSticker({ size = 76, rotate = -7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/chess.webp" alt="Chess" size={size} rotate={rotate} className={className} />;
}

export function CricketSticker({ size = 78, rotate = 6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/cricket.webp" alt="Cricket" size={size} rotate={rotate} className={className} />;
}

export function RamenSticker({ size = 76, rotate = -6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/ramen.webp" alt="Ramen" size={size} rotate={rotate} className={className} />;
}

export function FujiSticker({ size = 86, rotate = -4, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/fuji.webp" alt="Mount Fuji" size={size} rotate={rotate} className={className} />;
}

export function LaptopSticker({ size = 80, rotate = -5, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/laptop.webp" alt="Developer Laptop" size={size} rotate={rotate} className={className} />;
}

export function GradCapSticker({ size = 76, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/gradcap.webp" alt="B.Tech CSE" size={size} rotate={rotate} className={className} />;
}

export function JavaCupSticker({ size = 70, rotate = 7, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/coffee.webp" alt="Coffee & Java" size={size} rotate={rotate} className={className} />;
}

export function ShinkansenSticker({ size = 84, rotate = 6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return <ImageSticker src="/stickers/shinkansen.webp" alt="Shinkansen Bullet Train" size={size} rotate={rotate} className={className} />;
}

/* ────────────────── Puffy 3D Badges & Keycaps ────────────────── */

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
            'linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.08) 46%, rgba(0,0,0,0.16) 100%)',
          color: fg,
          borderColor: border,
          boxShadow:
            '0 3px 0 rgba(0,0,0,0.22), inset 0 1.5px 1px rgba(255,255,255,0.75), inset 0 -1.5px 2px rgba(0,0,0,0.16)',
        }}
        className="relative inline-flex items-center gap-1 overflow-hidden rounded-full border-[1.5px] px-1.5 py-[1px] font-mono text-[6.5px] font-bold uppercase tracking-[0.06em] whitespace-nowrap sm:gap-1.5 sm:border-[3px] sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.1em]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-[1px] h-[42%] rounded-full bg-gradient-to-b from-white/50 to-transparent"
        />
        {icon}
        <span className="relative z-10">{text}</span>
      </span>
    </Sticker>
  );
}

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
            'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 44%, rgba(0,0,0,0.3) 100%)',
          color: fg,
          boxShadow:
            '0 4px 0 #DFD9CD, 0 5px 0 rgba(0,0,0,0.22), inset 0 2px 1px rgba(255,255,255,0.38), inset 0 -4px 0 rgba(0,0,0,0.4)',
        }}
        className="relative inline-flex h-6 min-w-[26px] items-center justify-center overflow-hidden rounded-md border-[1.5px] border-[#FFFDF7] px-1.5 font-mono text-[7.5px] font-bold sm:h-10 sm:min-w-[46px] sm:rounded-xl sm:border-[3px] sm:px-2.5 sm:text-[11px]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-0.5 h-[40%] rounded-lg bg-gradient-to-b from-white/28 to-transparent"
        />
        <span className="relative z-10 -translate-y-[1px]">{label}</span>
      </span>
    </Sticker>
  );
}

export function FlightTicketSticker({ rotate = 5, className = '' }: { rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className} title="PNQ → Tokyo">
      <div
        style={{
          backgroundImage:
            'linear-gradient(155deg, #FFFDF8 0%, #F5EFE2 55%, #E7DEC9 100%)',
          boxShadow:
            '0 3px 0 #CFC5B0, inset 0 1.5px 1px rgba(255,255,255,0.88), inset 0 -2px 3px rgba(0,0,0,0.08)',
        }}
        className="relative inline-flex items-center gap-1 overflow-hidden rounded-md border-[1.5px] border-[#FFFDF7] px-1.5 py-0.5 font-mono text-[6.5px] font-bold tracking-[0.04em] text-[#1A1B24] sm:gap-2 sm:rounded-lg sm:border-[3px] sm:px-3 sm:py-1.5 sm:text-[9.5px] sm:tracking-[0.06em]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-3 -top-3 h-7 w-16 rotate-[-22deg] bg-white/50 blur-[2px]"
        />
        <span className="relative z-10 text-[#D9383A]">✈</span>
        <span className="relative z-10">PNQ</span>
        <span className="relative z-10 text-[#7A7C88]">→</span>
        <span className="relative z-10">TYO</span>
      </div>
    </Sticker>
  );
}

/* ────────────────── High-Detail 3D Clay-Shaded SVG Stickers ────────────────── */

export function FootballSticker({ size = 62, rotate = -5, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const sphereId = `fb-sphere-${uid}`;
  const patchId = `fb-patch-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Football">
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <defs>
          <radialGradient id={sphereId} cx="30" cy="24" r="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#F0ECE3" />
            <stop offset="82%" stopColor="#C8C1B4" />
            <stop offset="100%" stopColor="#948D80" />
          </radialGradient>
          <linearGradient id={patchId} x1="28" y1="26" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B3E4D" />
            <stop offset="60%" stopColor="#1E2028" />
            <stop offset="100%" stopColor="#0E0F14" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="43" r="31" fill="#DBD4C6" />
        <circle cx="40" cy="40" r="31" fill="#FFFFFF" />
        <circle cx="40" cy="40" r="24.5" fill={`url(#${sphereId})`} stroke="#242630" strokeWidth="1.4" />
        {/* Center pentagon + realistic curved panel seams */}
        <polygon points="40,26 51,34 47,47 33,47 29,34" fill={`url(#${patchId})`} />
        <path d="M40 26v-9.5M51 34l9.5-3.2M47 47l5.8 8.5M33 47l-5.8 8.5M29 34l-9.5-3.2" stroke="#262833" strokeWidth="2.2" strokeLinecap="round" />
        {/* Outer partial pentagons */}
        <path d="M31 16.5 L40 18.5 L49 16.5 L46 15.8 L34 15.8 Z" fill={`url(#${patchId})`} />
        <path d="M60.5 30.8 L63.2 40 L60.2 48 L63.5 41 L62 32 Z" fill={`url(#${patchId})`} />
        <path d="M19.5 30.8 L16.8 40 L19.8 48 L16.5 41 L18 32 Z" fill={`url(#${patchId})`} />
        <path d="M27.2 55.5 L35 61.5 L45 61.5 L52.8 55.5 L47 62.5 L33 62.5 Z" fill={`url(#${patchId})`} />
        {/* Soft studio specular highlight */}
        <ellipse cx="32" cy="24" rx="9" ry="4.5" transform="rotate(-24 32 24)" fill="#FFFFFF" opacity="0.72" />
        <ellipse cx="27" cy="30" rx="3" ry="1.8" transform="rotate(-24 27 30)" fill="#FFFFFF" opacity="0.45" />
      </svg>
    </Sticker>
  );
}

export function ToriiSticker({ size = 68, rotate = -5, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const redId = `tr-red-${uid}`;
  const roofId = `tr-roof-${uid}`;
  const pillarId = `tr-pil-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Torii Gate — Japan">
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <defs>
          <linearGradient id={redId} x1="10" y1="16" x2="70" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F55B54" />
            <stop offset="50%" stopColor="#DC332F" />
            <stop offset="100%" stopColor="#9A1D1B" />
          </linearGradient>
          <linearGradient id={roofId} x1="8" y1="12" x2="72" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#424554" />
            <stop offset="100%" stopColor="#171922" />
          </linearGradient>
          <linearGradient id={pillarId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F26058" />
            <stop offset="45%" stopColor="#D7322D" />
            <stop offset="100%" stopColor="#8E1918" />
          </linearGradient>
        </defs>
        {/* 3D lip */}
        <path d="M9 22c19 4 43 4 62 0l3 7-10 1.4v5h5.5v6h-7.5v27h-8.5v-27h-27v27H18v-27h-7.5v-6H16v-5L6 29l3-7Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="7" strokeLinejoin="round" />
        {/* White vinyl contour */}
        <path d="M9 19c19 4 43 4 62 0l3 7-10 1.4v5h5.5v6h-7.5v27h-8.5v-27h-27v27H18v-27h-7.5v-6H16v-5L6 26l3-7Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
        {/* Pillars */}
        <rect x="21" y="25" width="8.5" height="39" rx="1.5" fill={`url(#${pillarId})`} />
        <rect x="50.5" y="25" width="8.5" height="39" rx="1.5" fill={`url(#${pillarId})`} />
        {/* Stone bases */}
        <rect x="19" y="59" width="12.5" height="6" rx="2" fill="#2A2D38" />
        <rect x="48.5" y="59" width="12.5" height="6" rx="2" fill="#2A2D38" />
        {/* Lower beam (Nuki) */}
        <rect x="12" y="33" width="56" height="6.2" rx="2" fill={`url(#${redId})`} />
        <rect x="14" y="34" width="52" height="1.5" rx="0.7" fill="#FFFFFF" opacity="0.32" />
        {/* Upper vermilion beam (Kasagi under) */}
        <path d="M8 20c20 4.6 44 4.6 64 0l2 6.5c-21 4-47 4-68 0L8 20Z" fill={`url(#${redId})`} />
        {/* Curved dark roof cap */}
        <path d="M7.5 19c20 4.8 45 4.8 65 0l0.8 3.2c-21 4.4-45.6 4.4-66.6 0L7.5 19Z" fill={`url(#${roofId})`} />
        {/* Center gold nameplate */}
        <rect x="35.5" y="24" width="9" height="11" rx="1.5" fill="#1C1E26" stroke="#EAB84A" strokeWidth="1.6" />
        <path d="M40 26.8v5.4M38 29.5h4" stroke="#F8D87B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </Sticker>
  );
}

export function SakuraSticker({ size = 56, rotate = 12, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const petalId = `sk-petal-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Sakura">
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <defs>
          <radialGradient id={petalId} cx="0" cy="-16" r="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE5EC" />
            <stop offset="48%" stopColor="#F9A8BC" />
            <stop offset="100%" stopColor="#D66280" />
          </radialGradient>
        </defs>
        <g transform="translate(40 43)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={`l-${a}`} transform={`rotate(${a})`} d="M0 0 C-13 -10 -15 -28 -5 -31 L0 -25 L5 -31 C15 -28 13 -10 0 0 Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="6" strokeLinejoin="round" />
          ))}
        </g>
        <g transform="translate(40 40)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={`w-${a}`} transform={`rotate(${a})`} d="M0 0 C-13 -10 -15 -28 -5 -31 L0 -25 L5 -31 C15 -28 13 -10 0 0 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
          ))}
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={`p-${a}`} transform={`rotate(${a})`}>
              <path d="M0 -2 C-10 -9 -12 -24 -4 -27.5 L0 -22 L4 -27.5 C12 -24 10 -9 0 -2 Z" fill={`url(#${petalId})`} />
              <path d="M0 -4 L0 -18" stroke="#FFF4F7" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            </g>
          ))}
          <circle r="7.5" fill="#F9D1DB" />
          <circle r="4.6" fill="#E34C72" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <circle key={`s-${a}`} cx={Math.cos((a * Math.PI) / 180) * 8.2} cy={Math.sin((a * Math.PI) / 180) * 8.2} r="1.7" fill="#FFE082" />
          ))}
        </g>
      </svg>
    </Sticker>
  );
}

export function LightbulbSticker({ size = 62, rotate = 6, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const glassId = `lb-glass-${uid}`;
  const baseId = `lb-base-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Ideas & Curiosity">
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <defs>
          <radialGradient id={glassId} cx="34" cy="24" r="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBE0" />
            <stop offset="42%" stopColor="#FFD86B" />
            <stop offset="85%" stopColor="#E69A28" />
            <stop offset="100%" stopColor="#B86B14" />
          </radialGradient>
          <linearGradient id={baseId} x1="29" y1="53" x2="51" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5C6275" />
            <stop offset="100%" stopColor="#232630" />
          </linearGradient>
        </defs>
        {/* 3D lip */}
        <path d="M40 13c-12 0-21 9-21 21 0 8 4 14 9 18 2 2 3 4 3 6h18c0-2 1-4 3-6 5-4 9-10 9-18 0-12-9-21-21-21Zm-9 45v7c0 3 4 6 9 6s9-3 9-6v-7H31Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="7" strokeLinejoin="round" />
        {/* White vinyl contour */}
        <path d="M40 10c-12 0-21 9-21 21 0 8 4 14 9 18 2 2 3 4 3 6h18c0-2 1-4 3-6 5-4 9-10 9-18 0-12-9-21-21-21Zm-9 45v7c0 3 4 6 9 6s9-3 9-6v-7H31Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
        {/* Glass dome */}
        <path d="M40 11c-11.5 0-20 8.5-20 20 0 7.5 3.6 13.2 8.4 17 2 1.6 3.2 3.8 3.2 6h16.8c0-2.2 1.2-4.4 3.2-6 4.8-3.8 8.4-9.5 8.4-17 0-11.5-8.5-20-20-20Z" fill={`url(#${glassId})`} />
        {/* Filament */}
        <path d="M35 45V34l3 3 2-3 2 3 3-3v11" stroke="#FFFDF5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
        {/* Specular highlight */}
        <ellipse cx="30" cy="23" rx="6" ry="3.4" transform="rotate(-38 30 23)" fill="#FFFFFF" opacity="0.72" />
        {/* Screw base */}
        <rect x="30.5" y="53" width="19" height="10.5" rx="3" fill={`url(#${baseId})`} />
        <path d="M31.5 57h17M31.5 60.5h17" stroke="#A6AEBF" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M35 63.5h10c-.6 2.8-2.6 4.2-5 4.2s-4.4-1.4-5-4.2Z" fill="#181A22" />
      </svg>
    </Sticker>
  );
}

export function GlassesSticker({ size = 68, rotate = -8, className = '' }: { size?: number; rotate?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const lensId = `gls-lens-${uid}`;
  return (
    <Sticker rotate={rotate} className={className} title="Focus & Curiosity">
      <svg
        width={size}
        height={size * 0.56}
        viewBox="0 0 80 44"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <defs>
          <linearGradient id={lensId} x1="10" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C8EAFF" />
            <stop offset="50%" stopColor="#69B3EA" />
            <stop offset="100%" stopColor="#2F6CA8" />
          </linearGradient>
        </defs>
        <path d="M6 15h28c2 0 3 2 3 4v7c0 8-6 14-14 14h-4C11 40 5 34 5 26v-7c0-2 0-4 1-4Zm40 0h28c1 0 1 2 1 4v7c0 8-6 14-14 14h-4c-8 0-14-6-14-14v-7c0-2 1-4 3-4Z" fill="#DCD5C6" stroke="#DCD5C6" strokeWidth="6" strokeLinejoin="round" />
        <path d="M6 12h28c2 0 3 2 3 4v7c0 8-6 14-14 14h-4C11 37 5 31 5 23v-7c0-2 0-4 1-4Zm40 0h28c1 0 1 2 1 4v7c0 8-6 14-14 14h-4c-8 0-14-6-14-14v-7c0-2 1-4 3-4Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
        <rect x="34" y="15" width="12" height="5" rx="2" fill="#FFFFFF" />
        <rect x="7" y="12" width="28" height="22" rx="9" fill="#1E2028" />
        <rect x="45" y="12" width="28" height="22" rx="9" fill="#1E2028" />
        <rect x="11" y="16" width="20" height="14" rx="6" fill={`url(#${lensId})`} />
        <rect x="49" y="16" width="20" height="14" rx="6" fill={`url(#${lensId})`} />
        <path d="M14 25l6-7M52 25l6-7" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.88" />
        <rect x="35" y="16" width="10" height="4" rx="1.5" fill="#1E2028" />
      </svg>
    </Sticker>
  );
}

export function SparkleSticker({ color = '#F6D365', size = 30, rotate = 10, className = '' }: { color?: string; size?: number; rotate?: number; className?: string }) {
  return (
    <Sticker rotate={rotate} className={className}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        style={{ '--stk-size': `${size}px` } as CSSProperties}
        className="h-auto w-[calc(var(--stk-size)*0.54)] sm:w-[var(--stk-size)]"
      >
        <path d="M20 5.5l3.8 12.2L36 21.5l-12.2 3.8L20 37.5l-3.8-12.2L4 21.5l12.2-3.8L20 5.5Z" fill="#DDD6C7" stroke="#DDD6C7" strokeWidth="4" strokeLinejoin="round" />
        <path d="M20 3l3.8 12.2L36 19l-12.2 3.8L20 35l-3.8-12.2L4 19l12.2-3.8L20 3Z" fill={color} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
        <path d="M20 7l-1.8 6.5L13 15.5l5.2-0.5L20 7Z" fill="white" opacity="0.6" />
      </svg>
    </Sticker>
  );
}
