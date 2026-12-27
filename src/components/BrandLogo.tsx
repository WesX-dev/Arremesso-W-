import { useId } from 'react';

interface BrandCrestIconProps {
  size?: number;
  className?: string;
}

/**
 * Arremesso-W custom brand emblem: bold white geometric W with fiery orange bevel
 * pierced diagonally by a blazing metallic arrow on obsidian dark backdrop.
 */
export function BrandCrestIcon({ size = 34, className = '' }: BrandCrestIconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={`shrink-0 rounded-[22%] shadow-[0_6px_18px_rgba(249,115,22,0.28)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`awBg_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#151a24" />
          <stop offset="100%" stopColor="#090b10" />
        </linearGradient>
        <linearGradient id={`awFire_${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="55%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={`awSteel_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="28" fill={`url(#awBg_${uid})`} />
      <rect
        x="2"
        y="2"
        width="124"
        height="124"
        rx="26"
        fill="none"
        stroke="rgba(249,115,22,0.34)"
        strokeWidth="2.2"
      />
      {/* Fiery orange 3D bevel behind W */}
      <path
        d="M21 34 L37 34 L48.5 76 L61 34 L74.5 34 L87 76 L98.5 34 L114 34 L95.5 98 L80 98 L67.8 59 L55.5 98 L40 98 Z"
        fill="#f97316"
        transform="translate(2.6, 2.6)"
      />
      {/* Pure White Bold Geometric W */}
      <path
        d="M21 34 L37 34 L48.5 76 L61 34 L74.5 34 L87 76 L98.5 34 L114 34 L95.5 98 L80 98 L67.8 59 L55.5 98 L40 98 Z"
        fill="#ffffff"
      />
      {/* Diagonal Obsidian Slash Channel */}
      <path
        d="M21 107 L107 21"
        stroke="#090b10"
        strokeWidth="15.5"
        strokeLinecap="round"
      />
      {/* Fiery Flame Trail & Wisps */}
      <path
        d="M12 116 L41 87"
        stroke={`url(#awFire_${uid})`}
        strokeWidth="4.6"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M57 65 Q68 47 85 43"
        fill="none"
        stroke="#fb923c"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M71 69 Q84 58 92 41"
        fill="none"
        stroke="#f97316"
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity="0.88"
      />
      {/* Fletching Feathers */}
      <g fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.7">
        <polygon points="24,96 34,86 43,88 33,98" />
        <polygon points="31,103 41,93 43,102 33,112" />
      </g>
      {/* Metallic Arrow Shaft */}
      <path d="M35 93 L98 30" stroke="#1e293b" strokeWidth="6.8" strokeLinecap="round" />
      <path d="M35 93 L98 30" stroke={`url(#awSteel_${uid})`} strokeWidth="3.3" strokeLinecap="round" />
      <path d="M38 90 L96 32" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      {/* Faceted Arrowhead with Orange Rim Glow */}
      <polygon points="114,14 88,24 98,31 105,40" fill="#f97316" opacity="0.52" />
      <polygon points="113,15 90,25 98,30" fill="#ffffff" />
      <polygon points="113,15 98,30 103,38" fill="#cbd5e1" />
    </svg>
  );
}
