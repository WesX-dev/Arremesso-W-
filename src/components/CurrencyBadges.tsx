import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { getOrRenderCachedBadgeUrl, invalidateBadgeCachePrefix } from '../game/badgeCache';
import { getVipTier, PROFILE_EFFECT_MAP } from '../game/cosmetics';
import { getActiveGraphicsQuality, getEffectiveDpr } from '../game/display';
import {
  CustomFrameSpriteDef,
  drawCustomFrameSprite,
  getCustomFrameById,
  onCustomFrameSheetReady,
} from '../game/customFrames';
import {
  CustomTitleSpriteDef,
  drawCustomTitleSprite,
  getCustomTitleById,
  onCustomTitleSheetReady,
} from '../game/customTitles';
import {
  drawRankRewardFrameSprite,
  drawRankRewardTitleSprite,
  getRankRewardByFrameId,
  getRankRewardByTitleId,
  onRankRewardsSpriteReady,
  RankRewardSpriteDef,
} from '../game/rankRewards';
import {
  drawVipSpriteBadge,
  ensureVipSpriteLoaded,
  getVipSpriteRect,
  MAX_VIP_LEVEL,
  onVipSpriteReady,
} from '../game/vipIcons';
import {
  CharacterId,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  TitleId,
  WeaponKind,
  WeaponSkinId,
} from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { ProfileAvatarArt } from './ProfileAvatars';

/**
 * Upgraded Beveled 3D Minted Gold Coin Icon with milled rim, inner crest & gleaming shine
 */
export function GoldCoinIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  const uid = useId();
  return (
    <span
      className={`inline-flex items-center justify-center relative shrink-0 coin-gleam ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id={`coinRim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="32%" stopColor="#facc15" />
            <stop offset="72%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <radialGradient id={`coinFace_${uid}`} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="19.3" r="15.2" fill="#78350f" />
        <circle
          cx="18"
          cy="17.5"
          r="15.2"
          fill={`url(#coinRim_${uid})`}
          stroke="#713f12"
          strokeWidth="2"
        />
        <circle
          cx="18"
          cy="17.5"
          r="11.4"
          fill={`url(#coinFace_${uid})`}
          stroke="#fef08a"
          strokeWidth="1.4"
        />
        <circle cx="18" cy="4.4" r="0.9" fill="#fef9c3" />
        <circle cx="18" cy="30.6" r="0.9" fill="#fef9c3" opacity="0.6" />
        <circle cx="4.9" cy="17.5" r="0.9" fill="#fef9c3" opacity="0.8" />
        <circle cx="31.1" cy="17.5" r="0.9" fill="#fef9c3" opacity="0.6" />
        <path
          d="M18 9.8 L20.2 14.3 L25.2 15 L21.5 18.4 L22.4 23.3 L18 20.9 L13.6 23.3 L14.5 18.4 L10.8 15 L15.8 14.3 Z"
          fill="#fef9c3"
          stroke="#92400e"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 10.5 Q12 6.8 16.5 6.3"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M27.8 5.2 L28.7 7.6 L31.2 8.4 L28.7 9.2 L27.8 11.6 L26.9 9.2 L24.5 8.4 L26.9 7.6 Z"
          fill="#ffffff"
        />
      </svg>
    </span>
  );
}

/**
 * Upgraded Multi-Faceted Royal Diamond Icon "Moeda W" with crystalline planes & embossed W
 */
export function WDiamondIcon({ size = 20, className = '' }: { size?: number; className?: string }) {
  const uid = useId();
  return (
    <span
      className={`inline-flex items-center justify-center relative shrink-0 wdiamond-gleam ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id={`wBase_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="32%" stopColor="#38bdf8" />
            <stop offset="68%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
          <linearGradient id={`wCrown_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={`wPavLeft_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#312e81" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={`wPavRight_${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <polygon
          points="10,4 30,4 38,14.5 20,37 2,14.5"
          fill={`url(#wBase_${uid})`}
          stroke="#1e1b4b"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <polygon points="10,4.8 30,4.8 26.5,14.2 13.5,14.2" fill={`url(#wCrown_${uid})`} />
        <polygon points="10,4.8 13.5,14.2 3.2,14.2" fill="#bae6fd" opacity="0.78" />
        <polygon points="30,4.8 36.8,14.2 26.5,14.2" fill="#818cf8" opacity="0.65" />
        <polygon points="3.2,14.5 13.5,14.5 20,35.6" fill={`url(#wPavLeft_${uid})`} />
        <polygon points="36.8,14.5 26.5,14.5 20,35.6" fill={`url(#wPavRight_${uid})`} />
        <polygon points="13.5,14.5 26.5,14.5 20,35.6" fill="#38bdf8" opacity="0.45" />
        <polyline points="3,14.5 37,14.5" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.85" />
        <polyline points="13.5,14.5 20,35.6 26.5,14.5" fill="none" stroke="#bae6fd" strokeWidth="1" opacity="0.65" />

        <path
          d="M11.6 15.6 L14.8 25.4 L18 18.2 L20 23.6 L22 18.2 L25.2 25.4 L28.4 15.6"
          fill="none"
          stroke="#0f172a"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 15.6 L14.8 25.4 L18 18.2 L20 23.6 L22 18.2 L25.2 25.4 L28.4 15.6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M32.5 2.5 L33.6 5.5 L36.5 6.5 L33.6 7.5 L32.5 10.5 L31.4 7.5 L28.5 6.5 L31.4 5.5 Z"
          fill="#ffffff"
        />
        <circle cx="8.5" cy="9.5" r="1.4" fill="#ffffff" opacity="0.92" />
      </svg>
    </span>
  );
}

/**
 * Compact Currency Display
 */
export function CurrencyCounter({
  type,
  value,
  compact = false,
}: {
  type: 'coins' | 'wDiamonds';
  value: number;
  compact?: boolean;
}) {
  const isW = type === 'wDiamonds';
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono-num font-bold whitespace-nowrap ${
        compact ? 'text-xs' : 'text-sm'
      } ${isW ? 'text-sky-300' : 'text-amber-300'}`}
    >
      {isW ? <WDiamondIcon size={compact ? 17 : 21} /> : <GoldCoinIcon size={compact ? 16 : 20} />}
      <span>{value.toLocaleString('pt-BR')}</span>
    </span>
  );
}

// Shared lightweight adaptive clock (pauses automatically during live matches)
type BadgeClockListener = (timeSec: number) => void;
const badgeClockListeners = new Set<BadgeClockListener>();
let badgeClockRafId = 0;
let badgeClockLastTick = 0;
let badgeClockPaused = false;

function runBadgeClock(now: number) {
  if (badgeClockListeners.size === 0 || badgeClockPaused) {
    badgeClockRafId = 0;
    return;
  }
  const quality = getActiveGraphicsQuality();
  const dense = badgeClockListeners.size > 10;
  const interval =
    quality === 'low'
      ? dense
        ? 150
        : 110
      : quality === 'medium'
      ? dense
        ? 80
        : 55
      : dense
      ? 50
      : 36;
  if (!document.hidden && now - badgeClockLastTick >= interval) {
    badgeClockLastTick = now;
    const t = now * 0.001;
    for (const cb of badgeClockListeners) cb(t);
  }
  badgeClockRafId = requestAnimationFrame(runBadgeClock);
}

function subscribeBadgeClock(cb: BadgeClockListener): () => void {
  badgeClockListeners.add(cb);
  if (!badgeClockRafId && !badgeClockPaused && typeof window !== 'undefined') {
    badgeClockRafId = requestAnimationFrame(runBadgeClock);
  }
  return () => {
    badgeClockListeners.delete(cb);
    if (badgeClockListeners.size === 0 && badgeClockRafId) {
      cancelAnimationFrame(badgeClockRafId);
      badgeClockRafId = 0;
    }
  };
}

export function setBadgeClockPaused(paused: boolean): void {
  if (badgeClockPaused === paused) return;
  badgeClockPaused = paused;
  if (paused) {
    if (badgeClockRafId) {
      cancelAnimationFrame(badgeClockRafId);
      badgeClockRafId = 0;
    }
  } else if (badgeClockListeners.size > 0 && !badgeClockRafId && typeof window !== 'undefined') {
    badgeClockLastTick = 0;
    badgeClockRafId = requestAnimationFrame(runBadgeClock);
  }
}

let vipSpriteGen = 0;
let vipSpriteSubscribed = false;
const vipGenListeners = new Set<(gen: number) => void>();

function subscribeVipSpriteGen(cb: (gen: number) => void): () => void {
  vipGenListeners.add(cb);
  if (!vipSpriteSubscribed) {
    vipSpriteSubscribed = true;
    onVipSpriteReady(() => {
      vipSpriteGen += 1;
      invalidateBadgeCachePrefix('vip:');
      for (const listener of vipGenListeners) listener(vipSpriteGen);
    });
  }
  return () => {
    vipGenListeners.delete(cb);
  };
}

/**
 * VIP 1..16 Sprite Emblem Badge rendered via shared offscreen image cache
 * so chat feeds and player lists incur zero per-badge canvas GPU overhead.
 */
export const VipBadge = memo(function VipBadge({
  vipLevel,
  size = 'sm',
  className = '',
}: {
  vipLevel: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}) {
  const [sheetGen, setSheetGen] = useState(vipSpriteGen);
  const safeVip = Number.isFinite(vipLevel) ? vipLevel : 0;
  const clamped = Math.max(0, Math.min(MAX_VIP_LEVEL, Math.floor(safeVip)));
  const tier = getVipTier(clamped);

  const badgeHeight =
    size === 'xs' ? 22 : size === 'md' ? 38 : size === 'lg' ? 50 : 28;
  const rect = clamped > 0 ? getVipSpriteRect(clamped) : null;
  const aspect = rect ? rect.sw / rect.sh : 1.7;
  const pad = Math.max(4, Math.round(badgeHeight * 0.16));
  const innerW = Math.round(badgeHeight * aspect);
  const canvasW = innerW + pad * 2;
  const canvasH = badgeHeight + pad * 2;
  const dpr = Math.min(2, getEffectiveDpr('native'));

  const src = useMemo(() => {
    if (clamped <= 0 || !ensureVipSpriteLoaded()) return null;
    const key = `vip:${clamped}:${innerW}x${badgeHeight}:${dpr.toFixed(2)}:g${sheetGen}`;
    return getOrRenderCachedBadgeUrl(key, canvasW, canvasH, dpr, (ctx) => {
      if (!ensureVipSpriteLoaded()) return false;
      drawVipSpriteBadge(ctx, clamped, canvasW / 2, canvasH / 2, innerW, badgeHeight, {
        shadow: size !== 'xs',
        subtleEffect: false,
        fluidHighlight: false,
        time: undefined,
      });
      return true;
    });
  }, [clamped, canvasW, canvasH, innerW, badgeHeight, size, dpr, sheetGen]);

  useEffect(() => {
    if (clamped <= 0) return;
    const unsub = subscribeVipSpriteGen(setSheetGen);
    if (!src && ensureVipSpriteLoaded()) {
      setSheetGen((g) => g + 1);
    }
    return unsub;
  }, [clamped, src]);

  if (!tier) return null;

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: innerW + 2, height: badgeHeight }}
      title={tier.name}
      aria-label={tier.name}
    >
      {src && (
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          style={{
            width: canvasW,
            height: canvasH,
            margin: -pad,
          }}
          className="block shrink-0 pointer-events-none"
        />
      )}
    </span>
  );
});

/**
 * Animated High-DPR Canvas Overlay for the 10 Sculpted Rank Reward Avatar Frames
 */
function RankRewardFrameCanvas({
  rankDef,
  drawW,
  drawH,
  animated = true,
}: {
  rankDef: RankRewardSpriteDef;
  drawW: number;
  drawH: number;
  animated?: boolean;
}) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pad = Math.max(12, Math.round(Math.max(drawW, drawH) * 0.22));
  const canvasW = drawW + pad * 2;
  const canvasH = drawH + pad * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = getEffectiveDpr('native');
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    const shouldAnimate = animated;

    let isVisible = true;
    let unsubClock: (() => void) | undefined;

    const renderFrame = (timeSec?: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      drawRankRewardFrameSprite(ctx, rankDef.tierId, canvasW / 2, canvasH / 2, drawW, drawH, {
        subtleEffect: shouldAnimate,
        time: shouldAnimate ? timeSec : undefined,
      });
    };

    const syncClock = () => {
      if (shouldAnimate && isVisible) {
        if (!unsubClock) unsubClock = subscribeBadgeClock(renderFrame);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined);
    syncClock();
    const unsubReady = onRankRewardsSpriteReady(() =>
      renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined)
    );

    let observer: IntersectionObserver | null = null;
    if (shouldAnimate && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          if (isVisible) renderFrame(performance.now() * 0.001);
          syncClock();
        },
        { rootMargin: '120px' }
      );
      observer.observe(host);
    }

    return () => {
      unsubReady();
      unsubClock?.();
      observer?.disconnect();
    };
  }, [rankDef.tierId, canvasW, canvasH, drawW, drawH, animated]);

  return (
    <span
      ref={hostRef}
      className="inline-flex items-center justify-center shrink-0 pointer-events-none"
      style={{ width: drawW, height: drawH }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: canvasW,
          height: canvasH,
          margin: -pad,
        }}
        className="block shrink-0 pointer-events-none"
      />
    </span>
  );
}

/**
 * Animated High-DPR Canvas Overlay for the 40 Custom Illustrated RPG Avatar Frames,
 * with characteristic subtle perimeter effects & viewport-aware IntersectionObserver pausing.
 */
function CustomFrameCanvas({
  frameDef,
  drawW,
  drawH,
  animated = true,
}: {
  frameDef: CustomFrameSpriteDef;
  drawW: number;
  drawH: number;
  animated?: boolean;
}) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pad = Math.max(12, Math.round(Math.max(drawW, drawH) * 0.22));
  const canvasW = drawW + pad * 2;
  const canvasH = drawH + pad * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = getEffectiveDpr('native');
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    const shouldAnimate = animated;

    let isVisible = true;
    let unsubClock: (() => void) | undefined;

    const renderFrame = (timeSec?: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      drawCustomFrameSprite(ctx, frameDef.id, canvasW / 2, canvasH / 2, drawW, drawH, {
        subtleEffect: shouldAnimate,
        time: shouldAnimate ? timeSec : undefined,
      });
    };

    const syncClock = () => {
      if (shouldAnimate && isVisible) {
        if (!unsubClock) unsubClock = subscribeBadgeClock(renderFrame);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined);
    syncClock();
    const unsubReady = onCustomFrameSheetReady(frameDef.sheetIndex, () =>
      renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined)
    );

    let observer: IntersectionObserver | null = null;
    if (shouldAnimate && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          if (isVisible) {
            renderFrame(performance.now() * 0.001);
          }
          syncClock();
        },
        { rootMargin: '120px' }
      );
      observer.observe(host);
    }

    return () => {
      unsubReady();
      unsubClock?.();
      observer?.disconnect();
    };
  }, [frameDef.id, frameDef.sheetIndex, canvasW, canvasH, drawW, drawH, animated]);

  return (
    <span
      ref={hostRef}
      className="inline-flex items-center justify-center shrink-0 pointer-events-none"
      style={{ width: drawW, height: drawH }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: canvasW,
          height: canvasH,
          margin: -pad,
        }}
        className="block shrink-0 pointer-events-none"
      />
    </span>
  );
}

/**
 * Animated High-DPR Canvas Banner for the 10 Sculpted Rank Reward Titles
 */
function RankRewardTitleCanvas({
  rankDef,
  size,
}: {
  rankDef: RankRewardSpriteDef;
  size: 'xs' | 'sm' | 'md';
}) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetH = size === 'xs' ? 24 : size === 'md' ? 36 : 30;
  const aspect = rankDef.titleRect.sw / rankDef.titleRect.sh;
  const drawW = Math.round(targetH * aspect);
  const pad = Math.max(4, Math.round(targetH * 0.16));
  const canvasW = drawW + pad * 2;
  const canvasH = targetH + pad * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = getEffectiveDpr('native');
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    const shouldAnimate = getActiveGraphicsQuality() !== 'low';
    let isVisible = true;
    let unsubClock: (() => void) | undefined;

    const renderFrame = (timeSec?: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      drawRankRewardTitleSprite(ctx, rankDef.tierId, canvasW / 2, canvasH / 2, drawW, targetH, {
        subtleEffect: shouldAnimate,
        time: shouldAnimate ? timeSec : undefined,
      });
    };

    const syncClock = () => {
      if (shouldAnimate && isVisible) {
        if (!unsubClock) unsubClock = subscribeBadgeClock(renderFrame);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined);
    syncClock();
    const unsubReady = onRankRewardsSpriteReady(() =>
      renderFrame(shouldAnimate ? performance.now() * 0.001 : undefined)
    );

    let observer: IntersectionObserver | null = null;
    if (shouldAnimate && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          if (isVisible) renderFrame(performance.now() * 0.001);
          syncClock();
        },
        { rootMargin: '120px' }
      );
      observer.observe(host);
    }

    return () => {
      unsubReady();
      unsubClock?.();
      observer?.disconnect();
    };
  }, [rankDef.tierId, canvasW, canvasH, drawW, targetH]);

  return (
    <span
      ref={hostRef}
      className="inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: drawW, height: targetH }}
      title={`${rankDef.titleName} — Recompensa de Elo ${rankDef.tierName}`}
      aria-label={rankDef.titleName}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: canvasW,
          height: canvasH,
          margin: -pad,
        }}
        className="block shrink-0 pointer-events-none"
      />
    </span>
  );
}

/**
 * Animated High-DPR Canvas Banner for the 60 Custom Illustrated RPG Titles,
 * with personalized fonts, characteristic subtle effects, and viewport-aware
 * IntersectionObserver pausing so long galleries stay silky-smooth at 60fps.
 */
function CustomTitleCanvas({
  titleDef,
  size,
}: {
  titleDef: CustomTitleSpriteDef;
  size: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetH =
    size === 'xs' ? 28 : size === 'sm' ? 36 : size === 'lg' ? 58 : 48;
  const aspect = titleDef.rect.sw / titleDef.rect.sh;
  const rawW = Math.round(targetH * aspect);
  const maxAllowedW =
    size === 'xs' ? 120 : size === 'sm' ? 168 : size === 'lg' ? 248 : 210;
  const drawW = Math.min(rawW, maxAllowedW);
  const drawH = Math.round(drawW / aspect);
  const pad = Math.max(5, Math.round(drawH * 0.18));
  const canvasW = drawW + pad * 2;
  const canvasH = drawH + pad * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = getEffectiveDpr('native');
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    const shouldAnimate = true;

    let isVisible = true;
    let unsubClock: (() => void) | undefined;

    const renderFrame = (timeSec?: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      drawCustomTitleSprite(ctx, titleDef.id, canvasW / 2, canvasH / 2, drawW, drawH, {
        subtleEffect: shouldAnimate,
        time: shouldAnimate ? timeSec : undefined,
      });
    };

    const syncClock = () => {
      if (shouldAnimate && isVisible) {
        if (!unsubClock) unsubClock = subscribeBadgeClock(renderFrame);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    renderFrame(performance.now() * 0.001);
    syncClock();
    const unsubReady = onCustomTitleSheetReady(titleDef.sheetIndex, () =>
      renderFrame(performance.now() * 0.001)
    );

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          if (isVisible) {
            renderFrame(performance.now() * 0.001);
          }
          syncClock();
        },
        { rootMargin: '120px' }
      );
      observer.observe(host);
    }

    return () => {
      unsubReady();
      unsubClock?.();
      observer?.disconnect();
    };
  }, [titleDef.id, titleDef.sheetIndex, canvasW, canvasH, drawW, drawH]);

  return (
    <span
      ref={hostRef}
      className="inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: drawW, height: drawH }}
      title={`${titleDef.name} — Efeito: ${titleDef.effectLabel}`}
      aria-label={titleDef.name}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: canvasW,
          height: canvasH,
          margin: -pad,
        }}
        className="block shrink-0 pointer-events-none"
      />
    </span>
  );
}

/**
 * FramedAvatar:
 * - For all 10 Rank Reward Frames (`rank_bronze`..`rank_campeao`): renders the player's avatar precisely inside
 *   the transparent inner aperture of the sculpted sprite frame + high-DPR animated metallic sheen & glints!
 * - For the default frame: renders a crisp midnight-blue beveled avatar frame.
 */
export const FramedAvatar = memo(function FramedAvatar({
  avatarId = 'avatar_01',
  characterId,
  weaponKind,
  weaponSkin = 'default',
  outfitId = 'default',
  outfitColor = 'original',
  wingsId = 'none',
  hairId = 'default',
  hairColor = 'original',
  eyesId = 'default',
  mouthId = 'none',
  earringId = 'none',
  hatId = 'none',
  frameId,
  size = 84,
  animated = true,
  preferAvatar = true,
}: {
  avatarId?: ProfileAvatarId;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  outfitId?: import('../game/types').OutfitId;
  outfitColor?: import('../game/types').OutfitColorId;
  wingsId?: import('../game/types').WingId;
  hairId?: import('../game/types').HairId;
  hairColor?: import('../game/types').HairColorId;
  eyesId?: import('../game/types').EyeStyleId;
  mouthId?: import('../game/types').MouthAccessoryId;
  earringId?: import('../game/types').EarringId;
  hatId?: import('../game/types').HatId;
  frameId: ProfileFrameId;
  size?: number;
  animated?: boolean;
  preferAvatar?: boolean;
}) {
  const rankDef = getRankRewardByFrameId(frameId);
  const showCustomAvatar = Boolean(preferAvatar && avatarId && avatarId !== 'character');

  // --- Sculpted Rank Reward Sprite Frame Path ---
  if (rankDef) {
    const aspect = rankDef.frameRect.sw / rankDef.frameRect.sh;
    const baseDrawH = Math.round(size * 1.18);
    const rawDrawW = Math.round(baseDrawH * aspect);
    const maxDrawW = Math.round(size * 1.38);
    const drawW = Math.min(rawDrawW, maxDrawW);
    const drawH = Math.round(drawW / aspect);

    const { ix, iy, iw, ih } = rankDef.innerRel;
    const winW = drawW * iw;
    const winH = drawH * ih;
    const bleed = Math.max(size <= 44 ? 2 : 4, Math.round(Math.min(winW, winH) * 0.12));
    const avatarBoxW = Math.round(winW + bleed * 2);
    const avatarBoxH = Math.round(winH + bleed * 2);
    const avatarSide = Math.max(avatarBoxW, avatarBoxH);
    const winCenterX = (size - drawW) / 2 + drawW * (ix + iw / 2);
    const winCenterY = (size - drawH) / 2 + drawH * (iy + ih / 2);

    return (
      <div
        className="relative shrink-0 select-none"
        style={{ width: size, height: size }}
      >
        <span
          className="absolute -inset-2 rounded-2xl pointer-events-none frame-halo-breathe"
          style={{
            background: `radial-gradient(circle, rgba(${rankDef.glowRgb}, 0.44) 0%, rgba(${rankDef.glowRgb}, 0.14) 52%, transparent 76%)`,
          }}
          aria-hidden="true"
        />

        <div
          className="absolute z-10 overflow-hidden bg-gradient-to-b from-slate-800 to-slate-950 flex items-center justify-center"
          style={{
            left: Math.round(winCenterX - avatarBoxW / 2),
            top: Math.round(winCenterY - avatarBoxH / 2),
            width: avatarBoxW,
            height: avatarBoxH,
            borderRadius: Math.max(6, Math.round(Math.min(avatarBoxW, avatarBoxH) * 0.2)),
            boxShadow: `inset 0 0 0 1px rgba(${rankDef.glowRgb}, 0.48)`,
          }}
        >
          {showCustomAvatar ? (
            <ProfileAvatarArt
              avatarId={avatarId as Exclude<ProfileAvatarId, 'character'>}
              size={avatarSide}
            />
          ) : (
            <CharacterAvatar
              characterId={characterId}
              weaponKind={weaponKind}
              weaponSkin={weaponSkin}
              outfitId={outfitId}
              outfitColor={outfitColor}
              wingsId={wingsId}
              hairId={hairId}
              hairColor={hairColor}
              eyesId={eyesId}
              mouthId={mouthId}
              earringId={earringId}
              hatId={hatId}
              size={avatarSide}
              animated={animated}
            />
          )}
        </div>

        <div
          className="absolute z-20 pointer-events-none flex items-center justify-center"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <RankRewardFrameCanvas
            rankDef={rankDef}
            drawW={drawW}
            drawH={drawH}
            animated={animated}
          />
        </div>
      </div>
    );
  }

  // --- Custom Illustrated RPG Frame Path (40 Frames with Subtle Characteristic Effects) ---
  const customFrameDef = getCustomFrameById(frameId);
  if (customFrameDef) {
    const aspect = customFrameDef.rect.sw / customFrameDef.rect.sh;
    const baseDrawH = Math.round(size * 1.18);
    const rawDrawW = Math.round(baseDrawH * aspect);
    const maxDrawW = Math.round(size * 1.44);
    const drawW = Math.min(rawDrawW, maxDrawW);
    const drawH = Math.round(drawW / aspect);

    const { ix, iy, iw, ih } = customFrameDef.innerRel;
    const winW = drawW * iw;
    const winH = drawH * ih;
    const bleed = Math.max(size <= 44 ? 2 : 4, Math.round(Math.min(winW, winH) * 0.11));
    const avatarBoxW = Math.round(winW + bleed * 2);
    const avatarBoxH = Math.round(winH + bleed * 2);
    const avatarSide = Math.max(avatarBoxW, avatarBoxH);
    const winCenterX = (size - drawW) / 2 + drawW * (ix + iw / 2);
    const winCenterY = (size - drawH) / 2 + drawH * (iy + ih / 2);

    return (
      <div
        className="relative shrink-0 select-none"
        style={{ width: size, height: size }}
        title={`${customFrameDef.name} — Efeito: ${customFrameDef.effectLabel}`}
      >
        <span
          className="absolute -inset-2 rounded-2xl pointer-events-none frame-halo-breathe"
          style={{
            background: `radial-gradient(circle, rgba(${customFrameDef.glowRgb}, 0.36) 0%, rgba(${customFrameDef.glowRgb}, 0.1) 52%, transparent 76%)`,
          }}
          aria-hidden="true"
        />

        <div
          className="absolute z-10 overflow-hidden bg-gradient-to-b from-slate-800 to-slate-950 flex items-center justify-center"
          style={{
            left: Math.round(winCenterX - avatarBoxW / 2),
            top: Math.round(winCenterY - avatarBoxH / 2),
            width: avatarBoxW,
            height: avatarBoxH,
            borderRadius: Math.max(5, Math.round(Math.min(avatarBoxW, avatarBoxH) * 0.16)),
            boxShadow: `inset 0 0 0 1px rgba(${customFrameDef.glowRgb}, 0.42)`,
          }}
        >
          {showCustomAvatar ? (
            <ProfileAvatarArt
              avatarId={avatarId as Exclude<ProfileAvatarId, 'character'>}
              size={avatarSide}
            />
          ) : (
            <CharacterAvatar
              characterId={characterId}
              weaponKind={weaponKind}
              weaponSkin={weaponSkin}
              outfitId={outfitId}
              outfitColor={outfitColor}
              wingsId={wingsId}
              hairId={hairId}
              hairColor={hairColor}
              eyesId={eyesId}
              mouthId={mouthId}
              earringId={earringId}
              hatId={hatId}
              size={avatarSide}
              animated={animated}
            />
          )}
        </div>

        <div
          className="absolute z-20 pointer-events-none flex items-center justify-center"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <CustomFrameCanvas
            frameDef={customFrameDef}
            drawW={drawW}
            drawH={drawH}
            animated={animated}
          />
        </div>
      </div>
    );
  }

  // --- Classic Default Frame Path ---
  const ringPad = size <= 40 ? 2 : 3;
  const innerSize = size - ringPad * 2;
  const outerRadius = size <= 40 ? 'rounded-xl' : 'rounded-2xl';
  const innerRadius = size <= 40 ? 'rounded-[9px]' : 'rounded-[11px]';

  return (
    <div
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      <div
        className={`relative w-full h-full ${outerRadius} overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-700/80 via-slate-800 to-slate-900`}
        style={{
          padding: ringPad,
          boxShadow: 'inset 0 0 0 1px rgba(125,211,252,0.22), 0 4px 12px -4px rgba(2,6,23,0.65)',
        }}
      >
        <div
          className={`relative z-10 w-full h-full ${innerRadius} overflow-hidden bg-gradient-to-b from-[#0f1f3c] to-[#081124] flex items-center justify-center`}
          style={{
            width: innerSize,
            height: innerSize,
            boxShadow: 'inset 0 0 0 1px rgba(148,163,184,0.2)',
          }}
        >
          {showCustomAvatar ? (
            <ProfileAvatarArt
              avatarId={avatarId as Exclude<ProfileAvatarId, 'character'>}
              size={innerSize}
            />
          ) : (
            <CharacterAvatar
              characterId={characterId}
              weaponKind={weaponKind}
              weaponSkin={weaponSkin}
              outfitId={outfitId}
              outfitColor={outfitColor}
              wingsId={wingsId}
              hairId={hairId}
              hairColor={hairColor}
              eyesId={eyesId}
              mouthId={mouthId}
              earringId={earringId}
              hatId={hatId}
              size={innerSize}
              animated={animated}
            />
          )}
        </div>
      </div>
    </div>
  );
});

/**
 * Animated Profile Backdrop Layer (Profile Effects)
 */
export const ProfileEffectBackdrop = memo(function ProfileEffectBackdrop({
  effectId,
  className = '',
}: {
  effectId: ProfileEffectId;
  className?: string;
}) {
  const safeEffectId = effectId || 'none';
  const fx = PROFILE_EFFECT_MAP[safeEffectId] ?? PROFILE_EFFECT_MAP.none;
  if (safeEffectId === 'none' || !fx) return null;

  const isLight = effectId === 'golden_sparks';
  const moteColor =
    effectId === 'golden_sparks'
      ? '#f59e0b'
      : effectId === 'starlight_glow'
      ? '#bae6fd'
      : effectId === 'electric_aura'
      ? '#22d3ee'
      : effectId === 'neon_petals'
      ? '#f9a8d4'
      : effectId === 'shadow_flame'
      ? '#fb923c'
      : '#fde047';

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden="true">
      <div className={`absolute -inset-4 ${fx.animClass}`} />
      {[10, 24, 39, 55, 70, 84, 93].map((leftPct, idx) => (
        <span
          key={leftPct}
          className="profile-fx-mote absolute rounded-full"
          style={{
            left: `${leftPct}%`,
            bottom: `${6 + (idx % 3) * 18}%`,
            width: 5 + (idx % 3) * 3,
            height: 5 + (idx % 3) * 3,
            backgroundColor: moteColor,
            opacity: isLight ? 0.65 : 0.78,
            animationDelay: `${idx * 0.48}s`,
          }}
        />
      ))}
    </div>
  );
});

export function isDarkProfileEffect(effectId: ProfileEffectId): boolean {
  return effectId !== 'none' && effectId !== 'golden_sparks';
}

/**
 * Prestige Title Banner Badge:
 * - Renders the 10 sculpted Rank Reward Titles (`rank_bronze`..`rank_campeao`)
 * - Renders all 60 Custom Illustrated RPG Titles with personalized fonts & characteristic subtle effects
 */
export const TitleCrestBadge = memo(function TitleCrestBadge({
  titleId,
  size = 'sm',
}: {
  titleId: TitleId | undefined | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const rankDef = getRankRewardByTitleId(titleId);
  if (rankDef) {
    return (
      <RankRewardTitleCanvas
        rankDef={rankDef}
        size={size === 'lg' ? 'md' : size}
      />
    );
  }
  const customDef = getCustomTitleById(titleId);
  if (customDef) {
    return <CustomTitleCanvas titleDef={customDef} size={size} />;
  }
  return null;
});
