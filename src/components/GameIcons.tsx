import { useId } from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export { BrandCrestIcon } from './BrandLogo';

/**
 * Crossed battle blades with gleaming steel edges & golden crossguards
 */
export function BattleSwordsIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`bsGlow_${uid}`} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="rgba(56,189,248,0.42)" />
          <stop offset="100%" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
        <linearGradient id={`bsBlade_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={`bsGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="15" r="14" fill={`url(#bsGlow_${uid})`} />
      {/* Left-to-right blade */}
      <path d="M5 5 L11.5 6.5 L23 18 L18 23 L6.5 11.5 Z" fill={`url(#bsBlade_${uid})`} stroke="#0f172a" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7.2 7.2 L19.5 19.5" stroke="#ffffff" strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
      {/* Right-to-left blade */}
      <path d="M27 5 L25.5 11.5 L14 23 L9 18 L20.5 6.5 Z" fill={`url(#bsBlade_${uid})`} stroke="#0f172a" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24.8 7.2 L12.5 19.5" stroke="#ffffff" strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
      {/* Crossguards */}
      <path d="M7.5 18.5 L13.5 24.5" stroke={`url(#bsGold_${uid})`} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24.5 18.5 L18.5 24.5" stroke={`url(#bsGold_${uid})`} strokeWidth="3.2" strokeLinecap="round" />
      {/* Hilts */}
      <path d="M6.5 25.5 L10.2 21.8" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
      <path d="M25.5 25.5 L21.8 21.8" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="5.8" cy="26.2" r="2.1" fill={`url(#bsGold_${uid})`} stroke="#0f172a" strokeWidth="1.2" />
      <circle cx="26.2" cy="26.2" r="2.1" fill={`url(#bsGold_${uid})`} stroke="#0f172a" strokeWidth="1.2" />
      {/* Clash energy sparkle */}
      <path
        d="M16 10.6 L16.9 13.1 L19.4 14 L16.9 14.9 L16 17.4 L15.1 14.9 L12.6 14 L15.1 13.1 Z"
        fill="#fef9c3"
        className="icon-sparkle-twinkle"
      />
    </svg>
  );
}

/**
 * Sculpted golden Ranked Trophy chalice with emerald/sky jewel & radiant aura
 */
export function RankedTrophyIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-gold ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`rtGlow_${uid}`} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="rgba(253,224,71,0.48)" />
          <stop offset="100%" stopColor="rgba(245,158,11,0)" />
        </radialGradient>
        <linearGradient id={`rtGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="42%" stopColor="#fbbf24" />
          <stop offset="82%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="14" r="14.5" fill={`url(#rtGlow_${uid})`} />
      {/* Handles */}
      <path d="M9 8 H5.5 C4.5 8 4 9 4.2 10.5 C4.7 14 7.2 16 10.2 16" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 8 H26.5 C27.5 8 28 9 27.8 10.5 C27.3 14 24.8 16 21.8 16" fill="none" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
      {/* Cup */}
      <path
        d="M8.5 5 H23.5 V12.5 C23.5 17.5 20.2 20.5 16 20.5 C11.8 20.5 8.5 17.5 8.5 12.5 Z"
        fill={`url(#rtGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Specular rim gloss */}
      <path d="M10.5 7.2 H21.5" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
      {/* Stem & pedestal */}
      <rect x="13.8" y="20" width="4.4" height="4.8" fill="#d97706" stroke="#0f172a" strokeWidth="1.4" />
      <path d="M10 24.5 H22 L23.5 28 H8.5 Z" fill={`url(#rtGold_${uid})`} stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Center star gem */}
      <path d="M16 8.3 L17.3 11 L20.2 11.4 L18 13.4 L18.6 16.3 L16 14.9 L13.4 16.3 L14 13.4 L11.8 11.4 L14.7 11 Z" fill="#fef9c3" stroke="#92400e" strokeWidth="0.9" strokeLinejoin="round" />
      {/* Twinkling crown glints */}
      <path d="M25.5 2.5 L26.2 4.3 L28 5 L26.2 5.7 L25.5 7.5 L24.8 5.7 L23 5 L24.8 4.3 Z" fill="#fef9c3" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Ornate Season Medallion with hourglass crystal & golden laurel ring
 */
export function SeasonScrollIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`ssRim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="48%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`ssSand_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13.2" fill="#0b1936" stroke={`url(#ssRim_${uid})`} strokeWidth="2.4" />
      <path d="M10.5 7.5 H21.5 M10.5 24.5 H21.5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11.8 8.8 H20.2 C20.2 12.6 17.6 14.6 16 16 C14.4 14.6 11.8 12.6 11.8 8.8 Z" fill="#38bdf8" opacity="0.3" stroke="#7dd3fc" strokeWidth="1.3" />
      <path d="M11.8 23.2 H20.2 C20.2 19.4 17.6 17.4 16 16 C14.4 17.4 11.8 19.4 11.8 23.2 Z" fill="#38bdf8" opacity="0.22" stroke="#7dd3fc" strokeWidth="1.3" />
      <path d="M13.6 10.6 H18.4 L16 14.2 Z" fill={`url(#ssSand_${uid})`} />
      <path d="M13.2 22.4 H18.8 L16 18.6 Z" fill={`url(#ssSand_${uid})`} />
      <circle cx="16" cy="16.4" r="1.2" fill="#fef08a" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * RPG Treasure Chest / Shop Crest
 */
export function ShopChestIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-gold ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`scWood_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id={`scGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path d="M4.5 13 C4.5 8 8.5 6 16 6 C23.5 6 27.5 8 27.5 13 V24.5 C27.5 26 26.2 27 24.5 27 H7.5 C5.8 27 4.5 26 4.5 24.5 Z" fill={`url(#scWood_${uid})`} stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="4.5" y="13.5" width="23" height="3.2" fill={`url(#scGold_${uid})`} stroke="#0f172a" strokeWidth="1.2" />
      <rect x="8.5" y="6.8" width="2.8" height="20" fill={`url(#scGold_${uid})`} opacity="0.88" />
      <rect x="20.7" y="6.8" width="2.8" height="20" fill={`url(#scGold_${uid})`} opacity="0.88" />
      <rect x="13" y="12.2" width="6" height="7" rx="1.6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="16" cy="15.5" r="1.5" fill="#38bdf8" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Royal Hero Cloak & Armor Icon (Outfits / Roupas)
 */
export function OutfitCloakIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`ocBody_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c7d2fe" />
          <stop offset="48%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
      </defs>
      <path
        d="M11 5.5 L16 8.5 L21 5.5 L28 10.2 L25 16.2 L21.5 14.5 V26.5 H10.5 V14.5 L7 16.2 L4 10.2 Z"
        fill={`url(#ocBody_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M11.5 18.5 H20.5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points="16,10.5 18.5,13.6 16,16.5 13.5,13.6" fill="#fef08a" stroke="#92400e" strokeWidth="0.9" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Companion Pet Emblem (Emerald Winged Paw)
 */
export function PetCompanionIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-float ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`pcGlow_${uid}`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="rgba(52,211,153,0.42)" />
          <stop offset="100%" stopColor="rgba(16,185,129,0)" />
        </radialGradient>
        <linearGradient id={`pcFill_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="17" r="14" fill={`url(#pcGlow_${uid})`} />
      <circle cx="8.2" cy="13.5" r="3" fill={`url(#pcFill_${uid})`} stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="13.2" cy="8.5" r="3.1" fill={`url(#pcFill_${uid})`} stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="19" cy="8.5" r="3.1" fill={`url(#pcFill_${uid})`} stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="23.8" cy="13.5" r="3" fill={`url(#pcFill_${uid})`} stroke="#0f172a" strokeWidth="1.4" />
      <path
        d="M16 14.2 C11.5 14.2 8.2 17.8 8.8 21.8 C9.2 24.4 11.4 26 13.8 25.4 C15.1 25.1 16.9 25.1 18.2 25.4 C20.6 26 22.8 24.4 23.2 21.8 C23.8 17.8 20.5 14.2 16 14.2 Z"
        fill={`url(#pcFill_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
      />
      <ellipse cx="14.2" cy="18.2" rx="2.1" ry="1.3" fill="#ecfdf5" opacity="0.82" />
    </svg>
  );
}

/**
 * Blazing K.O. Impact Flame Icon
 */
export function KoFlameIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-flame ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`kfOuter_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="46%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>
      <path
        d="M17.2 3.5 C17.8 8.8 13.2 10.8 12.2 14.2 C11.5 12.4 10.6 11.4 10 10.8 C6.8 13.8 5.8 18.2 7.4 22.2 C9 26.2 12.5 28.2 16.4 28.2 C21.8 28.2 25.8 24.2 25.8 18.6 C25.8 12.5 21.4 7.6 17.2 3.5 Z"
        fill={`url(#kfOuter_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 14.5 C18.8 17.2 20.2 19.8 19.6 22.5 C19 24.6 17.5 25.8 15.8 25.8 C13.8 25.8 12.4 24.4 12.4 22.2 C12.4 19.8 14.4 17.5 16.4 14.5 Z"
        fill="#fef9c3"
      />
    </svg>
  );
}

/**
 * Ornate Jeweled Frame Icon (Molduras)
 */
export function FrameGemIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`fgRim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <rect x="5" y="5" width="22" height="22" rx="4.5" fill="none" stroke={`url(#fgRim_${uid})`} strokeWidth="3.2" />
      <rect x="9.2" y="9.2" width="13.6" height="13.6" rx="2.2" fill="#0f2547" stroke="#bae6fd" strokeWidth="1" opacity="0.85" />
      <polygon points="16,2 18.6,5 16,8 13.4,5" fill="#fef08a" stroke="#0f172a" strokeWidth="1" className="icon-sparkle-twinkle" />
      <polygon points="16,24 18.6,27 16,30 13.4,27" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
      <circle cx="5.5" cy="5.5" r="2.2" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1" />
      <circle cx="26.5" cy="5.5" r="2.2" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1" />
    </svg>
  );
}

/**
 * Heraldic Title Crest Ribbon Icon (Títulos)
 */
export function TitleRibbonIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-gold ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`trGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="52%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path d="M9.5 18.5 L7 28.5 L12.5 25.5 L15.5 28.5 L15.5 19" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M22.5 18.5 L25 28.5 L19.5 25.5 L16.5 28.5 L16.5 19" fill="#0284c7" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="16" cy="12.5" r="8.5" fill={`url(#trGold_${uid})`} stroke="#0f172a" strokeWidth="1.6" />
      <path d="M16 7.5 L17.5 10.6 L21 11.1 L18.4 13.5 L19 16.8 L16 15.2 L13 16.8 L13.6 13.5 L11 11.1 L14.5 10.6 Z" fill="#fef9c3" stroke="#92400e" strokeWidth="0.9" strokeLinejoin="round" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Royal Jeweled Crown Icon (VIP) with radiant gold shimmer
 */
export function VipCrownIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-gold ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`vcGlow_${uid}`} cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="rgba(253,224,71,0.46)" />
          <stop offset="100%" stopColor="rgba(245,158,11,0)" />
        </radialGradient>
        <linearGradient id={`vcGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill={`url(#vcGlow_${uid})`} />
      <path
        d="M4 23 L6.2 10.5 L11.8 15.5 L16 7.5 L20.2 15.5 L25.8 10.5 L28 23 Z"
        fill={`url(#vcGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="4.5" y="23" width="23" height="3.6" rx="1.4" fill="#d97706" stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="16" cy="18.2" r="2.3" fill="#f43f5e" stroke="#fef9c3" strokeWidth="0.9" />
      <circle cx="10.2" cy="19.5" r="1.4" fill="#38bdf8" />
      <circle cx="21.8" cy="19.5" r="1.4" fill="#38bdf8" />
      <path d="M16 2.5 L16.7 4.2 L18.4 4.9 L16.7 5.6 L16 7.3 L15.3 5.6 L13.6 4.9 L15.3 4.2 Z" fill="#fef9c3" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Hero Medallion Icon (Profile / Perfil)
 */
export function ProfileHeroIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`phFill_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13" fill="#0d1e3c" stroke={`url(#phFill_${uid})`} strokeWidth="2.2" />
      <circle cx="16" cy="12.2" r="4.4" fill={`url(#phFill_${uid})`} />
      <path d="M8.5 24.5 C9.6 20 12.6 18 16 18 C19.4 18 22.4 20 23.5 24.5" fill={`url(#phFill_${uid})`} />
    </svg>
  );
}

/**
 * Avatar Portrait Icon (Avatares)
 */
export function AvatarMaskIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`amFill_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect x="4.5" y="4.5" width="23" height="23" rx="6" fill="#0e1b38" stroke={`url(#amFill_${uid})`} strokeWidth="2.2" />
      <circle cx="16" cy="13.2" r="4.2" fill={`url(#amFill_${uid})`} />
      <path d="M9.5 24 C10.8 20.2 13.2 18.8 16 18.8 C18.8 18.8 21.2 20.2 22.5 24" fill={`url(#amFill_${uid})`} />
      <path d="M23.5 7.2 L24.3 9.2 L26.3 9.9 L24.3 10.6 L23.5 12.6 L22.7 10.6 L20.7 9.9 L22.7 9.2 Z" fill="#fef08a" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Adventurer Inventory Satchel Icon (Inventário)
 */
export function InventoryBagIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-float ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`ibFill_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#065f46" />
        </linearGradient>
      </defs>
      <path d="M12 9 V6.8 C12 5.3 13.4 4.2 16 4.2 C18.6 4.2 20 5.3 20 6.8 V9" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="6" y="9" width="20" height="18.5" rx="4.5" fill={`url(#ibFill_${uid})`} stroke="#0f172a" strokeWidth="1.6" />
      <path d="M6.5 15.5 H25.5" stroke="#064e3b" strokeWidth="2" />
      <rect x="13.2" y="13.2" width="5.6" height="5.2" rx="1.4" fill="#fef08a" stroke="#0f172a" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Guild / Players Emblem (Jogadores / Multiplayer)
 */
export function PlayersGuildIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`pgMain_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`pgSide_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      {/* Side companion */}
      <circle cx="22.8" cy="12" r="3.4" fill={`url(#pgSide_${uid})`} stroke="#0f172a" strokeWidth="1.3" />
      <path d="M18.2 24.5 C18.8 20.6 20.8 18.8 23.2 18.8 C25.6 18.8 27.6 20.6 28.2 24.5 Z" fill={`url(#pgSide_${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />
      {/* Front hero */}
      <circle cx="12.5" cy="10.8" r="4.4" fill={`url(#pgMain_${uid})`} stroke="#0f172a" strokeWidth="1.5" />
      <path d="M4.5 26 C5.6 20.4 8.6 18 12.5 18 C16.4 18 19.4 20.4 20.5 26 Z" fill={`url(#pgMain_${uid})`} stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Arena Map Compass Icon (Mapas / Arenas)
 */
export function ArenaMapIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-sway ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`amMap_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
      </defs>
      <path d="M4.5 8.5 L11.8 5.5 L20.2 8.8 L27.5 5.8 V23.5 L20.2 26.5 L11.8 23.2 L4.5 26.2 Z" fill={`url(#amMap_${uid})`} stroke="#0f172a" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11.8 5.8 V23.2 M20.2 8.8 V26.2" stroke="#bae6fd" strokeWidth="1.2" opacity="0.65" />
      <path d="M7.5 20 L11 14.5 L14.5 18.2 L18.5 12.8 L23 19.5" fill="none" stroke="#fef08a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Tactical Reticle Icon (Mira)
 */
export function AimCrosshairIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <circle cx="16" cy="16" r="9.5" fill="rgba(16,185,129,0.14)" stroke="#34d399" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="3" fill="#fef08a" stroke="#0f172a" strokeWidth="1.2" className="icon-sparkle-twinkle" />
      <path d="M16 3 V8.5 M16 23.5 V29 M3 16 H8.5 M23.5 16 H29" stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Glossy Mobile-Game Performance Speedometer Dial Icon
 */
export function FpsGaugeIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`fgBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e3a6d" />
          <stop offset="100%" stopColor="#09142a" />
        </linearGradient>
        <linearGradient id={`fgArc_${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="17" r="13" fill={`url(#fgBg_${uid})`} stroke="#070e1d" strokeWidth="2.2" />
      <circle cx="16" cy="17" r="11.2" fill="none" stroke="rgba(186,230,253,0.28)" strokeWidth="1" />
      <path d="M7.5 22 A9.6 9.6 0 1 1 24.5 22" fill="none" stroke="#102546" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M7.5 22 A9.6 9.6 0 0 1 23.8 11.2" fill="none" stroke={`url(#fgArc_${uid})`} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M16 19.2 L22.5 11.4" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="16" cy="19.2" r="3.1" fill="#fbbf24" stroke="#070e1d" strokeWidth="1.5" />
      <circle cx="15.2" cy="18.5" r="1" fill="#ffffff" />
    </svg>
  );
}

/**
 * Crisp Widescreen Display Icon (Tela e Resolução)
 */
export function DisplayMonitorIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`dmScr_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect x="4" y="6" width="24" height="16" rx="3" fill={`url(#dmScr_${uid})`} stroke="#fbbf24" strokeWidth="2" />
      <path d="M12.5 22 V26.5 M19.5 22 V26.5 M9.5 26.5 H22.5" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M7.5 10.5 L12 15 L15.5 12 L20.5 16.5 L24.5 11.5" fill="none" stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Glossy Mobile-Game Metallic Settings Gear Emblem
 */
export function SettingsGearIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-gear ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`sgFill_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={`sgGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M13.6 3.4 H18.4 L19.4 7.1 C20.6 7.5 21.6 8.1 22.5 8.8 L26.1 7.3 L28.8 11.3 L25.8 14.1 C26 15.3 26 16.7 25.8 17.9 L28.8 20.7 L26.1 24.7 L22.5 23.2 C21.6 23.9 20.6 24.5 19.4 24.9 L18.4 28.6 H13.6 L12.6 24.9 C11.4 24.5 10.4 23.9 9.5 23.2 L5.9 24.7 L3.2 20.7 L6.2 17.9 C6 16.7 6 15.3 6.2 14.1 L3.2 11.3 L5.9 7.3 L9.5 8.8 C10.4 8.1 11.4 7.5 12.6 7.1 Z"
        fill={`url(#sgFill_${uid})`}
        stroke="#070e1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="6.1" fill={`url(#sgGold_${uid})`} stroke="#070e1d" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="3.4" fill="#0b1833" />
      <circle cx="16" cy="16" r="2.2" fill="#38bdf8" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Glossy Mobile-Game Speaker Emblem (active or muted)
 */
export function AudioSpeakerIcon({
  size = 20,
  enabled = true,
  className = '',
}: IconProps & { enabled?: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`asSpk_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={enabled ? '#7dd3fc' : '#cbd5e1'} />
          <stop offset="55%" stopColor={enabled ? '#0284c7' : '#64748b'} />
          <stop offset="100%" stopColor={enabled ? '#1e3a8a' : '#334155'} />
        </linearGradient>
      </defs>
      <path
        d="M4.8 11.5 H10.2 L17.8 5.6 V26.4 L10.2 20.5 H4.8 C3.8 20.5 3.1 19.8 3.1 18.8 V13.2 C3.1 12.2 3.8 11.5 4.8 11.5 Z"
        fill={`url(#asSpk_${uid})`}
        stroke="#070e1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M5.4 13.6 H9.6" stroke="#e0f2fe" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
      {enabled ? (
        <>
          <path d="M21 11.2 C23.3 13.5 23.3 18.5 21 20.8" fill="none" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24.6 8 C28.2 12 28.2 20 24.6 24" fill="none" stroke="#7dd3fc" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <path d="M20.8 11.6 L28.2 20.4 M28.2 11.6 L20.8 20.4" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

/**
 * Glossy Mobile-Game Fullscreen Frame Emblem
 */
export function FullscreenToggleIcon({
  size = 19,
  active = false,
  className = '',
}: IconProps & { active?: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`fsGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {active ? (
        <>
          <path
            d="M11.5 5.5 V11.5 H5.5 M20.5 5.5 V11.5 H26.5 M11.5 26.5 V20.5 H5.5 M20.5 26.5 V20.5 H26.5"
            fill="none"
            stroke="#070e1d"
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 5.5 V11.5 H5.5 M20.5 5.5 V11.5 H26.5 M11.5 26.5 V20.5 H5.5 M20.5 26.5 V20.5 H26.5"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M5.5 12 V5.5 H12 M26.5 12 V5.5 H20 M5.5 20 V26.5 H12 M26.5 20 V26.5 H20"
            fill="none"
            stroke="#070e1d"
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 12 V5.5 H12 M26.5 12 V5.5 H20 M5.5 20 V26.5 H12 M26.5 20 V26.5 H20"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      <polygon
        points="16,11.2 20.8,16 16,20.8 11.2,16"
        fill={`url(#fsGold_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Paladin Admin Shield Icon (Strictly shown only for authorized admin)
 */
export function AdminShieldIcon({ size = 19, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`asGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M16 3.5 L26.5 7.5 V16 C26.5 22.5 22 26.8 16 29 C10 26.8 5.5 22.5 5.5 16 V7.5 Z"
        fill={`url(#asGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M11.5 16.2 L14.6 19.4 L21 12.6" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Electrified Quick Duel Bolt Icon
 */
export function QuickDuelBoltIcon({ size = 19, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`qbFill_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <path
        d="M18 3.5 L7.5 17.5 H15.5 L13.8 28.5 L24.8 14 H16.8 Z"
        fill={`url(#qbFill_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Ornate Private Room Key Icon
 */
export function PrivateRoomKeyIcon({ size = 19, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`pkGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="11" cy="14" r="6.2" fill={`url(#pkGold_${uid})`} stroke="#0f172a" strokeWidth="1.6" />
      <circle cx="11" cy="14" r="2.3" fill="#0f172a" />
      <path d="M16.5 14 H27.5 V18.5 H24.2 V16.5 H21.2 V19.5 H18.2 V16.5" fill={`url(#pkGold_${uid})`} stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Luminous Server Globe Icon
 */
export function GlobeServerIcon({ size = 19, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`gsFill_${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="12" fill={`url(#gsFill_${uid})`} stroke="#0f172a" strokeWidth="1.6" />
      <ellipse cx="16" cy="16" rx="5.5" ry="12" fill="none" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.7" />
      <path d="M4.5 16 H27.5 M6.5 10.5 H25.5 M6.5 21.5 H25.5" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.6" />
    </svg>
  );
}

/**
 * Mystic Inspect Eye Icon
 */
export function InspectEyeIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path
        d="M3.5 16 C6.8 10 11.2 7.5 16 7.5 C20.8 7.5 25.2 10 28.5 16 C25.2 22 20.8 24.5 16 24.5 C11.2 24.5 6.8 22 3.5 16 Z"
        fill="#0d2247"
        stroke="#38bdf8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="4.8" fill="#38bdf8" />
      <circle cx="16" cy="16" r="2.2" fill="#081124" />
      <circle cx="17.5" cy="14.4" r="1.1" fill="#ffffff" />
    </svg>
  );
}

/**
 * Royal Reward Gift Box Icon
 */
export function GiftBoxIcon({ size = 19, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="6" y="13.5" width="20" height="13.5" rx="2.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="4.5" y="9.5" width="23" height="4.8" rx="1.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="14.2" y="9.5" width="3.6" height="17.5" fill="#f43f5e" />
      <path d="M16 9.5 C12 4.5 8 5.5 9.5 9.5 M16 9.5 C20 4.5 24 5.5 22.5 9.5" fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Cloud Save Sync Icon
 */
export function CloudSyncIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`csFill_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <path
        d="M9.5 24.5 H23 C26 24.5 28 22.4 28 19.6 C28 17.1 26.2 15.1 23.8 14.8 C23.1 10.6 19.6 7.5 15.3 7.5 C11 7.5 7.6 10.5 6.9 14.6 C4.7 15.3 3.5 17.3 3.5 19.6 C3.5 22.4 5.8 24.5 9.5 24.5 Z"
        fill={`url(#csFill_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M16 19.5 V12.5 M13 15.5 L16 12.2 L19 15.5" fill="none" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Sculpted Mobile-Game Play Battle Emblem
 */
export function PlayBattleIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path
        d="M7.2 4.6 L23.8 14 L7.2 23.4 C5.7 24.2 4.4 23.1 4.4 21.5 V6.5 C4.4 4.9 5.7 3.8 7.2 4.6 Z"
        fill="currentColor"
        stroke="rgba(7,14,29,0.72)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M7.4 8.2 L17.6 14" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Forged Ornate Gacha Key Icon with beveled gold bow, sapphire jewel & gleaming teeth
 */
export function GachaKeyIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid icon-fluid-float ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`gkGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="38%" stopColor="#fbbf24" />
          <stop offset="78%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id={`gkGem_${uid}`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>
      </defs>
      {/* Key shaft & forged teeth */}
      <path
        d="M15.8 19.6 L28.4 7 L32.2 10.8 L29.6 13.4 L27.6 11.4 L25.6 13.4 L28 15.8 L25.4 18.4 L23 16 L18.4 20.6 Z"
        fill={`url(#gkGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Ornate bow ring */}
      <circle
        cx="11.5"
        cy="24.5"
        r="7.8"
        fill={`url(#gkGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.8"
      />
      {/* Inner sapphire crest gem */}
      <polygon
        points="11.5,19.4 16.1,24.5 11.5,29.6 6.9,24.5"
        fill={`url(#gkGem_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Specular shine */}
      <path
        d="M7 20.8 Q9.2 18.4 12.2 18.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.86"
      />
      <path
        d="M27.6 3.4 L28.3 5.2 L30.1 5.9 L28.3 6.6 L27.6 8.4 L26.9 6.6 L25.1 5.9 L26.9 5.2 Z"
        fill="#fef9c3"
        className="icon-sparkle-twinkle"
      />
    </svg>
  );
}

/**
 * Ornate Royal Gacha Chest Icon for Tabs & Quick Loadout Dock
 */
export function GachaChestTabIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid icon-fluid-gold ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`gcGlow_${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(56,189,248,0.45)" />
          <stop offset="100%" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
        <linearGradient id={`gcLid_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="48%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={`gcGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16" fill={`url(#gcGlow_${uid})`} />
      <rect
        x="5"
        y="15.5"
        width="26"
        height="15"
        rx="3.2"
        fill="#0f2557"
        stroke={`url(#gcGold_${uid})`}
        strokeWidth="2.2"
      />
      <path
        d="M4.5 16 C4.5 9.2 9.2 6.5 18 6.5 C26.8 6.5 31.5 9.2 31.5 16 Z"
        fill={`url(#gcLid_${uid})`}
        stroke={`url(#gcGold_${uid})`}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="9.5" y="7.5" width="3" height="22.5" rx="1" fill={`url(#gcGold_${uid})`} />
      <rect x="23.5" y="7.5" width="3" height="22.5" rx="1" fill={`url(#gcGold_${uid})`} />
      <rect
        x="14.2"
        y="13.5"
        width="7.6"
        height="8.4"
        rx="2"
        fill={`url(#gcGold_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.3"
      />
      <polygon points="18,15.3 20.3,17.7 18,20.1 15.7,17.7" fill="#bae6fd" stroke="#0f172a" strokeWidth="0.9" className="icon-sparkle-twinkle" />
      <path d="M29 4 L29.7 5.8 L31.5 6.5 L29.7 7.2 L29 9 L28.3 7.2 L26.5 6.5 L28.3 5.8 Z" fill="#fef9c3" className="icon-sparkle-twinkle-alt" />
    </svg>
  );
}

/**
 * Geometric Emerald PIX Payment Emblem
 */
export function PixPaymentIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`pixG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="55%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <path
        d="M16 3.2 L22.2 9.4 C20.4 10.6 18.4 11.4 16 11.4 C13.6 11.4 11.6 10.6 9.8 9.4 Z"
        fill={`url(#pixG_${uid})`}
      />
      <path
        d="M16 28.8 L9.8 22.6 C11.6 21.4 13.6 20.6 16 20.6 C18.4 20.6 20.4 21.4 22.2 22.6 Z"
        fill={`url(#pixG_${uid})`}
      />
      <path
        d="M3.2 16 L8.6 10.6 C10.4 11.8 12.6 12.9 14.5 14.8 L16 16.3 L17.5 14.8 C19.4 12.9 21.6 11.8 23.4 10.6 L28.8 16 L23.4 21.4 C21.6 20.2 19.4 19.1 17.5 17.2 L16 15.7 L14.5 17.2 C12.6 19.1 10.4 20.2 8.6 21.4 Z"
        fill={`url(#pixG_${uid})`}
        stroke="#042f2e"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Metallic Credit Card Payment Icon with Golden EMV Chip
 */
export function CardPaymentIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`ccBg_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect x="3" y="6.5" width="26" height="19" rx="3.5" fill={`url(#ccBg_${uid})`} stroke="#0f172a" strokeWidth="1.5" />
      <rect x="3" y="10.5" width="26" height="3.6" fill="#0f172a" opacity="0.55" />
      <rect x="6.2" y="16.2" width="6" height="4.5" rx="1.1" fill="#fde047" stroke="#92400e" strokeWidth="0.9" />
      <rect x="15" y="18.2" width="10.5" height="2.2" rx="1" fill="#e0f2fe" opacity="0.85" />
    </svg>
  );
}

/**
 * Instant Debit Card Payment Icon
 */
export function DebitCardIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`dcBg_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
      </defs>
      <rect x="3" y="6.5" width="26" height="19" rx="3.5" fill={`url(#dcBg_${uid})`} stroke="#0f172a" strokeWidth="1.5" />
      <rect x="6.2" y="10.2" width="5.8" height="4.3" rx="1" fill="#fef08a" stroke="#78350f" strokeWidth="0.9" />
      <circle cx="22" cy="19.5" r="2.7" fill="#fde047" opacity="0.9" />
      <circle cx="25.2" cy="19.5" r="2.7" fill="#38bdf8" opacity="0.85" />
      <rect x="6.2" y="19" width="9" height="2" rx="1" fill="#d1fae5" opacity="0.8" />
    </svg>
  );
}

/**
 * Sculpted Boleto Bancário Barcode Icon
 */
export function BoletoBarcodeIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="3" y="5.5" width="26" height="21" rx="3" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="6" y="9" width="2.2" height="12.5" fill="#0f172a" />
      <rect x="9.5" y="9" width="1.2" height="12.5" fill="#0f172a" />
      <rect x="12" y="9" width="2.6" height="12.5" fill="#0f172a" />
      <rect x="16" y="9" width="1.4" height="12.5" fill="#0f172a" />
      <rect x="18.8" y="9" width="2.4" height="12.5" fill="#0f172a" />
      <rect x="22.5" y="9" width="1.3" height="12.5" fill="#0f172a" />
      <rect x="25" y="9" width="1.4" height="12.5" fill="#0f172a" />
      <rect x="6" y="23" width="20" height="1.4" rx="0.7" fill="#64748b" />
    </svg>
  );
}

/**
 * Digital Wallet (Google Pay / Apple Pay) Contactless Icon
 */
export function WalletPayIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`wpBg_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
      </defs>
      <rect x="4" y="8" width="24" height="17.5" rx="4" fill={`url(#wpBg_${uid})`} stroke="#0f172a" strokeWidth="1.6" />
      <path d="M6.5 8 L22 4.5 C23.6 4.1 25 5.2 25 6.8 V8" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="20.5" y="13.8" width="8" height="6" rx="2" fill="#fef08a" stroke="#0f172a" strokeWidth="1.3" />
      <circle cx="23.5" cy="16.8" r="1.3" fill="#0f172a" />
    </svg>
  );
}

const PEARL_PALETTES = {
  attack: {
    highlight: '#ffe4e6',
    mid: '#fb7185',
    core: '#e11d48',
    deep: '#881337',
    rim: '#fda4af',
    halo: 'rgba(244,63,94,0.42)',
  },
  defense: {
    highlight: '#e0f2fe',
    mid: '#38bdf8',
    core: '#2563eb',
    deep: '#1e3a8a',
    rim: '#7dd3fc',
    halo: 'rgba(56,189,248,0.42)',
  },
  damage: {
    highlight: '#fef3c7',
    mid: '#fb923c',
    core: '#ea580c',
    deep: '#7c2d12',
    rim: '#fdba74',
    halo: 'rgba(249,115,22,0.44)',
  },
  aim: {
    highlight: '#d1fae5',
    mid: '#34d399',
    core: '#059669',
    deep: '#064e3b',
    rim: '#6ee7b7',
    halo: 'rgba(16,185,129,0.42)',
  },
} as const;

/**
 * Glossy 3D Colored Attribute Pearl Icon (Unique Color per Character Attribute)
 */
export function AttributePearlIcon({
  attributeId,
  size = 22,
  className = '',
}: {
  attributeId: 'attack' | 'defense' | 'damage' | 'aim';
  size?: number;
  className?: string;
}) {
  const uid = useId();
  const pal = PEARL_PALETTES[attributeId];

  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`pearlOrb_${attributeId}_${uid}`} cx="36%" cy="32%" r="64%">
          <stop offset="0%" stopColor={pal.highlight} />
          <stop offset="32%" stopColor={pal.mid} />
          <stop offset="72%" stopColor={pal.core} />
          <stop offset="100%" stopColor={pal.deep} />
        </radialGradient>
        <radialGradient id={`pearlHalo_${attributeId}_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.halo} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      {/* Ambient aura */}
      <circle cx="18" cy="18" r="17" fill={`url(#pearlHalo_${attributeId}_${uid})`} />
      {/* Sculpted sphere */}
      <circle
        cx="18"
        cy="18"
        r="12.2"
        fill={`url(#pearlOrb_${attributeId}_${uid})`}
        stroke="#0f172a"
        strokeWidth="1.7"
      />
      {/* Inner luminous rim */}
      <circle
        cx="18"
        cy="18"
        r="10.4"
        fill="none"
        stroke={pal.rim}
        strokeOpacity="0.52"
        strokeWidth="1"
      />
      {/* Specular pearl highlight */}
      <ellipse
        cx="13.8"
        cy="12.6"
        rx="4.2"
        ry="2.5"
        transform="rotate(-28 13.8 12.6)"
        fill="#ffffff"
        opacity="0.88"
      />
      <circle cx="11.2" cy="16.2" r="1.15" fill="#ffffff" opacity="0.6" />
      {/* Bottom bounce reflection */}
      <path
        d="M12.5 25.2 Q18 28.4 24 24.4"
        fill="none"
        stroke={pal.highlight}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.58"
      />
    </svg>
  );
}

/**
 * Multi-Color Four-Pearl Attributes Emblem for Tabs & Quick Dock
 */
export function AttributesGemTabIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`attrRing_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="12" fill="#091326" stroke={`url(#attrRing_${uid})`} strokeWidth="2.1" />
      {/* 4 colored attribute pearls in diamond cluster */}
      <circle cx="16" cy="9.4" r="3.4" fill="#fb7185" stroke="#0f172a" strokeWidth="1" />
      <circle cx="15" cy="8.4" r="1.1" fill="#fff1f2" />
      <circle cx="22.6" cy="16" r="3.4" fill="#fb923c" stroke="#0f172a" strokeWidth="1" />
      <circle cx="21.6" cy="15" r="1.1" fill="#fef3c7" />
      <circle cx="16" cy="22.6" r="3.4" fill="#34d399" stroke="#0f172a" strokeWidth="1" />
      <circle cx="15" cy="21.6" r="1.1" fill="#d1fae5" />
      <circle cx="9.4" cy="16" r="3.4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
      <circle cx="8.4" cy="15" r="1.1" fill="#e0f2fe" />
      {/* Center gold spark */}
      <circle cx="16" cy="16" r="2.2" fill="#fef08a" stroke="#0f172a" strokeWidth="0.9" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Illustrated Glossy 3D Ice Cube Power Icon (Poder: Gelo)
 */
export function IcePowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`iceGlow_${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(125,211,252,0.58)" />
          <stop offset="100%" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
        <linearGradient id={`iceTop_${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id={`iceLeft_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="52%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={`iceRight_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.8" fill={`url(#iceGlow_${uid})`} />
      {/* Top isometric ice cube face */}
      <polygon
        points="18,4.2 30.2,11 18,17.8 5.8,11"
        fill={`url(#iceTop_${uid})`}
        stroke="#082f49"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Left isometric face */}
      <polygon
        points="5.8,11 18,17.8 18,31.6 5.8,24.8"
        fill={`url(#iceLeft_${uid})`}
        stroke="#082f49"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right isometric face */}
      <polygon
        points="30.2,11 18,17.8 18,31.6 30.2,24.8"
        fill={`url(#iceRight_${uid})`}
        stroke="#082f49"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Crystalline glossy highlights & inner frost core */}
      <polygon points="18,6 26.2,10.8 18,15.5 9.8,10.8" fill="#ffffff" opacity="0.52" />
      <polygon points="8.2,14.6 14.8,18.2 12.2,26.4 8.2,24" fill="#ffffff" opacity="0.34" />
      <path d="M7.5 11.2 L18 17.2 L28.5 11.2" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
      <line x1="18" y1="17.8" x2="18" y2="30" stroke="#e0f2fe" strokeWidth="1.3" strokeLinecap="round" opacity="0.88" />
      {/* Mini frost star sparkle */}
      <path
        d="M28.5 4.2 L29.2 6 L31 6.7 L29.2 7.4 L28.5 9.2 L27.8 7.4 L26 6.7 L27.8 6 Z"
        fill="#f0f9ff"
        className="icon-sparkle-twinkle"
      />
      <circle cx="6.2" cy="7.4" r="1.2" fill="#e0f2fe" opacity="0.85" />
    </svg>
  );
}

/**
 * Illustrated Twin Fiery Projectiles x2 Power Icon (Poder: Ataque Duplo)
 */
export function DoubleShotPowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`dblGlow_${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(251,191,36,0.52)" />
          <stop offset="100%" stopColor="rgba(249,115,22,0)" />
        </radialGradient>
        <linearGradient id={`dblBlade_${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#dblGlow_${uid})`} />
      {/* Aerodynamic speed arcs */}
      <path d="M4.2 21.5 Q9.2 16.5 14 14.5" stroke="#fde047" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity="0.72" />
      <path d="M9.5 30 Q14.5 25 19.5 23" stroke="#fb923c" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity="0.72" />
      {/* Upper blazing dart */}
      <path
        d="M8.5 19.5 L20.4 7.6 L25.6 6.2 L24.2 11.4 L12.3 23.3 Z"
        fill={`url(#dblBlade_${uid})`}
        stroke="#431407"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M18.6 6.4 L26.2 5.4 L25.2 13" fill="none" stroke="#fef9c3" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
      {/* Lower twin dart */}
      <path
        d="M14.5 27.5 L26.4 15.6 L31.6 14.2 L30.2 19.4 L18.3 31.3 Z"
        fill={`url(#dblBlade_${uid})`}
        stroke="#431407"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M24.6 14.4 L32.2 13.4 L31.2 21" fill="none" stroke="#ffffff" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
      {/* Crisp 2x emblem */}
      <circle cx="10.2" cy="10.2" r="6.4" fill="#7c2d12" stroke="#fde047" strokeWidth="1.4" />
      <text
        x="10.2"
        y="12.8"
        textAnchor="middle"
        fill="#fef08a"
        fontSize="8.2"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
      >
        2x
      </text>
    </svg>
  );
}

/**
 * Illustrated Triple Fanned Volley 3x Power Icon (Poder: Disparo Triplo)
 */
export function TripleShotPowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`triGlow_${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(249,115,22,0.56)" />
          <stop offset="100%" stopColor="rgba(225,29,72,0)" />
        </radialGradient>
        <linearGradient id={`triDart_${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e11d48" />
          <stop offset="52%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#triGlow_${uid})`} />
      {/* Fanned triple trajectory streaks */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Top ray */}
        <line x1="7.5" y1="26.5" x2="19.5" y2="6.8" stroke="#fde047" strokeWidth="2.6" />
        <polygon points="21.4,3.8 15.6,7.4 20.6,10.2" fill="#fef08a" stroke="#7c2d12" strokeWidth="1.2" />
        {/* Center main ray */}
        <line x1="8.2" y1="27.2" x2="27.5" y2="10.2" stroke={`url(#triDart_${uid})`} strokeWidth="3.2" />
        <polygon points="31.2,7 24.4,9.2 28.2,13.6" fill="#ffffff" stroke="#7c2d12" strokeWidth="1.2" />
        {/* Lower ray */}
        <line x1="9.2" y1="28.2" x2="29.4" y2="20.4" stroke="#fb923c" strokeWidth="2.6" />
        <polygon points="32.8,19 26.6,18.2 28.6,23.6" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1.2" />
      </g>
      {/* Origin burst spark */}
      <circle cx="8.2" cy="27.5" r="3.2" fill="#fef9c3" stroke="#ea580c" strokeWidth="1.3" />
      {/* Crisp 3x badge */}
      <circle cx="9.8" cy="10.2" r="6.4" fill="#881337" stroke="#fdba74" strokeWidth="1.4" />
      <text
        x="9.8"
        y="12.8"
        textAnchor="middle"
        fill="#fef08a"
        fontSize="8.2"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
      >
        3x
      </text>
    </svg>
  );
}

/**
 * Illustrated Round Spherical Energy Shield Power Icon (Poder: Escudo)
 */
export function ShieldPowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`shdGlow_${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="rgba(56,189,248,0.52)" />
          <stop offset="100%" stopColor="rgba(14,165,233,0)" />
        </radialGradient>
        <radialGradient id={`shdOrb_${uid}`} cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="rgba(240,249,255,0.75)" />
          <stop offset="42%" stopColor="rgba(56,189,248,0.42)" />
          <stop offset="82%" stopColor="rgba(2,132,199,0.72)" />
          <stop offset="100%" stopColor="rgba(125,211,252,0.95)" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16.8" fill={`url(#shdGlow_${uid})`} />
      {/* Round translucent energy sphere */}
      <circle
        cx="18"
        cy="18"
        r="12.6"
        fill={`url(#shdOrb_${uid})`}
        stroke="#e0f2fe"
        strokeWidth="2.0"
      />
      {/* Inner subtle hex lattice emblem */}
      <polygon
        points="18,10.5 24.4,14.2 24.4,21.8 18,25.5 11.6,21.8 11.6,14.2"
        fill="rgba(224,242,254,0.16)"
        stroke="#bae6fd"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Glossy curved glass specular arc */}
      <path
        d="M10.2 14.5 A9 9 0 0 1 19.6 9.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M25.6 22.4 A8.8 8.8 0 0 1 20.6 26.4"
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="28.5" cy="7.5" r="1.4" fill="#e0f2fe" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Illustrated Stealth Invisibility Cloak / Hidden-Eye Power Icon (Poder: Invisível)
 */
export function InvisiblePowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`invGlow_${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="rgba(167,139,250,0.52)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0)" />
        </radialGradient>
        <linearGradient id={`invEye_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5f3ff" />
          <stop offset="55%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#invGlow_${uid})`} />
      {/* Translucent phantom silhouette ring */}
      <circle
        cx="18"
        cy="18"
        r="12.5"
        fill="rgba(46,16,101,0.45)"
        stroke="#c4b5fd"
        strokeWidth="1.4"
        strokeDasharray="4.5 2.8"
      />
      {/* Stealth eye outline */}
      <path
        d="M6.8 18 C10.4 11.8 14 9.8 18 9.8 C22 9.8 25.6 11.8 29.2 18 C25.6 24.2 22 26.2 18 26.2 C14 26.2 10.4 24.2 6.8 18 Z"
        fill="rgba(124,58,237,0.34)"
        stroke={`url(#invEye_${uid})`}
        strokeWidth="2.0"
        strokeLinejoin="round"
      />
      {/* Fading iris */}
      <circle cx="18" cy="18" r="4.1" fill="#ddd6fe" opacity="0.88" />
      <circle cx="18" cy="18" r="1.9" fill="#3b0764" />
      {/* Bold stealth slash */}
      <line x1="8.2" y1="27.8" x2="27.8" y2="8.2" stroke="#1e1b4b" strokeWidth="4.4" strokeLinecap="round" />
      <line x1="8.2" y1="27.8" x2="27.8" y2="8.2" stroke="#f5f3ff" strokeWidth="2.3" strokeLinecap="round" />
      {/* Subtle mist sparkles */}
      <circle cx="28.6" cy="25.5" r="1.3" fill="#ddd6fe" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Illustrated Origami Paper Plane Flight Power Icon (Poder: Avião)
 */
export function PaperPlanePowerIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible icon-fluid ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`plnGlow_${uid}`} cx="55%" cy="45%" r="50%">
          <stop offset="0%" stopColor="rgba(52,211,153,0.48)" />
          <stop offset="100%" stopColor="rgba(16,185,129,0)" />
        </radialGradient>
        <linearGradient id={`plnTop_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#d1fae5" />
          <stop offset="100%" stopColor="#6ee7b7" />
        </linearGradient>
        <linearGradient id={`plnFold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <circle cx="19" cy="17" r="16" fill={`url(#plnGlow_${uid})`} />
      {/* Curved aerodynamic wind slipstream */}
      <path
        d="M3.5 29.5 Q10.5 28 15 23.5"
        fill="none"
        stroke="#a7f3d0"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeDasharray="3.2 2.6"
      />
      <path
        d="M6.5 32.5 Q13 31 18 26.8"
        fill="none"
        stroke="#34d399"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* Left / top origami wing */}
      <polygon
        points="4.5,16.5 32.5,5.5 16.5,21.5"
        fill={`url(#plnTop_${uid})`}
        stroke="#064e3b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Right lower wing */}
      <polygon
        points="32.5,5.5 24.5,29.5 18.2,23.2"
        fill={`url(#plnTop_${uid})`}
        stroke="#064e3b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Deep center origami crease */}
      <polygon
        points="32.5,5.5 16.5,21.5 17.5,28.5 20.8,24.2"
        fill={`url(#plnFold_${uid})`}
        stroke="#064e3b"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Intuitive Directional Wind Airflow Gauge Icon (flips left/right and shifts color & ribbons with wind speed)
 */
export function WindGaugeIcon({
  wind,
  size = 20,
  className = '',
}: {
  wind: number;
  size?: number;
  className?: string;
}) {
  const abs = Math.abs(wind);
  const isCalm = abs === 0;
  const dir = wind >= 0 ? 1 : -1;
  const strokeMain = isCalm
    ? '#94a3b8'
    : abs <= 2
    ? '#38bdf8'
    : abs <= 4
    ? '#fbbf24'
    : '#fb7185';
  const strokeSoft = isCalm
    ? '#cbd5e1'
    : abs <= 2
    ? '#bae6fd'
    : abs <= 4
    ? '#fef08a'
    : '#fda4af';

  if (isCalm) {
    return (
      <svg
        viewBox="0 0 28 20"
        width={size}
        height={Math.round((size * 20) / 28)}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <path
          d="M4 10 Q10 7.5 14 10 T24 10"
          fill="none"
          stroke={strokeMain}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="14" cy="10" r="2.2" fill={strokeSoft} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 28 20"
      width={size}
      height={Math.round((size * 20) / 28)}
      className={`shrink-0 overflow-visible ${className}`}
      style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      {/* Top breeze curl */}
      <path
        d="M3 5.5 H16.5 C19 5.5 19.8 2.6 17.5 2.4 C15.8 2.2 15.2 3.8 16.4 4.4"
        fill="none"
        stroke={strokeSoft}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity={abs >= 2 ? 0.95 : 0.45}
      />
      {/* Main directional gust ribbon + sharp arrowhead */}
      <path
        d="M2.5 10.5 H23.5"
        fill="none"
        stroke={strokeMain}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M19.8 6.8 L24.8 10.5 L19.8 14.2"
        fill="none"
        stroke={strokeSoft}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower gust curl (stronger on higher wind) */}
      <path
        d="M5.5 15.5 H15.5 C17.8 15.5 18.4 18.2 16.2 18.2 C14.8 18.2 14.4 17 15.4 16.4"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity={abs >= 3 ? 0.95 : 0.35}
      />
    </svg>
  );
}

/**
 * Glossy Emerald Ready-Check Shield Icon (Battle Loading Screen)
 */
export function ReadyCheckIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`rdyBg_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="55%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13.2" fill={`url(#rdyBg_${uid})`} stroke="#022c22" strokeWidth="1.8" />
      <path
        d="M9.8 16.4 L14.1 20.8 L22.6 11.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Crisp Network Connection Signal Bars Icon
 */
export function SignalBarsIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="2.5" y="15" width="3.5" height="6.5" rx="1.2" fill="currentColor" opacity="0.95" />
      <rect x="7.8" y="11.5" width="3.5" height="10" rx="1.2" fill="currentColor" opacity="0.95" />
      <rect x="13.1" y="7.5" width="3.5" height="14" rx="1.2" fill="currentColor" opacity="0.95" />
      <rect x="18.4" y="3.5" width="3.5" height="18" rx="1.2" fill="currentColor" opacity="0.95" />
    </svg>
  );
}

/**
 * Ranked Fair-Play Warning / Abandonment Ban Shield Icon
 */
export function BanShieldIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`banSh_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="45%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <path
        d="M16 3 L27.5 7.6 V15.8 C27.5 22.8 22.5 27.6 16 29.8 C9.5 27.6 4.5 22.8 4.5 15.8 V7.6 Z"
        fill={`url(#banSh_${uid})`}
        stroke="#450a0a"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="14.5" y="10" width="3" height="9" rx="1.5" fill="#fff7ed" />
      <circle cx="16" cy="22.8" r="1.8" fill="#fff7ed" />
    </svg>
  );
}

/**
 * Mobile Dock: Heroic Battle Crest Shield (distinct from Arsenal weapons)
 */
export function MobileBattleDockIcon({ size = 24, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-pulse ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`mbdAura_${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(56,189,248,0.46)" />
          <stop offset="100%" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
        <linearGradient id={`mbdShield_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="45%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={`mbdRim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={`mbdPlay_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.8" fill={`url(#mbdAura_${uid})`} />
      <path
        d="M18 3.6 L30.2 8.4 V17.6 C30.2 25.1 24.8 30.2 18 32.8 C11.2 30.2 5.8 25.1 5.8 17.6 V8.4 Z"
        fill={`url(#mbdRim_${uid})`}
        stroke="#070e1d"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M18 6.6 L27.4 10.4 V17.4 C27.4 23.4 23.2 27.6 18 29.8 C12.8 27.6 8.6 23.4 8.6 17.4 V10.4 Z"
        fill={`url(#mbdShield_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M10.4 11.4 L18 8.4 L25.6 11.4" fill="none" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" opacity="0.82" />
      <path
        d="M14.4 12.2 L24.6 18 L14.4 23.8 Z"
        fill={`url(#mbdPlay_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Mobile Dock: Forged Arsenal Greatswords Emblem with ruby-gold crossguards
 */
export function MobileArsenalIcon({ size = 24, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-sway ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`marSt_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`marGd_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path
        d="M27.8 4.8 L31.2 8.2 L16.2 23.6 L12.4 19.8 Z"
        fill={`url(#marSt_${uid})`}
        stroke="#070e1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 4.8 L4.8 8.2 L19.8 23.6 L23.6 19.8 Z"
        fill={`url(#marSt_${uid})`}
        stroke="#070e1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M27.2 8.6 L16.4 19.4 M8.8 8.6 L19.6 19.4" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      <path d="M9.2 21.8 L14.4 27" stroke={`url(#marGd_${uid})`} strokeWidth="4" strokeLinecap="round" />
      <path d="M26.8 21.8 L21.6 27" stroke={`url(#marGd_${uid})`} strokeWidth="4" strokeLinecap="round" />
      <circle cx="7.8" cy="28.4" r="3" fill="#f43f5e" stroke="#070e1d" strokeWidth="1.6" />
      <circle cx="28.2" cy="28.4" r="3" fill="#f43f5e" stroke="#070e1d" strokeWidth="1.6" />
      <path d="M18 11.4 L19.1 14.3 L22 15.4 L19.1 16.5 L18 19.4 L16.9 16.5 L14 15.4 L16.9 14.3 Z" fill="#fef08a" stroke="#92400e" strokeWidth="0.7" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Mobile Dock: Glossy Sky & Gold Chat Speech Bubble Emblem
 */
export function MobileChatBubbleIcon({ size = 24, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-float ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`mcbBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path
        d="M8.5 7 H27.5 C30.5 7 32.5 9.2 32.5 12 V21.5 C32.5 24.3 30.5 26.5 27.5 26.5 H16 L9.5 31.4 V26.5 H8.5 C5.5 26.5 3.5 24.3 3.5 21.5 V12 C3.5 9.2 5.5 7 8.5 7 Z"
        fill={`url(#mcbBg_${uid})`}
        stroke="#070e1d"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M8.8 10.2 H26.8" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
      <circle cx="12.2" cy="17" r="2.3" fill="#fef08a" stroke="#070e1d" strokeWidth="1.1" />
      <circle cx="18" cy="17" r="2.3" fill="#fef08a" stroke="#070e1d" strokeWidth="1.1" />
      <circle cx="23.8" cy="17" r="2.3" fill="#fef08a" stroke="#070e1d" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Mobile Game Beveled Back Arrow Emblem (replaces thin wireframe arrows on Voltar buttons)
 */
export function MobileBackArrowIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`mbaG_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M13.5 5.2 L4.5 14 L13.5 22.8 V17.4 H23.5 V10.6 H13.5 Z"
        fill={`url(#mbaG_${uid})`}
        stroke="#070e1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12.2 12.6 H21.4" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * Mobile Dock: Royal Hero Profile Icon
 */
export function MobileProfileBadgeIcon({ size = 24, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-breathe ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`mpbG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="52%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="14.2" fill={`url(#mpbG_${uid})`} stroke="#0f172a" strokeWidth="1.8" />
      <path d="M8.5 11.2 A12 12 0 0 1 25.5 8.5" fill="none" stroke="#ede9fe" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
      <circle cx="18" cy="13.8" r="4.6" fill="#fef3c7" stroke="#0f172a" strokeWidth="1.5" />
      <path
        d="M10.2 26.8 C11.4 21.8 14.3 20 18 20 C21.7 20 24.6 21.8 25.8 26.8"
        fill="#fde68a"
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Mobile Dock: Arena Map Selector Icon with glowing beacon
 */
export function MobileArenaMapIcon({ size = 22, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`shrink-0 overflow-visible icon-fluid icon-fluid-float ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`mamG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="52%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <path
        d="M4 9 L11.5 6 L20.5 9.5 L28 6.5 V23 L20.5 26 L11.5 22.5 L4 25.5 Z"
        fill={`url(#mamG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M11.5 6 V22.5 M20.5 9.5 V26" stroke="#064e3b" strokeWidth="1.4" opacity="0.7" />
      <circle cx="16" cy="15.5" r="3.4" fill="#fde047" stroke="#070e1d" strokeWidth="1.4" className="icon-sparkle-twinkle" />
    </svg>
  );
}

/**
 * Mobile Battle HUD: Camera Zoom Tactical Lens Icon
 */
export function CameraZoomLensIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="12.5" cy="12.5" r="7.5" fill="rgba(56,189,248,0.22)" stroke="currentColor" strokeWidth="2.2" />
      <path d="M18.2 18.2 L24 24" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M9.5 12.5 H15.5 M12.5 9.5 V15.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Wardrobe / Cosmetics Hub Icon (Glossy stylized coat-hanger & sparkle jewel)
 */
export function WardrobeHubIcon({ size = 20, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`whG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={`whC_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <path
        d="M14 5 C14 3.4 16.5 3.4 16.5 5.2 C16.5 6.4 14 7.2 14 8.5"
        fill="none"
        stroke={`url(#whG_${uid})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M14 8.5 L4.2 14.5 C3.4 15 3.8 16.3 4.8 16.3 H23.2 C24.2 16.3 24.6 15 23.8 14.5 Z"
        fill={`url(#whG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 16.3 L6 23.5 H22 L20.8 16.3 Z"
        fill={`url(#whC_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M14 16.3 V23.5" stroke="#fef08a" strokeWidth="1.5" opacity="0.85" />
    </svg>
  );
}

/**
 * Wings Cosmetic Icon (Dual layered feathered golden-violet wing crest)
 */
export function WingsCosmeticIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`wcG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6b21a8" />
        </linearGradient>
      </defs>
      <path
        d="M13 15 C9 10 4.5 7.5 2.5 9.5 C3.6 12.2 6.2 13.8 8.8 14.5 C5.4 15.2 3.8 17.5 4.8 19.5 C7.5 19.4 10.6 18 13 16.4 Z"
        fill={`url(#wcG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M15 15 C19 10 23.5 7.5 25.5 9.5 C24.4 12.2 21.8 13.8 19.2 14.5 C22.6 15.2 24.2 17.5 23.2 19.5 C20.5 19.4 17.4 18 15 16.4 Z"
        fill={`url(#wcG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="15.5" r="2.6" fill="#fde047" stroke="#070e1d" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Hair Cosmetic Icon (Stylized anime hair silhouette with glossy sheen)
 */
export function HairCosmeticIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`hcG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="55%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
      </defs>
      <path
        d="M5 17 C4.5 9 9.5 4.5 14.8 4.8 C20.5 5 23.8 9.8 23.2 17.5 C22 15 20.4 13.2 18.8 12.4 L17.6 17.2 L14.5 13 L11.4 16.8 L9.8 12.4 C8 13.5 6.4 15.2 5 17 Z"
        fill={`url(#hcG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9.5 8.5 Q14 6.5 18.5 8.8" fill="none" stroke="#fff1f2" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

/**
 * Hat Cosmetic Icon (Adventurer royal crown-hat silhouette)
 */
export function HatCosmeticIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`htG_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a5b4fc" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
      </defs>
      <path
        d="M7.5 17.5 L9.5 8 C10.4 6.2 17.6 6.2 18.5 8 L20.5 17.5 Z"
        fill={`url(#htG_${uid})`}
        stroke="#070e1d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <ellipse cx="14" cy="18.2" rx="10.5" ry="3.4" fill="#4f46e5" stroke="#070e1d" strokeWidth="1.6" />
      <path d="M8.5 15.2 H19.5" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Earring Cosmetic Icon (Dangling ruby-gold gem earring)
 */
export function EarringCosmeticIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`erG_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path d="M14 5 A3.2 3.2 0 1 1 11.2 9.5" fill="none" stroke={`url(#erG_${uid})`} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M14 11.2 L19.2 17.5 L14 23.8 L8.8 17.5 Z"
        fill="#f59e0b"
        stroke="#070e1d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 13.5 L16.8 17.5 L14 21 L11.2 17.5 Z" fill="#fef08a" opacity="0.85" />
    </svg>
  );
}

/**
 * Face Eyes Cosmetic Icon (Expressive glowing anime eye)
 */
export function FaceEyesIcon({ size = 18, className = '' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`feG_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="65%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
      </defs>
      <path
        d="M3.2 14 C6.5 8.6 10.5 7 14 7 C17.5 7 21.5 8.6 24.8 14 C21.5 19.4 17.5 21 14 21 C10.5 21 6.5 19.4 3.2 14 Z"
        fill="#f8fafc"
        stroke="#070e1d"
        strokeWidth="1.7"
      />
      <circle cx="14" cy="14" r="5" fill={`url(#feG_${uid})`} stroke="#070e1d" strokeWidth="1.3" />
      <circle cx="12.4" cy="12.2" r="1.7" fill="#ffffff" />
    </svg>
  );
}

/**
 * Mouth Cosmetic Icon (Stylized anime grin / charm)
 */
export function MouthCosmeticIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      <path
        d="M5 12 C7.5 10.2 11 11.4 14 12.2 C17 11.4 20.5 10.2 23 12 C21.8 18.8 18.2 21.6 14 21.6 C9.8 21.6 6.2 18.8 5 12 Z"
        fill="#fb7185"
        stroke="#070e1d"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8.5 13.4 H19.5" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}





