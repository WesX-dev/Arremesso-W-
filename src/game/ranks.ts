export const RANK_SPRITE_URL = '/assets/aistudio/1797279771064_48916a13.webp';

export type RankTierId =
  | 'bronze'
  | 'prata'
  | 'ouro'
  | 'platina'
  | 'esmeralda'
  | 'diamante'
  | 'rubi'
  | 'mestre'
  | 'grande_mestre'
  | 'campeao';

export type RankDivision = 'V' | 'IV' | 'III' | 'II' | 'I';

export const RANK_DIVISIONS: readonly RankDivision[] = ['V', 'IV', 'III', 'II', 'I'] as const;
export const POINTS_PER_DIVISION = 100;
export const TOTAL_DIVISIONS = 50; // 10 tiers x 5 divisions
export const CHAMPION_MIN_POINTS = 4500; // Campeão V starts at 4500 PDL
export const GLOBAL_TOP100_MIN_POINTS = 5000; // Top 100 Global requires Rank Campeão + 5.000 PDL

export function isChampionRank(points: number): boolean {
  return Number.isFinite(points) && Math.floor(points) >= CHAMPION_MIN_POINTS;
}

export function isGlobalTop100Eligible(points: number): boolean {
  return Number.isFinite(points) && Math.floor(points) >= GLOBAL_TOP100_MIN_POINTS;
}

export const SEASON_DURATION_DAYS = 20;
export const SEASON_DURATION_MS = SEASON_DURATION_DAYS * 24 * 60 * 60 * 1000;
const SEASON_EPOCH_MS = Date.UTC(2025, 0, 1, 0, 0, 0);

export const RANK_SEASON_W_REWARDS: Record<RankTierId, number> = {
  bronze: 5,
  prata: 10,
  ouro: 18,
  platina: 28,
  esmeralda: 42,
  diamante: 60,
  rubi: 85,
  mestre: 120,
  grande_mestre: 165,
  campeao: 220,
};

export interface RankedSeasonInfo {
  seasonNumber: number;
  startMs: number;
  endMs: number;
  remainingMs: number;
  progressPct: number;
}

export function getCurrentRankedSeason(nowMs: number = Date.now()): RankedSeasonInfo {
  const safeNow = Math.max(SEASON_EPOCH_MS, nowMs);
  const elapsed = safeNow - SEASON_EPOCH_MS;
  const zeroIdx = Math.floor(elapsed / SEASON_DURATION_MS);
  const seasonNumber = zeroIdx + 1;
  const startMs = SEASON_EPOCH_MS + zeroIdx * SEASON_DURATION_MS;
  const endMs = startMs + SEASON_DURATION_MS;
  const remainingMs = Math.max(0, endMs - safeNow);
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((safeNow - startMs) / SEASON_DURATION_MS) * 100))
  );
  return { seasonNumber, startMs, endMs, remainingMs, progressPct };
}

export function formatSeasonCountdown(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  const totalMinutes = Math.floor(clamped / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)}m`;
}

export function getSeasonWRewardForPoints(rankPoints: number): number {
  const info = getRankFromPoints(rankPoints);
  return RANK_SEASON_W_REWARDS[info.tier.id] ?? 5;
}

export interface SpriteRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface RankTierDef {
  id: RankTierId;
  name: string;
  accentColor: string;
  glowRgb: string;
  badgeBg: string;
  badgeBorder: string;
  textColor: string;
  rects: [SpriteRect, SpriteRect, SpriteRect, SpriteRect, SpriteRect];
}

function r(sx: number, sy: number, sw: number, sh: number): SpriteRect {
  return { sx, sy, sw, sh };
}

export const RANK_TIERS: RankTierDef[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    accentColor: '#d97706',
    glowRgb: '217, 119, 6',
    badgeBg: 'bg-amber-950/45',
    badgeBorder: 'border-amber-500/40',
    textColor: 'text-amber-300',
    rects: [
      r(21, 121, 192, 171),
      r(219, 122, 185, 170),
      r(412, 120, 180, 172),
      r(599, 118, 181, 174),
      r(787, 84, 196, 214),
    ],
  },
  {
    id: 'prata',
    name: 'Prata',
    accentColor: '#64748b',
    glowRgb: '148, 163, 184',
    badgeBg: 'bg-slate-800/70',
    badgeBorder: 'border-slate-500/40',
    textColor: 'text-slate-200',
    rects: [
      r(17, 389, 200, 172),
      r(219, 397, 187, 164),
      r(411, 394, 183, 167),
      r(600, 393, 181, 168),
      r(788, 346, 195, 221),
    ],
  },
  {
    id: 'ouro',
    name: 'Ouro',
    accentColor: '#eab308',
    glowRgb: '250, 204, 21',
    badgeBg: 'bg-yellow-950/45',
    badgeBorder: 'border-yellow-500/40',
    textColor: 'text-yellow-300',
    rects: [
      r(17, 649, 200, 174),
      r(218, 657, 188, 166),
      r(410, 656, 185, 168),
      r(598, 656, 184, 167),
      r(787, 605, 197, 223),
    ],
  },
  {
    id: 'platina',
    name: 'Platina',
    accentColor: '#0ea5e9',
    glowRgb: '56, 189, 248',
    badgeBg: 'bg-sky-950/50',
    badgeBorder: 'border-sky-400/40',
    textColor: 'text-sky-300',
    rects: [
      r(17, 897, 200, 178),
      r(219, 908, 187, 166),
      r(411, 908, 184, 166),
      r(599, 910, 184, 164),
      r(787, 858, 197, 223),
    ],
  },
  {
    id: 'esmeralda',
    name: 'Esmeralda',
    accentColor: '#10b981',
    glowRgb: '52, 211, 153',
    badgeBg: 'bg-emerald-950/50',
    badgeBorder: 'border-emerald-400/40',
    textColor: 'text-emerald-300',
    rects: [
      r(17, 1145, 200, 179),
      r(219, 1157, 187, 167),
      r(411, 1157, 184, 167),
      r(599, 1158, 184, 166),
      r(788, 1104, 195, 222),
    ],
  },
  {
    id: 'diamante',
    name: 'Diamante',
    accentColor: '#2563eb',
    glowRgb: '96, 165, 250',
    badgeBg: 'bg-blue-950/55',
    badgeBorder: 'border-blue-400/40',
    textColor: 'text-blue-300',
    rects: [
      r(1033, 108, 204, 181),
      r(1238, 112, 189, 176),
      r(1428, 111, 187, 178),
      r(1615, 111, 185, 177),
      r(1800, 54, 201, 237),
    ],
  },
  {
    id: 'rubi',
    name: 'Rubi',
    accentColor: '#dc2626',
    glowRgb: '248, 113, 113',
    badgeBg: 'bg-rose-950/50',
    badgeBorder: 'border-rose-400/40',
    textColor: 'text-rose-300',
    rects: [
      r(1030, 376, 207, 183),
      r(1238, 385, 189, 174),
      r(1428, 385, 187, 174),
      r(1616, 385, 184, 174),
      r(1800, 325, 204, 237),
    ],
  },
  {
    id: 'mestre',
    name: 'Mestre',
    accentColor: '#9333ea',
    glowRgb: '192, 132, 252',
    badgeBg: 'bg-purple-950/50',
    badgeBorder: 'border-purple-400/40',
    textColor: 'text-purple-300',
    rects: [
      r(1031, 638, 206, 182),
      r(1238, 652, 189, 168),
      r(1428, 651, 187, 169),
      r(1616, 651, 184, 169),
      r(1800, 594, 204, 230),
    ],
  },
  {
    id: 'grande_mestre',
    name: 'Grande Mestre',
    accentColor: '#ea580c',
    glowRgb: '251, 146, 60',
    badgeBg: 'bg-orange-950/50',
    badgeBorder: 'border-orange-400/40',
    textColor: 'text-orange-300',
    rects: [
      r(1028, 897, 209, 180),
      r(1238, 914, 189, 162),
      r(1428, 915, 187, 161),
      r(1615, 915, 184, 161),
      r(1799, 852, 206, 226),
    ],
  },
  {
    id: 'campeao',
    name: 'Campeão',
    accentColor: '#f59e0b',
    glowRgb: '253, 224, 71',
    badgeBg: 'bg-amber-950/55',
    badgeBorder: 'border-amber-400/50',
    textColor: 'text-amber-200',
    rects: [
      r(1028, 1117, 208, 207),
      r(1238, 1155, 189, 169),
      r(1427, 1155, 188, 169),
      r(1615, 1154, 184, 170),
      r(1799, 1089, 208, 237),
    ],
  },
];

export interface RankInfo {
  points: number;
  tier: RankTierDef;
  tierIndex: number;
  division: RankDivision;
  divisionIndex: number;
  rankIndex: number; // 0 (Bronze V) to 49 (Campeão I)
  fullName: string;
  divisionPoints: number;
  nextDivisionPoints: number;
  progressPct: number;
  isMaxDivision: boolean;
  rect: SpriteRect;
}

export function getRankFromPoints(rawPoints: number): RankInfo {
  const points = Math.max(0, Math.floor(Number.isFinite(rawPoints) ? rawPoints : 0));
  const rawIndex = Math.floor(points / POINTS_PER_DIVISION);
  const rankIndex = Math.min(TOTAL_DIVISIONS - 1, rawIndex);
  const tierIndex = Math.floor(rankIndex / 5);
  const divisionIndex = rankIndex % 5;
  const tier = RANK_TIERS[tierIndex] ?? RANK_TIERS[0];
  const division = RANK_DIVISIONS[divisionIndex] ?? 'V';
  const isMaxDivision = rankIndex === TOTAL_DIVISIONS - 1;
  const divisionPoints = isMaxDivision
    ? points - (TOTAL_DIVISIONS - 1) * POINTS_PER_DIVISION
    : points % POINTS_PER_DIVISION;
  const progressPct = isMaxDivision
    ? 100
    : Math.round((divisionPoints / POINTS_PER_DIVISION) * 100);

  return {
    points,
    tier,
    tierIndex,
    division,
    divisionIndex,
    rankIndex,
    fullName: `${tier.name} ${division}`,
    divisionPoints,
    nextDivisionPoints: POINTS_PER_DIVISION,
    progressPct,
    isMaxDivision,
    rect: tier.rects[divisionIndex] ?? tier.rects[0],
  };
}

export function getPointsForRank(tierIndex: number, divisionIndex: number): number {
  const safeTier = Math.max(0, Math.min(RANK_TIERS.length - 1, tierIndex));
  const safeDiv = Math.max(0, Math.min(4, divisionIndex));
  return (safeTier * 5 + safeDiv) * POINTS_PER_DIVISION;
}

export function calculateRankedResult(
  playerPoints: number,
  opponentPoints: number,
  didWin: boolean,
  headshots: number
): {
  delta: number;
  prevRank: RankInfo;
  nextRank: RankInfo;
  nextPoints: number;
  promoted: boolean;
  demoted: boolean;
} {
  const safePlayer = Math.max(0, Math.floor(playerPoints));
  const safeOpp = Math.max(0, Math.floor(opponentPoints));
  const eloDiff = safeOpp - safePlayer; // positive if opponent is higher Elo
  const diffMod = Math.max(-6, Math.min(10, Math.round(eloDiff / 80)));

  let rawDelta: number;
  if (didWin) {
    const hsBonus = Math.min(9, Math.max(0, headshots) * 3);
    rawDelta = Math.max(18, 28 + hsBonus + diffMod);
  } else {
    rawDelta = -Math.max(12, Math.min(26, 18 - Math.round(diffMod * 0.5)));
  }

  const nextPoints = Math.max(0, safePlayer + rawDelta);
  const actualDelta = nextPoints - safePlayer;
  const prevRank = getRankFromPoints(safePlayer);
  const nextRank = getRankFromPoints(nextPoints);

  return {
    delta: actualDelta,
    prevRank,
    nextRank,
    nextPoints,
    promoted: nextRank.rankIndex > prevRank.rankIndex,
    demoted: nextRank.rankIndex < prevRank.rankIndex,
  };
}

// --- Shared Sprite Sheet Loader & Crisp Canvas Renderer ---
let spriteImg: HTMLImageElement | null = null;
let spriteLoaded = false;
const spriteListeners = new Set<() => void>();

// Shared offscreen scratch canvas for silhouette-clipped metallic sheen (zero per-frame GC)
let sheenScratchCanvas: HTMLCanvasElement | null = null;
let sheenScratchCtx: CanvasRenderingContext2D | null = null;

function getSheenScratch(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!sheenScratchCanvas) {
    sheenScratchCanvas = document.createElement('canvas');
    sheenScratchCtx = sheenScratchCanvas.getContext('2d');
  }
  if (!sheenScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(w));
  const ch = Math.max(8, Math.ceil(h));
  if (sheenScratchCanvas.width !== cw || sheenScratchCanvas.height !== ch) {
    sheenScratchCanvas.width = cw;
    sheenScratchCanvas.height = ch;
  } else {
    sheenScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: sheenScratchCanvas, ctx: sheenScratchCtx };
}

function drawMicroGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number
): void {
  if (alpha <= 0.02 || radius < 1.2) return;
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

export function ensureRankSpriteLoaded(): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!spriteImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      spriteLoaded = true;
      for (const cb of spriteListeners) cb();
    };
    img.src = RANK_SPRITE_URL;
    spriteImg = img;
  }
  return spriteLoaded ? spriteImg : null;
}

export function onRankSpriteReady(cb: () => void): () => void {
  if (spriteLoaded) {
    cb();
    return () => {};
  }
  ensureRankSpriteLoaded();
  spriteListeners.add(cb);
  return () => {
    spriteListeners.delete(cb);
  };
}

/**
 * Draws the exact rank badge from the 50-badge sprite sheet centered at (cx, cy),
 * with an optional subtle ambient tier aura, silhouette-clipped metallic sheen sweep,
 * and delicate crest twinkle.
 */
export function drawRankBadge(
  ctx: CanvasRenderingContext2D,
  rankPoints: number,
  cx: number,
  cy: number,
  size: number,
  options?: {
    shadow?: boolean;
    alpha?: number;
    time?: number;
    subtleEffect?: boolean;
  }
): void {
  const img = ensureRankSpriteLoaded();
  if (!img) return;

  const info = getRankFromPoints(rankPoints);
  const { sx, sy, sw, sh } = info.rect;
  const aspect = sw / sh;

  let drawW = size;
  let drawH = size;
  if (aspect > 1) {
    drawH = size / aspect;
  } else {
    drawW = size * aspect;
  }

  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const animatedNow = Boolean(enableEffect && time !== undefined);
  const prestige = info.tierIndex / 9; // 0 (Bronze) .. 1 (Campeão)
  const isCrownDiv = info.divisionIndex === 4 || info.tierIndex === 9;
  const phaseSeed = (info.rankIndex * 1.37) % 6.28;
  const t = time ?? 0;

  // Fluid silky hover, gentle breathing scale & royal sway — visible even at compact Menu/Profile sizes
  const breathWave = animatedNow ? Math.sin(t * 2.6 + phaseSeed) : 0;
  const breath01 = 0.5 + 0.5 * breathWave;
  const floatAmp = Math.max(1.35, Math.min(2.6, size * 0.072));
  const floatY = animatedNow ? Math.sin(t * 2.3 + phaseSeed) * floatAmp : 0;
  const scalePulse = animatedNow
    ? 1 + breathWave * (0.032 + prestige * 0.02)
    : 1;
  const tiltRad = animatedNow
    ? Math.sin(t * 1.55 + phaseSeed) * (0.03 + prestige * 0.018)
    : 0;

  const renderCx = cx;
  const renderCy = cy + floatY;
  const finalW = drawW * scalePulse;
  const finalH = drawH * scalePulse;

  ctx.save();
  if (options?.alpha !== undefined) {
    ctx.globalAlpha *= options.alpha;
  }

  // 1. Multi-layered soft breathing ambient tier glow (zero circular ring strokes)
  if (enableEffect && size >= 14) {
    const haloAlpha = Math.min(
      0.64,
      (0.24 + prestige * 0.18 + (isCrownDiv ? 0.07 : 0)) * (0.72 + breath01 * 0.28)
    );
    const haloR = size * (0.74 + breath01 * 0.09);
    const grad = ctx.createRadialGradient(renderCx, renderCy, size * 0.05, renderCx, renderCy, haloR);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(haloAlpha * 0.52).toFixed(3)})`);
    grad.addColorStop(0.36, `rgba(${info.tier.glowRgb}, ${(haloAlpha * 0.88).toFixed(3)})`);
    grad.addColorStop(0.72, `rgba(${info.tier.glowRgb}, ${(haloAlpha * 0.28).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${info.tier.glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(renderCx, renderCy, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Crisp rank crest sprite with luminous shadow & gentle fluid tilt
  ctx.save();
  ctx.translate(renderCx, renderCy);
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  const left = -finalW / 2;
  const top = -finalH / 2;

  ctx.save();
  if (options?.shadow !== false) {
    ctx.shadowColor = enableEffect
      ? `rgba(${info.tier.glowRgb}, ${(0.38 + prestige * 0.24).toFixed(2)})`
      : 'rgba(15, 23, 42, 0.32)';
    ctx.shadowBlur = Math.max(4, size * 0.26);
    ctx.shadowOffsetY = Math.max(0.8, size * 0.045);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, finalW, finalH);
  ctx.restore();

  // 3. Silhouette-clipped liquid metallic sheen sweep
  if (animatedNow && size >= 14) {
    const cycle = 2.65;
    const activeWindow = 0.44;
    const localT = ((t + phaseSeed * 0.45) % cycle) / cycle;
    if (localT < activeWindow) {
      const p = localT / activeWindow;
      const eased = p * p * (3 - 2 * p);
      const scratchScale = Math.min(2, Math.max(1, Math.ceil(64 / Math.max(16, size))));
      const swPx = Math.max(16, Math.round(finalW * scratchScale));
      const shPx = Math.max(16, Math.round(finalH * scratchScale));
      const scratch = getSheenScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        // Mask specular light band strictly onto badge opaque pixels
        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.6 + eased * 2.2;
        const x0 = (sweepPos - 0.36) * swPx;
        const x1 = (sweepPos + 0.36) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.72);
        const peakAlpha = Math.min(0.66, 0.38 + prestige * 0.18 + (isCrownDiv ? 0.06 : 0));
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.38, `rgba(${info.tier.glowRgb}, ${(peakAlpha * 0.6).toFixed(3)})`);
        sheenGrad.addColorStop(0.5, `rgba(255, 255, 255, ${peakAlpha.toFixed(3)})`);
        sheenGrad.addColorStop(0.62, `rgba(255, 252, 235, ${(peakAlpha * 0.52).toFixed(3)})`);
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

  // 4. Tier-characteristic fluid orbiting starlights, rising embers & crest glints
  if (animatedNow && size >= 16) {
    const isFieryTier = info.tier.id === 'rubi' || info.tier.id === 'grande_mestre';
    const isEmeraldTier = info.tier.id === 'esmeralda';
    const orbitCount = info.tierIndex >= 7 ? 3 : info.tierIndex >= 2 ? 2 : 1;
    const orbitRx = finalW * 0.56;
    const orbitRy = finalH * 0.48;

    for (let i = 0; i < orbitCount; i++) {
      const ang = t * (1.85 + prestige * 0.45) + phaseSeed + (i * Math.PI * 2) / orbitCount;
      const ox = renderCx + Math.cos(ang) * orbitRx;
      const oy = renderCy + Math.sin(ang) * orbitRy;
      const depthPulse = 0.58 + 0.42 * Math.sin(ang + 0.7);
      const sparkleR = Math.max(1.9, size * (0.115 + prestige * 0.03) * depthPulse);

      // Subtle trailing dot for fluid motion feel
      const tailX = renderCx + Math.cos(ang - 0.22) * orbitRx;
      const tailY = renderCy + Math.sin(ang - 0.22) * orbitRy;
      const tailGrad = ctx.createRadialGradient(tailX, tailY, 0, tailX, tailY, sparkleR * 1.15);
      tailGrad.addColorStop(0, `rgba(${info.tier.glowRgb}, ${(0.45 * depthPulse).toFixed(3)})`);
      tailGrad.addColorStop(1, `rgba(${info.tier.glowRgb}, 0)`);
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.arc(tailX, tailY, sparkleR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      const dotGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, sparkleR * 1.6);
      dotGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.82 * depthPulse).toFixed(3)})`);
      dotGrad.addColorStop(0.5, `rgba(${info.tier.glowRgb}, ${(0.5 * depthPulse).toFixed(3)})`);
      dotGrad.addColorStop(1, `rgba(${info.tier.glowRgb}, 0)`);
      ctx.fillStyle = dotGrad;
      ctx.beginPath();
      ctx.arc(ox, oy, sparkleR * 1.6, 0, Math.PI * 2);
      ctx.fill();

      drawMicroGlint(ctx, ox, oy, sparkleR, 0.92 * depthPulse);
    }

    // Extra rising embers / emerald motes for Rubi, Grande Mestre & Esmeralda tiers
    if ((isFieryTier || isEmeraldTier) && size >= 20) {
      for (let i = 0; i < 2; i++) {
        const ep = (t * 0.58 + phaseSeed + i * 0.5) % 1;
        const side = i === 0 ? -1 : 1;
        const ex = renderCx + side * finalW * 0.36 + Math.sin(ep * 5 + i) * size * 0.05;
        const ey = renderCy + finalH * 0.28 - ep * finalH * 0.72;
        const ea = Math.sin(ep * Math.PI) * 0.85;
        const er = Math.max(1.3, size * 0.048);
        const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, er * 2);
        eg.addColorStop(0, isEmeraldTier ? `rgba(209, 250, 229, ${ea.toFixed(3)})` : `rgba(254, 240, 138, ${ea.toFixed(3)})`);
        eg.addColorStop(0.5, `rgba(${info.tier.glowRgb}, ${(ea * 0.5).toFixed(3)})`);
        eg.addColorStop(1, `rgba(${info.tier.glowRgb}, 0)`);
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, er * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crest pinpoint twinkle
    const tw = 0.5 + 0.5 * Math.sin(t * 3.1 + phaseSeed);
    if (tw > 0.35) {
      const pulse = (tw - 0.35) / 0.65;
      const gx = renderCx + finalW * (isCrownDiv ? 0.06 : 0.25);
      const gy = renderCy - finalH * (isCrownDiv ? 0.36 : 0.24);
      drawMicroGlint(ctx, gx, gy, Math.max(2.0, size * 0.15 * (0.6 + pulse * 0.4)), pulse * 0.92);
    }
  }

  ctx.restore();
}
