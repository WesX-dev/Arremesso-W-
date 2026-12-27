import { SpriteRect } from './ranks';

export const LEVEL_SHEET_0_50_URL = '/assets/sprites/level_badges_1_50.webp';
export const LEVEL_SHEET_51_100_URL = '/assets/sprites/level_badges_51_100.webp';
export const MIN_BADGE_LEVEL = 1;
export const MAX_BADGE_LEVEL = 100;

type RawRect = readonly [number, number, number, number];

// Exact measured bounding boxes from transparent 2080x935 Level 1 - 50 WebP sheet (indices 0..49 => levels 1..50)
const RAW_LEVEL_RECTS_0_50: readonly RawRect[] = [
  [30, 13, 147, 161], [238, 13, 147, 161], [446, 13, 147, 161], [654, 13, 147, 161], [862, 13, 147, 161],
  [1070, 13, 147, 161], [1276, 12, 151, 163], [1484, 12, 151, 162], [1692, 12, 151, 162], [1900, 12, 152, 162],
  [32, 199, 143, 162], [240, 200, 143, 161], [448, 200, 143, 161], [656, 200, 143, 161], [836, 200, 199, 161],
  [1044, 200, 199, 161], [1252, 200, 199, 160], [1460, 200, 199, 160], [1668, 200, 199, 161], [1876, 199, 199, 162],
  [4, 386, 199, 162], [212, 386, 199, 162], [420, 386, 199, 162], [628, 386, 199, 162], [836, 386, 200, 162],
  [1044, 386, 199, 163], [1252, 386, 199, 163], [1460, 387, 199, 160], [1668, 386, 199, 162], [1876, 387, 199, 161],
  [4, 573, 199, 163], [212, 574, 199, 161], [420, 574, 199, 160], [628, 574, 199, 161], [836, 574, 199, 161],
  [1044, 574, 199, 161], [1252, 573, 199, 163], [1460, 573, 199, 163], [1668, 573, 199, 163], [1876, 573, 199, 163],
  [4, 760, 199, 163], [212, 756, 199, 170], [420, 756, 199, 170], [628, 756, 199, 170], [836, 756, 199, 170],
  [1044, 756, 199, 170], [1252, 753, 199, 177], [1460, 756, 199, 170], [1668, 752, 199, 179], [1877, 752, 198, 179],
] as const;

// Exact measured bounding boxes from transparent 2230x1035 Level 51 - 100 WebP sheet (indices 0..49 => levels 51..100)
const RAW_LEVEL_RECTS_51_100: readonly RawRect[] = [
  [12, 22, 199, 162], [235, 22, 199, 162], [458, 22, 199, 163], [681, 18, 199, 170], [904, 15, 199, 177],
  [1127, 21, 199, 165], [1350, 21, 199, 165], [1573, 21, 199, 165], [1796, 18, 199, 170], [2019, 19, 199, 169],
  [12, 229, 199, 163], [235, 229, 198, 163], [458, 228, 198, 165], [681, 228, 199, 164], [904, 228, 199, 164],
  [1127, 228, 199, 165], [1350, 228, 199, 164], [1573, 228, 199, 164], [1796, 228, 199, 164], [2019, 228, 199, 164],
  [21, 434, 181, 166], [243, 434, 182, 166], [467, 434, 181, 166], [690, 434, 181, 166], [904, 434, 199, 166],
  [1127, 433, 199, 169], [1350, 433, 199, 169], [1573, 433, 199, 169], [1796, 433, 199, 169], [2019, 433, 199, 169],
  [12, 636, 199, 176], [235, 636, 199, 176], [458, 636, 199, 176], [681, 636, 199, 176], [904, 636, 199, 176],
  [1127, 636, 199, 177], [1350, 636, 199, 176], [1573, 636, 199, 176], [1796, 636, 199, 176], [2019, 636, 199, 176],
  [12, 842, 199, 178], [235, 843, 199, 177], [458, 842, 199, 179], [681, 842, 199, 179], [904, 842, 199, 179],
  [1127, 842, 198, 179], [1350, 841, 199, 180], [1573, 841, 198, 180], [1796, 842, 198, 179], [2011, 832, 215, 199],
] as const;

export type LevelEffectKind =
  | 'wood'
  | 'stone'
  | 'bronze'
  | 'silver'
  | 'emerald'
  | 'gold'
  | 'ruby'
  | 'crystal'
  | 'imperial_gold'
  | 'jade'
  | 'amethyst'
  | 'sapphire'
  | 'flame'
  | 'astral'
  | 'celestial';

export interface LevelEffectStyle {
  kind: LevelEffectKind;
  glowRgb: string;
  secondaryRgb: string;
  sheenRgb: string;
  glintColor: string;
  auraStrength: number;
  sheenPeriod: number;
  sheenPeak: number;
  hasParticles: boolean;
  hasOrbit: boolean;
  hasCrownGlint: boolean;
  breathAmp: number;
}

export function clampBadgeLevel(level: number): number {
  if (!Number.isFinite(level)) return 1;
  return Math.max(MIN_BADGE_LEVEL, Math.min(MAX_BADGE_LEVEL, Math.floor(level)));
}

export function getLevelSpriteRect(level: number): SpriteRect & { sheet: 0 | 1 } {
  const clamped = clampBadgeLevel(level);
  if (clamped <= 50) {
    const [sx, sy, sw, sh] = RAW_LEVEL_RECTS_0_50[clamped - 1] ?? RAW_LEVEL_RECTS_0_50[0];
    return { sx, sy, sw, sh, sheet: 0 };
  }
  const [sx, sy, sw, sh] = RAW_LEVEL_RECTS_51_100[clamped - 51] ?? RAW_LEVEL_RECTS_51_100[0];
  return { sx, sy, sw, sh, sheet: 1 };
}

export function getLevelEffectStyle(level: number): LevelEffectStyle {
  const lv = clampBadgeLevel(level);

  if (lv <= 5) {
    return {
      kind: 'wood',
      glowRgb: '180, 118, 66',
      secondaryRgb: '217, 155, 96',
      sheenRgb: '254, 243, 199',
      glintColor: '#fef3c7',
      auraStrength: 0.16,
      sheenPeriod: 6.2,
      sheenPeak: 0.16,
      hasParticles: false,
      hasOrbit: false,
      hasCrownGlint: false,
      breathAmp: 0.008,
    };
  }
  if (lv <= 11) {
    return {
      kind: 'stone',
      glowRgb: '217, 119, 6',
      secondaryRgb: '148, 163, 184',
      sheenRgb: '255, 237, 213',
      glintColor: '#fed7aa',
      auraStrength: 0.2,
      sheenPeriod: 5.8,
      sheenPeak: 0.2,
      hasParticles: false,
      hasOrbit: false,
      hasCrownGlint: false,
      breathAmp: 0.012,
    };
  }
  if (lv <= 17) {
    return {
      kind: 'bronze',
      glowRgb: '234, 138, 62',
      secondaryRgb: '245, 158, 11',
      sheenRgb: '255, 247, 237',
      glintColor: '#ffedd5',
      auraStrength: 0.24,
      sheenPeriod: 5.2,
      sheenPeak: 0.24,
      hasParticles: false,
      hasOrbit: false,
      hasCrownGlint: false,
      breathAmp: 0.015,
    };
  }
  if (lv <= 24) {
    return {
      kind: 'silver',
      glowRgb: '186, 212, 238',
      secondaryRgb: '226, 232, 240',
      sheenRgb: '248, 250, 252',
      glintColor: '#f0f9ff',
      auraStrength: 0.26,
      sheenPeriod: 4.8,
      sheenPeak: 0.28,
      hasParticles: false,
      hasOrbit: false,
      hasCrownGlint: lv >= 21,
      breathAmp: 0.017,
    };
  }
  if (lv <= 29) {
    return {
      kind: 'emerald',
      glowRgb: '52, 211, 153',
      secondaryRgb: '250, 204, 21',
      sheenRgb: '209, 250, 229',
      glintColor: '#a7f3d0',
      auraStrength: 0.29,
      sheenPeriod: 4.6,
      sheenPeak: 0.3,
      hasParticles: true,
      hasOrbit: false,
      hasCrownGlint: true,
      breathAmp: 0.019,
    };
  }
  if (lv <= 35) {
    return {
      kind: 'gold',
      glowRgb: '250, 204, 21',
      secondaryRgb: '245, 158, 11',
      sheenRgb: '254, 249, 195',
      glintColor: '#fef08a',
      auraStrength: 0.32,
      sheenPeriod: 4.3,
      sheenPeak: 0.34,
      hasParticles: true,
      hasOrbit: false,
      hasCrownGlint: true,
      breathAmp: 0.02,
    };
  }
  if (lv <= 41) {
    return {
      kind: 'ruby',
      glowRgb: '244, 63, 94',
      secondaryRgb: '250, 204, 21',
      sheenRgb: '255, 228, 230',
      glintColor: '#fda4af',
      auraStrength: 0.34,
      sheenPeriod: 4.1,
      sheenPeak: 0.35,
      hasParticles: true,
      hasOrbit: false,
      hasCrownGlint: true,
      breathAmp: 0.022,
    };
  }
  if (lv <= 43) {
    return {
      kind: 'gold',
      glowRgb: '251, 191, 36',
      secondaryRgb: '254, 240, 138',
      sheenRgb: '255, 251, 235',
      glintColor: '#fef08a',
      auraStrength: 0.35,
      sheenPeriod: 4.0,
      sheenPeak: 0.36,
      hasParticles: true,
      hasOrbit: false,
      hasCrownGlint: true,
      breathAmp: 0.022,
    };
  }
  if (lv <= 47) {
    return {
      kind: 'crystal',
      glowRgb: '56, 189, 248',
      secondaryRgb: '250, 204, 21',
      sheenRgb: '224, 242, 254',
      glintColor: '#bae6fd',
      auraStrength: 0.38,
      sheenPeriod: 3.8,
      sheenPeak: 0.4,
      hasParticles: true,
      hasOrbit: true,
      hasCrownGlint: true,
      breathAmp: 0.024,
    };
  }
  if (lv <= 50) {
    return {
      kind: 'imperial_gold',
      glowRgb: '250, 204, 21',
      secondaryRgb: '254, 240, 138',
      sheenRgb: '255, 251, 235',
      glintColor: '#fef9c3',
      auraStrength: 0.4,
      sheenPeriod: 3.6,
      sheenPeak: 0.42,
      hasParticles: true,
      hasOrbit: true,
      hasCrownGlint: true,
      breathAmp: 0.025,
    };
  }
  if (lv <= 60) {
    return {
      kind: 'jade',
      glowRgb: '16, 185, 129',
      secondaryRgb: '110, 231, 183',
      sheenRgb: '209, 250, 229',
      glintColor: '#6ee7b7',
      auraStrength: 0.36,
      sheenPeriod: 4.0,
      sheenPeak: 0.36,
      hasParticles: true,
      hasOrbit: lv >= 57,
      hasCrownGlint: lv >= 57,
      breathAmp: 0.023,
    };
  }
  if (lv <= 70) {
    return {
      kind: 'amethyst',
      glowRgb: '168, 85, 247',
      secondaryRgb: '216, 180, 254',
      sheenRgb: '243, 232, 255',
      glintColor: '#e9d5ff',
      auraStrength: 0.38,
      sheenPeriod: 3.8,
      sheenPeak: 0.38,
      hasParticles: true,
      hasOrbit: lv >= 66,
      hasCrownGlint: lv >= 66,
      breathAmp: 0.024,
    };
  }
  if (lv <= 80) {
    return {
      kind: 'sapphire',
      glowRgb: '59, 130, 246',
      secondaryRgb: '125, 211, 252',
      sheenRgb: '219, 234, 254',
      glintColor: '#93c5fd',
      auraStrength: 0.4,
      sheenPeriod: 3.7,
      sheenPeak: 0.4,
      hasParticles: true,
      hasOrbit: lv >= 76,
      hasCrownGlint: lv >= 76,
      breathAmp: 0.025,
    };
  }
  if (lv <= 90) {
    return {
      kind: 'flame',
      glowRgb: '239, 68, 68',
      secondaryRgb: '251, 146, 60',
      sheenRgb: '254, 215, 170',
      glintColor: '#fde68a',
      auraStrength: 0.44,
      sheenPeriod: 3.5,
      sheenPeak: 0.42,
      hasParticles: true,
      hasOrbit: lv >= 86,
      hasCrownGlint: lv >= 86,
      breathAmp: 0.027,
    };
  }
  if (lv <= 96) {
    return {
      kind: 'astral',
      glowRgb: '192, 132, 252',
      secondaryRgb: '253, 224, 71',
      sheenRgb: '250, 245, 255',
      glintColor: '#f5d0fe',
      auraStrength: 0.46,
      sheenPeriod: 3.3,
      sheenPeak: 0.44,
      hasParticles: true,
      hasOrbit: true,
      hasCrownGlint: true,
      breathAmp: 0.028,
    };
  }
  // 97..100: Celestial Imperial
  return {
    kind: 'celestial',
    glowRgb: '250, 204, 21',
    secondaryRgb: '255, 251, 235',
    sheenRgb: '255, 251, 235',
    glintColor: '#fffbeb',
    auraStrength: 0.5,
    sheenPeriod: 3.0,
    sheenPeak: 0.48,
    hasParticles: true,
    hasOrbit: true,
    hasCrownGlint: true,
    breathAmp: 0.03,
  };
}

// --- Sheet Loaders & Transparent Cutout Cache ---
const sheetImgs: [HTMLImageElement | null, HTMLImageElement | null] = [null, null];
const sheetLoaded: [boolean, boolean] = [false, false];
const levelSpriteListeners = new Set<() => void>();
const transparentSpriteCache = new Map<number, HTMLCanvasElement>();

let levelScratchCanvas: HTMLCanvasElement | null = null;
let levelScratchCtx: CanvasRenderingContext2D | null = null;

function getLevelSheenScratch(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!levelScratchCanvas) {
    levelScratchCanvas = document.createElement('canvas');
    levelScratchCtx = levelScratchCanvas.getContext('2d');
  }
  if (!levelScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(w));
  const ch = Math.max(8, Math.ceil(h));
  if (levelScratchCanvas.width !== cw || levelScratchCanvas.height !== ch) {
    levelScratchCanvas.width = cw;
    levelScratchCanvas.height = ch;
  } else {
    levelScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: levelScratchCanvas, ctx: levelScratchCtx };
}

const sheetRetryCount: [number, number] = [0, 0];

function notifyLevelListeners(): void {
  for (const cb of levelSpriteListeners) cb();
}

function loadSheet(index: 0 | 1): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const existing = sheetImgs[index];
  if (existing && !sheetLoaded[index] && existing.complete && existing.naturalWidth > 0) {
    sheetLoaded[index] = true;
    notifyLevelListeners();
    return existing;
  }
  if (!existing) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth > 0) {
        sheetLoaded[index] = true;
        notifyLevelListeners();
      }
    };
    img.onerror = () => {
      sheetImgs[index] = null;
      if (sheetRetryCount[index] < 3) {
        sheetRetryCount[index] += 1;
        const delayMs = 350 * sheetRetryCount[index];
        window.setTimeout(() => {
          loadSheet(index);
        }, delayMs);
      }
    };
    const baseUrl = index === 0 ? LEVEL_SHEET_0_50_URL : LEVEL_SHEET_51_100_URL;
    img.src = sheetRetryCount[index] > 0 ? `${baseUrl}?r=${sheetRetryCount[index]}` : baseUrl;
    sheetImgs[index] = img;
    if (img.complete && img.naturalWidth > 0) {
      sheetLoaded[index] = true;
      notifyLevelListeners();
    }
  }
  return sheetLoaded[index] ? sheetImgs[index] : null;
}

export function ensureLevelSpritesLoaded(): boolean {
  const s0 = loadSheet(0);
  const s1 = loadSheet(1);
  return Boolean(s0 && s1);
}

export function onLevelSpritesReady(cb: () => void): () => void {
  if (sheetLoaded[0] && sheetLoaded[1]) {
    return () => {};
  }
  levelSpriteListeners.add(cb);
  ensureLevelSpritesLoaded();
  return () => {
    levelSpriteListeners.delete(cb);
  };
}

/**
 * Slices a single level badge directly from its pre-stripped transparent WebP sprite sheet.
 * Cached per level 1..100 for instant, zero-CPU mobile rendering.
 */
export function getTransparentLevelSprite(level: number): HTMLCanvasElement | null {
  const clamped = clampBadgeLevel(level);
  const cached = transparentSpriteCache.get(clamped);
  if (cached) return cached;
  if (typeof document === 'undefined') return null;

  const rect = getLevelSpriteRect(clamped);
  const img = loadSheet(rect.sheet);
  if (!img || !img.naturalWidth || !img.naturalHeight) return null;

  const srcX = Math.max(0, Math.min(img.naturalWidth - 1, rect.sx));
  const srcY = Math.max(0, Math.min(img.naturalHeight - 1, rect.sy));
  const srcW = Math.max(1, Math.min(img.naturalWidth - srcX, rect.sw));
  const srcH = Math.max(1, Math.min(img.naturalHeight - srcY, rect.sh));

  const off = document.createElement('canvas');
  off.width = srcW;
  off.height = srcH;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.clearRect(0, 0, srcW, srcH);
  octx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);
  transparentSpriteCache.set(clamped, off);
  return off;
}

function drawFourPointGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number
): void {
  if (alpha <= 0.02 || radius < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = Math.cos(a) * radius;
    const oy = Math.sin(a) * radius;
    const ix = Math.cos(mid) * radius * 0.22;
    const iy = Math.sin(mid) * radius * 0.22;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the illustrated Level 0..100 shield badge centered at (cx, cy), fitted within
 * (maxW x maxH), with subtle tier-tailored animated effects (ambient halo, metallic sheen,
 * and gentle tier sparkles/embers/orbiting glints).
 */
export function drawLevelSpriteBadge(
  ctx: CanvasRenderingContext2D,
  level: number,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  options?: {
    time?: number;
    subtleEffect?: boolean;
    shadow?: boolean;
    highlight?: boolean;
  }
): void {
  const clamped = clampBadgeLevel(level);
  const sprite = getTransparentLevelSprite(clamped);
  const style = getLevelEffectStyle(clamped);
  const time = options?.time ?? 0;
  const enableEffect = options?.subtleEffect ?? options?.time !== undefined;
  const phaseSeed = (clamped * 0.91 + 0.7) % 6.28;

  // Clean fallback while image finishes first-frame load
  if (!sprite) {
    ctx.save();
    const r = Math.min(maxW, maxH) * 0.44;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = `rgba(${style.glowRgb}, 0.85)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.max(9, r * 1.05)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(clamped), cx, cy + 0.5);
    ctx.restore();
    return;
  }

  const aspect = sprite.width / Math.max(1, sprite.height);
  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }

  // Subtle fluid breathing & gentle float (scaled gently by tier)
  const breath = enableEffect ? Math.sin(time * 2.25 + phaseSeed) : 0;
  const scalePulse = enableEffect ? 1 + breath * style.breathAmp : 1;
  const floatY = enableEffect && clamped >= 18 ? Math.sin(time * 1.85 + phaseSeed) * Math.min(1.4, drawH * 0.032) : 0;
  const renderCx = cx;
  const renderCy = cy + floatY;
  const finalW = drawW * scalePulse;
  const finalH = drawH * scalePulse;
  const left = renderCx - finalW / 2;
  const top = renderCy - finalH / 2;

  ctx.save();

  // 1. Subtle tier-colored ambient aura behind the shield
  if (enableEffect && drawH >= 15) {
    const breath01 = 0.5 + 0.5 * breath;
    const boost = options?.highlight ? 1.2 : 1.0;
    const haloAlpha = style.auraStrength * boost * (0.68 + breath01 * 0.32);
    const haloR = Math.max(finalW, finalH) * (0.62 + breath01 * 0.06);

    const grad = ctx.createRadialGradient(renderCx, renderCy, haloR * 0.08, renderCx, renderCy, haloR);
    grad.addColorStop(0, `rgba(${style.glowRgb}, ${Math.min(0.62, haloAlpha).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${style.secondaryRgb}, ${(haloAlpha * 0.38).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${style.glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(renderCx, renderCy, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Crisp level shield sprite with depth & tier rim shadow
  ctx.save();
  if (options?.shadow !== false) {
    ctx.shadowColor = enableEffect
      ? `rgba(${style.glowRgb}, ${(0.28 + style.auraStrength * 0.42).toFixed(2)})`
      : 'rgba(2, 6, 23, 0.45)';
    ctx.shadowBlur = Math.max(3, finalH * 0.22);
    ctx.shadowOffsetY = Math.max(1, finalH * 0.05);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, left, top, finalW, finalH);
  ctx.restore();

  // 3. Silhouette-clipped subtle diagonal metallic sheen sweep
  if (enableEffect && drawH >= 15) {
    const localT = ((time + phaseSeed * 0.55) % style.sheenPeriod) / style.sheenPeriod;
    if (localT < 0.3) {
      const p = localT / 0.3;
      const eased = p * p * (3 - 2 * p);
      const scratchScale = Math.min(2, Math.max(1, Math.ceil(64 / Math.max(16, finalH))));
      const swPx = Math.max(14, Math.round(finalW * scratchScale));
      const shPx = Math.max(14, Math.round(finalH * scratchScale));
      const scratch = getLevelSheenScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, 0, 0, swPx, shPx);

        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.55 + eased * 2.1;
        const x0 = (sweepPos - 0.28) * swPx;
        const x1 = (sweepPos + 0.28) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.78);
        const peak = style.sheenPeak;
        sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sheenGrad.addColorStop(0.45, `rgba(${style.sheenRgb}, ${(peak * 0.65).toFixed(3)})`);
        sheenGrad.addColorStop(0.52, `rgba(255,255,255, ${peak.toFixed(3)})`);
        sheenGrad.addColorStop(0.62, `rgba(${style.sheenRgb}, ${(peak * 0.4).toFixed(3)})`);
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

    // 4. Tier-specific subtle micro-effects (embers, floating motes, orbiting glints, crown star)
    if (style.hasParticles && drawH >= 18) {
      if (style.kind === 'flame') {
        // Subtle rising warm embers around the fiery 81-90 shields
        for (let i = 0; i < 3; i++) {
          const ep = (time * 0.85 + phaseSeed + i * 0.33) % 1;
          const ex = renderCx + Math.sin(ep * 5.2 + i * 2.4) * finalW * 0.36;
          const ey = renderCy + finalH * 0.24 - ep * finalH * 0.78;
          const eAlpha = Math.sin(ep * Math.PI) * 0.78;
          const eR = Math.max(1.0, finalH * 0.048 * (1 - ep * 0.35));
          ctx.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${eAlpha.toFixed(3)})` : `rgba(251, 146, 60, ${eAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(ex, ey, eR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style.kind === 'jade' || style.kind === 'emerald' || style.kind === 'amethyst' || style.kind === 'sapphire') {
        // Subtle rising elemental dust motes
        for (let i = 0; i < 2; i++) {
          const mp = (time * 0.55 + phaseSeed + i * 0.5) % 1;
          const mx = renderCx + (i === 0 ? -1 : 1) * finalW * (0.28 + Math.sin(mp * 3.8) * 0.08);
          const my = renderCy + finalH * 0.2 - mp * finalH * 0.68;
          const mAlpha = Math.sin(mp * Math.PI) * 0.65;
          ctx.fillStyle = `rgba(${style.glowRgb}, ${mAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.0, finalH * 0.042), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (style.hasOrbit && drawH >= 20) {
      const orbitCount = style.kind === 'celestial' ? 2 : 1;
      for (let i = 0; i < orbitCount; i++) {
        const ang = time * 1.55 + phaseSeed + i * Math.PI;
        const ox = renderCx + Math.cos(ang) * finalW * 0.44;
        const oy = renderCy + Math.sin(ang) * finalH * 0.36;
        const pulse = 0.45 + 0.55 * Math.sin(time * 4.2 + i * 2.1);
        drawFourPointGlint(ctx, ox, oy, finalH * 0.125 * (0.7 + pulse * 0.3), style.glintColor, 0.72 * pulse);
      }
    }

    if (style.hasCrownGlint && drawH >= 18) {
      const twinklePhase = ((time * 0.92 + phaseSeed) % 3.1) / 3.1;
      if (twinklePhase < 0.28) {
        const pulse = Math.sin((twinklePhase / 0.28) * Math.PI);
        const gx = renderCx + finalW * 0.08;
        const gy = renderCy - finalH * 0.34;
        drawFourPointGlint(ctx, gx, gy, finalH * 0.15 * (0.65 + pulse * 0.35), style.glintColor, pulse * 0.85);
      }
    }
  }

  ctx.restore();
}
