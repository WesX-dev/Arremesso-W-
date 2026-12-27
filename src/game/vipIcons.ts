import { SpriteRect } from './ranks';

export const VIP_SPRITE_URL = '/assets/aistudio/1797350030335_69e1ae42.webp';
export const MAX_VIP_LEVEL = 16;

function r(sx: number, sy: number, sw: number, sh: number): SpriteRect {
  return { sx, sy, sw, sh };
}

/**
 * Exact non-overlapping bounding boxes for all 16 ruby-and-gold W VIP emblems
 * extracted from the 4x4 transparent RGBA sprite sheet (2409x1129).
 */
export const VIP_SPRITE_RECTS: readonly SpriteRect[] = [
  r(86, 48, 349, 206),   // VIP 1
  r(710, 48, 349, 206),  // VIP 2
  r(1333, 48, 349, 206), // VIP 3
  r(1958, 48, 349, 206), // VIP 4
  r(86, 305, 349, 206),  // VIP 5
  r(710, 305, 350, 206), // VIP 6
  r(1280, 287, 455, 224), // VIP 7 (wings)
  r(1905, 288, 455, 223), // VIP 8 (wings)
  r(36, 554, 454, 224),   // VIP 9 (wings)
  r(667, 555, 439, 223),  // VIP 10 (wings + ribbon + gem)
  r(1296, 555, 437, 223), // VIP 11 (wings + ribbon + gem)
  r(1920, 555, 436, 223), // VIP 12 (double wings + ribbon)
  r(46, 818, 435, 252),   // VIP 13 (imperial crown)
  r(672, 812, 435, 258),  // VIP 14 (imperial crown)
  r(1300, 801, 435, 269), // VIP 15 (imperial crown)
  r(1923, 800, 435, 271), // VIP 16 (supreme imperial crown)
] as const;

export function getVipSpriteRect(vipLevel: number): SpriteRect {
  const clamped = Math.max(1, Math.min(MAX_VIP_LEVEL, Math.floor(vipLevel)));
  return VIP_SPRITE_RECTS[clamped - 1] ?? VIP_SPRITE_RECTS[0];
}

export function getVipGlowRgb(vipLevel: number): string {
  if (vipLevel >= 13) return '250, 204, 21'; // Imperial warm gold
  if (vipLevel >= 10) return '244, 63, 94';  // Royal ruby-crimson
  if (vipLevel >= 7) return '245, 158, 11';  // Winged amber-gold
  return '225, 29, 72';                      // Subtle ruby luster
}

// --- Shared Sprite Sheet Loader & Subtle Canvas Effect Renderer ---
let vipSpriteImg: HTMLImageElement | null = null;
let vipSpriteLoaded = false;
const vipSpriteListeners = new Set<() => void>();

let vipScratchCanvas: HTMLCanvasElement | null = null;
let vipScratchCtx: CanvasRenderingContext2D | null = null;

function getVipSheenScratch(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!vipScratchCanvas) {
    vipScratchCanvas = document.createElement('canvas');
    vipScratchCtx = vipScratchCanvas.getContext('2d');
  }
  if (!vipScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(w));
  const ch = Math.max(8, Math.ceil(h));
  if (vipScratchCanvas.width !== cw || vipScratchCanvas.height !== ch) {
    vipScratchCanvas.width = cw;
    vipScratchCanvas.height = ch;
  } else {
    vipScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: vipScratchCanvas, ctx: vipScratchCtx };
}

function drawSubtleGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number
): void {
  if (alpha <= 0.02 || radius < 1.1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = Math.cos(a) * radius;
    const oy = Math.sin(a) * radius;
    const ix = Math.cos(mid) * radius * 0.24;
    const iy = Math.sin(mid) * radius * 0.24;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function ensureVipSpriteLoaded(): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!vipSpriteImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      vipSpriteLoaded = true;
      for (const cb of vipSpriteListeners) cb();
    };
    img.src = VIP_SPRITE_URL;
    vipSpriteImg = img;
  }
  return vipSpriteLoaded ? vipSpriteImg : null;
}

export function onVipSpriteReady(cb: () => void): () => void {
  if (vipSpriteLoaded) {
    cb();
    return () => {};
  }
  ensureVipSpriteLoaded();
  vipSpriteListeners.add(cb);
  return () => {
    vipSpriteListeners.delete(cb);
  };
}

/**
 * Draws the VIP 1..16 sprite badge fitted cleanly inside (maxW x maxH) centered at (cx, cy),
 * enhanced with a subtle ambient aura, silhouette-clipped golden metallic sheen sweep,
 * and delicate crest twinkle on winged/crowned tiers.
 */
export function drawVipSpriteBadge(
  ctx: CanvasRenderingContext2D,
  vipLevel: number,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  options?: {
    time?: number;
    subtleEffect?: boolean;
    shadow?: boolean;
    fluidHighlight?: boolean;
  }
): void {
  if (vipLevel <= 0) return;
  const img = ensureVipSpriteLoaded();
  if (!img) return;

  const clamped = Math.max(1, Math.min(MAX_VIP_LEVEL, Math.floor(vipLevel)));
  const { sx, sy, sw, sh } = getVipSpriteRect(clamped);
  const aspect = sw / sh;

  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }

  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const fluid = Boolean(options?.fluidHighlight && enableEffect && time !== undefined);
  const prestige = (clamped - 1) / (MAX_VIP_LEVEL - 1); // 0..1
  const isWinged = clamped >= 7;
  const isCrowned = clamped >= 13;
  const glowRgb = getVipGlowRgb(clamped);
  const phaseSeed = (clamped * 1.19) % 6.28;
  const t = time ?? 0;

  // Fluid silky hover, gentle scale breath & royal micro-sway — crisp even at compact Menu/Profile sizes
  const breathWave = Math.sin(t * 2.65 + phaseSeed);
  const breath01 = 0.5 + 0.5 * breathWave;
  const floatAmp = Math.max(1.4, Math.min(2.7, drawH * 0.082));
  const floatY = fluid ? Math.sin(t * 2.35 + phaseSeed) * floatAmp : 0;
  const scalePulse = fluid
    ? 1 + breathWave * (0.032 + prestige * 0.02)
    : 1;
  const tiltRad = fluid
    ? Math.sin(t * 1.55 + phaseSeed) * (0.03 + prestige * 0.018)
    : 0;

  const renderCx = cx;
  const renderCy = cy + floatY;
  const finalW = drawW * scalePulse;
  const finalH = drawH * scalePulse;

  ctx.save();

  // 1. Multi-layered breathing ambient aura behind the VIP emblem (zero circular rings)
  if (enableEffect && drawH >= 14) {
    const auraBoost = fluid ? 1.55 : 1.0;
    const haloAlpha = Math.min(
      0.7,
      (0.18 + prestige * 0.16 + (isCrowned ? 0.08 : 0)) * auraBoost * (0.72 + breath01 * 0.28)
    );
    const haloRx = finalW * (fluid ? 0.76 + breath01 * 0.09 : 0.58 + breath01 * 0.04);
    const haloRy = finalH * (fluid ? 0.86 + breath01 * 0.1 : 0.66 + breath01 * 0.04);

    ctx.save();
    ctx.translate(renderCx, renderCy);
    ctx.scale(1, haloRy / Math.max(1, haloRx));
    const grad = ctx.createRadialGradient(0, 0, haloRx * 0.05, 0, 0, haloRx);
    grad.addColorStop(0, `rgba(254, 240, 138, ${(haloAlpha * (fluid ? 0.94 : 0.65)).toFixed(3)})`);
    grad.addColorStop(0.38, `rgba(${glowRgb}, ${(haloAlpha * 0.82).toFixed(3)})`);
    grad.addColorStop(0.72, `rgba(${glowRgb}, ${(haloAlpha * 0.28).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, haloRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Crisp ruby-and-gold W sprite with luminous depth shadow & subtle fluid tilt
  ctx.save();
  ctx.translate(renderCx, renderCy);
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  const left = -finalW / 2;
  const top = -finalH / 2;

  ctx.save();
  if (options?.shadow !== false) {
    ctx.shadowColor = enableEffect
      ? `rgba(${glowRgb}, ${Math.min(0.78, (0.3 + prestige * 0.18) * (fluid ? 1.48 : 1)).toFixed(2)})`
      : 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = Math.max(4, finalH * (fluid ? 0.3 : 0.16));
    ctx.shadowOffsetY = Math.max(0.8, finalH * 0.045);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, finalW, finalH);
  ctx.restore();

  // 3. Silhouette-clipped liquid-gold metallic sheen sweep
  if (enableEffect && time !== undefined && drawH >= 14) {
    const cycle = fluid ? 2.55 : 4.2;
    const activeWindow = fluid ? 0.44 : 0.3;
    const localT = ((time + phaseSeed * 0.42) % cycle) / cycle;
    if (localT < activeWindow) {
      const p = localT / activeWindow;
      const eased = p * p * (3 - 2 * p);
      const scratchScale = Math.min(2, Math.max(1, Math.ceil(72 / Math.max(16, finalH))));
      const swPx = Math.max(16, Math.round(finalW * scratchScale));
      const shPx = Math.max(12, Math.round(finalH * scratchScale));
      const scratch = getVipSheenScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        // Strictly clip specular light band onto the opaque pixels of the badge
        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.6 + eased * 2.2;
        const x0 = (sweepPos - 0.36) * swPx;
        const x1 = (sweepPos + 0.36) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.72);
        const peakAlpha = Math.min(
          0.68,
          (0.32 + prestige * 0.16 + (isCrowned ? 0.06 : 0)) * (fluid ? 1.35 : 1.0)
        );
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.38, `rgba(254, 240, 138, ${(peakAlpha * 0.6).toFixed(3)})`);
        sheenGrad.addColorStop(0.5, `rgba(255, 255, 255, ${peakAlpha.toFixed(3)})`);
        sheenGrad.addColorStop(0.62, `rgba(254, 240, 138, ${(peakAlpha * 0.5).toFixed(3)})`);
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        sctx.fillStyle = sheenGrad;
        sctx.fillRect(0, 0, swPx, shPx);
        sctx.restore();

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(scratch.canvas, 0, 0, swPx, shPx, left, top, finalW, finalH);
        ctx.restore();
      }
    }
  }
  ctx.restore(); // End badge transform

  // 4. Fluid orbiting starlight micro-sparkles with soft comet trails, rising gold sparks & crest glints
  if (enableEffect && time !== undefined && drawH >= 14) {
    if (fluid) {
      const orbitCount = isCrowned ? 3 : isWinged ? 2 : 1;
      const orbitRx = finalW * 0.56;
      const orbitRy = finalH * 0.48;
      for (let i = 0; i < orbitCount; i++) {
        const ang = t * (1.85 + prestige * 0.48) + phaseSeed + (i * Math.PI * 2) / orbitCount;
        const ox = renderCx + Math.cos(ang) * orbitRx;
        const oy = renderCy + Math.sin(ang) * orbitRy;
        const depthPulse = 0.58 + 0.42 * Math.sin(ang + 0.8);
        const sparkleR = Math.max(2.0, finalH * (isCrowned ? 0.16 : 0.14) * depthPulse);

        // Soft trailing dot behind the starlight
        const tx = renderCx + Math.cos(ang - 0.24) * orbitRx;
        const ty = renderCy + Math.sin(ang - 0.24) * orbitRy;
        const tailGrad = ctx.createRadialGradient(tx, ty, 0, tx, ty, sparkleR * 1.15);
        tailGrad.addColorStop(0, `rgba(254, 240, 138, ${(0.48 * depthPulse).toFixed(3)})`);
        tailGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
        ctx.fillStyle = tailGrad;
        ctx.beginPath();
        ctx.arc(tx, ty, sparkleR * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Warm glow halo behind the glint
        const dotGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, sparkleR * 1.55);
        dotGrad.addColorStop(0, `rgba(255, 251, 235, ${(0.82 * depthPulse).toFixed(3)})`);
        dotGrad.addColorStop(0.5, `rgba(${glowRgb}, ${(0.48 * depthPulse).toFixed(3)})`);
        dotGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
        ctx.fillStyle = dotGrad;
        ctx.beginPath();
        ctx.arc(ox, oy, sparkleR * 1.55, 0, Math.PI * 2);
        ctx.fill();

        drawSubtleGlint(ctx, ox, oy, sparkleR, 0.94 * depthPulse);
      }

      // Gentle rising golden dust motes on winged & crowned VIP tiers
      if (isWinged) {
        const sparkCount = isCrowned ? 3 : 2;
        for (let i = 0; i < sparkCount; i++) {
          const sp = (t * 0.55 + phaseSeed + i / sparkCount) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          const sxp = renderCx + side * finalW * (0.32 + i * 0.06) + Math.sin(sp * 5 + i) * finalH * 0.06;
          const syp = renderCy + finalH * 0.26 - sp * finalH * 0.72;
          const sa = Math.sin(sp * Math.PI) * 0.85;
          const sr = Math.max(1.2, finalH * 0.052);
          const sg = ctx.createRadialGradient(sxp, syp, 0, sxp, syp, sr * 2);
          sg.addColorStop(0, `rgba(254, 249, 195, ${sa.toFixed(3)})`);
          sg.addColorStop(0.5, `rgba(${glowRgb}, ${(sa * 0.45).toFixed(3)})`);
          sg.addColorStop(1, `rgba(${glowRgb}, 0)`);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sxp, syp, sr * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Crest/wing pinpoint twinkle
    if ((isWinged || fluid) && drawH >= 15) {
      const tw = 0.5 + 0.5 * Math.sin(t * 3.1 + phaseSeed);
      if (tw > 0.35) {
        const pulse = (tw - 0.35) / 0.65;
        const gx = renderCx + finalW * (isCrowned ? 0.05 : 0.26);
        const gy = renderCy - finalH * (isCrowned ? 0.38 : 0.24);
        drawSubtleGlint(ctx, gx, gy, Math.max(2.0, finalH * (fluid ? 0.19 : 0.15) * (0.6 + pulse * 0.4)), pulse * 0.94);
      }
      if (isCrowned && drawH >= 18) {
        const tw2 = 0.5 + 0.5 * Math.sin(t * 3.1 + phaseSeed + Math.PI);
        if (tw2 > 0.35) {
          const pulse2 = (tw2 - 0.35) / 0.65;
          drawSubtleGlint(
            ctx,
            renderCx - finalW * 0.3,
            renderCy - finalH * 0.15,
            Math.max(1.8, finalH * (fluid ? 0.16 : 0.12) * (0.6 + pulse2 * 0.4)),
            pulse2 * 0.84
          );
        }
      }
    }
  }

  ctx.restore();
}
