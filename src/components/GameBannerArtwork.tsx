import { useEffect, useRef } from 'react';
import { ASSETS } from '../game/data';
import { getActiveGraphicsQuality } from '../game/display';
import { drawFighter, drawWeaponShape } from '../game/renderer';
import { GameMode } from '../game/types';
import { onWeaponSpriteReady } from '../game/weaponSprites';

export type BannerVariant = 'hero' | GameMode;

interface GameBannerArtworkProps {
  variant: BannerVariant;
  alt: string;
  className?: string;
  compact?: boolean;
  lazy?: boolean;
}

const BACKDROP_BY_VARIANT: Record<BannerVariant, string> = {
  hero: ASSETS.heroArena,
  ranked: ASSETS.modeRanked,
  duel_online: ASSETS.modeOnline,
  duel_local: ASSETS.modeLocal2p,
  duel_ai: ASSETS.modeLocal2p,
  training: ASSETS.modeTraining,
};

const FALLBACK_GRADIENT_BY_VARIANT: Record<BannerVariant, string> = {
  hero: 'from-sky-900 via-[#0a1834] to-slate-950',
  ranked: 'from-amber-950 via-slate-900 to-blue-950',
  duel_online: 'from-sky-950 via-blue-950 to-slate-950',
  duel_local: 'from-cyan-950 via-[#0a1630] to-amber-950',
  duel_ai: 'from-cyan-950 via-[#0a1630] to-amber-950',
  training: 'from-emerald-950 via-sky-950 to-slate-950',
};

function drawGlowingArc(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  colorA: string,
  colorB: string,
  width: number,
  alpha = 0.9
): void {
  ctx.save();
  ctx.lineCap = 'round';

  // Soft outer aura stroke
  const outerGrad = ctx.createLinearGradient(x0, y0, x1, y1);
  outerGrad.addColorStop(0, 'rgba(255,255,255,0)');
  outerGrad.addColorStop(0.42, colorA);
  outerGrad.addColorStop(1, colorB);
  ctx.globalAlpha = alpha * 0.34;
  ctx.strokeStyle = outerGrad;
  ctx.lineWidth = width * 3.1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  // Core vivid arc
  ctx.globalAlpha = alpha * 0.88;
  ctx.lineWidth = width * 1.15;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  // Specular white highlight filament
  ctx.globalAlpha = alpha * 0.72;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(0.9, width * 0.42);
  ctx.beginPath();
  ctx.moveTo(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.14);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  ctx.restore();
}

function drawClashStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  tintA = '#38bdf8',
  tintB = '#facc15'
): void {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 0.92 + Math.sin(time * 4.2) * 0.08;
  const r = radius * pulse;

  // Radial flash glow
  const glow = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r * 2.1);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  glow.addColorStop(0.28, tintB);
  glow.addColorStop(0.62, tintA);
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Sharp 4-point cross flare + diagonal accent spikes
  ctx.globalAlpha = 0.95;
  ctx.rotate(time * 0.35);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? r * 1.45 : r * 0.82;
    const halfW = i % 2 === 0 ? r * 0.16 : r * 0.09;
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(0, len);
    ctx.lineTo(-halfW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Subtle concentric shockwave ring
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawRimHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.36
): void {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderBannerOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: BannerVariant,
  time: number,
  compact: boolean
): void {
  ctx.clearRect(0, 0, w, h);
  if (variant === 'training') return;

  // Base character scale proportional to banner height (real drawFighter stands ~110px tall at scale 1)
  const unit = h / 185;

  if (variant === 'hero') {
    const charScale = unit * (compact ? 1.1 : 1.18);
    const maleX = w * 0.64;
    const maleY = h * 0.87;
    const femaleX = w * 0.825;
    const femaleY = h * 0.885;

    // Warm sunlit golden rim halo behind both heroes
    drawRimHalo(ctx, (maleX + femaleX) * 0.5, h * 0.52, h * 0.56, 'rgba(254, 240, 138, 0.55)', 0.34);

    // Sweeping luminous golden-sky weapon ribbon curving behind them
    drawGlowingArc(
      ctx,
      w * 0.44,
      h * 0.34,
      w * 0.72,
      h * 0.1,
      w * 0.94,
      h * 0.48,
      'rgba(56, 189, 248, 0.78)',
      'rgba(250, 204, 21, 0.95)',
      Math.max(1.8, unit * 2.2),
      0.72
    );

    // Exact in-game Masculino (Guerreiro Encapuzado)
    drawFighter(ctx, 'masculino', 'tribal_spear', maleX, maleY, 1, {
      time,
      hpRatio: 1,
      scale: charScale,
      showWeapon: true,
      readyBlend: 0.45,
      forceSmile: true,
      wind: 1.4,
      smoothAimPower: 0.14,
      smoothAimAngle: 36,
    });

    // Exact in-game Feminino (Caçadora Encapuzada)
    drawFighter(ctx, 'feminino', 'boomerang', femaleX, femaleY, -1, {
      time: time + 0.9,
      hpRatio: 1,
      scale: charScale * 0.98,
      showWeapon: true,
      readyBlend: 0.5,
      forceSmile: true,
      wind: -1.2,
      smoothAimPower: 0.18,
      smoothAimAngle: 34,
    });
    return;
  }

  if (variant === 'ranked') {
    const charScale = unit * (compact ? 1.14 : 1.16);
    const leftX = w * 0.285;
    const leftY = h * 0.875;
    const rightX = w * 0.715;
    const rightY = h * 0.875;
    const clashX = w * 0.5;
    const clashY = h * 0.39;

    // Competitive royal-blue & golden aura halos behind champions
    drawRimHalo(ctx, leftX, leftY - h * 0.28, h * 0.42, 'rgba(56, 189, 248, 0.65)', 0.42);
    drawRimHalo(ctx, rightX, rightY - h * 0.28, h * 0.42, 'rgba(251, 191, 36, 0.68)', 0.42);

    // Twin golden & azure trajectory clash arcs meeting at Colosseum center
    drawGlowingArc(
      ctx,
      leftX + w * 0.03,
      leftY - h * 0.34,
      w * 0.38,
      h * 0.14,
      clashX,
      clashY,
      '#38bdf8',
      '#fef08a',
      Math.max(1.8, unit * 2.4),
      0.92
    );
    drawGlowingArc(
      ctx,
      rightX - w * 0.03,
      rightY - h * 0.34,
      w * 0.62,
      h * 0.14,
      clashX,
      clashY,
      '#f97316',
      '#fef08a',
      Math.max(1.8, unit * 2.4),
      0.92
    );

    // Exact in-game Masculino & Feminino champions facing off
    drawFighter(ctx, 'masculino', 'axe', leftX, leftY, 1, {
      time,
      hpRatio: 1,
      scale: charScale,
      showWeapon: true,
      isAimingNow: true,
      smoothAimPower: 0.58,
      smoothAimAngle: 44,
      readyBlend: 0.7,
      wind: 1.5,
    });

    drawFighter(ctx, 'feminino', 'katana', rightX, rightY, -1, {
      time: time + 0.7,
      hpRatio: 1,
      scale: charScale * 0.98,
      showWeapon: true,
      isAimingNow: true,
      smoothAimPower: 0.58,
      smoothAimAngle: 44,
      readyBlend: 0.7,
      wind: -1.5,
    });

    drawClashStarburst(ctx, clashX, clashY, Math.max(11, unit * 15), time, '#38bdf8', '#facc15');
    return;
  }

  if (variant === 'duel_online') {
    const leadScale = unit * (compact ? 0.92 : 0.88);
    const backScale = leadScale * 0.84;

    // Left floating island squad (Masculino Padrão + Cavaleiro Real)
    const lBackX = w * 0.135;
    const lBackY = h * 0.465;
    const lLeadX = w * 0.285;
    const lLeadY = h * 0.51;

    // Right floating island squad (Feminino Padrão + Feiticeira Arcana)
    const rLeadX = w * 0.765;
    const rLeadY = h * 0.685;
    const rBackX = w * 0.895;
    const rBackY = h * 0.73;

    const clashX = w * 0.52;
    const clashY = h * 0.25;

    // Multi-player crossfire arcs soaring over the floating sky bridge
    drawGlowingArc(
      ctx,
      lLeadX + w * 0.02,
      lLeadY - h * 0.22,
      w * 0.39,
      h * 0.06,
      clashX,
      clashY,
      '#38bdf8',
      '#e0f2fe',
      Math.max(1.6, unit * 2.1),
      0.9
    );
    drawGlowingArc(
      ctx,
      rLeadX - w * 0.02,
      rLeadY - h * 0.24,
      w * 0.66,
      h * 0.08,
      clashX,
      clashY,
      '#fb923c',
      '#fef08a',
      Math.max(1.6, unit * 2.1),
      0.9
    );

    if (!compact) {
      drawFighter(ctx, 'masculino', 'sword', lBackX, lBackY, 1, {
        time: time + 0.4,
        hpRatio: 1,
        scale: backScale,
        showWeapon: true,
        readyBlend: 0.45,
        wind: 1.2,
      });
    }

    drawFighter(ctx, 'masculino', 'axe', lLeadX, lLeadY, 1, {
      time,
      hpRatio: 1,
      scale: leadScale,
      showWeapon: true,
      isAimingNow: true,
      smoothAimPower: 0.62,
      smoothAimAngle: 48,
      readyBlend: 0.7,
      wind: 1.6,
    });

    if (!compact) {
      drawFighter(ctx, 'feminino', 'lotus_flower', rBackX, rBackY, -1, {
        time: time + 1.1,
        hpRatio: 1,
        scale: backScale,
        showWeapon: true,
        readyBlend: 0.45,
        wind: -1.2,
      });
    }

    drawFighter(ctx, 'feminino', 'boomerang', rLeadX, rLeadY, -1, {
      time: time + 0.6,
      hpRatio: 1,
      scale: leadScale,
      showWeapon: true,
      isAimingNow: true,
      smoothAimPower: 0.64,
      smoothAimAngle: 52,
      readyBlend: 0.7,
      wind: -1.6,
    });

    // Mid-air real spinning weapons right next to the clash burst
    const wpScale = Math.max(0.45, unit * 0.68);
    ctx.save();
    ctx.translate(clashX - w * 0.045, clashY + h * 0.02);
    ctx.rotate(time * 2.2 - 0.5);
    ctx.scale(wpScale, wpScale);
    drawWeaponShape(ctx, 'axe');
    ctx.restore();

    ctx.save();
    ctx.translate(clashX + w * 0.045, clashY + h * 0.015);
    ctx.rotate(-time * 2.6 + 0.4);
    ctx.scale(wpScale, wpScale);
    drawWeaponShape(ctx, 'boomerang');
    ctx.restore();

    drawClashStarburst(ctx, clashX, clashY, Math.max(9.5, unit * 12.5), time, '#38bdf8', '#fde047');
    return;
  }

  // duel_local / duel_ai: Dramatic split-cliff canyon 1v1 (Masculino vs Feminino)
  const charScale = unit * (compact ? 1.02 : 0.98);
  const leftX = w * 0.285;
  const leftY = h * 0.565;
  const rightX = w * 0.725;
  const rightY = h * 0.57;
  const clashX = w * 0.505;
  const clashY = h * 0.33;

  drawRimHalo(ctx, leftX, leftY - h * 0.2, h * 0.36, 'rgba(56, 189, 248, 0.55)', 0.36);
  drawRimHalo(ctx, rightX, rightY - h * 0.2, h * 0.36, 'rgba(251, 146, 60, 0.6)', 0.38);

  drawGlowingArc(
    ctx,
    leftX + w * 0.03,
    leftY - h * 0.24,
    w * 0.4,
    h * 0.14,
    clashX,
    clashY,
    '#38bdf8',
    '#e0f2fe',
    Math.max(1.8, unit * 2.3),
    0.92
  );
  drawGlowingArc(
    ctx,
    rightX - w * 0.03,
    rightY - h * 0.24,
    w * 0.62,
    h * 0.14,
    clashX,
    clashY,
    '#f97316',
    '#fef08a',
    Math.max(1.8, unit * 2.3),
    0.92
  );

  drawFighter(ctx, 'masculino', 'axe', leftX, leftY, 1, {
    time,
    hpRatio: 1,
    scale: charScale,
    showWeapon: true,
    isAimingNow: true,
    smoothAimPower: 0.66,
    smoothAimAngle: 42,
    readyBlend: 0.7,
    wind: 1.5,
  });

  drawFighter(ctx, 'feminino', 'boomerang', rightX, rightY, -1, {
    time: time + 0.85,
    hpRatio: 1,
    scale: charScale * 0.98,
    showWeapon: true,
    isAimingNow: true,
    smoothAimPower: 0.66,
    smoothAimAngle: 42,
    readyBlend: 0.7,
    wind: -1.5,
  });

  drawClashStarburst(ctx, clashX, clashY, Math.max(10.5, unit * 13.5), time, '#38bdf8', '#fb923c');
}

export function GameBannerArtwork({
  variant,
  alt,
  className = '',
  compact = false,
  lazy = false,
}: GameBannerArtworkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (variant === 'training') return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const STATIC_TIME = 0.85;
    let cssW = 0;
    let cssH = 0;
    let currentDpr = 1;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return false;
      const quality = getActiveGraphicsQuality();
      const maxDpr = quality === 'low' ? 1.15 : quality === 'medium' ? 1.45 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      cssW = rect.width;
      cssH = rect.height;
      currentDpr = dpr;
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      return true;
    };

    const drawStatic = () => {
      if (!syncSize()) return;
      ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
      renderBannerOverlay(ctx, cssW, cssH, variant, STATIC_TIME, compact);
    };

    drawStatic();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            drawStatic();
          })
        : null;
    ro?.observe(container);

    const unsubWeaponSprites = onWeaponSpriteReady(() => {
      drawStatic();
    });

    return () => {
      ro?.disconnect();
      unsubWeaponSprites();
    };
  }, [variant, compact]);

  const backdropSrc = BACKDROP_BY_VARIANT[variant];
  const fallbackGrad = FALLBACK_GRADIENT_BY_VARIANT[variant];

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden bg-gradient-to-br ${fallbackGrad} ${className}`}
    >
      <img
        src={backdropSrc}
        alt={alt}
        loading={lazy ? 'lazy' : undefined}
        decoding="async"
        referrerPolicy="no-referrer"
        className="map-card-img absolute inset-0 w-full h-full object-cover object-center"
      />
      {variant !== 'training' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="map-card-img pointer-events-none absolute inset-0 w-full h-full block"
        />
      )}
    </div>
  );
}
