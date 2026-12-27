import { RankTierId, SpriteRect } from './ranks';
import { ProfileFrameId, TitleId } from './types';

export const RANK_REWARDS_SPRITE_URL = '/assets/aistudio/1797353281597_e216918a.webp';

export type RankRewardFrameId =
  | 'rank_bronze'
  | 'rank_prata'
  | 'rank_ouro'
  | 'rank_platina'
  | 'rank_esmeralda'
  | 'rank_diamante'
  | 'rank_rubi'
  | 'rank_mestre'
  | 'rank_grande_mestre'
  | 'rank_campeao';

export type RankRewardTitleId = RankRewardFrameId;

export interface InnerWindowRel {
  ix: number;
  iy: number;
  iw: number;
  ih: number;
}

export interface RankRewardSpriteDef {
  tierId: RankTierId;
  tierIndex: number;
  tierName: string;
  frameId: RankRewardFrameId;
  titleId: RankRewardTitleId;
  titleName: string;
  frameName: string;
  minRankPoints: number;
  accentColor: string;
  glowRgb: string;
  sheenRgb: string;
  titleRect: SpriteRect;
  frameRect: SpriteRect;
  innerRel: InnerWindowRel;
}

function r(sx: number, sy: number, sw: number, sh: number): SpriteRect {
  return { sx, sy, sw, sh };
}

/**
 * Exact pixel-measured non-overlapping bounding boxes and transparent inner avatar apertures
 * from the 2371x1147 transparent RGBA sprite sheet (/assets/aistudio/1797353281597_e216918a.png).
 */
export const RANK_REWARD_LIST: readonly RankRewardSpriteDef[] = [
  {
    tierId: 'bronze',
    tierIndex: 0,
    tierName: 'Bronze',
    frameId: 'rank_bronze',
    titleId: 'rank_bronze',
    titleName: 'Guerreiro de Bronze',
    frameName: 'Moldura Bronze',
    minRankPoints: 0,
    accentColor: '#b45309',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 215, 170',
    titleRect: r(89, 73, 366, 87),
    frameRect: r(899, 25, 185, 170),
    innerRel: { ix: 0.205, iy: 0.229, iw: 0.589, ih: 0.612 },
  },
  {
    tierId: 'prata',
    tierIndex: 1,
    tierName: 'Prata',
    frameId: 'rank_prata',
    titleId: 'rank_prata',
    titleName: 'Guardião de Prata',
    frameName: 'Moldura Prata',
    minRankPoints: 500,
    accentColor: '#94a3b8',
    glowRgb: '148, 163, 184',
    sheenRgb: '241, 245, 249',
    titleRect: r(95, 295, 354, 89),
    frameRect: r(888, 239, 206, 184),
    innerRel: { ix: 0.238, iy: 0.261, iw: 0.529, ih: 0.462 },
  },
  {
    tierId: 'ouro',
    tierIndex: 2,
    tierName: 'Ouro',
    frameId: 'rank_ouro',
    titleId: 'rank_ouro',
    titleName: 'Campeão de Ouro',
    frameName: 'Moldura Ouro',
    minRankPoints: 1000,
    accentColor: '#eab308',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 240, 138',
    titleRect: r(95, 518, 354, 89),
    frameRect: r(900, 464, 183, 183),
    innerRel: { ix: 0.219, iy: 0.219, iw: 0.579, ih: 0.508 },
  },
  {
    tierId: 'platina',
    tierIndex: 3,
    tierName: 'Platina',
    frameId: 'rank_platina',
    titleId: 'rank_platina',
    titleName: 'Protetor de Platina',
    frameName: 'Moldura Platina',
    minRankPoints: 1500,
    accentColor: '#22d3ee',
    glowRgb: '34, 211, 238',
    sheenRgb: '207, 250, 254',
    titleRect: r(90, 741, 364, 90),
    frameRect: r(890, 688, 203, 183),
    innerRel: { ix: 0.232, iy: 0.24, iw: 0.537, ih: 0.481 },
  },
  {
    tierId: 'esmeralda',
    tierIndex: 4,
    tierName: 'Esmeralda',
    frameId: 'rank_esmeralda',
    titleId: 'rank_esmeralda',
    titleName: 'Conquistador Esmeralda',
    frameName: 'Moldura Esmeralda',
    minRankPoints: 2000,
    accentColor: '#10b981',
    glowRgb: '16, 185, 129',
    sheenRgb: '167, 243, 208',
    titleRect: r(79, 966, 385, 88),
    frameRect: r(902, 910, 179, 184),
    innerRel: { ix: 0.196, iy: 0.261, iw: 0.615, ih: 0.484 },
  },
  {
    tierId: 'diamante',
    tierIndex: 5,
    tierName: 'Diamante',
    frameId: 'rank_diamante',
    titleId: 'rank_diamante',
    titleName: 'Elite Diamante',
    frameName: 'Moldura Diamante',
    minRankPoints: 2500,
    accentColor: '#38bdf8',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    titleRect: r(1259, 67, 363, 98),
    frameRect: r(2044, 22, 211, 177),
    innerRel: { ix: 0.265, iy: 0.22, iw: 0.493, ih: 0.52 },
  },
  {
    tierId: 'rubi',
    tierIndex: 6,
    tierName: 'Rubi',
    frameId: 'rank_rubi',
    titleId: 'rank_rubi',
    titleName: 'Campeão Rubi',
    frameName: 'Moldura Rubi',
    minRankPoints: 3000,
    accentColor: '#e11d48',
    glowRgb: '225, 29, 72',
    sheenRgb: '254, 205, 211',
    titleRect: r(1263, 287, 354, 102),
    frameRect: r(2057, 236, 186, 186),
    innerRel: { ix: 0.204, iy: 0.285, iw: 0.586, ih: 0.452 },
  },
  {
    tierId: 'mestre',
    tierIndex: 7,
    tierName: 'Mestre',
    frameId: 'rank_mestre',
    titleId: 'rank_mestre',
    titleName: 'Mestre Ametista',
    frameName: 'Moldura Mestre',
    minRankPoints: 3500,
    accentColor: '#a855f7',
    glowRgb: '168, 85, 247',
    sheenRgb: '243, 232, 255',
    titleRect: r(1257, 512, 366, 102),
    frameRect: r(2056, 460, 189, 187),
    innerRel: { ix: 0.233, iy: 0.294, iw: 0.55, ih: 0.428 },
  },
  {
    tierId: 'grande_mestre',
    tierIndex: 8,
    tierName: 'Grande Mestre',
    frameId: 'rank_grande_mestre',
    titleId: 'rank_grande_mestre',
    titleName: 'Grão-Mestre',
    frameName: 'Moldura Grão-Mestre',
    minRankPoints: 4000,
    accentColor: '#f97316',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 215, 170',
    titleRect: r(1256, 736, 369, 101),
    frameRect: r(2035, 682, 229, 193),
    innerRel: { ix: 0.284, iy: 0.311, iw: 0.432, ih: 0.394 },
  },
  {
    tierId: 'campeao',
    tierIndex: 9,
    tierName: 'Campeão',
    frameId: 'rank_campeao',
    titleId: 'rank_campeao',
    titleName: 'Soberano Lenda',
    frameName: 'Moldura Soberano Lenda',
    minRankPoints: 4500,
    accentColor: '#facc15',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    titleRect: r(1256, 957, 368, 103),
    frameRect: r(2029, 904, 242, 196),
    innerRel: { ix: 0.285, iy: 0.321, iw: 0.421, ih: 0.378 },
  },
] as const;

export const RANK_REWARD_BY_TIER: Record<RankTierId, RankRewardSpriteDef> = RANK_REWARD_LIST.reduce(
  (acc, item) => {
    acc[item.tierId] = item;
    return acc;
  },
  {} as Record<RankTierId, RankRewardSpriteDef>
);

const RANK_REWARD_BY_ID: Partial<Record<string, RankRewardSpriteDef>> = RANK_REWARD_LIST.reduce(
  (acc, item) => {
    acc[item.frameId] = item;
    return acc;
  },
  {} as Partial<Record<string, RankRewardSpriteDef>>
);

export function getRankRewardByFrameId(
  frameId: ProfileFrameId | string | undefined | null
): RankRewardSpriteDef | null {
  if (!frameId) return null;
  return RANK_REWARD_BY_ID[frameId] ?? null;
}

export function getRankRewardByTitleId(
  titleId: TitleId | string | undefined | null
): RankRewardSpriteDef | null {
  if (!titleId) return null;
  return RANK_REWARD_BY_ID[titleId] ?? null;
}

export function isRankRewardUnlocked(
  tierId: RankTierId,
  peakRankPoints: number,
  rankedMatches: number
): boolean {
  const def = RANK_REWARD_BY_TIER[tierId];
  if (!def) return false;
  if (tierId === 'bronze') {
    return rankedMatches >= 1 || peakRankPoints >= 1;
  }
  return peakRankPoints >= def.minRankPoints;
}

export function getUnlockedRankRewards(
  peakRankPoints: number,
  rankedMatches: number
): {
  frames: RankRewardFrameId[];
  titles: RankRewardTitleId[];
} {
  const frames: RankRewardFrameId[] = [];
  const titles: RankRewardTitleId[] = [];
  for (const def of RANK_REWARD_LIST) {
    if (isRankRewardUnlocked(def.tierId, peakRankPoints, rankedMatches)) {
      frames.push(def.frameId);
      titles.push(def.titleId);
    }
  }
  return { frames, titles };
}

// --- Shared Sprite Sheet Loader & Subtle Canvas Effect Renderer ---
let rankRewardsImg: HTMLImageElement | null = null;
let rankRewardsLoaded = false;
const rankRewardsListeners = new Set<() => void>();

let rrScratchCanvas: HTMLCanvasElement | null = null;
let rrScratchCtx: CanvasRenderingContext2D | null = null;

function getScratch(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!rrScratchCanvas) {
    rrScratchCanvas = document.createElement('canvas');
    rrScratchCtx = rrScratchCanvas.getContext('2d');
  }
  if (!rrScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(w));
  const ch = Math.max(8, Math.ceil(h));
  if (rrScratchCanvas.width !== cw || rrScratchCanvas.height !== ch) {
    rrScratchCanvas.width = cw;
    rrScratchCanvas.height = ch;
  } else {
    rrScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: rrScratchCanvas, ctx: rrScratchCtx };
}

function drawTinyStarGlint(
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
  ctx.fillStyle = '#ffffff';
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

export function ensureRankRewardsSpriteLoaded(): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!rankRewardsImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      rankRewardsLoaded = true;
      for (const cb of rankRewardsListeners) cb();
    };
    img.src = RANK_REWARDS_SPRITE_URL;
    rankRewardsImg = img;
  }
  return rankRewardsLoaded ? rankRewardsImg : null;
}

export function onRankRewardsSpriteReady(cb: () => void): () => void {
  if (rankRewardsLoaded) {
    cb();
    return () => {};
  }
  ensureRankRewardsSpriteLoaded();
  rankRewardsListeners.add(cb);
  return () => {
    rankRewardsListeners.delete(cb);
  };
}

/**
 * Draws a sculpted Rank Reward Title Banner sprite with subtle ambient glow,
 * silhouette-clipped diagonal metallic sheen, and pinpoint wing glints.
 */
export function drawRankRewardTitleSprite(
  ctx: CanvasRenderingContext2D,
  tierId: RankTierId,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  options?: { time?: number; subtleEffect?: boolean }
): void {
  const img = ensureRankRewardsSpriteLoaded();
  if (!img) return;
  const def = RANK_REWARD_BY_TIER[tierId];
  if (!def) return;

  const { sx, sy, sw, sh } = def.titleRect;
  const aspect = sw / sh;
  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }

  const left = cx - drawW / 2;
  const top = cy - drawH / 2;
  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const prestige = def.tierIndex / 9; // 0..1
  const phaseSeed = (def.tierIndex * 1.37) % 6.28;

  ctx.save();

  // 1. Subtle breathing glow behind the banner
  if (enableEffect && drawH >= 18) {
    const t = time ?? 0;
    const breath = 0.5 + 0.5 * Math.sin(t * 2.1 + phaseSeed);
    const haloAlpha = (0.12 + prestige * 0.14) * (0.72 + breath * 0.28);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, (drawH * 0.72) / Math.max(1, drawW * 0.56));
    const rx = drawW * (0.56 + breath * 0.03);
    const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
    grad.addColorStop(0, `rgba(${def.glowRgb}, ${haloAlpha.toFixed(3)})`);
    grad.addColorStop(0.68, `rgba(${def.glowRgb}, ${(haloAlpha * 0.34).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${def.glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Crisp title sprite
  ctx.save();
  ctx.shadowColor = `rgba(${def.glowRgb}, ${(0.22 + prestige * 0.16).toFixed(2)})`;
  ctx.shadowBlur = Math.max(3, drawH * 0.18);
  ctx.shadowOffsetY = Math.max(0.8, drawH * 0.04);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, drawW, drawH);
  ctx.restore();

  // 3. Silhouette-clipped diagonal metallic sheen sweep
  if (enableEffect && time !== undefined && drawH >= 18) {
    const cycle = 4.4;
    const localT = ((time + phaseSeed * 0.45) % cycle) / cycle;
    if (localT < 0.3) {
      const p = localT / 0.3;
      const eased = p * p * (3 - 2 * p);
      const scale = Math.min(2, Math.max(1, Math.ceil(90 / Math.max(18, drawH))));
      const swPx = Math.max(24, Math.round(drawW * scale));
      const shPx = Math.max(12, Math.round(drawH * scale));
      const scratch = getScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.35 + eased * 1.7;
        const x0 = (sweepPos - 0.18) * swPx;
        const x1 = (sweepPos + 0.18) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.8);
        const peak = 0.22 + prestige * 0.16;
        sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sheenGrad.addColorStop(0.45, `rgba(${def.sheenRgb}, ${(peak * 0.65).toFixed(3)})`);
        sheenGrad.addColorStop(0.52, `rgba(255,255,255, ${peak.toFixed(3)})`);
        sheenGrad.addColorStop(0.62, `rgba(${def.sheenRgb}, ${(peak * 0.45).toFixed(3)})`);
        sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = sheenGrad;
        sctx.fillRect(0, 0, swPx, shPx);
        sctx.restore();

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(scratch.canvas, 0, 0, swPx, shPx, left, top, drawW, drawH);
        ctx.restore();
      }
    }

    // 4. Subtle star glints on high-prestige tiers (Diamante+)
    if (def.tierIndex >= 5 && drawH >= 22) {
      const tw = ((time * 0.9 + phaseSeed) % 3.2) / 3.2;
      if (tw < 0.25) {
        const pulse = Math.sin((tw / 0.25) * Math.PI);
        drawTinyStarGlint(
          ctx,
          cx + drawW * 0.42,
          cy - drawH * 0.22,
          drawH * 0.16 * (0.6 + pulse * 0.4),
          pulse * 0.8
        );
      }
      if (def.tierIndex >= 8) {
        const tw2 = ((time * 0.9 + phaseSeed + 1.6) % 3.2) / 3.2;
        if (tw2 < 0.25) {
          const pulse2 = Math.sin((tw2 / 0.25) * Math.PI);
          drawTinyStarGlint(
            ctx,
            cx - drawW * 0.42,
            cy - drawH * 0.18,
            drawH * 0.14 * (0.6 + pulse2 * 0.4),
            pulse2 * 0.72
          );
        }
      }
    }
  }

  ctx.restore();
}

/**
 * Draws a sculpted Rank Reward Avatar Frame sprite overlay centered at (cx, cy)
 * with subtle silhouette-clipped metallic sheen & corner star glints.
 */
export function drawRankRewardFrameSprite(
  ctx: CanvasRenderingContext2D,
  tierId: RankTierId,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number,
  options?: { time?: number; subtleEffect?: boolean }
): void {
  const img = ensureRankRewardsSpriteLoaded();
  if (!img) return;
  const def = RANK_REWARD_BY_TIER[tierId];
  if (!def) return;

  const { sx, sy, sw, sh } = def.frameRect;
  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const animatedNow = Boolean(enableEffect && time !== undefined);
  const prestige = def.tierIndex / 9;
  const phaseSeed = (def.tierIndex * 1.53) % 6.28;
  const t = time ?? 0;

  // Fluid lightweight outward breathing & subtle wing-flex (never shrinks past inner avatar edge)
  const isWingedTier = def.tierIndex >= 7;
  const breathWave = animatedNow ? Math.sin(t * (2.0 + prestige * 0.6) + phaseSeed) : 0;
  const breath01 = 0.5 + 0.5 * breathWave;
  const scaleX = animatedNow ? 1 + breath01 * (isWingedTier ? 0.036 : 0.022 + prestige * 0.01) : 1;
  const scaleY = animatedNow ? 1 + breath01 * (isWingedTier ? 0.018 : 0.022 + prestige * 0.01) : 1;
  const tiltRad = animatedNow ? Math.sin(t * 1.45 + phaseSeed) * (0.01 + prestige * 0.008) : 0;

  const finalW = drawW * scaleX;
  const finalH = drawH * scaleY;

  ctx.save();
  ctx.translate(cx, cy);
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  const left = -finalW / 2;
  const top = -finalH / 2;

  // 1. Crisp sculpted frame with breathing tier glow
  ctx.save();
  const glowA = animatedNow ? 0.32 + prestige * 0.24 + breath01 * 0.2 : 0.26 + prestige * 0.16;
  ctx.shadowColor = `rgba(${def.glowRgb}, ${Math.min(0.76, glowA).toFixed(2)})`;
  ctx.shadowBlur = Math.max(5, finalH * (animatedNow ? 0.12 + breath01 * 0.07 : 0.08));
  ctx.shadowOffsetY = Math.max(0.8, finalH * 0.02);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, finalW, finalH);
  ctx.restore();

  // 2. Silhouette-clipped diagonal metallic luster sweep
  if (animatedNow && drawH >= 28) {
    const cycle = 3.2 - prestige * 0.65;
    const activeWindow = 0.42;
    const localT = ((t + phaseSeed * 0.4) % cycle) / cycle;
    if (localT < activeWindow) {
      const p = localT / activeWindow;
      const eased = p * p * (3 - 2 * p);
      const scale = Math.min(2, Math.max(1, Math.ceil(120 / Math.max(32, finalH))));
      const swPx = Math.max(24, Math.round(finalW * scale));
      const shPx = Math.max(24, Math.round(finalH * scale));
      const scratch = getScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.5 + eased * 2.0;
        const x0 = (sweepPos - 0.32) * swPx;
        const x1 = (sweepPos + 0.32) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.85);
        const peak = 0.38 + prestige * 0.2;
        sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sheenGrad.addColorStop(0.4, `rgba(${def.sheenRgb}, ${(peak * 0.72).toFixed(3)})`);
        sheenGrad.addColorStop(0.5, `rgba(255,255,255, ${peak.toFixed(3)})`);
        sheenGrad.addColorStop(0.62, `rgba(${def.sheenRgb}, ${(peak * 0.5).toFixed(3)})`);
        sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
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
  ctx.restore();

  // 3. Characteristic tier-specific lightweight perimeter effects
  if (animatedNow && drawH >= 32) {
    const s = Math.min(finalW, finalH);
    const drawOrbGlow = (ox: number, oy: number, rad: number, core: string, alpha: number) => {
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad * 2.2);
      g.addColorStop(0, core);
      g.addColorStop(0.48, `rgba(${def.glowRgb}, ${(alpha * 0.55).toFixed(3)})`);
      g.addColorStop(1, `rgba(${def.glowRgb}, 0)`);
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, rad * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (tierId === 'rubi' || tierId === 'grande_mestre') {
      // Rising fiery embers with warm halos around Rubi / Grão-Mestre wings
      const count = tierId === 'grande_mestre' ? 6 : 5;
      for (let i = 0; i < count; i++) {
        const ep = (t * (0.48 + (i % 3) * 0.12) + phaseSeed + i * (1 / count)) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const ex = cx + side * finalW * (0.4 + (i > 2 ? 0.08 : 0)) + Math.sin(ep * 5 + i) * s * 0.04;
        const ey = cy + finalH * 0.32 - ep * finalH * 0.72;
        const alpha = Math.sin(ep * Math.PI) * 0.92;
        drawOrbGlow(
          ex,
          ey,
          Math.max(1.4, s * 0.028),
          tierId === 'grande_mestre' ? '#fef08a' : '#fecdd3',
          alpha
        );
      }
    } else if (tierId === 'mestre' || tierId === 'campeao') {
      // Orbiting royal/arcane stars with luminous comet trails
      const count = tierId === 'campeao' ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const ang = t * 1.35 + phaseSeed + (i * Math.PI * 2) / count;
        for (let k = 3; k >= 0; k--) {
          const a = ang - k * 0.14;
          const ox = cx + Math.cos(a) * finalW * 0.48;
          const oy = cy + Math.sin(a) * finalH * 0.44;
          const frac = 1 - k / 4;
          drawOrbGlow(ox, oy, Math.max(1.2, s * 0.025 * frac), '#ffffff', frac * 0.85);
          if (k === 0) {
            drawTinyStarGlint(ctx, ox, oy, Math.max(2.2, s * 0.082), 0.95);
          }
        }
      }
    } else if (tierId === 'esmeralda') {
      // Dancing emerald firefly motes + luminous jade corner glints
      for (let i = 0; i < 4; i++) {
        const ang = t * 1.05 + phaseSeed + (i * Math.PI) / 2;
        const ex = cx + Math.cos(ang) * finalW * 0.46;
        const ey = cy + Math.sin(ang * 1.3 + i) * finalH * 0.44;
        const pulse = 0.55 + 0.45 * Math.sin(t * 3.4 + i * 1.7);
        drawOrbGlow(ex, ey, Math.max(1.4, s * 0.026), '#d1fae5', 0.9 * pulse);
      }
    } else if (tierId === 'platina' || tierId === 'diamante') {
      // Orbiting crystalline prism glints & crisp ice-diamond corner stars
      const orbitAng = t * 1.15 + phaseSeed;
      for (let i = 0; i < 2; i++) {
        const a = orbitAng + i * Math.PI;
        const ox = cx + Math.cos(a) * finalW * 0.46;
        const oy = cy + Math.sin(a) * finalH * 0.44;
        drawOrbGlow(ox, oy, Math.max(1.3, s * 0.024), '#e0f2fe', 0.85);
        drawTinyStarGlint(ctx, ox, oy, Math.max(2.0, s * 0.072), 0.92);
      }
    } else {
      // Bronze / Prata / Ouro rising metallic dust motes + crest twinkle
      for (let i = 0; i < 4; i++) {
        const ep = (t * (0.34 + (i % 2) * 0.1) + phaseSeed + i * 0.25) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const mx = cx + side * finalW * 0.42 + Math.sin(ep * 4.2 + i) * s * 0.03;
        const my = cy + finalH * 0.3 - ep * finalH * 0.65;
        const alpha = Math.sin(ep * Math.PI) * 0.85;
        drawOrbGlow(mx, my, Math.max(1.3, s * 0.024), `rgb(${def.sheenRgb})`, alpha);
      }
      const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + phaseSeed);
      if (tw > 0.35) {
        const pulse = (tw - 0.35) / 0.65;
        drawTinyStarGlint(
          ctx,
          cx + finalW * 0.36,
          cy - finalH * 0.36,
          Math.max(2.0, s * 0.075 * (0.6 + pulse * 0.4)),
          pulse * 0.9
        );
      }
    }
  }
}
