import {
  drawArenaBackdrop,
  drawArenaPropsList,
  drawArenaTerrain,
} from './arenas';
import {
  type ChatBubbleId,
  drawFloatingChatBubble,
  sanitizeChatBubbleId,
} from './chatBubbles';
import { getTitleById, HAIR_COLOR_MAP } from './cosmetics';
import { drawCustomTitleSprite, getCustomTitleById } from './customTitles';
import { drawMatchEmojiOnCanvas } from './matchEmojis';
import {
  ARENA_MAP,
  CHARACTER_MAP,
  getPetBattleAnchorOffset,
  getPetWorldScale,
  getWeaponCraterSpec,
  isFlyingPet,
  WEAPON_MAP,
} from './data';
import {
  drawRankRewardTitleSprite,
  getRankRewardByTitleId,
} from './rankRewards';
import { drawRankBadge, getRankFromPoints } from './ranks';
import {
  AimSnapshot,
  ArenaId,
  CameraZoomMode,
  CharacterId,
  EarringId,
  EyeStyleId,
  FighterState,
  FloatingCallout,
  GameSettings,
  GraphicsQuality,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  Particle,
  PetId,
  PetPendantId,
  PowerFloatAlert,
  Projectile,
  StuckWeapon,
  TerrainCrater,
  TerrainImpactMark,
  TitleDef,
  TitleId,
  TrainingTargetState,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from './types';
import {
  drawLevelSpriteBadge,
  getLevelSpriteRect,
} from './levelIcons';
import {
  drawVipSpriteBadge,
  getVipSpriteRect,
} from './vipIcons';

let activeRenderQuality: GraphicsQuality = 'high';
function useCanvasShadows(): boolean {
  return activeRenderQuality === 'high';
}
const NAME_WIDTH_CACHE = new Map<string, number>();
function getCachedNameWidth(ctx: CanvasRenderingContext2D, label: string, fontPx: number): number {
  const key = `${Math.round(fontPx * 2)}:${label}`;
  const hit = NAME_WIDTH_CACHE.get(key);
  if (hit !== undefined) return hit;
  const w = ctx.measureText(label).width;
  if (NAME_WIDTH_CACHE.size > 128) NAME_WIDTH_CACHE.clear();
  NAME_WIDTH_CACHE.set(key, w);
  return w;
}
import {
  drawWeaponSprite,
  drawWeaponSpriteFragment,
  getWeaponSpriteFragments,
} from './weaponSprites';

const INK = '#141926';

export interface DragVisualState {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  aim: AimSnapshot | null;
  previewPoints: Array<{ x: number; y: number }>;
  ghostPoints: Array<{ x: number; y: number }>;
  cancelX?: number;
  cancelY?: number;
  cancelHovered?: boolean;
}

export interface RenderSceneInput {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  arenaId: ArenaId;
  worldWidth: number;
  getTerrainY: (x: number) => number;
  camX: number;
  camY: number;
  camZoom: number;
  shakeX: number;
  shakeY: number;
  time: number;
  wind: number;
  fighters: FighterState[];
  activeTurn: 'left' | 'right';
  activeSlotId?: string;
  teamSize?: number;
  trainingTarget: TrainingTargetState | null;
  projectiles: Projectile[];
  stuckWeapons: StuckWeapon[];
  terrainMarks?: TerrainImpactMark[];
  terrainCraters?: TerrainCrater[];
  getCraterDepthAt?: (x: number) => number;
  particles: Particle[];
  callouts: FloatingCallout[];
  drag: DragVisualState;
  props: Array<{ x: number; scale: number; seed: number }>;
  clouds: Array<{ x: number; y: number; scale: number; speed: number }>;
  isAiming: boolean;
  activeFighterSide: 'left' | 'right';
  screenFlashAlpha: number;
  screenFlashColor: string;
  settings: GameSettings;
  zoomMode?: CameraZoomMode;
  localSide?: 'left' | 'right';
  viewerSide?: 'left' | 'right';
  isKillCam?: boolean;
  activeHeldSpecialKind?: 'normal' | 'freeze' | 'paper_plane';
  powerAlerts?: PowerFloatAlert[];
  deathCinema?: {
    alpha: number;
    color: string;
    focalX: number;
    focalY: number;
    burstProgress: number;
  } | null;
}

/**
 * Renders the customizable dotted aim trajectory (shared by live arena & Settings preview).
 */
export function drawAimTrajectory(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  settings: GameSettings,
  time = 0
): void {
  if (points.length < 2) return;

  const sizeScale =
    settings.aimDotSize === 'small'
      ? 0.72
      : settings.aimDotSize === 'large'
      ? 1.32
      : 1.0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (settings.aimStyle === 'dashed') {
    for (let idx = 0; idx < points.length - 1; idx++) {
      const p1 = points[idx];
      const p2 = points[idx + 1];
      const ratio = 1 - idx / points.length;
      const flowWave = 0.88 + 0.12 * Math.sin(time * 5.2 - idx * 0.7);
      const alpha = Math.max(0.18, (0.28 + ratio * 0.72) * settings.aimOpacity * flowWave);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const sx = p1.x + dx * 0.14;
      const sy = p1.y + dy * 0.14;
      const ex = p1.x + dx * 0.76;
      const ey = p1.y + dy * 0.76;
      const coreW = (2.6 + ratio * 2.6) * sizeScale;

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = INK;
      ctx.lineWidth = coreW + 3.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = settings.aimColor;
      ctx.lineWidth = coreW;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  points.forEach((pt, idx) => {
    const ratio = 1 - idx / points.length;
    const flowPulse = 0.92 + 0.12 * Math.sin(time * 5.4 - idx * 0.65);
    const baseR = (3.6 + ratio * 3.8) * sizeScale * flowPulse;
    const alpha = Math.max(0.18, (0.3 + ratio * 0.7) * settings.aimOpacity);

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = settings.aimColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;

    if (settings.aimStyle === 'diamond') {
      const d = baseR * 1.18;
      ctx.beginPath();
      ctx.moveTo(0, -d);
      ctx.lineTo(d, 0);
      ctx.lineTo(0, d);
      ctx.lineTo(-d, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (settings.aimStyle === 'cross') {
      const arm = baseR * 1.15;
      const thick = Math.max(2.2, baseR * 0.48);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thick + 3;
      ctx.beginPath();
      ctx.moveTo(-arm, 0);
      ctx.lineTo(arm, 0);
      ctx.moveTo(0, -arm);
      ctx.lineTo(0, arm);
      ctx.stroke();

      ctx.strokeStyle = settings.aimColor;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(-arm, 0);
      ctx.lineTo(arm, 0);
      ctx.moveTo(0, -arm);
      ctx.lineTo(0, arm);
      ctx.stroke();
    } else {
      // 'circle'
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  });

  ctx.restore();
}

/**
 * Subtle color-held dark outlines for hand-painted 2D Chibi RPG illustration
 * (replaces thick pure-black outlines with harmonious deep-tinted material contours).
 */
const RPG_LINE = {
  skin: '#8b4931',
  hair: '#3e2014',
  blue: '#1e3a78',
  crimson: '#78142e',
  leather: '#4d2612',
  wood: '#532914',
  metal: '#3c4c66',
  iron: '#263042',
  gold: '#7e410d',
  cloth: '#606f88',
  slate: '#2a344a',
  emerald: '#065f46',
  azure: '#0b547c',
  amethyst: '#441a7c',
  spectral: '#135e75',
  orange: '#8d320e',
  rose: '#861947',
} as const;

/** Simple hand-crafted stitching line along leather or fabric seams */
function drawStitchLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = 'rgba(255, 241, 214, 0.72)',
  lineWidth = 1.05,
  dash: [number, number] = [2.2, 2.2]
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** Delicate light wear / micro-scratch marks on metal, wood, or worn leather */
function drawWearMarks(
  ctx: CanvasRenderingContext2D,
  strokes: Array<[number, number, number, number]>,
  color = 'rgba(255, 255, 255, 0.42)',
  shadowColor = 'rgba(30, 41, 59, 0.22)',
  lineWidth = 0.95
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = lineWidth;
  strokes.forEach(([x1, y1, x2, y2]) => {
    ctx.strokeStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 0.55);
    ctx.lineTo(x2, y2 + 0.55);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  ctx.restore();
}

/** Smooth painted wood shaft with soft grain lines, warm specular strip & subtle edge contour */
function drawSmoothWoodShaft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  variant: 'warm' | 'dark' = 'warm'
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (variant === 'warm') {
    grad.addColorStop(0, '#f3b778');
    grad.addColorStop(0.28, '#cf8444');
    grad.addColorStop(0.72, '#9a5625');
    grad.addColorStop(1, '#6c3817');
  } else {
    grad.addColorStop(0, '#c88b55');
    grad.addColorStop(0.35, '#8e5128');
    grad.addColorStop(0.75, '#5e3116');
    grad.addColorStop(1, '#3f1f0e');
  }
  ctx.fillStyle = grad;
  ctx.strokeStyle = RPG_LINE.wood;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  // Soft curved wood grain & delicate top sheen clipped inside shaft
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 241, 214, 0.36)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + h * 0.14, w - 4, h * 0.24, r * 0.5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(92, 46, 18, 0.28)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h * 0.62);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.44, x + w * 0.68, y + h * 0.66);
  ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.74, x + w - 3, y + h * 0.56);
  ctx.stroke();

  // Light warm bounce light along lower edge
  ctx.fillStyle = 'rgba(253, 186, 116, 0.22)';
  ctx.fillRect(x + 2, y + h * 0.82, w - 4, h * 0.16);
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

/** Worn leather grip wrap with patina softness, diagonal folds, light scuffs & simple stitching */
function drawWornLeatherGrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  tone: 'chestnut' | 'crimson' | 'violet' | 'terracotta' = 'chestnut'
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  let outline: string = RPG_LINE.leather;
  let foldColor = 'rgba(62, 27, 12, 0.45)';
  let patinaColor = 'rgba(254, 215, 170, 0.32)';
  if (tone === 'crimson') {
    grad.addColorStop(0, '#f87171');
    grad.addColorStop(0.32, '#dc2646');
    grad.addColorStop(0.75, '#9f1239');
    grad.addColorStop(1, '#6b1128');
    outline = RPG_LINE.crimson;
    foldColor = 'rgba(95, 14, 34, 0.45)';
    patinaColor = 'rgba(254, 205, 211, 0.34)';
  } else if (tone === 'violet') {
    grad.addColorStop(0, '#a78bfa');
    grad.addColorStop(0.35, '#7c3aed');
    grad.addColorStop(0.78, '#5b21b6');
    grad.addColorStop(1, '#3b0764');
    outline = RPG_LINE.amethyst;
    foldColor = 'rgba(46, 16, 101, 0.45)';
    patinaColor = 'rgba(233, 213, 255, 0.3)';
  } else if (tone === 'terracotta') {
    grad.addColorStop(0, '#fdba74');
    grad.addColorStop(0.32, '#ea580c');
    grad.addColorStop(0.76, '#b45309');
    grad.addColorStop(1, '#7c2d12');
    outline = RPG_LINE.orange;
    foldColor = 'rgba(108, 36, 12, 0.44)';
  } else {
    grad.addColorStop(0, '#d69056');
    grad.addColorStop(0.32, '#a85f30');
    grad.addColorStop(0.76, '#783f1d');
    grad.addColorStop(1, '#522810');
  }

  ctx.fillStyle = grad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Soft worn patina highlight along upper edge
  ctx.fillStyle = patinaColor;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.45, y + h * 0.22, w * 0.42, h * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal wrapped leather strips
  ctx.strokeStyle = foldColor;
  ctx.lineWidth = 1.45;
  const step = Math.max(3.8, w / 3.4);
  for (let gx = x + step * 0.7; gx < x + w - 1; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx - 1.5, y);
    ctx.lineTo(gx + 1.8, y + h);
    ctx.stroke();
    ctx.strokeStyle = patinaColor;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(gx - 0.2, y + 0.5);
    ctx.lineTo(gx + 2.8, y + h - 0.5);
    ctx.stroke();
    ctx.strokeStyle = foldColor;
    ctx.lineWidth = 1.45;
  }

  // Simple top & bottom leather stitching
  drawStitchLine(ctx, x + 2.2, y + 1.6, x + w - 2.2, y + 1.6, 'rgba(255, 244, 224, 0.62)', 0.9, [1.8, 2.0]);
  drawStitchLine(ctx, x + 2.2, y + h - 1.6, x + w - 2.2, y + h - 1.6, 'rgba(255, 244, 224, 0.45)', 0.9, [1.8, 2.0]);
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the equipped/flying weapon using its high-res illustrated sprite (via weaponSprites.ts),
 * with a clean vector fallback while the sprite asset finishes loading.
 */
export function drawWeaponShape(
  ctx: CanvasRenderingContext2D,
  kind: WeaponKind,
  scale = 1,
  time = typeof performance !== 'undefined' ? performance.now() / 1000 : 0,
  skin: WeaponSkinId = 'default'
): void {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (skin === 'gold' || skin === 'diamond') {
    const isDiamond = skin === 'diamond';
    const pulse = 0.64 + Math.sin(time * (isDiamond ? 4.6 : 3.8)) * 0.24;
    // Soft radiant aura behind weapon (warm 24k gold OR crystalline ice-prismatic diamond)
    ctx.save();
    const aura = ctx.createRadialGradient(4, 0, 2, 4, 0, isDiamond ? 36 : 32);
    if (isDiamond) {
      aura.addColorStop(0, `rgba(240, 249, 255, ${(0.44 * pulse).toFixed(3)})`);
      aura.addColorStop(0.45, `rgba(125, 211, 252, ${(0.26 * pulse).toFixed(3)})`);
      aura.addColorStop(0.76, `rgba(56, 189, 248, ${(0.12 * pulse).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      aura.addColorStop(0, `rgba(254, 240, 138, ${(0.34 * pulse).toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(250, 204, 21, ${(0.16 * pulse).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(4, 0, isDiamond ? 36 : 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    if (useCanvasShadows()) {
      ctx.shadowColor = isDiamond
        ? `rgba(125, 211, 252, ${pulse.toFixed(2)})`
        : `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.shadowBlur = isDiamond ? 18 : 15;
    }
    if (drawWeaponSprite(ctx, kind, skin)) {
      ctx.restore();

      const glints = isDiamond
        ? [
            { x: 17, y: -6, phase: 0, size: 6.2, speed: 5.4, color: '#ffffff' },
            { x: -7, y: 8, phase: 1.5, size: 4.8, speed: 4.8, color: '#bae6fd' },
            { x: 8, y: -12, phase: 3.0, size: 4.4, speed: 6.0, color: '#e0f2fe' },
            { x: -13, y: -5, phase: 4.3, size: 4.0, speed: 5.1, color: '#7dd3fc' },
            { x: 4, y: 10, phase: 5.5, size: 3.8, speed: 5.8, color: '#ffffff' },
          ]
        : [
            { x: 16, y: -5, phase: 0, size: 5.4, speed: 4.8, color: '#ffffff' },
            { x: -6, y: 7, phase: 2.1, size: 3.9, speed: 4.1, color: '#fef9c3' },
            { x: 7, y: -11, phase: 4.2, size: 3.4, speed: 5.5, color: '#fef9c3' },
          ];
      for (let g = 0; g < glints.length; g++) {
        const gl = glints[g]!;
        const wave = Math.sin(time * gl.speed + gl.phase);
        if (wave <= -0.15) continue;
        const a = Math.max(0, Math.min(1, (wave + 0.15) / 1.15));
        const r = gl.size * (0.55 + a * 0.55);
        const driftX = gl.x + Math.cos(time * 1.9 + gl.phase) * 2.2;
        const driftY = gl.y + Math.sin(time * 2.2 + gl.phase) * 1.8;
        ctx.save();
        ctx.translate(driftX, driftY);
        ctx.rotate(time * (isDiamond ? 1.5 : 1.2) + gl.phase);
        ctx.globalAlpha = a * 0.96;
        ctx.fillStyle = gl.color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.25, -r * 0.25);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.25, r * 0.25);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.25, r * 0.25);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.25, -r * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    ctx.restore();
  }

  if (drawWeaponSprite(ctx, kind, skin)) {
    ctx.restore();
    return;
  }

  // Fallback combat knife silhouette while PNG sprite finishes decoding
  drawWornLeatherGrip(ctx, -22, -4.5, 13, 9, 3.5, 'crimson');

  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-10, -10.5, 6.5, 21, 3);
  ctx.fill();
  ctx.stroke();

  const bladeGrad = ctx.createLinearGradient(-4, -9, 27, 9);
  bladeGrad.addColorStop(0, '#f1f5f9');
  bladeGrad.addColorStop(0.55, '#cbd5e1');
  bladeGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-3.5, -7.2);
  ctx.quadraticCurveTo(13, -8.5, 26.5, -1.5);
  ctx.quadraticCurveTo(16, 8.8, -3.5, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export interface PetPatrolState {
  offsetX: number;
  offsetY: number;
  facing: 1 | -1;
  walkSpeed: number;
  bankAngle: number;
}

export type PetMood = 'idle' | 'happy' | 'hurt' | 'aiming' | 'dizzy' | 'frozen';

/**
 * Computes natural back-and-forth patrolling behind the fighter (never crossing in front).
 * Ground pets (pig, spider) walk back and forth with playful micro-hops & expressive pauses;
 * flying pets (bat) glide in a smooth sweeping figure-8 arc, banking fluidly into turns.
 */
export function computePetPatrol(
  petId: PetId | undefined,
  fighterFacing: 1 | -1,
  time: number,
  seed = 0
): PetPatrolState {
  if (!petId) {
    return { offsetX: 0, offsetY: 0, facing: fighterFacing, walkSpeed: 0, bankAngle: 0 };
  }

  const t = time + seed;
  if (petId === 'bat' || petId === 'owl') {
    const isOwl = petId === 'owl';
    // Sweeping cinematic figure-8 aerial patrol with graceful glide-turns & gentle thermal rises
    const theta = t * (isOwl ? 0.78 : 1.08);
    const span = isOwl ? 38 : 35;
    const pos = Math.sin(theta) + Math.sin(theta * 2) * (isOwl ? 0.08 : 0.11);
    const velX = Math.cos(theta) + Math.cos(theta * 2) * (isOwl ? 0.16 : 0.22);
    const offsetX = pos * span;
    const offsetY = isOwl
      ? Math.sin(theta * 2) * 7.4 + Math.cos(theta * 3) * 2.1 - Math.abs(velX) * 1.6
      : Math.sin(theta * 2) * 9.8 + Math.cos(theta * 3) * 2.5;
    const facing: 1 | -1 = Math.abs(velX) > 0.06 ? (velX >= 0 ? 1 : -1) : fighterFacing;
    return {
      offsetX,
      offsetY,
      facing,
      walkSpeed: Math.min(1, (isOwl ? 0.34 : 0.40) + Math.abs(velX) * 0.56),
      bankAngle: Math.max(
        isOwl ? -0.25 : -0.34,
        Math.min(isOwl ? 0.25 : 0.34, velX * (isOwl ? 0.19 : 0.27))
      ),
    };
  }

  // Quintic smootherstep for ultra-fluid acceleration, deceleration & organic pauses across all ground pets
  const smoother = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

  const period =
    petId === 'frog'
      ? 5.0
      : petId === 'scorpion'
      ? 4.6
      : petId === 'spider'
      ? 4.8
      : petId === 'siamese_cat'
      ? 5.4
      : petId === 'pitbull'
      ? 5.2
      : petId === 'boar'
      ? 5.5
      : petId === 'tiger'
      ? 6.0
      : petId === 'bull'
      ? 6.1
      : petId === 'bear'
      ? 6.6
      : petId === 'gorilla'
      ? 6.7
      : petId === 'rhino'
      ? 7.0
      : petId === 'moose'
      ? 7.2
      : 5.9;
  const span =
    petId === 'spider' || petId === 'scorpion'
      ? 29
      : petId === 'frog'
      ? 28
      : petId === 'siamese_cat' || petId === 'pitbull'
      ? 27
      : petId === 'boar'
      ? 26
      : petId === 'tiger'
      ? 25
      : petId === 'bull'
      ? 24
      : petId === 'bear' || petId === 'moose' || petId === 'rhino' || petId === 'gorilla'
      ? 22
      : 25;
  const u = (((t % period) + period) % period) / period;

  let normPos = 0;
  let velSign: 1 | -1 = fighterFacing;
  let walkSpeed = 0;
  let hopY = 0;
  let frogPitch = 0;

  const isHeavyTitan =
    petId === 'bear' ||
    petId === 'bull' ||
    petId === 'rhino' ||
    petId === 'moose' ||
    petId === 'gorilla';

  // Slightly longer expressive pauses (14% at each end) so pets visibly sniff, scan, or toss horns between strides
  if (u < 0.36) {
    const p = u / 0.36;
    const s = smoother(p);
    normPos = -1 + 2 * s;
    velSign = 1;
    walkSpeed = Math.pow(Math.sin(p * Math.PI), 0.78);
    if (petId === 'frog') {
      const hopPhase = (p * 3) % 1;
      hopY = -Math.sin(hopPhase * Math.PI) * 9.5 * Math.min(1, walkSpeed * 1.25);
      frogPitch = -Math.cos(hopPhase * Math.PI) * 0.16 * walkSpeed;
    } else if (petId === 'pig' || petId === 'boar' || petId === 'pitbull') {
      hopY = -Math.abs(Math.sin(p * Math.PI * 4)) * 1.55 * walkSpeed;
    } else if (petId === 'siamese_cat' || petId === 'tiger') {
      hopY = -Math.abs(Math.sin(p * Math.PI * 3)) * 0.85 * walkSpeed;
    } else if (isHeavyTitan) {
      hopY = -Math.abs(Math.sin(p * Math.PI * 2.5)) * 1.15 * walkSpeed;
    }
  } else if (u < 0.50) {
    normPos = 1;
    velSign = fighterFacing;
    walkSpeed = 0;
  } else if (u < 0.86) {
    const p = (u - 0.50) / 0.36;
    const s = smoother(p);
    normPos = 1 - 2 * s;
    velSign = -1;
    walkSpeed = Math.pow(Math.sin(p * Math.PI), 0.78);
    if (petId === 'frog') {
      const hopPhase = (p * 3) % 1;
      hopY = -Math.sin(hopPhase * Math.PI) * 9.5 * Math.min(1, walkSpeed * 1.25);
      frogPitch = -Math.cos(hopPhase * Math.PI) * 0.16 * walkSpeed;
    } else if (petId === 'pig' || petId === 'boar' || petId === 'pitbull') {
      hopY = -Math.abs(Math.sin(p * Math.PI * 4)) * 1.55 * walkSpeed;
    } else if (petId === 'siamese_cat' || petId === 'tiger') {
      hopY = -Math.abs(Math.sin(p * Math.PI * 3)) * 0.85 * walkSpeed;
    } else if (isHeavyTitan) {
      hopY = -Math.abs(Math.sin(p * Math.PI * 2.5)) * 1.15 * walkSpeed;
    }
  } else {
    normPos = -1;
    velSign = fighterFacing;
    walkSpeed = 0;
  }

  const idleBreathTilt = walkSpeed < 0.05 ? Math.sin(t * 2.05) * (isHeavyTitan ? 0.012 : 0.017) : 0;

  return {
    offsetX: normPos * span,
    offsetY: hopY,
    facing: walkSpeed > 0.06 ? velSign : fighterFacing,
    walkSpeed,
    bankAngle:
      petId === 'frog'
        ? frogPitch * velSign + idleBreathTilt
        : walkSpeed *
            velSign *
            (isHeavyTitan ? 0.018 : 0.026) +
          idleBreathTilt,
  };
}

/**
 * Illustrated 2.5D Wildlife Pet Renderer — Anatomical proportions, layered fur/hide/plumage shading,
 * cinematic multi-harmonic motion, organic blinking/saccades, and authentic species-characteristic expressions.
 */
export function drawPet(
  ctx: CanvasRenderingContext2D,
  petId: PetId | undefined,
  x: number,
  y: number,
  facing: 1 | -1,
  options: {
    time: number;
    scale?: number;
    slope?: number;
    walkSpeed?: number;
    bankAngle?: number;
    mood?: PetMood;
    reactionIntensity?: number;
    pendant?: PetPendantId;
    pendantLetter?: string;
  }
): void {
  if (!petId) return;
  const scale = options.scale ?? 1;
  const t = options.time;
  const slope = options.slope ?? 0;
  const walkAmt = Math.max(0, Math.min(1, options.walkSpeed ?? 0));
  const bankAngle = options.bankAngle ?? 0;
  const mood: PetMood = options.mood ?? 'idle';
  const isFrozenMood = mood === 'frozen';
  const reactStrength = Math.max(0, Math.min(1, options.reactionIntensity ?? (mood === 'hurt' ? 0.85 : 0)));
  const isFlying = petId === 'bat' || petId === 'owl';
  const petPendant: PetPendantId = options.pendant ?? 'none';
  const petPendantLetter: string =
    (options.pendantLetter ?? 'W').trim().toUpperCase().replace(/[^A-Z]/g, '')[0] ?? 'W';

  // --- Cinematic Animation Helpers ---
  const smootherstep = (e0: number, e1: number, v: number): number => {
    const u = Math.max(0, Math.min(1, (v - e0) / Math.max(0.0001, e1 - e0)));
    return u * u * u * (u * (u * 6 - 15) + 10);
  };

  // Smooth anatomical eyelid closure (0 = open, 1 = fully closed) with natural occasional double-blink
  const computeOrganicBlink = (period: number, offset = 0): number => {
    if (mood === 'hurt' || mood === 'dizzy') return 0;
    const cycle = (((t + offset) % period) + period) % period;
    const primaryStart = period - 0.24;
    let close = 0;
    if (cycle > primaryStart) {
      const p = (cycle - primaryStart) / 0.24;
      // Fast close (0..0.38), silky ease-out open (0.38..1)
      close = p < 0.38 ? smootherstep(0, 0.38, p) : 1 - smootherstep(0.38, 1, p);
    }
    // Natural subtle double-blink every other cycle
    const doubleCycle = (((t + offset) % (period * 2.15)) + period * 2.15) % (period * 2.15);
    const secondStart = period - 0.56;
    if (doubleCycle > secondStart && doubleCycle < secondStart + 0.19) {
      const p2 = (doubleCycle - secondStart) / 0.19;
      const c2 = p2 < 0.4 ? smootherstep(0, 0.4, p2) : 1 - smootherstep(0.4, 1, p2);
      close = Math.max(close, c2 * 0.92);
    }
    return close;
  };

  // Smooth hold-and-dart eye saccade (realistic living gaze instead of frozen stare)
  const computeEyeSaccade = (seedOff = 0): { gx: number; gy: number } => {
    if (mood === 'aiming') return { gx: 0.48, gy: -0.08 };
    if (mood === 'hurt') return { gx: -0.25, gy: -0.22 };
    if (mood === 'dizzy') return { gx: Math.cos(t * 5.2) * 0.42, gy: Math.sin(t * 5.2) * 0.35 };
    const slot = Math.floor((t + seedOff) * 0.48);
    const frac = ((t + seedOff) * 0.48) - slot;
    const ease = smootherstep(0, 0.16, frac);
    const hash = (n: number) => Math.sin(n * 127.1 + seedOff * 31.7) * 43758.5453 % 1;
    const p0x = Math.sin(hash(slot) * Math.PI * 2) * 0.38;
    const p1x = Math.sin(hash(slot + 1) * Math.PI * 2) * 0.38;
    const p0y = Math.cos(hash(slot + 17) * Math.PI * 2) * 0.24;
    const p1y = Math.cos(hash(slot + 18) * Math.PI * 2) * 0.24;
    return {
      gx: p0x + (p1x - p0x) * ease,
      gy: p0y + (p1y - p0y) * ease,
    };
  };

  // Smooth bell-shaped periodic gesture envelope (0..1) so idle animals perform natural signature moves
  const computeIdleGesture = (period: number, duty: number, phaseOff = 0): number => {
    if (mood !== 'idle') return 0;
    const u = ((((t + phaseOff) % period) + period) % period) / period;
    if (u >= duty) return 0;
    const norm = u / duty;
    // Ease in (0..0.24), hold/animate (0.24..0.74), ease out (0.74..1)
    if (norm < 0.24) return smootherstep(0, 0.24, norm);
    if (norm > 0.74) return 1 - smootherstep(0.74, 1, norm);
    return 1;
  };

  // Asymmetric aerodynamic wingbeat waveform (crisp fast power downstroke + fluid lofting recovery)
  const computeWingCycle = (phase: number): number => {
    return (
      Math.sin(phase) * 0.76 +
      Math.sin(phase * 2 - 0.62) * 0.19 +
      Math.sin(phase * 3 - 1.15) * 0.05
    );
  };

  // Crisp frost crystal indicator only when frozen
  const drawPetFrostCrystal = (fx: number, fy: number, r: number) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(t * 1.2);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.lineWidth = 1.25;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Cinematic breathing vapor plume helper (cool air exhales / fierce nostril snorts)
  const drawBreathPlume = (
    px: number,
    py: number,
    dirX: number,
    dirY: number,
    speed: number,
    spread: number,
    intensity: number,
    tint = '241, 245, 249'
  ) => {
    if (intensity <= 0.04) return;
    for (let k = 0; k < 2; k++) {
      const p = (t * speed + k * 0.48) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.56 * intensity;
      if (alpha <= 0.02) continue;
      ctx.fillStyle = `rgba(${tint}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(
        px + dirX * p * spread,
        py + dirY * p * spread - p * p * 2.2,
        1.2 + p * (2.4 + intensity * 1.2),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  };

  // Universal sculpted pet collar + dangling mastery/VIP pendant (drawn in pet-local coordinate space)
  const drawPetCollarAndPendant = (
    x1: number,
    y1: number,
    cx: number,
    cy: number,
    x2: number,
    y2: number,
    anchorX: number,
    anchorY: number,
    pendantScale = 1,
    strapColor = '#b91c1c',
    strapWidth = 2.8
  ) => {
    ctx.save();
    const collarBorder = '#0b1120';
    const isLuxuryCollar =
      petPendant === 'gold' ||
      petPendant === 'platinum' ||
      petPendant === 'diamond' ||
      petPendant === 'vip_letter';

    // Tier-coordinated metallic trim & leather palette upgrades
    const effectiveStrapTop =
      petPendant === 'diamond'
        ? '#0ea5e9'
        : petPendant === 'platinum'
        ? '#3b82f6'
        : petPendant === 'gold'
        ? '#dc2626'
        : petPendant === 'vip_letter'
        ? '#7c3aed'
        : strapColor;
    const effectiveStrapDeep =
      petPendant === 'diamond'
        ? '#082f49'
        : petPendant === 'platinum'
        ? '#172554'
        : petPendant === 'gold'
        ? '#7f1d1d'
        : petPendant === 'vip_letter'
        ? '#3b0764'
        : '#3b0a0a';
    const trimColor =
      petPendant === 'diamond'
        ? '#e0f2fe'
        : petPendant === 'platinum'
        ? '#bfdbfe'
        : petPendant === 'gold' || petPendant === 'vip_letter'
        ? '#fde047'
        : petPendant === 'silver'
        ? '#e2e8f0'
        : petPendant === 'bronze'
        ? '#f59e0b'
        : '#fbbf24';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Soft contact shadow hugging the pet's fur beneath the collar
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.36)';
    ctx.lineWidth = strapWidth + 2.8;
    ctx.beginPath();
    ctx.moveTo(x1 + 0.5, y1 + 1.0);
    ctx.quadraticCurveTo(cx + 0.6, cy + 1.1, x2 + 0.5, y2 + 1.0);
    ctx.stroke();

    // 2. Crisp dark outer leather silhouette
    ctx.strokeStyle = collarBorder;
    ctx.lineWidth = strapWidth + 1.9;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    // 3. Sculpted gradient leather/velvet band
    const strapGrad = ctx.createLinearGradient(x1, y1, x2, y2);
    strapGrad.addColorStop(0, effectiveStrapTop);
    strapGrad.addColorStop(0.55, strapColor);
    strapGrad.addColorStop(1, effectiveStrapDeep);
    ctx.strokeStyle = strapGrad;
    ctx.lineWidth = strapWidth + 0.3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    // 4. Metallic edge piping + stitched highlight thread along upper leather ridge
    ctx.strokeStyle = isLuxuryCollar ? 'rgba(254, 249, 195, 0.62)' : 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = Math.max(0.7, strapWidth * 0.28);
    ctx.beginPath();
    ctx.moveTo(x1, y1 - strapWidth * 0.16);
    ctx.quadraticCurveTo(cx, cy - strapWidth * 0.16, x2, y2 - strapWidth * 0.16);
    ctx.stroke();

    // Subtle saddle stitching along center of band
    ctx.save();
    ctx.setLineDash([1.3, 1.5]);
    ctx.strokeStyle = isLuxuryCollar ? 'rgba(253, 224, 71, 0.52)' : 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = Math.max(0.55, strapWidth * 0.18);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
    ctx.restore();

    // 5. Sculpted beveled metallic studs with specular gleam along quadratic curve
    const studR = Math.max(0.82, strapWidth * 0.34);
    for (const u of [0.22, 0.5, 0.78]) {
      const inv = 1 - u;
      const sx = inv * inv * x1 + 2 * inv * u * cx + u * u * x2;
      const sy = inv * inv * y1 + 2 * inv * u * cy + u * u * y2;
      const studG = ctx.createRadialGradient(sx - studR * 0.35, sy - studR * 0.35, 0.1, sx, sy, studR);
      studG.addColorStop(0, '#ffffff');
      studG.addColorStop(0.45, trimColor);
      studG.addColorStop(1, '#334155');
      ctx.fillStyle = studG;
      ctx.strokeStyle = collarBorder;
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.arc(sx, sy, studR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 6. Sculpted collar front clasp buckle plate + swinging jump-ring & pendant
    const swing =
      Math.sin(t * 7.2) * 0.18 * walkAmt +
      Math.sin(t * 2.4) * 0.05;
    ctx.translate(anchorX, anchorY);

    // Fixed metallic D-ring mount on the collar strap
    ctx.fillStyle = trimColor;
    ctx.strokeStyle = collarBorder;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.roundRect(-1.7 * pendantScale, -1.2 * pendantScale, 3.4 * pendantScale, 2.1 * pendantScale, 0.8 * pendantScale);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(swing);
    ctx.scale(pendantScale, pendantScale);

    // Metallic clasp O-ring with specular inner shine
    ctx.strokeStyle = collarBorder;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(0, 1.15, 1.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.arc(0, 1.15, 1.4, 0, Math.PI * 2);
    ctx.stroke();

    if (petPendant === 'none') {
      // Polished golden collar bell / tag charm when no mastery/VIP pendant is equipped yet
      const bellG = ctx.createRadialGradient(-0.6, 2.2, 0.2, 0, 2.8, 2.0);
      bellG.addColorStop(0, '#fef9c3');
      bellG.addColorStop(0.55, '#f59e0b');
      bellG.addColorStop(1, '#92400e');
      ctx.fillStyle = bellG;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(0, 2.85, 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(-1.1, 3.25);
      ctx.lineTo(1.1, 3.25);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-0.55, 2.15, 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (petPendant === 'bronze') {
      // 100 PARTIDAS — Medalhão de Bronze (hammered warm copper-bronze shield)
      const bg = ctx.createLinearGradient(-3, 1.8, 3, 7.2);
      bg.addColorStop(0, '#fbbf24');
      bg.addColorStop(0.42, '#cd7f32');
      bg.addColorStop(1, '#78350f');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#3b1806';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0, 1.6);
      ctx.lineTo(3.1, 2.6);
      ctx.quadraticCurveTo(3.0, 5.8, 0, 7.4);
      ctx.quadraticCurveTo(-3.0, 5.8, -3.1, 2.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle engraved inner chevron
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-1.3, 3.8);
      ctx.lineTo(0, 5.2);
      ctx.lineTo(1.3, 3.8);
      ctx.stroke();
    } else if (petPendant === 'silver') {
      // 200 PARTIDAS — Estrela de Prata (gleaming polished sterling 4-point star emblem)
      const sg = ctx.createLinearGradient(-3.5, 1.4, 3.5, 8.2);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.45, '#cbd5e1');
      sg.addColorStop(1, '#475569');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 1.2);
      ctx.lineTo(1.35, 3.5);
      ctx.lineTo(3.8, 4.7);
      ctx.lineTo(1.35, 5.9);
      ctx.lineTo(0, 8.2);
      ctx.lineTo(-1.35, 5.9);
      ctx.lineTo(-3.8, 4.7);
      ctx.lineTo(-1.35, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 4.7, 0.95, 0, Math.PI * 2);
      ctx.fill();
    } else if (petPendant === 'gold') {
      // 300 PARTIDAS — Coroa de Ouro (radiant 24k solid gold crown with crimson gem)
      const gg = ctx.createLinearGradient(-3.6, 1.8, 3.6, 7.6);
      gg.addColorStop(0, '#fef9c3');
      gg.addColorStop(0.45, '#facc15');
      gg.addColorStop(1, '#b45309');
      ctx.fillStyle = gg;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3.3, 6.9);
      ctx.lineTo(-3.8, 3.1);
      ctx.lineTo(-1.7, 4.6);
      ctx.lineTo(0, 1.8);
      ctx.lineTo(1.7, 4.6);
      ctx.lineTo(3.8, 3.1);
      ctx.lineTo(3.3, 6.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Royal ruby center jewel + golden shimmer
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 5.3, 0.95, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(t * 4.5) > 0.35) {
        drawTinySparkle(ctx, -2.1, 2.8, 1.65, '#fef9c3');
      }
    } else if (petPendant === 'platinum') {
      // 400 PARTIDAS — Brasão de Platina (icy titanium-platinum hexagonal crest)
      const pg = ctx.createLinearGradient(-3.6, 1.5, 3.6, 8.1);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.35, '#bae6fd');
      pg.addColorStop(0.75, '#60a5fa');
      pg.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#172554';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0, 1.4);
      ctx.lineTo(3.4, 3.1);
      ctx.lineTo(3.4, 6.3);
      ctx.lineTo(0, 8.2);
      ctx.lineTo(-3.4, 6.3);
      ctx.lineTo(-3.4, 3.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Faceted bright platinum core
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.moveTo(0, 2.7);
      ctx.lineTo(1.7, 4.8);
      ctx.lineTo(0, 6.8);
      ctx.lineTo(-1.7, 4.8);
      ctx.closePath();
      ctx.fill();
      if (Math.sin(t * 5.0 + 0.7) > 0.25) {
        drawTinySparkle(ctx, 2.6, 2.8, 1.75, '#e0f2fe');
      }
    } else if (petPendant === 'diamond') {
      // 500 PARTIDAS — Cravejado de Diamantes (prismatic diamond centerpiece + pavé halo + live twinkles)
      const shimmer = 0.78 + 0.22 * Math.sin(t * 6.5);
      // Soft prismatic halo glow
      const haloG = ctx.createRadialGradient(0, 5.0, 0.5, 0, 5.0, 6.4);
      haloG.addColorStop(0, `rgba(186, 230, 253, ${(0.55 * shimmer).toFixed(2)})`);
      haloG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = haloG;
      ctx.beginPath();
      ctx.arc(0, 5.0, 6.4, 0, Math.PI * 2);
      ctx.fill();

      // Brilliant-cut diamond body
      const dg = ctx.createLinearGradient(-3.8, 1.5, 3.8, 8.6);
      dg.addColorStop(0, '#ffffff');
      dg.addColorStop(0.32, '#e0f2fe');
      dg.addColorStop(0.65, '#38bdf8');
      dg.addColorStop(1, '#6366f1');
      ctx.fillStyle = dg;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-2.3, 2.0);
      ctx.lineTo(2.3, 2.0);
      ctx.lineTo(4.0, 4.4);
      ctx.lineTo(0, 8.7);
      ctx.lineTo(-4.0, 4.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crown facet lines & pavé diamond studs along top rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-3.6, 4.4);
      ctx.lineTo(3.6, 4.4);
      ctx.moveTo(-1.8, 2.1);
      ctx.lineTo(-1.3, 4.4);
      ctx.lineTo(0, 8.2);
      ctx.moveTo(1.8, 2.1);
      ctx.lineTo(1.3, 4.4);
      ctx.lineTo(0, 8.2);
      ctx.stroke();

      // Encrusted pavé micro-diamonds around bezel
      ctx.fillStyle = '#ffffff';
      [
        { x: -2.4, y: 2.3 },
        { x: 0, y: 1.9 },
        { x: 2.4, y: 2.3 },
        { x: -3.4, y: 4.4 },
        { x: 3.4, y: 4.4 },
      ].forEach((d) => {
        ctx.beginPath();
        ctx.arc(d.x, d.y, 0.68, 0, Math.PI * 2);
        ctx.fill();
      });

      // Live sparkling glints
      const glintA = Math.max(0, Math.sin(t * 6.0));
      const glintB = Math.max(0, Math.cos(t * 5.2 + 1.1));
      if (glintA > 0.25) drawTinySparkle(ctx, -3.2, 2.4, 2.2 * glintA, '#ffffff');
      if (glintB > 0.25) drawTinySparkle(ctx, 3.1, 6.2, 1.9 * glintB, '#bae6fd');
    } else if (petPendant === 'vip_letter') {
      // VIP PERSONALIZADO — Medalhão de Ouro Real com Letra A–Z gravada
      const vg = ctx.createRadialGradient(-1.0, 3.6, 0.6, 0, 5.2, 4.5);
      vg.addColorStop(0, '#fef08a');
      vg.addColorStop(0.55, '#f59e0b');
      vg.addColorStop(1, '#92400e');
      ctx.fillStyle = vg;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, 5.2, 4.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner dark royal-obsidian medallion core for crisp monogram contrast
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.arc(0, 5.2, 3.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw custom VIP letter upright (un-mirror if pet faces left so letter is always readable!)
      ctx.save();
      ctx.translate(0, 5.3);
      if (facing < 0) ctx.scale(-1, 1);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 4.6px "Fredoka", "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(petPendantLetter, 0, 0.25);
      ctx.restore();

      if (Math.sin(t * 4.8) > 0.3) {
        drawTinySparkle(ctx, 3.1, 2.2, 1.75, '#fef08a');
      }
    }

    ctx.restore();
  };

  // Subtle natural shiver when frozen or recoil-braced on damage
  const shiverX = isFrozenMood
    ? Math.sin(t * 42) * 1.45 * scale
    : mood === 'hurt'
    ? Math.sin(t * 30) * 1.0 * reactStrength * scale
    : 0;

  // Natural multi-harmonic ribcage breathing (organic chest expansion & subtle secondary sway)
  const organicBreath =
    Math.sin(t * 2.35) * 0.68 +
    Math.sin(t * 4.7 + 0.7) * 0.24 +
    Math.cos(t * 1.18) * 0.08;
  const breathDamp = 1 - walkAmt * 0.42;
  const moodBreathBoost = mood === 'aiming' ? 1.32 : mood === 'hurt' ? 1.55 : 1;
  const fluidBreathScaleX = 1 + organicBreath * 0.017 * breathDamp * moodBreathBoost;
  const fluidBreathScaleY = 1 - organicBreath * 0.018 * breathDamp * moodBreathBoost;
  const fluidSwayRot = isFlying
    ? Math.sin(t * 2.2) * 0.026 + Math.cos(t * 1.1) * 0.01
    : Math.sin(t * 1.95) * 0.013 * (1 - walkAmt * 0.58);

  ctx.save();
  ctx.translate(x + shiverX, y);
  ctx.rotate(fluidSwayRot);
  ctx.scale(fluidBreathScaleX, fluidBreathScaleY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Subtle warm rim lighting under grounded animals for crisp cinematic depth on dark/bright terrain
  if (!isFlying) {
    const rimPulse = 0.88 + 0.12 * Math.sin(t * 2.1);
    const softRim = ctx.createRadialGradient(0, -13 * scale, 2 * scale, 0, -13 * scale, 30 * scale);
    softRim.addColorStop(0, `rgba(255, 250, 240, ${(0.12 * rimPulse).toFixed(3)})`);
    softRim.addColorStop(1, 'rgba(255, 250, 240, 0)');
    ctx.fillStyle = softRim;
    ctx.beginPath();
    ctx.arc(0, -13 * scale, 30 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (petId === 'pig') {
    // PORCO (Terrestre) — Sculpted pastoral hog with natural sloped snout, articulated hooves, warm amber eyes & cinematic rooting/sniffing expressions.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const rootEase = computeIdleGesture(6.6, 0.38, 0.35);
    const blinkAmt = computeOrganicBlink(4.4, 0.25);
    const gaze = computeEyeSaccade(1.1);

    const gait = t * (isHappy ? 12.2 : 9.4);
    const trotBounce = Math.abs(Math.sin(gait)) * 2.15 * walkAmt;
    const happyLift = isHappy ? Math.abs(Math.sin(t * 8.2)) * 3.6 : 0;
    const hurtBrace = isHurt ? Math.sin(t * 15) * 1.6 : 0;
    const breath = Math.sin(t * 2.6) * (0.68 - walkAmt * 0.25);
    const bodyY =
      -trotBounce -
      happyLift +
      breath * 0.55 +
      rootEase * 1.15 +
      (isAiming ? 1.55 : isHurt ? 1.0 + hurtBrace * 0.3 : 0);
    const bodyRock =
      Math.sin(gait) * 0.038 * walkAmt +
      rootEase * 0.045 +
      (isHurt ? -0.08 : isAiming ? 0.055 : isDizzy ? Math.sin(t * 3.6) * 0.075 : 0);
    const earFlick = isHurt
      ? -0.48 + Math.sin(t * 20) * 0.09
      : isAiming
      ? 0.26 + Math.sin(t * 9) * 0.04
      : isHappy
      ? 0.16 + Math.sin(t * 11) * 0.14
      : Math.sin(gait - 0.65) * 0.16 * walkAmt +
        Math.sin(t * 3.6) * 0.05 +
        rootEase * Math.sin(t * 12) * 0.11;
    const tailWag =
      Math.sin(t * (isHappy ? 13.5 : isHurt ? 18 : 6.0 + walkAmt * 4.5 + rootEase * 3.5)) *
      (0.24 + walkAmt * 0.13 + rootEase * 0.12);
    const snoutTwitch =
      rootEase * Math.sin(t * 15.5) * 0.95 +
      (1 - rootEase) * Math.sin(t * 4.2) * 0.28 +
      (isAiming ? Math.sin(t * 11) * 0.38 : 0);
    const pigEdge = '#4a231d';

    // Grounded shadow
    const airK = Math.max(0.68, 1 - (trotBounce + happyLift) / 22);
    ctx.fillStyle = `rgba(18, 22, 32, ${(0.27 * airK).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 2.0 * scale, 22.5 * airK * scale, 4.9 * airK * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dirt dust during stride
    if (walkAmt > 0.35 && !isHurt) {
      const dustPhase = (t * 4.2) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - dustPhase) * 0.34;
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.arc(-facing * (14 + dustPhase * 10) * scale, (-1.8 - dustPhase * 5) * scale, (1.8 + dustPhase * 2.0) * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.scale(facing * scale, scale);
    ctx.rotate(slope * facing * 0.45 + bodyRock);

    // Articulated 2-segment hog leg with tapered lower shank & cloven hoof
    const drawHogLeg = (lx: number, phaseOffset: number, isBack: boolean) => {
      const swing = isHurt
        ? -0.22 + Math.sin(t * 20 + phaseOffset) * 0.12
        : Math.sin(gait + phaseOffset) * 0.42 * walkAmt;
      const kneeBend = Math.max(0, Math.cos(gait + phaseOffset)) * 0.38 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phaseOffset)) * 2.8 * walkAmt;
      ctx.save();
      ctx.translate(lx, -11.4 + bodyY * 0.55 - lift * 0.4);
      ctx.rotate(swing);
      const upperG = ctx.createLinearGradient(-3, 0, 3, 6.8);
      upperG.addColorStop(0, isBack ? '#c47b72' : '#e6a39a');
      upperG.addColorStop(1, isBack ? '#995750' : '#c67d75');
      ctx.fillStyle = upperG;
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-3.4, -0.5);
      ctx.lineTo(3.2, -0.5);
      ctx.lineTo(2.2, 6.4);
      ctx.lineTo(-2.4, 6.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.translate(0, 5.8);
      ctx.rotate(-kneeBend);
      ctx.fillStyle = isBack ? '#9e5c54' : '#cc847b';
      ctx.beginPath();
      ctx.roundRect(-2.1, -0.5, 4.2, 4.6, 1.5);
      ctx.fill();
      ctx.stroke();

      // Cloven dark keratin hoof
      ctx.fillStyle = '#2e1a14';
      ctx.beginPath();
      ctx.moveTo(-2.3, 3.3);
      ctx.lineTo(2.5, 3.3);
      ctx.lineTo(2.9, 6.0);
      ctx.lineTo(-2.1, 6.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawHogLeg(-10.8, 0, true);
    drawHogLeg(7.4, Math.PI, true);

    // Tapered curled pig tail with natural tuft tip
    ctx.save();
    ctx.translate(-17.2, -16.8 + bodyY);
    ctx.rotate(tailWag);
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-5.5, -1.2, -7.8, -6.5, -4.4, -7.4);
    ctx.bezierCurveTo(-2.0, -7.6, -2.6, -3.4, -5.8, -4.0);
    ctx.stroke();
    ctx.strokeStyle = '#e6a39a';
    ctx.lineWidth = 1.55;
    ctx.stroke();
    ctx.restore();

    // Sculpted anatomical hog torso (curved spine, muscular shoulder, natural warm peach-ochre hide)
    const bodyG = ctx.createLinearGradient(-4, -29 + bodyY, 2, -6 + bodyY);
    bodyG.addColorStop(0, '#f3c5bc');
    bodyG.addColorStop(0.32, '#e39e94');
    bodyG.addColorStop(0.76, '#c2776e');
    bodyG.addColorStop(1, '#96524b');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-17.8, -14.8 + bodyY);
    ctx.bezierCurveTo(-18.2, -23.4 + bodyY, -9.5, -27.8 + bodyY, 2.2, -27.2 + bodyY);
    ctx.bezierCurveTo(10.8, -26.8 + bodyY, 15.8, -22.2 + bodyY, 15.5, -14.2 + bodyY);
    ctx.bezierCurveTo(15.2, -7.8 + bodyY, 8.6, -6.2 + bodyY, -1.8, -6.6 + bodyY);
    ctx.bezierCurveTo(-11.4, -7.0 + bodyY, -17.4, -9.2 + bodyY, -17.8, -14.8 + bodyY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle sunlit dorsal highlight & flank shadow modeling
    ctx.fillStyle = 'rgba(255, 245, 238, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-2.5, -23.6 + bodyY, 10.2, 2.8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(130, 56, 48, 0.2)';
    ctx.beginPath();
    ctx.ellipse(-9.5, -12.8 + bodyY, 6.2, 3.6, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Front legs
    drawHogLeg(-6.8, Math.PI, false);
    drawHogLeg(10.0, 0, false);

    // Crafted leather field collar (subtle brass buckle, realistic strap)
    ctx.strokeStyle = '#3b1d10';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(6.8, -25.6 + bodyY);
    ctx.quadraticCurveTo(10.6, -18.6 + bodyY, 7.8, -10.2 + bodyY);
    ctx.stroke();
    ctx.strokeStyle = '#8c4b23';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Anatomical Hog Head (sloped forehead flowing into a true rooting snout — secondary lag on gait & smooth rooting dip)
    ctx.save();
    const headTilt =
      Math.sin(gait - 0.55) * 0.036 * walkAmt +
      (isHappy
        ? -0.16 + Math.sin(t * 7.4) * 0.05
        : isHurt
        ? -0.18 + Math.sin(t * 16) * 0.04
        : isAiming
        ? 0.15
        : isDizzy
        ? Math.sin(t * 3.8) * 0.16
        : rootEase * (0.21 + Math.sin(t * 11.5) * 0.055) + Math.sin(t * 1.9) * 0.025);
    ctx.translate(12.2 + rootEase * 0.8, -20.8 + bodyY * 0.92 + rootEase * 1.2);
    ctx.rotate(headTilt);

    // Far pointed-leaf ear
    ctx.save();
    ctx.translate(-0.8, -7.8);
    ctx.rotate(-0.24 - earFlick * 0.72);
    ctx.fillStyle = '#c47971';
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-1.8, 1.5);
    ctx.quadraticCurveTo(0.8, -6.2, 5.4, -4.8);
    ctx.quadraticCurveTo(4.2, 1.8, -1.8, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted hog cranium + tapered snout profile
    const headG = ctx.createLinearGradient(-6, -9, 14, 7);
    headG.addColorStop(0, '#f3c5bc');
    headG.addColorStop(0.45, '#e39e94');
    headG.addColorStop(0.85, '#c2756c');
    headG.addColorStop(1, '#9c564f');
    ctx.fillStyle = headG;
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6.8, -4.8);
    ctx.bezierCurveTo(-4.8, -10.6, 2.8, -10.4, 7.6, -5.6);
    ctx.lineTo(15.2, -2.4 + snoutTwitch * 0.48);
    ctx.quadraticCurveTo(16.8, 1.4 + snoutTwitch * 0.48, 14.4, 4.6 + snoutTwitch * 0.48);
    ctx.lineTo(6.2, 7.2);
    ctx.bezierCurveTo(-1.2, 8.6, -8.2, 4.4, -6.8, -4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Near angled ear (pivots naturally forward when alert/aiming, back when startled)
    ctx.save();
    ctx.translate(-4.6, -6.4);
    ctx.rotate(0.28 + earFlick);
    const earG = ctx.createLinearGradient(-4, -5, 4, 4);
    earG.addColorStop(0, '#f2c1b8');
    earG.addColorStop(1, '#ba6f67');
    ctx.fillStyle = earG;
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0.6, 1.6);
    ctx.bezierCurveTo(-5.8, -1.2, -6.6, -7.2, 0.8, -6.8);
    ctx.bezierCurveTo(4.2, -5.4, 4.0, 0.6, 0.6, 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a85b55';
    ctx.beginPath();
    ctx.ellipse(-1.4, -2.6, 2.0, 1.3, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Anatomical flat rooting snout disc with flaring nostrils
    const nostrilFlare = isHurt ? 0.35 : isAiming ? 0.25 : rootEase * Math.abs(Math.sin(t * 15.5)) * 0.28;
    const snoutG = ctx.createRadialGradient(15.4, 0.2 + snoutTwitch * 0.52, 0.8, 15.2, 1.2 + snoutTwitch * 0.52, 5.2);
    snoutG.addColorStop(0, '#f5bcb4');
    snoutG.addColorStop(0.65, '#d17b74');
    snoutG.addColorStop(1, '#994842');
    ctx.fillStyle = snoutG;
    ctx.strokeStyle = pigEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(15.0, 1.2 + snoutTwitch * 0.52, 3.6 + nostrilFlare * 0.5, 4.1 + nostrilFlare * 0.4, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#471a18';
    ctx.beginPath();
    ctx.ellipse(14.1, 0.9 + snoutTwitch * 0.52, 0.85 + nostrilFlare * 0.4, 1.25 + nostrilFlare * 0.85, -0.08, 0, Math.PI * 2);
    ctx.ellipse(16.2, 1.3 + snoutTwitch * 0.52, 0.85 + nostrilFlare * 0.4, 1.25 + nostrilFlare * 0.85, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Cinematic warm breath mist when rooting or focusing on a shot
    drawBreathPlume(
      18.6,
      1.8 + snoutTwitch * 0.4,
      1,
      -0.42,
      isAiming ? 2.1 : 1.7,
      6.4,
      isAiming ? 0.85 : rootEase * 0.72
    );

    // Authentic Natural Porcine Eye (smooth organic eyelid closure + live saccade gaze + content/intense brows)
    const baseEyeRy = isDizzy ? 1.15 : isHappy ? 1.15 : isAiming ? 1.38 : isHurt ? 2.48 : 1.98;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2.7, -2.5);
      ctx.quadraticCurveTo(4.8, isHappy ? -3.3 : -1.9, 6.7, -2.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f5ebe0';
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(4.8, -2.4, 2.38, openRy, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const px = 5.15 + gaze.gx * 0.85;
      const py = -2.4 + gaze.gy * 0.55;
      ctx.fillStyle = '#4a2614';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.52, openRy * 0.84), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#120a06';
      ctx.beginPath();
      ctx.arc(px + 0.12, py, Math.min(0.84, openRy * 0.52), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.arc(px - 0.55, py - Math.min(0.6, openRy * 0.35), 0.52, 0, Math.PI * 2);
      ctx.fill();

      // Natural expressive eyelid ridge
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = isAiming ? 1.75 : 1.25;
      ctx.beginPath();
      if (isAiming) {
        ctx.moveTo(1.9, -5.3);
        ctx.lineTo(7.5, -3.5);
      } else if (isDizzy) {
        ctx.moveTo(2.2, -3.7);
        ctx.lineTo(7.4, -3.1);
      } else if (isHappy) {
        ctx.moveTo(2.3, -4.0);
        ctx.quadraticCurveTo(4.8, -5.5, 7.2, -3.8);
      } else {
        ctx.moveTo(2.4, -4.4 + blinkAmt * 1.4);
        ctx.quadraticCurveTo(4.8, -5.2 + blinkAmt * 1.8, 7.1, -4.0 + blinkAmt * 1.4);
      }
      ctx.stroke();
    }

    // Natural hog jaw line (startled squeal on hurt, contented rooting/smile otherwise)
    if (isHurt) {
      ctx.fillStyle = '#6b1d22';
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(6.2, 4.6);
      ctx.quadraticCurveTo(10.4, 5.2, 12.6, 3.8);
      ctx.quadraticCurveTo(10.2, 8.2, 6.2, 6.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = pigEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(5.6, 5.2);
      ctx.quadraticCurveTo(
        9.8,
        isHappy ? 6.5 : 5.3 + rootEase * 0.45,
        13.1,
        isHappy ? 3.5 : 4.2 + snoutTwitch * 0.25
      );
      ctx.stroke();
    }
    ctx.restore();
    drawPetCollarAndPendant(4.6, -24.5 + bodyY, 9.8, -19.2 + bodyY, 11.8, -12.8 + bodyY, 11.8, -12.6 + bodyY, 0.95, '#be123c', 2.8);
    if (isFrozenMood) drawPetFrostCrystal(10, -34, 4.0);
  } else if (petId === 'spider') {
    // ARANHA (Terrestre) — Sculpted forest tarantula with 3-joint articulated legs, velvety chitin, ambush crouch & authentic arachnid threat posture.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const stalkEase = computeIdleGesture(7.0, 0.34, 1.2);
    const gaze = computeEyeSaccade(2.3);

    const gait = t * (isHappy ? 13.5 : 11.8);
    const scurryBob = Math.sin(gait * 2) * 0.95 * walkAmt;
    const threatRear = isHurt ? -0.22 : 0;
    const aimCrouch = isAiming ? 2.8 : stalkEase * 1.9;
    const idleBob =
      Math.sin(t * 2.85) * (0.68 - walkAmt * 0.3) +
      scurryBob +
      aimCrouch +
      (isDizzy ? 1.8 : 0);
    const abdPulse = 1 + Math.sin(t * 2.85 - 0.5) * 0.032;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(14, 14, 18, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 2.0 * scale, 26.5 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * facing * 0.5 +
        Math.sin(gait) * 0.025 * walkAmt +
        threatRear +
        stalkEase * 0.055 +
        (isDizzy ? Math.sin(t * 4.2) * 0.08 : 0)
    );

    const spEdge = '#090808';

    // Subtle gossamer silk trail glinting behind spinnerets while scurrying
    if (walkAmt > 0.25 && !isHurt) {
      ctx.save();
      ctx.strokeStyle = `rgba(226, 232, 240, ${(0.28 * walkAmt).toFixed(2)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-22.5, -14.8 + idleBob);
      ctx.quadraticCurveTo(-29.5, -8.5 + Math.sin(t * 6) * 1.4, -34.0, -1.0);
      ctx.stroke();
      ctx.restore();
    }

    // Articulated 3-part arachnid legs (femur -> patella/tibia -> tarsus claw tip)
    const drawSpiderLeg = (
      sx: number,
      sy: number,
      baseKx: number,
      baseKy: number,
      baseFx: number,
      baseFy: number,
      phase: number,
      isBack: boolean,
      isThreatLeg = false
    ) => {
      let kx = baseKx;
      let ky = baseKy;
      let fx = baseFx;
      let fy = baseFy;

      if (isThreatLeg && (isHurt || isAiming)) {
        const wave = Math.sin(t * (isHurt ? 16 : 9) + phase) * (isHurt ? 3.8 : 1.6);
        kx = baseKx + 1.5;
        ky = baseKy - (isHurt ? 8.5 : 4.2) + wave * 0.45;
        fx = baseFx + (isHurt ? 2.5 : 3.2);
        fy = baseFy - (isHurt ? 15.5 : 7.5) + wave;
      } else {
        const stride = Math.sin(gait + phase) * 4.4 * walkAmt;
        const lift = Math.max(0, Math.cos(gait + phase)) * 4.6 * walkAmt;
        const idleMicro = Math.sin(t * 2.4 + phase) * 0.5 * (1 - walkAmt);
        kx = baseKx + stride * 0.52;
        ky = baseKy - lift * 0.68 + idleMicro;
        fx = baseFx + stride;
        fy = baseFy - lift;
      }
      const midX = kx + (fx - kx) * 0.65;
      const midY = ky + (fy - ky) * 0.52 - 1.2;

      ctx.strokeStyle = spEdge;
      ctx.lineWidth = isBack ? 4.1 : 4.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(kx, ky);
      ctx.lineTo(midX, midY);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      const legGrad = ctx.createLinearGradient(sx, sy, fx, fy);
      legGrad.addColorStop(0, isBack ? '#292524' : '#44403c');
      legGrad.addColorStop(0.52, isBack ? '#1c1917' : '#2c2725');
      legGrad.addColorStop(1, '#0c0a09');
      ctx.strokeStyle = legGrad;
      ctx.lineWidth = isBack ? 2.0 : 2.4;
      ctx.stroke();

      // Natural metallic-russet patella knee band
      ctx.fillStyle = isBack ? '#78350f' : '#c26d18';
      ctx.beginPath();
      ctx.ellipse(kx, ky, isBack ? 1.3 : 1.65, isBack ? 1.0 : 1.25, 0.25, 0, Math.PI * 2);
      ctx.fill();
    };

    // Back 4 legs
    drawSpiderLeg(-4, -11.5 + idleBob, -19.5, -23.0, -26.5, 0.4, 0, true);
    drawSpiderLeg(-1, -11.5 + idleBob, -11.5, -24.8, -16.8, -0.5, Math.PI, true);
    drawSpiderLeg(4, -11.5 + idleBob, 14.8, -23.8, 21.5, -0.5, Math.PI, true);
    drawSpiderLeg(7, -11.5 + idleBob, 21.2, -20.5, 27.0, 0.4, 0, true, true);

    // Sculpted velvety tarantula abdomen with realistic breathing expansion & dorsal crimson chevron
    const abdG = ctx.createRadialGradient(-11.5, -22.5 + idleBob, 1.8, -9.5, -17.2 + idleBob, 15.2);
    abdG.addColorStop(0, '#4a4542');
    abdG.addColorStop(0.4, '#24201e');
    abdG.addColorStop(0.84, '#131110');
    abdG.addColorStop(1, '#080707');
    ctx.fillStyle = abdG;
    ctx.strokeStyle = spEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(-10.2, -17.4 + idleBob, 13.4 * abdPulse, 10.6 / Math.sqrt(abdPulse), -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle velvety rim sheen + anatomical widow chevron
    ctx.fillStyle = 'rgba(214, 211, 209, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-13.4, -22.6 + idleBob, 5.4, 2.0, -0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isAiming || isHurt ? '#dc2626' : '#b91c1c';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-13.6, -19.8 + idleBob);
    ctx.lineTo(-10.2, -17.0 + idleBob);
    ctx.lineTo(-6.8, -19.8 + idleBob);
    ctx.lineTo(-10.2, -13.6 + idleBob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted cephalothorax (carapace shield)
    const headG = ctx.createRadialGradient(7.2, -16.8 + idleBob, 1.4, 6.6, -13.2 + idleBob, 10.8);
    headG.addColorStop(0, '#57534e');
    headG.addColorStop(0.5, '#292524');
    headG.addColorStop(1, '#0c0a09');
    ctx.fillStyle = headG;
    ctx.strokeStyle = spEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(6.8, -13.2 + idleBob, 9.8, 7.8, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front 4 legs
    drawSpiderLeg(-3, -10.5 + idleBob, -14.8, -20.2, -21.5, 1.2, Math.PI, false);
    drawSpiderLeg(1.5, -10.5 + idleBob, -6.2, -20.0, -9.8, 1.5, 0, false);
    drawSpiderLeg(6, -10.5 + idleBob, 13.8, -19.2, 16.5, 1.5, 0, false);
    drawSpiderLeg(9.5, -10.5 + idleBob, 20.4, -16.8, 24.0, 1.2, Math.PI, false, true);

    // Authentic arachnid ocelli cluster (glossy obsidian lenses with live predator glint saccades)
    const drawSpEye = (ex: number, ey: number, r: number, primary: boolean) => {
      const effR = (isAiming || stalkEase > 0.4) && primary ? r * 1.08 : isDizzy ? r * 0.85 : r;
      const eg = ctx.createRadialGradient(ex - effR * 0.25, ey - effR * 0.28, 0.15, ex, ey, effR);
      eg.addColorStop(0, primary ? '#57534e' : '#44403c');
      eg.addColorStop(0.55, '#181412');
      eg.addColorStop(1, '#050505');
      ctx.fillStyle = eg;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(ex, ey, effR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (primary) {
        const threatPulse = 0.72 + 0.28 * Math.sin(t * 7.5);
        ctx.strokeStyle = isHurt
          ? `rgba(248, 113, 113, ${(0.9 * threatPulse).toFixed(2)})`
          : isAiming || stalkEase > 0.35
          ? `rgba(251, 191, 36, ${(0.95 * threatPulse).toFixed(2)})`
          : 'rgba(217, 119, 6, 0.68)';
        ctx.lineWidth = 0.88;
        ctx.beginPath();
        ctx.arc(ex, ey, effR * 0.82, 0.22, Math.PI * 0.94);
        ctx.stroke();
      }
      ctx.fillStyle = isDizzy ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(
        ex - effR * 0.28 + gaze.gx * effR * 0.26,
        ey - effR * 0.32 + gaze.gy * effR * 0.22,
        effR * 0.31,
        0,
        Math.PI * 2
      );
      ctx.fill();
    };
    drawSpEye(8.2, -14.2 + idleBob, 2.4, true);
    drawSpEye(13.2, -14.2 + idleBob, 2.2, true);
    drawSpEye(5.0, -16.8 + idleBob, 1.3, false);
    drawSpEye(11.0, -17.2 + idleBob, 1.25, false);
    drawSpEye(15.2, -16.6 + idleBob, 1.05, false);
    drawSpEye(3.2, -14.8 + idleBob, 0.95, false);

    // Chitinous predator brow shadow when stalking / aiming / threatened
    if (isAiming || isHurt || stalkEase > 0.25) {
      ctx.save();
      ctx.globalAlpha = isAiming || isHurt ? 1 : stalkEase;
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(5.2, -17.4 + idleBob);
      ctx.lineTo(10.6, -15.7 + idleBob);
      ctx.moveTo(15.8, -17.4 + idleBob);
      ctx.lineTo(11.2, -15.7 + idleBob);
      ctx.stroke();
      ctx.restore();
    }

    // Articulated furry pedipalps (grooming/tapping rhythm during ambush idle & defensive flare)
    const palpSpeed = isHurt ? 18 : isHappy ? 12 : stalkEase > 0.25 ? 14.5 : 6.2;
    const palpAmp = isHurt ? 1.7 : isHappy ? 1.25 : 0.72 + stalkEase * 0.78;
    const palpWiggle = Math.sin(t * palpSpeed) * palpAmp;
    ctx.strokeStyle = spEdge;
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(6.4, -9.2 + idleBob);
    ctx.quadraticCurveTo(4.0, -6.0 + idleBob + palpWiggle, 6.4, -4.5 + idleBob + palpWiggle);
    ctx.moveTo(14.6, -9.2 + idleBob);
    ctx.quadraticCurveTo(17.2, -6.0 + idleBob - palpWiggle, 14.8, -4.5 + idleBob - palpWiggle);
    ctx.stroke();
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 1.35;
    ctx.stroke();

    const fangExtend = isHurt || isAiming ? 1.45 : stalkEase * 0.95;
    ctx.fillStyle = '#e7e5e4';
    ctx.strokeStyle = spEdge;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(8.5, -8.8 + idleBob);
    ctx.lineTo(9.7, -4.7 + idleBob + fangExtend);
    ctx.lineTo(10.8, -8.8 + idleBob);
    ctx.moveTo(11.6, -8.8 + idleBob);
    ctx.lineTo(12.8, -4.9 + idleBob + fangExtend);
    ctx.lineTo(13.9, -8.8 + idleBob);
    ctx.fill();
    ctx.stroke();
    // Subtle translucent venom bead glint at fang tips when aiming or stalking
    if (isAiming || isHurt || stalkEase > 0.45) {
      const vgAlpha = isAiming || isHurt ? 0.85 : stalkEase * 0.75;
      ctx.fillStyle = `rgba(163, 230, 53, ${vgAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(9.7, -4.4 + idleBob + fangExtend, 0.85, 0, Math.PI * 2);
      ctx.arc(12.8, -4.6 + idleBob + fangExtend, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPetCollarAndPendant(1.2, -17.8 + idleBob, 3.6, -13.4 + idleBob, 2.8, -8.8 + idleBob, 4.2, -9.2 + idleBob, 0.85, '#b91c1c', 2.2);
    if (isFrozenMood) drawPetFrostCrystal(10, -28 + idleBob, 4.0);
  } else if (petId === 'bat') {
    // MORCEGO (Voador) — Sculpted nocturnal flying-fox with cinematic asymmetric wingbeats, independent radar ears & echolocation pulses.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const sonarEase = isAiming ? 1 : computeIdleGesture(5.6, 0.34, 0.85);
    const blinkAmt = computeOrganicBlink(4.2, 0.9);
    const gaze = computeEyeSaccade(3.4);

    const flapSpeed = isHurt ? 15.2 : isHappy ? 12.0 : isAiming ? 10.2 : 8.4;
    const cycle = t * flapSpeed;
    const innerFlap = computeWingCycle(cycle);
    const outerLag = computeWingCycle(cycle - 0.88);
    const liftBob =
      Math.sin(cycle - 1.18) * (isHappy ? 4.8 : 3.6) +
      Math.sin(t * 2.25) * 3.1 -
      (isHappy ? 4.8 : 0);
    // Independent stereo radar-ear sweeping during echolocation
    const leftEarRadar =
      Math.sin(cycle - 0.65) * 0.08 +
      Math.sin(t * (sonarEase > 0.2 ? 9.5 : 4.2)) * (0.05 + sonarEase * 0.14);
    const rightEarRadar =
      Math.sin(cycle - 0.55) * 0.08 +
      Math.cos(t * (sonarEase > 0.2 ? 10.8 : 3.9)) * (0.05 + sonarEase * 0.15);
    const batEdge = '#120d0b';

    // Hovering shadow
    ctx.fillStyle = 'rgba(18, 16, 15, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 2.2 * scale, (14.5 - liftBob * 0.25) * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const bankTilt = isHurt
      ? Math.sin(t * 14) * 0.34
      : isDizzy
      ? Math.sin(t * 4.5) * 0.26
      : isAiming
      ? 0.16
      : isHappy
      ? Math.sin(t * 5.6) * 0.12
      : 0;
    ctx.translate(0, (-37 + liftBob) * scale);
    ctx.scale(facing * scale, scale);
    ctx.rotate(bankAngle * facing + innerFlap * 0.042 + bankTilt);

    // 2-segment articulated nocturnal bat wing with realistic billowing membranes & subtle downstroke air wake
    const drawArticulatedBatWing = (side: -1 | 1, depthBias: number) => {
      const innerAng = -0.22 + innerFlap * 0.70 + depthBias * 0.12;
      const outerFlex = -0.24 + outerLag * 0.58;
      const billow = innerFlap * 2.8;

      const elbowX = Math.cos(innerAng) * 15.0;
      const elbowY = Math.sin(innerAng) * 15.0 - 2.2;
      const tipAng = innerAng + outerFlex;
      const tipX = elbowX + Math.cos(tipAng - 0.18) * 18.6;
      const tipY = elbowY + Math.sin(tipAng - 0.18) * 18.6;
      const midRibX = elbowX + Math.cos(tipAng + 0.32) * 15.4;
      const midRibY = elbowY + Math.sin(tipAng + 0.32) * 15.4 + billow * 0.58;
      const lowRibX = elbowX + Math.cos(tipAng + 0.92) * 12.2;
      const lowRibY = elbowY + Math.sin(tipAng + 0.92) * 12.2 + billow * 0.72;

      ctx.save();
      ctx.translate(side * 5.6, -1.8);
      ctx.scale(side, 1);

      // Subtle aerodynamic airflow curl on power downstroke
      if (depthBias > 0 && innerFlap > 0.25) {
        ctx.save();
        ctx.strokeStyle = `rgba(226, 232, 240, ${((innerFlap - 0.25) * 0.26).toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(tipX - 3, tipY - 4);
        ctx.quadraticCurveTo(tipX + 3, tipY - 10, tipX - 5, tipY - 14);
        ctx.stroke();
        ctx.restore();
      }

      const wg = ctx.createLinearGradient(0, -12, tipX, lowRibY + 6);
      wg.addColorStop(0, depthBias < 0 ? '#2b221e' : '#4a3b34');
      wg.addColorStop(0.5, depthBias < 0 ? '#211916' : '#382b25');
      wg.addColorStop(0.86, depthBias < 0 ? '#181210' : '#261d19');
      wg.addColorStop(1, '#120d0c');
      ctx.fillStyle = wg;
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.4;

      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.quadraticCurveTo(elbowX * 0.5, elbowY * 0.5 - 2.2, elbowX, elbowY);
      ctx.quadraticCurveTo((elbowX + tipX) * 0.5, (elbowY + tipY) * 0.5 - 2.4, tipX, tipY);
      ctx.quadraticCurveTo((tipX + midRibX) * 0.5 - 1.8, (tipY + midRibY) * 0.5 - 1.8 - billow * 0.35, midRibX, midRibY);
      ctx.quadraticCurveTo((midRibX + lowRibX) * 0.5 - 1.4, (midRibY + lowRibY) * 0.5 - 2.2 - billow * 0.3, lowRibX, lowRibY);
      ctx.quadraticCurveTo((lowRibX + 0.5) * 0.5, (lowRibY + 6.4) * 0.5 - 3.0 - billow * 0.2, 0.5, 6.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Phalanges ribs
      ctx.strokeStyle = depthBias < 0 ? 'rgba(130, 108, 96, 0.34)' : 'rgba(176, 146, 130, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(elbowX, elbowY);
      ctx.lineTo(midRibX, midRibY);
      ctx.moveTo(elbowX, elbowY);
      ctx.lineTo(lowRibX, lowRibY);
      ctx.stroke();

      ctx.strokeStyle = depthBias < 0 ? 'rgba(145, 122, 110, 0.4)' : 'rgba(194, 166, 148, 0.58)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1.2, -2.4);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(tipX * 0.93, tipY * 0.93);
      ctx.stroke();

      // Wing-thumb claw
      ctx.fillStyle = '#e7e5e4';
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(elbowX - 1.0, elbowY);
      ctx.lineTo(elbowX + 0.5, elbowY - 3.6);
      ctx.lineTo(elbowX + 1.7, elbowY + 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawArticulatedBatWing(-1, -1);

    // Tucked clawed feet with subtle flight-bob sway
    const footSway = Math.sin(cycle - 1.4) * 0.8;
    ctx.strokeStyle = batEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2.8, 9.2);
    ctx.lineTo(-3.8 + footSway, 12.5);
    ctx.moveTo(2.8, 9.2);
    ctx.lineTo(3.8 + footSway, 12.5);
    ctx.stroke();

    // Tall sculpted independent radar ears
    [
      [-6.2, -10.8, -0.32 - leftEarRadar],
      [6.0, -10.8, 0.32 + rightEarRadar],
    ].forEach(([ex, ey, er]) => {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(er);
      const earOuterG = ctx.createLinearGradient(-4, -11, 4, 4);
      earOuterG.addColorStop(0, '#5c463c');
      earOuterG.addColorStop(1, '#231a16');
      ctx.fillStyle = earOuterG;
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4.0, 4.2);
      ctx.quadraticCurveTo(-2.6, -5.2, 0, -11.4);
      ctx.quadraticCurveTo(2.6, -5.2, 4.0, 4.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const earInG = ctx.createLinearGradient(0, -7, 0, 3);
      earInG.addColorStop(0, '#b0847b');
      earInG.addColorStop(1, '#754d46');
      ctx.fillStyle = earInG;
      ctx.beginPath();
      ctx.moveTo(-1.9, 2.8);
      ctx.lineTo(0, -6.8);
      ctx.lineTo(1.9, 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Sculpted nocturnal bat torso & tapered chest
    const bBodyG = ctx.createRadialGradient(2.0, -4.8, 1.8, 0, 0, 14.0);
    bBodyG.addColorStop(0, '#6e5549');
    bBodyG.addColorStop(0.45, '#3e2f29');
    bBodyG.addColorStop(0.84, '#231a16');
    bBodyG.addColorStop(1, '#140f0d');
    ctx.fillStyle = bBodyG;
    ctx.strokeStyle = batEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-8.8, -5.8);
    ctx.bezierCurveTo(-8.2, -12.6, 8.2, -12.6, 9.2, -5.2);
    ctx.bezierCurveTo(10.2, 1.8, 7.6, 9.4, 0.2, 10.6);
    ctx.bezierCurveTo(-7.2, 9.4, -9.8, 1.8, -8.8, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft tawny-gray chest collar fur
    ctx.fillStyle = '#7c655a';
    ctx.beginPath();
    ctx.moveTo(-5.0, 3.8);
    ctx.quadraticCurveTo(0.8, 9.4, 6.2, 3.6);
    ctx.quadraticCurveTo(0.8, 1.8, -5.0, 3.8);
    ctx.closePath();
    ctx.fill();

    // Focused Nocturnal Amber Eyes (smooth organic blink, pupil dilation during sonar, live saccade gaze)
    [
      [-2.2, -3.4],
      [5.2, -3.4],
    ].forEach(([ex, ey]) => {
      const baseRy = isDizzy ? 1.15 : isHappy ? 1.45 : isAiming ? 1.52 : isHurt ? 2.65 : 2.25;
      const openRy = baseRy * Math.max(0.08, 1 - blinkAmt * 0.94);
      if (blinkAmt > 0.84) {
        ctx.strokeStyle = '#d6a45b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - 2.3, ey);
        ctx.quadraticCurveTo(ex, ey + (isHappy ? -0.9 : 0.6), ex + 2.3, ey);
        ctx.stroke();
        return;
      }
      const rx = 2.45;
      const eg = ctx.createRadialGradient(ex - 0.4, ey - 0.4, 0.25, ex, ey, rx * 1.15);
      eg.addColorStop(0, '#fef3c7');
      eg.addColorStop(0.55, '#f59e0b');
      eg.addColorStop(1, '#78350f');
      ctx.fillStyle = eg;
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, openRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const pupilR = Math.min(1.25 + sonarEase * 0.22, openRy * 0.68);
      const px = ex + 0.3 + gaze.gx * 0.72;
      const py = ey + gaze.gy * 0.48;
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(px, py, pupilR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.55, py - Math.min(0.68, openRy * 0.36), 0.6, 0, Math.PI * 2);
      ctx.fill();
    });

    if (isAiming || isHurt || sonarEase > 0.3) {
      ctx.save();
      ctx.globalAlpha = isAiming || isHurt ? 1 : sonarEase * 0.8;
      ctx.strokeStyle = '#a8968a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4.8, -6.8);
      ctx.lineTo(0.6, -4.9);
      ctx.moveTo(8.0, -6.8);
      ctx.lineTo(2.8, -4.9);
      ctx.stroke();
      ctx.restore();
    }

    // Refined bat leaf-nose (twitches gently with sonar clicks)
    const noseTwitch = sonarEase * Math.sin(t * 16) * 0.4;
    ctx.fillStyle = '#a36f68';
    ctx.strokeStyle = batEdge;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0.4, 0.2 + noseTwitch);
    ctx.lineTo(1.8, -1.9 + noseTwitch);
    ctx.lineTo(3.2, 0.2 + noseTwitch);
    ctx.quadraticCurveTo(1.8, 0.9 + noseTwitch, 0.4, 0.2 + noseTwitch);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Authentic bat mouth (echolocation chirp + dual concentric sonar waves / defensive snarl)
    if (sonarEase > 0.22) {
      const chirpOpen = 1.2 + Math.abs(Math.sin(t * 9.5)) * 1.15 * sonarEase;
      ctx.fillStyle = '#3f0c18';
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(1.8, 3.0, 2.0, chirpOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let w = 0; w < 2; w++) {
        const pingP = (t * 1.9 + w * 0.5) % 1;
        const alpha = Math.sin(pingP * Math.PI) * 0.65 * sonarEase;
        ctx.save();
        ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(8.5 + pingP * 10.0, 2.2, 3.8 + pingP * 6.0, -0.68, 0.68);
        ctx.stroke();
        ctx.restore();
      }
    } else if (isHurt) {
      ctx.fillStyle = '#4c0519';
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(1.8, 3.1, 3.1, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-0.4, 2.0);
      ctx.lineTo(0.4, 4.4);
      ctx.lineTo(1.1, 2.0);
      ctx.moveTo(2.5, 2.0);
      ctx.lineTo(3.3, 4.4);
      ctx.lineTo(4.0, 2.0);
      ctx.fill();
    } else {
      ctx.strokeStyle = batEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-1.8, 2.5);
      ctx.quadraticCurveTo(1.8, isHappy ? 4.4 : 3.4, 5.4, 2.4);
      ctx.stroke();
      ctx.fillStyle = '#f5f5f4';
      ctx.beginPath();
      ctx.moveTo(-0.6, 2.7);
      ctx.lineTo(0.1, 4.6);
      ctx.lineTo(0.8, 2.9);
      ctx.moveTo(2.8, 2.9);
      ctx.lineTo(3.5, 4.6);
      ctx.lineTo(4.2, 2.7);
      ctx.fill();
    }
    drawPetCollarAndPendant(-4.6, 3.6, 0.3, 5.6, 5.0, 3.6, 0.5, 5.7, 0.85, '#7c3aed', 2.2);
    if (isFrozenMood) drawPetFrostCrystal(2, -19, 3.8);

    drawArticulatedBatWing(1, 1);
  } else if (petId === 'scorpion') {
    // ESCORPIÃO (Raro · Terrestre) — Sculpted desert emperor scorpion with armored tergite plates, alternating snapping chelae & strike-ready metasoma tail.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const threatEase = computeIdleGesture(6.2, 0.35, 1.6);
    const gaze = computeEyeSaccade(4.1);
    const gait = t * (isHappy ? 14.0 : 12.2);
    const scuttleBob = Math.abs(Math.sin(gait)) * 1.6 * walkAmt;
    const breath = Math.sin(t * 3.0) * 0.52;
    const bodyY = -scuttleBob + breath * 0.42 + (isAiming ? 2.1 : isHurt ? -1.4 : threatEase * 1.2);
    const inkEdge = '#220e04';

    ctx.fillStyle = 'rgba(18, 20, 30, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 1.8 * scale, 24.5 * scale, 4.9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.48 * facing +
        bankAngle * facing +
        Math.sin(gait) * 0.022 * walkAmt +
        (isHurt ? -0.07 : isDizzy ? Math.sin(t * 4.5) * 0.07 : 0)
    );
    ctx.translate(0, bodyY);

    // 4 pairs of articulated jointed arachnid legs
    const drawScorpLeg = (bx: number, sideSign: number, phase: number, back: boolean) => {
      const lift = Math.max(0, Math.sin(gait + phase)) * 4.2 * walkAmt;
      const swing = Math.cos(gait + phase) * 3.6 * walkAmt;
      const kx = bx + swing * 0.48 + sideSign * 4.5;
      const ky = -13.6 - lift * 0.5;
      const fx = bx + swing + sideSign * 8.2;
      const fy = -0.4 - lift;

      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = back ? 3.8 : 4.2;
      ctx.beginPath();
      ctx.moveTo(bx, -8.8);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      ctx.strokeStyle = back ? '#6b2e0c' : '#b85c1b';
      ctx.lineWidth = back ? 1.8 : 2.2;
      ctx.stroke();

      ctx.fillStyle = back ? '#b45309' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(kx, ky, back ? 0.95 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    };
    drawScorpLeg(-10.5, -0.68, 0, true);
    drawScorpLeg(-5.2, -0.2, 1.55, true);
    drawScorpLeg(0.2, 0.25, 3.1, true);
    drawScorpLeg(5.2, 0.68, 4.65, true);

    // Articulated 5-segment curving metasoma (tail) with cinematic whip-wave lag & strike cocking
    const tailFreq = isHurt ? 12.5 : isAiming ? 7.8 : 3.4 + threatEase * 3.2;
    const tailAmp = isHurt ? 0.24 : isAiming ? 0.17 : 0.11 + threatEase * 0.06;
    const w1 = Math.sin(t * tailFreq) * tailAmp;
    const w2 = Math.sin(t * tailFreq - 0.72) * tailAmp;
    const w3 = Math.sin(t * tailFreq - 1.44) * tailAmp;
    const strikeReach = isAiming || isHurt ? 5.8 : isDizzy ? -3.0 : threatEase * 4.4;
    const segCoords: Array<{ x: number; y: number; rx: number; ry: number; ang: number }> = [
      { x: -12.8, y: -11.6, rx: 5.0, ry: 4.1, ang: -0.55 },
      { x: -18.2 + w1 * 4.5, y: -17.6 + w1 * 3.2, rx: 4.5, ry: 3.5, ang: -1.15 },
      { x: -18.4 + w2 * 8.0 + strikeReach * 0.35, y: -25.6 - strikeReach * 0.18, rx: 4.1, ry: 3.2, ang: -1.52 },
      { x: -12.0 + w3 * 12 + strikeReach * 0.74, y: -31.8 - strikeReach * 0.22, rx: 3.8, ry: 2.9, ang: -0.55 },
      { x: -3.0 + w3 * 15 + strikeReach, y: -33.6 - strikeReach * 0.12, rx: 3.6, ry: 2.7, ang: 0.08 + w3 * 0.45 },
    ];
    for (let i = 0; i < segCoords.length; i++) {
      const sc = segCoords[i]!;
      const sg = ctx.createRadialGradient(sc.x - 1.0, sc.y - 1.4, 0.4, sc.x, sc.y, sc.rx * 1.25);
      sg.addColorStop(0, '#e59a3e');
      sg.addColorStop(0.45, '#a84c14');
      sg.addColorStop(0.85, '#662809');
      sg.addColorStop(1, '#3b1504');
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.ang);
      ctx.fillStyle = sg;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(0, 0, sc.rx, sc.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 199, 0.38)';
      ctx.beginPath();
      ctx.ellipse(-sc.rx * 0.2, -sc.ry * 0.32, sc.rx * 0.42, sc.ry * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Swollen venom gland (telson) & razor-sharp curved aculeus stinger with amber venom gleam
    const tip = segCoords[segCoords.length - 1]!;
    ctx.save();
    ctx.translate(tip.x + 2.6, tip.y - 0.3);
    ctx.rotate(w3 * 0.45 + (isAiming ? 0.14 : 0));
    const bulbG = ctx.createRadialGradient(-0.5, -1.4, 0.5, 0.5, 0, 4.8);
    bulbG.addColorStop(0, '#f59e0b');
    bulbG.addColorStop(0.55, '#b45309');
    bulbG.addColorStop(1, '#5c1d0c');
    ctx.fillStyle = bulbG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0.6, 0, 4.2, 3.2, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2e1008';
    ctx.beginPath();
    ctx.moveTo(3.4, -2.0);
    ctx.quadraticCurveTo(10.8, -1.6, 9.6, 6.2);
    ctx.quadraticCurveTo(5.6, 2.2, 2.8, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const dripPhase = (t * (isAiming ? 2.1 : 1.4)) % 1;
    const venomGlow = isAiming || isHurt || threatEase > 0.35;
    if (venomGlow) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.36)';
      ctx.beginPath();
      ctx.arc(9.5, 6.5 + dripPhase * 1.4, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = venomGlow ? 'rgba(254, 240, 138, 0.96)' : 'rgba(254, 243, 199, 0.88)';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(9.5, 6.5 + dripPhase * 1.4, 1.05 + Math.sin(dripPhase * Math.PI) * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted glossy desert-mahogany carapace torso
    const bodyGrad = ctx.createRadialGradient(1.5, -13.5, 1.5, -1.2, -9.8, 16.5);
    bodyGrad.addColorStop(0, '#e59a3e');
    bodyGrad.addColorStop(0.36, '#b45309');
    bodyGrad.addColorStop(0.76, '#6e2c0b');
    bodyGrad.addColorStop(1, '#3b1504');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.ellipse(-1.2, -10.0, 14.8, 7.0, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Overlapping segmented dorsal tergite plates
    ctx.strokeStyle = 'rgba(38, 14, 4, 0.62)';
    ctx.lineWidth = 1.3;
    for (let r = -9.5; r <= 2.5; r += 4.0) {
      ctx.beginPath();
      ctx.arc(r, -10.0, 5.1, -Math.PI * 0.58, Math.PI * 0.44);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(254, 243, 199, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-2.8, -13.6, 8.2, 1.75, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Front 4 legs
    drawScorpLeg(-9.5, -0.35, 3.1, false);
    drawScorpLeg(-4.2, 0.08, 4.65, false);
    drawScorpLeg(1.2, 0.48, 0.55, false);
    drawScorpLeg(6.2, 0.88, 2.1, false);

    // Muscular Pedipalp Arms + Alternating Snapping Chelae (back & front claw out-of-phase for lifelike clacking!)
    const snapSpeed = isHurt ? 16 : isAiming ? 11.5 : isHappy ? 9.5 : 3.8 + threatEase * 6.4;
    const snapBase = isHurt ? 0.44 : isAiming ? 0.36 : 0.22 + threatEase * 0.16;
    const drawPincer = (px: number, py: number, s: number, liftAng: number, backArm: boolean) => {
      const snap = Math.abs(Math.sin(t * snapSpeed + (backArm ? 1.15 : 0))) * snapBase;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(liftAng);
      ctx.scale(s, s);
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(-3.8, 0.8);
      ctx.quadraticCurveTo(0.2, -2.5, 4.0, -0.5);
      ctx.stroke();
      ctx.strokeStyle = backArm ? '#7c320d' : '#c2651c';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.translate(4.2, -0.4);
      const pGrad = ctx.createRadialGradient(2.2, -2.2, 0.5, 4.5, 0, 11.5);
      pGrad.addColorStop(0, backArm ? '#c2651c' : '#f2ad4e');
      pGrad.addColorStop(0.5, backArm ? '#8a390e' : '#b85414');
      pGrad.addColorStop(1, '#4a1b06');
      ctx.fillStyle = pGrad;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.4;

      ctx.save();
      ctx.rotate(-0.14 - snap);
      ctx.beginPath();
      ctx.moveTo(-1.0, 0.5);
      ctx.bezierCurveTo(3.2, -7.2, 11.8, -5.8, 13.8, 0.4);
      ctx.quadraticCurveTo(8.5, -1.6, 0.2, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(0.14 + snap);
      ctx.beginPath();
      ctx.moveTo(-1.0, 0.5);
      ctx.bezierCurveTo(3.4, 7.0, 11.4, 5.8, 13.0, 0.2);
      ctx.quadraticCurveTo(8.0, 2.0, 0.2, -1.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(254, 243, 199, 0.36)';
      ctx.beginPath();
      ctx.ellipse(2.6, -2.0, 2.4, 1.1, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const pincerRaise = isHurt
      ? -0.46
      : isHappy
      ? -0.34 + Math.sin(t * 11) * 0.16
      : isAiming
      ? -0.22
      : -threatEase * 0.26;
    drawPincer(9.0, -12.4, 0.82, pincerRaise, true);
    drawPincer(10.8, -7.8, 1.0, pincerRaise * 0.72, false);

    // Authentic Dark Arachnid Carapace Eyes with live amber predator glint
    ctx.fillStyle = '#120803';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(8.6, -12.2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isHurt ? '#ef4444' : isAiming || threatEase > 0.35 ? '#fbbf24' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(9.0 + gaze.gx * 0.55, -12.3 + gaze.gy * 0.4, 0.98, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.0, -13.0, 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#120803';
    ctx.beginPath();
    ctx.arc(11.4, -11.4, 0.95, 0, Math.PI * 2);
    ctx.arc(12.2, -10.2, 0.72, 0, Math.PI * 2);
    ctx.fill();
    if (isAiming || isHurt || threatEase > 0.25) {
      ctx.save();
      ctx.globalAlpha = isAiming || isHurt ? 1 : threatEase;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(5.6, -15.2);
      ctx.lineTo(11.4, -13.4);
      ctx.stroke();
      ctx.restore();
    }
    drawPetCollarAndPendant(2.8, -15.4, 5.4, -11.4, 4.6, -7.2, 5.8, -7.4, 0.86, '#b45309', 2.2);
    if (isFrozenMood) drawPetFrostCrystal(7, -25, 4.0);
  } else if (petId === 'boar') {
    // JAVALI (Épico · Terrestre) — Sculpted wild forest boar with tusk-slash toss, wave-flaring coarse dorsal bristles, pawing hooves & hot twin-nostril snorts.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const slashEase = computeIdleGesture(6.8, 0.34, 0.55);
    const blinkAmt = computeOrganicBlink(4.6, 1.45);
    const gaze = computeEyeSaccade(5.2);
    const gait = t * (isHappy ? 12.8 : 10.6);
    const trotBob = Math.abs(Math.sin(gait)) * 2.25 * walkAmt;
    const happyLift = isHappy ? Math.abs(Math.sin(t * 8.6)) * 3.2 : 0;
    const breath = Math.sin(t * 2.75) * 0.68;
    const tuskHook = slashEase * Math.sin(t * 6.8);
    const bodyY = -trotBob - happyLift + breath * 0.46 + (isAiming ? 2.3 : isHurt ? 1.2 : slashEase * 1.1);
    const inkEdge = '#1c1410';

    const airK = Math.max(0.7, 1 - (trotBob + happyLift) / 22);
    ctx.fillStyle = `rgba(18, 22, 32, ${(0.3 * airK).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 1.8 * scale, 22.5 * airK * scale, 5.2 * airK * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trot & pawing dust behind hooves
    if ((walkAmt > 0.35 || isAiming || slashEase > 0.45) && !isHurt) {
      const dustP = (t * (isAiming ? 3.4 : 4.5)) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - dustP) * 0.4;
      ctx.fillStyle = '#d6d3d1';
      ctx.beginPath();
      ctx.arc(-facing * (12 + dustP * 11) * scale, (-1.8 - dustP * 5.2) * scale, (2.0 + dustP * 2.1) * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.42 * facing +
        Math.sin(gait) * 0.036 * walkAmt +
        tuskHook * 0.075 +
        (isHurt ? -0.075 : isAiming ? 0.095 : isDizzy ? Math.sin(t * 3.8) * 0.08 : 0)
    );
    ctx.translate(0, bodyY);

    // Wild boar tail with shaggy dark bristle tuft
    const tailWag = Math.sin(t * (isHurt ? 18 : isHappy ? 13 : 6.4 + slashEase * 6)) * (isHurt ? 0.4 : 0.22 + slashEase * 0.14);
    ctx.save();
    ctx.translate(-15.5, -14.2);
    ctx.rotate(tailWag);
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-5.0, -2.0, -7.4, 2.4);
    ctx.stroke();
    ctx.strokeStyle = '#5c473b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#29201b';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(-8.0, 3.2, 2.4, 1.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Articulated 2-segment boar legs with dark cloven hooves (front hoof paws on aim & idle threat)
    const pawActiveNow = isAiming || slashEase > 0.45;
    const drawBoarLeg = (hx: number, phase: number, back: boolean, pawOnAim = false) => {
      const aimPaw = pawOnAim && pawActiveNow ? Math.sin(t * 9.8) * 0.38 - 0.18 : 0;
      const swing = isHurt
        ? -0.2 + Math.sin(t * 18 + phase) * 0.1
        : pawOnAim && pawActiveNow
        ? aimPaw
        : Math.sin(gait + phase) * 0.42 * walkAmt;
      const kneeBend = Math.max(0, Math.cos(gait + phase)) * 0.38 * walkAmt;
      const lift =
        pawOnAim && pawActiveNow
          ? Math.max(0, -Math.sin(t * 9.8)) * 2.5
          : Math.max(0, Math.cos(gait + phase)) * 3.0 * walkAmt;
      ctx.save();
      ctx.translate(hx, -9.8 - lift * 0.45);
      ctx.rotate(swing);
      const lg = ctx.createLinearGradient(-3, 0, 3, 6);
      lg.addColorStop(0, back ? '#44352c' : '#6b5344');
      lg.addColorStop(1, back ? '#261d18' : '#3d2d24');
      ctx.fillStyle = lg;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-3.1, -0.5);
      ctx.lineTo(2.9, -0.5);
      ctx.lineTo(2.1, 5.4);
      ctx.lineTo(-2.2, 5.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.translate(0, 4.8);
      ctx.rotate(-kneeBend);
      ctx.fillStyle = back ? '#2d221c' : '#4a372c';
      ctx.beginPath();
      ctx.roundRect(-2.0, -0.4, 4.0, 3.8, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#181513';
      ctx.beginPath();
      ctx.moveTo(-2.2, 2.8);
      ctx.lineTo(2.3, 2.8);
      ctx.lineTo(2.6, 5.2);
      ctx.lineTo(-2.0, 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawBoarLeg(-9.6, Math.PI, true);
    drawBoarLeg(7.2, 0, true);

    // Coarse bristled dorsal mane ridge (rippling flare wave on aim, hurt & tusk-slash)
    const bristleBase = isHurt ? 4.2 : isAiming ? 2.8 : slashEase * 2.5;
    const brW1 = bristleBase + Math.sin(t * 10 - 0.8) * (bristleBase * 0.14);
    const brW2 = bristleBase + Math.sin(t * 10 - 0.4) * (bristleBase * 0.14);
    const brW3 = bristleBase + Math.sin(t * 10) * (bristleBase * 0.14);
    ctx.fillStyle = '#241c18';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-13.0, -20.8);
    ctx.lineTo(-9.4, -26.2 - brW1 * 0.65);
    ctx.lineTo(-5.2, -23.6);
    ctx.lineTo(-1.0, -29.6 - brW2);
    ctx.lineTo(3.4, -25.4);
    ctx.lineTo(7.4, -30.4 - brW3);
    ctx.lineTo(11.0, -23.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Muscular wild boar body (high shoulders sloping to compact haunches)
    const bodyGrad = ctx.createRadialGradient(4.0, -20.2, 2.5, -0.5, -14.8, 19.5);
    bodyGrad.addColorStop(0, '#8f7563');
    bodyGrad.addColorStop(0.42, '#634d3f');
    bodyGrad.addColorStop(0.82, '#3d2e25');
    bodyGrad.addColorStop(1, '#241a14');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(-15.8, -13.6);
    ctx.bezierCurveTo(-16.4, -22.2, -6.5, -25.2, 3.6, -26.0);
    ctx.bezierCurveTo(12.2, -26.4, 16.6, -21.2, 16.2, -13.8);
    ctx.bezierCurveTo(15.8, -7.2, 8.8, -4.8, -1.5, -5.0);
    ctx.bezierCurveTo(-10.8, -5.2, -15.2, -8.2, -15.8, -13.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rim lighting & shoulder fur shading
    ctx.fillStyle = 'rgba(214, 196, 178, 0.22)';
    ctx.beginPath();
    ctx.ellipse(1.0, -21.6, 8.6, 2.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30, 22, 18, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-6.5, -11.5, 6.2, 3.0, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Shaggy cheek bristle ruff
    ctx.fillStyle = '#9a8473';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(5.8, -11.6);
    ctx.lineTo(3.2, -8.8);
    ctx.lineTo(7.6, -9.2);
    ctx.lineTo(5.6, -6.8);
    ctx.lineTo(10.8, -8.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front sturdy hooves
    drawBoarLeg(-5.8, 0.3, false);
    drawBoarLeg(9.8, Math.PI + 0.3, false, true);

    // Pointed tufted boar ears
    const earRot = isHurt
      ? -0.48
      : isAiming
      ? 0.22
      : Math.sin(gait - 0.55) * 0.14 * walkAmt - slashEase * 0.24;
    ctx.save();
    ctx.translate(6.6, -24.0);
    ctx.rotate(earRot);
    ctx.fillStyle = '#523f34';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-1.8, 1.5);
    ctx.lineTo(-4.2, -7.6);
    ctx.lineTo(3.6, -1.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a88274';
    ctx.beginPath();
    ctx.moveTo(-1.0, 0.2);
    ctx.lineTo(-2.5, -4.5);
    ctx.lineTo(1.7, -0.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Elongated boar snout bridge & rooting disc with dynamic tusk-toss tilt
    const snoutBob = Math.sin(t * (isAiming ? 12 : 5.2)) * 0.45 - tuskHook * 1.4;
    ctx.fillStyle = '#544035';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(11.5, -18.8);
    ctx.lineTo(18.0, -16.4 + snoutBob);
    ctx.lineTo(17.0, -9.8 + snoutBob);
    ctx.lineTo(11.0, -10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const snoutG = ctx.createRadialGradient(18.0, -14.2 + snoutBob, 0.8, 17.8, -13.0 + snoutBob, 5.2);
    snoutG.addColorStop(0, '#c49a8e');
    snoutG.addColorStop(0.65, '#8a6459');
    snoutG.addColorStop(1, '#523a33');
    ctx.fillStyle = snoutG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(18.0, -13.1 + snoutBob, 4.1, 4.0, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241814';
    const flare = isHurt || isAiming ? 0.35 : slashEase * 0.28;
    ctx.beginPath();
    ctx.ellipse(16.9, -13.3 + snoutBob, 0.95 + flare * 0.3, 1.15 + flare, 0, 0, Math.PI * 2);
    ctx.ellipse(19.3, -12.9 + snoutBob, 0.95 + flare * 0.3, 1.15 + flare, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curved natural ivory lower tusks (gleam & rise sharply on tusk-slash)
    const tuskG = ctx.createLinearGradient(12, -10, 22, -18);
    tuskG.addColorStop(0, '#d6c294');
    tuskG.addColorStop(0.55, '#fefce8');
    tuskG.addColorStop(1, '#fef3c7');
    ctx.fillStyle = tuskG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(12.2, -10.4 + snoutBob * 0.4);
    ctx.quadraticCurveTo(19.8, -8.6 + snoutBob * 0.7, 22.4, -18.5 + snoutBob);
    ctx.quadraticCurveTo(17.0, -13.4 + snoutBob * 0.6, 14.2, -11.8 + snoutBob * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce deep-set amber wild-boar eye (organic smooth blink, live saccades & intense furrowed brow)
    const baseEyeRy = isDizzy ? 1.05 : isAiming ? 1.32 : isHappy ? 1.42 : 1.92;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(6.8, -17.4);
      ctx.lineTo(11.4, -17.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = isAiming || slashEase > 0.35 ? '#fbbf24' : '#f59e0b';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(9.2, -17.4, 2.32, openRy, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const px = 9.65 + gaze.gx * 0.72;
      const py = -17.4 + gaze.gy * 0.45;
      ctx.fillStyle = '#140c06';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.12, openRy * 0.72), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.5, py - Math.min(0.55, openRy * 0.35), 0.55, 0, Math.PI * 2);
      ctx.fill();
      // Heavy sloped boar brow ridge
      const fierceBrow = isAiming || isHurt || slashEase > 0.3;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = fierceBrow ? 2.15 : 1.65;
      ctx.beginPath();
      ctx.moveTo(6.0, fierceBrow ? -21.1 : -20.2);
      ctx.lineTo(12.5, fierceBrow ? -18.2 : -19.0);
      ctx.stroke();
    }

    // Authentic hot twin-nostril snort plumes
    drawBreathPlume(
      21.4,
      -12.5 + snoutBob,
      1,
      -0.45,
      isAiming || isHurt ? 2.5 : 1.8,
      9.4,
      isAiming || isHurt ? 1.0 : Math.max(slashEase * 0.9, 0.25)
    );
    // Collar seated cleanly behind the ear & eye onto the neck/throat
    drawPetCollarAndPendant(2.2, -25.4, 3.8, -15.4, 10.2, -7.8, 10.6, -7.6, 1.02, '#991b1b', 3.1);
    if (isFrozenMood) drawPetFrostCrystal(7, -34, 4.2);
  } else if (petId === 'bear') {
    // URSO (Lendário · Terrestre) — Majestic sculpted Alaskan Grizzly Bear: massive muscular shoulder hump, grizzled chestnut-sable fur, articulated clawed limbs & anatomical sloped grizzly skull (ZERO teddy-bear roundness!).
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const sniffRoarEase = computeIdleGesture(7.4, 0.34, 0.9);
    const blinkAmt = computeOrganicBlink(4.6, 0.7);
    const gaze = computeEyeSaccade(6.1);

    const gait = t * (isHappy ? 9.8 : 7.8);
    const stepBob = Math.abs(Math.sin(gait)) * 2.05 * walkAmt;
    const breath = Math.sin(t * 2.25) * 0.72 + Math.sin(t * 4.5 + 0.5) * 0.2;
    const bodyY =
      -stepBob +
      breath * 0.48 -
      sniffRoarEase * 1.15 +
      (isAiming ? 2.1 : isHurt ? -1.3 : 0);
    const inkEdge = '#1e1007';

    // Understated warm sunlit Legendary rim
    const auraPulse = 0.78 + 0.22 * Math.sin(t * 3.0);
    const auraG = ctx.createRadialGradient(0, -19 * scale, 4, 0, -19 * scale, 33 * scale);
    auraG.addColorStop(0, `rgba(217, 119, 6, ${(0.14 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(0.65, `rgba(180, 83, 9, ${(0.05 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(1, 'rgba(180, 83, 9, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath();
    ctx.arc(0, -19 * scale, 33 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Heavy grounded shadow
    ctx.fillStyle = 'rgba(18, 22, 32, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2.0 * scale, 26.5 * scale, 5.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.3 * facing +
        Math.sin(gait) * 0.032 * walkAmt -
        sniffRoarEase * 0.035 +
        (isHurt ? -0.075 : isAiming ? 0.055 : isDizzy ? Math.sin(t * 3.4) * 0.07 : 0)
    );
    ctx.translate(0, bodyY);

    // Massive 2-segment articulated grizzly legs with broad plantigrade paws & curved digging claws
    const drawGrizzlyLeg = (px: number, phase: number, back: boolean, frontSwipe = false) => {
      const swing =
        frontSwipe && isHurt
          ? -0.72 + Math.sin(t * 14) * 0.16
          : frontSwipe && isAiming
          ? -0.16 + Math.sin(t * 4.5) * 0.05
          : Math.sin(gait + phase) * 0.37 * walkAmt;
      const kneeBend = Math.max(0, Math.cos(gait + phase)) * 0.32 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 2.65 * walkAmt;
      ctx.save();
      ctx.translate(px, -13.6 - lift * 0.42);
      ctx.rotate(swing);

      const upperG = ctx.createLinearGradient(-5, 0, 5, 9);
      upperG.addColorStop(0, back ? '#522c15' : '#7a4522');
      upperG.addColorStop(1, back ? '#341a0b' : '#4f2b14');
      ctx.fillStyle = upperG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-4.8, -0.5);
      ctx.lineTo(4.6, -0.5);
      ctx.lineTo(3.8, 7.6);
      ctx.lineTo(-3.8, 7.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower shank + broad clawed grizzly paw
      ctx.translate(0, 6.8);
      ctx.rotate(-kneeBend);
      ctx.fillStyle = back ? '#361b0b' : '#522d15';
      ctx.beginPath();
      ctx.roundRect(-3.6, -0.5, 7.2, 6.8, 2.4);
      ctx.fill();
      ctx.stroke();

      // Broad flat paw pad extending forward + 3 curved ivory-horn claws
      ctx.fillStyle = back ? '#2c1508' : '#3d200e';
      ctx.beginPath();
      ctx.ellipse(1.4, 6.0, 4.4, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e7dec8';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 0.75;
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.moveTo(4.0 + c * 0.65, 5.2 + c * 0.35);
        ctx.quadraticCurveTo(6.6 + c * 0.6, 5.4 + c * 0.35, 6.8 + c * 0.5, 7.3 + c * 0.25);
        ctx.quadraticCurveTo(5.2 + c * 0.5, 6.6 + c * 0.3, 3.8 + c * 0.6, 6.3 + c * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };
    drawGrizzlyLeg(-12.2, Math.PI, true);
    drawGrizzlyLeg(8.0, 0, true);

    // Compact dark-umber grizzly tail
    ctx.fillStyle = '#4a2712';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(-18.6, -18.5, 3.0, 2.4, -0.3 + Math.sin(t * 4.5) * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted Massive Grizzly Body with prominent muscular dorsal shoulder hump & shaggy belly fringe
    const humpShift = Math.sin(gait - 0.3) * 0.85 * walkAmt - sniffRoarEase * 0.7;
    const bodyGrad = ctx.createLinearGradient(0, -35, 0, -6);
    bodyGrad.addColorStop(0, '#9a643c');
    bodyGrad.addColorStop(0.28, '#734221');
    bodyGrad.addColorStop(0.68, '#4a2812');
    bodyGrad.addColorStop(1, '#2b1508');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-19.0, -17.5);
    ctx.bezierCurveTo(-19.5, -26.5, -10.0, -29.8, -1.5, -31.8 + humpShift * 0.4);
    ctx.bezierCurveTo(4.5, -35.4 + humpShift, 11.8, -34.2 + humpShift * 0.6, 16.4, -27.5);
    ctx.bezierCurveTo(19.2, -23.0, 18.8, -14.8, 15.6, -10.0);
    ctx.bezierCurveTo(11.4, -5.8, 2.5, -5.8, -6.8, -6.8);
    ctx.bezierCurveTo(-14.8, -7.8, -18.6, -11.5, -19.0, -17.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Silver-tipped grizzled dorsal shoulder sheen & shaggy flank fur strokes
    ctx.fillStyle = 'rgba(214, 186, 148, 0.28)';
    ctx.beginPath();
    ctx.ellipse(4.5, -29.6 + humpShift * 0.65, 8.8, 3.2, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 16, 7, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-8.0, -21.0);
    ctx.quadraticCurveTo(-4.0, -16.5, -7.5, -12.0);
    ctx.moveTo(4.0, -24.5);
    ctx.quadraticCurveTo(8.5, -18.5, 5.5, -12.5);
    ctx.stroke();

    // Front muscular legs
    drawGrizzlyLeg(-7.6, 0.35, false);
    drawGrizzlyLeg(10.8, Math.PI + 0.35, false, true);

    // Sculpted Anatomical Grizzly Head (sloped wild-bear profile, heavy cheekbones, scent-air & growl articulation)
    ctx.save();
    const scentLift = -sniffRoarEase * 0.24 + sniffRoarEase * Math.sin(t * 7.2) * 0.045;
    const headTilt =
      isHurt
        ? -0.24
        : isHappy
        ? -0.18 + Math.sin(t * 6.5) * 0.045
        : isAiming
        ? 0.16
        : isDizzy
        ? Math.sin(t * 3.5) * 0.14
        : Math.sin(gait - 0.45) * 0.036 * walkAmt + scentLift;
    ctx.translate(15.2, -26.8 + breath * 0.42 - sniffRoarEase * 1.0);
    ctx.rotate(headTilt);

    // Small rounded furry grizzly ears (set back on broad skull — dynamic swiveling/pinning)
    const earPin = isHurt
      ? -0.38
      : isAiming
      ? -0.2
      : sniffRoarEase * 0.14 + Math.sin(t * 3.2) * 0.045;
    [
      { x: -4.2, y: -7.4, r: -0.2 + earPin },
      { x: 1.8, y: -7.6, r: 0.12 + earPin * 0.7 },
    ].forEach((ear) => {
      ctx.save();
      ctx.translate(ear.x, ear.y);
      ctx.rotate(ear.r);
      ctx.fillStyle = '#5c3419';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.7, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9c6e46';
      ctx.beginPath();
      ctx.ellipse(0.3, 0.2, 1.3, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Broad muscular grizzly cranium & heavy neck ruff
    const headG = ctx.createRadialGradient(-1.0, -3.5, 1.5, 0.5, 0, 11.2);
    headG.addColorStop(0, '#9a643c');
    headG.addColorStop(0.55, '#6e3f1f');
    headG.addColorStop(1, '#3b1e0c');
    ctx.fillStyle = headG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8.2, -4.8);
    ctx.bezierCurveTo(-6.2, -10.0, 2.2, -10.2, 6.4, -5.6);
    ctx.lineTo(13.6, -2.4);
    ctx.quadraticCurveTo(14.8, 0.8, 12.6, 3.8);
    ctx.lineTo(5.4, 6.2);
    ctx.bezierCurveTo(-1.8, 8.0, -8.8, 4.2, -8.2, -4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lighter grizzled tan muzzle bridge & heavy lower jaw
    const noseTwitch = sniffRoarEase * Math.sin(t * 14.5) * 0.55;
    const muzG = ctx.createLinearGradient(5, -4, 14, 5);
    muzG.addColorStop(0, '#c89e72');
    muzG.addColorStop(0.6, '#a4774c');
    muzG.addColorStop(1, '#7a5230');
    ctx.fillStyle = muzG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(5.6, -4.2);
    ctx.lineTo(13.4, -2.2 + noseTwitch * 0.45);
    ctx.quadraticCurveTo(14.6, 1.0 + noseTwitch * 0.35, 12.2, 3.4);
    ctx.lineTo(5.4, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roaring / low-growling open grizzly jaw with gleaming canines & warm tongue
    const growlOpen = isHurt
      ? 4.6
      : isAiming
      ? 3.3 + Math.sin(t * 7.5) * 0.35
      : isHappy
      ? 2.7
      : sniffRoarEase > 0.35
      ? (sniffRoarEase - 0.35) * 3.1
      : 0;
    if (growlOpen > 0.25) {
      ctx.fillStyle = '#4c0d14';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(5.6, 2.6);
      ctx.lineTo(12.2, 2.2);
      ctx.lineTo(11.0, 3.0 + growlOpen);
      ctx.quadraticCurveTo(7.4, 4.6 + growlOpen, 4.8, 4.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle crimson tongue inside jaw
      if (growlOpen > 1.4) {
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.ellipse(8.2, 3.3 + growlOpen * 0.66, 2.2, 0.95, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      // Upper & lower grizzly canines
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(9.4, 2.3);
      ctx.lineTo(10.2, 2.3 + growlOpen * 0.56);
      ctx.lineTo(11.0, 2.3);
      ctx.moveTo(8.2, 3.2 + growlOpen * 0.84);
      ctx.lineTo(8.8, 3.0 + growlOpen * 0.28);
      ctx.lineTo(9.5, 3.2 + growlOpen * 0.84);
      ctx.fill();
    }

    // Wet sculpted obsidian-black grizzly nose (twitches while scenting air)
    ctx.fillStyle = isFrozenMood ? '#0369a1' : '#120f0d';
    ctx.beginPath();
    ctx.ellipse(13.4, -1.2 + noseTwitch * 0.6, 2.28, 1.68 + sniffRoarEase * 0.16, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.beginPath();
    ctx.ellipse(12.8, -1.8 + noseTwitch * 0.6, 0.82, 0.42, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cool wilderness breath plume when scenting, growling, or aiming
    drawBreathPlume(
      15.6,
      0.8 + noseTwitch * 0.3,
      1,
      -0.38,
      isAiming || isHurt ? 2.2 : 1.55,
      8.2,
      isAiming || isHurt ? 0.92 : sniffRoarEase * 0.8
    );

    // Intense Deep-Set Wild Grizzly Eye (organic smooth blink, live amber saccades & heavy furrowed brow)
    const baseEyeRy = isDizzy ? 0.95 : isAiming ? 1.24 : isHappy ? 1.38 : 1.78;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(2.4, -3.4);
      ctx.lineTo(6.2, -3.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = isAiming || sniffRoarEase > 0.5 ? '#d97706' : '#b45309';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.08;
      ctx.beginPath();
      ctx.ellipse(4.4, -3.4, 2.12, openRy, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const px = 4.78 + gaze.gx * 0.68;
      const py = -3.4 + gaze.gy * 0.42;
      ctx.fillStyle = '#0f0905';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.06, openRy * 0.72), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.52, py - Math.min(0.5, openRy * 0.34), 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Heavy ursine brow ridge
      const fierceBrow = isAiming || isHurt || sniffRoarEase > 0.55;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = fierceBrow ? 1.95 : 1.5;
      ctx.beginPath();
      ctx.moveTo(1.6, fierceBrow ? -6.4 : -5.8);
      ctx.lineTo(7.2, fierceBrow ? -4.4 : -4.9);
      ctx.stroke();
    }
    ctx.restore();

    drawPetCollarAndPendant(9.2, -31.2, 14.4, -24.6, 16.2, -16.8, 16.0, -16.6, 1.12, '#92400e', 3.4);
    if (isFrozenMood) drawPetFrostCrystal(12, -41, 4.4);
  } else if (petId === 'moose') {
    // ALCE (Lendário · Terrestre) — Monumental boreal bull moose: tall 2-segment cervid legs, dark-umber winter coat with shoulder hump, throat bell, arched Roman snout & towering palmate antlers.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const antlerNodEase = computeIdleGesture(7.6, 0.36, 1.4);
    const blinkAmt = computeOrganicBlink(4.7, 1.2);
    const gaze = computeEyeSaccade(7.4);

    const gait = t * (isHappy ? 8.2 : 6.6);
    const strideBob = Math.abs(Math.sin(gait)) * 1.48 * walkAmt;
    const breath = Math.sin(t * 2.1) * 0.58 + Math.sin(t * 4.2 + 0.6) * 0.16;
    const bodyY = -strideBob + breath * 0.42 + (isAiming ? 1.45 : isHappy ? -1.4 : 0);
    const coatRim = '#1c120b';

    // Grounded contact shadow
    ctx.fillStyle = 'rgba(18, 13, 9, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 1.8 * scale, 22.5 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.38 * facing +
        bankAngle * facing +
        Math.sin(gait) * 0.02 * walkAmt +
        (isHurt ? -0.06 : isAiming ? 0.05 : isDizzy ? Math.sin(t * 3.0) * 0.06 : 0)
    );
    ctx.translate(0, bodyY);

    // Subtle stubby cervid tail
    const tailWag = Math.sin(t * (isHappy ? 10 : 3.2)) * 0.16;
    ctx.save();
    ctx.translate(-17.8, -26.2);
    ctx.rotate(tailWag);
    ctx.fillStyle = '#3c2718';
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(0, -1.6);
    ctx.quadraticCurveTo(-4.8, -0.5, -3.6, 3.6);
    ctx.quadraticCurveTo(-1.0, 2.8, 0.6, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Tall 2-segment cervid legs (dark muscular upper thigh + pale buff lower shank + split black hooves)
    const drawMooseLeg = (xPos: number, phase: number, back: boolean, isRear: boolean) => {
      const swing = Math.sin(gait + phase) * 0.33 * walkAmt;
      const kneeBend = Math.max(0, Math.cos(gait + phase)) * 0.36 * walkAmt;
      const brace = isAiming ? (isRear ? -0.11 : 0.13) : isHurt ? (isRear ? 0.12 : -0.10) : 0;

      ctx.save();
      ctx.translate(xPos, -21.8);
      ctx.rotate(swing + brace);
      // Upper dark-chocolate leg
      ctx.fillStyle = back ? '#2c1c12' : '#432b1c';
      ctx.strokeStyle = coatRim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(isRear ? -3.4 : -2.8, -2.0);
      ctx.lineTo(isRear ? 3.2 : 2.8, -2.0);
      ctx.lineTo(1.8, 10.6);
      ctx.lineTo(-2.1, 10.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Articulated knee & pale-buff lower shank
      ctx.translate(isRear ? -0.3 : 0.2, 10.2);
      ctx.rotate(isRear ? kneeBend * 0.65 : -kneeBend);
      ctx.fillStyle = back ? '#8a735b' : '#b89f82';
      ctx.beginPath();
      ctx.roundRect(-1.55, -0.5, 3.1, 10.2, 1.2);
      ctx.fill();
      ctx.stroke();

      // Cloven dark hoof
      ctx.fillStyle = '#181310';
      ctx.beginPath();
      ctx.moveTo(-1.7, 9.2);
      ctx.lineTo(2.1, 9.2);
      ctx.lineTo(2.9, 11.9);
      ctx.lineTo(-1.8, 11.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawMooseLeg(-12.2, Math.PI, true, true);
    drawMooseLeg(9.4, 0, true, false);

    // Powerful moose torso with signature tall muscular shoulder hump
    const torsoG = ctx.createLinearGradient(-16, -39, 14, -18);
    torsoG.addColorStop(0, '#6b472d');
    torsoG.addColorStop(0.36, '#4f331f');
    torsoG.addColorStop(0.76, '#362113');
    torsoG.addColorStop(1, '#23140b');
    ctx.fillStyle = torsoG;
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-18.2, -26.8);
    ctx.bezierCurveTo(-16.5, -33.2, -6.5, -33.8, 1.2, -36.8);
    ctx.bezierCurveTo(7.4, -39.2, 13.8, -37.2, 15.6, -30.5);
    ctx.bezierCurveTo(16.8, -24.4, 13.2, -19.2, 5.4, -19.0);
    ctx.bezierCurveTo(-3.4, -18.8, -14.8, -19.8, -18.2, -26.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm sunlit winter-coat highlight along shoulder hump
    ctx.fillStyle = 'rgba(180, 132, 88, 0.28)';
    ctx.beginPath();
    ctx.ellipse(4.8, -34.2, 6.8, 2.4, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Near legs
    drawMooseLeg(-14.6, 0, false, true);
    drawMooseLeg(12.2, Math.PI, false, false);

    // Muscular neck, swaying throat bell (dewlap) & noble head with monumental palmate antlers
    // Signature boreal bull gesture: lowers palmate crown in a challenge bow then lifts snout proudly
    const antlerBow = antlerNodEase * Math.sin(t * 2.9 + 0.4) * 0.24;
    const headPitch = isAiming
      ? 0.36
      : isHurt
      ? -0.22
      : isHappy
      ? -0.18 + Math.sin(t * 5.2) * 0.065
      : isDizzy
      ? Math.sin(t * 3.4) * 0.14
      : Math.sin(t * 2.0) * 0.032 + Math.sin(gait - 0.5) * 0.03 * walkAmt + antlerBow;

    ctx.save();
    ctx.translate(12.8, -32.2 + breath * 0.28);
    ctx.rotate(headPitch);

    // Neck base
    const neckG = ctx.createLinearGradient(-4, -8, 10, 6);
    neckG.addColorStop(0, '#5a3a24');
    neckG.addColorStop(1, '#2f1c11');
    ctx.fillStyle = neckG;
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-4.8, -5.6);
    ctx.quadraticCurveTo(3.5, -10.8, 9.6, -7.8);
    ctx.lineTo(8.2, 3.6);
    ctx.quadraticCurveTo(1.2, 7.6, -4.6, 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Characteristic hairy throat bell (dewlap) with true follow-through pendulum inertia
    const bellSway =
      Math.sin(t * 3.6 - 0.55) * (0.15 + walkAmt * 0.18) - headPitch * 0.52;
    ctx.save();
    ctx.translate(4.8, 4.6);
    ctx.rotate(bellSway);
    ctx.fillStyle = '#29170d';
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2.4, -0.6);
    ctx.quadraticCurveTo(2.4, 2.2, 0.8, 7.4);
    ctx.quadraticCurveTo(-2.0, 6.2, -2.4, -0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Monumental Palmate Antlers helper (broad cupped ivory-bone palm + 6 sculpted tines)
    const drawPalmateAntler = (isFar: boolean) => {
      ctx.save();
      ctx.translate(isFar ? 4.4 : 2.6, isFar ? -10.2 : -9.4);
      ctx.rotate(isFar ? 0.16 : -0.14);
      if (isFar) ctx.scale(0.88, 0.92);

      const antG = ctx.createLinearGradient(-6, 0, 8, -22);
      antG.addColorStop(0, isFar ? '#8a745b' : '#b79e80');
      antG.addColorStop(0.45, isFar ? '#b8a287' : '#e6d7be');
      antG.addColorStop(1, isFar ? '#d8cab3' : '#fbf6eb');
      ctx.fillStyle = antG;
      ctx.strokeStyle = '#3b2b1d';
      ctx.lineWidth = 1.25;

      // Pedicle beam flaring into a sculpted palmate crown with 6 distinct brow & royal tines
      ctx.beginPath();
      ctx.moveTo(0, 1.5);
      // Forward brow tines
      ctx.quadraticCurveTo(3.2, -3.5, 6.8, -6.2);
      ctx.quadraticCurveTo(10.8, -8.8, 12.2, -13.2);
      ctx.quadraticCurveTo(9.4, -11.4, 7.8, -11.2);
      ctx.quadraticCurveTo(10.6, -14.8, 11.2, -18.8);
      ctx.quadraticCurveTo(8.2, -16.0, 6.0, -15.4);
      ctx.quadraticCurveTo(7.4, -19.8, 6.6, -23.6);
      ctx.quadraticCurveTo(4.0, -19.2, 1.8, -18.2);
      ctx.quadraticCurveTo(1.2, -22.8, -1.4, -24.8);
      ctx.quadraticCurveTo(-2.4, -20.0, -4.4, -18.4);
      ctx.quadraticCurveTo(-7.2, -21.2, -10.2, -21.8);
      ctx.quadraticCurveTo(-8.2, -17.4, -8.8, -15.0);
      ctx.quadraticCurveTo(-12.2, -15.8, -13.8, -14.2);
      ctx.quadraticCurveTo(-9.6, -11.4, -6.4, -9.2);
      ctx.quadraticCurveTo(-3.4, -6.2, -1.8, 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle inner concave bowl shading on the palm
      if (!isFar) {
        ctx.fillStyle = 'rgba(120, 92, 62, 0.28)';
        ctx.beginPath();
        ctx.ellipse(-0.4, -12.8, 5.2, 3.0, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Far antler & independent radar-swiveling far funnel ear
    drawPalmateAntler(true);

    const farEarPivot = isAiming || isHurt
      ? -0.36
      : isHappy
      ? 0.16
      : Math.sin(t * 2.5 + 1.1) * 0.14;
    const nearEarPivot = isAiming || isHurt
      ? -0.38
      : isHappy
      ? 0.18
      : Math.sin(t * 3.1) * 0.12 - antlerNodEase * 0.12;
    ctx.save();
    ctx.translate(4.6, -9.8);
    ctx.rotate(-0.22 + farEarPivot);
    ctx.fillStyle = '#382214';
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-1.2, -3.4, 2.0, 4.6, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted long moose head with iconic overhanging Roman muzzle
    const headG = ctx.createLinearGradient(0, -11, 18, 4);
    headG.addColorStop(0, '#624029');
    headG.addColorStop(0.55, '#472d1c');
    headG.addColorStop(1, '#2b1a0f');
    ctx.fillStyle = headG;
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0.8, -8.8);
    ctx.quadraticCurveTo(7.4, -11.4, 13.6, -8.0);
    ctx.bezierCurveTo(18.6, -5.2, 20.6, -0.8, 18.8, 2.4);
    ctx.bezierCurveTo(17.2, 4.6, 13.4, 3.8, 10.6, 2.8);
    ctx.quadraticCurveTo(5.2, 3.6, 1.2, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Near antler mounted firmly on skull crown
    drawPalmateAntler(false);

    // Near expressive funnel ear
    ctx.save();
    ctx.translate(1.4, -8.4);
    ctx.rotate(-0.46 + nearEarPivot);
    ctx.fillStyle = '#4c301e';
    ctx.strokeStyle = coatRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-1.6, -3.2, 2.3, 5.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b684d';
    ctx.beginPath();
    ctx.ellipse(-1.4, -3.0, 1.0, 3.1, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Broad dark nostril + crisp boreal frost-breath vapor
    const nostrilFlare = isAiming || isHurt ? 0.4 : antlerNodEase * 0.25;
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.ellipse(16.6, -0.6, 1.42 + nostrilFlare, 0.96 + nostrilFlare * 0.85, 0.25, 0, Math.PI * 2);
    ctx.fill();
    drawBreathPlume(
      19.2,
      0.2,
      1,
      0.18,
      isAiming || isHurt ? 2.2 : 1.45,
      8.4,
      isAiming || isHurt ? 0.95 : Math.max(antlerNodEase * 0.78, 0.28),
      '226, 240, 252'
    );

    // Calm dark-amber cervid eye with organic smooth blink, live saccades & resolute brow
    const baseEyeRy = isDizzy ? 0.9 : isAiming ? 1.22 : 1.64;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = coatRim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6.2, -5.6);
      ctx.lineTo(9.6, -5.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#3b1e0a';
      ctx.beginPath();
      ctx.ellipse(7.8, -5.7, 1.98, openRy, -0.1, 0, Math.PI * 2);
      ctx.fill();
      const px = 8.0 + gaze.gx * 0.65;
      const py = -5.7 + gaze.gy * 0.4;
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.16, openRy * 0.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(px + 0.16, py, Math.min(0.66, openRy * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.5, py - Math.min(0.42, openRy * 0.3), 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isAiming || isHurt || antlerNodEase > 0.45) {
      ctx.strokeStyle = '#1c120b';
      ctx.lineWidth = isAiming ? 1.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(5.6, -7.7);
      ctx.lineTo(10.3, -6.7);
      ctx.stroke();
    }
    ctx.restore();

    drawPetCollarAndPendant(8.2, -35.8, 12.2, -30.2, 14.4, -24.8, 14.2, -24.6, 1.12, '#7f1d1d', 3.3);
    if (isFrozenMood) drawPetFrostCrystal(14, -52, 4.4);
  } else if (petId === 'bull') {
    // TOURO (Lendário · Terrestre) — Colossal Spanish fighting bull: glossy obsidian-mahogany muscle, towering morrillo neck crest, sweeping ivory horns, hoof-pawing charge & hot nostril steam.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const chargeThreatEase = computeIdleGesture(6.5, 0.36, 0.3);
    const blinkAmt = computeOrganicBlink(4.4, 0.45);
    const gaze = computeEyeSaccade(8.2);

    const gait = t * (isHappy ? 10.0 : 8.2);
    const stompBob = Math.abs(Math.sin(gait)) * 1.48 * walkAmt;
    const breath = Math.sin(t * 2.45) * 0.68 + Math.sin(t * 4.9 + 0.5) * 0.18;
    const bodyY = -stompBob + breath * 0.42 + (isAiming ? 1.85 : chargeThreatEase * 1.2);
    const hideRim = '#0f0907';

    // Heavy grounded shadow
    ctx.fillStyle = 'rgba(12, 8, 6, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 1.9 * scale, 24.5 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.4 * facing +
        bankAngle * facing +
        Math.sin(gait) * 0.022 * walkAmt +
        chargeThreatEase * 0.045 +
        (isHurt ? -0.075 : isAiming ? 0.075 : isDizzy ? Math.sin(t * 3.2) * 0.06 : 0)
    );
    ctx.translate(0, bodyY);

    // Whipping bovine tail with tufted tip (whips crisply during charge-threat & aiming)
    const tailFreq = isAiming ? 9.8 : chargeThreatEase > 0.3 ? 8.2 : isHappy ? 7.8 : 3.4;
    const tailAmp = isAiming ? 5.6 : chargeThreatEase > 0.3 ? 4.8 : 3.2;
    const tailWave = Math.sin(t * tailFreq) * tailAmp;
    const tailTipLag = Math.sin(t * tailFreq - 0.85) * (tailAmp * 0.88);
    ctx.save();
    ctx.strokeStyle = '#26140f';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-18.6, -21.2);
    ctx.bezierCurveTo(-23.2, -18.8, -24.4, -12.6 + tailWave * 0.5, -21.8 + tailTipLag * 0.72, -7.2);
    ctx.stroke();
    ctx.fillStyle = '#120a08';
    ctx.beginPath();
    ctx.ellipse(-21.8 + tailTipLag * 0.72, -5.8, 2.2, 3.6, 0.25 + tailTipLag * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Powerful 2-segment bovine legs; front near hoof dynamically paws/scrapes the dirt on aiming OR threat stance!
    const bullPawing = isAiming || (chargeThreatEase > 0.35 && walkAmt < 0.45);
    const drawBullLeg = (xPos: number, phase: number, back: boolean, pawActive: boolean) => {
      const pawCycle = pawActive ? Math.sin(t * 7.8) : 0;
      const swing = pawActive
        ? -0.28 + Math.max(0, pawCycle) * 0.68
        : Math.sin(gait + phase) * 0.31 * walkAmt;
      const kneeBend = pawActive
        ? Math.max(0, pawCycle) * 0.78
        : Math.max(0, Math.cos(gait + phase)) * 0.3 * walkAmt;

      ctx.save();
      ctx.translate(xPos, -15.6);
      ctx.rotate(swing);
      ctx.fillStyle = back ? '#1b0f0c' : '#2e1812';
      ctx.strokeStyle = hideRim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3.6, -2.2);
      ctx.lineTo(3.8, -2.2);
      ctx.lineTo(2.4, 7.6);
      ctx.lineTo(-2.5, 7.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.translate(0.2, 7.2);
      ctx.rotate(-kneeBend);
      ctx.fillStyle = back ? '#160c09' : '#26140f';
      ctx.beginPath();
      ctx.roundRect(-2.1, -0.4, 4.2, 6.2, 1.3);
      ctx.fill();
      ctx.stroke();

      // Solid black cloven bull hoof
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(-2.2, 5.4);
      ctx.lineTo(2.4, 5.4);
      ctx.lineTo(3.2, 8.2);
      ctx.lineTo(-2.3, 8.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Dust motes kicked up while scraping the ground
      if (pawActive && pawCycle > 0.22) {
        for (let d = 0; d < 2; d++) {
          const dp = (t * 3.1 + d * 0.45) % 1;
          ctx.fillStyle = `rgba(180, 148, 112, ${((1 - dp) * 0.48).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(xPos - 2 - dp * (9 + d * 3), -1.2 - dp * (5.2 + d * 1.4), 1.5 + dp * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    drawBullLeg(-12.6, Math.PI, true, false);
    drawBullLeg(8.8, 0, true, false);

    // Massive muscular bull torso with towering morrillo neck hump & hanging dewlap
    const bodyG = ctx.createLinearGradient(-16, -34, 15, -10);
    bodyG.addColorStop(0, '#4c261c');
    bodyG.addColorStop(0.28, '#301711');
    bodyG.addColorStop(0.68, '#1d0e0b');
    bodyG.addColorStop(1, '#110806');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = hideRim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-19.0, -21.0);
    ctx.bezierCurveTo(-17.8, -28.4, -7.2, -29.2, 1.4, -32.6);
    ctx.bezierCurveTo(8.2, -35.2, 14.8, -33.6, 17.6, -26.2);
    ctx.bezierCurveTo(19.0, -19.2, 15.8, -11.4, 7.6, -11.0);
    ctx.bezierCurveTo(-2.8, -10.6, -16.2, -12.6, -19.0, -21.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy specular coat highlight across shoulder musculature & ribcage contour
    ctx.fillStyle = 'rgba(214, 158, 128, 0.22)';
    ctx.beginPath();
    ctx.ellipse(5.8, -29.2, 7.8, 2.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10, 6, 5, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(4.2, -20.5, 6.4, -0.9, 0.9);
    ctx.stroke();

    // Near legs (front right scrapes dirt on aiming or fighting-bull threat stance!)
    drawBullLeg(-15.0, 0, false, false);
    drawBullLeg(11.8, Math.PI, false, bullPawing);

    // Broad armored bull skull, curly forehead wool & sweeping curved ivory horns
    const threatDrop = chargeThreatEase * (0.34 + Math.sin(t * 5.6) * 0.055);
    const headPitch = isAiming
      ? 0.46 + Math.sin(t * 7.2) * 0.04
      : isHurt
      ? -0.22
      : isHappy
      ? -0.28 + Math.sin(t * 6.5) * 0.12
      : isDizzy
      ? Math.sin(t * 3.5) * 0.14
      : Math.sin(t * 2.1) * 0.032 + Math.sin(gait - 0.5) * 0.03 * walkAmt + threatDrop;

    ctx.save();
    ctx.translate(15.2, -23.8 + breath * 0.25 + chargeThreatEase * 1.1);
    ctx.rotate(headPitch);

    // Far sweeping ivory horn
    const farHornG = ctx.createLinearGradient(2, -8, 10, -22);
    farHornG.addColorStop(0, '#c2b299');
    farHornG.addColorStop(0.7, '#e7dcc8');
    farHornG.addColorStop(1, '#1c1917');
    ctx.fillStyle = farHornG;
    ctx.strokeStyle = hideRim;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(4.2, -7.8);
    ctx.bezierCurveTo(10.4, -10.4, 14.8, -15.8, 12.6, -21.4);
    ctx.bezierCurveTo(11.4, -16.8, 7.2, -13.2, 1.8, -10.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Broad triangular bovine skull
    const skullG = ctx.createLinearGradient(-3, -10, 14, 7);
    skullG.addColorStop(0, '#3e1f17');
    skullG.addColorStop(0.55, '#25120d');
    skullG.addColorStop(1, '#140907');
    ctx.fillStyle = skullG;
    ctx.strokeStyle = hideRim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2.6, -8.8);
    ctx.quadraticCurveTo(5.6, -11.0, 10.6, -5.8);
    ctx.lineTo(13.8, 2.2);
    ctx.quadraticCurveTo(13.6, 6.8, 9.2, 6.8);
    ctx.quadraticCurveTo(3.0, 6.4, -2.4, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curly dark forehead poll wool
    ctx.fillStyle = '#180c09';
    ctx.beginPath();
    ctx.arc(2.6, -7.6, 3.4, 0, Math.PI * 2);
    ctx.arc(5.4, -6.8, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Near sweeping ivory horn with obsidian-black sharp tip
    const nearHornG = ctx.createLinearGradient(-1, -7, 8, -22);
    nearHornG.addColorStop(0, '#d6c8b0');
    nearHornG.addColorStop(0.68, '#faf4e8');
    nearHornG.addColorStop(0.86, '#44403c');
    nearHornG.addColorStop(1, '#09090b');
    ctx.fillStyle = nearHornG;
    ctx.strokeStyle = hideRim;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(0.2, -7.2);
    ctx.bezierCurveTo(-5.8, -9.8, -7.2, -16.8, 1.4, -22.2);
    ctx.bezierCurveTo(-1.8, -16.8, -0.4, -12.6, 3.6, -9.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Expressive pinned/alert bovine ear
    ctx.save();
    ctx.translate(-1.2, -6.2);
    ctx.rotate(
      isAiming || isHurt
        ? -0.52
        : -chargeThreatEase * 0.36 + 0.08 + Math.sin(t * 3.1) * 0.07
    );
    ctx.fillStyle = '#2b1510';
    ctx.strokeStyle = hideRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-3.6, 0.2, 4.0, 1.9, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Broad dark wet snout & flared nostrils with pressurized fighting-bull steam jets
    const bullFlare = isAiming || isHurt ? 0.42 : chargeThreatEase * 0.34;
    ctx.fillStyle = '#1c110e';
    ctx.beginPath();
    ctx.ellipse(11.6, 3.6, 3.1, 2.6, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(12.2, 2.9, 1.15 + bullFlare, 0.85 + bullFlare * 0.9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    drawBreathPlume(
      14.5,
      2.6,
      1,
      -0.24,
      isAiming || isHurt ? 2.7 : 2.1,
      10.2,
      isAiming || isHurt ? 1.0 : Math.max(chargeThreatEase * 0.95, 0.22)
    );

    // Intense fiery-amber eye beneath heavy furrowed brow (organic smooth blink + live saccades)
    const fierceBull = isAiming || isHurt || chargeThreatEase > 0.35;
    const baseEyeRy = isDizzy ? 0.9 : fierceBull ? 1.15 : 1.58;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = hideRim;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4.2, -3.4);
      ctx.lineTo(7.9, -3.4);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#291007';
      ctx.beginPath();
      ctx.ellipse(6.0, -3.3, 2.02, openRy, -0.15, 0, Math.PI * 2);
      ctx.fill();
      const px = 6.28 + gaze.gx * 0.62;
      const py = -3.3 + gaze.gy * 0.38;
      ctx.fillStyle = fierceBull ? '#fbbf24' : '#b45309';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.12, openRy * 0.85), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(px + 0.14, py, Math.min(0.64, openRy * 0.52), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.52, py - Math.min(0.42, openRy * 0.32), 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    // Muscular fighting-bull brow ridge
    ctx.strokeStyle = '#120806';
    ctx.lineWidth = fierceBull ? 1.95 : 1.35;
    ctx.beginPath();
    ctx.moveTo(3.4, fierceBull ? -5.7 : -5.1);
    ctx.lineTo(8.9, fierceBull ? -4.0 : -4.8);
    ctx.stroke();
    ctx.restore();

    drawPetCollarAndPendant(9.4, -30.2, 14.2, -23.4, 16.4, -16.0, 16.2, -15.8, 1.12, '#991b1b', 3.5);
    if (isFrozenMood) drawPetFrostCrystal(14, -40, 4.4);
  } else if (petId === 'rhino') {
    // RINOCERONTE (Mítico · Terrestre) — Armored savannah titan: thick slate-iron dermal hide plates, pillar legs with keratin nails, twin curved horns & horn-hook charge posture.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const hornHookEase = computeIdleGesture(7.2, 0.35, 1.9);
    const blinkAmt = computeOrganicBlink(4.9, 0.5);
    const gaze = computeEyeSaccade(9.5);

    const gait = t * (isHappy ? 8.0 : 6.4);
    const stompBob = Math.abs(Math.sin(gait)) * 1.18 * walkAmt;
    const breath = Math.sin(t * 1.95) * 0.58 + Math.sin(t * 3.9 + 0.4) * 0.16;
    const bodyY = -stompBob + breath * 0.42 + (isAiming ? 1.65 : hornHookEase * 0.85);
    const armorRim = '#18181b';

    // Understated mythic ground-earth aura
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.0);
    const auraG = ctx.createRadialGradient(0, -18 * scale, 2, 0, -18 * scale, 35 * scale);
    auraG.addColorStop(0, `rgba(148, 163, 184, ${(0.16 * pulse).toFixed(2)})`);
    auraG.addColorStop(0.6, `rgba(245, 158, 11, ${(0.05 * pulse).toFixed(2)})`);
    auraG.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath();
    ctx.arc(0, -18 * scale, 35 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Heavy titan shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 1.9 * scale, 27.5 * scale, 5.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle heavy footfall earth dust puffs during stride
    if (walkAmt > 0.35 && !isHurt) {
      const dp = (t * 2.6) % 1;
      ctx.fillStyle = `rgba(148, 163, 184, ${((1 - dp) * 0.3).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(-facing * (12 + dp * 11) * scale, (-0.8 - dp * 3.2) * scale, (3.2 + dp * 2.8) * scale, (1.4 + dp * 1.1) * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.36 * facing +
        bankAngle * facing +
        Math.sin(gait) * 0.016 * walkAmt +
        (isHurt ? -0.055 : isAiming ? 0.065 : isDizzy ? Math.sin(t * 2.8) * 0.05 : 0)
    );
    ctx.translate(0, bodyY);

    // Short stiff armored tail with dark bristle tuft
    const tailTwitch = Math.sin(t * (isHappy ? 9 : hornHookEase > 0.3 ? 6.5 : 2.8)) * (0.14 + hornHookEase * 0.14);
    ctx.save();
    ctx.translate(-21.2, -22.2);
    ctx.rotate(tailTwitch);
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3.8, 3.2, -2.6, 8.2);
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(-2.5, 9.2, 1.6, 2.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Colossal pillar legs with 3 keratin toenails
    const drawRhinoLeg = (xPos: number, phase: number, back: boolean) => {
      const swing = Math.sin(gait + phase) * 0.23 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 1.5 * walkAmt;
      ctx.save();
      ctx.translate(xPos, -13.6 - lift);
      ctx.rotate(swing);
      const lg = ctx.createLinearGradient(-4, 0, 5, 14);
      lg.addColorStop(0, back ? '#3f3f46' : '#64748b');
      lg.addColorStop(0.55, back ? '#27272a' : '#475569');
      lg.addColorStop(1, back ? '#18181b' : '#334155');
      ctx.fillStyle = lg;
      ctx.strokeStyle = armorRim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4.6, -2.2);
      ctx.lineTo(4.6, -2.2);
      ctx.lineTo(4.0, 12.6);
      ctx.lineTo(-4.2, 12.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horizontal skin fold crease at knee
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.52)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-3.6, 5.2);
      ctx.quadraticCurveTo(0, 6.2, 3.6, 5.2);
      ctx.stroke();

      // 3 pale keratin toenails
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = armorRim;
      ctx.lineWidth = 0.9;
      for (const nx of [-2.4, 0.2, 2.6]) {
        ctx.beginPath();
        ctx.roundRect(nx - 1.1, 11.4, 2.2, 2.4, 0.7);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };
    drawRhinoLeg(-13.8, Math.PI, true);
    drawRhinoLeg(9.2, 0, true);

    // Massive armored barrel torso with sculpted dermal hide plates
    const bodyG = ctx.createLinearGradient(-18, -36, 16, -9);
    bodyG.addColorStop(0, '#94a3b8');
    bodyG.addColorStop(0.28, '#64748b');
    bodyG.addColorStop(0.68, '#475569');
    bodyG.addColorStop(1, '#27272a');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = armorRim;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-21.8, -21.8);
    ctx.bezierCurveTo(-20.4, -31.8, -9.2, -33.6, 1.6, -34.8);
    ctx.bezierCurveTo(10.6, -35.8, 17.6, -31.8, 19.2, -23.6);
    ctx.bezierCurveTo(20.0, -15.8, 15.6, -10.0, 5.4, -9.8);
    ctx.bezierCurveTo(-5.8, -9.6, -19.2, -11.4, -21.8, -21.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Characteristic dermal armor plate folds (subtle breathing shift)
    const plateShift = breath * 0.45;
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.72)';
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(8.8 + plateShift * 0.4, -33.2);
    ctx.quadraticCurveTo(5.6 + plateShift * 0.5, -22.2, 7.6, -10.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9.2 - plateShift * 0.3, -31.8);
    ctx.quadraticCurveTo(-7.2 - plateShift * 0.4, -21.8, -10.4, -11.2);
    ctx.stroke();
    // Subtle plate rim highlights next to folds
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(7.4 + plateShift * 0.4, -32.6);
    ctx.quadraticCurveTo(4.3 + plateShift * 0.5, -22.2, 6.2, -11.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10.5 - plateShift * 0.3, -31.0);
    ctx.quadraticCurveTo(-8.6 - plateShift * 0.4, -21.8, -11.6, -11.8);
    ctx.stroke();

    // Subtle dermal tubercles on flank armor
    ctx.fillStyle = 'rgba(30, 41, 59, 0.32)';
    for (const [tx, ty] of [[-14.5, -23.5], [-16.2, -19.5], [-13.2, -17.0], [11.6, -24.8], [13.2, -19.8]]) {
      ctx.beginPath();
      ctx.arc(tx, ty, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Near pillar legs
    drawRhinoLeg(-16.2, 0, false);
    drawRhinoLeg(12.2, Math.PI, false);

    // Armored head & twin sweeping keratin horns with mighty signature horn-hook sweep!
    const hookMotion = hornHookEase * (0.24 - Math.max(0, Math.sin(t * 4.8)) * 0.42);
    const headTilt = isAiming
      ? 0.36 + Math.sin(t * 6.0) * 0.04
      : isHappy
      ? -0.25 + Math.sin(t * 5.2) * 0.095
      : isHurt
      ? -0.16
      : isDizzy
      ? Math.sin(t * 3.0) * 0.12
      : Math.sin(t * 1.9) * 0.025 + Math.sin(gait - 0.5) * 0.025 * walkAmt + hookMotion;

    ctx.save();
    ctx.translate(16.6, -22.8 + breath * 0.28);
    ctx.rotate(headTilt);

    // Heavy neck armor collar
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = armorRim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0.6, -1.6, 5.4, 8.2, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Far & near independent radar-swiveling funnel ears
    const earSwivelFar = isAiming || isHurt ? -0.44 : Math.sin(t * 2.9 + 1.2) * 0.16;
    const earSwivelNear = isAiming || isHurt ? -0.46 : Math.sin(t * 3.6) * 0.15 - hornHookEase * 0.22;
    for (const [ex, ey, far, sw] of [
      [4.2, -9.8, true, earSwivelFar],
      [1.4, -9.2, false, earSwivelNear],
    ] as const) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.18 + sw);
      ctx.fillStyle = far ? '#334155' : '#64748b';
      ctx.strokeStyle = armorRim;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(-0.5, -3.4, 2.0, 4.4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sculpted armored rhino head
    const headG = ctx.createLinearGradient(-1, -10, 17, 7);
    headG.addColorStop(0, '#7c8da1');
    headG.addColorStop(0.5, '#526072');
    headG.addColorStop(1, '#2d3540');
    ctx.fillStyle = headG;
    ctx.strokeStyle = armorRim;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-1.0, -9.4);
    ctx.quadraticCurveTo(6.6, -9.6, 13.8, -5.0);
    ctx.quadraticCurveTo(18.6, -2.0, 18.0, 3.6);
    ctx.quadraticCurveTo(16.4, 7.6, 9.6, 7.2);
    ctx.quadraticCurveTo(3.2, 6.8, -1.6, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Secondary (rear) keratin horn
    const horn2G = ctx.createLinearGradient(8, -6, 11, -14);
    horn2G.addColorStop(0, '#57534e');
    horn2G.addColorStop(0.65, '#a8a29e');
    horn2G.addColorStop(1, '#e7e5e4');
    ctx.fillStyle = horn2G;
    ctx.strokeStyle = armorRim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(8.4, -6.2);
    ctx.quadraticCurveTo(10.6, -11.4, 11.4, -13.2);
    ctx.quadraticCurveTo(12.2, -8.8, 12.6, -5.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Monumental primary curved keratin front horn
    const horn1G = ctx.createLinearGradient(12, -4, 19, -21);
    horn1G.addColorStop(0, '#57534e');
    horn1G.addColorStop(0.42, '#a8a29e');
    horn1G.addColorStop(0.8, '#e7e5e4');
    horn1G.addColorStop(1, '#fafaf9');
    ctx.fillStyle = horn1G;
    ctx.strokeStyle = armorRim;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(12.2, -4.6);
    ctx.bezierCurveTo(15.2, -10.2, 16.8, -16.8, 15.8, -21.2);
    ctx.bezierCurveTo(19.6, -15.4, 19.6, -7.8, 17.6, -2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Keratin growth ridges + polished ivory edge highlight during horn-hook
    ctx.strokeStyle = 'rgba(41, 37, 36, 0.35)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(13.6, -6.6);
    ctx.quadraticCurveTo(15.6, -7.2, 17.4, -5.8);
    ctx.moveTo(14.5, -10.2);
    ctx.quadraticCurveTo(16.2, -10.6, 17.6, -9.6);
    ctx.stroke();
    if (hornHookEase > 0.3 || isAiming) {
      ctx.strokeStyle = `rgba(255, 251, 235, ${(0.55 * Math.max(hornHookEase, isAiming ? 0.8 : 0)).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(15.2, -10.0);
      ctx.quadraticCurveTo(16.9, -15.2, 16.1, -19.8);
      ctx.stroke();
    }

    // Broad nostril + pressurized snort vapor on charge & horn-hook
    const rhinoFlare = isAiming || isHurt ? 0.38 : hornHookEase * 0.28;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(15.8, 1.4, 1.12 + rhinoFlare, 0.82 + rhinoFlare * 0.85, 0.2, 0, Math.PI * 2);
    ctx.fill();
    drawBreathPlume(
      18.6,
      1.9,
      1,
      0.1,
      isAiming || isHurt ? 2.4 : 1.85,
      9.4,
      isAiming || isHurt ? 0.96 : Math.max(hornHookEase * 0.85, 0.18)
    );

    // Deep-set intense amber eye beneath heavy wrinkled armor brow (organic blink + live saccades)
    const fierceRhino = isAiming || isHurt || hornHookEase > 0.35;
    const baseEyeRy = isDizzy ? 0.85 : fierceRhino ? 1.1 : 1.44;
    const openRy = baseEyeRy * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = armorRim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6.2, -2.6);
      ctx.lineTo(9.5, -2.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(7.8, -2.5, 1.88, openRy, -0.1, 0, Math.PI * 2);
      ctx.fill();
      const px = 8.08 + gaze.gx * 0.56;
      const py = -2.5 + gaze.gy * 0.35;
      ctx.fillStyle = fierceRhino ? '#fbbf24' : '#d97706';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.02, openRy * 0.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(px + 0.12, py, Math.min(0.58, openRy * 0.48), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.48, py - Math.min(0.38, openRy * 0.28), 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = fierceRhino ? 1.75 : 1.45;
    ctx.beginPath();
    ctx.moveTo(5.0, fierceRhino ? -4.9 : -4.4);
    ctx.lineTo(10.5, fierceRhino ? -3.3 : -4.0);
    ctx.stroke();
    ctx.restore();

    drawPetCollarAndPendant(11.2, -31.8, 15.8, -24.8, 17.8, -17.2, 17.6, -17.0, 1.15, '#1d4ed8', 3.6);
    if (isFrozenMood) drawPetFrostCrystal(14, -42, 4.4);
  } else if (petId === 'owl') {
    // CORUJA (Épico · Voador) — Regal Eurasian eagle-owl: silent asymmetric multi-feather articulated wings, iconic curious owl head-tilt, smooth nictitating slow-blink, golden raptor saccades & expressive plumicorn ear-tufts.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const curiosityEase = computeIdleGesture(5.8, 0.42, 0.6);
    const blinkAmt = computeOrganicBlink(4.5, 1.1);
    const gaze = computeEyeSaccade(10.3);

    const flapSpeed = isHurt ? 11.4 : isHappy ? 7.6 : isAiming ? 6.6 : 5.2;
    const cycle = t * flapSpeed;
    // Asymmetric aerodynamic raptor downstroke + soft feathered glide lofting
    const innerFlap = computeWingCycle(cycle) * 0.86;
    const outerLag = computeWingCycle(cycle - 0.86) * 0.94;
    const downstrokeForce = Math.max(0, -Math.cos(cycle));
    const liftBob =
      Math.sin(cycle - 1.12) * (isHappy ? 3.8 : 2.9) +
      Math.sin(t * 1.95) * 2.5 -
      (isHappy ? 4.0 : 0);
    const plumRim = '#1f150e';

    // Hovering shadow below owl
    ctx.fillStyle = 'rgba(18, 14, 10, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 2.2 * scale, (16.5 - liftBob * 0.22) * scale, 3.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const bankTilt = isHurt
      ? Math.sin(t * 13) * 0.28
      : isDizzy
      ? Math.sin(t * 4.2) * 0.24
      : isAiming
      ? 0.22
      : 0;
    ctx.translate(0, (-40 + liftBob) * scale);
    ctx.scale(facing * scale, scale);
    ctx.rotate(bankAngle * facing + innerFlap * 0.036 + bankTilt);

    // Broad 2-segment articulated feathered owl wing (coverts + overlapping primary flight feathers with per-tip aero flex)
    const drawOwlWing = (side: -1 | 1, isFar: boolean) => {
      const innerAng = -0.18 + innerFlap * 0.58 + (isFar ? -0.12 : 0.08);
      const outerFlex = -0.16 + outerLag * 0.46;
      const elbowX = Math.cos(innerAng) * 14.2;
      const elbowY = Math.sin(innerAng) * 14.2 - 1.8;
      const tipAng = innerAng + outerFlex;

      ctx.save();
      ctx.translate(side * 5.2, -2.4);
      ctx.scale(side, 1);

      // 6 sculpted overlapping primary & secondary barred flight feathers fanning from elbow to wingtip
      for (let f = 5; f >= 0; f--) {
        const frac = f / 5;
        const featherLen = 18.8 - frac * 5.2;
        const tipRipple = Math.sin(cycle - 1.05 - frac * 0.38) * 0.065 * (1 - frac * 0.45);
        const fAng = tipAng - 0.14 + frac * 0.88 + tipRipple;
        const baseX = elbowX * (0.45 + (1 - frac) * 0.55);
        const baseY = elbowY * (0.45 + (1 - frac) * 0.55) + frac * 2.6;
        const fx = baseX + Math.cos(fAng) * featherLen;
        const fy = baseY + Math.sin(fAng) * featherLen;
        const nx = -Math.sin(fAng) * (3.1 - frac * 0.25);
        const ny = Math.cos(fAng) * (3.1 - frac * 0.25);

        const fg = ctx.createLinearGradient(baseX, baseY, fx, fy);
        fg.addColorStop(0, isFar ? '#473020' : '#6c482c');
        fg.addColorStop(0.52, isFar ? '#63442c' : '#94653f');
        fg.addColorStop(0.78, isFar ? '#8a6b4e' : '#c8a378');
        fg.addColorStop(1, isFar ? '#2b1d14' : '#3d281a');
        ctx.fillStyle = fg;
        ctx.strokeStyle = plumRim;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(baseX - nx * 0.55, baseY - ny * 0.55);
        ctx.quadraticCurveTo(
          (baseX + fx) * 0.55 - nx * 0.9,
          (baseY + fy) * 0.55 - ny * 0.9,
          fx,
          fy
        );
        ctx.quadraticCurveTo(
          (baseX + fx) * 0.55 + nx * 0.9,
          (baseY + fy) * 0.55 + ny * 0.9,
          baseX + nx * 0.55,
          baseY + ny * 0.55
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dark natural raptor feather barring
        ctx.strokeStyle = 'rgba(31, 21, 14, 0.45)';
        ctx.lineWidth = 1.0;
        const bx = baseX + (fx - baseX) * 0.62;
        const by = baseY + (fy - baseY) * 0.62;
        ctx.beginPath();
        ctx.moveTo(bx - nx * 0.55, by - ny * 0.55);
        ctx.lineTo(bx + nx * 0.55, by + ny * 0.55);
        ctx.stroke();
      }

      // Upper covert shoulder mantle sealing the wing root cleanly
      const covG = ctx.createLinearGradient(0, -6, elbowX, elbowY + 6);
      covG.addColorStop(0, isFar ? '#4c3221' : '#7b5334');
      covG.addColorStop(1, isFar ? '#2f1e14' : '#4f3421');
      ctx.fillStyle = covG;
      ctx.strokeStyle = plumRim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -4.2);
      ctx.quadraticCurveTo(elbowX * 0.58, elbowY - 4.4, elbowX + 2.2, elbowY + 0.6);
      ctx.quadraticCurveTo(elbowX * 0.55, elbowY + 6.4, 0, 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle silent feather-wake downstroke breeze curve on near wing
      if (!isFar && downstrokeForce > 0.45) {
        ctx.strokeStyle = `rgba(234, 216, 190, ${((downstrokeForce - 0.45) * 0.48).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(elbowX * 1.08, elbowY + 5.5, 6.2, 0.25, 1.25);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Far wing behind torso
    drawOwlWing(-1, true);

    // Barred fan tail behind lower body (fans smoothly with wing downstroke lift)
    const tailSpread = (isAiming ? 0.16 : isHappy ? 0.25 : 0.08) + downstrokeForce * 0.05;
    ctx.save();
    ctx.translate(-3.4, 8.6);
    ctx.rotate(0.24 + innerFlap * 0.075);
    for (let tf = -1; tf <= 1; tf++) {
      ctx.save();
      ctx.rotate(tf * (0.20 + tailSpread));
      ctx.fillStyle = tf === 0 ? '#7b5334' : '#593b24';
      ctx.strokeStyle = plumRim;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-3.6, 5.2, 2.6, 6.8, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Sculpted eagle-owl chest & torso plumage (subtle hoot/breathing chest puff)
    const chestPuff = 1 + Math.sin(t * 2.4) * 0.024 + curiosityEase * 0.025;
    const torsoG = ctx.createLinearGradient(-8, -8, 10, 14);
    torsoG.addColorStop(0, '#8b5e3c');
    torsoG.addColorStop(0.45, '#c7a47c');
    torsoG.addColorStop(0.85, '#ead8be');
    torsoG.addColorStop(1, '#a9825a');
    ctx.fillStyle = torsoG;
    ctx.strokeStyle = plumRim;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(0.4, 2.2, 8.8 * chestPuff, 11.4, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle dark raptor chevron barring across cream breast
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.52)';
    ctx.lineWidth = 1.05;
    for (let row = 0; row < 3; row++) {
      const ry = -1.2 + row * 3.6;
      for (const rx of [-2.4, 2.6]) {
        ctx.beginPath();
        ctx.moveTo(rx - 1.6, ry - 0.6);
        ctx.lineTo(rx, ry + 0.9);
        ctx.lineTo(rx + 1.6, ry - 0.6);
        ctx.stroke();
      }
    }

    // Tucked feathered legs & sharp golden-ivory raptor talons (primed forward when aiming)
    const talonReach = isAiming ? 2.6 : 0;
    const talonSway = Math.sin(cycle - 0.9) * 0.65;
    for (const tx of [-2.4, 3.2]) {
      ctx.save();
      ctx.translate(tx + talonReach * 0.42, 11.8 - talonReach * 0.3 + talonSway * 0.35);
      ctx.fillStyle = '#d4a359';
      ctx.strokeStyle = plumRim;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-1.4, 0);
      ctx.lineTo(1.8, 0);
      ctx.lineTo(2.6, 3.0);
      ctx.lineTo(0.4, 2.2);
      ctx.lineTo(-1.8, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Near articulated feathered wing
    drawOwlWing(1, false);

    // Regal eagle-owl head with iconic curious wildlife head-tilt & stabilized gimbal gaze
    const curiousTilt = curiosityEase * Math.sin(t * 1.45) * 0.3;
    const headTilt = isDizzy
      ? Math.sin(t * 4.5) * 0.24
      : isAiming
      ? 0.14
      : Math.sin(t * 1.45) * 0.065 + curiousTilt - innerFlap * 0.03;
    ctx.save();
    ctx.translate(1.8, -8.8 - innerFlap * 0.45);
    ctx.rotate(headTilt);

    // Expressive feathered plumicorn ear-tufts (tall & curious on tilt/happy, sleek predator V-flatten on aiming)
    const tuftAng = isAiming
      ? 0.58
      : isHurt
      ? 0.42
      : isHappy
      ? -0.2
      : 0.05 - curiosityEase * 0.24 + Math.sin(t * 3.1) * 0.04;
    for (const [side, tx] of [[-1, -5.6], [1, 5.2]] as const) {
      ctx.save();
      ctx.translate(tx, -5.6);
      ctx.rotate(side * (0.36 + tuftAng));
      ctx.fillStyle = '#3d2515';
      ctx.strokeStyle = plumRim;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-1.8, 2.2);
      ctx.quadraticCurveTo(side * 1.2, -3.4, side * 2.4, -7.4);
      ctx.quadraticCurveTo(-side * 0.6, -4.6, 1.8, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Broad sculpted owl cranium
    const headG = ctx.createLinearGradient(-7, -8, 8, 6);
    headG.addColorStop(0, '#7c5233');
    headG.addColorStop(0.55, '#593922');
    headG.addColorStop(1, '#3b2415');
    ctx.fillStyle = headG;
    ctx.strokeStyle = plumRim;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(0, -1.0, 8.6, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm cream-buff facial disc rimmed with dark chocolate plumage
    ctx.fillStyle = '#e7d5bc';
    ctx.strokeStyle = '#3b2415';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(-2.6, -0.4, 3.8, 4.2, -0.12, 0, Math.PI * 2);
    ctx.ellipse(3.6, -0.4, 3.8, 4.2, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Luminous golden-orange eagle-owl eyes (smooth slow-blink eyelid sweep + living predator saccades)
    for (const ex of [-2.4, 3.8]) {
      if (blinkAmt > 0.85) {
        ctx.strokeStyle = plumRim;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(ex - 2.3, -0.5);
        ctx.quadraticCurveTo(ex, 0.25, ex + 2.3, -0.5);
        ctx.stroke();
      } else {
        const eyeG = ctx.createRadialGradient(ex, -0.8, 0.3, ex, -0.5, 2.9);
        eyeG.addColorStop(0, '#fef08a');
        eyeG.addColorStop(0.45, '#f59e0b');
        eyeG.addColorStop(1, '#c2410c');
        ctx.fillStyle = eyeG;
        ctx.strokeStyle = plumRim;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.arc(ex, -0.5, 2.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Sharp obsidian raptor pupil with live saccade gaze & curiosity pupil dilation
        const px = ex + 0.22 + gaze.gx * 0.72;
        const py = -0.5 + gaze.gy * 0.48;
        const pupilR = isHurt ? 1.58 : isAiming ? 1.08 : 1.26 + curiosityEase * 0.2;
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(px, py, pupilR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px - 0.65, py - 0.75, 0.56, 0, Math.PI * 2);
        ctx.fill();

        // Smooth animated upper eyelid (handles slow-blink closure, predator V-glare on aiming, and dizzy lid)
        const lidDrop = blinkAmt * 4.8;
        if (lidDrop > 0.12 || isAiming || isDizzy) {
          ctx.fillStyle = '#593922';
          ctx.beginPath();
          ctx.moveTo(ex - 2.8, -3.3);
          ctx.lineTo(ex + 2.8, -3.3);
          const leftY = isAiming
            ? Math.max(ex < 0 ? -2.2 : -0.35, -3.3 + lidDrop)
            : isDizzy
            ? Math.max(-0.95, -3.3 + lidDrop)
            : -3.3 + lidDrop;
          const rightY = isAiming
            ? Math.max(ex < 0 ? -0.35 : -2.2, -3.3 + lidDrop)
            : isDizzy
            ? Math.max(-0.95, -3.3 + lidDrop)
            : -3.3 + lidDrop;
          ctx.lineTo(ex + 2.8, rightY);
          ctx.lineTo(ex - 2.8, leftY);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Hooked obsidian raptor beak (subtle curious beak-click micro-motion)
    const beakClick = curiosityEase > 0.65 ? Math.abs(Math.sin(t * 10)) * 0.4 : 0;
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-0.8, 0.8);
    ctx.lineTo(2.4, 0.8);
    ctx.quadraticCurveTo(1.8, 4.4 + beakClick, 0.6, 5.4 + beakClick);
    ctx.quadraticCurveTo(-0.4, 3.6 + beakClick * 0.5, -0.8, 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawPetCollarAndPendant(-6.6, 3.4, 0.5, 5.6, 7.0, 3.2, 0.6, 5.7, 0.92, '#92400e', 2.4);
    if (isFrozenMood) drawPetFrostCrystal(0, -18, 4.4);
  } else if (petId === 'frog') {
    // SAPO (Incomum · Terrestre) — Vibrant emerald rainforest frog with glossy moist dorsal shading, rhythmic inflating vocal sac, powerful leaping hind legs, bronze-gold protruding eyes & playful insect-snatch tongue flick.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const croakEase = computeIdleGesture(5.4, 0.36, 0.55) * (1 - walkAmt * 0.85);
    const tongueEase = computeIdleGesture(7.8, 0.14, 2.35) * (1 - walkAmt * 0.9);
    const blinkAmt = computeOrganicBlink(4.1, 0.4);
    const gaze = computeEyeSaccade(11.3);

    const hopCycle = t * (isHappy ? 9.8 : 7.6);
    const jumpArc = Math.max(0, Math.sin(hopCycle)) * (isHappy ? 5.6 : 4.8 * walkAmt);
    const stretchAmt = Math.min(1, jumpArc / 4.8);
    const throatPulse =
      croakEase * (0.65 + 0.35 * Math.sin(t * 14.5)) +
      (isHappy ? 0.45 * Math.abs(Math.sin(t * 9.5)) : Math.sin(t * 3.1) * 0.14 + 0.14);
    const bodyY =
      -jumpArc +
      (isAiming ? 2.2 : isHurt ? -1.4 : Math.sin(t * 2.8) * 0.35 * (1 - walkAmt));
    const inkEdge = '#0d2614';

    // Grounded contact shadow (softens slightly during hops)
    const shadowScale = Math.max(0.62, 1 - stretchAmt * 0.32);
    ctx.fillStyle = `rgba(15, 23, 42, ${(0.28 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, 1.5 * scale, 16.5 * scale * shadowScale, 3.8 * scale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.35 * facing +
        bankAngle * 0.85 * facing +
        (stretchAmt > 0.12 ? -stretchAmt * 0.22 : 0) +
        (isHurt ? -0.18 : isAiming ? 0.12 : isDizzy ? Math.sin(t * 4.2) * 0.12 : 0)
    );
    ctx.translate(0, bodyY);

    // Back-side folded hind leg (depth silhouette)
    ctx.save();
    ctx.translate(-5.5, -5.0);
    ctx.rotate(stretchAmt * 0.55);
    ctx.fillStyle = '#156230';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(-2.2, 0.5, 6.2, 3.8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Webbed back foot
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.moveTo(-4.8, 3.6);
    ctx.lineTo(1.8 + stretchAmt * 2.2, 4.8 + stretchAmt * 1.4);
    ctx.lineTo(-1.2, 5.4);
    ctx.lineTo(-7.0 - stretchAmt * 3.0, 5.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Back-side front arm
    ctx.save();
    ctx.translate(8.4, -7.2);
    ctx.rotate(0.18 - stretchAmt * 0.32);
    ctx.fillStyle = '#166534';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-1.8, 0, 3.4, 7.6, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted Amphibian Torso (vibrant emerald back -> lime flank -> creamy lemon-ivory underbelly)
    const bodyG = ctx.createLinearGradient(-4, -22, 6, 0);
    bodyG.addColorStop(0, '#4ade80');
    bodyG.addColorStop(0.32, '#22c55e');
    bodyG.addColorStop(0.68, '#15803d');
    bodyG.addColorStop(1, '#fef9c3');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-14.6, -5.2);
    ctx.bezierCurveTo(-14.2, -13.4, -6.4, -19.2, 3.2, -19.6);
    ctx.bezierCurveTo(10.8, -19.8, 16.4, -15.6, 16.8, -9.8);
    ctx.bezierCurveTo(17.0, -5.6, 11.4, -2.2, 2.2, -2.0);
    ctx.bezierCurveTo(-6.2, -1.8, -14.8, -1.2, -14.6, -5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft pale-cream belly & pulsing vocal throat sac
    const sacInflate = Math.max(0, throatPulse) * 3.8;
    const throatG = ctx.createRadialGradient(11.4, -5.2 + sacInflate * 0.35, 0.8, 10.6, -5.4, 6.2 + sacInflate);
    throatG.addColorStop(0, '#fefce8');
    throatG.addColorStop(0.55, '#fde047');
    throatG.addColorStop(1, 'rgba(134, 239, 172, 0.85)');
    ctx.fillStyle = throatG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(
      10.8 + sacInflate * 0.25,
      -5.6 + sacInflate * 0.38,
      5.2 + sacInflate * 0.65,
      3.1 + sacInflate * 0.62,
      -0.15,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();

    // Organic dark-jade dorsal camouflage spots & moist sunlit specular ridge
    ctx.fillStyle = 'rgba(20, 83, 45, 0.52)';
    [
      { x: -7.2, y: -11.4, rx: 2.8, ry: 1.7, r: -0.35 },
      { x: -1.4, y: -14.8, rx: 3.2, ry: 1.8, r: -0.22 },
      { x: 4.5, y: -15.6, rx: 2.3, ry: 1.4, r: -0.1 },
      { x: -9.8, y: -7.8, rx: 2.0, ry: 1.3, r: -0.4 },
    ].forEach((sp) => {
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sp.rx, sp.ry, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Dewy glossy dorsal highlight
    ctx.strokeStyle = 'rgba(236, 253, 245, 0.58)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7.5, -14.2);
    ctx.quadraticCurveTo(0.8, -18.2, 8.8, -16.8);
    ctx.stroke();

    // Powerful Foreground Folded Hind Leg (unfolds smoothly during hops!)
    ctx.save();
    ctx.translate(-7.2, -5.6);
    ctx.rotate(stretchAmt * 0.68);
    const thighG = ctx.createLinearGradient(-5, -5, 4, 5);
    thighG.addColorStop(0, '#4ade80');
    thighG.addColorStop(0.55, '#16a34a');
    thighG.addColorStop(1, '#14532d');
    ctx.fillStyle = thighG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(-1.4, -0.4, 7.6, 4.5, -0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Lower calf folded beneath thigh
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-1.2 - stretchAmt * 2.2, 3.0 + stretchAmt * 1.1, 6.2, 2.3, 0.14 - stretchAmt * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Splayed webbed green-gold toes
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-4.8 - stretchAmt * 3.0, 4.6 + stretchAmt * 1.4);
    ctx.lineTo(3.8 - stretchAmt * 1.4, 5.2 + stretchAmt * 0.8);
    ctx.lineTo(2.0 - stretchAmt * 1.8, 6.0 + stretchAmt * 1.1);
    ctx.lineTo(-1.8 - stretchAmt * 2.5, 5.8 + stretchAmt * 1.4);
    ctx.lineTo(-6.2 - stretchAmt * 3.4, 5.8 + stretchAmt * 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Foreground Front Arm with cute splayed amphibian fingers
    ctx.save();
    ctx.translate(6.6, -7.8);
    ctx.rotate(-0.14 - stretchAmt * 0.38 + (isHappy ? Math.sin(t * 14) * 0.14 : 0));
    const armG = ctx.createLinearGradient(0, 0, 0, 8);
    armG.addColorStop(0, '#4ade80');
    armG.addColorStop(1, '#15803d');
    ctx.fillStyle = armG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.roundRect(-2.1, -0.4, 4.0, 8.2, 1.8);
    ctx.fill();
    ctx.stroke();
    // 3 little splayed frog toes with round suction pads
    ctx.fillStyle = '#84cc16';
    [
      { x: 0.4, y: 7.8 },
      { x: 2.8, y: 7.7 },
      { x: 4.5, y: 6.9 },
    ].forEach((toe) => {
      ctx.beginPath();
      ctx.arc(toe.x, toe.y, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // Wide cheerful frog mouth seam + playful snappy pink tongue flick
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(8.0, -9.8);
    ctx.quadraticCurveTo(13.2, isHurt ? -10.8 : -8.6, 16.5, -10.4);
    ctx.stroke();

    // Small nostrils on snout tip
    ctx.fillStyle = inkEdge;
    ctx.beginPath();
    ctx.arc(14.8, -13.0, 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Rapid elastic pink tongue flick (snatching imaginary fireflies!)
    const tongueReach = isHappy
      ? Math.max(0, Math.sin(t * 9.5)) * 7.5
      : tongueEase * 10.5;
    if (tongueReach > 0.6) {
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 2.9;
      ctx.beginPath();
      ctx.moveTo(14.8, -9.8);
      ctx.quadraticCurveTo(15.2 + tongueReach * 0.55, -11.4, 15.6 + tongueReach, -10.8);
      ctx.stroke();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(14.8, -9.8);
      ctx.quadraticCurveTo(15.2 + tongueReach * 0.55, -11.4, 15.6 + tongueReach, -10.8);
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(15.8 + tongueReach, -10.8, 1.75, 0, Math.PI * 2);
      ctx.fill();
    }

    // Protruding Amphibian Dome Eyes (far eye + sculpted near eye with golden-amber iris & horizontal pupil)
    // Far eye turret
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.arc(12.2, -18.8, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(12.8, -18.8, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(13.2 + gaze.gx * 0.5, -18.8 + gaze.gy * 0.4, 1.35, 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Near eye turret
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(8.4, -19.4, 4.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const frogOpenRy = 2.95 * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(5.6, -19.2);
      ctx.quadraticCurveTo(8.5, -18.6, 11.4, -19.2);
      ctx.stroke();
    } else {
      const irisG = ctx.createRadialGradient(8.8, -20.0, 0.4, 8.6, -19.4, 3.2);
      irisG.addColorStop(0, '#fef08a');
      irisG.addColorStop(0.55, '#f59e0b');
      irisG.addColorStop(1, '#b45309');
      ctx.fillStyle = irisG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(8.8, -19.4, 3.05, frogOpenRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Authentic horizontal frog pupil
      const px = 9.2 + gaze.gx * 0.85;
      const py = -19.4 + gaze.gy * 0.55;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(px, py, 1.85, Math.min(0.92, frogOpenRy * 0.52), 0, 0, Math.PI * 2);
      ctx.fill();
      // Glossy catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.8, py - Math.min(0.85, frogOpenRy * 0.4), 0.78, 0, Math.PI * 2);
      ctx.fill();

      // Subtle angry/aiming upper eyelid slant
      if (isAiming || isHurt) {
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = inkEdge;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(5.2, -21.2);
        ctx.lineTo(12.2, -19.8);
        ctx.lineTo(11.6, -22.8);
        ctx.lineTo(5.6, -22.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Collar seated neatly below the frog's eye turrets on its throat
    drawPetCollarAndPendant(2.6, -14.8, 6.2, -10.4, 9.8, -6.4, 9.8, -6.2, 0.88, '#dc2626', 2.3);
    if (isFrozenMood) drawPetFrostCrystal(8, -28, 3.8);
  } else if (petId === 'siamese_cat') {
    // GATO SIAMÊS (Raro · Terrestre) — Sleek aristocratic Seal-Point Siamese cat: warm cream-champagne coat, dark espresso-chocolate face mask, tall pointed ears, chocolate stockings & sinuous S-curving whip tail, piercing sapphire-blue almond eyes.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const poiseEase = computeIdleGesture(6.8, 0.36, 1.1) * (1 - walkAmt * 0.7);
    const blinkAmt = computeOrganicBlink(4.5, 0.9);
    const gaze = computeEyeSaccade(12.7);

    const gait = t * (isHappy ? 11.4 : 9.0);
    const stepBob = Math.abs(Math.sin(gait)) * 1.15 * walkAmt;
    const breath = Math.sin(t * 2.5) * 0.45;
    const bodyY = -stepBob + breath * 0.32 + (isAiming ? 2.4 : isHurt ? -1.6 : 0);
    const inkEdge = '#1f120b';

    // Graceful grounded shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 1.6 * scale, 18.8 * scale, 4.0 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.34 * facing +
        Math.sin(gait) * 0.022 * walkAmt +
        (isHurt ? -0.11 : isAiming ? 0.075 : isDizzy ? Math.sin(t * 3.8) * 0.09 : 0)
    );
    ctx.translate(0, bodyY);

    // Long expressive Seal-Point whip tail curving upward in fluid sinusoidal motion
    const tailSway = Math.sin(t * (isHappy ? 6.2 : isAiming ? 4.8 : 2.6)) * (isHappy ? 4.8 : 3.2);
    const tailTipSway = Math.cos(t * (isHappy ? 6.2 : 2.6) - 0.6) * 3.6;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-13.8, -14.2);
    ctx.bezierCurveTo(
      -20.5,
      -17.2 + tailSway * 0.35,
      -22.5 + tailSway * 0.4,
      -26.2,
      -16.8 + tailTipSway,
      -30.2 + tailSway * 0.3
    );
    ctx.stroke();
    const tailG = ctx.createLinearGradient(-14, -14, -20, -30);
    tailG.addColorStop(0, '#c8ae8d');
    tailG.addColorStop(0.32, '#5c3c28');
    tailG.addColorStop(1, '#29170e');
    ctx.strokeStyle = tailG;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-13.8, -14.2);
    ctx.bezierCurveTo(
      -20.5,
      -17.2 + tailSway * 0.35,
      -22.5 + tailSway * 0.4,
      -26.2,
      -16.8 + tailTipSway,
      -30.2 + tailSway * 0.3
    );
    ctx.stroke();

    // Slender articulated feline legs (cream upper -> rich chocolate Seal-Point lower stockings & paws)
    const drawSiameseLeg = (lx: number, phase: number, back: boolean) => {
      const swing = Math.sin(gait + phase) * 0.42 * walkAmt;
      const knee = Math.max(0, Math.cos(gait + phase)) * 0.28 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 1.9 * walkAmt;
      ctx.save();
      ctx.translate(lx, -11.4 - lift * 0.38);
      ctx.rotate(swing);
      // Upper thigh/shoulder in warm cream
      const legG = ctx.createLinearGradient(0, 0, 0, 11.5);
      legG.addColorStop(0, back ? '#d2bca0' : '#f3e7d3');
      legG.addColorStop(0.45, back ? '#7d5a42' : '#9c785c');
      legG.addColorStop(0.75, back ? '#341e12' : '#4a2c1c');
      legG.addColorStop(1, '#24140c');
      ctx.fillStyle = legG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-2.2, -0.5);
      ctx.lineTo(2.1, -0.5);
      ctx.lineTo(1.5, 6.2);
      ctx.lineTo(-1.5, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower ankle & delicate chocolate paw
      ctx.translate(0, 5.6);
      ctx.rotate(-knee);
      ctx.fillStyle = back ? '#2b180e' : '#3d2417';
      ctx.beginPath();
      ctx.roundRect(-1.45, -0.4, 2.9, 5.8, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#24140c';
      ctx.beginPath();
      ctx.ellipse(0.95, 5.4, 2.35, 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSiameseLeg(-9.8, Math.PI, true);
    drawSiameseLeg(6.8, 0, true);

    // Lithe sculpted Siamese body (warm cream-ivory with toasted fawn spine shading)
    const bodyG = ctx.createLinearGradient(0, -23, 0, -7);
    bodyG.addColorStop(0, '#d8be9e');
    bodyG.addColorStop(0.28, '#f5ebd8');
    bodyG.addColorStop(0.75, '#efe2cb');
    bodyG.addColorStop(1, '#d8c2a5');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-14.4, -13.6);
    ctx.bezierCurveTo(-13.8, -20.0, -5.8, -21.2, 2.8, -20.6);
    ctx.bezierCurveTo(9.4, -20.2, 13.4, -18.2, 13.6, -13.2);
    ctx.bezierCurveTo(13.6, -9.2, 8.8, -7.8, 1.4, -8.4);
    ctx.bezierCurveTo(-5.8, -8.8, -14.6, -8.6, -14.4, -13.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft toasted-fawn saddle warmth on dorsal back
    ctx.fillStyle = 'rgba(130, 92, 62, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-2.0, -18.2, 9.6, 2.6, 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Foreground slender legs
    drawSiameseLeg(-6.6, 0.35, false);
    drawSiameseLeg(9.4, Math.PI + 0.35, false);

    // Aristocratic Siamese Neck & Wedge-Shaped Head with Dark Seal-Point Mask
    ctx.save();
    const headTilt =
      isHurt
        ? -0.22
        : isAiming
        ? 0.14
        : isHappy
        ? -0.1 + Math.sin(t * 6.5) * 0.045
        : isDizzy
        ? Math.sin(t * 3.8) * 0.14
        : Math.sin(gait - 0.35) * 0.025 * walkAmt - poiseEase * 0.1;
    ctx.translate(11.4, -21.8 + breath * 0.35);
    ctx.rotate(headTilt);

    // Slender cream neck connecting into shoulders
    ctx.fillStyle = '#f3e7d3';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-4.8, 4.8);
    ctx.quadraticCurveTo(-5.2, -1.0, -1.8, -3.5);
    ctx.lineTo(3.4, -1.6);
    ctx.quadraticCurveTo(2.4, 3.8, 0.6, 6.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall iconic pointed Siamese ears (rich chocolate-sepia with subtle ear-twitch)
    const earTwitch =
      isHurt ? -0.35 : isAiming ? -0.22 : poiseEase * Math.sin(t * 9.0) * 0.1;
    // Far ear
    ctx.save();
    ctx.translate(1.4, -5.6);
    ctx.rotate(0.24 + earTwitch * 0.6);
    ctx.fillStyle = '#331d12';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-2.4, 1.5);
    ctx.lineTo(0.8, -6.8);
    ctx.lineTo(3.2, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted feline cranium (cream crown transitioning into dark seal-point face)
    const headG = ctx.createRadialGradient(4.8, 0.2, 1.2, 1.8, -1.2, 8.8);
    headG.addColorStop(0, '#2a170e');
    headG.addColorStop(0.42, '#4a2b1b');
    headG.addColorStop(0.75, '#bfa283');
    headG.addColorStop(1, '#f3e7d3');
    ctx.fillStyle = headG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-5.4, -2.6);
    ctx.bezierCurveTo(-4.6, -7.2, 1.8, -7.4, 5.6, -4.0);
    ctx.lineTo(9.8, -1.2);
    ctx.quadraticCurveTo(10.6, 1.2, 8.4, 3.0);
    ctx.lineTo(2.4, 4.2);
    ctx.bezierCurveTo(-2.8, 4.6, -6.2, 1.6, -5.4, -2.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Velvety dark Seal-Point mask accent over muzzle & eye socket
    const maskG = ctx.createRadialGradient(6.6, -0.4, 0.8, 6.2, -0.4, 5.2);
    maskG.addColorStop(0, 'rgba(34, 18, 10, 0.92)');
    maskG.addColorStop(0.68, 'rgba(58, 34, 21, 0.72)');
    maskG.addColorStop(1, 'rgba(58, 34, 21, 0)');
    ctx.fillStyle = maskG;
    ctx.beginPath();
    ctx.ellipse(5.8, -0.4, 4.8, 3.4, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Near tall pointed Siamese ear (chocolate exterior + warm rose-taupe inner ear)
    ctx.save();
    ctx.translate(-2.4, -5.2);
    ctx.rotate(-0.18 + earTwitch);
    ctx.fillStyle = '#382014';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-2.6, 1.8);
    ctx.lineTo(-0.4, -7.4);
    ctx.lineTo(3.1, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b08976';
    ctx.beginPath();
    ctx.moveTo(-1.3, 0.8);
    ctx.lineTo(-0.2, -4.8);
    ctx.lineTo(1.7, 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Luminous Sapphire-Blue Siamese Almond Eye with vertical slit pupil & catchlight
    const catOpenRy = (isAiming ? 1.35 : 1.92) * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(1.6, -2.0);
      ctx.quadraticCurveTo(3.8, -1.4, 5.8, -2.2);
      ctx.stroke();
    } else {
      const eyeG = ctx.createRadialGradient(3.8, -2.2, 0.2, 3.8, -2.0, 2.5);
      eyeG.addColorStop(0, '#7dd3fc');
      eyeG.addColorStop(0.55, '#0284c7');
      eyeG.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = eyeG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(3.8, -2.0, 2.35, catOpenRy, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vertical feline slit pupil
      const px = 4.05 + gaze.gx * 0.65;
      const py = -2.0 + gaze.gy * 0.35;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(px, py, isAiming ? 0.45 : 0.62, Math.min(1.55, catOpenRy * 0.88), -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.6, py - Math.min(0.55, catOpenRy * 0.38), 0.56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate dark velvet nose & subtle feline muzzle
    ctx.fillStyle = isFrozenMood ? '#0369a1' : '#1a0e08';
    ctx.beginPath();
    ctx.moveTo(8.5, -1.2);
    ctx.lineTo(10.0, -0.6);
    ctx.lineTo(9.0, 0.5);
    ctx.closePath();
    ctx.fill();

    // Open hiss on hurt/aiming
    if (isHurt || isAiming) {
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(7.6, 1.9, 1.8, isHurt ? 1.45 : 0.95, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(8.2, 1.0);
      ctx.lineTo(8.7, 2.1);
      ctx.lineTo(9.1, 1.0);
      ctx.fill();
    }

    // Crisp delicate white whiskers
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(7.4, 0.5);
    ctx.lineTo(13.2, -0.2);
    ctx.moveTo(7.2, 1.3);
    ctx.lineTo(13.0, 1.5);
    ctx.moveTo(6.8, 2.0);
    ctx.lineTo(12.2, 3.0);
    ctx.stroke();
    ctx.restore();

    drawPetCollarAndPendant(7.2, -22.2, 10.6, -18.8, 12.4, -15.2, 12.4, -15.0, 0.9, '#0284c7', 2.3);
    if (isFrozenMood) drawPetFrostCrystal(10, -32, 3.8);
  } else if (petId === 'pitbull') {
    // CACHORRO PIT BULL (Épico · Terrestre) — Athletic Blue-Nose American Pit Bull Terrier: sculpted slate-blue muscular frame, crisp white chest blaze & socks, broad blocky jaw, studded crimson leather collar with gold tag, wagging tail & loyal panting/fierce expressions.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const pantWagEase = computeIdleGesture(6.0, 0.44, 0.4);
    const blinkAmt = computeOrganicBlink(4.3, 0.6);
    const gaze = computeEyeSaccade(13.9);

    const gait = t * (isHappy ? 11.5 : 9.2);
    const trotBob = Math.abs(Math.sin(gait)) * 1.75 * walkAmt;
    const breath = Math.sin(t * 2.8) * 0.55;
    const bodyY = -trotBob + breath * 0.36 + (isAiming ? 2.2 : isHurt ? -1.4 : 0);
    const inkEdge = '#111827';

    // Grounded contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 1.8 * scale, 22.0 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.32 * facing +
        Math.sin(gait) * 0.028 * walkAmt +
        (isHurt ? -0.1 : isAiming ? 0.065 : isDizzy ? Math.sin(t * 3.6) * 0.08 : 0)
    );
    ctx.translate(0, bodyY);

    // Energetic tapered whip tail (wags cheerfully on idle/happy, straightens on aim)
    const wagSpeed = isHappy ? 18 : pantWagEase > 0.1 ? 13 : 6.5;
    const wagAmp = isAiming ? 0.06 : isHappy ? 0.44 : 0.14 + pantWagEase * 0.28;
    ctx.save();
    ctx.translate(-14.8, -16.8);
    ctx.rotate(-0.45 + Math.sin(t * wagSpeed) * wagAmp);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -1.6);
    ctx.quadraticCurveTo(-5.8, -3.6, -10.8, -6.2);
    ctx.quadraticCurveTo(-6.2, -0.4, 0, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Muscular articulated Pit Bull legs with crisp white paws/socks
    const drawPitbullLeg = (lx: number, phase: number, back: boolean) => {
      const swing = Math.sin(gait + phase) * 0.4 * walkAmt;
      const knee = Math.max(0, Math.cos(gait + phase)) * 0.3 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 2.2 * walkAmt;
      ctx.save();
      ctx.translate(lx, -12.4 - lift * 0.4);
      ctx.rotate(swing);
      const upperG = ctx.createLinearGradient(-3, 0, 3, 7);
      upperG.addColorStop(0, back ? '#334155' : '#64748b');
      upperG.addColorStop(1, back ? '#1e293b' : '#475569');
      ctx.fillStyle = upperG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-3.2, -0.6);
      ctx.lineTo(3.1, -0.6);
      ctx.lineTo(2.4, 6.6);
      ctx.lineTo(-2.4, 6.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower foreleg + white athletic sock & padded paw
      ctx.translate(0, 6.0);
      ctx.rotate(-knee);
      ctx.fillStyle = back ? '#334155' : '#475569';
      ctx.beginPath();
      ctx.roundRect(-2.1, -0.4, 4.2, 5.8, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = back ? '#cbd5e1' : '#f1f5f9';
      ctx.beginPath();
      ctx.ellipse(1.1, 5.4, 3.0, 1.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawPitbullLeg(-10.8, Math.PI, true);
    drawPitbullLeg(7.2, 0, true);

    // Broad muscular Pit Bull torso (deep barrel chest tapering to lean athletic waist)
    const bodyG = ctx.createLinearGradient(0, -27, 0, -7);
    bodyG.addColorStop(0, '#7c8ea6');
    bodyG.addColorStop(0.32, '#57687f');
    bodyG.addColorStop(0.75, '#3b485c');
    bodyG.addColorStop(1, '#263040');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15.8, -16.2);
    ctx.bezierCurveTo(-15.4, -22.6, -7.0, -24.2, 1.5, -24.8);
    ctx.bezierCurveTo(9.2, -25.6, 15.2, -22.2, 15.8, -15.6);
    ctx.bezierCurveTo(16.2, -10.6, 11.4, -7.2, 4.2, -7.6);
    ctx.bezierCurveTo(-1.8, -8.2, -6.4, -10.8, -11.4, -10.6);
    ctx.bezierCurveTo(-14.6, -10.6, -16.2, -12.6, -15.8, -16.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp snow-white Pit Bull tuxedo chest blaze
    const blazeG = ctx.createLinearGradient(8, -20, 15, -8);
    blazeG.addColorStop(0, '#ffffff');
    blazeG.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = blazeG;
    ctx.beginPath();
    ctx.moveTo(9.2, -21.2);
    ctx.quadraticCurveTo(15.2, -17.6, 14.6, -11.4);
    ctx.quadraticCurveTo(11.6, -8.2, 7.6, -8.4);
    ctx.quadraticCurveTo(9.8, -14.2, 9.2, -21.2);
    ctx.closePath();
    ctx.fill();

    // Glossy muscular shoulder definition sheen
    ctx.fillStyle = 'rgba(226, 232, 240, 0.2)';
    ctx.beginPath();
    ctx.ellipse(2.0, -21.8, 7.8, 2.3, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Foreground legs
    drawPitbullLeg(-6.8, 0.35, false);
    drawPitbullLeg(9.8, Math.PI + 0.35, false);

    // Heavy crimson-leather studded collar + dynamic mastery/VIP pendant
    drawPetCollarAndPendant(6.6, -24.2, 11.4, -20.8, 14.2, -16.6, 14.2, -16.4, 1.04, '#b91c1c', 3.1);

    // Broad Muscular Blocky Pit Bull Head
    ctx.save();
    const headTilt =
      isHurt
        ? -0.22
        : isAiming
        ? 0.14
        : isHappy
        ? -0.14 + Math.sin(t * 7.2) * 0.05
        : isDizzy
        ? Math.sin(t * 3.5) * 0.13
        : Math.sin(gait - 0.3) * 0.03 * walkAmt - pantWagEase * 0.06;
    ctx.translate(12.2, -25.4 + breath * 0.35);
    ctx.rotate(headTilt);

    // Alert semi-pricked Pit Bull ears (back ear + front ear)
    const earPerk = isHurt ? -0.35 : isAiming ? 0.18 : Math.sin(t * 3.4) * 0.05;
    ctx.save();
    ctx.translate(2.0, -6.2);
    ctx.rotate(0.24 + earPerk * 0.7);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-2.2, 1.2);
    ctx.lineTo(0.8, -5.0);
    ctx.lineTo(2.8, 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sculpted broad skull & powerful square Pit Bull muzzle
    const headG = ctx.createRadialGradient(-0.5, -2.5, 1.5, 1.5, 0, 10.5);
    headG.addColorStop(0, '#7c8ea6');
    headG.addColorStop(0.55, '#52637a');
    headG.addColorStop(1, '#2b3648');
    ctx.fillStyle = headG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6.8, -3.6);
    ctx.bezierCurveTo(-5.6, -8.8, 1.6, -8.8, 5.8, -4.8);
    ctx.lineTo(12.2, -2.8);
    ctx.quadraticCurveTo(13.6, 0.2, 11.8, 3.2);
    ctx.lineTo(4.8, 4.8);
    ctx.bezierCurveTo(-1.4, 6.2, -7.2, 2.8, -6.8, -3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature white muzzle stripe & chin highlight
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(6.2, -3.6);
    ctx.lineTo(11.6, -2.2);
    ctx.quadraticCurveTo(12.2, 0.4, 10.6, 2.2);
    ctx.lineTo(5.6, 2.8);
    ctx.quadraticCurveTo(7.2, -0.4, 6.2, -3.6);
    ctx.closePath();
    ctx.fill();

    // Near alert rose/cropped Pit Bull ear
    ctx.save();
    ctx.translate(-3.4, -5.8);
    ctx.rotate(-0.22 + earPerk);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-2.4, 1.6);
    ctx.lineTo(-0.4, -5.4);
    ctx.lineTo(2.6, 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(-1.0, 0.6);
    ctx.lineTo(-0.2, -3.2);
    ctx.lineTo(1.2, 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Expressive jaw: friendly panting pink tongue (idle/happy) OR fierce bared canines (aiming/hurt)
    const showSnarl = isAiming || isHurt;
    const showPant = !showSnarl && (isHappy || pantWagEase > 0.22);
    if (showSnarl) {
      ctx.fillStyle = '#4c0d14';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(5.0, 2.0);
      ctx.lineTo(11.4, 1.6);
      ctx.lineTo(10.2, 4.6);
      ctx.quadraticCurveTo(6.8, 5.4, 4.6, 4.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(8.6, 1.8);
      ctx.lineTo(9.4, 3.8);
      ctx.lineTo(10.2, 1.8);
      ctx.moveTo(6.8, 4.6);
      ctx.lineTo(7.4, 3.0);
      ctx.lineTo(8.1, 4.6);
      ctx.fill();
    } else if (showPant) {
      const pantBob = Math.sin(t * 15) * 0.55;
      ctx.fillStyle = '#5c141d';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(5.2, 1.8);
      ctx.lineTo(10.8, 1.5);
      ctx.quadraticCurveTo(9.8, 4.2, 5.2, 3.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cheerful bouncing pink tongue
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#9f1239';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(8.8, 4.4 + pantBob, 1.75, 2.55, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(5.4, 2.2);
      ctx.quadraticCurveTo(8.6, 2.8, 11.2, 1.8);
      ctx.stroke();
    }

    // Glossy Blue-Nose Pit Bull nose
    ctx.fillStyle = isFrozenMood ? '#0369a1' : '#1e293b';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(12.2, -1.4, 2.1, 1.52, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(11.6, -2.0, 0.72, 0.36, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Expressive Warm Amber Pit Bull Eye
    const dogOpenRy = (isAiming ? 1.2 : 1.72) * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2.0, -3.0);
      ctx.lineTo(5.6, -2.8);
      ctx.stroke();
    } else {
      ctx.fillStyle = isAiming ? '#f59e0b' : '#d97706';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(3.8, -3.0, 2.0, dogOpenRy, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const px = 4.15 + gaze.gx * 0.62;
      const py = -3.0 + gaze.gy * 0.4;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(1.0, dogOpenRy * 0.7), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.5, py - Math.min(0.45, dogOpenRy * 0.35), 0.48, 0, Math.PI * 2);
      ctx.fill();
      // Determined brow ridge
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = showSnarl ? 1.85 : 1.35;
      ctx.beginPath();
      ctx.moveTo(1.4, showSnarl ? -5.8 : -5.1);
      ctx.lineTo(6.4, showSnarl ? -4.0 : -4.5);
      ctx.stroke();
    }
    ctx.restore();

    if (isFrozenMood) drawPetFrostCrystal(10, -36, 4.0);
  } else if (petId === 'gorilla') {
    // GORILA (Lendário · Terrestre) — Colossal Silverback Mountain Gorilla: towering broad shoulders, shimmering silver dorsal saddle over deep charcoal fur, powerful knuckle-walking forearms, iconic idle chest-beat gesture & sculpted sagittal-crest brow.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const chestBeatEase = computeIdleGesture(7.2, 0.32, 0.85) * (1 - walkAmt * 0.9);
    const blinkAmt = computeOrganicBlink(4.6, 0.8);
    const gaze = computeEyeSaccade(14.5);

    const gait = t * (isHappy ? 9.4 : 7.4);
    const stepBob = Math.abs(Math.sin(gait)) * 1.9 * walkAmt;
    const breath = Math.sin(t * 2.2) * 0.68;
    const rearLift = chestBeatEase * 3.2;
    const bodyY =
      -stepBob +
      breath * 0.45 -
      rearLift +
      (isAiming ? 2.0 : isHurt ? -1.4 : 0);
    const inkEdge = '#090b0f';

    // Understated Legendary sunlit amber-platinum rim
    const auraPulse = 0.78 + 0.22 * Math.sin(t * 2.9);
    const auraG = ctx.createRadialGradient(0, -20 * scale, 4, 0, -20 * scale, 34 * scale);
    auraG.addColorStop(0, `rgba(217, 119, 6, ${(0.14 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(0.65, `rgba(148, 163, 184, ${(0.06 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath();
    ctx.arc(0, -20 * scale, 34 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Heavy grounded titan shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 2.0 * scale, 26.0 * scale, 5.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.28 * facing +
        Math.sin(gait) * 0.03 * walkAmt -
        chestBeatEase * 0.14 +
        (isHurt ? -0.09 : isAiming ? 0.06 : isDizzy ? Math.sin(t * 3.2) * 0.07 : 0)
    );
    ctx.translate(0, bodyY);

    // Back-side short stocky primate hind leg & long massive knuckle-walking arm
    const drawGorillaHindLeg = (lx: number, phase: number, back: boolean) => {
      const swing = Math.sin(gait + phase) * 0.36 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 2.1 * walkAmt;
      ctx.save();
      ctx.translate(lx, -12.8 - lift * 0.38);
      ctx.rotate(swing);
      ctx.fillStyle = back ? '#181b21' : '#2b303a';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.roundRect(-4.2, -0.5, 8.4, 11.4, 3.2);
      ctx.fill();
      ctx.stroke();
      // Broad dark primate foot
      ctx.fillStyle = '#14171c';
      ctx.beginPath();
      ctx.ellipse(1.5, 11.2, 4.6, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawGorillaArm = (ax: number, phase: number, back: boolean) => {
      const beatWave = chestBeatEase * Math.sin(t * 18 + (back ? Math.PI : 0));
      const swing =
        chestBeatEase > 0.12
          ? -0.62 - beatWave * 0.28
          : isHurt && !back
          ? -0.78 + Math.sin(t * 14) * 0.15
          : Math.sin(gait + phase) * 0.38 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 2.5 * walkAmt;
      ctx.save();
      ctx.translate(ax, -23.8 - lift * 0.32);
      ctx.rotate(swing);
      // Massive upper bicep
      const bicepG = ctx.createLinearGradient(-5, 0, 5, 13);
      bicepG.addColorStop(0, back ? '#22262e' : '#3a414e');
      bicepG.addColorStop(1, back ? '#111318' : '#1e222a');
      ctx.fillStyle = bicepG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5.0, -0.5);
      ctx.lineTo(5.2, -0.5);
      ctx.lineTo(4.4, 12.2);
      ctx.lineTo(-4.4, 12.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Massive muscular forearm + curled knuckles (flexes inward during chest beat!)
      ctx.translate(0, 11.2);
      ctx.rotate(chestBeatEase > 0.12 ? -0.95 + beatWave * 0.35 : -0.14);
      ctx.fillStyle = back ? '#181b21' : '#2a2f3a';
      ctx.beginPath();
      ctx.roundRect(-4.2, -0.5, 8.4, 11.8, 3.0);
      ctx.fill();
      ctx.stroke();
      // Leathery dark curled knuckles
      ctx.fillStyle = '#111317';
      ctx.beginPath();
      ctx.ellipse(0.8, 11.4, 4.4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawGorillaHindLeg(-12.6, Math.PI, true);
    drawGorillaArm(7.2, 0, true);

    // Colossal Sloping Silverback Torso (towering broad shoulders -> compact muscular hips)
    const bodyG = ctx.createLinearGradient(-14, -36, 14, -6);
    bodyG.addColorStop(0, '#373e4a');
    bodyG.addColorStop(0.35, '#22262e');
    bodyG.addColorStop(0.72, '#14171d');
    bodyG.addColorStop(1, '#0b0d11');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(-17.8, -14.2);
    ctx.bezierCurveTo(-17.6, -22.8, -9.2, -29.2, 0.5, -33.2);
    ctx.bezierCurveTo(7.4, -36.0, 14.8, -33.4, 16.6, -25.6);
    ctx.bezierCurveTo(18.2, -18.8, 15.6, -11.4, 10.6, -8.8);
    ctx.bezierCurveTo(4.2, -6.2, -4.6, -6.8, -11.4, -7.8);
    ctx.bezierCurveTo(-16.0, -8.6, -18.0, -10.8, -17.8, -14.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Shimmering Silverback Dorsal Saddle across back & upper shoulders
    const silverG = ctx.createLinearGradient(-12, -31, 6, -14);
    silverG.addColorStop(0, '#e2e8f0');
    silverG.addColorStop(0.45, '#94a3b8');
    silverG.addColorStop(1, 'rgba(71, 85, 105, 0.12)');
    ctx.fillStyle = silverG;
    ctx.beginPath();
    ctx.moveTo(-14.6, -16.8);
    ctx.bezierCurveTo(-13.8, -24.2, -4.8, -30.2, 4.6, -32.4);
    ctx.bezierCurveTo(7.6, -28.4, 4.4, -20.6, -2.6, -16.8);
    ctx.bezierCurveTo(-8.2, -14.2, -13.4, -14.2, -14.6, -16.8);
    ctx.closePath();
    ctx.fill();

    // Sculpted dark leathery barrel pectorals
    ctx.fillStyle = 'rgba(15, 17, 23, 0.55)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(10.6, -17.6, 4.8, 5.2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Foreground stocky hind leg & massive foreground knuckle-walking arm
    drawGorillaHindLeg(-8.6, 0.35, false);
    drawGorillaArm(10.4, Math.PI + 0.35, false);

    // Iconic Sculpted Silverback Head (sagittal crest dome, heavy overhanging brow, flared nostrils & roaring canines)
    ctx.save();
    const headTilt =
      isHurt
        ? -0.2
        : isAiming
        ? 0.14
        : isHappy
        ? -0.14 + Math.sin(t * 6.5) * 0.05
        : isDizzy
        ? Math.sin(t * 3.5) * 0.12
        : Math.sin(gait - 0.3) * 0.03 * walkAmt - chestBeatEase * 0.18;
    ctx.translate(13.4, -30.8 + breath * 0.35);
    ctx.rotate(headTilt);

    // Tall muscular sagittal-crest cranium
    const craniumG = ctx.createRadialGradient(-2.0, -5.0, 1.5, 0, -1, 11.2);
    craniumG.addColorStop(0, '#475569');
    craniumG.addColorStop(0.45, '#1f242d');
    craniumG.addColorStop(1, '#0d0f14');
    ctx.fillStyle = craniumG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-7.6, -2.4);
    ctx.bezierCurveTo(-7.8, -9.8, -1.6, -12.6, 4.2, -8.8);
    ctx.bezierCurveTo(7.4, -6.8, 8.8, -3.2, 10.6, 0.2);
    ctx.quadraticCurveTo(11.4, 4.2, 8.2, 6.2);
    ctx.lineTo(1.2, 6.6);
    ctx.bezierCurveTo(-4.8, 6.4, -7.6, 2.8, -7.6, -2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small rounded primate ear tucked behind brow
    ctx.fillStyle = '#272c36';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(-4.2, -1.2, 1.8, 2.3, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leathery charcoal facial plate & flared nostrils
    ctx.fillStyle = '#181c23';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(5.8, 1.0, 4.8, 4.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Prominent overhanging supraorbital brow ridge
    ctx.fillStyle = '#2b313c';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-0.4, -5.2);
    ctx.quadraticCurveTo(5.6, -6.6, 9.2, -3.2);
    ctx.quadraticCurveTo(5.4, -2.6, 0.4, -2.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wide sculpted gorilla nostrils
    ctx.fillStyle = '#090a0d';
    ctx.beginPath();
    ctx.ellipse(7.8, 0.1, 1.25, 0.9, 0.2, 0, Math.PI * 2);
    ctx.ellipse(9.8, -0.1, 1.0, 0.8, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Roaring / fierce bared jaw on chest-beat, aiming, or hurt
    const roarOpen =
      isHurt
        ? 4.4
        : isAiming
        ? 3.4 + Math.sin(t * 7.2) * 0.35
        : chestBeatEase > 0.25
        ? chestBeatEase * 4.2
        : 0;
    if (roarOpen > 0.3) {
      ctx.fillStyle = '#4c0d14';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3.2, 2.4);
      ctx.lineTo(10.0, 2.2);
      ctx.lineTo(9.0, 3.2 + roarOpen);
      ctx.quadraticCurveTo(5.4, 4.8 + roarOpen, 2.8, 3.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gleaming silverback canines
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(7.4, 2.3);
      ctx.lineTo(8.1, 2.3 + roarOpen * 0.56);
      ctx.lineTo(8.8, 2.3);
      ctx.moveTo(6.2, 3.2 + roarOpen * 0.85);
      ctx.lineTo(6.8, 3.0 + roarOpen * 0.3);
      ctx.lineTo(7.5, 3.2 + roarOpen * 0.85);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#090a0d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(4.0, 3.2);
      ctx.quadraticCurveTo(7.0, 3.6, 9.6, 2.8);
      ctx.stroke();
    }

    // Breath vapor plume on roar or aiming
    drawBreathPlume(
      12.4,
      1.8,
      1,
      -0.32,
      isAiming || isHurt ? 2.1 : 1.6,
      8.0,
      isAiming || isHurt ? 0.85 : chestBeatEase * 0.78
    );

    // Deep-set Intense Amber Primate Eye beneath heavy brow
    const apeOpenRy = (isAiming ? 1.1 : 1.55) * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(2.4, -2.0);
      ctx.lineTo(5.8, -2.0);
      ctx.stroke();
    } else {
      ctx.fillStyle = isAiming || chestBeatEase > 0.4 ? '#f59e0b' : '#b45309';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(4.2, -2.0, 1.9, apeOpenRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const px = 4.5 + gaze.gx * 0.55;
      const py = -2.0 + gaze.gy * 0.35;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(px, py, Math.min(0.95, apeOpenRy * 0.72), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.45, py - Math.min(0.4, apeOpenRy * 0.35), 0.46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawPetCollarAndPendant(8.4, -32.6, 13.4, -26.8, 15.8, -20.2, 15.6, -20.0, 1.15, '#b45309', 3.6);
    if (isFrozenMood) drawPetFrostCrystal(12, -43, 4.4);
  } else if (petId === 'tiger') {
    // TIGRE (Mítico · Terrestre) — Majestic Royal Bengal Tiger: blazing burnt-tangerine coat, snow-white belly & cheek ruffs, bold calligraphic jet-black stripes, sweeping black-ringed tail, piercing molten-gold feline eyes & apex-predator roar.
    const isHurt = mood === 'hurt';
    const isHappy = mood === 'happy';
    const isAiming = mood === 'aiming';
    const isDizzy = mood === 'dizzy';
    const roarEase = computeIdleGesture(7.4, 0.34, 1.35) * (1 - walkAmt * 0.65);
    const blinkAmt = computeOrganicBlink(4.4, 0.5);
    const gaze = computeEyeSaccade(15.2);

    const gait = t * (isHappy ? 10.2 : 8.2);
    const prowlBob = Math.abs(Math.sin(gait)) * 1.45 * walkAmt;
    const breath = Math.sin(t * 2.35) * 0.58;
    const bodyY =
      -prowlBob +
      breath * 0.4 +
      (isAiming ? 2.8 : isHurt ? -1.4 : -roarEase * 0.9);
    const inkEdge = '#1c0f06';

    // Subtle Mythic fiery-gold & crimson aura rim
    const auraPulse = 0.8 + 0.2 * Math.sin(t * 3.1);
    const auraG = ctx.createRadialGradient(0, -18 * scale, 4, 0, -18 * scale, 35 * scale);
    auraG.addColorStop(0, `rgba(249, 115, 22, ${(0.18 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(0.58, `rgba(244, 63, 94, ${(0.08 * auraPulse).toFixed(2)})`);
    auraG.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath();
    ctx.arc(0, -18 * scale, 35 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Grounded apex predator shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 1.9 * scale, 26.2 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing * scale, scale);
    ctx.rotate(
      slope * 0.3 * facing +
        Math.sin(gait) * 0.024 * walkAmt -
        roarEase * 0.03 +
        (isHurt ? -0.09 : isAiming ? 0.07 : isDizzy ? Math.sin(t * 3.4) * 0.075 : 0)
    );
    ctx.translate(0, bodyY);

    // Long heavy ringed Bengal tiger tail sweeping in fluid S-wave
    const tailWave = Math.sin(t * (isAiming ? 5.2 : 2.5)) * (isAiming ? 3.8 : 2.8);
    const drawTailCurve = (w: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(-17.8, -16.8);
      ctx.bezierCurveTo(
        -24.2,
        -15.2 + tailWave * 0.45,
        -27.8,
        -21.6 + tailWave,
        -23.4,
        -27.4 + tailWave * 0.6
      );
      ctx.stroke();
    };
    drawTailCurve(5.6, inkEdge);
    drawTailCurve(3.6, '#f97316');
    // Black rings + jet-black tail tip
    ctx.strokeStyle = '#180d05';
    ctx.lineWidth = 2.0;
    [
      { x: -21.2, y: -16.4 + tailWave * 0.25 },
      { x: -24.8, y: -18.6 + tailWave * 0.55 },
      { x: -25.8, y: -22.2 + tailWave * 0.72 },
      { x: -24.6, y: -25.2 + tailWave * 0.65 },
    ].forEach((ring) => {
      ctx.beginPath();
      ctx.moveTo(ring.x - 1.4, ring.y - 1.1);
      ctx.lineTo(ring.x + 1.4, ring.y + 1.1);
      ctx.stroke();
    });
    ctx.fillStyle = '#180d05';
    ctx.beginPath();
    ctx.arc(-23.4, -27.4 + tailWave * 0.6, 2.05, 0, Math.PI * 2);
    ctx.fill();

    // Muscular articulated Bengal Tiger legs with stripes, white inner paws & retractable claws
    const drawTigerLeg = (lx: number, phase: number, back: boolean, frontSwipe = false) => {
      const swing =
        frontSwipe && isHurt
          ? -0.68 + Math.sin(t * 14) * 0.14
          : Math.sin(gait + phase) * 0.42 * walkAmt;
      const knee = Math.max(0, Math.cos(gait + phase)) * 0.3 * walkAmt;
      const lift = Math.max(0, Math.cos(gait + phase)) * 2.4 * walkAmt;
      ctx.save();
      ctx.translate(lx, -13.6 - lift * 0.4);
      ctx.rotate(swing);
      const upperG = ctx.createLinearGradient(-4, 0, 4, 8);
      upperG.addColorStop(0, back ? '#b4480b' : '#fb923c');
      upperG.addColorStop(1, back ? '#7c2d12' : '#ea580c');
      ctx.fillStyle = upperG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.0, -0.5);
      ctx.lineTo(3.8, -0.5);
      ctx.lineTo(3.0, 7.2);
      ctx.lineTo(-3.0, 7.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tiger stripes on upper leg
      ctx.strokeStyle = '#180d05';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-3.1, 2.2);
      ctx.lineTo(1.2, 3.0);
      ctx.moveTo(-2.6, 4.8);
      ctx.lineTo(1.5, 5.4);
      ctx.stroke();

      // Lower forelimb + broad snow-white padded paw
      ctx.translate(0, 6.5);
      ctx.rotate(-knee);
      ctx.fillStyle = back ? '#9a3412' : '#f97316';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-2.7, -0.4, 5.4, 6.4, 2.0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = back ? '#e2e8f0' : '#fff7ed';
      ctx.beginPath();
      ctx.ellipse(1.4, 5.8, 3.9, 1.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gleaming feline claws when aiming or hurt
      if (isAiming || isHurt) {
        ctx.fillStyle = '#fefce8';
        ctx.strokeStyle = inkEdge;
        ctx.lineWidth = 0.65;
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.moveTo(4.0 + c * 0.55, 5.0 + c * 0.35);
          ctx.lineTo(6.0 + c * 0.55, 6.4 + c * 0.28);
          ctx.lineTo(4.0 + c * 0.55, 6.2 + c * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    };
    drawTigerLeg(-12.6, Math.PI, true);
    drawTigerLeg(8.6, 0, true);

    // Long Supple Muscular Bengal Tiger Body
    const bodyG = ctx.createLinearGradient(0, -29, 0, -7);
    bodyG.addColorStop(0, '#fb923c');
    bodyG.addColorStop(0.4, '#f97316');
    bodyG.addColorStop(0.76, '#c2410c');
    bodyG.addColorStop(1, '#fff7ed');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-18.6, -16.8);
    ctx.bezierCurveTo(-18.2, -24.4, -9.0, -26.8, 1.2, -27.2);
    ctx.bezierCurveTo(9.8, -27.6, 16.4, -24.6, 17.6, -17.4);
    ctx.bezierCurveTo(18.2, -12.0, 13.4, -8.2, 5.2, -8.2);
    ctx.bezierCurveTo(-2.4, -8.2, -7.8, -10.0, -13.6, -9.8);
    ctx.bezierCurveTo(-17.4, -9.8, -19.0, -12.6, -18.6, -16.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp snow-white underbelly & muscular chest ruff
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.moveTo(-13.8, -10.8);
    ctx.quadraticCurveTo(2.0, -12.6, 16.0, -16.2);
    ctx.quadraticCurveTo(15.2, -9.8, 6.2, -8.8);
    ctx.quadraticCurveTo(-5.4, -8.6, -13.8, -10.8);
    ctx.closePath();
    ctx.fill();

    // Iconic Bold Calligraphic Jet-Black Bengal Tiger Stripes across spine & flanks
    ctx.fillStyle = '#180d05';
    [
      [[-14.2, -21.2], [-11.8, -22.2], [-12.8, -13.6], [-15.0, -16.2]],
      [[-9.2, -24.2], [-6.6, -24.8], [-8.0, -13.8], [-10.0, -16.6]],
      [[-3.8, -25.8], [-1.2, -26.2], [-2.8, -14.2], [-4.8, -17.4]],
      [[1.6, -26.4], [4.2, -26.4], [2.4, -14.8], [0.6, -18.2]],
      [[7.2, -25.8], [9.6, -25.0], [7.8, -15.6], [6.0, -18.6]],
      [[12.0, -23.6], [14.0, -22.2], [12.0, -16.8], [10.8, -19.2]],
    ].forEach((pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.quadraticCurveTo(pts[2][0] + 0.8, pts[2][1], pts[2][0], pts[2][1]);
      ctx.quadraticCurveTo(pts[3][0] - 0.6, pts[3][1], pts[0][0], pts[0][1]);
      ctx.closePath();
      ctx.fill();
    });

    // Foreground powerful legs
    drawTigerLeg(-8.0, 0.35, false);
    drawTigerLeg(11.4, Math.PI + 0.35, false, true);

    // Majestic Royal Bengal Tiger Head (broad cheek ruffs, black forehead stripes, glowing molten-gold eyes & saber roar)
    ctx.save();
    const headTilt =
      isHurt
        ? -0.22
        : isAiming
        ? 0.14
        : isHappy
        ? -0.14 + Math.sin(t * 6.5) * 0.045
        : isDizzy
        ? Math.sin(t * 3.5) * 0.13
        : Math.sin(gait - 0.35) * 0.03 * walkAmt - roarEase * 0.14;
    ctx.translate(15.4, -24.4 + breath * 0.38 - roarEase * 0.8);
    ctx.rotate(headTilt);

    // Rounded black-backed tiger ears with iconic white ocelli spots
    const earPin = isHurt ? -0.4 : isAiming ? -0.24 : Math.sin(t * 3.1) * 0.04;
    [
      { x: -4.2, y: -6.8, r: -0.22 + earPin },
      { x: 1.8, y: -7.0, r: 0.16 + earPin * 0.7 },
    ].forEach((ear) => {
      ctx.save();
      ctx.translate(ear.x, ear.y);
      ctx.rotate(ear.r);
      ctx.fillStyle = '#180d05';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.7, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.ellipse(0.2, 0.2, 1.35, 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Broad sculpted feline cranium & majestic tufted cheek ruff
    const headG = ctx.createRadialGradient(-0.5, -3.0, 1.5, 1.0, 0, 10.6);
    headG.addColorStop(0, '#fb923c');
    headG.addColorStop(0.55, '#ea580c');
    headG.addColorStop(1, '#9a3412');
    ctx.fillStyle = headG;
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7.6, -3.6);
    ctx.bezierCurveTo(-6.2, -9.2, 1.8, -9.4, 6.2, -5.0);
    ctx.lineTo(12.2, -2.4);
    ctx.quadraticCurveTo(13.4, 0.8, 11.4, 3.6);
    ctx.lineTo(4.6, 5.4);
    ctx.bezierCurveTo(-1.8, 6.8, -8.2, 3.6, -7.6, -3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow-white cheek ruff, chin & muzzle pads
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.moveTo(-5.8, 1.2);
    ctx.quadraticCurveTo(-2.0, 5.8, 4.4, 4.8);
    ctx.lineTo(11.0, 3.0);
    ctx.quadraticCurveTo(11.8, 0.6, 9.6, -0.4);
    ctx.quadraticCurveTo(4.6, 1.8, -1.6, -0.2);
    ctx.closePath();
    ctx.fill();

    // Crisp black facial & cheek stripes
    ctx.strokeStyle = '#180d05';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-3.4, -7.2);
    ctx.lineTo(0.2, -5.8);
    ctx.moveTo(-1.2, -7.8);
    ctx.lineTo(2.4, -6.2);
    ctx.moveTo(-4.8, 0.2);
    ctx.lineTo(-0.4, 1.2);
    ctx.moveTo(-4.0, 2.6);
    ctx.lineTo(0.4, 3.2);
    ctx.stroke();

    // Fierce apex predator roaring jaw with gleaming saber fangs
    const tigerRoar =
      isHurt
        ? 4.6
        : isAiming
        ? 3.4 + Math.sin(t * 7.5) * 0.35
        : roarEase > 0.3
        ? (roarEase - 0.3) * 4.4
        : 0;
    if (tigerRoar > 0.3) {
      ctx.fillStyle = '#5c0c16';
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(4.8, 2.0);
      ctx.lineTo(11.4, 1.6);
      ctx.lineTo(10.2, 3.0 + tigerRoar);
      ctx.quadraticCurveTo(6.8, 4.6 + tigerRoar, 4.4, 3.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (tigerRoar > 1.4) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.ellipse(7.6, 3.0 + tigerRoar * 0.65, 2.1, 0.9, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      // Saber tiger fangs
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(8.8, 1.8);
      ctx.lineTo(9.6, 1.8 + tigerRoar * 0.62);
      ctx.lineTo(10.4, 1.8);
      ctx.moveTo(7.4, 3.0 + tigerRoar * 0.86);
      ctx.lineTo(8.0, 2.8 + tigerRoar * 0.26);
      ctx.lineTo(8.7, 3.0 + tigerRoar * 0.86);
      ctx.fill();
    } else {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(5.8, 2.4);
      ctx.quadraticCurveTo(8.8, 2.8, 11.2, 1.8);
      ctx.stroke();
    }

    // Rose-terracotta feline nose
    ctx.fillStyle = isFrozenMood ? '#0369a1' : '#be4b49';
    ctx.strokeStyle = inkEdge;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(10.8, -2.0);
    ctx.lineTo(12.8, -1.2);
    ctx.lineTo(11.6, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long crisp snow-white tiger whiskers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 0.82;
    ctx.beginPath();
    ctx.moveTo(8.6, 0.6);
    ctx.lineTo(15.2, -0.4);
    ctx.moveTo(8.4, 1.6);
    ctx.lineTo(15.0, 1.8);
    ctx.moveTo(7.8, 2.5);
    ctx.lineTo(14.0, 3.6);
    ctx.stroke();

    // Warm fiery predator breath vapor when roaring or aiming
    drawBreathPlume(
      14.4,
      1.2,
      1,
      -0.32,
      isAiming || isHurt ? 2.2 : 1.6,
      8.5,
      isAiming || isHurt ? 0.92 : roarEase * 0.82,
      '254, 243, 199'
    );

    // Piercing Molten-Gold Feline Eye with vertical slit pupil & fierce brow
    const tigerOpenRy = (isAiming ? 1.22 : 1.78) * Math.max(0.08, 1 - blinkAmt * 0.94);
    if (blinkAmt > 0.84) {
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(2.0, -3.2);
      ctx.lineTo(5.8, -3.0);
      ctx.stroke();
    } else {
      const eyeG = ctx.createRadialGradient(4.0, -3.2, 0.2, 4.0, -3.2, 2.4);
      eyeG.addColorStop(0, '#fef08a');
      eyeG.addColorStop(0.55, '#f59e0b');
      eyeG.addColorStop(1, '#b45309');
      ctx.fillStyle = eyeG;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(4.0, -3.2, 2.25, tigerOpenRy, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const px = 4.3 + gaze.gx * 0.65;
      const py = -3.2 + gaze.gy * 0.35;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(px, py, isAiming ? 0.45 : 0.62, Math.min(1.45, tigerOpenRy * 0.85), -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.55, py - Math.min(0.48, tigerOpenRy * 0.36), 0.52, 0, Math.PI * 2);
      ctx.fill();

      // White brow spot + fierce dark brow line
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.ellipse(3.6, -5.6, 1.6, 0.75, -0.15, 0, Math.PI * 2);
      ctx.fill();
      const fierceBrow = isAiming || isHurt || roarEase > 0.45;
      ctx.strokeStyle = inkEdge;
      ctx.lineWidth = fierceBrow ? 1.95 : 1.45;
      ctx.beginPath();
      ctx.moveTo(1.2, fierceBrow ? -6.2 : -5.6);
      ctx.lineTo(6.8, fierceBrow ? -4.2 : -4.7);
      ctx.stroke();
    }
    ctx.restore();

    drawPetCollarAndPendant(10.2, -26.8, 14.6, -21.8, 16.6, -16.0, 16.4, -15.8, 1.12, '#991b1b', 3.4);
    if (isFrozenMood) drawPetFrostCrystal(12, -38, 4.4);
  }

  ctx.restore();
}

function drawTinySparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = Math.cos(a) * r;
    const oy = Math.sin(a) * r;
    const ix = Math.cos(mid) * (r * 0.25);
    const iy = Math.sin(mid) * (r * 0.25);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Sculpted dark-inked RPG title banner rendered on canvas directly above a fighter's head
 * for any of the 20 Mission Titles (matching the exact aesthetic of the 10 Rank Reward banners).
 */
function drawCanvasMissionTitle(
  ctx: CanvasRenderingContext2D,
  title: TitleDef,
  cx: number,
  cy: number,
  scale: number,
  time: number
): void {
  const isGrand = Boolean(title.hasGrandCrest) || title.rarity === 'legendary' || title.rarity === 'mythic';
  const isMythic = title.rarity === 'mythic';
  const fontSize = Math.max(8.2, 9.0 * scale);
  const label = title.name.toUpperCase();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.font = `800 ${fontSize}px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif`;
  const textW = ctx.measureText(label).width;
  const padX = (isGrand ? 17 : 13) * scale;
  const bodyW = Math.max(66 * scale, textW + padX * 2);
  const bodyH = (isGrand ? 17.5 : 15.5) * scale;
  const halfW = bodyW * 0.5;
  const halfH = bodyH * 0.5;
  const wingW = (isGrand ? 13 : 8.5) * scale;

  // Rarity metallic palette for frame, wings & gem
  let frameTop = '#cbd5e1';
  let frameMid = '#64748b';
  let frameBot = '#334155';
  let bgLeft = '#1e293b';
  let bgMid = '#334155';
  let gemColor = title.borderColor || '#38bdf8';
  let glowColor = title.glowColor || 'rgba(148,163,184,0.4)';

  if (title.rarity === 'mythic') {
    frameTop = '#fef9c3';
    frameMid = '#f59e0b';
    frameBot = '#b45309';
    bgLeft = '#1e1b4b';
    bgMid = '#312e81';
    gemColor = '#38bdf8';
  } else if (title.rarity === 'legendary') {
    frameTop = '#fde68a';
    frameMid = '#d97706';
    frameBot = '#78350f';
    bgLeft = '#3b0764';
    bgMid = '#6d28d9';
    gemColor = title.borderColor || '#facc15';
  } else if (title.rarity === 'epic') {
    frameTop = '#e2e8f0';
    frameMid = title.borderColor || '#818cf8';
    frameBot = '#312e81';
    bgLeft = '#0f172a';
    bgMid = '#1e3a8a';
  } else if (title.rarity === 'rare') {
    frameTop = '#f1f5f9';
    frameMid = title.borderColor || '#38bdf8';
    frameBot = '#1e293b';
    bgLeft = '#0f172a';
    bgMid = '#1e293b';
  }

  // Soft pulsing ambient glow behind banner
  const breath = 0.5 + 0.5 * Math.sin(time * 2.5 + cx * 0.01);
  ctx.save();
  if (useCanvasShadows()) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = (isGrand ? 11 : 7) * scale * (0.85 + breath * 0.25);
  }

  const metalGrad = ctx.createLinearGradient(0, -halfH - 3 * scale, 0, halfH + 3 * scale);
  metalGrad.addColorStop(0, frameTop);
  metalGrad.addColorStop(0.5, frameMid);
  metalGrad.addColorStop(1, frameBot);

  // Swept metallic wings on left & right
  ctx.fillStyle = metalGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.4, 1.8 * scale);
  ctx.lineJoin = 'round';

  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(dir * (halfW - 2 * scale), -halfH + 1.5 * scale);
    ctx.lineTo(dir * (halfW + wingW), -halfH - (isGrand ? 4.5 : 2.5) * scale);
    ctx.lineTo(dir * (halfW + wingW * 0.72), 0);
    ctx.lineTo(dir * (halfW + wingW * 0.42), halfH + 0.8 * scale);
    ctx.lineTo(dir * (halfW - 2 * scale), halfH - 1 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isGrand) {
      // Secondary lower feather fin
      ctx.beginPath();
      ctx.moveTo(dir * (halfW + 1 * scale), 1 * scale);
      ctx.lineTo(dir * (halfW + wingW * 0.92), -1.5 * scale);
      ctx.lineTo(dir * (halfW + wingW * 0.55), halfH + 3.2 * scale);
      ctx.lineTo(dir * (halfW - 1.5 * scale), halfH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });

  // Outer sculpted chamfered metallic banner border
  const cham = 5.5 * scale;
  ctx.fillStyle = metalGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW + cham, -halfH);
  ctx.lineTo(halfW - cham, -halfH);
  ctx.lineTo(halfW, 0);
  ctx.lineTo(halfW - cham, halfH);
  ctx.lineTo(-halfW + cham, halfH);
  ctx.lineTo(-halfW, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Inner dark rich enamel ribbon plate
  const inset = 2.0 * scale;
  const innerGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  innerGrad.addColorStop(0, bgLeft);
  innerGrad.addColorStop(0.5, bgMid);
  innerGrad.addColorStop(1, bgLeft);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-halfW + cham + inset * 0.4, -halfH + inset);
  ctx.lineTo(halfW - cham - inset * 0.4, -halfH + inset);
  ctx.lineTo(halfW - inset, 0);
  ctx.lineTo(halfW - cham - inset * 0.4, halfH - inset);
  ctx.lineTo(-halfW + cham + inset * 0.4, halfH - inset);
  ctx.lineTo(-halfW + inset, 0);
  ctx.closePath();
  ctx.fillStyle = innerGrad;
  ctx.fill();

  // Animated diagonal metallic sheen sweep clipped inside banner
  ctx.clip();
  const cycle = 3.8;
  const phase = ((time + cx * 0.004) % cycle) / cycle;
  if (phase < 0.36) {
    const p = phase / 0.36;
    const sx = (-0.7 + p * 2.4) * bodyW - halfW;
    const sheen = ctx.createLinearGradient(sx - 18 * scale, -halfH, sx + 18 * scale, halfH);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.38)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-halfW, -halfH, bodyW, bodyH);
  }
  // Subtle top glossy rim inside plate
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(-halfW, -halfH + inset, bodyW, bodyH * 0.36);
  ctx.restore();

  // Top crest crown spike on grand/mythic titles
  if (isGrand) {
    ctx.fillStyle = metalGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.3, 1.5 * scale);
    ctx.beginPath();
    ctx.moveTo(-6 * scale, -halfH + 0.5 * scale);
    ctx.lineTo(0, -halfH - (isMythic ? 5.6 : 4.2) * scale);
    ctx.lineTo(6 * scale, -halfH + 0.5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Bottom faceted diamond gemstone clasp
  const gemR = (isGrand ? 4.2 : 3.2) * scale;
  ctx.fillStyle = gemColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(0, halfH - gemR * 0.72);
  ctx.lineTo(gemR, halfH + 0.4 * scale);
  ctx.lineTo(0, halfH + gemR * 0.95);
  ctx.lineTo(-gemR, halfH + 0.4 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-gemR * 0.22, halfH - gemR * 0.12, Math.max(0.8, 1.0 * scale), 0, Math.PI * 2);
  ctx.fill();

  // Crisp high-contrast uppercase title text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2.0, 2.5 * scale);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeText(label, 0, 0.4 * scale);
  ctx.fillStyle = isMythic ? '#fef9c3' : '#ffffff';
  ctx.fillText(label, 0, 0.4 * scale);

  ctx.restore();
}

/**
 * Upgraded 2D Comic-Cartoon Character Renderer (Masculino & Feminino)
 * Rich cel-shaded gradients, tailored outfits, refined hair & cap geometry, progressive battle injuries,
 * under-HP VIP badge placement (right side), overhead Title, and larger fluidly animated Rank Icon!
 */
export function drawFighter(
  ctx: CanvasRenderingContext2D,
  characterId: CharacterId,
  weaponKind: WeaponKind,
  x: number,
  y: number,
  facing: 1 | -1,
  options: {
    time: number;
    hpRatio: number;
    smoothAimPower?: number;
    smoothAimAngle?: number;
    isAimingNow?: boolean;
    hurtTimer?: number;
    throwAnimTimer?: number;
    dizzy?: boolean;
    showWeapon?: boolean;
    weaponSkin?: WeaponSkinId;
    outfitId?: OutfitId;
    outfitColor?: OutfitColorId;
    eyesId?: EyeStyleId;
    mouthId?: MouthAccessoryId;
    hairId?: HairId;
    hairColor?: HairColorId;
    wingsId?: WingId;
    earringId?: EarringId;
    hatId?: HatId;
    scale?: number;
    squashX?: number;
    squashY?: number;
    bodyOffsetX?: number;
    bodyOffsetY?: number;
    torsoTilt?: number;
    headTilt?: number;
    hairSwing?: number;
    readyBlend?: number;
    stridePhase?: number;
    walkBlend?: number;
    lastLaunchAngle?: number;
    terrainSlope?: number;
    throwArmAngle?: number;
    frontArmAngle?: number;
    displayHpRatio?: number;
    damageTrailRatio?: number;
    currentHp?: number;
    maxHp?: number;
    energyRatio?: number;
    currentEnergy?: number;
    maxEnergy?: number;
    frozenTurns?: number;
    lookTargetX?: number;
    lookTargetY?: number;
    isBlinking?: boolean;
    victoryJumpTimer?: number;
    deathOffsetX?: number;
    deathOffsetY?: number;
    deathRot?: number;
    deathScale?: number;
    deathHidden?: boolean;
    wind?: number;
    emoteText?: string | null;
    emoteEmojiId?: string | null;
    emoteBubbleId?: ChatBubbleId;
    emoteTimer?: number;
    emoteMaxDuration?: number;
    rankPoints?: number;
    level?: number;
    vipLevel?: number;
    selectedTitle?: TitleId;
    isDead?: boolean;
    nameLabel?: string;
    showNameplate?: boolean;
    showUnderHud?: boolean;
    isActiveTurn?: boolean;
    side?: 'left' | 'right';
    forceSmile?: boolean;
    heldSpecialKind?: 'normal' | 'freeze' | 'paper_plane';
  }
): void {
  if (options.deathHidden) return;

  const def = CHARACTER_MAP[characterId] ?? CHARACTER_MAP.masculino;
  const safeCharId = def.id;
  const { palette } = def;
  const outfitId: OutfitId = options.outfitId ?? 'default';
  const outfitColor: OutfitColorId = options.outfitColor ?? 'original';
  const eyesId: EyeStyleId = options.eyesId ?? 'default';
  const mouthId: MouthAccessoryId = options.mouthId ?? 'none';
  const hairId: HairId = options.hairId ?? 'default';
  const hairColor: HairColorId = options.hairColor ?? 'original';
  const wingsId: WingId = options.wingsId ?? 'none';
  const earringId: EarringId = options.earringId ?? 'none';
  const hatId: HatId = options.hatId ?? 'none';
  const activeHairDye = hairColor !== 'original' ? HAIR_COLOR_MAP[hairColor] : null;
  const hairBase = activeHairDye ? activeHairDye.baseHex : palette.hair;
  const hairShine = activeHairDye ? activeHairDye.shineHex : palette.hairShine;
  const hairDark = activeHairDye
    ? activeHairDye.darkHex
    : characterId === 'masculino'
    ? '#46210e'
    : '#421c0e';
  const hairDeep = activeHairDye
    ? activeHairDye.darkHex
    : characterId === 'masculino'
    ? '#2a1106'
    : '#280f07';
  const hairOutline = activeHairDye
    ? hairColor === 'platinum_white' || hairColor === 'silver_ash'
      ? '#334155'
      : '#120b18'
    : '#2b1206';
  void safeCharId;

  // Resolve full painterly wardrobe palette for default + 5 themed outfits
  type OutfitTheme = {
    pants: [string, string, string];
    pantsBack: [string, string, string];
    skirt: [string, string, string];
    boot: [string, string, string];
    bootBack: [string, string, string];
    bootCuff: string;
    cape: [string, string, string];
    capeEdge: string;
    vest: [string, string, string, string];
    vestEdge: string;
    underShirt: [string, string, string];
    vNeckBg: string;
    lace: string;
    pauldron: [string, string, string];
    bracer: [string, string, string];
    sash: [string, string, string];
    sashEdge: string;
    belt: [string, string, string];
    buckleMetal: 'steel' | 'gold' | 'bronze';
    hairTie: string;
    stitch: string;
  };

  const getOutfitTheme = (): OutfitTheme => {
    if (outfitId === 'spartan') {
      return {
        pants: ['#8c2d25', '#611914', '#3b0c09'],
        pantsBack: ['#6e201a', '#4a120e', '#2c0806'],
        skirt: ['#991b1b', '#b91c1c', '#450a0a'],
        boot: ['#f5c96b', '#c98827', '#75440b'],
        bootBack: ['#d4a145', '#9e6618', '#593207'],
        bootCuff: '#fde68a',
        cape: ['#ef4444', '#b91c1c', '#6b0f1a'],
        capeEdge: '#450a0a',
        vest: ['#fde088', '#d99a2e', '#9a5d12', '#5c3207'],
        vestEdge: '#4a2505',
        underShirt: ['#b91c1c', '#7f1d1d', '#450a0a'],
        vNeckBg: '#991b1b',
        lace: '#fde68a',
        pauldron: ['#fde088', '#cf8d25', '#78460b'],
        bracer: ['#fde088', '#cf8d25', '#78460b'],
        sash: ['#7f1d1d', '#b91c1c', '#450a0a'],
        sashEdge: '#3b0909',
        belt: ['#92400e', '#692d09', '#3b1704'],
        buckleMetal: 'gold',
        hairTie: '#facc15',
        stitch: '#fde68a',
      };
    }
    if (outfitId === 'samurai') {
      return {
        pants: ['#334155', '#1e293b', '#0f172a'],
        pantsBack: ['#273244', '#162030', '#090e1a'],
        skirt: ['#991b1b', '#1e293b', '#0f172a'],
        boot: ['#dc2626', '#881326', '#3b0812'],
        bootBack: ['#a81c24', '#630e1c', '#29050b'],
        bootCuff: '#facc15',
        cape: ['#dc2626', '#991b1b', '#450a0a'],
        capeEdge: '#2a070c',
        vest: ['#ef4444', '#991b1b', '#33151d', '#141720'],
        vestEdge: '#181014',
        underShirt: ['#1e293b', '#0f172a', '#020617'],
        vNeckBg: '#0f172a',
        lace: '#facc15',
        pauldron: ['#ef4444', '#991b1b', '#3f0c14'],
        bracer: ['#334155', '#1e293b', '#0f172a'],
        sash: ['#991b1b', '#dc2626', '#580d18'],
        sashEdge: '#2a070c',
        belt: ['#facc15', '#b45309', '#713f12'],
        buckleMetal: 'gold',
        hairTie: '#ef4444',
        stitch: '#facc15',
      };
    }
    if (outfitId === 'pajama') {
      return {
        pants: ['#bae6fd', '#7dd3fc', '#38bdf8'],
        pantsBack: ['#93c5fd', '#60a5fa', '#2563eb'],
        skirt: ['#bae6fd', '#7dd3fc', '#38bdf8'],
        boot: ['#fff8ee', '#f3e5d0', '#d6c1a5'],
        bootBack: ['#e8dac6', '#d4c0a3', '#b39a7a'],
        bootCuff: '#ffffff',
        cape: ['#bae6fd', '#7dd3fc', '#38bdf8'],
        capeEdge: '#0369a1',
        vest: ['#e0f2fe', '#7dd3fc', '#38bdf8', '#0284c7'],
        vestEdge: '#0c4a6e',
        underShirt: ['#ffffff', '#f1f5f9', '#cbd5e1'],
        vNeckBg: '#ffffff',
        lace: '#fef08a',
        pauldron: ['#bae6fd', '#7dd3fc', '#38bdf8'],
        bracer: ['#e0f2fe', '#bae6fd', '#7dd3fc'],
        sash: ['#f8fafc', '#e2e8f0', '#cbd5e1'],
        sashEdge: '#0c4a6e',
        belt: ['#ffffff', '#e0f2fe', '#bae6fd'],
        buckleMetal: 'steel',
        hairTie: '#f472b6',
        stitch: '#ffffff',
      };
    }
    if (outfitId === 'summer') {
      const isMale = characterId === 'masculino';
      return {
        pants: ['#fb923c', '#f97316', '#c2410c'],
        pantsBack: ['#ea580c', '#c2410c', '#9a3412'],
        skirt: ['#38bdf8', '#0284c7', '#0369a1'],
        boot: ['#2dd4bf', '#0d9488', '#115e59'],
        bootBack: ['#14b8a6', '#0f766e', '#134e4a'],
        bootCuff: '#facc15',
        cape: ['#2dd4bf', '#0d9488', '#115e59'],
        capeEdge: '#134e4a',
        vest: isMale
          ? ['#5eead4', '#14b8a6', '#0f766e', '#115e59']
          : ['#fda4af', '#fb7185', '#e11d48', '#9f1239'],
        vestEdge: isMale ? '#115e59' : '#881337',
        underShirt: ['#ffffff', '#f8fafc', '#e2e8f0'],
        vNeckBg: '#ffffff',
        lace: '#fde047',
        pauldron: ['#2dd4bf', '#14b8a6', '#0f766e'],
        bracer: ['#fbbf24', '#f59e0b', '#b45309'],
        sash: ['#fb923c', '#f97316', '#c2410c'],
        sashEdge: '#7c2d12',
        belt: ['#facc15', '#eab308', '#a16207'],
        buckleMetal: 'gold',
        hairTie: '#fb7185',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'elegant') {
      const isMale = characterId === 'masculino';
      return {
        pants: ['#334155', '#1e293b', '#0f172a'],
        pantsBack: ['#1e293b', '#0f172a', '#020617'],
        skirt: ['#9333ea', '#6b21a8', '#3b0764'],
        boot: isMale
          ? ['#475569', '#1e293b', '#020617']
          : ['#c084fc', '#7e22ce', '#3b0764'],
        bootBack: isMale
          ? ['#334155', '#0f172a', '#020617']
          : ['#9333ea', '#581c87', '#2e1065'],
        bootCuff: '#facc15',
        cape: ['#e9d5ff', '#c084fc', '#7e22ce'],
        capeEdge: '#3b0764',
        vest: isMale
          ? ['#334155', '#1e293b', '#0f172a', '#020617']
          : ['#a855f7', '#7e22ce', '#4c1d95', '#2e1065'],
        vestEdge: '#090d16',
        underShirt: ['#ffffff', '#f1f5f9', '#cbd5e1'],
        vNeckBg: '#ffffff',
        lace: '#facc15',
        pauldron: ['#334155', '#1e293b', '#0f172a'],
        bracer: ['#fde68a', '#eab308', '#a16207'],
        sash: isMale
          ? ['#b91c1c', '#dc2626', '#7f1d1d']
          : ['#facc15', '#eab308', '#a16207'],
        sashEdge: '#1e1b4b',
        belt: ['#1e293b', '#0f172a', '#020617'],
        buckleMetal: 'gold',
        hairTie: '#facc15',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'ninja') {
      return {
        pants: ['#1e293b', '#0f172a', '#020617'],
        pantsBack: ['#0f172a', '#090d16', '#020617'],
        skirt: ['#1e293b', '#0f172a', '#020617'],
        boot: ['#334155', '#1e293b', '#020617'],
        bootBack: ['#1e293b', '#0f172a', '#020617'],
        bootCuff: '#e2e8f0',
        cape: ['#ef4444', '#b91c1c', '#7f1d1d'],
        capeEdge: '#450a0a',
        vest: ['#334155', '#1e293b', '#0f172a', '#020617'],
        vestEdge: '#020617',
        underShirt: ['#1e293b', '#0f172a', '#020617'],
        vNeckBg: '#090d16',
        lace: '#dc2626',
        pauldron: ['#334155', '#1e293b', '#0f172a'],
        bracer: ['#e2e8f0', '#cbd5e1', '#64748b'],
        sash: ['#dc2626', '#991b1b', '#450a0a'],
        sashEdge: '#450a0a',
        belt: ['#475569', '#1e293b', '#0f172a'],
        buckleMetal: 'steel',
        hairTie: '#ef4444',
        stitch: '#ef4444',
      };
    }
    if (outfitId === 'kimono') {
      const isMale = characterId === 'masculino';
      return {
        pants: isMale ? ['#1e3a8a', '#172554', '#0f172a'] : ['#f472b6', '#db2777', '#831843'],
        pantsBack: isMale ? ['#172554', '#0f172a', '#020617'] : ['#db2777', '#9d174d', '#500724'],
        skirt: isMale ? ['#2563eb', '#1e3a8a', '#172554'] : ['#f9a8d4', '#ec4899', '#9d174d'],
        boot: ['#b45309', '#78350f', '#451a03'],
        bootBack: ['#92400e', '#5c2808', '#3b1502'],
        bootCuff: '#ffffff',
        cape: isMale ? ['#3b82f6', '#1d4ed8', '#1e3a8a'] : ['#f472b6', '#db2777', '#831843'],
        capeEdge: isMale ? '#0f172a' : '#500724',
        vest: isMale
          ? ['#3b82f6', '#1d4ed8', '#1e3a8a', '#172554']
          : ['#fbcfe8', '#f472b6', '#db2777', '#831843'],
        vestEdge: isMale ? '#0f172a' : '#500724',
        underShirt: ['#ffffff', '#f8fafc', '#e2e8f0'],
        vNeckBg: '#ffffff',
        lace: '#fde047',
        pauldron: isMale ? ['#3b82f6', '#1d4ed8', '#172554'] : ['#f472b6', '#db2777', '#831843'],
        bracer: ['#ffffff', '#f1f5f9', '#cbd5e1'],
        sash: isMale ? ['#f59e0b', '#d97706', '#92400e'] : ['#fef08a', '#facc15', '#ca8a04'],
        sashEdge: '#78350f',
        belt: ['#fde047', '#eab308', '#a16207'],
        buckleMetal: 'gold',
        hairTie: '#f43f5e',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'cool') {
      const isMale = characterId === 'masculino';
      return {
        pants: ['#475569', '#334155', '#1e293b'],
        pantsBack: ['#334155', '#1e293b', '#0f172a'],
        skirt: ['#475569', '#334155', '#1e293b'],
        boot: isMale ? ['#38bdf8', '#0284c7', '#0f172a'] : ['#f472b6', '#db2777', '#1e1b4b'],
        bootBack: isMale ? ['#0284c7', '#0369a1', '#090d16'] : ['#db2777', '#9d174d', '#0f172a'],
        bootCuff: '#ffffff',
        cape: isMale ? ['#38bdf8', '#0284c7', '#0369a1'] : ['#f472b6', '#db2777', '#9d174d'],
        capeEdge: '#0f172a',
        vest: isMale
          ? ['#38bdf8', '#0284c7', '#0f172a', '#020617']
          : ['#f472b6', '#db2777', '#4c1d95', '#1e1b4b'],
        vestEdge: '#090d16',
        underShirt: ['#ffffff', '#f1f5f9', '#cbd5e1'],
        vNeckBg: '#ffffff',
        lace: '#e2e8f0',
        pauldron: ['#ffffff', '#e2e8f0', '#94a3b8'],
        bracer: ['#f8fafc', '#e2e8f0', '#94a3b8'],
        sash: ['#334155', '#1e293b', '#0f172a'],
        sashEdge: '#020617',
        belt: ['#1e293b', '#0f172a', '#020617'],
        buckleMetal: 'steel',
        hairTie: '#22d3ee',
        stitch: '#38bdf8',
      };
    }
    if (outfitId === 'reaper') {
      return {
        pants: ['#1e1b4b', '#0f172a', '#020617'],
        pantsBack: ['#0f172a', '#090d16', '#020617'],
        skirt: ['#1e1b4b', '#0f172a', '#020617'],
        boot: ['#312e81', '#1e1b4b', '#020617'],
        bootBack: ['#1e1b4b', '#0f172a', '#020617'],
        bootCuff: '#a855f7',
        cape: ['#312e81', '#0f172a', '#020617'],
        capeEdge: '#581c87',
        vest: ['#312e81', '#1e1b4b', '#090d16', '#020617'],
        vestEdge: '#020617',
        underShirt: ['#0f172a', '#090d16', '#020617'],
        vNeckBg: '#020617',
        lace: '#a855f7',
        pauldron: ['#312e81', '#1e1b4b', '#090d16'],
        bracer: ['#1e1b4b', '#0f172a', '#020617'],
        sash: ['#6b21a8', '#4c1d95', '#1e1b4b'],
        sashEdge: '#020617',
        belt: ['#1e1b4b', '#0f172a', '#020617'],
        buckleMetal: 'steel',
        hairTie: '#a855f7',
        stitch: '#c084fc',
      };
    }
    if (outfitId === 'witch') {
      return {
        pants: ['#4c1d95', '#2e1065', '#1e1b4b'],
        pantsBack: ['#3b0764', '#1e1b4b', '#0f172a'],
        skirt: ['#7e22ce', '#4c1d95', '#1e1b4b'],
        boot: ['#581c87', '#3b0764', '#1e1b4b'],
        bootBack: ['#3b0764', '#2e1065', '#0f172a'],
        bootCuff: '#facc15',
        cape: ['#a855f7', '#6b21a8', '#2e1065'],
        capeEdge: '#1e1b4b',
        vest: ['#9333ea', '#6b21a8', '#3b0764', '#1e1b4b'],
        vestEdge: '#1e1b4b',
        underShirt: ['#ede9fe', '#c4b5fd', '#7c3aed'],
        vNeckBg: '#2e1065',
        lace: '#facc15',
        pauldron: ['#7e22ce', '#4c1d95', '#2e1065'],
        bracer: ['#6b21a8', '#4c1d95', '#2e1065'],
        sash: ['#f59e0b', '#b45309', '#78350f'],
        sashEdge: '#451a03',
        belt: ['#78350f', '#451a03', '#270f02'],
        buckleMetal: 'gold',
        hairTie: '#facc15',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'paladin') {
      return {
        pants: ['#e2e8f0', '#94a3b8', '#475569'],
        pantsBack: ['#cbd5e1', '#64748b', '#334155'],
        skirt: ['#fef08a', '#eab308', '#a16207'],
        boot: ['#f8fafc', '#cbd5e1', '#64748b'],
        bootBack: ['#e2e8f0', '#94a3b8', '#475569'],
        bootCuff: '#facc15',
        cape: ['#38bdf8', '#0284c7', '#0c4a6e'],
        capeEdge: '#fef08a',
        vest: ['#ffffff', '#e2e8f0', '#94a3b8', '#475569'],
        vestEdge: '#ca8a04',
        underShirt: ['#fef9c3', '#fde047', '#ca8a04'],
        vNeckBg: '#0c4a6e',
        lace: '#facc15',
        pauldron: ['#fef9c3', '#facc15', '#a16207'],
        bracer: ['#ffffff', '#cbd5e1', '#64748b'],
        sash: ['#38bdf8', '#0284c7', '#075985'],
        sashEdge: '#0c4a6e',
        belt: ['#fde047', '#ca8a04', '#713f12'],
        buckleMetal: 'gold',
        hairTie: '#38bdf8',
        stitch: '#facc15',
      };
    }
    if (outfitId === 'dark_knight') {
      return {
        pants: ['#334155', '#1e293b', '#090d16'],
        pantsBack: ['#1e293b', '#0f172a', '#020617'],
        skirt: ['#581c87', '#2e1065', '#090514'],
        boot: ['#475569', '#1e293b', '#090d16'],
        bootBack: ['#334155', '#0f172a', '#020617'],
        bootCuff: '#a855f7',
        cape: ['#4c1d95', '#2e1065', '#090514'],
        capeEdge: '#c084fc',
        vest: ['#475569', '#1e293b', '#0f172a', '#020617'],
        vestEdge: '#a855f7',
        underShirt: ['#3b0764', '#1e1b4b', '#090514'],
        vNeckBg: '#020617',
        lace: '#c084fc',
        pauldron: ['#334155', '#0f172a', '#020617'],
        bracer: ['#475569', '#1e293b', '#020617'],
        sash: ['#7e22ce', '#4c1d95', '#1e1b4b'],
        sashEdge: '#020617',
        belt: ['#1e293b', '#0f172a', '#020617'],
        buckleMetal: 'steel',
        hairTie: '#c084fc',
        stitch: '#c084fc',
      };
    }
    if (outfitId === 'frost_titan') {
      return {
        pants: ['#38bdf8', '#0369a1', '#082f49'],
        pantsBack: ['#0284c7', '#075985', '#082f49'],
        skirt: ['#e0f2fe', '#7dd3fc', '#0284c7'],
        boot: ['#bae6fd', '#0284c7', '#0c4a6e'],
        bootBack: ['#7dd3fc', '#0369a1', '#082f49'],
        bootCuff: '#f0f9ff',
        cape: ['#e0f2fe', '#38bdf8', '#0369a1'],
        capeEdge: '#0c4a6e',
        vest: ['#e0f2fe', '#7dd3fc', '#0284c7', '#0c4a6e'],
        vestEdge: '#082f49',
        underShirt: ['#f0f9ff', '#bae6fd', '#38bdf8'],
        vNeckBg: '#082f49',
        lace: '#e0f2fe',
        pauldron: ['#ffffff', '#7dd3fc', '#0369a1'],
        bracer: ['#bae6fd', '#38bdf8', '#0369a1'],
        sash: ['#7dd3fc', '#0284c7', '#0c4a6e'],
        sashEdge: '#082f49',
        belt: ['#0369a1', '#0c4a6e', '#082f49'],
        buckleMetal: 'steel',
        hairTie: '#7dd3fc',
        stitch: '#e0f2fe',
      };
    }
    if (outfitId === 'dragon_plate') {
      return {
        pants: ['#7f1d1d', '#450a0a', '#1c0505'],
        pantsBack: ['#450a0a', '#260606', '#0f0202'],
        skirt: ['#f59e0b', '#b45309', '#78350f'],
        boot: ['#dc2626', '#991b1b', '#450a0a'],
        bootBack: ['#991b1b', '#450a0a', '#1c0505'],
        bootCuff: '#facc15',
        cape: ['#f97316', '#dc2626', '#7f1d1d'],
        capeEdge: '#facc15',
        vest: ['#ef4444', '#b91c1c', '#7f1d1d', '#450a0a'],
        vestEdge: '#facc15',
        underShirt: ['#fef08a', '#f59e0b', '#b45309'],
        vNeckBg: '#450a0a',
        lace: '#fde047',
        pauldron: ['#fde047', '#ea580c', '#7c2d12'],
        bracer: ['#dc2626', '#991b1b', '#450a0a'],
        sash: ['#facc15', '#d97706', '#78350f'],
        sashEdge: '#451a03',
        belt: ['#92400e', '#451a03', '#270f02'],
        buckleMetal: 'gold',
        hairTie: '#facc15',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'mecha_exo') {
      return {
        pants: ['#334155', '#1e293b', '#0f172a'],
        pantsBack: ['#1e293b', '#0f172a', '#020617'],
        skirt: ['#06b6d4', '#0e7490', '#164e63'],
        boot: ['#cbd5e1', '#64748b', '#1e293b'],
        bootBack: ['#94a3b8', '#475569', '#0f172a'],
        bootCuff: '#22d3ee',
        cape: ['#22d3ee', '#0284c7', '#1e1b4b'],
        capeEdge: '#67e8f9',
        vest: ['#f1f5f9', '#94a3b8', '#475569', '#1e293b'],
        vestEdge: '#06b6d4',
        underShirt: ['#0f172a', '#020617', '#020617'],
        vNeckBg: '#083344',
        lace: '#22d3ee',
        pauldron: ['#e2e8f0', '#64748b', '#0f172a'],
        bracer: ['#cbd5e1', '#475569', '#0f172a'],
        sash: ['#22d3ee', '#0891b2', '#164e63'],
        sashEdge: '#083344',
        belt: ['#1e293b', '#0f172a', '#020617'],
        buckleMetal: 'steel',
        hairTie: '#22d3ee',
        stitch: '#67e8f9',
      };
    }
    if (outfitId === 'pirate') {
      return {
        pants: ['#3f3f46', '#27272a', '#18181b'],
        pantsBack: ['#27272a', '#18181b', '#09090b'],
        skirt: ['#991b1b', '#7f1d1d', '#450a0a'],
        boot: ['#78350f', '#451a03', '#270f02'],
        bootBack: ['#451a03', '#270f02', '#140801'],
        bootCuff: '#facc15',
        cape: ['#b91c1c', '#7f1d1d', '#450a0a'],
        capeEdge: '#facc15',
        vest: ['#b91c1c', '#7f1d1d', '#450a0a', '#240508'],
        vestEdge: '#facc15',
        underShirt: ['#fffbeb', '#fef3c7', '#fde68a'],
        vNeckBg: '#451a03',
        lace: '#facc15',
        pauldron: ['#92400e', '#78350f', '#451a03'],
        bracer: ['#78350f', '#451a03', '#270f02'],
        sash: ['#dc2626', '#991b1b', '#450a0a'],
        sashEdge: '#450a0a',
        belt: ['#57230a', '#3b1505', '#1c0902'],
        buckleMetal: 'gold',
        hairTie: '#ef4444',
        stitch: '#fde047',
      };
    }
    if (outfitId === 'astronaut') {
      return {
        pants: ['#f8fafc', '#e2e8f0', '#94a3b8'],
        pantsBack: ['#e2e8f0', '#cbd5e1', '#64748b'],
        skirt: ['#f97316', '#ea580c', '#9a3412'],
        boot: ['#cbd5e1', '#94a3b8', '#475569'],
        bootBack: ['#94a3b8', '#64748b', '#334155'],
        bootCuff: '#f97316',
        cape: ['#f8fafc', '#cbd5e1', '#64748b'],
        capeEdge: '#334155',
        vest: ['#ffffff', '#f1f5f9', '#cbd5e1', '#64748b'],
        vestEdge: '#475569',
        underShirt: ['#0ea5e9', '#0369a1', '#0c4a6e'],
        vNeckBg: '#1e293b',
        lace: '#f97316',
        pauldron: ['#f8fafc', '#cbd5e1', '#64748b'],
        bracer: ['#f97316', '#c2410c', '#7c2d12'],
        sash: ['#38bdf8', '#0284c7', '#0c4a6e'],
        sashEdge: '#0f172a',
        belt: ['#475569', '#334155', '#0f172a'],
        buckleMetal: 'steel',
        hairTie: '#f97316',
        stitch: '#38bdf8',
      };
    }
    if (outfitId === 'cyberpunk') {
      return {
        pants: ['#1e1b4b', '#0f172a', '#020617'],
        pantsBack: ['#0f172a', '#090d16', '#020617'],
        skirt: ['#ec4899', '#be185d', '#831843'],
        boot: ['#312e81', '#1e1b4b', '#090d16'],
        bootBack: ['#1e1b4b', '#0f172a', '#020617'],
        bootCuff: '#22d3ee',
        cape: ['#ec4899', '#9333ea', '#1e1b4b'],
        capeEdge: '#22d3ee',
        vest: ['#312e81', '#1e1b4b', '#0f172a', '#020617'],
        vestEdge: '#f472b6',
        underShirt: ['#ec4899', '#db2777', '#831843'],
        vNeckBg: '#090d16',
        lace: '#22d3ee',
        pauldron: ['#db2777', '#9333ea', '#3b0764'],
        bracer: ['#06b6d4', '#0e7490', '#164e63'],
        sash: ['#f472b6', '#db2777', '#831843'],
        sashEdge: '#22d3ee',
        belt: ['#0f172a', '#020617', '#000000'],
        buckleMetal: 'steel',
        hairTie: '#22d3ee',
        stitch: '#f472b6',
      };
    }
    if (outfitId === 'royal_noble') {
      return {
        pants: ['#1e3a8a', '#172554', '#0f172a'],
        pantsBack: ['#172554', '#0f172a', '#020617'],
        skirt: ['#2563eb', '#1d4ed8', '#1e3a8a'],
        boot: ['#1e3a8a', '#172554', '#090d16'],
        bootBack: ['#172554', '#0f172a', '#020617'],
        bootCuff: '#facc15',
        cape: ['#1d4ed8', '#1e3a8a', '#0f172a'],
        capeEdge: '#f8fafc',
        vest: ['#2563eb', '#1d4ed8', '#1e3a8a', '#172554'],
        vestEdge: '#facc15',
        underShirt: ['#ffffff', '#f8fafc', '#e2e8f0'],
        vNeckBg: '#172554',
        lace: '#fef08a',
        pauldron: ['#fef08a', '#eab308', '#a16207'],
        bracer: ['#2563eb', '#1e3a8a', '#172554'],
        sash: ['#dc2626', '#b91c1c', '#7f1d1d'],
        sashEdge: '#facc15',
        belt: ['#eab308', '#a16207', '#713f12'],
        buckleMetal: 'gold',
        hairTie: '#facc15',
        stitch: '#fef08a',
      };
    }
    if (outfitId === 'pharaoh') {
      return {
        pants: ['#fef3c7', '#fde68a', '#d97706'],
        pantsBack: ['#fde68a', '#f59e0b', '#b45309'],
        skirt: ['#ffffff', '#fef3c7', '#d97706'],
        boot: ['#facc15', '#ca8a04', '#713f12'],
        bootBack: ['#ca8a04', '#a16207', '#422006'],
        bootCuff: '#06b6d4',
        cape: ['#facc15', '#d97706', '#78350f'],
        capeEdge: '#06b6d4',
        vest: ['#fef08a', '#eab308', '#b45309', '#78350f'],
        vestEdge: '#0284c7',
        underShirt: ['#ffffff', '#fef9c3', '#fde047'],
        vNeckBg: '#0c4a6e',
        lace: '#22d3ee',
        pauldron: ['#fef08a', '#eab308', '#a16207'],
        bracer: ['#facc15', '#ca8a04', '#713f12'],
        sash: ['#06b6d4', '#0284c7', '#0c4a6e'],
        sashEdge: '#facc15',
        belt: ['#eab308', '#a16207', '#713f12'],
        buckleMetal: 'gold',
        hairTie: '#22d3ee',
        stitch: '#38bdf8',
      };
    }
    if (characterId === 'masculino') {
      return {
        pants: ['#64799e', '#425270', '#253147'],
        pantsBack: ['#4f6282', '#34435e', '#1e283b'],
        skirt: ['#464d69', '#2a2e42', '#222638'],
        boot: ['#c97c46', '#8f4d24', '#542911'],
        bootBack: ['#99572d', '#6e3a1a', '#401e0c'],
        bootCuff: '#db9056',
        cape: ['#8f4d24', '#5c2d13', '#3b1b0a'],
        capeEdge: '#311709',
        vest: ['#c77a42', '#8c4a22', '#5b2d12', '#3d1c0a'],
        vestEdge: '#311709',
        underShirt: ['#fff7e8', '#ebd8bc', '#c9ae89'],
        vNeckBg: '#2e3852',
        lace: '#c47942',
        pauldron: ['#d88f54', '#8c4b22', '#4c240e'],
        bracer: ['#d48a52', '#8f4c24', '#522810'],
        sash: ['#3e335c', '#68568f', '#33294d'],
        sashEdge: '#251c3a',
        belt: ['#c2753e', '#7e411d', '#49220c'],
        buckleMetal: 'steel',
        hairTie: '#c87e46',
        stitch: '#c87e46',
      };
    }
    return {
      pants: ['#464d69', '#2a2e42', '#222638'],
      pantsBack: ['#363b52', '#222638', '#161926'],
      skirt: ['#2a2e42', '#464d69', '#222638'],
      boot: ['#c97c46', '#8f4d24', '#542911'],
      bootBack: ['#99572d', '#6e3a1a', '#401e0c'],
      bootCuff: '#db9056',
      cape: ['#d84a5e', '#9e2336', '#58101c'],
      capeEdge: '#3f0c17',
      vest: ['#db4e62', '#9e2436', '#651320', '#440b15'],
      vestEdge: '#3f0c17',
      underShirt: ['#fff7e8', '#ebd8bc', '#c9ae89'],
      vNeckBg: '#fff7e8',
      lace: '#d48b52',
      pauldron: ['#d89056', '#8a4822', '#4d250f'],
      bracer: ['#d68d54', '#8f4c24', '#522810'],
      sash: ['#4f1e35', '#7c3252', '#3d1527'],
      sashEdge: '#3f0c17',
      belt: ['#c87c44', '#83441f', '#4b230c'],
      buckleMetal: 'steel',
      hairTie: '#dc2626',
      stitch: '#d89056',
    };
  };

  type PaintRamp = {
    light: string;
    mid: string;
    dark: string;
    deep: string;
    edge: string;
    secLight: string;
    secMid: string;
    secDark: string;
    trim: string;
    metal: 'steel' | 'gold' | 'bronze';
  };

  const OUTFIT_PAINT_RAMPS: Record<Exclude<OutfitColorId, 'original'>, PaintRamp> = {
    crimson: {
      light: '#f87171',
      mid: '#dc2626',
      dark: '#991b1b',
      deep: '#450a0a',
      edge: '#33060a',
      secLight: '#7f1d1d',
      secMid: '#450a0a',
      secDark: '#240508',
      trim: '#fbbf24',
      metal: 'gold',
    },
    royal_gold: {
      light: '#fef08a',
      mid: '#eab308',
      dark: '#b45309',
      deep: '#5c2d06',
      edge: '#422006',
      secLight: '#78350f',
      secMid: '#451a03',
      secDark: '#260e02',
      trim: '#fef9c3',
      metal: 'gold',
    },
    obsidian: {
      light: '#475569',
      mid: '#1e293b',
      dark: '#0f172a',
      deep: '#020617',
      edge: '#020617',
      secLight: '#312e81',
      secMid: '#1e1b4b',
      secDark: '#09071a',
      trim: '#c084fc',
      metal: 'steel',
    },
    amethyst: {
      light: '#d8b4fe',
      mid: '#9333ea',
      dark: '#6b21a8',
      deep: '#3b0764',
      edge: '#250542',
      secLight: '#4c1d95',
      secMid: '#2e1065',
      secDark: '#170733',
      trim: '#f0abfc',
      metal: 'gold',
    },
    sapphire: {
      light: '#60a5fa',
      mid: '#2563eb',
      dark: '#1d4ed8',
      deep: '#1e3a8a',
      edge: '#0f172a',
      secLight: '#1e40af',
      secMid: '#172554',
      secDark: '#0b1433',
      trim: '#7dd3fc',
      metal: 'steel',
    },
    emerald: {
      light: '#34d399',
      mid: '#059669',
      dark: '#047857',
      deep: '#064e3b',
      edge: '#022c22',
      secLight: '#065f46',
      secMid: '#064e3b',
      secDark: '#022c22',
      trim: '#fde047',
      metal: 'gold',
    },
    arctic_white: {
      light: '#ffffff',
      mid: '#e2e8f0',
      dark: '#94a3b8',
      deep: '#475569',
      edge: '#334155',
      secLight: '#cbd5e1',
      secMid: '#64748b',
      secDark: '#334155',
      trim: '#facc15',
      metal: 'gold',
    },
    sakura_rose: {
      light: '#f9a8d4',
      mid: '#ec4899',
      dark: '#be185d',
      deep: '#831843',
      edge: '#4c0519',
      secLight: '#9d174d',
      secMid: '#500724',
      secDark: '#2e0415',
      trim: '#fbcfe8',
      metal: 'gold',
    },
    neon_cyan: {
      light: '#67e8f9',
      mid: '#06b6d4',
      dark: '#0e7490',
      deep: '#164e63',
      edge: '#082f49',
      secLight: '#155e75',
      secMid: '#0c4a6e',
      secDark: '#082f49',
      trim: '#a5f3fc',
      metal: 'steel',
    },
    inferno_orange: {
      light: '#fdba74',
      mid: '#ea580c',
      dark: '#c2410c',
      deep: '#7c2d12',
      edge: '#431407',
      secLight: '#9a3412',
      secMid: '#571c0a',
      secDark: '#2c0d04',
      trim: '#fde047',
      metal: 'bronze',
    },
    toxic_lime: {
      light: '#bef264',
      mid: '#65a30d',
      dark: '#4d7c0f',
      deep: '#365314',
      edge: '#1a2e05',
      secLight: '#3f6212',
      secMid: '#1f2937',
      secDark: '#0f172a',
      trim: '#d9f99d',
      metal: 'steel',
    },
  };

  const activePaint: PaintRamp | null =
    outfitColor !== 'original' ? OUTFIT_PAINT_RAMPS[outfitColor] ?? null : null;

  const baseTheme = getOutfitTheme();
  const theme: OutfitTheme = activePaint
    ? {
        ...baseTheme,
        pants: [activePaint.secLight, activePaint.secMid, activePaint.secDark],
        pantsBack: [activePaint.secMid, activePaint.secDark, '#090d16'],
        skirt: [activePaint.light, activePaint.mid, activePaint.deep],
        boot: [activePaint.mid, activePaint.dark, activePaint.deep],
        bootBack: [activePaint.dark, activePaint.deep, '#090d16'],
        bootCuff: activePaint.trim,
        cape: [activePaint.light, activePaint.mid, activePaint.deep],
        capeEdge: activePaint.edge,
        vest: [activePaint.light, activePaint.mid, activePaint.dark, activePaint.deep],
        vestEdge: activePaint.edge,
        vNeckBg: activePaint.deep,
        lace: activePaint.trim,
        pauldron: [activePaint.light, activePaint.mid, activePaint.deep],
        bracer: [activePaint.light, activePaint.dark, activePaint.deep],
        sash: [activePaint.secLight, activePaint.mid, activePaint.deep],
        sashEdge: activePaint.edge,
        belt: [activePaint.secLight, activePaint.secMid, activePaint.secDark],
        buckleMetal: activePaint.metal,
        hairTie: activePaint.trim,
        stitch: activePaint.trim,
      }
    : baseTheme;

  const hasHelmet =
    hatId === 'none' &&
    (outfitId === 'spartan' ||
      outfitId === 'samurai' ||
      outfitId === 'reaper' ||
      outfitId === 'paladin' ||
      outfitId === 'dark_knight' ||
      outfitId === 'frost_titan' ||
      outfitId === 'dragon_plate' ||
      outfitId === 'mecha_exo' ||
      outfitId === 'astronaut' ||
      outfitId === 'pharaoh');
  const showFantasyArmor =
    outfitId === 'default' ||
    outfitId === 'spartan' ||
    outfitId === 'samurai' ||
    outfitId === 'paladin' ||
    outfitId === 'dark_knight' ||
    outfitId === 'frost_titan' ||
    outfitId === 'dragon_plate' ||
    outfitId === 'mecha_exo';
  const showCape =
    showFantasyArmor ||
    outfitId === 'reaper' ||
    outfitId === 'witch' ||
    outfitId === 'ninja' ||
    outfitId === 'royal_noble' ||
    outfitId === 'pirate';
  const scale = (options.scale ?? 1) * (options.deathScale ?? 1);
  const phaseOffset = facing > 0 ? 0 : 1.7;
  const ready = options.readyBlend ?? 0;

  const walkPhase = options.stridePhase ?? 0;
  const walkBlend = Math.max(0, Math.min(1, options.walkBlend ?? 0));
  const walkDoubleBounce = Math.abs(Math.sin(walkPhase)) * walkBlend;
  const walkBob = -Math.pow(walkDoubleBounce, 0.85) * 4.6;
  const breath = Math.sin(options.time * 2.85 + phaseOffset);
  const breathLag = Math.sin(options.time * 2.85 + phaseOffset - 0.55);
  const breathHarmonic = Math.sin(options.time * 5.7 + phaseOffset - 0.3) * 0.16;
  const readyBounce = ready * Math.pow(Math.sin(options.time * 4.4 + phaseOffset), 2) * 2.2 * (1 - walkBlend);
  const weightShift =
    (Math.sin(options.time * 1.45 + phaseOffset) + Math.sin(options.time * 2.9 + phaseOffset) * 0.18) *
    (1.45 + ready * 1.1) *
    (1 - walkBlend);
  const bob = (breath + breathHarmonic) * 1.85 * (1 - walkBlend * 0.52) - readyBounce + walkBob;
  const breathSquashX =
    1 + breath * 0.017 * (1 - walkBlend * 0.48) + ready * 0.012 - walkDoubleBounce * 0.032;
  const breathSquashY =
    1 - breath * 0.017 * (1 - walkBlend * 0.48) - ready * 0.012 + walkDoubleBounce * 0.036;
  const sqX = (options.squashX ?? 1) * breathSquashX;
  const sqY = (options.squashY ?? 1) * breathSquashY;

  // Smooth damped recoil micro-vibration on hit
  const hurtNorm = options.hurtTimer && options.hurtTimer > 0 ? Math.min(1, options.hurtTimer / 0.42) : 0;
  const hurtShake = hurtNorm > 0 ? Math.sin(options.hurtTimer! * 44) * hurtNorm * hurtNorm * 3.6 : 0;
  const dizzySway = options.dizzy ? Math.sin(options.time * 5.6) * 0.14 : 0;

  // Victory arms-up / jump celebration disabled per user preference
  const victoryBounce = 0;
  const victoryStretchX = 1;
  const victoryStretchY = 1;

  const aimPower = options.smoothAimPower ?? 0;
  const bodyOffX = options.bodyOffsetX ?? 0;
  const bodyOffY = options.bodyOffsetY ?? 0;
  const springTorsoTilt = options.torsoTilt ?? -aimPower * 0.24;
  const springHeadTilt = options.headTilt ?? aimPower * 0.14;
  const hairSwing =
    (options.hairSwing ?? (options.wind ?? 0) * 1.15) +
    walkBlend * (-6.8 + Math.sin(walkPhase * 2) * 1.9);
  const windSway = (options.wind ?? 0) * 1.15;
  const recoilStride = Math.sin(walkPhase * 3.2) * Math.min(1, Math.abs(bodyOffX) / 8) * (1 - walkBlend);
  const airborneLift = Math.max(0, -bodyOffY + victoryBounce);
  const crouchDrop = Math.max(0, bodyOffY) + aimPower * 2.8;
  const slopeTilt = (options.terrainSlope ?? 0) * facing * 0.55;

  const isFrozenBody = Boolean(options.frozenTurns && options.frozenTurns > 0);
  const frozenShiverX = isFrozenBody ? Math.sin(options.time * 48 + phaseOffset) * 1.15 : 0;
  const critHpTremble =
    options.hpRatio < 0.3 && !options.dizzy && !isFrozenBody && !(options.deathScale && options.deathScale < 0.99)
      ? Math.sin(options.time * 26 + phaseOffset) * 0.48
      : 0;
  const worldPosX = x + hurtShake + critHpTremble + frozenShiverX + bodyOffX + (options.deathOffsetX ?? 0);
  const worldPosY = y + Math.min(0, bodyOffY) + (options.deathOffsetY ?? 0) - victoryBounce;

  ctx.save();
  ctx.translate(worldPosX, worldPosY);

  // Dynamic Ground Contact Shadow (scales & softens with height)
  if ((options.deathOffsetY ?? 0) > -26) {
    const shadowScale = Math.max(0.36, 1 - airborneLift / 56);
    const shadowAlpha = Math.max(0.11, 0.26 * shadowScale);
    ctx.fillStyle = `rgba(20, 25, 38, ${shadowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(
      0,
      2.5 + airborneLift,
      (26 + aimPower * 4.5) * shadowScale * scale,
      6.8 * shadowScale * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.rotate(options.deathRot ?? 0);
  ctx.scale(facing * scale * sqX * victoryStretchX, scale * sqY * victoryStretchY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- PAINTERLY 2.5D FANTASY RPG ART PALETTE & SCULPTURAL HELPERS ---
  const P_EDGE = {
    leather: '#311709',
    skin: '#572814',
    crimson: '#3f0c17',
    cloth: '#1f2336',
    hair: '#2e1409',
    iron: '#202633',
    gold: '#5c3306',
  };

  // 3D forged-steel rivet (recessed leather dent + brushed iron dome + specular dot)
  const drawRivet = (rx: number, ry: number, r = 2.0) => {
    ctx.save();
    ctx.fillStyle = 'rgba(32, 13, 4, 0.58)';
    ctx.beginPath();
    ctx.arc(rx + 0.4, ry + 0.65, r + 0.55, 0, Math.PI * 2);
    ctx.fill();
    const rg = ctx.createRadialGradient(rx - r * 0.35, ry - r * 0.38, r * 0.12, rx, ry, r);
    rg.addColorStop(0, '#f8fafc');
    rg.addColorStop(0.42, '#cbd5e1');
    rg.addColorStop(0.78, '#64748b');
    rg.addColorStop(1, '#334155');
    ctx.fillStyle = rg;
    ctx.strokeStyle = P_EDGE.iron;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rx - r * 0.3, ry - r * 0.32, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Soft-shaded 3D organic tapered painterly limb (anatomical curve + warm key light + soft bounce rim)
  const drawPainterlyLimb = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    lightCol: string,
    midCol: string,
    darkCol: string,
    edgeCol: string
  ) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    const rStart = thickness * 0.52;
    const rMid = thickness * 0.56;
    const rEnd = thickness * 0.43;
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);
    const lGrad = ctx.createLinearGradient(0, -rMid, 0, rMid);
    lGrad.addColorStop(0, lightCol);
    lGrad.addColorStop(0.36, midCol);
    lGrad.addColorStop(0.82, darkCol);
    lGrad.addColorStop(1, midCol);
    ctx.fillStyle = lGrad;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, rStart, Math.PI * 0.5, Math.PI * 1.5);
    ctx.quadraticCurveTo(len * 0.42, -rMid, len, -rEnd);
    ctx.arc(len, 0, rEnd, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.quadraticCurveTo(len * 0.42, rMid, 0, rStart);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft painted top highlight stroke + subtle underside warm bounce
    if (len > 3) {
      ctx.fillStyle = 'rgba(255, 248, 232, 0.34)';
      ctx.beginPath();
      ctx.ellipse(len * 0.44, -thickness * 0.22, len * 0.38, thickness * 0.15, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 230, 198, 0.22)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(len * 0.15, rMid * 0.62);
      ctx.quadraticCurveTo(len * 0.5, rMid * 0.68, len * 0.85, rEnd * 0.65);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Iconic riveted leather bracer with rolled rims, cast shadow, leather creases & steel studs
  const drawRivetedBracer = (
    cx: number,
    cy: number,
    w: number,
    h: number,
    rot: number,
    lightC: string,
    midC: string,
    darkC: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Cast ambient shadow onto wrist/forearm
    ctx.fillStyle = 'rgba(42, 18, 6, 0.42)';
    ctx.beginPath();
    ctx.roundRect(-w * 0.52, -h * 0.5 + 1.2, w * 1.04, h + 1.4, 3.2);
    ctx.fill();

    // Main sculpted leather bracer body
    const bg = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    bg.addColorStop(0, lightC);
    bg.addColorStop(0.42, midC);
    bg.addColorStop(0.88, darkC);
    bg.addColorStop(1, '#4a2410');
    ctx.fillStyle = bg;
    ctx.strokeStyle = P_EDGE.leather;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, -h * 0.48);
    ctx.lineTo(w * 0.48, -h * 0.52);
    ctx.quadraticCurveTo(w * 0.54, 0, w * 0.48, h * 0.52);
    ctx.lineTo(-w * 0.46, h * 0.48);
    ctx.quadraticCurveTo(-w * 0.52, 0, -w * 0.46, -h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick rolled leather top & bottom borders (iconic reference detail!)
    const rimGrad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
    rimGrad.addColorStop(0, '#d89156');
    rimGrad.addColorStop(0.5, midC);
    rimGrad.addColorStop(1, darkC);
    ctx.fillStyle = rimGrad;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(-w * 0.52, -h * 0.55, 2.5, h * 1.1, 1.2);
    ctx.roundRect(w * 0.52 - 2.5, -h * 0.57, 2.6, h * 1.14, 1.2);
    ctx.fill();
    ctx.stroke();

    // Soft glossy leather highlight + light crease
    ctx.fillStyle = 'rgba(255, 232, 198, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.05, -h * 0.22, w * 0.26, h * 0.14, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // 3D metallic steel rivets
    drawRivet(0.3, -h * 0.14, 1.75);
    if (h > 10.5) {
      drawRivet(0.5, h * 0.24, 1.55);
    }
    ctx.restore();
  };

  // Expressive sculpted 4-fingered chunky painterly hand (knuckle highlights + finger creases!)
  const drawSculptedHand = (
    cx: number,
    cy: number,
    rot: number,
    skinLight: string,
    skinMid: string,
    skinDark: string,
    edgeCol: string,
    gloveWrap = false
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Chunky sculpted palm base
    const palmG = ctx.createRadialGradient(-1.4, -2.0, 0.8, 0.4, 0.5, 7.6);
    palmG.addColorStop(0, gloveWrap ? '#6c5346' : skinLight);
    palmG.addColorStop(0.55, gloveWrap ? '#48342b' : skinMid);
    palmG.addColorStop(1, gloveWrap ? '#2b1c16' : skinDark);
    ctx.fillStyle = palmG;
    ctx.strokeStyle = gloveWrap ? P_EDGE.leather : edgeCol;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-0.4, 0, 5.2, 5.8, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3 chunky rounded sculpted fingers curled around grip
    const fingers = [
      { fx: 3.1, fy: -3.2, rx: 2.8, ry: 1.85, r: -0.18 },
      { fx: 3.8, fy: -0.3, rx: 3.1, ry: 1.95, r: 0.02 },
      { fx: 3.1, fy: 2.6, rx: 2.8, ry: 1.85, r: 0.18 },
    ];
    fingers.forEach((f) => {
      const fg = ctx.createRadialGradient(f.fx - 0.8, f.fy - 0.7, 0.3, f.fx, f.fy, f.rx * 1.25);
      fg.addColorStop(0, skinLight);
      fg.addColorStop(0.6, skinMid);
      fg.addColorStop(1, skinDark);
      ctx.fillStyle = fg;
      ctx.strokeStyle = edgeCol;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(f.fx, f.fy, f.rx, f.ry, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Knuckle highlight dot
      ctx.fillStyle = 'rgba(255, 246, 232, 0.45)';
      ctx.beginPath();
      ctx.ellipse(f.fx - 0.6, f.fy - 0.55, f.rx * 0.42, f.ry * 0.32, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sculpted tucked thumb over top knuckles
    const thumbG = ctx.createRadialGradient(0.4, -5.0, 0.4, 1.2, -4.4, 4.0);
    thumbG.addColorStop(0, skinLight);
    thumbG.addColorStop(0.58, skinMid);
    thumbG.addColorStop(1, skinDark);
    ctx.fillStyle = thumbG;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(1.1, -4.3, 3.0, 2.0, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // --- 1. STOUT FANTASY RPG LEGS & FOLDED V-NOTCH LEATHER BOOTS (~22% HEIGHT) ---
  const legSpread = (aimPower * 3.8 + ready * 1.3 + Math.abs(bodyOffX) * 0.12) * (1 - walkBlend * 0.75);
  const frontStepSin = Math.sin(walkPhase);
  const frontStepCos = Math.cos(walkPhase);
  const backStepSin = -frontStepSin;
  const backStepCos = -frontStepCos;

  // True alternating 2-phase walk stride (legs cross naturally past center with crisp foot lift & heel/toe roll!)
  const idleBackFootX = -7.6 - legSpread * 0.42 - recoilStride * 2.0;
  const idleFrontFootX = 8.4 + legSpread * 0.44 + recoilStride * 2.0;
  const walkBackFootX = -1.2 + backStepSin * 11.8;
  const walkFrontFootX = 1.6 + frontStepSin * 11.8;
  const backFootX = idleBackFootX * (1 - walkBlend) + walkBackFootX * walkBlend;
  const frontFootX = idleFrontFootX * (1 - walkBlend) + walkFrontFootX * walkBlend;

  const backWalkLift = Math.max(0, backStepCos) * 8.4 * walkBlend;
  const frontWalkLift = Math.max(0, frontStepCos) * 8.4 * walkBlend;
  const backWalkBootRot =
    (-backStepSin * 0.24 + (backStepCos > 0 ? -backStepCos * 0.12 : 0)) * walkBlend;
  const frontWalkBootRot =
    (-frontStepSin * 0.24 + (frontStepCos > 0 ? -frontStepCos * 0.12 : 0)) * walkBlend;

  const hipX = weightShift * 0.34 + frontStepSin * 1.35 * walkBlend;
  const hipY = -22.5 + crouchDrop * 0.54 + bob * 0.36;
  const airTuck = Math.min(4.6, airborneLift * 0.19);
  const kneeBendAmt = aimPower * 2.1 + Math.max(0, crouchDrop - 0.5) * 0.3;
  const backKneePush =
    kneeBendAmt * 0.72 + backWalkLift * 0.62 + Math.max(0, backStepSin) * 2.4 * walkBlend;
  const frontKneePush =
    kneeBendAmt + frontWalkLift * 0.62 + Math.max(0, frontStepSin) * 2.4 * walkBlend;

  const drawStoutLeg = (
    hx: number,
    hy: number,
    ax: number,
    ay: number,
    topW: number,
    botW: number,
    kneePush: number,
    lightC: string,
    midC: string,
    darkC: string,
    edgeC: string
  ) => {
    const midX = (hx + ax) * 0.5 + kneePush;
    const midY = (hy + ay) * 0.5;
    const topHalf = topW * 0.5;
    const midHalf = (topW + botW) * 0.28;
    const botHalf = botW * 0.5;

    ctx.save();
    const lg = ctx.createLinearGradient(hx - topHalf, hy, ax + botHalf, ay);
    lg.addColorStop(0, darkC);
    lg.addColorStop(0.42, midC);
    lg.addColorStop(0.78, lightC);
    lg.addColorStop(1, darkC);
    ctx.fillStyle = lg;
    ctx.strokeStyle = edgeC;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - topHalf, hy);
    ctx.quadraticCurveTo(midX - midHalf, midY, ax - botHalf, ay);
    ctx.lineTo(ax + botHalf, ay);
    ctx.quadraticCurveTo(midX + midHalf, midY, hx + topHalf, hy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft sculpted knee light cushion
    ctx.fillStyle = 'rgba(255, 240, 218, 0.2)';
    ctx.beginPath();
    ctx.ellipse(midX + midHalf * 0.22, midY - 0.5, midHalf * 0.45, 3.4, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    return { kx: midX, ky: midY };
  };

  // Footwear adapts dynamically to equipped outfit: leather boot, Spartan greave, Samurai suneate, plush bunny pantufa, summer flip-flop, or polished gala shoe!
  const drawFantasyLeatherBoot = (
    cx: number,
    w: number,
    rot: number,
    lift: number,
    isBack: boolean,
    tallShaft: boolean
  ) => {
    ctx.save();
    ctx.translate(cx, -lift);
    ctx.rotate(rot + slopeTilt * 0.72);

    if (outfitId === 'pajama') {
      // Adorable fluffy plush bunny slipper ("Pantufa") with rosy ears, nose & fleece cuff!
      const [pLight, pMid, pDark] = isBack ? theme.bootBack : theme.boot;
      // Soft slipper sole
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-w * 0.48, -3.2, w * 1.18, 3.3, 1.6);
      ctx.fill();
      ctx.stroke();

      // Plush puffy bunny slipper body
      const plushG = ctx.createRadialGradient(w * 0.14, -7.8, 1.4, w * 0.06, -5.2, w * 0.72);
      plushG.addColorStop(0, '#ffffff');
      plushG.addColorStop(0.45, pLight);
      plushG.addColorStop(0.85, pMid);
      plushG.addColorStop(1, pDark);
      ctx.fillStyle = plushG;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-w * 0.45, -10.5);
      ctx.quadraticCurveTo(0, -12.2, w * 0.34, -10.0);
      ctx.bezierCurveTo(w * 0.72, -9.2, w * 0.76, -3.8, w * 0.65, -2.0);
      ctx.quadraticCurveTo(w * 0.12, -1.2, -w * 0.45, -2.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute floppy bunny ears on top of the slipper
      ctx.fillStyle = pLight;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(w * 0.08, -11.4, 2.3, 4.4, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.ellipse(w * 0.08, -11.3, 1.0, 2.5, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pLight;
      ctx.beginPath();
      ctx.ellipse(w * 0.28, -10.8, 2.1, 3.8, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.ellipse(w * 0.28, -10.7, 0.9, 2.1, 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Tiny button eye & pink bunny nose on slipper front
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.38, -6.4, 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(w * 0.56, -5.2, 1.5, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft cozy pajama ankle cuff resting above pantufa
      ctx.fillStyle = isBack ? '#e2e8f0' : '#ffffff';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-w * 0.44, -12.6, w * 0.72, 3.4, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (outfitId === 'summer') {
      // Bare sun-kissed foot + colorful beach flip-flop ("Chinelo de Praia")
      const skinL = isBack ? '#eab58c' : '#ffe1c2';
      const skinM = isBack ? '#d29166' : palette.skin;
      const skinD = isBack ? '#a8663f' : palette.skinShadow;
      const footG = ctx.createRadialGradient(w * 0.16, -6.5, 1.0, w * 0.05, -4.5, w * 0.62);
      footG.addColorStop(0, skinL);
      footG.addColorStop(0.55, skinM);
      footG.addColorStop(1, skinD);
      ctx.fillStyle = footG;
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, -9.2);
      ctx.lineTo(w * 0.12, -8.5);
      ctx.bezierCurveTo(w * 0.52, -7.8, w * 0.62, -4.4, w * 0.56, -2.2);
      ctx.lineTo(-w * 0.38, -2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vibrant flip-flop foam sole
      const soleG = ctx.createLinearGradient(-w * 0.42, -3.2, w * 0.64, 0);
      soleG.addColorStop(0, isBack ? '#0f766e' : '#2dd4bf');
      soleG.addColorStop(1, isBack ? '#115e59' : '#0ea5e9');
      ctx.fillStyle = soleG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-w * 0.44, -3.0, w * 1.12, 3.0, 1.4);
      ctx.fill();
      ctx.stroke();

      // Coral-gold Y-strap across the instep
      ctx.strokeStyle = isBack ? '#ea580c' : '#fb7185';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.12, -2.8);
      ctx.quadraticCurveTo(w * 0.14, -7.8, w * 0.4, -2.8);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, -5.8);
      ctx.lineTo(w * 0.22, -5.2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (outfitId === 'elegant') {
      // Polished gala Oxford shoe (Male) or sleek royal evening heel (Female)
      const [sLight, sMid, sDark] = isBack ? theme.bootBack : theme.boot;
      const shoeG = ctx.createRadialGradient(w * 0.2, -6.5, 1.0, w * 0.05, -4.0, w * 0.66);
      shoeG.addColorStop(0, sLight);
      shoeG.addColorStop(0.45, sMid);
      shoeG.addColorStop(1, sDark);
      ctx.fillStyle = shoeG;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -8.5);
      ctx.lineTo(w * 0.12, -8.0);
      ctx.bezierCurveTo(w * 0.56, -7.6, w * 0.68, -4.0, w * 0.62, -1.2);
      ctx.lineTo(w * 0.05, -1.0);
      if (characterId === 'feminino') {
        ctx.lineTo(-w * 0.12, -3.2);
        ctx.lineTo(-w * 0.24, -0.4);
        ctx.lineTo(-w * 0.4, -0.4);
      } else {
        ctx.lineTo(-w * 0.08, -1.8);
        ctx.lineTo(-w * 0.42, -1.0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy patent-leather specular highlight + gold buckle/strap accent
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(w * 0.34, -5.2, 3.2, 1.2, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(w * 0.02, -7.6, 3.4, 2.2, 0.8);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (outfitId === 'kimono') {
      // Authentic Japanese wooden Geta sandals with crisp white Tabi socks & crimson/indigo straps!
      ctx.fillStyle = isBack ? '#e2e8f0' : '#ffffff';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -10.5);
      ctx.lineTo(w * 0.14, -9.2);
      ctx.bezierCurveTo(w * 0.48, -8.5, w * 0.56, -5.2, w * 0.5, -3.5);
      ctx.lineTo(-w * 0.36, -3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Elevated wooden Geta base & twin stilts (ha)
      ctx.fillStyle = isBack ? '#92400e' : '#b45309';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-w * 0.44, -4.6, w * 1.06, 2.6, 1.0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-w * 0.3, -2.2, 3.6, 2.6, 0.7);
      ctx.roundRect(w * 0.24, -2.2, 3.6, 2.6, 0.7);
      ctx.fill();
      ctx.stroke();

      // Vibrant silk Hanao thong strap
      ctx.strokeStyle = characterId === 'masculino' ? '#1d4ed8' : '#e11d48';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, -4.4);
      ctx.quadraticCurveTo(w * 0.16, -8.0, w * 0.36, -4.4);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (outfitId === 'cool') {
      // Chunky modern streetwear high-top sneakers with white rubber sole & neon accent stripe!
      const [sLight, sMid, sDark] = isBack ? theme.bootBack : theme.boot;
      const snkG = ctx.createLinearGradient(-w * 0.4, -11, w * 0.5, -2);
      snkG.addColorStop(0, sLight);
      snkG.addColorStop(0.55, sMid);
      snkG.addColorStop(1, sDark);
      ctx.fillStyle = snkG;
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -11.4);
      ctx.lineTo(w * 0.12, -10.6);
      ctx.lineTo(w * 0.25, -7.2);
      ctx.bezierCurveTo(w * 0.58, -6.8, w * 0.68, -4.2, w * 0.64, -2.4);
      ctx.lineTo(-w * 0.42, -2.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Thick crisp white sneaker sole & white toe cap
      ctx.fillStyle = isBack ? '#e2e8f0' : '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-w * 0.44, -3.2, w * 1.1, 3.0, 1.4);
      ctx.fill();
      ctx.stroke();

      // Crisp white street swoosh & laces
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-w * 0.2, -5.8);
      ctx.lineTo(w * 0.2, -5.2);
      ctx.moveTo(w * 0.08, -9.2);
      ctx.lineTo(w * 0.22, -8.5);
      ctx.moveTo(w * 0.14, -7.8);
      ctx.lineTo(w * 0.28, -7.1);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (outfitId === 'ninja') {
      // Stealth dark shinobi Tabi boots with crisscrossed white shin bandages & crimson tie!
      ctx.fillStyle = isBack ? '#0f172a' : '#1e293b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-w * 0.36, -13.6, w * 0.68, 8.6, 2.4);
      ctx.fill();
      ctx.stroke();

      // Wrapped white shinobi leg bandages
      ctx.strokeStyle = isBack ? '#cbd5e1' : '#f1f5f9';
      ctx.lineWidth = 2.0;
      [-11.8, -9.4, -7.0].forEach((by) => {
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, by);
        ctx.lineTo(w * 0.3, by + 1.0);
        ctx.stroke();
      });
      // Crimson shinobi ankle cord
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, -12.6);
      ctx.lineTo(w * 0.32, -12.6);
      ctx.stroke();

      // Sleek agile ninja foot
      ctx.fillStyle = isBack ? '#090d16' : '#1e293b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -6.2);
      ctx.lineTo(w * 0.18, -6.4);
      ctx.bezierCurveTo(w * 0.54, -6.2, w * 0.64, -3.4, w * 0.58, -0.8);
      ctx.lineTo(-w * 0.42, -0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (outfitId === 'witch') {
      // Enchanted curled-toe arcane boots with gleaming gold buckle!
      const [sLight, sMid, sDark] = isBack ? theme.bootBack : theme.boot;
      const wBootG = ctx.createRadialGradient(w * 0.15, -7.0, 1.0, 0, -5.0, w * 0.7);
      wBootG.addColorStop(0, sLight);
      wBootG.addColorStop(0.55, sMid);
      wBootG.addColorStop(1, sDark);
      ctx.fillStyle = wBootG;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, -12.5);
      ctx.lineTo(w * 0.24, -12.2);
      ctx.lineTo(w * 0.28, -6.5);
      ctx.quadraticCurveTo(w * 0.68, -6.2, w * 0.76, -8.8);
      ctx.quadraticCurveTo(w * 0.72, -1.6, w * 0.15, -0.8);
      ctx.lineTo(-w * 0.42, -1.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold enchanted buckle & star glint
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(w * 0.02, -9.0, 4.4, 3.2, 0.8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    const isHeavyPlateBoot =
      outfitId === 'paladin' ||
      outfitId === 'dark_knight' ||
      outfitId === 'frost_titan' ||
      outfitId === 'dragon_plate' ||
      outfitId === 'mecha_exo';
    const shaftTop =
      tallShaft ||
      outfitId === 'spartan' ||
      outfitId === 'samurai' ||
      isHeavyPlateBoot ||
      outfitId === 'pirate' ||
      outfitId === 'royal_noble'
        ? -15.6
        : -13.2;
    const [lLight, lMid, lDark] = isBack ? theme.bootBack : theme.boot;

    // Boot lower shaft (or armored greaves / space moon boots / cyber sneakers!)
    const shaftGrad = ctx.createLinearGradient(-w * 0.36, shaftTop, w * 0.36, -4);
    shaftGrad.addColorStop(0, lDark);
    shaftGrad.addColorStop(0.45, lMid);
    shaftGrad.addColorStop(0.85, lLight);
    shaftGrad.addColorStop(1, lDark);
    ctx.fillStyle = shaftGrad;
    ctx.strokeStyle =
      outfitId === 'samurai' || outfitId === 'dark_knight' || outfitId === 'mecha_exo'
        ? '#0f172a'
        : P_EDGE.leather;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.roundRect(-w * 0.38, shaftTop + 2.5, w * 0.72, -shaftTop - 6.5, 3.0);
    ctx.fill();
    ctx.stroke();

    // Sculpted plump curved boot foot & upturned toe
    const footGrad = ctx.createRadialGradient(w * 0.18, -7.0, 1.2, w * 0.05, -4.5, w * 0.68);
    footGrad.addColorStop(0, outfitId === 'spartan' ? '#92400e' : lLight);
    footGrad.addColorStop(0.5, outfitId === 'spartan' ? '#78350f' : lMid);
    footGrad.addColorStop(0.9, outfitId === 'spartan' ? '#451a03' : lDark);
    footGrad.addColorStop(1, lDark);
    ctx.fillStyle = footGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -9.0);
    ctx.lineTo(w * 0.16, -9.2);
    ctx.bezierCurveTo(w * 0.56, -9.2, w * 0.68, -5.2, w * 0.64, -1.6);
    ctx.quadraticCurveTo(w * 0.15, -0.4, -w * 0.42, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Painted instep crease + warm toe gloss
    ctx.strokeStyle = 'rgba(20, 14, 12, 0.42)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, -7.8);
    ctx.quadraticCurveTo(w * 0.2, -5.6, w * 0.12, -3.5);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 240, 220, 0.38)';
    ctx.beginPath();
    ctx.ellipse(w * 0.34, -6.2, 3.0, 1.45, 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Chunky sculpted sole with heel contour (glowing cyan neon sole for Cyberpunk & Mecha!)
    const soleGrad = ctx.createLinearGradient(0, -3.5, 0, 0.4);
    if (outfitId === 'cyberpunk' || outfitId === 'mecha_exo') {
      soleGrad.addColorStop(0, '#0f172a');
      soleGrad.addColorStop(0.65, '#0891b2');
      soleGrad.addColorStop(1, '#22d3ee');
    } else if (outfitId === 'astronaut') {
      soleGrad.addColorStop(0, '#64748b');
      soleGrad.addColorStop(1, '#334155');
    } else {
      soleGrad.addColorStop(0, '#473226');
      soleGrad.addColorStop(1, '#1e140e');
    }
    ctx.fillStyle = soleGrad;
    ctx.strokeStyle = outfitId === 'cyberpunk' || outfitId === 'mecha_exo' ? '#083344' : P_EDGE.leather;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.44, -3.0);
    ctx.lineTo(w * 0.63, -2.8);
    ctx.quadraticCurveTo(w * 0.64, -0.2, w * 0.52, -0.1);
    ctx.lineTo(w * 0.0, -0.2);
    ctx.lineTo(-w * 0.08, -1.0);
    ctx.lineTo(-w * 0.43, -0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (outfitId === 'spartan') {
      // Sculpted bronze greave knee-guard cap + laced sandal straps
      ctx.fillStyle = isBack ? '#d4a145' : '#fde088';
      ctx.strokeStyle = '#5c3207';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w * 0.05, shaftTop + 2.0, w * 0.34, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.25, -7.8);
      ctx.lineTo(w * 0.34, -4.6);
      ctx.moveTo(-w * 0.2, -4.8);
      ctx.lineTo(w * 0.28, -7.8);
      ctx.stroke();
    } else if (outfitId === 'samurai') {
      // Horizontal silk lacing across samurai shin armor
      ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, shaftTop + 5.2);
      ctx.lineTo(w * 0.32, shaftTop + 5.2);
      ctx.moveTo(-w * 0.36, shaftTop + 8.8);
      ctx.lineTo(w * 0.32, shaftTop + 8.8);
      ctx.stroke();
    } else if (isHeavyPlateBoot) {
      // Sculpted armored plate greave knee-cop + metallic shin ridge + glowing core accent!
      const trimCol =
        activePaint
          ? activePaint.trim
          : outfitId === 'paladin'
          ? '#facc15'
          : outfitId === 'dark_knight'
          ? '#c084fc'
          : outfitId === 'frost_titan'
          ? '#e0f2fe'
          : outfitId === 'dragon_plate'
          ? '#facc15'
          : '#22d3ee';
      ctx.fillStyle = isBack ? lMid : trimCol;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, shaftTop + 1.8);
      ctx.lineTo(w * 0.06, shaftTop - 2.4);
      ctx.lineTo(w * 0.44, shaftTop + 1.8);
      ctx.lineTo(w * 0.34, shaftTop + 5.8);
      ctx.lineTo(-w * 0.32, shaftTop + 5.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vertical beveled shin ridge highlight
      ctx.strokeStyle = outfitId === 'dark_knight' || outfitId === 'mecha_exo' ? trimCol : 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, shaftTop + 5.4);
      ctx.lineTo(w * 0.18, -5.8);
      ctx.stroke();
    } else if (outfitId === 'astronaut') {
      // Pressurized space-suit boot with ribbed orange cuff & metallic ankle clamp
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-w * 0.42, shaftTop + 1.0, w * 0.84, 3.8, 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-w * 0.3, -6.0);
      ctx.lineTo(w * 0.34, -6.0);
      ctx.stroke();
    } else if (outfitId === 'cyberpunk') {
      // High-top techwear boot with neon cyan & magenta ankle straps
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-w * 0.42, shaftTop + 1.5, w * 0.82, 3.6, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-w * 0.32, -6.2);
      ctx.lineTo(w * 0.38, -6.2);
      ctx.stroke();
    } else if (outfitId === 'pharaoh') {
      // Gilded Egyptian sandal cuff with turquoise lapis bead band
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-w * 0.42, shaftTop + 1.4, w * 0.82, 4.2, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-w * 0.32, shaftTop + 2.8, w * 0.62, 1.4);
    } else {
      // Deep cast shadow directly under folded boot cuff
      ctx.fillStyle = 'rgba(24, 14, 8, 0.48)';
      ctx.beginPath();
      ctx.roundRect(-w * 0.4, shaftTop + 4.4, w * 0.78, 2.8, 1.2);
      ctx.fill();

      // Iconic wide folded cuff with V-notch (gold-trimmed on Pirate & Royal Noble!)
      const cuffGrad = ctx.createLinearGradient(-w * 0.44, shaftTop - 1, w * 0.44, shaftTop + 6);
      cuffGrad.addColorStop(0, lMid);
      cuffGrad.addColorStop(0.45, isBack ? lLight : theme.bootCuff);
      cuffGrad.addColorStop(0.85, lMid);
      cuffGrad.addColorStop(1, lDark);
      ctx.fillStyle = cuffGrad;
      ctx.strokeStyle = outfitId === 'pirate' || outfitId === 'royal_noble' ? '#713f12' : P_EDGE.leather;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, shaftTop - 0.6);
      ctx.quadraticCurveTo(0, shaftTop - 2.2, w * 0.44, shaftTop - 0.6);
      ctx.lineTo(w * 0.46, shaftTop + 5.2);
      ctx.lineTo(w * 0.12, shaftTop + 5.0);
      ctx.lineTo(w * 0.04, shaftTop + 2.2);
      ctx.lineTo(-w * 0.08, shaftTop + 5.2);
      ctx.lineTo(-w * 0.45, shaftTop + 5.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft cuff top rim highlight
      ctx.strokeStyle =
        outfitId === 'pirate' || outfitId === 'royal_noble'
          ? '#fef08a'
          : 'rgba(255, 240, 215, 0.38)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, shaftTop - 0.3);
      ctx.quadraticCurveTo(0, shaftTop - 1.4, w * 0.34, shaftTop - 0.2);
      ctx.stroke();
    }

    ctx.restore();
  };

  let frontKneePos = { kx: hipX + 6.4, ky: hipY + 8.5 };
  const useFullPants =
    outfitId === 'pajama' ||
    outfitId === 'samurai' ||
    outfitId === 'ninja' ||
    outfitId === 'paladin' ||
    outfitId === 'dark_knight' ||
    outfitId === 'frost_titan' ||
    outfitId === 'dragon_plate' ||
    outfitId === 'mecha_exo' ||
    outfitId === 'astronaut' ||
    outfitId === 'cyberpunk' ||
    (characterId === 'masculino' &&
      outfitId !== 'summer' &&
      outfitId !== 'spartan' &&
      outfitId !== 'kimono' &&
      outfitId !== 'reaper' &&
      outfitId !== 'witch' &&
      outfitId !== 'pharaoh');

  if (useFullPants) {
    const backAnkleY = -8.5 - airTuck * 0.46 - backWalkLift;
    const frontAnkleY = -8.5 - airTuck * 0.8 - frontWalkLift;

    drawStoutLeg(
      hipX - 5.4 * (1 - walkBlend * 0.45),
      hipY + 1,
      backFootX,
      backAnkleY,
      outfitId === 'samurai' ? 14.5 : 13.0,
      outfitId === 'samurai' ? 11.2 : 9.8,
      backKneePush,
      theme.pantsBack[0],
      theme.pantsBack[1],
      theme.pantsBack[2],
      P_EDGE.cloth
    );
    frontKneePos = drawStoutLeg(
      hipX + 5.6 * (1 - walkBlend * 0.45),
      hipY + 1,
      frontFootX,
      frontAnkleY,
      outfitId === 'samurai' ? 15.0 : 13.6,
      outfitId === 'samurai' ? 11.6 : 10.2,
      frontKneePush,
      theme.pants[0],
      theme.pants[1],
      theme.pants[2],
      P_EDGE.cloth
    );

    drawFantasyLeatherBoot(
      backFootX + 1.4,
      18.6,
      (airborneLift > 4 ? 0.14 : -aimPower * 0.04) + backWalkBootRot,
      airTuck * 0.45 + backWalkLift,
      true,
      false
    );
    drawFantasyLeatherBoot(
      frontFootX + 1.8,
      19.8,
      (airborneLift > 4 ? -0.12 : aimPower * 0.04) + frontWalkBootRot,
      airTuck * 0.8 + frontWalkLift,
      false,
      false
    );
  } else {
    const backAnkleY = (outfitId === 'summer' ? -6.5 : -12.4) - airTuck * 0.46 - backWalkLift;
    const frontAnkleY = (outfitId === 'summer' ? -6.5 : -12.4) - airTuck * 0.8 - frontWalkLift;

    drawStoutLeg(
      hipX - 5.0 * (1 - walkBlend * 0.45),
      hipY + 1,
      backFootX,
      backAnkleY,
      characterId === 'masculino' ? 12.2 : 11.2,
      characterId === 'masculino' ? 9.4 : 8.6,
      backKneePush,
      '#eab58c',
      '#d29166',
      '#a8663f',
      P_EDGE.skin
    );
    frontKneePos = drawStoutLeg(
      hipX + 5.2 * (1 - walkBlend * 0.45),
      hipY + 1,
      frontFootX,
      frontAnkleY,
      characterId === 'masculino' ? 12.6 : 11.6,
      characterId === 'masculino' ? 9.6 : 8.8,
      frontKneePush * 0.94,
      '#ffe1c2',
      palette.skin,
      palette.skinShadow,
      P_EDGE.skin
    );

    // Sculpted shorts / Spartan tunic / beach bermuda / gala skirt hem
    ctx.save();
    ctx.translate(hipX, hipY + 1.2);
    ctx.rotate(frontStepSin * 0.055 * walkBlend);
    const shGrad = ctx.createLinearGradient(-12, -5, 12, 8);
    const skirtCols = outfitId === 'summer' && characterId === 'masculino' ? theme.pants : theme.skirt;
    shGrad.addColorStop(0, skirtCols[0]);
    shGrad.addColorStop(0.5, skirtCols[1]);
    shGrad.addColorStop(1, skirtCols[2]);
    ctx.fillStyle = shGrad;
    ctx.strokeStyle = P_EDGE.cloth;
    ctx.lineWidth = 1.35;
    if (outfitId === 'elegant' && characterId === 'feminino') {
      // Flowing royal gala skirt flare
      ctx.beginPath();
      ctx.moveTo(-13.5, -4.6);
      ctx.lineTo(13.5, -4.6);
      ctx.lineTo(16.8, 9.6);
      ctx.quadraticCurveTo(0, 12.2, -16.8, 9.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-15.5, 8.0);
      ctx.quadraticCurveTo(0, 10.2, 15.5, 8.0);
      ctx.stroke();
    } else if (outfitId === 'kimono') {
      // Traditional draped overlapping silk Kimono lower wrap with embroidered gold hem
      ctx.beginPath();
      ctx.moveTo(-13.8, -4.8);
      ctx.lineTo(13.8, -4.8);
      ctx.lineTo(16.2, 11.4);
      ctx.quadraticCurveTo(0, 13.0, -16.2, 11.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Diagonal wrap fold + gold border trim
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2.5, -4.5);
      ctx.lineTo(3.5, 11.8);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-15.2, 9.6);
      ctx.quadraticCurveTo(0, 11.2, 15.2, 9.6);
      ctx.stroke();
    } else if (outfitId === 'reaper') {
      // Jagged tattered Grim Reaper spectral robe hem with glowing amethyst energy edge
      ctx.beginPath();
      ctx.moveTo(-14.2, -4.8);
      ctx.lineTo(14.2, -4.8);
      ctx.lineTo(17.2, 11.8);
      ctx.lineTo(10.8, 8.2);
      ctx.lineTo(5.2, 13.4);
      ctx.lineTo(-0.5, 8.8);
      ctx.lineTo(-6.2, 13.2);
      ctx.lineTo(-11.5, 8.4);
      ctx.lineTo(-17.0, 11.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-16.2, 10.6);
      ctx.lineTo(-11.5, 7.6);
      ctx.lineTo(-6.2, 12.2);
      ctx.lineTo(-0.5, 8.0);
      ctx.lineTo(5.2, 12.4);
      ctx.lineTo(10.8, 7.4);
      ctx.lineTo(16.2, 10.8);
      ctx.stroke();
    } else if (outfitId === 'witch') {
      // Flowing starry Wizard / Witch arcane robe skirt with golden rune trim!
      ctx.beginPath();
      ctx.moveTo(-13.8, -4.8);
      ctx.lineTo(13.8, -4.8);
      ctx.lineTo(17.4, 11.6);
      ctx.quadraticCurveTo(0, 14.0, -17.4, 11.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16.0, 9.6);
      ctx.quadraticCurveTo(0, 11.8, 16.0, 9.6);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      [-8.5, 0.5, 9.0].forEach((sx) => {
        ctx.beginPath();
        ctx.arc(sx, 4.5, 1.35, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (outfitId === 'pharaoh') {
      // Authentic pleated Egyptian white-linen & gold Shendyt royal kilt with turquoise-lapis apron tab!
      ctx.beginPath();
      ctx.moveTo(-13.8, -4.8);
      ctx.lineTo(13.8, -4.8);
      ctx.lineTo(15.6, 10.6);
      ctx.quadraticCurveTo(0, 12.2, -15.6, 10.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Vertical linen pleats
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
      ctx.lineWidth = 0.95;
      [-10.2, -6.6, 6.6, 10.2].forEach((px) => {
        ctx.beginPath();
        ctx.moveTo(px, -4.2);
        ctx.lineTo(px * 1.1, 10.4);
        ctx.stroke();
      });
      // Ornate gold & lapis lazuli central apron tab
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-3.8, -4.4);
      ctx.lineTo(3.8, -4.4);
      ctx.lineTo(4.6, 12.4);
      ctx.lineTo(0, 14.0);
      ctx.lineTo(-4.6, 12.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.1;
      [0.8, 4.6, 8.4].forEach((py) => {
        ctx.beginPath();
        ctx.moveTo(-3.2, py);
        ctx.lineTo(3.2, py);
        ctx.stroke();
      });
    } else if (outfitId === 'pirate') {
      // Flared crimson Corsair captain longcoat tails with gold filigree edge!
      ctx.beginPath();
      ctx.moveTo(-14.2, -4.8);
      ctx.lineTo(14.2, -4.8);
      ctx.lineTo(16.8, 11.2);
      ctx.lineTo(3.5, 9.2);
      ctx.lineTo(0.8, 1.2);
      ctx.lineTo(-2.5, 9.2);
      ctx.lineTo(-16.8, 11.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-15.5, 9.8);
      ctx.lineTo(-3.0, 8.2);
      ctx.moveTo(3.8, 8.2);
      ctx.lineTo(15.5, 9.8);
      ctx.stroke();
    } else if (outfitId === 'royal_noble') {
      // Flared imperial royal-blue velvet coat/skirt with plush white ermine fur hem!
      ctx.beginPath();
      ctx.moveTo(-14.2, -4.8);
      ctx.lineTo(14.2, -4.8);
      ctx.lineTo(17.2, 11.2);
      ctx.quadraticCurveTo(0, 13.4, -17.2, 11.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White ermine fur border along hem + gold trim
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-16.2, 10.2);
      ctx.quadraticCurveTo(0, 12.2, 16.2, 10.2);
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-15.4, 8.2);
      ctx.quadraticCurveTo(0, 10.2, 15.4, 8.2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-13.0, -4.6, 13.0, outfitId === 'summer' ? 12.0 : 10.6, 4.4);
      ctx.roundRect(0.0, -4.6, 13.0, outfitId === 'summer' ? 12.0 : 10.6, 4.4);
      ctx.fill();
      ctx.stroke();
      if (outfitId === 'summer') {
        // Sunny tropical white stripe on swim shorts
        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-11.0, 5.2);
        ctx.lineTo(-1.8, 5.2);
        ctx.moveTo(1.8, 5.2);
        ctx.lineTo(11.0, 5.2);
        ctx.stroke();
      }
    }
    ctx.restore();

    drawFantasyLeatherBoot(
      backFootX + 1.2,
      17.6,
      (airborneLift > 4 ? 0.14 : -aimPower * 0.04) + backWalkBootRot,
      airTuck * 0.45 + backWalkLift,
      true,
      true
    );
    drawFantasyLeatherBoot(
      frontFootX + 1.6,
      18.8,
      (airborneLift > 4 ? -0.12 : aimPower * 0.04) + frontWalkBootRot,
      airTuck * 0.8 + frontWalkLift,
      false,
      true
    );
  }

  // --- 2. COMPACT SCULPTED ARMORED TORSO, VEST, SASH & BELT (~25% HEIGHT) ---
  const isHurt = Boolean(options.hurtTimer && options.hurtTimer > 0);
  const isDizzy = Boolean(options.dizzy);
  const isFrozen = Boolean(options.frozenTurns && options.frozenTurns > 0);
  const isHappy = Boolean(
    !isFrozen && (options.forceSmile || (options.victoryJumpTimer && options.victoryJumpTimer > 0))
  );
  const isFocused = Boolean(options.isAimingNow && aimPower > 0.12);
  const hpRatio = Math.max(0, Math.min(1, options.hpRatio));
  const damageStage: 0 | 1 | 2 | 3 =
    hpRatio < 0.3 ? 3 : hpRatio < 0.58 ? 2 : hpRatio < 0.85 ? 1 : 0;
  const injuredHunch = damageStage >= 3 ? 0.08 : damageStage === 2 ? 0.032 : 0;
  const throwProg =
    options.throwAnimTimer && options.throwAnimTimer > 0
      ? Math.min(1, options.throwAnimTimer / 0.62)
      : 0;

  if (damageStage >= 2) {
    ctx.save();
    ctx.fillStyle = 'rgba(185, 28, 28, 0.36)';
    ctx.beginPath();
    ctx.ellipse(frontKneePos.kx + 1.2, frontKneePos.ky, 3.6, 2.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(136, 19, 55, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(frontKneePos.kx - 1.4, frontKneePos.ky - 1.2);
    ctx.lineTo(frontKneePos.kx + 2.6, frontKneePos.ky + 1.2);
    ctx.moveTo(frontKneePos.kx - 0.9, frontKneePos.ky + 1.2);
    ctx.lineTo(frontKneePos.kx + 2.2, frontKneePos.ky - 1.0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(hipX + weightShift * 0.26, -22.5 + bob + crouchDrop * 0.62 + (damageStage >= 3 ? 1.5 : 0));
  ctx.rotate(dizzySway + springTorsoTilt + injuredHunch + breathLag * 0.015);

  const fallbackFrontAngle =
    aimPower > 0.02
      ? -0.22 - aimPower * 0.95 - ((options.smoothAimAngle ?? 35) - 35) * 0.006
      : throwProg > 0
      ? 0.62 * Math.sin(throwProg * Math.PI)
      : 0.1 + Math.sin(options.time * 3.2 + phaseOffset + 0.55) * 0.075 - ready * 0.18;
  const frontArmAngle = options.frontArmAngle ?? fallbackFrontAngle;
  const frontElbowBend = isHurt
      ? -0.62 * hurtNorm - 0.25 * (1 - hurtNorm)
      : aimPower > 0.04
      ? -0.22 - (1 - aimPower) * 0.36
      : throwProg > 0.1
      ? -0.18 - Math.sin(throwProg * Math.PI) * 0.28
      : -0.34 - Math.sin(options.time * 3.2 + phaseOffset + 1.0) * 0.065;

  // Shared sculpted belt buckle helper (steel / gold / bronze based on equipped outfit)
  const drawForgedBeltBuckle = (bx: number, by: number, bw: number, bh: number) => {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 12, 4, 0.52)';
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.5 + 0.8, by - bh * 0.5 + 1.1, bw, bh, 2.2);
    ctx.fill();
    const bg = ctx.createLinearGradient(bx - bw * 0.5, by - bh * 0.5, bx + bw * 0.5, by + bh * 0.5);
    if (theme.buckleMetal === 'gold') {
      bg.addColorStop(0, '#fef9c3');
      bg.addColorStop(0.38, '#facc15');
      bg.addColorStop(0.78, '#ca8a04');
      bg.addColorStop(1, '#713f12');
    } else if (theme.buckleMetal === 'bronze') {
      bg.addColorStop(0, '#fed7aa');
      bg.addColorStop(0.4, '#d97706');
      bg.addColorStop(0.8, '#92400e');
      bg.addColorStop(1, '#451a03');
    } else {
      bg.addColorStop(0, '#f1f5f9');
      bg.addColorStop(0.35, '#94a3b8');
      bg.addColorStop(0.75, '#475569');
      bg.addColorStop(1, '#334155');
    }
    ctx.fillStyle = bg;
    ctx.strokeStyle = theme.buckleMetal === 'gold' ? P_EDGE.gold : P_EDGE.iron;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.5, by - bh * 0.5, bw, bh, 2.2);
    ctx.fill();
    ctx.stroke();
    // Recessed inner leather hole + buckle prong (or mystic gem for Mage/Guardian/Empress!)
    ctx.fillStyle = '#3b1e0e';
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.24, by - bh * 0.26, bw * 0.48, bh * 0.52, 1.0);
    ctx.fill();
    ctx.strokeStyle = theme.buckleMetal === 'gold' ? '#fef9c3' : '#e2e8f0';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.25, by);
    ctx.lineTo(bx + bw * 0.14, by);
    ctx.stroke();
    ctx.restore();
  };

  // Shared helper for front counterbalance arm adapted to outfit sleeves/bracelets
  const drawFrontArmForOutfit = (
    ax: number,
    ay: number,
    upThick: number,
    foThick: number,
    gloveWrap: boolean
  ) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(frontArmAngle);
    const isNewPlateArmor =
      outfitId === 'paladin' ||
      outfitId === 'dark_knight' ||
      outfitId === 'frost_titan' ||
      outfitId === 'dragon_plate' ||
      outfitId === 'mecha_exo';
    const hasLongSleeve =
      outfitId === 'pajama' ||
      outfitId === 'elegant' ||
      outfitId === 'samurai' ||
      outfitId === 'ninja' ||
      outfitId === 'kimono' ||
      outfitId === 'cool' ||
      outfitId === 'reaper' ||
      outfitId === 'witch' ||
      outfitId === 'pirate' ||
      outfitId === 'astronaut' ||
      outfitId === 'cyberpunk' ||
      outfitId === 'royal_noble' ||
      isNewPlateArmor;
    const upCol: [string, string, string, string] =
      outfitId === 'pajama'
        ? activePaint
          ? [theme.vest[0], theme.vest[1], theme.vest[2], theme.vestEdge]
          : ['#e0f2fe', '#7dd3fc', '#38bdf8', '#0c4a6e']
        : outfitId === 'elegant' ||
          outfitId === 'kimono' ||
          outfitId === 'reaper' ||
          outfitId === 'witch' ||
          outfitId === 'pirate' ||
          outfitId === 'astronaut' ||
          outfitId === 'cyberpunk' ||
          outfitId === 'royal_noble'
        ? [theme.vest[0], theme.vest[1], theme.vest[2], theme.vestEdge]
        : isNewPlateArmor
        ? [theme.pants[0], theme.pants[1], theme.pants[2], theme.vestEdge]
        : outfitId === 'cool'
        ? activePaint
          ? [theme.vest[0], theme.vest[1], theme.vest[2], theme.vestEdge]
          : ['#ffffff', '#e2e8f0', '#94a3b8', '#1e293b']
        : outfitId === 'samurai' || outfitId === 'ninja'
        ? activePaint
          ? [theme.pants[0], theme.pants[1], theme.pants[2], theme.vestEdge]
          : ['#334155', '#1e293b', '#0f172a', '#020617']
        : ['#ffe0c0', palette.skin, palette.skinShadow, P_EDGE.skin];

    drawPainterlyLimb(0, 0, 0, 7.6, upThick, upCol[0], upCol[1], upCol[2], upCol[3]);
    ctx.translate(0, 7.6);
    ctx.rotate(frontElbowBend);
    drawPainterlyLimb(
      0,
      0,
      0,
      7.2,
      outfitId === 'kimono' ? foThick + 2.4 : foThick,
      upCol[0],
      upCol[1],
      upCol[2],
      upCol[3]
    );

    if (outfitId === 'pajama') {
      // Cozy white pajama sleeve cuff
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.54, 4.4, foThick * 1.08, 3.0, 1.4);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'elegant') {
      // Crisp white tuxedo cuff + gold cufflink / golden gala bracelet
      ctx.fillStyle = characterId === 'masculino' ? '#ffffff' : '#facc15';
      ctx.strokeStyle = characterId === 'masculino' ? '#334155' : '#854d0e';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.52, 4.6, foThick * 1.04, 2.7, 1.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(foThick * 0.25, 5.9, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfitId === 'ninja') {
      // Crisp wrapped white shinobi forearm bandages + red wrist cord
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.54, 1.4, foThick * 1.08, 5.8, 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-foThick * 0.5, 5.8);
      ctx.lineTo(foThick * 0.5, 5.8);
      ctx.stroke();
    } else if (outfitId === 'kimono') {
      // Wide flowing silk kimono sleeve inner trim
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = theme.vestEdge;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(-(foThick + 2.4) * 0.5, 4.6, foThick + 2.4, 2.5, 1.0);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'cool') {
      // Varsity ribbed striped cuff
      ctx.fillStyle = characterId === 'masculino' ? '#0284c7' : '#db2777';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.54, 4.6, foThick * 1.08, 2.8, 1.1);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'reaper') {
      // Glowing spectral violet sleeve trim
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-foThick * 0.52, 5.8);
      ctx.lineTo(foThick * 0.52, 5.8);
      ctx.stroke();
    } else if (outfitId === 'witch') {
      // Golden arcane star cuff
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.54, 4.6, foThick * 1.08, 2.6, 1.1);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'summer') {
      // Colorful tropical beaded beach wristband
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.5, 4.4, foThick, 2.6, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-1.8, 5.7, 1.05, 0, Math.PI * 2);
      ctx.arc(1.8, 5.7, 1.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfitId === 'pirate') {
      // Wide folded gold-braided Corsair cuff + cream ruffled lace!
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.6, 2.8, foThick * 1.2, 4.0, 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(-foThick * 0.48, 6.2, foThick * 0.96, 1.4);
    } else if (outfitId === 'astronaut') {
      // Pressurized orange wrist seal ring + blue telemetry stripe
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.58, 3.8, foThick * 1.16, 3.2, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-foThick * 0.45, 2.0);
      ctx.lineTo(foThick * 0.45, 2.0);
      ctx.stroke();
    } else if (outfitId === 'cyberpunk') {
      // Neon-trimmed techwear cuff with glowing cyan strip
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.56, 3.6, foThick * 1.12, 3.6, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-foThick * 0.42, 5.4);
      ctx.lineTo(foThick * 0.42, 5.4);
      ctx.stroke();
    } else if (outfitId === 'royal_noble') {
      // Plush white ermine fur cuff + gleaming gold trim!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.58, 3.8, foThick * 1.16, 3.4, 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-1.6, 5.5, 0.75, 0, Math.PI * 2);
      ctx.arc(1.6, 5.5, 0.75, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfitId === 'pharaoh') {
      // Hammered gold & turquoise Egyptian wrist bracer
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-foThick * 0.56, 2.6, foThick * 1.12, 4.4, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-foThick * 0.46, 4.2, foThick * 0.92, 1.4);
    } else if (!hasLongSleeve || outfitId === 'samurai' || isNewPlateArmor) {
      drawRivetedBracer(0, 3.8, foThick + 1.4, 6.4, Math.PI * 0.5, theme.bracer[0], theme.bracer[1], theme.bracer[2]);
      if (isNewPlateArmor) {
        ctx.strokeStyle =
          outfitId === 'dark_knight'
            ? '#c084fc'
            : outfitId === 'mecha_exo'
            ? '#22d3ee'
            : outfitId === 'frost_titan'
            ? '#e0f2fe'
            : '#facc15';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-foThick * 0.46, 4.8);
        ctx.lineTo(foThick * 0.46, 4.8);
        ctx.stroke();
      }
    }
    drawSculptedHand(
      0.4,
      9.4,
      Math.PI * 0.5,
      '#ffebd6',
      palette.skin,
      palette.skinShadow,
      P_EDGE.skin,
      gloveWrap && showFantasyArmor
    );
    ctx.restore();
  };

  // Shared outfit-specific torso detail overlay (sculpted 3D modeling, bevels, layered fabric & metallic highlights!)
  const drawOutfitTorsoDetails = (isMale: boolean) => {
    const cx = isMale ? 2.4 : 1.6;
    const hw = isMale ? 15.8 : 13.8;

    // Subtle sculpted 3D ambient chest shading & collar rim shared across modeled outfits
    ctx.save();
    const chest3d = ctx.createLinearGradient(-hw, -28, hw, 2);
    chest3d.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
    chest3d.addColorStop(0.32, 'rgba(255, 255, 255, 0.08)');
    chest3d.addColorStop(0.62, 'rgba(255, 255, 255, 0.16)');
    chest3d.addColorStop(1, 'rgba(15, 23, 42, 0.16)');
    ctx.fillStyle = chest3d;
    ctx.beginPath();
    ctx.roundRect(-hw, -28.0, hw * 2, 29.5, 5.5);
    ctx.fill();
    ctx.restore();

    if (outfitId === 'spartan') {
      // SCULPTED 3D BRONZE ANATOMICAL MUSCLE CUIRASS + GREEK MEANDER TRIM + BEVELED PTERUGES!
      const metalLight = activePaint ? activePaint.light : '#fef08a';
      const metalMid = activePaint ? activePaint.mid : '#eab308';
      const metalDark = activePaint ? activePaint.dark : '#92400e';
      const metalEdge = activePaint ? activePaint.edge : '#451a03';
      const trimCol = activePaint ? activePaint.trim : '#fde047';

      // Sculpted pectoral plates with specular upper bevels & deep underside shadow
      const drawPec = (px: number, dir: number) => {
        const pg = ctx.createRadialGradient(px + 1.5, -20.5, 1.0, px, -17.5, 8.5);
        pg.addColorStop(0, metalLight);
        pg.addColorStop(0.55, metalMid);
        pg.addColorStop(1, metalDark);
        ctx.fillStyle = pg;
        ctx.strokeStyle = metalEdge;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx - dir * 0.6, -24.5);
        ctx.quadraticCurveTo(px + dir * 4.5, -25.2, px + dir * 7.2, -20.0);
        ctx.quadraticCurveTo(px + dir * 6.5, -13.6, cx - dir * 0.8, -14.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp metallic rim specular glint
        ctx.strokeStyle = 'rgba(255, 253, 232, 0.62)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(px - dir * 3.0, -22.2);
        ctx.quadraticCurveTo(px + dir * 1.5, -23.0, px + dir * 4.5, -20.2);
        ctx.stroke();
      };
      drawPec(cx - 6.6, -1);
      drawPec(cx + 6.4, 1);

      // Modeled abdominal bronze armor segments (4 sculpted abs plates)
      for (let row = 0; row < 2; row++) {
        const ay = -13.4 + row * 4.2;
        [-4.2, 4.2].forEach((axOff) => {
          const ag = ctx.createLinearGradient(cx + axOff - 3, ay, cx + axOff + 3, ay + 3.4);
          ag.addColorStop(0, metalLight);
          ag.addColorStop(0.6, metalMid);
          ag.addColorStop(1, metalDark);
          ctx.fillStyle = ag;
          ctx.strokeStyle = metalEdge;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.roundRect(cx + axOff - 3.3, ay, 6.6, 3.4, 1.3);
          ctx.fill();
          ctx.stroke();
        });
      }

      // Embossed gilded collar gorget + twin ornate lion-medallion cloak clasps + draped gold chain
      ctx.fillStyle = metalDark;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-11.5, -27.5);
      ctx.quadraticCurveTo(cx, -22.5, 12.5, -27.5);
      ctx.lineTo(10.5, -24.5);
      ctx.quadraticCurveTo(cx, -20.0, -9.5, -24.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawRivet(-9.6, -25.6, 2.5);
      drawRivet(11.4, -25.6, 2.5);
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-7.2, -25.2);
      ctx.quadraticCurveTo(1.2, -21.2, 9.0, -25.2);
      ctx.stroke();

      // Modeled layered Spartan leather & bronze pteruges (armored war skirt strips) with highlights
      for (let i = -3; i <= 3; i++) {
        const sx = i * 4.35;
        const pGrad = ctx.createLinearGradient(sx - 2, -1.5, sx + 2, 7.2);
        if (i % 2 === 0) {
          pGrad.addColorStop(0, '#92400e');
          pGrad.addColorStop(0.55, '#78350f');
          pGrad.addColorStop(1, '#451a03');
        } else {
          pGrad.addColorStop(0, '#dc2626');
          pGrad.addColorStop(0.55, '#991b1b');
          pGrad.addColorStop(1, '#450a0a');
        }
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = '#291003';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(sx - 2.0, -1.2, 4.0, 8.4, 1.4);
        ctx.fill();
        ctx.stroke();

        // Gold border edge & embossed stud at bottom of each pteruge
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.52)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(sx - 1.1, 0.2);
        ctx.lineTo(sx - 1.1, 5.6);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.arc(sx, 5.4, 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    if (outfitId === 'samurai') {
      // MODELED O-YOROI LACQUERED SAMURAI CUIRASS (DŌ) WITH 4 BEVELED LAMELLAR TIERS + GOLD ODOSHI LACING!
      const lacquerDark = activePaint ? activePaint.dark : '#0f172a';
      const lacquerMid = activePaint ? activePaint.mid : '#b91c1c';
      const lacquerLight = activePaint ? activePaint.light : '#ef4444';
      const goldTrim = activePaint ? activePaint.trim : '#facc15';
      const plateW = isMale ? 32.0 : 28.4;

      // Sculpted upper chest gorget plate (muna-ita)
      const gorgetG = ctx.createLinearGradient(-plateW * 0.5, -27.5, plateW * 0.5, -22.5);
      gorgetG.addColorStop(0, '#334155');
      gorgetG.addColorStop(0.45, '#1e293b');
      gorgetG.addColorStop(1, '#090d16');
      ctx.fillStyle = gorgetG;
      ctx.strokeStyle = goldTrim;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-plateW * 0.46, -27.6, plateW * 0.92, 5.2, 2.0);
      ctx.fill();
      ctx.stroke();

      // 3 sculpted overlapping lamellar armor bands with glossy lacquer highlight & drop shadow
      const bandYs = [-22.0, -16.8, -11.6];
      bandYs.forEach((by, idx) => {
        // Under-plate shadow
        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
        ctx.beginPath();
        ctx.roundRect(-plateW * 0.5, by + 3.4, plateW, 2.2, 1.0);
        ctx.fill();

        const bGrad = ctx.createLinearGradient(0, by, 0, by + 4.8);
        if (idx % 2 === 0) {
          bGrad.addColorStop(0, '#475569');
          bGrad.addColorStop(0.4, lacquerDark);
          bGrad.addColorStop(1, '#020617');
        } else {
          bGrad.addColorStop(0, lacquerLight);
          bGrad.addColorStop(0.5, lacquerMid);
          bGrad.addColorStop(1, '#450a0a');
        }
        ctx.fillStyle = bGrad;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.roundRect(-plateW * 0.5, by, plateW, 4.7, 1.8);
        ctx.fill();
        ctx.stroke();

        // Top glossy lacquer rim reflection
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-plateW * 0.44, by + 1.0);
        ctx.lineTo(plateW * 0.44, by + 1.0);
        ctx.stroke();

        // Paired vertical gold silk lacing (odoshi) stitches
        ctx.strokeStyle = goldTrim;
        ctx.lineWidth = 1.2;
        for (let lx = -11; lx <= 11; lx += 5.5) {
          ctx.beginPath();
          ctx.moveTo(lx - 0.8, by + 0.9);
          ctx.lineTo(lx - 0.8, by + 3.8);
          ctx.moveTo(lx + 0.8, by + 0.9);
          ctx.lineTo(lx + 0.8, by + 3.8);
          ctx.stroke();
        }
      });

      // Ornate braided crimson-and-gold chest knot (agemaki) & embossed Shogun crest medallion
      const monG = ctx.createRadialGradient(cx - 1.0, -21.2, 0.6, cx, -20.0, 4.2);
      monG.addColorStop(0, '#fef9c3');
      monG.addColorStop(0.55, goldTrim);
      monG.addColorStop(1, '#a16207');
      ctx.fillStyle = monG;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(cx, -20.0, 4.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(cx, -20.0, 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, -20.0, 0.75, 0, Math.PI * 2);
      ctx.fill();

      // Modeled 3-panel articulated kusazuri hip armor tassets with gold trim & beveled shine
      [-10.6, 0, 10.6].forEach((kx) => {
        const kg = ctx.createLinearGradient(kx - 4.5, -1.0, kx + 4.5, 7.6);
        kg.addColorStop(0, lacquerLight);
        kg.addColorStop(0.55, lacquerMid);
        kg.addColorStop(1, '#450a0a');
        ctx.fillStyle = kg;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(kx - 4.6, -1.0, 9.2, 8.2, 1.8);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = goldTrim;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(kx - 3.4, 2.4);
        ctx.lineTo(kx + 3.4, 2.4);
        ctx.moveTo(kx - 3.4, 5.2);
        ctx.lineTo(kx + 3.4, 5.2);
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'pajama') {
      // MODELED QUILTED SLEEP-SHIRT: Soft vertical pajama pinstripes, sculpted piped lapel collar & pearlescent buttons!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.3;
      for (let sx = -12; sx <= 12; sx += 5.5) {
        ctx.beginPath();
        ctx.moveTo(sx, -26.5);
        ctx.lineTo(sx, 2.2);
        ctx.stroke();
      }

      // Shaded notched sleepwear collar with white satin piping
      const colG = ctx.createLinearGradient(-10, -28, 12, -19);
      colG.addColorStop(0, '#f8fafc');
      colG.addColorStop(0.6, '#e0f2fe');
      colG.addColorStop(1, '#bae6fd');
      ctx.fillStyle = colG;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7.8, -28.2);
      ctx.lineTo(cx, -19.8);
      ctx.lineTo(-11.2, -19.6);
      ctx.quadraticCurveTo(-11.8, -24.5, -7.8, -28.2);
      ctx.closePath();
      ctx.moveTo(cx + 8.2, -28.2);
      ctx.lineTo(cx, -19.8);
      ctx.lineTo(cx + 11.0, -19.6);
      ctx.quadraticCurveTo(cx + 11.6, -24.5, cx + 8.2, -28.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Modeled center placket with soft drop shadow + 3 glossy pearlescent buttons
      ctx.fillStyle = 'rgba(12, 74, 110, 0.24)';
      ctx.fillRect(cx - 2.0, -20.0, 4.6, 22.8);
      ctx.fillStyle = '#f0f9ff';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 0.85;
      ctx.fillRect(cx - 1.6, -20.0, 3.2, 22.6);
      ctx.strokeRect(cx - 1.6, -20.0, 3.2, 22.6);
      [-15.8, -10.0, -4.2].forEach((by) => {
        const btnG = ctx.createRadialGradient(cx - 0.5, by - 0.5, 0.2, cx, by, 2.0);
        btnG.addColorStop(0, '#ffffff');
        btnG.addColorStop(0.7, '#e2e8f0');
        btnG.addColorStop(1, '#64748b');
        ctx.fillStyle = btnG;
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(cx, by, 1.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Stitched chest pocket with golden crescent moon & embroidered stars
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(cx + 3.8, -17.4, 7.2, 6.6, 1.8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      [
        [-9.2, -14.5],
        [-5.2, -6.2],
        [8.4, -5.5],
      ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
      // Mini crescent on pocket
      ctx.beginPath();
      ctx.arc(cx + 7.4, -14.0, 2.0, 0.4, Math.PI * 1.75);
      ctx.fill();
      return;
    }

    if (outfitId === 'summer') {
      // MODELED TROPICAL RESORT SHIRT: Tailored open collars over ribbed white tank + shaded hibiscus + vibrant 3D Lei!
      if (isMale) {
        const tankG = ctx.createLinearGradient(cx - 5, -27, cx + 5, 2);
        tankG.addColorStop(0, '#ffffff');
        tankG.addColorStop(0.7, '#f1f5f9');
        tankG.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = tankG;
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.roundRect(cx - 5.4, -27.4, 10.8, 30.0, 2.4);
        ctx.fill();
        ctx.stroke();

        // Tailored folded open Hawaiian shirt lapels
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.strokeStyle = '#115e59';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(cx - 5.4, -27.4);
        ctx.lineTo(cx - 9.4, -21.2);
        ctx.lineTo(cx - 5.4, -16.8);
        ctx.closePath();
        ctx.moveTo(cx + 5.4, -27.4);
        ctx.lineTo(cx + 9.4, -21.2);
        ctx.lineTo(cx + 5.4, -16.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Lush emerald palm leaf accents + dimensional tropical hibiscus blooms
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-13.5, -10.5);
      ctx.quadraticCurveTo(-9.0, -13.5, -5.8, -11.0);
      ctx.moveTo(13.0, -7.5);
      ctx.quadraticCurveTo(9.0, -9.8, 6.2, -6.2);
      ctx.stroke();

      const flowers = [
        { fx: -9.8, fy: -15.2, col: '#fef08a', core: '#f97316' },
        { fx: 9.8, fy: -11.8, col: '#fde047', core: '#ef4444' },
        { fx: -7.8, fy: -5.8, col: '#fda4af', core: '#facc15' },
      ];
      flowers.forEach((fl) => {
        ctx.fillStyle = fl.col;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fl.fx + Math.cos(a) * 2.15, fl.fy + Math.sin(a) * 2.15, 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = fl.core;
        ctx.beginPath();
        ctx.arc(fl.fx, fl.fy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      });

      // Dimensional tropical flower lei necklace with soft shadow & highlight pearls
      const leiColors = ['#fb7185', '#facc15', '#38bdf8', '#f97316', '#f472b6', '#4ade80'];
      leiColors.forEach((col, i) => {
        const t = i / (leiColors.length - 1);
        const lx = -10.8 + t * 23.6;
        const ly = -25.8 + Math.sin(t * Math.PI) * 6.0;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.beginPath();
        ctx.arc(lx, ly + 1.1, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(lx - 0.6, ly - 0.6, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    if (outfitId === 'elegant') {
      if (isMale) {
        // MODELED BESPOKE TUXEDO: Pleated dress shirt + satin-sheen peaked lapels + sculpted velvet bow tie + waistcoat!
        const shirtG = ctx.createLinearGradient(cx - 6, -28, cx + 6, -12);
        shirtG.addColorStop(0, '#ffffff');
        shirtG.addColorStop(0.75, '#f1f5f9');
        shirtG.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = shirtG;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(cx - 6.6, -28.0);
        ctx.lineTo(cx + 6.6, -28.0);
        ctx.lineTo(cx, -11.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Subtle pleated shirt lines
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(cx - 2.4, -26.5);
        ctx.lineTo(cx - 1.2, -15.5);
        ctx.moveTo(cx + 2.4, -26.5);
        ctx.lineTo(cx + 1.2, -15.5);
        ctx.stroke();

        // Glossy satin-gradient peaked tuxedo lapels
        const lapelG = ctx.createLinearGradient(cx - 11, -28, cx + 11, -12);
        lapelG.addColorStop(0, '#334155');
        lapelG.addColorStop(0.45, '#0f172a');
        lapelG.addColorStop(0.8, '#1e293b');
        lapelG.addColorStop(1, '#020617');
        ctx.fillStyle = lapelG;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx - 6.8, -28.0);
        ctx.lineTo(cx - 11.0, -21.2);
        ctx.lineTo(cx - 8.2, -19.6);
        ctx.lineTo(cx, -11.5);
        ctx.closePath();
        ctx.moveTo(cx + 6.8, -28.0);
        ctx.lineTo(cx + 11.0, -21.2);
        ctx.lineTo(cx + 8.2, -19.6);
        ctx.lineTo(cx, -11.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sculpted crimson silk bow tie with highlight sheen
        const bowG = ctx.createLinearGradient(cx - 5, -27, cx + 5, -22);
        bowG.addColorStop(0, '#fb7185');
        bowG.addColorStop(0.5, '#e11d48');
        bowG.addColorStop(1, '#881337');
        ctx.fillStyle = bowG;
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx, -24.5);
        ctx.lineTo(cx - 5.6, -27.4);
        ctx.lineTo(cx - 5.6, -21.6);
        ctx.closePath();
        ctx.moveTo(cx, -24.5);
        ctx.lineTo(cx + 5.6, -27.4);
        ctx.lineTo(cx + 5.6, -21.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(cx, -24.5, 1.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Folded gold-silk pocket square + gleaming gold tuxedo buttons
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(cx + 5.2, -16.8);
        ctx.lineTo(cx + 10.4, -16.8);
        ctx.lineTo(cx + 7.8, -20.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        [-9.2, -4.6].forEach((by) => {
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#854d0e';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(cx, by, 1.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      } else {
        // MODELED ROYAL GALA CORSET BODICE: Gold filigree sweetheart neckline + pearl-ruby jewel necklace + satin sheen!
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-7.6, -27.4);
        ctx.quadraticCurveTo(-3.2, -18.0, cx, -14.5);
        ctx.quadraticCurveTo(cx + 3.6, -18.0, cx + 7.8, -27.4);
        ctx.stroke();

        // Corset vertical boning shimmer lines
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)';
        ctx.lineWidth = 1.0;
        [-4.5, 0, 4.5].forEach((bx) => {
          ctx.beginPath();
          ctx.moveTo(cx + bx, -13.5);
          ctx.lineTo(cx + bx * 0.85, -3.5);
          ctx.stroke();
        });

        // Pearl & faceted ruby pendant necklace
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.arc(cx, -27.6, 6.4, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
        const gemG = ctx.createRadialGradient(cx - 0.8, -21.8, 0.3, cx, -21.2, 2.8);
        gemG.addColorStop(0, '#fecdd3');
        gemG.addColorStop(0.5, '#f43f5e');
        gemG.addColorStop(1, '#881337');
        ctx.fillStyle = gemG;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.arc(cx, -21.2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    if (outfitId === 'ninja') {
      // MODELED SHINOBI TACTICAL ARMOR VEST: Matte-obsidian flak panels, crimson draped scarf, crossed harnesses & gleaming shuriken!
      // Tactical flak vest chest plates
      ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-13.5, -24.5, 11.8, 12.2, 2.2);
      ctx.roundRect(1.8, -24.5, 12.2, 12.2, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-12.0, -23.0);
      ctx.lineTo(-3.2, -23.0);
      ctx.moveTo(3.4, -23.0);
      ctx.lineTo(12.2, -23.0);
      ctx.stroke();

      // Modeled crimson cross-harnesses with dark outline
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-11.8, -26.5);
      ctx.lineTo(13.5, -6.8);
      ctx.moveTo(13.0, -26.5);
      ctx.lineTo(-10.8, -6.8);
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-11.8, -26.5);
      ctx.lineTo(13.5, -6.8);
      ctx.moveTo(13.0, -26.5);
      ctx.lineTo(-10.8, -6.8);
      ctx.stroke();

      // Layered crimson shinobi collar scarf with soft folds
      const scG = ctx.createLinearGradient(-13, -29, 13, -23);
      scG.addColorStop(0, '#ef4444');
      scG.addColorStop(0.55, '#b91c1c');
      scG.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = scG;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-12.6, -29.0, 26.2, 5.6, 2.8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 202, 202, 0.35)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(-9.5, -27.2);
      ctx.quadraticCurveTo(cx, -25.8, 10.5, -27.2);
      ctx.stroke();

      // Brushed-steel 4-point shuriken emblem pinned at chest cross
      const shG = ctx.createLinearGradient(cx - 4, -21, cx + 4, -13);
      shG.addColorStop(0, '#ffffff');
      shG.addColorStop(0.5, '#cbd5e1');
      shG.addColorStop(1, '#475569');
      ctx.fillStyle = shG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 4.8 : 1.85;
        const sx = cx + Math.cos(a) * r;
        const sy = -16.8 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, -16.8, 1.15, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (outfitId === 'kimono') {
      // MODELED CEREMONIAL SILK KIMONO: Triple-layered kasane neckline, lustrous silk fold sheen, brocade Obi sash & sakura!
      // Crisp white inner juban collar + gold middle layer
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = theme.vestEdge;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-7.2, -28.0);
      ctx.lineTo(cx, -14.2);
      ctx.lineTo(cx + 7.6, -28.0);
      ctx.lineTo(cx + 4.2, -28.0);
      ctx.lineTo(cx, -19.2);
      ctx.lineTo(-3.8, -28.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sculpted overlapping gold-embroidered silk lapel trim
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-8.8, -27.5);
      ctx.lineTo(cx + 3.2, -10.5);
      ctx.moveTo(cx + 8.4, -27.5);
      ctx.lineTo(cx - 1.6, -14.8);
      ctx.stroke();

      // Diagonal silk drape shadow creases
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13.5, -20.5);
      ctx.quadraticCurveTo(-5.0, -15.5, 2.5, -10.8);
      ctx.moveTo(13.0, -21.0);
      ctx.quadraticCurveTo(8.0, -16.0, 4.5, -10.8);
      ctx.stroke();

      // Rich brocade wide Obi waist sash with embossed gold diamond pattern & sculpted obijime cord knot
      const obiG = ctx.createLinearGradient(-16.5, -10.6, 16.5, 0.6);
      obiG.addColorStop(0, theme.sash[0]);
      obiG.addColorStop(0.5, theme.sash[1]);
      obiG.addColorStop(1, theme.sash[2]);
      ctx.fillStyle = obiG;
      ctx.strokeStyle = theme.sashEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-16.4, -10.6, 32.8, 10.8, 2.8);
      ctx.fill();
      ctx.stroke();

      // Gold brocade trim borders on Obi
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-15.6, -9.0);
      ctx.lineTo(15.6, -9.0);
      ctx.moveTo(-15.6, -1.4);
      ctx.lineTo(15.6, -1.4);
      ctx.stroke();

      // Braided obijime silk cord + sculpted jewel obi-dome clasp
      ctx.strokeStyle = isMale ? '#ffffff' : '#e11d48';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-16.0, -5.2);
      ctx.lineTo(16.0, -5.2);
      ctx.stroke();
      const knotG = ctx.createLinearGradient(cx - 3.4, -7.6, cx + 3.4, -2.8);
      knotG.addColorStop(0, '#ffffff');
      knotG.addColorStop(0.55, '#fef08a');
      knotG.addColorStop(1, '#f59e0b');
      ctx.fillStyle = knotG;
      ctx.strokeStyle = theme.sashEdge;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(cx - 3.6, -7.6, 7.2, 4.8, 1.6);
      ctx.fill();
      ctx.stroke();

      // Embroidered sakura flowers on silk
      ctx.fillStyle = isMale ? 'rgba(254, 240, 138, 0.78)' : 'rgba(255, 255, 255, 0.84)';
      [
        [-9.4, -16.8],
        [10.0, -16.0],
      ].forEach(([fx, fy]) => {
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 2.0, fy + Math.sin(a) * 2.0, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(fx, fy, 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isMale ? 'rgba(254, 240, 138, 0.78)' : 'rgba(255, 255, 255, 0.84)';
      });
      return;
    }

    if (outfitId === 'cool') {
      // MODELED STREETWEAR VARSITY BOMBER JACKET: Contrast piping, crisp graphic tee, chunky Cuban chain & varsity patch!
      const teeG = ctx.createLinearGradient(cx - 6, -27, cx + 6, 0);
      teeG.addColorStop(0, '#ffffff');
      teeG.addColorStop(0.75, '#f1f5f9');
      teeG.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = teeG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cx - 6.0, -27.4, 12.0, 28.4, 2.2);
      ctx.fill();
      ctx.stroke();

      // Jacket zipper edge trims flanking inner white tee
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx - 6.6, -26.5);
      ctx.lineTo(cx - 6.6, -3.5);
      ctx.moveTo(cx + 6.6, -26.5);
      ctx.lineTo(cx + 6.6, -3.5);
      ctx.stroke();

      // Streetwear neon graphic chevron + mini embroidered varsity W patch on chest
      const accentNeon = isMale ? '#0ea5e9' : '#ec4899';
      ctx.strokeStyle = accentNeon;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 3.8, -15.2);
      ctx.lineTo(cx, -11.0);
      ctx.lineTo(cx + 3.8, -15.2);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(-13.4, -19.5, 5.8, 5.8, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 5.2px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('W', -10.5, -16.4);

      // Gleaming chunky metallic Cuban-link chain necklace + diamond-cut pendant
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(cx, -27.5, 7.0, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.arc(cx, -27.5, 7.0, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(cx, -22.5);
      ctx.lineTo(cx + 2.2, -20.2);
      ctx.lineTo(cx, -17.8);
      ctx.lineTo(cx - 2.2, -20.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Striped ribbed bomber waist cuff
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-16.0, -3.4, 32.0, 4.8, 1.8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-14.6, -1.0);
      ctx.lineTo(14.6, -1.0);
      ctx.stroke();
      return;
    }

    if (outfitId === 'reaper') {
      // MODELED SPECTRAL REAPER SHROUD: Sculpted mantle drapery, forged silver chain links, luminous rune piping & 3D skull brooch!
      // Deep vertical shroud shadow folds
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-9.5, -24.0);
      ctx.quadraticCurveTo(-11.0, -12.0, -12.5, 1.0);
      ctx.moveTo(10.0, -24.0);
      ctx.quadraticCurveTo(11.5, -12.0, 12.5, 1.0);
      ctx.stroke();

      // Twin glowing amethyst soul-rune ribbons cascading down front mantle
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.82)';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, -21.5);
      ctx.lineTo(cx - 6.5, -1.0);
      ctx.moveTo(cx + 4.5, -21.5);
      ctx.lineTo(cx + 6.5, -1.0);
      ctx.stroke();

      // Modeled draped silver chain links across collar
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const chx = -11.5 + t * 23.5;
        const chy = -24.8 + Math.sin(t * Math.PI) * 5.8;
        ctx.strokeStyle = i % 2 === 0 ? '#f8fafc' : '#94a3b8';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(chx, chy, 2.2, 1.4, (t - 0.5) * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sculpted silver skull cloak clasp with glowing violet eyes
      const skG = ctx.createRadialGradient(cx - 1.2, -22.2, 0.6, cx, -20.8, 4.8);
      skG.addColorStop(0, '#ffffff');
      skG.addColorStop(0.6, '#cbd5e1');
      skG.addColorStop(1, '#475569');
      ctx.fillStyle = skG;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(cx, -21.0, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(cx - 1.5, -21.2, 1.05, 0, Math.PI * 2);
      ctx.arc(cx + 1.5, -21.2, 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5d0fe';
      ctx.beginPath();
      ctx.arc(cx - 1.5, -21.2, 0.45, 0, Math.PI * 2);
      ctx.arc(cx + 1.5, -21.2, 0.45, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (outfitId === 'witch') {
      // MODELED VELVET ARCANE ROBE: Double-trimmed gold V-lapels, embroidered 4-point constellations & twin corked alchemy potions!
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-8.2, -27.8);
      ctx.lineTo(cx, -11.5);
      ctx.lineTo(cx + 8.6, -27.8);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-8.2, -27.8);
      ctx.lineTo(cx, -11.5);
      ctx.lineTo(cx + 8.6, -27.8);
      ctx.stroke();

      // Embroidered shimmering golden 4-point stars
      ctx.fillStyle = '#fef08a';
      [
        [-9.2, -16.5, 2.2],
        [9.8, -14.2, 2.0],
        [cx, -19.0, 2.5],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx + sr * 0.38, sy - sr * 0.38);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.38, sy + sr * 0.38);
        ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.38, sy + sr * 0.38);
        ctx.lineTo(sx - sr, sy);
        ctx.lineTo(sx - sr * 0.38, sy - sr * 0.38);
        ctx.closePath();
        ctx.fill();
      });

      // Modeled corked emerald & violet potion flasks clipped on belt
      const drawPotion = (px: number, py: number, bodyCol: string, hiCol: string) => {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px - 1.1, py - 5.2, 2.2, 2.0);
        const potG = ctx.createRadialGradient(px - 1.0, py - 1.0, 0.4, px, py, 3.4);
        potG.addColorStop(0, hiCol);
        potG.addColorStop(0.6, bodyCol);
        potG.addColorStop(1, '#064e3b');
        ctx.fillStyle = potG;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(px - 1.0, py - 1.0, 0.9, 0, Math.PI * 2);
        ctx.fill();
      };
      drawPotion(-9.6, -3.5, '#10b981', '#a7f3d0');
      drawPotion(10.8, -3.5, '#a855f7', '#f5d0fe');
      return;
    }

    if (outfitId === 'paladin') {
      // RADIANT SOLAR PALADIN BREASTPLATE: Sculpted white-steel plates, golden solar cross relief, glowing sun core & gilded tassets!
      const gold = activePaint ? activePaint.trim : '#facc15';
      const steelHi = activePaint ? activePaint.light : '#ffffff';
      const steelMid = activePaint ? activePaint.mid : '#e2e8f0';
      const steelDark = activePaint ? activePaint.dark : '#64748b';
      const pulse = 0.72 + Math.sin(options.time * 4.2) * 0.28;

      // Sculpted armored gorget collar
      ctx.fillStyle = gold;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11.8, -27.8);
      ctx.quadraticCurveTo(cx, -21.8, 12.6, -27.8);
      ctx.lineTo(10.8, -24.2);
      ctx.quadraticCurveTo(cx, -18.8, -9.8, -24.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Layered cel-shaded chest cuirass bevel plates
      const plateG = ctx.createLinearGradient(-hw, -25, hw, -4);
      plateG.addColorStop(0, steelMid);
      plateG.addColorStop(0.35, steelHi);
      plateG.addColorStop(0.75, steelMid);
      plateG.addColorStop(1, steelDark);
      ctx.fillStyle = plateG;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-hw + 1.5, -24.2);
      ctx.lineTo(hw - 1.5, -24.2);
      ctx.lineTo(hw - 3.0, -9.0);
      ctx.lineTo(cx, -3.5);
      ctx.lineTo(-hw + 3.0, -9.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Embossed Golden Solar Cross across chest
      ctx.fillStyle = gold;
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(cx - 2.2, -23.4, 4.4, 17.8, 1.2);
      ctx.roundRect(cx - 8.8, -18.2, 17.6, 4.0, 1.2);
      ctx.fill();
      ctx.stroke();

      // Pulsing radiant sunstone jewel at cross intersection
      const gemG = ctx.createRadialGradient(cx, -16.2, 0.4, cx, -16.2, 4.2);
      gemG.addColorStop(0, '#ffffff');
      gemG.addColorStop(0.45, '#38bdf8');
      gemG.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = gemG;
      ctx.globalAlpha *= pulse;
      ctx.beginPath();
      ctx.arc(cx, -16.2, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(cx, -16.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gold-rimmed celestial royal hip tassets
      [-10.2, 0, 10.2].forEach((tx, idx) => {
        ctx.fillStyle = idx === 1 ? '#0284c7' : steelMid;
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(tx - 4.4, -0.8, 8.8, idx === 1 ? 9.8 : 7.8, 1.8);
        ctx.fill();
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'dark_knight') {
      // MYTHIC ABYSSAL DARK KNIGHT PLATE: Forged jagged obsidian armor plates with glowing violet energy fissures & spiked tassets!
      const glowCol = activePaint ? activePaint.trim : '#c084fc';
      const pulse = 0.65 + Math.sin(options.time * 5.0) * 0.35;

      // Angular overlapping obsidian rib plates
      const dkPlateG = ctx.createLinearGradient(-hw, -26, hw, -4);
      dkPlateG.addColorStop(0, '#334155');
      dkPlateG.addColorStop(0.45, '#1e293b');
      dkPlateG.addColorStop(1, '#020617');
      ctx.fillStyle = dkPlateG;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-hw + 0.8, -26.4);
      ctx.lineTo(cx, -21.2);
      ctx.lineTo(hw - 0.8, -26.4);
      ctx.lineTo(hw - 1.8, -8.5);
      ctx.lineTo(cx, -2.6);
      ctx.lineTo(-hw + 1.8, -8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Incandescent violet abyssal energy cracks radiating from sternum core!
      ctx.save();
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.85;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.moveTo(cx, -16.5);
      ctx.lineTo(cx - 10.5, -22.5);
      ctx.moveTo(cx, -16.5);
      ctx.lineTo(cx + 10.5, -22.5);
      ctx.moveTo(cx, -16.5);
      ctx.lineTo(cx - 8.6, -10.8);
      ctx.moveTo(cx, -16.5);
      ctx.lineTo(cx + 8.6, -10.8);
      ctx.moveTo(cx, -16.5);
      ctx.lineTo(cx, -5.2);
      ctx.stroke();
      ctx.restore();

      // Glowing abyssal diamond core jewel
      const coreG = ctx.createRadialGradient(cx, -16.5, 0.4, cx, -16.5, 5.2);
      coreG.addColorStop(0, '#f5d0fe');
      coreG.addColorStop(0.5, '#a855f7');
      coreG.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(cx, -16.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5d0fe';
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(cx, -20.4);
      ctx.lineTo(cx + 3.4, -16.5);
      ctx.lineTo(cx, -12.6);
      ctx.lineTo(cx - 3.4, -16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jagged spiked obsidian hip tassets with violet rune edge
      [-10.4, 0, 10.4].forEach((tx, idx) => {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = glowCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tx - 4.4, -1.2);
        ctx.lineTo(tx + 4.4, -1.2);
        ctx.lineTo(tx + 3.6, idx === 1 ? 6.5 : 5.2);
        ctx.lineTo(tx, idx === 1 ? 10.6 : 8.8);
        ctx.lineTo(tx - 3.6, idx === 1 ? 6.5 : 5.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'frost_titan') {
      // GLACIAL FROST TITAN CUIRASS: Faceted sapphire-ice armor shards, glowing frost-heart crystal & icicle trim!
      const iceLight = activePaint ? activePaint.light : '#e0f2fe';
      const iceMid = activePaint ? activePaint.mid : '#38bdf8';
      const iceDark = activePaint ? activePaint.dark : '#0369a1';
      const shimmer = 0.72 + Math.sin(options.time * 4.5) * 0.28;

      // Angular faceted crystal breastplate planes
      const frG = ctx.createLinearGradient(-hw, -27, hw, -2);
      frG.addColorStop(0, '#ffffff');
      frG.addColorStop(0.32, iceLight);
      frG.addColorStop(0.7, iceMid);
      frG.addColorStop(1, iceDark);
      ctx.fillStyle = frG;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-hw + 1.0, -25.2);
      ctx.lineTo(cx, -27.2);
      ctx.lineTo(hw - 1.0, -25.2);
      ctx.lineTo(hw - 2.6, -9.2);
      ctx.lineTo(cx, -3.0);
      ctx.lineTo(-hw + 2.6, -9.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crystalline geometric facet lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-hw + 2.5, -24.0);
      ctx.lineTo(cx, -15.5);
      ctx.lineTo(hw - 2.5, -24.0);
      ctx.moveTo(cx, -26.6);
      ctx.lineTo(cx, -4.0);
      ctx.stroke();

      // Glowing hexagonal glacial heart crystal
      const heartG = ctx.createRadialGradient(cx, -16.0, 0.5, cx, -16.0, 5.4);
      heartG.addColorStop(0, '#ffffff');
      heartG.addColorStop(0.5, `rgba(125, 211, 252, ${shimmer.toFixed(2)})`);
      heartG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = heartG;
      ctx.beginPath();
      ctx.arc(cx, -16.0, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0f9ff';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, -20.5);
      ctx.lineTo(cx + 3.4, -18.0);
      ctx.lineTo(cx + 3.4, -14.0);
      ctx.lineTo(cx, -11.5);
      ctx.lineTo(cx - 3.4, -14.0);
      ctx.lineTo(cx - 3.4, -18.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hanging crystal icicle waist spikes
      for (let ix = -11; ix <= 11; ix += 5.5) {
        const len = ix === 0 ? 10.2 : 7.6;
        ctx.fillStyle = ix % 2 === 0 ? '#e0f2fe' : '#7dd3fc';
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(ix - 2.6, -1.0);
        ctx.lineTo(ix + 2.6, -1.0);
        ctx.lineTo(ix, len);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    if (outfitId === 'dragon_plate') {
      // MYTHIC DRAGON SCALE ARMOR: Overlapping crimson-and-gold dragon scales, molten magma core & draconic flame collar!
      const scaleLight = activePaint ? activePaint.light : '#f87171';
      const scaleMid = activePaint ? activePaint.mid : '#dc2626';
      const scaleDark = activePaint ? activePaint.dark : '#7f1d1d';
      const goldTrim = activePaint ? activePaint.trim : '#facc15';
      const pulse = 0.72 + Math.sin(options.time * 5.6) * 0.28;

      // Sculpted layered dragon scale arcs across chest
      for (let row = 0; row < 3; row++) {
        const sy = -22.8 + row * 6.0;
        const count = row === 2 ? 3 : 4;
        const span = row === 2 ? 17.5 : 22.0;
        for (let i = 0; i < count; i++) {
          const sx = cx - span * 0.5 + (i / (count - 1)) * span;
          const sg = ctx.createLinearGradient(sx, sy - 3, sx, sy + 4.5);
          sg.addColorStop(0, scaleLight);
          sg.addColorStop(0.55, scaleMid);
          sg.addColorStop(1, scaleDark);
          ctx.fillStyle = sg;
          ctx.strokeStyle = goldTrim;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(sx - 4.2, sy - 2.4);
          ctx.lineTo(sx + 4.2, sy - 2.4);
          ctx.quadraticCurveTo(sx + 3.8, sy + 2.6, sx, sy + 4.4);
          ctx.quadraticCurveTo(sx - 3.8, sy + 2.6, sx - 4.2, sy - 2.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // Golden spiked draconic collar gorget
      ctx.fillStyle = goldTrim;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12.5, -28.0);
      ctx.lineTo(-5.5, -24.5);
      ctx.lineTo(cx, -21.0);
      ctx.lineTo(cx + 6.5, -24.5);
      ctx.lineTo(13.2, -28.0);
      ctx.lineTo(11.0, -23.0);
      ctx.lineTo(cx, -18.5);
      ctx.lineTo(-10.0, -23.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blazing molten magma dragon-heart crystal at sternum
      const magG = ctx.createRadialGradient(cx, -15.5, 0.5, cx, -15.5, 5.8);
      magG.addColorStop(0, '#fef9c3');
      magG.addColorStop(0.45, `rgba(249, 115, 22, ${pulse.toFixed(2)})`);
      magG.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = magG;
      ctx.beginPath();
      ctx.arc(cx, -15.5, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, -19.5);
      ctx.lineTo(cx + 3.5, -15.5);
      ctx.lineTo(cx, -11.5);
      ctx.lineTo(cx - 3.5, -15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Layered gilded crimson dragon-scale hip tassets
      [-10.0, 0, 10.0].forEach((tx, idx) => {
        ctx.fillStyle = scaleMid;
        ctx.strokeStyle = goldTrim;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(tx - 4.5, -1.0);
        ctx.lineTo(tx + 4.5, -1.0);
        ctx.quadraticCurveTo(tx + 4.2, idx === 1 ? 8.2 : 6.4, tx, idx === 1 ? 10.8 : 8.6);
        ctx.quadraticCurveTo(tx - 4.2, idx === 1 ? 8.2 : 6.4, tx - 4.5, -1.0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'mecha_exo') {
      // MYTHIC EXO-MECHA TITANIUM CHASSIS: Segmented sci-fi armor plating, glowing cyan arc-reactor core & tactical LED strips!
      const neon = activePaint ? activePaint.trim : '#22d3ee';
      const pulse = 0.72 + Math.sin(options.time * 6.0) * 0.28;

      // Upper beveled titanium chest armor wings
      const tiG = ctx.createLinearGradient(-hw, -27, hw, -10);
      tiG.addColorStop(0, '#f8fafc');
      tiG.addColorStop(0.45, '#cbd5e1');
      tiG.addColorStop(1, '#475569');
      ctx.fillStyle = tiG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-hw + 0.5, -26.5);
      ctx.lineTo(-4.0, -25.2);
      ctx.lineTo(-2.5, -12.5);
      ctx.lineTo(-hw + 2.8, -14.5);
      ctx.closePath();
      ctx.moveTo(hw - 0.5, -26.5);
      ctx.lineTo(4.0 + cx * 0.4, -25.2);
      ctx.lineTo(2.5 + cx * 0.4, -12.5);
      ctx.lineTo(hw - 2.8, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark carbon-fiber armored ab pistons
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(cx - 7.4, -12.0, 14.8, 8.6, 2.0);
      ctx.fill();
      ctx.stroke();

      // Glowing Cyan Plasma Arc-Reactor Core in center chest!
      const arcG = ctx.createRadialGradient(cx, -18.2, 0.8, cx, -18.2, 6.8);
      arcG.addColorStop(0, '#ffffff');
      arcG.addColorStop(0.45, `rgba(34, 211, 238, ${pulse.toFixed(2)})`);
      arcG.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = arcG;
      ctx.beginPath();
      ctx.arc(cx, -18.2, 6.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#083344';
      ctx.strokeStyle = neon;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, -18.2, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ecfeff';
      ctx.beginPath();
      ctx.arc(cx, -18.2, 2.0, 0, Math.PI * 2);
      ctx.fill();

      // Tactical LED neon chest vent bars
      ctx.strokeStyle = neon;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-hw + 3.2, -21.2);
      ctx.lineTo(-6.2, -20.2);
      ctx.moveTo(hw - 3.2, -21.2);
      ctx.lineTo(cx + 6.4, -20.2);
      ctx.moveTo(cx - 5.2, -8.5);
      ctx.lineTo(cx + 5.2, -8.5);
      ctx.stroke();

      // Segmented mecha waist armor skirts
      [-10.2, 0, 10.2].forEach((tx, idx) => {
        ctx.fillStyle = idx === 1 ? '#1e293b' : '#cbd5e1';
        ctx.strokeStyle = idx === 1 ? neon : '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tx - 4.4, -1.0, 8.8, idx === 1 ? 8.8 : 7.2, 1.5);
        ctx.fill();
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'pirate') {
      // CAPTAIN CORSAIR LONGCOAT: Cream ruffled pirate shirt, bold gold-braided crimson lapels, diagonal leather baldric & gold buttons!
      // Cream ruffled under-shirt V opening
      const shirtG = ctx.createLinearGradient(cx - 6, -28, cx + 6, -5);
      shirtG.addColorStop(0, '#fffbeb');
      shirtG.addColorStop(0.7, '#fef3c7');
      shirtG.addColorStop(1, '#fde68a');
      ctx.fillStyle = shirtG;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx - 6.6, -28.0);
      ctx.lineTo(cx + 6.6, -28.0);
      ctx.lineTo(cx + 3.4, -4.5);
      ctx.lineTo(cx - 3.4, -4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ruffled cravat jabot folds
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
      ctx.lineWidth = 1.0;
      [-23.5, -19.8, -16.2].forEach((ry) => {
        ctx.beginPath();
        ctx.moveTo(cx - 3.6, ry);
        ctx.quadraticCurveTo(cx, ry + 1.8, cx + 3.6, ry);
        ctx.stroke();
      });

      // Bold wide gold-trimmed Corsair coat lapels
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(cx - 6.6, -28.0);
      ctx.lineTo(cx - 12.6, -21.2);
      ctx.lineTo(cx - 9.4, -10.5);
      ctx.lineTo(cx - 3.6, -6.5);
      ctx.closePath();
      ctx.moveTo(cx + 6.6, -28.0);
      ctx.lineTo(cx + 12.6, -21.2);
      ctx.lineTo(cx + 9.4, -10.5);
      ctx.lineTo(cx + 3.6, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Diagonal weathered leather pirate baldric strap + brass buckle
      ctx.strokeStyle = '#270f02';
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(-12.2, -26.8);
      ctx.lineTo(13.0, -6.4);
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-12.2, -26.8);
      ctx.lineTo(13.0, -6.4);
      ctx.stroke();

      // Brass baldric buckle & gleaming gold coat buttons
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(cx - 2.4, -18.2, 4.8, 3.8, 0.9);
      ctx.fill();
      ctx.stroke();
      [
        [cx - 8.2, -16.8],
        [cx + 8.4, -16.8],
        [cx - 7.0, -11.4],
        [cx + 7.2, -11.4],
      ].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      return;
    }

    if (outfitId === 'astronaut') {
      // PRESSURIZED SPACE SUIT: Metallic neck ring, glowing LED chest life-support module, orange flight harness & mission patch!
      const blink = Math.sin(options.time * 5.0) > 0;
      // Metallic silver-cyan neck collar ring
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-12.2, -29.2, 25.4, 4.4, 2.2);
      ctx.fill();
      ctx.stroke();

      // Vibrant orange EVA safety shoulder harness straps
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect(-12.2, -25.4, 3.8, 22.8, 1.4);
      ctx.roundRect(9.2, -25.4, 3.8, 22.8, 1.4);
      ctx.fill();
      ctx.stroke();

      // Central chest Life-Support Control Module (DCM)
      const dcmG = ctx.createLinearGradient(cx - 6.8, -22.5, cx + 6.8, -8.5);
      dcmG.addColorStop(0, '#f1f5f9');
      dcmG.addColorStop(0.55, '#cbd5e1');
      dcmG.addColorStop(1, '#64748b');
      ctx.fillStyle = dcmG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(cx - 7.2, -22.4, 14.4, 13.6, 2.4);
      ctx.fill();
      ctx.stroke();

      // Telemetry screen + glowing status LEDs
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 5.4, -20.6, 10.8, 5.2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 4.4, -19.2, 6.2, 2.2);
      ctx.fillStyle = blink ? '#22c55e' : '#16a34a';
      ctx.beginPath();
      ctx.arc(cx - 3.6, -11.8, 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx, -11.8, 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(cx + 3.6, -11.8, 1.45, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (outfitId === 'cyberpunk') {
      // CYBERPUNK NEON TECHWEAR JACKET: Sculpted glowing high collar, electric cyan/magenta piping, holo chest bars & cyber strap!
      const glowPulse = 0.72 + Math.sin(options.time * 5.8) * 0.28;
      // High flared techwear collar illuminated from inside with neon cyan!
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-13.8, -28.8);
      ctx.lineTo(-9.5, -21.8);
      ctx.lineTo(cx, -16.5);
      ctx.lineTo(cx + 10.0, -21.8);
      ctx.lineTo(14.4, -28.8);
      ctx.lineTo(11.6, -24.5);
      ctx.lineTo(cx, -20.4);
      ctx.lineTo(-10.8, -24.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vibrant magenta graphic cyber-shirt inside open jacket
      const innerG = ctx.createLinearGradient(cx - 5, -23, cx + 5, -4);
      innerG.addColorStop(0, '#f472b6');
      innerG.addColorStop(0.55, '#db2777');
      innerG.addColorStop(1, '#831843');
      ctx.fillStyle = innerG;
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(cx - 5.2, -21.2, 10.4, 18.8, 1.8);
      ctx.fill();
      ctx.stroke();

      // Glowing neon cyan zipper piping & chest circuit stripes
      ctx.save();
      ctx.globalAlpha = glowPulse;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(cx - 5.6, -21.0);
      ctx.lineTo(cx - 5.6, -3.5);
      ctx.moveTo(cx + 5.6, -21.0);
      ctx.lineTo(cx + 5.6, -3.5);
      ctx.stroke();
      // Holographic equalizer bars on tee
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(cx - 3.4, -16.4, 6.8, 1.7);
      ctx.fillRect(cx - 2.4, -13.4, 4.8, 1.7);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 3.2, -10.4, 6.4, 1.5);
      ctx.restore();

      // Matte black tactical utility buckle strap across waist
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-hw + 1.5, -7.2, hw * 2 - 3.0, 4.2, 1.4);
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (outfitId === 'royal_noble') {
      // IMPERIAL ROYAL VELVET TUNIC: Plush white-ermine collar, gold aiguillette braid, double-breasted gold buttons & royal medallion!
      // White spotted ermine fur shoulder capelet collar
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-14.6, -27.8);
      ctx.quadraticCurveTo(cx, -20.2, 15.0, -27.8);
      ctx.lineTo(13.8, -22.2);
      ctx.quadraticCurveTo(cx, -15.8, -13.6, -22.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Classic royal black ermine spots
      ctx.fillStyle = '#0f172a';
      [-9.5, -4.2, cx + 1.0, 6.4, 10.6].forEach((ex, i) => {
        ctx.beginPath();
        ctx.ellipse(ex, -23.4 + (i % 2) * 1.4, 0.9, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Crimson diagonal royal order sash across chest
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-11.4, -22.5);
      ctx.lineTo(11.8, -6.2);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-11.4, -24.0);
      ctx.lineTo(11.8, -7.7);
      ctx.stroke();

      // Double-breasted gleaming gold royal buttons & gold braid cords
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 0.85;
      [-15.2, -10.4, -5.8].forEach((by) => {
        ctx.beginPath();
        ctx.arc(cx - 4.4, by, 1.5, 0, Math.PI * 2);
        ctx.arc(cx + 4.4, by, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Ruby & gold Imperial Crown clasp brooch at throat
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, -20.2, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (outfitId === 'pharaoh') {
      // ROYAL PHARAOH EGYPTIAN USEKH COLLAR: Concentric hammered gold, turquoise & lapis lazuli broad collar + winged scarab pectoral!
      // Wide scalloped golden Usekh necklace draped across shoulders & upper chest
      const usekhG = ctx.createRadialGradient(cx, -27.5, 3, cx, -24.0, 18);
      usekhG.addColorStop(0, '#fef9c3');
      usekhG.addColorStop(0.55, '#facc15');
      usekhG.addColorStop(1, '#b45309');
      ctx.fillStyle = usekhG;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, -28.0, 15.2, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Concentric inlaid Lapis Lazuli, Turquoise & Carnelian semi-circular bands
      const bands: Array<[number, string, number]> = [
        [13.4, '#0284c7', 2.2],
        [10.2, '#06b6d4', 2.0],
        [7.2, '#dc2626', 1.6],
      ];
      bands.forEach(([rad, col, lw]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(cx, -28.0, rad, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.stroke();
      });

      // Winged Golden Scarab Pectoral emblem centered below collar
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(cx, -10.8);
      ctx.lineTo(cx - 10.5, -13.2);
      ctx.lineTo(cx - 8.2, -9.2);
      ctx.lineTo(cx, -8.2);
      ctx.lineTo(cx + 8.2, -9.2);
      ctx.lineTo(cx + 10.5, -13.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Turquoise scarab jewel core
      ctx.fillStyle = '#06b6d4';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(cx, -10.6, 2.4, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }
  };

  // --- 5 GRAND TWIN-WING ANIMATED RENDERER (SYMMETRICAL LEFT + RIGHT WINGS & ULTRA-FLUID MOTION) ---
  const drawAnimatedWings = () => {
    if (wingsId === 'none' || options.isDead) return;

    const wt = options.time;
    // Silky dual-harmonic biomechanical figure-8 wingbeat: smooth lift, graceful crest, powerful downstroke
    const wingBeat = (phase: number) =>
      Math.sin(phase) + 0.18 * Math.sin(2 * phase - 0.55);

    // Draws a true matched PAIR of two majestic full-span wings fanning symmetrically left AND right behind the back!
    const drawWingPair = (drawSide: (isFar: boolean) => void) => {
      // Right-hand (far) wing fanning prominently to the right so BOTH wings read unmistakably as a grand twin pair!
      ctx.save();
      ctx.translate(10.2, -24.2);
      ctx.scale(-0.94, 0.96);
      drawSide(true);
      ctx.restore();

      // Left-hand (near) wing fanning prominently to the left
      ctx.save();
      ctx.translate(-9.8, -23.6);
      ctx.scale(1.02, 1.02);
      drawSide(false);
      ctx.restore();
    };

    if (wingsId === 'shadow_raven') {
      // MYTHIC SHADOW RAVEN ("Pássaro Sombrio" — Mítica):
      // 100% FEATHERED TWIN CROW WINGS (3 overlapping shingled rows of sculpted raven feathers — zero solid dark blob!),
      // silky fluid wave-beat from shoulder -> mid -> primary tips, dissolving smoothly into swirling black-violet mist
      // & detached spinning feathers, then reforming gracefully back into solid feathered wings!
      const cycleLen = 4.6;
      const dissolveCycle = ((wt + phaseOffset * 0.4) % cycleLen) / cycleLen;
      let dissolveAmt = 0;
      let reformDir = 1;
      if (dissolveCycle >= 0.55 && dissolveCycle < 0.72) {
        const p = (dissolveCycle - 0.55) / 0.17;
        dissolveAmt = p * p * (3 - 2 * p);
        reformDir = 1;
      } else if (dissolveCycle >= 0.72 && dissolveCycle < 0.81) {
        dissolveAmt = 1;
        reformDir = 1;
      } else if (dissolveCycle >= 0.81 && dissolveCycle < 0.97) {
        const p = (dissolveCycle - 0.81) / 0.16;
        const ease = p * p * (3 - 2 * p);
        dissolveAmt = 1 - ease;
        reformDir = -1;
      }

      const flapPhase = wt * 5.0 + phaseOffset;

      // Helper to render one sculpted notched crow feather with glowing violet quill
      const drawRavenFeather = (
        ox: number,
        oy: number,
        ang: number,
        len: number,
        w: number,
        isFar: boolean,
        brightTip: boolean,
        localDis: number
      ) => {
        const alpha = 1 - localDis * 0.96;
        if (alpha <= 0.03) return;
        const stretch = 1 - localDis * 0.12;
        const fLen = len * stretch;
        const driftX = -localDis * 8.5;
        const driftY = -localDis * 4.5 * reformDir;

        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(ox + driftX, oy + driftY);
        ctx.rotate(ang - localDis * 0.2 * reformDir);

        const fg = ctx.createLinearGradient(0, 0, -fLen, 0);
        if (isFar) {
          fg.addColorStop(0, '#070212');
          fg.addColorStop(0.48, '#1b0638');
          fg.addColorStop(0.84, '#581c87');
          fg.addColorStop(1, brightTip ? '#a855f7' : '#7e22ce');
        } else {
          fg.addColorStop(0, '#070212');
          fg.addColorStop(0.36, '#1a0636');
          fg.addColorStop(0.7, '#581c87');
          fg.addColorStop(0.9, '#9333ea');
          fg.addColorStop(1, brightTip ? '#e9d5ff' : '#c084fc');
        }

        ctx.fillStyle = fg;
        ctx.strokeStyle = isFar ? '#1a0533' : '#05010c';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(2, -w * 0.38);
        ctx.bezierCurveTo(-fLen * 0.32, -w * 0.76, -fLen * 0.74, -w * 0.56, -fLen, -w * 0.12);
        ctx.quadraticCurveTo(-fLen * 0.86, w * 0.26, -fLen * 0.68, w * 0.14);
        ctx.quadraticCurveTo(-fLen * 0.52, w * 0.54, -fLen * 0.34, w * 0.44);
        ctx.quadraticCurveTo(-fLen * 0.16, w * 0.52, 2, w * 0.38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Luminous violet feather rachis (central quill shaft)
        ctx.strokeStyle = isFar ? 'rgba(192, 132, 252, 0.38)' : 'rgba(233, 213, 255, 0.62)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-1.5, 0);
        ctx.quadraticCurveTo(-fLen * 0.5, -w * 0.12, -fLen * 0.9, -w * 0.08);
        ctx.stroke();

        ctx.restore();
      };

      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const shoulderFlap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.46);
        const tipLag = wingBeat(flapPhase + lagOffset - 0.88);

        ctx.save();
        ctx.translate(0, -shoulderFlap * 2.2);
        ctx.rotate(-0.16 + shoulderFlap * 0.34);

        const wristX = -25.0;
        const wristY = -20.0 - midLag * 4.5;

        // ROW 1: 8 Full, Broad Primary Raven Flight Feathers matching Asa do Dragão's exact ~62px heroic span & arch!
        const primaries = [
          { len: 39, ang: 0.26, w: 12.6, ox: wristX + 1.0, oy: wristY + 0.8 },
          { len: 37, ang: 0.08, w: 12.4, ox: wristX + 1.5, oy: wristY + 4.0 },
          { len: 34, ang: -0.1, w: 12.0, ox: wristX + 3.0, oy: wristY + 7.2 },
          { len: 30.5, ang: -0.28, w: 11.6, ox: wristX + 5.2, oy: wristY + 10.2 },
          { len: 27, ang: -0.46, w: 11.2, ox: wristX + 8.0, oy: wristY + 13.0 },
          { len: 23.5, ang: -0.64, w: 10.6, ox: wristX + 11.2, oy: wristY + 15.2 },
          { len: 20, ang: -0.84, w: 10.0, ox: wristX + 14.6, oy: wristY + 16.8 },
          { len: 16.5, ang: -1.04, w: 9.2, ox: wristX + 18.0, oy: wristY + 17.8 },
        ];
        primaries.forEach((f, idx) => {
          const delay = (1 - idx / primaries.length) * 0.26;
          const localDis = Math.max(0, Math.min(1, (dissolveAmt - delay * 0.42) / (1 - delay * 0.42)));
          const flex = f.ang - tipLag * (0.16 - idx * 0.013);
          drawRavenFeather(f.ox, f.oy, flex, f.len, f.w, isFar, idx % 2 === 0, localDis);
        });

        // ROW 2: 6 Plush Shingled Secondary Mid-Wing Feathers overlapping the quill bases seamlessly!
        const secondaries = [
          { len: 25.5, ang: 0.28, w: 11.4, ox: wristX + 7.5, oy: wristY + 2.8 },
          { len: 24.5, ang: 0.06, w: 11.2, ox: wristX + 9.2, oy: wristY + 5.8 },
          { len: 22.5, ang: -0.16, w: 10.8, ox: wristX + 11.4, oy: wristY + 8.8 },
          { len: 20.5, ang: -0.38, w: 10.4, ox: wristX + 14.0, oy: wristY + 11.6 },
          { len: 18.0, ang: -0.6, w: 9.8, ox: wristX + 16.8, oy: wristY + 14.0 },
          { len: 15.5, ang: -0.82, w: 9.2, ox: wristX + 19.6, oy: wristY + 16.0 },
        ];
        secondaries.forEach((f, idx) => {
          const delay = 0.14 + (1 - idx / secondaries.length) * 0.2;
          const localDis = Math.max(0, Math.min(1, (dissolveAmt - delay * 0.45) / (1 - delay * 0.45)));
          const flex = f.ang - midLag * (0.11 - idx * 0.01);
          drawRavenFeather(f.ox, f.oy, flex, f.len, f.w, isFar, idx % 2 === 1, localDis);
        });

        // ROW 3: 5 Broad Upper Covert Shoulder Feathers forming a plush 100%-feathered leading ridge!
        for (let ci = 0; ci < 5; ci++) {
          const t = ci / 4;
          const cox = -1.0 + t * (wristX + 3.5);
          const coy = -2.5 + t * (wristY + 1.5) - Math.sin(t * Math.PI) * 3.8;
          const cLen = 15.5 + t * 7.5;
          const cAng = 0.56 - t * 0.28 - midLag * 0.07;
          const delay = 0.22 + t * 0.15;
          const localDis = Math.max(0, Math.min(1, (dissolveAmt - delay * 0.45) / (1 - delay * 0.45)));
          drawRavenFeather(cox, coy, cAng, cLen, 9.4 + t * 1.2, isFar, ci % 2 === 0, localDis);
        }

        // Swirling abyssal black-violet mist wisps & drifting detached crow feathers during dissolve/reform
        const wispCount = isFar ? 7 : 12;
        for (let i = 0; i < wispCount; i++) {
          const seed = i * 1.43 + (isFar ? 2.1 : 0);
          const frac = i / wispCount;
          const anchorX = -10 - frac * 48;
          const anchorY = -18 + Math.sin(seed * 2.1) * 14 - midLag * 4.0;
          const swirlAngle = wt * (2.5 + (i % 3) * 0.65) + seed;
          const spread = dissolveAmt * (10 + (i % 4) * 6.8);
          const driftX = anchorX - spread * 0.85 + Math.cos(swirlAngle) * (2.0 + dissolveAmt * 5.8);
          const driftY = anchorY - spread * 0.42 * reformDir + Math.sin(swirlAngle) * (2.2 + dissolveAmt * 4.0);

          const smokeAlpha = (0.1 + dissolveAmt * 0.66) * (isFar ? 0.72 : 1);
          const smokeR = (3.6 + (i % 3) * 2.4) * (0.65 + dissolveAmt * 0.85);
          const smG = ctx.createRadialGradient(driftX, driftY, 0.4, driftX, driftY, smokeR);
          smG.addColorStop(0, `rgba(216, 180, 254, ${(smokeAlpha * 0.92).toFixed(3)})`);
          smG.addColorStop(0.42, `rgba(126, 34, 206, ${(smokeAlpha * 0.88).toFixed(3)})`);
          smG.addColorStop(0.78, `rgba(24, 6, 48, ${(smokeAlpha * 0.65).toFixed(3)})`);
          smG.addColorStop(1, 'rgba(6, 2, 14, 0)');
          ctx.fillStyle = smG;
          ctx.beginPath();
          ctx.arc(driftX, driftY, smokeR, 0, Math.PI * 2);
          ctx.fill();

          if (dissolveAmt > 0.05 || i % 4 === 0) {
            const fAlpha = dissolveAmt > 0.05 ? Math.min(0.96, dissolveAmt * 1.25) : 0.44;
            ctx.save();
            ctx.globalAlpha *= fAlpha * (isFar ? 0.72 : 1);
            ctx.translate(driftX - 2, driftY + 1);
            ctx.rotate(wt * (i % 2 === 0 ? 1.8 : -1.5) + seed);
            const sfG = ctx.createLinearGradient(6, 0, -7, 0);
            sfG.addColorStop(0, '#0a0318');
            sfG.addColorStop(0.6, '#6b21a8');
            sfG.addColorStop(1, '#e9d5ff');
            ctx.fillStyle = sfG;
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(6.4, 0);
            ctx.quadraticCurveTo(0.5, -3.4, -7.4, -0.4);
            ctx.quadraticCurveTo(-1.0, 3.0, 6.4, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.restore();
      });
      return;
    }

    if (wingsId === 'angry_dragon') {
      // MYTHIC "VÔO DO DRAGÃO RAIVOSO" (DDTANK ANGRY DRAGON FLIGHT TWIN WINGS):
      // Twin colossal articulated obsidian-and-gold dragon wings with ivory battle talons,
      // deeply scalloped molten crimson-to-gold veined membranes & living flame plumes on BOTH wings!
      const flapPhase = wt * 4.5 + phaseOffset;

      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.44);
        const tipLag = wingBeat(flapPhase + lagOffset - 0.86);

        ctx.save();
        ctx.translate(0, -flap * 2.2);
        ctx.rotate(-0.18 + flap * 0.35);

        const elbowX = -16.0;
        const elbowY = -15.0 - midLag * 4.4;
        const wristX = -35.0;
        const wristY = -32.0 - midLag * 7.5 - tipLag * 3.5;
        const tip1X = -63.0;
        const tip1Y = -26.0 - tipLag * 12.0;
        const tip2X = -53.5;
        const tip2Y = -5.5 - tipLag * 9.0;
        const tip3X = -38.0;
        const tip3Y = 8.5 - tipLag * 5.6;
        const tip4X = -19.5;
        const tip4Y = 11.8 - midLag * 2.6;

        // Scalloped molten-gold dragon membrane
        const memG = ctx.createLinearGradient(0, -4, tip1X, tip1Y + 14);
        if (isFar) {
          memG.addColorStop(0, '#4c0909');
          memG.addColorStop(0.4, '#b91c1c');
          memG.addColorStop(0.78, '#ea580c');
          memG.addColorStop(1, '#f59e0b');
        } else {
          memG.addColorStop(0, '#7f1d1d');
          memG.addColorStop(0.3, '#dc2626');
          memG.addColorStop(0.66, '#f97316');
          memG.addColorStop(0.9, '#facc15');
          memG.addColorStop(1, '#fef08a');
        }
        ctx.fillStyle = memG;
        ctx.strokeStyle = '#240505';
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(elbowX * 0.55, elbowY * 0.65 - 2, elbowX, elbowY);
        ctx.quadraticCurveTo((elbowX + wristX) * 0.5, (elbowY + wristY) * 0.5 - 3, wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip1X) * 0.5, (wristY + tip1Y) * 0.5 - 4, tip1X, tip1Y);
        ctx.quadraticCurveTo((tip1X + tip2X) * 0.5 + 8.0, (tip1Y + tip2Y) * 0.5 - 5.4, tip2X, tip2Y);
        ctx.quadraticCurveTo((tip2X + tip3X) * 0.5 + 6.8, (tip2Y + tip3Y) * 0.5 - 5.0, tip3X, tip3Y);
        ctx.quadraticCurveTo((tip3X + tip4X) * 0.5 + 5.4, (tip3Y + tip4Y) * 0.5 - 4.0, tip4X, tip4Y);
        ctx.quadraticCurveTo(-8.5, 9.8, 0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pulsing molten magma energy veins on both wings
        const veinPulse = (0.52 + Math.sin(wt * 6.5) * 0.28) * (isFar ? 0.72 : 1);
        ctx.strokeStyle = `rgba(254, 240, 138, ${veinPulse.toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(wristX * 0.86, wristY * 0.86);
        ctx.quadraticCurveTo(-42, -19 - tipLag * 7, tip1X * 0.92, tip1Y * 0.92);
        ctx.moveTo(wristX * 0.86, wristY * 0.86);
        ctx.quadraticCurveTo(-38, -7 - tipLag * 5, tip2X * 0.92, tip2Y * 0.92);
        ctx.moveTo(elbowX, elbowY);
        ctx.quadraticCurveTo(-26, 0 - tipLag * 3, tip3X * 0.9, tip3Y * 0.9);
        ctx.stroke();

        // Armored obsidian & bronze-gold bone spars
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#1c0604';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip1X) * 0.5, (wristY + tip1Y) * 0.5 - 3, tip1X, tip1Y);
        ctx.moveTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip2X) * 0.5, (wristY + tip2Y) * 0.5 - 2, tip2X, tip2Y);
        ctx.moveTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip3X) * 0.5, (wristY + tip3Y) * 0.5 - 1, tip3X, tip3Y);
        ctx.moveTo(elbowX, elbowY);
        ctx.lineTo(tip4X, tip4Y);
        ctx.stroke();

        ctx.strokeStyle = isFar ? '#b45309' : '#f59e0b';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip1X) * 0.5, (wristY + tip1Y) * 0.5 - 3, tip1X, tip1Y);
        ctx.moveTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip2X) * 0.5, (wristY + tip2Y) * 0.5 - 2, tip2X, tip2Y);
        ctx.moveTo(wristX, wristY);
        ctx.quadraticCurveTo((wristX + tip3X) * 0.5, (wristY + tip3Y) * 0.5 - 1, tip3X, tip3Y);
        ctx.stroke();

        // Ivory dragon thumb & elbow battle claws
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(wristX + 2.5, wristY - 0.5);
        ctx.quadraticCurveTo(wristX - 4.0, wristY - 13.5, wristX + 7.2, wristY - 16.0);
        ctx.quadraticCurveTo(wristX + 5.2, wristY - 5.5, wristX + 6.5, wristY + 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(elbowX + 2.2, elbowY - 1.5);
        ctx.lineTo(elbowX + 4.2, elbowY - 9.5);
        ctx.lineTo(elbowX - 2.4, elbowY - 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Flickering stylized tongue-flames rising from upper wing ridge
        for (let fi = 0; fi < (isFar ? 3 : 5); fi++) {
          const fp = (wt * 1.45 + fi * 0.22 + (isFar ? 0.1 : 0)) % 1;
          const fx = -14 - fi * 11.0 + Math.sin(wt * 7.8 + fi * 2.0) * 2.4;
          const fy = -16 - fi * 3.2 - midLag * 5.2 - fp * 14;
          const fSize = Math.max(1.2, 4.6 - fp * 3.4);
          ctx.fillStyle =
            fi % 2 === 0
              ? `rgba(254, 240, 138, ${((1 - fp) * (isFar ? 0.72 : 0.94)).toFixed(2)})`
              : `rgba(249, 115, 22, ${((1 - fp) * (isFar ? 0.68 : 0.88)).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(fx, fy - fSize * 1.6);
          ctx.quadraticCurveTo(fx + fSize, fy, fx, fy + fSize * 0.8);
          ctx.quadraticCurveTo(fx - fSize, fy, fx, fy - fSize * 1.6);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      });
      return;
    }

    if (wingsId === 'seraphim_light') {
      // LEGENDARY SERAPHIM CELESTIAL TWIN WINGS: 100% 3-tier shingled angelic feathers in pearl-white & liquid gold!
      const flapPhase = wt * 3.4 + phaseOffset;

      const drawAngelFeather = (
        ox: number,
        oy: number,
        ang: number,
        len: number,
        w: number,
        isFar: boolean,
        isGoldTrim: boolean
      ) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        const fg = ctx.createLinearGradient(0, 0, -len, 0);
        if (isGoldTrim) {
          fg.addColorStop(0, isFar ? '#d97706' : '#f59e0b');
          fg.addColorStop(0.5, '#fef08a');
          fg.addColorStop(1, '#fffbeb');
        } else if (isFar) {
          fg.addColorStop(0, '#e2e8f0');
          fg.addColorStop(0.65, '#f8fafc');
          fg.addColorStop(1, '#fde68a');
        } else {
          fg.addColorStop(0, '#fef9c3');
          fg.addColorStop(0.32, '#ffffff');
          fg.addColorStop(0.8, '#f8fafc');
          fg.addColorStop(1, '#facc15');
        }
        ctx.fillStyle = fg;
        ctx.strokeStyle = isFar ? '#94a3b8' : '#b45309';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(0, -w * 0.42);
        ctx.bezierCurveTo(-len * 0.4, -w * 0.78, -len * 0.82, -w * 0.44, -len, -w * 0.05);
        ctx.bezierCurveTo(-len * 0.8, w * 0.52, -len * 0.38, w * 0.68, 0, w * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-2.5, 0);
        ctx.quadraticCurveTo(-len * 0.48, -w * 0.14, -len * 0.88, -0.4);
        ctx.stroke();
        ctx.restore();
      };

      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.46);
        const tipLag = wingBeat(flapPhase + lagOffset - 0.88);

        ctx.save();
        ctx.translate(0, -flap * 2.2);
        ctx.rotate(-0.16 + flap * 0.28);

        const wristX = -24.5;
        const wristY = -19.5 - midLag * 4.2;

        // Row 1: 8 Full, Broad Sweeping Angelic Primaries matching Asa do Dragão's exact ~62px span & arch!
        const primaries = [
          { len: 39, ang: 0.27, w: 13.0, ox: wristX + 1.0, oy: wristY + 0.8 },
          { len: 37, ang: 0.08, w: 12.8, ox: wristX + 1.5, oy: wristY + 4.0 },
          { len: 34, ang: -0.1, w: 12.4, ox: wristX + 3.0, oy: wristY + 7.2 },
          { len: 30.5, ang: -0.28, w: 12.0, ox: wristX + 5.2, oy: wristY + 10.2 },
          { len: 27, ang: -0.46, w: 11.4, ox: wristX + 8.0, oy: wristY + 13.0 },
          { len: 23.5, ang: -0.64, w: 10.8, ox: wristX + 11.2, oy: wristY + 15.2 },
          { len: 20, ang: -0.84, w: 10.2, ox: wristX + 14.6, oy: wristY + 16.8 },
          { len: 16.5, ang: -1.04, w: 9.4, ox: wristX + 18.0, oy: wristY + 17.8 },
        ];
        primaries.forEach((f, idx) => {
          drawAngelFeather(f.ox, f.oy, f.ang - tipLag * (0.14 - idx * 0.011), f.len, f.w, isFar, false);
        });

        // Row 2: 6 Plush Secondary Pearl Angelic Plumes
        for (let si = 0; si < 6; si++) {
          const t = si / 5;
          drawAngelFeather(
            wristX + 7.5 + t * 12,
            wristY + 2.8 + t * 13.2,
            0.28 - t * 1.1 - midLag * 0.09,
            25.5 - t * 9.5,
            11.6 - t * 2.0,
            isFar,
            false
          );
        }

        // Row 3: 5 Broad Shingled Golden-Filigree Shoulder Covert Feathers (100% feathered crest!)
        for (let ci = 0; ci < 5; ci++) {
          const t = ci / 4;
          const cox = -1.0 + t * (wristX + 3.5);
          const coy = -2.5 + t * (wristY + 1.5) - Math.sin(t * Math.PI) * 3.8;
          drawAngelFeather(cox, coy, 0.56 - t * 0.28 - midLag * 0.07, 15.5 + t * 7.2, 9.8 + t * 1.2, isFar, true);
        }

        // Sparkling celestial star motes
        for (let i = 0; i < (isFar ? 3 : 5); i++) {
          const mp = (wt * 0.68 + i * 0.2 + (isFar ? 0.1 : 0)) % 1;
          const mx = -14 - i * 10 + Math.sin(wt * 2.6 + i) * 3.2;
          const my = -8 - i * 3 - mp * 20;
          const sr = 2.4 * (1 - mp * 0.45);
          ctx.fillStyle = `rgba(254, 249, 195, ${((1 - mp) * (isFar ? 0.7 : 0.95)).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(mx, my - sr);
          ctx.lineTo(mx + sr * 0.4, my - sr * 0.4);
          ctx.lineTo(mx + sr, my);
          ctx.lineTo(mx + sr * 0.4, my + sr * 0.4);
          ctx.lineTo(mx, my + sr);
          ctx.lineTo(mx - sr * 0.4, my + sr * 0.4);
          ctx.lineTo(mx - sr, my);
          ctx.lineTo(mx - sr * 0.4, my - sr * 0.4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'frost_phoenix') {
      // EPIC FROST PHOENIX TWIN WINGS: 3-tier shingled crystalline glacier feathers with silky fluid wave motion!
      const flapPhase = wt * 4.2 + phaseOffset;

      const drawFrostPlume = (
        ox: number,
        oy: number,
        ang: number,
        len: number,
        w: number,
        isFar: boolean
      ) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        const pg = ctx.createLinearGradient(0, 0, -len, 0);
        if (isFar) {
          pg.addColorStop(0, '#1e3a8a');
          pg.addColorStop(0.5, '#0284c7');
          pg.addColorStop(0.86, '#38bdf8');
          pg.addColorStop(1, '#bae6fd');
        } else {
          pg.addColorStop(0, '#0369a1');
          pg.addColorStop(0.36, '#0ea5e9');
          pg.addColorStop(0.74, '#7dd3fc');
          pg.addColorStop(1, '#f0f9ff');
        }
        ctx.fillStyle = pg;
        ctx.strokeStyle = isFar ? '#0c4a6e' : '#e0f2fe';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(0, -w * 0.34);
        ctx.lineTo(-len * 0.44, -w * 0.72);
        ctx.lineTo(-len, -w * 0.05);
        ctx.lineTo(-len * 0.56, w * 0.62);
        ctx.lineTo(0, w * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(-len * 0.9, -w * 0.04);
        ctx.stroke();
        ctx.restore();
      };

      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.44);
        const tipLag = wingBeat(flapPhase + lagOffset - 0.86);

        ctx.save();
        ctx.translate(0, -flap * 2.1);
        ctx.rotate(-0.17 + flap * 0.32);

        const wristX = -24.5;
        const wristY = -19.5 - midLag * 4.2;

        // Row 1: 7 Full, Broad Faceted Glacier-Crystal Primary Feathers matching Asa do Dragão's exact ~62px span!
        const primaries = [
          { len: 39, ang: 0.26, w: 12.2, ox: wristX + 1.0, oy: wristY + 0.8 },
          { len: 36.5, ang: 0.06, w: 11.8, ox: wristX + 1.8, oy: wristY + 4.4 },
          { len: 33, ang: -0.14, w: 11.4, ox: wristX + 3.6, oy: wristY + 8.0 },
          { len: 29, ang: -0.34, w: 10.8, ox: wristX + 6.4, oy: wristY + 11.4 },
          { len: 25, ang: -0.56, w: 10.2, ox: wristX + 10.0, oy: wristY + 14.2 },
          { len: 21, ang: -0.78, w: 9.5, ox: wristX + 13.8, oy: wristY + 16.4 },
          { len: 17, ang: -1.0, w: 8.8, ox: wristX + 17.6, oy: wristY + 17.8 },
        ];
        primaries.forEach((p, idx) => {
          drawFrostPlume(p.ox, p.oy, p.ang - tipLag * (0.15 - idx * 0.013), p.len, p.w, isFar);
        });

        // Row 2: 5 Plush Secondary Mid-Wing Frost Feathers
        for (let si = 0; si < 5; si++) {
          const t = si / 4;
          drawFrostPlume(
            wristX + 7.5 + t * 12,
            wristY + 2.8 + t * 13.0,
            0.26 - t * 1.06 - midLag * 0.09,
            25 - t * 9,
            10.8 - t * 1.8,
            isFar
          );
        }

        // Row 3: 5 Broad Frosted Crystal Shoulder Coverts
        for (let ci = 0; ci < 5; ci++) {
          const t = ci / 4;
          const cox = -1.0 + t * (wristX + 3.5);
          const coy = -2.5 + t * (wristY + 1.5) - Math.sin(t * Math.PI) * 3.8;
          drawFrostPlume(cox, coy, 0.56 - t * 0.28 - midLag * 0.07, 15.5 + t * 7.0, 9.2 + t * 1.0, isFar);
        }

        // Tumbling frost crystal diamonds
        for (let i = 0; i < (isFar ? 3 : 5); i++) {
          const fp = (wt * 0.8 + i * 0.2 + (isFar ? 0.12 : 0)) % 1;
          const fx = -14 - i * 10 + Math.sin(wt * 2.8 + i) * 3;
          const fy = -14 - i * 2.5 + fp * 16 - midLag * 4;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(wt * 2.2 + i);
          ctx.fillStyle = `rgba(224, 242, 254, ${((1 - fp) * (isFar ? 0.68 : 0.94)).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(0, -3.2);
          ctx.lineTo(2.4, 0);
          ctx.lineTo(0, 3.2);
          ctx.lineTo(-2.4, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'cyber_plasma') {
      // EPIC CYBER PLASMA NEON TWIN WINGS: Layered holographic neon feather-blades fanning smoothly from twin mecha spines!
      const pulse = 0.9 + Math.sin(wt * 6.2) * 0.1;
      const flapPhase = wt * 4.4 + phaseOffset;

      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.42);

        ctx.save();
        ctx.translate(0, -flap * 1.8);
        ctx.rotate(-0.16 + flap * 0.24);

        // 7 Fluidly Rippling Holographic Energy Feather-Blades matched to Asa do Dragão's span & upright arch
        const blades = [
          { len: 47, ang: 0.26, w: 9.0, colA: '#06b6d4', colB: '#e879f9' },
          { len: 44, ang: 0.07, w: 8.6, colA: '#22d3ee', colB: '#c084fc' },
          { len: 40, ang: -0.12, w: 8.2, colA: '#38bdf8', colB: '#a855f7' },
          { len: 35, ang: -0.31, w: 7.8, colA: '#67e8f9', colB: '#ec4899' },
          { len: 30, ang: -0.5, w: 7.2, colA: '#22d3ee', colB: '#d946ef' },
          { len: 25, ang: -0.7, w: 6.6, colA: '#38bdf8', colB: '#f472b6' },
          { len: 20, ang: -0.9, w: 6.0, colA: '#06b6d4', colB: '#e879f9' },
        ];
        blades.forEach((b, idx) => {
          const bladeWave = Math.sin(wt * 5.8 - idx * 0.55) * 0.06 - midLag * 0.08;
          const bLen = b.len * (0.94 + Math.sin(wt * 6.5 - idx * 0.7) * 0.06) * pulse;
          ctx.save();
          ctx.translate(-16 + idx * 1.4, -15 + idx * 3.0);
          ctx.rotate(b.ang + bladeWave);
          const bg = ctx.createLinearGradient(0, 0, -bLen, 0);
          bg.addColorStop(0, isFar ? 'rgba(6, 182, 212, 0.72)' : b.colA);
          bg.addColorStop(0.55, isFar ? 'rgba(168, 85, 247, 0.72)' : b.colB);
          bg.addColorStop(1, 'rgba(232, 121, 249, 0.12)');
          ctx.fillStyle = bg;
          ctx.strokeStyle = isFar ? '#0891b2' : '#cffafe';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(0, -b.w * 0.42);
          ctx.lineTo(-bLen * 0.76, -b.w * 0.58);
          ctx.lineTo(-bLen, 0);
          ctx.lineTo(-bLen * 0.72, b.w * 0.46);
          ctx.lineTo(0, b.w * 0.36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(-2, 0);
          ctx.lineTo(-bLen * 0.85, 0);
          ctx.stroke();
          ctx.restore();
        });

        // Sleek Articulated Titanium Mecha Wing Spine & Twin Plasma Reactor Nodes
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(2, -4);
        ctx.lineTo(-10, -21);
        ctx.lineTo(-27, -19 - midLag * 2);
        ctx.lineTo(-16, 2);
        ctx.lineTo(-4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(-11, -11, 2.7 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0abfc';
        ctx.beginPath();
        ctx.arc(-20, -14 - midLag * 1.4, 1.9 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'golden_valkyrie') {
      // ASAS VALQUÍRIA DOURADA: Regal celestial golden feathers with forged spear-wing crest & shimmering sunlight tips
      const flapPhase = wt * 4.2 + phaseOffset;
      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.42);
        ctx.save();
        ctx.translate(0, -flap * 2.1);
        ctx.rotate(-0.18 + flap * 0.26);

        const feathers = [
          { len: 52, ang: 0.34, w: 10.5 },
          { len: 48, ang: 0.14, w: 9.8 },
          { len: 43, ang: -0.05, w: 9.2 },
          { len: 38, ang: -0.25, w: 8.6 },
          { len: 32, ang: -0.45, w: 7.8 },
          { len: 26, ang: -0.66, w: 7.0 },
          { len: 20, ang: -0.88, w: 6.2 },
        ];
        feathers.forEach((f, idx) => {
          const wave = Math.sin(wt * 5.0 - idx * 0.5) * 0.05 - midLag * 0.08;
          ctx.save();
          ctx.translate(-14 + idx * 1.3, -16 + idx * 3.1);
          ctx.rotate(f.ang + wave);
          const fg = ctx.createLinearGradient(0, 0, -f.len, 0);
          fg.addColorStop(0, isFar ? '#92400e' : '#b45309');
          fg.addColorStop(0.45, isFar ? '#d97706' : '#facc15');
          fg.addColorStop(0.85, isFar ? '#fde047' : '#fef08a');
          fg.addColorStop(1, '#ffffff');
          ctx.fillStyle = fg;
          ctx.strokeStyle = '#713f12';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(0, -f.w * 0.38);
          ctx.quadraticCurveTo(-f.len * 0.52, -f.w * 0.65, -f.len, -f.w * 0.08);
          ctx.quadraticCurveTo(-f.len * 0.56, f.w * 0.56, 0, f.w * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(-2, 0);
          ctx.lineTo(-f.len * 0.84, 0);
          ctx.stroke();
          ctx.restore();
        });

        // Forged Valkyrie golden shoulder armor crest + sapphire gem
        const crestG = ctx.createLinearGradient(-26, -24, 2, 4);
        crestG.addColorStop(0, '#fef9c3');
        crestG.addColorStop(0.5, '#eab308');
        crestG.addColorStop(1, '#854d0e');
        ctx.fillStyle = crestG;
        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(2, -5);
        ctx.lineTo(-10, -24);
        ctx.lineTo(-27, -21 - midLag * 2);
        ctx.lineTo(-14, 3);
        ctx.lineTo(-2, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(-11, -12, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'monarch_fairy') {
      // ASAS FADA MONARCA: Vibrant stained-glass monarch butterfly upper & lower wings with glowing pearl dots!
      const flapPhase = wt * 6.4 + phaseOffset;
      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.14 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        ctx.save();
        ctx.translate(0, -flap * 2.2);
        ctx.rotate(-0.14 + flap * 0.34);

        // Upper Monarch Forewing
        const upG = ctx.createRadialGradient(-20, -24, 4, -26, -22, 36);
        upG.addColorStop(0, '#fef08a');
        upG.addColorStop(0.45, isFar ? '#ea580c' : '#f97316');
        upG.addColorStop(0.85, isFar ? '#9a3412' : '#dc2626');
        upG.addColorStop(1, '#1c1917');
        ctx.fillStyle = upG;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.bezierCurveTo(-18, -40, -54, -44, -56, -22);
        ctx.bezierCurveTo(-56, -6, -34, 4, -6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lower Swallowtail Hindwing
        const lowG = ctx.createRadialGradient(-18, 6, 3, -22, 12, 26);
        lowG.addColorStop(0, '#fde047');
        lowG.addColorStop(0.55, isFar ? '#c2410c' : '#fb923c');
        lowG.addColorStop(1, '#1c1917');
        ctx.fillStyle = lowG;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.bezierCurveTo(-24, 2, -46, 12, -42, 26);
        ctx.bezierCurveTo(-36, 34, -18, 28, -8, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Black Monarch Vein Ribs
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-5, -6);
        ctx.quadraticCurveTo(-28, -24, -51, -24);
        ctx.moveTo(-6, -4);
        ctx.quadraticCurveTo(-26, -12, -48, -10);
        ctx.moveTo(-6, 3);
        ctx.quadraticCurveTo(-22, 14, -38, 22);
        ctx.stroke();

        // Crisp White Pearl Rim Spots
        ctx.fillStyle = '#ffffff';
        [
          [-49, -29, 2.0],
          [-51, -19, 1.8],
          [-46, -11, 1.6],
          [-38, 23, 1.7],
          [-30, 26, 1.5],
        ].forEach(([sx, sy, sr]) => {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'emerald_viper') {
      // ASAS VÍBORA ESMERALDA: Sharp razor-edged jade-emerald bio-scales with venomous lime spine glow!
      const flapPhase = wt * 4.8 + phaseOffset;
      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.4);
        ctx.save();
        ctx.translate(0, -flap * 2.0);
        ctx.rotate(-0.14 + flap * 0.28);

        // Translucent-free rich emerald armored membrane
        const memG = ctx.createLinearGradient(-4, -12, -52, 16);
        memG.addColorStop(0, isFar ? '#064e3b' : '#047857');
        memG.addColorStop(0.55, isFar ? '#047857' : '#10b981');
        memG.addColorStop(1, isFar ? '#10b981' : '#a3e635');
        ctx.fillStyle = memG;
        ctx.strokeStyle = '#022c22';
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.lineTo(-18, -32 - midLag * 2);
        ctx.lineTo(-56, -24 - midLag * 3.5);
        ctx.lineTo(-42, -6);
        ctx.lineTo(-50, 10 - midLag * 2);
        ctx.lineTo(-30, 12);
        ctx.lineTo(-32, 26);
        ctx.lineTo(-10, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dark Obsidian Viper Bone Spines + Venom Lime Veins
        ctx.strokeStyle = '#022c22';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.lineTo(-18, -32 - midLag * 2);
        ctx.lineTo(-56, -24 - midLag * 3.5);
        ctx.moveTo(-18, -32 - midLag * 2);
        ctx.lineTo(-50, 10 - midLag * 2);
        ctx.moveTo(-14, -14);
        ctx.lineTo(-32, 26);
        ctx.stroke();

        ctx.strokeStyle = '#bef264';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-18, -31 - midLag * 2);
        ctx.lineTo(-53, -23 - midLag * 3.5);
        ctx.moveTo(-18, -28 - midLag * 2);
        ctx.lineTo(-47, 8 - midLag * 2);
        ctx.stroke();

        // Venom Fang Claw at wing apex
        ctx.fillStyle = '#ecfccb';
        ctx.strokeStyle = '#1a2e05';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-17, -31 - midLag * 2);
        ctx.lineTo(-14, -40 - midLag * 2.5);
        ctx.lineTo(-22, -33 - midLag * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'blood_bat') {
      // ASAS MORCEGO SANGUE: Gothic vampire bat leather wings with crimson ruby membrane & curved bone talons
      const flapPhase = wt * 5.2 + phaseOffset;
      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.18 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.44);
        ctx.save();
        ctx.translate(0, -flap * 2.2);
        ctx.rotate(-0.18 + flap * 0.3);

        // Deep Blood-Crimson Scalloped Bat Membrane
        const batG = ctx.createLinearGradient(-4, -22, -52, 20);
        batG.addColorStop(0, isFar ? '#450a0a' : '#7f1d1d');
        batG.addColorStop(0.5, isFar ? '#7f1d1d' : '#dc2626');
        batG.addColorStop(1, isFar ? '#991b1b' : '#f43f5e');
        ctx.fillStyle = batG;
        ctx.strokeStyle = '#180408';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.quadraticCurveTo(-14, -28, -24, -34 - midLag * 2.5);
        ctx.quadraticCurveTo(-40, -38 - midLag * 3, -58, -22 - midLag * 4);
        ctx.quadraticCurveTo(-46, -12, -48, 4 - midLag * 2);
        ctx.quadraticCurveTo(-36, 0, -34, 18 - midLag);
        ctx.quadraticCurveTo(-22, 10, -18, 24);
        ctx.quadraticCurveTo(-10, 14, -2, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gothic Black Skeletal Bat Wing Ribs & Top Claw
        ctx.strokeStyle = '#180408';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.lineTo(-24, -34 - midLag * 2.5);
        ctx.lineTo(-58, -22 - midLag * 4);
        ctx.moveTo(-24, -34 - midLag * 2.5);
        ctx.lineTo(-48, 4 - midLag * 2);
        ctx.moveTo(-24, -34 - midLag * 2.5);
        ctx.lineTo(-34, 18 - midLag);
        ctx.moveTo(-24, -34 - midLag * 2.5);
        ctx.lineTo(-18, 24);
        ctx.stroke();

        // Ivory Bone Spur at Wing Knuckle
        ctx.fillStyle = '#fef2f2';
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-22, -33 - midLag * 2.5);
        ctx.lineTo(-24, -43 - midLag * 3);
        ctx.lineTo(-28, -33 - midLag * 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      return;
    }

    if (wingsId === 'cosmic_nebula') {
      // ASAS NEBULOSA CÓSMICA (Mítica): Sculpted starry deep-space feathered wings with orbiting golden planets & constellations!
      const flapPhase = wt * 3.8 + phaseOffset;
      const starPulse = 0.88 + Math.sin(wt * 5.2) * 0.12;
      drawWingPair((isFar) => {
        const lagOffset = isFar ? -0.2 : 0;
        const flap = wingBeat(flapPhase + lagOffset);
        const midLag = wingBeat(flapPhase + lagOffset - 0.45);
        ctx.save();
        ctx.translate(0, -flap * 2.0);
        ctx.rotate(-0.18 + flap * 0.25);

        const cosmicFeathers = [
          { len: 54, ang: 0.32, w: 10.6 },
          { len: 49, ang: 0.12, w: 9.8 },
          { len: 44, ang: -0.08, w: 9.2 },
          { len: 38, ang: -0.28, w: 8.4 },
          { len: 32, ang: -0.49, w: 7.6 },
          { len: 25, ang: -0.7, w: 6.8 },
          { len: 19, ang: -0.92, w: 6.0 },
        ];
        cosmicFeathers.forEach((f, idx) => {
          const wave = Math.sin(wt * 4.4 - idx * 0.55) * 0.055 - midLag * 0.08;
          ctx.save();
          ctx.translate(-14 + idx * 1.4, -16 + idx * 3.0);
          ctx.rotate(f.ang + wave);
          const cg = ctx.createLinearGradient(0, 0, -f.len, 0);
          cg.addColorStop(0, '#090418');
          cg.addColorStop(0.4, isFar ? '#312e81' : '#4f46e5');
          cg.addColorStop(0.75, isFar ? '#7e22ce' : '#c026d3');
          cg.addColorStop(1, isFar ? '#38bdf8' : '#67e8f9');
          ctx.fillStyle = cg;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(0, -f.w * 0.4);
          ctx.quadraticCurveTo(-f.len * 0.56, -f.w * 0.65, -f.len, 0);
          ctx.quadraticCurveTo(-f.len * 0.56, f.w * 0.6, 0, f.w * 0.36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Twinkling constellation stars along feather
          ctx.fillStyle = '#fef9c3';
          const tw = 0.75 + Math.sin(wt * 7 + idx * 1.9) * 0.35;
          ctx.beginPath();
          ctx.arc(-f.len * 0.42, 0, 1.35 * tw, 0, Math.PI * 2);
          ctx.arc(-f.len * 0.74, -0.8, 1.15 * tw, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Golden Celestial Astrolabe Crest & Mini Ringed Planet
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(-14, -14, 7.2 * starPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-14, -14, 12.2, 3.4, -0.45 + Math.sin(wt * 2.2) * 0.15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-14, -14, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      return;
    }
  };

  drawAnimatedWings();

  // Precompute head anchor so long cascading back hair (f_long_wavy) renders BEHIND torso, outfits, capes & armors!
  const headY = -53.5 + breathLag * 0.9 + (damageStage >= 3 ? 1.1 : 0);
  if (!hasHelmet && (hairId === 'f_long_wavy' || hairId === 'f_hime_cut' || hairId === 'f_curly_volume')) {
    const wavyBackWave =
      Math.sin(options.time * 4.2 + phaseOffset) * 3.8 +
      Math.sin(options.time * 8.4 + phaseOffset) * 1.0 +
      hairSwing;
    const wavyBackTip =
      Math.sin(options.time * 4.2 + phaseOffset - 0.95) * 4.8 +
      Math.sin(options.time * 8.4 + phaseOffset - 0.6) * 1.35 +
      hairSwing * 1.18;

    ctx.save();
    ctx.translate(0, headY);
    ctx.rotate(springHeadTilt + (damageStage >= 3 ? 0.05 : 0));

    // Glamorous cascading S-wave long hair flowing cleanly BEHIND the neck, shoulders, outfits & armors
    const wavyG = ctx.createLinearGradient(-38, -20, 22, 42);
    wavyG.addColorStop(0, hairShine);
    wavyG.addColorStop(0.38, hairBase);
    wavyG.addColorStop(0.8, hairDark);
    wavyG.addColorStop(1, hairDeep);
    ctx.fillStyle = wavyG;
    ctx.strokeStyle = hairOutline;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-26, -14);
    ctx.bezierCurveTo(
      -42,
      -1 + wavyBackWave * 0.42,
      -37,
      18 + wavyBackWave * 0.68,
      -42,
      36 + wavyBackTip * 0.88
    );
    ctx.quadraticCurveTo(-27, 46 + wavyBackTip * 0.78, -12, 39 + wavyBackTip * 0.58);
    ctx.quadraticCurveTo(4, 45 + wavyBackTip * 0.48, 22, 35 + wavyBackTip * 0.52);
    ctx.bezierCurveTo(31, 22 + wavyBackWave * 0.32, 31, 2, 24, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle depth shadow behind shoulders + glossy S-wave sheen highlights on outer waves
    ctx.save();
    ctx.clip();
    const behindShadow = ctx.createRadialGradient(0, 26, 4, 0, 28, 28);
    behindShadow.addColorStop(0, 'rgba(15, 10, 22, 0.42)');
    behindShadow.addColorStop(0.7, 'rgba(15, 10, 22, 0.14)');
    behindShadow.addColorStop(1, 'rgba(15, 10, 22, 0)');
    ctx.fillStyle = behindShadow;
    ctx.fillRect(-44, 0, 80, 50);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-32, 7 + wavyBackWave * 0.38);
    ctx.quadraticCurveTo(-22, 18 + wavyBackWave * 0.52, -29, 32 + wavyBackTip * 0.76);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, 6 + wavyBackWave * 0.25);
    ctx.quadraticCurveTo(27, 17 + wavyBackWave * 0.32, 20, 29 + wavyBackTip * 0.46);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Reusable hero-grade sculpted front-right shoulder pauldron / gala epaulette helper
  const drawCustomRightPauldron = (isMale: boolean) => {
    const isEpaulette = outfitId === 'royal_noble' || outfitId === 'pirate';
    if (!showFantasyArmor && !isEpaulette) return;
    ctx.save();
    if (!isMale) {
      ctx.translate(-1.0, 0.7);
      ctx.scale(0.91, 0.91);
    }

    if (isEpaulette) {
      // Ornate 24K Gold Captain / Imperial Epaulette with braided rim & gold fringe tassels
      const epG = ctx.createLinearGradient(8, -30, 20, -21);
      epG.addColorStop(0, '#fef08a');
      epG.addColorStop(0.5, '#eab308');
      epG.addColorStop(1, '#a16207');
      ctx.fillStyle = epG;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(7.6, -29.2, 12.6, 5.2, 2.4);
      ctx.fill();
      ctx.stroke();
      // Hanging golden fringe tassels
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.45;
      ctx.lineCap = 'round';
      for (let fx = 10.5; fx <= 19.2; fx += 2.2) {
        ctx.beginPath();
        ctx.moveTo(fx, -24.2);
        ctx.lineTo(fx + 0.8, -19.6);
        ctx.stroke();
      }
      ctx.fillStyle = outfitId === 'royal_noble' ? '#dc2626' : '#0f172a';
      ctx.beginPath();
      ctx.arc(13.8, -26.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const rPaulGrad = ctx.createLinearGradient(8, -30, 21, -17);
    rPaulGrad.addColorStop(0, theme.pauldron[0]);
    rPaulGrad.addColorStop(0.55, theme.pauldron[1]);
    rPaulGrad.addColorStop(1, theme.pauldron[2]);
    ctx.fillStyle = rPaulGrad;
    ctx.strokeStyle = theme.vestEdge;
    ctx.lineWidth = 1.35;

    if (outfitId === 'samurai') {
      // Layered rectangular samurai sode shoulder plate
      ctx.beginPath();
      ctx.roundRect(9.5, -28.5, 11.2, 11.8, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10.5, -24.6);
      ctx.lineTo(19.6, -24.6);
      ctx.moveTo(10.5, -20.8);
      ctx.lineTo(19.6, -20.8);
      ctx.stroke();
    } else if (outfitId === 'paladin') {
      // Radiant white-steel & gold layered paladin pauldron with angel winglet fin + sky-blue jewel
      const palTrim = activePaint ? activePaint.trim : '#facc15';
      ctx.fillStyle = palTrim;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(11.5, -27.5);
      ctx.lineTo(24.5, -34.2);
      ctx.lineTo(20.5, -25.8);
      ctx.lineTo(25.2, -26.8);
      ctx.lineTo(18.5, -20.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = rPaulGrad;
      ctx.strokeStyle = palTrim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(7.2, -28.6);
      ctx.bezierCurveTo(15.8, -30.2, 22.0, -24.6, 20.6, -17.2);
      ctx.quadraticCurveTo(13.8, -17.2, 10.8, -20.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(15.2, -23.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'dark_knight') {
      // Jagged spiked obsidian dark-knight pauldron with glowing abyssal-violet fissure
      const dkGlow = activePaint ? activePaint.trim : '#c084fc';
      ctx.beginPath();
      ctx.moveTo(6.8, -28.2);
      ctx.lineTo(15.2, -33.2);
      ctx.lineTo(16.8, -28.0);
      ctx.lineTo(24.2, -29.6);
      ctx.lineTo(20.6, -21.8);
      ctx.lineTo(23.0, -16.8);
      ctx.quadraticCurveTo(14.5, -16.8, 10.6, -20.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = dkGlow;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(11.0, -25.8);
      ctx.lineTo(16.5, -23.5);
      ctx.lineTo(19.2, -19.2);
      ctx.stroke();
    } else if (outfitId === 'frost_titan') {
      // Faceted glacial crystal cluster pauldron with icy white bevel shine
      ctx.beginPath();
      ctx.moveTo(7.4, -27.8);
      ctx.lineTo(14.5, -34.0);
      ctx.lineTo(17.4, -27.6);
      ctx.lineTo(24.4, -27.2);
      ctx.lineTo(20.8, -18.0);
      ctx.lineTo(12.2, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(14.5, -33.0);
      ctx.lineTo(15.4, -20.2);
      ctx.moveTo(22.8, -26.5);
      ctx.lineTo(16.2, -22.5);
      ctx.stroke();
    } else if (outfitId === 'dragon_plate') {
      // Overlapping crimson-and-gold draconic scale pauldron with twin golden crest spines
      const drGold = activePaint ? activePaint.trim : '#facc15';
      ctx.fillStyle = drGold;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(11.5, -28.2);
      ctx.lineTo(18.5, -34.2);
      ctx.lineTo(17.8, -26.5);
      ctx.lineTo(25.2, -27.5);
      ctx.lineTo(19.2, -21.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = rPaulGrad;
      ctx.strokeStyle = drGold;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(7.0, -28.6);
      ctx.bezierCurveTo(15.5, -29.8, 21.6, -24.5, 20.4, -17.4);
      ctx.quadraticCurveTo(13.8, -17.0, 10.6, -20.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = drGold;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(10.5, -24.5);
      ctx.quadraticCurveTo(15.5, -22.2, 19.6, -23.5);
      ctx.stroke();
    } else if (outfitId === 'mecha_exo') {
      // Angular chamfered titanium exo-mech shoulder pod + glowing cyan plasma LED vent
      const mcGlow = activePaint ? activePaint.trim : '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(7.4, -28.6);
      ctx.lineTo(18.5, -30.4);
      ctx.lineTo(22.4, -24.2);
      ctx.lineTo(20.6, -17.6);
      ctx.lineTo(11.5, -18.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(11.8, -25.4, 7.6, 3.6);
      ctx.fillStyle = mcGlow;
      ctx.fillRect(12.6, -24.4, 6.0, 1.6);
    } else {
      ctx.beginPath();
      ctx.moveTo(7.2, -28.8);
      ctx.bezierCurveTo(15.5, -29.5, 21.2, -24.5, 20.0, -17.8);
      ctx.quadraticCurveTo(14.0, -17.5, 11.2, -20.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 250, 236, 0.42)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(9.2, -27.4);
      ctx.quadraticCurveTo(15.5, -27.6, 18.6, -23.0);
      ctx.stroke();
      drawRivet(14.8, -23.6, 1.7);
    }
    ctx.restore();
  };

  const hasCustomWaist =
    outfitId === 'pajama' ||
    outfitId === 'summer' ||
    outfitId === 'kimono' ||
    outfitId === 'cool' ||
    outfitId === 'reaper' ||
    outfitId === 'astronaut' ||
    outfitId === 'cyberpunk' ||
    outfitId === 'pharaoh';

  const isLongHeroCape =
    outfitId === 'spartan' ||
    outfitId === 'paladin' ||
    outfitId === 'dark_knight' ||
    outfitId === 'dragon_plate' ||
    outfitId === 'royal_noble' ||
    outfitId === 'frost_titan';

  if (characterId === 'masculino') {
    // Dual-harmonic fluid fluttering cape behind shoulders
    if (showCape) {
      const capeWaveMid = Math.sin(options.time * 4.2 + phaseOffset) * 2.2 + hairSwing * 0.34;
      const capeWaveTip =
        Math.sin(options.time * 4.2 + phaseOffset - 0.95) * 3.1 +
        Math.sin(options.time * 8.4 + phaseOffset - 0.5) * 0.85 +
        hairSwing * 0.52;
      const capeGrad = ctx.createLinearGradient(-32, -28, -10, 4);
      capeGrad.addColorStop(0, theme.cape[0]);
      capeGrad.addColorStop(0.54, theme.cape[1]);
      capeGrad.addColorStop(1, theme.cape[2]);
      ctx.fillStyle = capeGrad;
      ctx.strokeStyle = theme.capeEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-12, -26.5);
      ctx.bezierCurveTo(
        -22.5,
        -24 + capeWaveMid * 0.35,
        isLongHeroCape ? -32.5 : -28,
        -13.5 + capeWaveMid * 0.68,
        isLongHeroCape ? -31.0 : -25.5,
        (isLongHeroCape ? 5.2 : -3.5) + capeWaveTip
      );
      if (outfitId === 'dark_knight') {
        // Jagged abyssal tattered cape hem
        ctx.lineTo(-24.8, 1.5 + capeWaveTip * 0.8);
        ctx.lineTo(-22.5, 6.2 + capeWaveTip * 0.72);
        ctx.lineTo(-17.8, 0.8 + capeWaveTip * 0.52);
        ctx.lineTo(-13, -9);
      } else {
        ctx.quadraticCurveTo(-18.5, (isLongHeroCape ? 4.2 : -2.5) + capeWaveTip * 0.55, -13, -9);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Custom signature cape trims per outfit/armor
      if (outfitId === 'royal_noble') {
        // Plush white ermine fur border along bottom of royal mantle + tiny black ermine spots
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-29.8, 4.4 + capeWaveTip);
        ctx.quadraticCurveTo(-18.8, 3.6 + capeWaveTip * 0.55, -14.2, -7.2);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        [
          [-26.5, 3.6 + capeWaveTip * 0.88],
          [-21.2, 2.2 + capeWaveTip * 0.66],
          [-16.8, -2.5 + capeWaveTip * 0.3],
        ].forEach(([ex, ey]) => {
          ctx.beginPath();
          ctx.arc(ex, ey, 1.05, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (outfitId === 'paladin' || outfitId === 'dragon_plate' || outfitId === 'pirate') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(-29.8, (isLongHeroCape ? 4.6 : -3.0) + capeWaveTip);
        ctx.quadraticCurveTo(-18.5, (isLongHeroCape ? 3.5 : -2.2) + capeWaveTip * 0.55, -13.5, -8.5);
        ctx.stroke();
      } else if (outfitId === 'dark_knight') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#c084fc';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-30.2, 4.6 + capeWaveTip);
        ctx.lineTo(-24.8, 1.5 + capeWaveTip * 0.8);
        ctx.lineTo(-22.5, 5.8 + capeWaveTip * 0.72);
        ctx.stroke();
      } else if (outfitId === 'mecha_exo') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#22d3ee';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(-14.5, -24.5);
        ctx.quadraticCurveTo(-24.5, -17.5 + capeWaveMid * 0.45, -25.2, -3.5 + capeWaveTip);
        ctx.stroke();
      }

      ctx.strokeStyle =
        outfitId === 'frost_titan' ? 'rgba(224, 242, 254, 0.55)' : 'rgba(255, 245, 224, 0.28)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-13.5, -25.5);
      ctx.quadraticCurveTo(-24, -20 + capeWaveMid * 0.45, -27.5, -10 + capeWaveTip * 0.7);
      ctx.stroke();
    }

    // Front counterbalance arm
    drawFrontArmForOutfit(14.5, -20.2, 10.6, 10.0, false);

    // Chunky sculpted torso vest / armor cuirass / pajama / summer shirt / tuxedo
    const vestGrad = ctx.createRadialGradient(3, -21, 3, -2, -12, 27);
    vestGrad.addColorStop(0, theme.vest[0]);
    vestGrad.addColorStop(0.45, theme.vest[1]);
    vestGrad.addColorStop(0.84, theme.vest[2]);
    vestGrad.addColorStop(1, theme.vest[3]);
    ctx.fillStyle = vestGrad;
    ctx.strokeStyle = theme.vestEdge;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-17.8, -21.0);
    ctx.bezierCurveTo(-18.5, -28.8, -10.5, -29.8, 0.5, -29.8);
    ctx.bezierCurveTo(11.5, -29.8, 18.2, -28.4, 17.6, -20.6);
    ctx.bezierCurveTo(17.8, -9.5, 16.4, 2.2, 11.8, 3.8);
    ctx.quadraticCurveTo(0, 5.4, -12.8, 3.8);
    ctx.bezierCurveTo(-17.0, 2.2, -18.2, -9.5, -17.8, -21.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clipped interior painterly folds, sunlit right rim highlight & neck cast shadow
    ctx.save();
    ctx.clip();
    const neckCast = ctx.createRadialGradient(1, -28, 3, 1, -26, 17);
    neckCast.addColorStop(0, 'rgba(20, 10, 6, 0.52)');
    neckCast.addColorStop(0.7, 'rgba(20, 10, 6, 0.18)');
    neckCast.addColorStop(1, 'rgba(20, 10, 6, 0)');
    ctx.fillStyle = neckCast;
    ctx.fillRect(-20, -32, 40, 18);

    ctx.fillStyle = 'rgba(255, 242, 220, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-7.2, -16.8, 5.8, 4.3, -0.15, 0, Math.PI * 2);
    ctx.ellipse(9.0, -16.8, 5.2, 4.1, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.24)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(15.4, -22.0);
    ctx.quadraticCurveTo(16.6, -12.0, 13.8, -2.5);
    ctx.stroke();
    ctx.restore();

    if (outfitId === 'default') {
      // Default recessed V-neck tunic opening + sculpted collar trim + iconic X-laced leather cord
      ctx.fillStyle = theme.vNeckBg;
      ctx.strokeStyle = theme.vestEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-2.8, -27.4);
      ctx.lineTo(8.8, -27.4);
      ctx.lineTo(3.4, -14.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 236, 200, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.0, -27.0);
      ctx.lineTo(3.4, -13.2);
      ctx.lineTo(10.0, -27.0);
      ctx.stroke();

      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-1.0, -23.8);
      ctx.lineTo(7.0, -19.2);
      ctx.moveTo(7.2, -23.8);
      ctx.lineTo(-0.8, -19.2);
      ctx.stroke();
      ctx.strokeStyle = theme.lace;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(-1.0, -23.8);
      ctx.lineTo(7.0, -19.2);
      ctx.moveTo(7.2, -23.8);
      ctx.lineTo(-0.8, -19.2);
      ctx.stroke();
    } else {
      drawOutfitTorsoDetails(true);
    }

    // Front right sculpted shoulder pauldron / gala epaulette
    drawCustomRightPauldron(true);

    // Waist sash & belt (hidden on outfits with custom waistlines)
    if (!hasCustomWaist) {
      const sashGrad = ctx.createLinearGradient(-16, -8, 16, 2);
      sashGrad.addColorStop(0, theme.sash[0]);
      sashGrad.addColorStop(0.5, theme.sash[1]);
      sashGrad.addColorStop(1, theme.sash[2]);
      ctx.fillStyle = sashGrad;
      ctx.strokeStyle = theme.sashEdge;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-17.4, -7.2, 34.8, 8.6, 3.2);
      ctx.fill();
      ctx.stroke();

      const beltGrad = ctx.createLinearGradient(0, -5.8, 0, 1.4);
      beltGrad.addColorStop(0, theme.belt[0]);
      beltGrad.addColorStop(0.55, theme.belt[1]);
      beltGrad.addColorStop(1, theme.belt[2]);
      ctx.fillStyle = beltGrad;
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-16.8, -5.6, 33.6, 5.8, 2.4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 214, 0.28)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-14.8, -4.2);
      ctx.lineTo(14.8, -4.2);
      ctx.stroke();
      drawForgedBeltBuckle(3.2, -2.7, 9.2, 8.6);
    }
  } else {
    // Feminino: Draped capelet / heroic cloak
    if (showCape || outfitId === 'elegant') {
      const scarfWave = Math.sin(options.time * 4.5 + phaseOffset) * 2.5 + hairSwing * 0.42;
      const scarfTip =
        Math.sin(options.time * 4.5 + phaseOffset - 0.95) * 3.4 +
        Math.sin(options.time * 9.0 + phaseOffset - 0.4) * 0.9 +
        hairSwing * 0.62;
      const scarfGrad = ctx.createLinearGradient(-34, -27, -7, 2);
      scarfGrad.addColorStop(0, theme.cape[0]);
      scarfGrad.addColorStop(0.45, theme.cape[1]);
      scarfGrad.addColorStop(1, theme.cape[2]);
      ctx.fillStyle = scarfGrad;
      ctx.strokeStyle = theme.capeEdge;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-9, -26.5);
      ctx.bezierCurveTo(
        -21.5,
        -25.5 + scarfWave * 0.36,
        -29,
        -17.5 + scarfWave * 0.72,
        -31.5,
        (isLongHeroCape ? 2.5 : -10.0) + scarfTip
      );
      if (outfitId === 'dark_knight') {
        ctx.lineTo(-25.8, -1.2 + scarfTip * 0.85);
        ctx.lineTo(-23.0, 3.8 + scarfTip * 0.78);
        ctx.lineTo(-19.0, -4.5 + scarfWave * 0.6);
        ctx.quadraticCurveTo(-15.5, -16.5 + scarfWave * 0.3, -8, -21.0);
      } else {
        ctx.quadraticCurveTo(
          -25.0,
          (isLongHeroCape ? 2.0 : -6.0) + scarfTip * 0.82,
          -20.5,
          (isLongHeroCape ? -3.5 : -8.0) + scarfWave * 0.68
        );
        ctx.quadraticCurveTo(-16.0, -17.0 + scarfWave * 0.3, -8, -21.0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (outfitId === 'royal_noble') {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-30.5, 1.8 + scarfTip);
        ctx.quadraticCurveTo(-24.5, 1.4 + scarfTip * 0.8, -20.6, -3.5 + scarfWave * 0.68);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-27.2, 1.4 + scarfTip * 0.9, 0.95, 0, Math.PI * 2);
        ctx.arc(-23.0, -0.8 + scarfTip * 0.75, 0.95, 0, Math.PI * 2);
        ctx.fill();
      } else if (outfitId === 'paladin' || outfitId === 'dragon_plate' || outfitId === 'pirate') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-30.8, (isLongHeroCape ? 2.2 : -9.4) + scarfTip);
        ctx.quadraticCurveTo(
          -24.8,
          (isLongHeroCape ? 1.6 : -5.6) + scarfTip * 0.82,
          -20.5,
          (isLongHeroCape ? -3.2 : -7.6) + scarfWave * 0.68
        );
        ctx.stroke();
      } else if (outfitId === 'dark_knight') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#c084fc';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-30.8, 2.0 + scarfTip);
        ctx.lineTo(-25.8, -1.2 + scarfTip * 0.85);
        ctx.lineTo(-23.0, 3.4 + scarfTip * 0.78);
        ctx.stroke();
      } else if (outfitId === 'mecha_exo') {
        ctx.strokeStyle = activePaint ? activePaint.trim : '#22d3ee';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-12.0, -25.0);
        ctx.quadraticCurveTo(-23.5, -20.5 + scarfWave * 0.42, -30.2, -9.8 + scarfTip);
        ctx.stroke();
      }

      ctx.strokeStyle =
        outfitId === 'frost_titan' ? 'rgba(224, 242, 254, 0.58)' : 'rgba(255, 240, 232, 0.32)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-11, -25.2);
      ctx.quadraticCurveTo(-22.5, -22 + scarfWave * 0.42, -28.5, -12.5 + scarfTip * 0.75);
      ctx.stroke();
    }

    // Front counterbalance arm
    drawFrontArmForOutfit(13.2, -20.0, 9.4, 8.8, true);

    // Blouse underlayer (Default / Elegant)
    if (outfitId === 'default' || outfitId === 'elegant') {
      const blouseGrad = ctx.createLinearGradient(-12, -29, 12, 2);
      blouseGrad.addColorStop(0, theme.underShirt[0]);
      blouseGrad.addColorStop(0.65, theme.underShirt[1]);
      blouseGrad.addColorStop(1, theme.underShirt[2]);
      ctx.fillStyle = blouseGrad;
      ctx.strokeStyle = theme.vestEdge;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-14.6, -21.0);
      ctx.bezierCurveTo(-15.0, -28.8, -6.5, -29.4, 0.5, -29.4);
      ctx.bezierCurveTo(7.5, -29.4, 15.0, -28.8, 14.6, -21.0);
      ctx.lineTo(13.4, 2.2);
      ctx.quadraticCurveTo(0, 4.0, -13.4, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sculpted bodice / armor cuirass / pajama top / summer top / gala dress
    const fVestGrad = ctx.createRadialGradient(2, -20.5, 2, -1, -12, 24.5);
    fVestGrad.addColorStop(0, theme.vest[0]);
    fVestGrad.addColorStop(0.45, theme.vest[1]);
    fVestGrad.addColorStop(0.86, theme.vest[2]);
    fVestGrad.addColorStop(1, theme.vest[3]);
    ctx.fillStyle = fVestGrad;
    ctx.strokeStyle = theme.vestEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-15.4, -20.5);
    if (outfitId === 'default' || outfitId === 'elegant') {
      ctx.bezierCurveTo(-16.0, -28.2, -9.5, -29.0, -2.2, -28.2);
      ctx.lineTo(1.8, -14.5);
      ctx.lineTo(6.2, -28.2);
      ctx.bezierCurveTo(12.2, -28.8, 16.0, -27.2, 15.6, -20.2);
    } else {
      ctx.bezierCurveTo(-16.0, -28.2, -8.5, -29.2, 0.5, -29.2);
      ctx.bezierCurveTo(9.5, -29.2, 16.0, -27.4, 15.6, -20.2);
    }
    ctx.bezierCurveTo(15.6, -9.5, 14.6, 1.4, 10.6, 2.8);
    ctx.quadraticCurveTo(0, 4.4, -11.4, 2.8);
    ctx.bezierCurveTo(-15.2, 1.4, -15.8, -9.5, -15.4, -20.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head cast shadow onto chest + sunlit cloth edge sheen
    ctx.save();
    ctx.clip();
    const fNeckCast = ctx.createRadialGradient(1, -28, 2, 1, -26, 15);
    fNeckCast.addColorStop(0, 'rgba(32, 10, 16, 0.48)');
    fNeckCast.addColorStop(1, 'rgba(32, 10, 16, 0)');
    ctx.fillStyle = fNeckCast;
    ctx.fillRect(-18, -31, 36, 16);
    ctx.fillStyle = 'rgba(255, 240, 232, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-7.5, -16.8, 4.8, 3.8, -0.15, 0, Math.PI * 2);
    ctx.ellipse(8.8, -16.8, 4.6, 3.6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 238, 0.26)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(13.6, -21.0);
    ctx.quadraticCurveTo(14.4, -11.5, 12.2, -2.8);
    ctx.stroke();
    ctx.restore();

    if (outfitId === 'default') {
      // Tailored V-lapel piping + X-laced cords across the front vest
      ctx.strokeStyle = 'rgba(255, 236, 224, 0.32)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-3.2, -27.2);
      ctx.lineTo(1.8, -13.4);
      ctx.lineTo(7.0, -27.2);
      ctx.stroke();
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 2.9;
      ctx.beginPath();
      ctx.moveTo(-1.8, -23.5);
      ctx.lineTo(5.6, -19.2);
      ctx.moveTo(5.8, -23.5);
      ctx.lineTo(-1.6, -19.2);
      ctx.stroke();
      ctx.strokeStyle = theme.lace;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-1.8, -23.5);
      ctx.lineTo(5.6, -19.2);
      ctx.moveTo(5.8, -23.5);
      ctx.lineTo(-1.6, -19.2);
      ctx.stroke();
    } else {
      drawOutfitTorsoDetails(false);
    }

    // Front right sculpted shoulder guard / gala epaulette
    drawCustomRightPauldron(false);

    // Hip sash / Obi + belt (hidden on outfits with custom waistlines)
    if (!hasCustomWaist) {
      const fSashGrad = ctx.createLinearGradient(-15, -7, 15, 2);
      fSashGrad.addColorStop(0, theme.sash[0]);
      fSashGrad.addColorStop(0.5, theme.sash[1]);
      fSashGrad.addColorStop(1, theme.sash[2]);
      ctx.fillStyle = fSashGrad;
      ctx.strokeStyle = theme.sashEdge;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-15.8, -7.0, 31.6, 8.2, 3.0);
      ctx.fill();
      ctx.stroke();

      const fBeltGrad = ctx.createLinearGradient(0, -5.8, 0, 1.2);
      fBeltGrad.addColorStop(0, theme.belt[0]);
      fBeltGrad.addColorStop(0.55, theme.belt[1]);
      fBeltGrad.addColorStop(1, theme.belt[2]);
      ctx.fillStyle = fBeltGrad;
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-15.4, -5.5, 30.8, 5.4, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 214, 0.28)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-13.6, -4.2);
      ctx.lineTo(13.6, -4.2);
      ctx.stroke();

      if (outfitId === 'default') {
        const pouchG = ctx.createRadialGradient(-10.5, -4.5, 1, -10.0, -2.0, 7.5);
        pouchG.addColorStop(0, theme.pauldron[0]);
        pouchG.addColorStop(0.6, theme.pauldron[1]);
        pouchG.addColorStop(1, theme.pauldron[2]);
        ctx.fillStyle = pouchG;
        ctx.beginPath();
        ctx.roundRect(-14.8, -6.2, 8.8, 8.8, 2.8);
        ctx.fill();
        ctx.stroke();
        drawRivet(-10.4, -2.2, 1.35);
      }

      drawForgedBeltBuckle(2.8, -2.8, 8.6, 8.0);
    }
  }

  // --- VISIBLE TORSO BATTLE DAMAGE (layered scuffs, outfit tear, abrasion & wrapped gauze) ---
  if (damageStage >= 1) {
    ctx.save();
    // Subtle dusty scuff & diagonal fabric scratch
    ctx.fillStyle = 'rgba(42, 20, 12, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-7, -15, 5.4, 3.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(153, 27, 27, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9.5, -17.2);
    ctx.lineTo(-4.2, -12.8);
    ctx.moveTo(-6.2, -18.2);
    ctx.lineTo(-2.4, -14.4);
    ctx.stroke();

    if (damageStage >= 2) {
      // Secondary dust smudge + torn cloth jagged V-rip on chest/shoulder
      ctx.fillStyle = 'rgba(30, 18, 12, 0.3)';
      ctx.beginPath();
      ctx.ellipse(5.5, -12, 6.2, 3.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#29150b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(2.5, -18.5);
      ctx.lineTo(5.6, -15.6);
      ctx.lineTo(4.0, -14.2);
      ctx.lineTo(7.4, -12.0);
      ctx.stroke();
      // Small beige adhesive patch on chest
      ctx.save();
      ctx.translate(-8.2, -9.2);
      ctx.rotate(0.32);
      ctx.fillStyle = '#f3d08e';
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(-4.2, -1.8, 8.4, 3.6, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (damageStage >= 3) {
      // Sculpted layered torso gauze bandage wrap with shading & crimson spot
      const wrapG = ctx.createLinearGradient(-15, -12, 15, -7);
      wrapG.addColorStop(0, '#efe3cf');
      wrapG.addColorStop(0.5, '#fffaf0');
      wrapG.addColorStop(1, '#dfd0b8');
      ctx.fillStyle = wrapG;
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-14.8, -12.4, 29.6, 5.8, 2.2);
      ctx.fill();
      ctx.stroke();
      // Overlapping bandage fold seam
      ctx.strokeStyle = 'rgba(100, 74, 48, 0.45)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-4, -12.2);
      ctx.lineTo(3, -6.8);
      ctx.stroke();
      // Subtle crimson seepage spot
      ctx.fillStyle = 'rgba(190, 24, 54, 0.72)';
      ctx.beginPath();
      ctx.ellipse(3.2, -9.5, 2.8, 1.45, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Shaded neck connecting torso to oversized sculpted head
  const neckG = ctx.createLinearGradient(-6, -32, 6, -25);
  neckG.addColorStop(0, '#9e5d38');
  neckG.addColorStop(0.55, palette.skinShadow);
  neckG.addColorStop(1, '#8c4e2d');
  ctx.fillStyle = neckG;
  ctx.strokeStyle = P_EDGE.skin;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(-6.0, -32.2, 12.0, 6.8, 3.2);
  ctx.fill();
  ctx.stroke();

  // --- 3. MASSIVE SCULPTED 2.5D PAINTERLY HEAD, STITCHED FANTASY HOOD & EXPRESSIVE FACE (~53% HEIGHT!) ---
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(springHeadTilt + (damageStage >= 3 ? 0.05 : 0));

    // BACK HAIR APPENDAGES (Ponytails, Twin-tails, Samurai Bun, Long Wavy, Braids, Wolf-cut — tucked away under full helmets)
    if (!hasHelmet) {
      const ponyWave =
        Math.sin(options.time * 4.2 + phaseOffset) * 3.8 +
        Math.sin(options.time * 8.4 + phaseOffset) * 1.0 +
        hairSwing;
      const ponyTip =
        Math.sin(options.time * 4.2 + phaseOffset - 0.95) * 4.8 +
        Math.sin(options.time * 8.4 + phaseOffset - 0.6) * 1.35 +
        hairSwing * 1.18;

      if ((hairId === 'default' && characterId === 'feminino') || hairId === 'f_high_ponytail') {
        const isHigh = hairId === 'f_high_ponytail';
        const ponyGrad = ctx.createRadialGradient(-30, (isHigh ? -24 : -14) + ponyWave * 0.4, 4, -34, (isHigh ? -10 : -2) + ponyTip * 0.55, 36);
        ponyGrad.addColorStop(0, hairShine);
        ponyGrad.addColorStop(0.46, hairBase);
        ponyGrad.addColorStop(0.84, hairDark);
        ponyGrad.addColorStop(1, hairDeep);
        ctx.fillStyle = ponyGrad;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (isHigh) {
          // High dynamic sleek ponytail arching from upper back crown
          ctx.moveTo(-16, -24);
          ctx.bezierCurveTo(-32, -44 + ponyWave * 0.45, -62 - Math.abs(ponyTip) * 0.14, -18 + ponyWave * 0.85, -48, 12 + ponyTip * 1.08);
          ctx.quadraticCurveTo(-36, 18 + ponyTip * 0.85, -28, 4 + ponyWave * 0.65);
          ctx.quadraticCurveTo(-24, -12 + ponyWave * 0.4, -15, -15);
        } else {
          ctx.moveTo(-20, -12);
          ctx.bezierCurveTo(-36, -34 + ponyWave * 0.52, -59 - Math.abs(ponyTip) * 0.14, -9 + ponyWave * 0.85, -45.5, 14 + ponyTip * 1.02);
          ctx.quadraticCurveTo(-36, 21 + ponyTip * 0.88, -27.5, 10.5 + ponyWave * 0.6);
          ctx.quadraticCurveTo(-21, 14 + ponyWave * 0.4, -19, -2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(isHigh ? -20 : -24, isHigh ? -22 : -8);
        ctx.quadraticCurveTo(-40, (isHigh ? -22 : -10) + ponyWave * 0.52, -43, 8 + ponyTip * 0.88);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.beginPath();
        ctx.ellipse(-34, (isHigh ? -24 : -14) + ponyWave * 0.45, 9.8, 3.0, -0.42 + ponyWave * 0.016, 0, Math.PI * 2);
        ctx.fill();

        if (isHigh) {
          // Fluttering crimson/rose ponytail ribbon tie
          ctx.fillStyle = '#f43f5e';
          ctx.strokeStyle = '#881337';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(-19, -21, 4.5, 3.2, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (hairId === 'm_samurai_bun') {
        // Classic elevated Samurai warrior topknot bun + trailing cord!
        const bunGrad = ctx.createRadialGradient(-8, -38, 2, -10, -34, 15);
        bunGrad.addColorStop(0, hairShine);
        bunGrad.addColorStop(0.5, hairBase);
        bunGrad.addColorStop(1, hairDark);
        ctx.fillStyle = bunGrad;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.4;
        // Flowing bun tail
        ctx.beginPath();
        ctx.moveTo(-10, -34);
        ctx.quadraticCurveTo(-24, -44 + ponyWave * 0.35, -34, -31 + ponyWave * 0.7);
        ctx.quadraticCurveTo(-26, -24 + ponyWave * 0.45, -13, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Rounded topknot bun sphere
        ctx.beginPath();
        ctx.ellipse(-7, -36, 9.5, 8.2, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Crimson & gold samurai cord wrap
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(-14, -32.5, 13.5, 3.8, 1.8);
        ctx.fill();
        ctx.stroke();
      } else if (hairId === 'm_long_wolf') {
        // Edgy layered wolf-cut back locks sweeping out behind neck
        const wolfG = ctx.createLinearGradient(-34, -18, -14, 28);
        wolfG.addColorStop(0, hairShine);
        wolfG.addColorStop(0.45, hairBase);
        wolfG.addColorStop(1, hairDark);
        ctx.fillStyle = wolfG;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-24, -12);
        ctx.bezierCurveTo(-38, 0 + ponyWave * 0.4, -42, 16 + ponyWave * 0.7, -35, 29 + ponyTip * 0.8);
        ctx.lineTo(-27, 21 + ponyTip * 0.5);
        ctx.lineTo(-25, 31 + ponyTip * 0.6);
        ctx.lineTo(-16, 22 + ponyWave * 0.4);
        ctx.lineTo(-12, 28 + ponyWave * 0.3);
        ctx.lineTo(-8, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (hairId === 'f_twin_tails') {
        // Far twin-tail peeking from opposite side + lush primary back twin-tail with bows!
        const drawTail = (ox: number, oy: number, dirX: number, scaleTail: number) => {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.scale(dirX * scaleTail, scaleTail);
          const tg = ctx.createRadialGradient(-16, -6, 3, -20, 12, 36);
          tg.addColorStop(0, hairShine);
          tg.addColorStop(0.45, hairBase);
          tg.addColorStop(1, hairDark);
          ctx.fillStyle = tg;
          ctx.strokeStyle = hairOutline;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.bezierCurveTo(-18, -22 + ponyWave * 0.4, -34, 4 + ponyWave * 0.8, -24, 34 + ponyTip * 0.95);
          ctx.quadraticCurveTo(-14, 40 + ponyTip * 0.75, -10, 24 + ponyWave * 0.5);
          ctx.quadraticCurveTo(-4, 28 + ponyWave * 0.4, 2, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glossy pink ribbon bow
          ctx.fillStyle = '#f43f5e';
          ctx.strokeStyle = '#881337';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(-2, -4, 5.5, 3.6, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };
        drawTail(20, -14, -1, 0.76);
        drawTail(-20, -13, 1, 1.0);
      } else if (hairId === 'f_braided_crown') {
        // Twin detailed woven braids with bow ties!
        const drawBraid = (bx: number, by: number, swayScale: number) => {
          const segs = 5;
          for (let s = 0; s < segs; s++) {
            const sy = by + s * 7.2;
            const sx = bx + Math.sin(s * 0.9) * 1.6 + ponyWave * (0.14 * s * swayScale);
            const r = 5.4 - s * 0.45;
            const bg = ctx.createRadialGradient(sx - 1.5, sy - 1.5, 0.8, sx, sy, r);
            bg.addColorStop(0, hairShine);
            bg.addColorStop(0.55, hairBase);
            bg.addColorStop(1, hairDark);
            ctx.fillStyle = bg;
            ctx.strokeStyle = hairOutline;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(sx, sy, r * 1.05, r * 0.86, s % 2 === 0 ? 0.35 : -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          // Cute golden-coral bow tie & wispy tip
          const endX = bx + ponyWave * (0.72 * swayScale);
          const endY = by + segs * 7.2;
          ctx.fillStyle = hairBase;
          ctx.strokeStyle = hairOutline;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(endX - 3, endY - 1);
          ctx.quadraticCurveTo(endX, endY + 9, endX + 3, endY - 1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#78350f';
          ctx.beginPath();
          ctx.ellipse(endX, endY - 1, 4.4, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        };
        drawBraid(21, 3, 0.7);
        drawBraid(-24, 2, 1.0);
      } else if (hairId === 'f_space_buns') {
        // Twin glossy high space-buns with decorative golden hairpins!
        const drawSpaceBun = (bx: number, by: number, r: number) => {
          const sbg = ctx.createRadialGradient(bx - 3, by - 3, 1.5, bx, by, r * 1.15);
          sbg.addColorStop(0, hairShine);
          sbg.addColorStop(0.55, hairBase);
          sbg.addColorStop(1, hairDark);
          ctx.fillStyle = sbg;
          ctx.strokeStyle = hairOutline;
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(bx, by + r * 0.48, r * 0.72, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        };
        drawSpaceBun(20, -31, 10.5);
        drawSpaceBun(-19, -31, 11.8);
      } else if (hairId === 'f_drill_twins') {
        // Twin layered spiral anime drill twintails with silk ribbons!
        const drawDrill = (ox: number, oy: number, dirX: number, sc: number) => {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.scale(dirX * sc, sc);
          for (let tier = 0; tier < 4; tier++) {
            const ty = tier * 10.5;
            const tw = 12.2 - tier * 2.1;
            const sway = ponyWave * (0.22 * (tier + 1));
            const dg = ctx.createLinearGradient(-tw, ty, tw, ty + 11);
            dg.addColorStop(0, hairShine);
            dg.addColorStop(0.5, hairBase);
            dg.addColorStop(1, hairDark);
            ctx.fillStyle = dg;
            ctx.strokeStyle = hairOutline;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(-tw + sway, ty);
            ctx.quadraticCurveTo(sway, ty + 14, tw + sway, ty + 2);
            ctx.quadraticCurveTo(sway, ty + 6, -tw + sway, ty);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          // Cute crimson-gold bow at drill base
          ctx.fillStyle = '#ec4899';
          ctx.strokeStyle = '#831843';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(0, -2, 5.8, 3.6, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };
        drawDrill(22, -10, -1, 0.78);
        drawDrill(-24, -10, 1, 1.0);
      } else if (hairId === 'm_wild_flame') {
        // Swept super-saiyan style jagged back spikes radiating behind neck
        const fg = ctx.createLinearGradient(-34, -30, -10, 18);
        fg.addColorStop(0, hairShine);
        fg.addColorStop(0.5, hairBase);
        fg.addColorStop(1, hairDark);
        ctx.fillStyle = fg;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-18, -24);
        ctx.lineTo(-38 + ponyWave * 0.3, -34);
        ctx.lineTo(-28, -14);
        ctx.lineTo(-42 + ponyWave * 0.45, -10);
        ctx.lineTo(-27, 2);
        ctx.lineTo(-36 + ponyWave * 0.5, 14);
        ctx.lineTo(-16, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // BACK HEAD LAYER: Sculpted hatless hair volume OR Spartan crest / Samurai shikoro neck-guard!
    if (hasHelmet && outfitId === 'spartan') {
      // Sweeping Spartan horsehair plume (crista) flowing majestically behind the Corinthian helmet!
      const plumeWave = Math.sin(options.time * 4.4 + phaseOffset) * 2.6 + hairSwing * 0.45;
      const plumeGrad = ctx.createLinearGradient(-34, -46, 12, -16);
      plumeGrad.addColorStop(0, activePaint ? activePaint.deep : '#7f1d1d');
      plumeGrad.addColorStop(0.45, activePaint ? activePaint.dark : '#dc2626');
      plumeGrad.addColorStop(0.85, activePaint ? activePaint.mid : '#ef4444');
      plumeGrad.addColorStop(1, activePaint ? activePaint.light : '#fca5a5');
      ctx.fillStyle = plumeGrad;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#450a0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2.0, -34.0);
      ctx.bezierCurveTo(-18.0, -52.0, -39.0, -36.0 + plumeWave * 0.4, -37.0, -6.0 + plumeWave);
      ctx.quadraticCurveTo(-30.5, 1.5 + plumeWave * 0.8, -25.0, -8.5 + plumeWave * 0.5);
      ctx.bezierCurveTo(-24.0, -24.0, -14.0, -32.0, 14.0, -34.0);
      ctx.bezierCurveTo(22.0, -45.5, 6.0, -55.0, -2.0, -34.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden crest holder spine + bristle sheen
      ctx.strokeStyle = 'rgba(254, 226, 226, 0.42)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-14.0, -41.5);
      ctx.quadraticCurveTo(-31.0, -32.0 + plumeWave * 0.35, -33.5, -10.0 + plumeWave * 0.85);
      ctx.stroke();

      // Back helmet neck skirt
      const backHelmG = ctx.createLinearGradient(-28, -24, 24, 22);
      backHelmG.addColorStop(0, activePaint ? activePaint.mid : '#d99a2e');
      backHelmG.addColorStop(0.6, activePaint ? activePaint.dark : '#8a5210');
      backHelmG.addColorStop(1, activePaint ? activePaint.deep : '#4a2505');
      ctx.fillStyle = backHelmG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#3b1c04';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-1, -1, 28.5, 27.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'samurai') {
      // Flared layered samurai Kabuto neck guard (shikoro) fanning out behind the head!
      const shikoroG = ctx.createLinearGradient(-34, -10, 14, 24);
      shikoroG.addColorStop(0, activePaint ? activePaint.mid : '#334155');
      shikoroG.addColorStop(0.5, activePaint ? activePaint.dark : '#1e293b');
      shikoroG.addColorStop(1, activePaint ? activePaint.deep : '#090d16');
      ctx.fillStyle = shikoroG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#090d16';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-24.0, -16.0);
      ctx.bezierCurveTo(-35.0, -2.0, -39.0, 14.0, -33.5, 23.5);
      ctx.quadraticCurveTo(-18.0, 26.5, -10.0, 22.0);
      ctx.lineTo(22.0, 20.0);
      ctx.bezierCurveTo(30.0, 6.0, 30.0, -20.0, 14.0, -30.0);
      ctx.bezierCurveTo(-4.0, -37.0, -22.0, -30.0, -24.0, -16.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horizontal odoshi cords on the flared shikoro neck plates
      [4.0, 11.0, 18.0].forEach((sy, idx) => {
        ctx.strokeStyle = idx === 1 ? (activePaint ? activePaint.trim : '#facc15') : (activePaint ? activePaint.light : '#ef4444');
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-34.5 + idx * 1.4, sy);
        ctx.quadraticCurveTo(-26.0, sy + 2.8, -16.0, sy + 1.0);
        ctx.stroke();
      });
    } else if (hasHelmet && outfitId === 'reaper') {
      // Back Grim Reaper shadowy hood silhouette with spectral cowl!
      const hoodBackG = ctx.createRadialGradient(-4, -18, 4, -2, -2, 36);
      hoodBackG.addColorStop(0, activePaint ? activePaint.light : '#312e81');
      hoodBackG.addColorStop(0.48, activePaint ? activePaint.mid : '#1e1b4b');
      hoodBackG.addColorStop(0.84, activePaint ? activePaint.dark : '#090d16');
      hoodBackG.addColorStop(1, activePaint ? activePaint.deep : '#020617');
      ctx.fillStyle = hoodBackG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#020617';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-29.0, 22.0);
      ctx.bezierCurveTo(-36.5, 4.0, -34.5, -22.5, -16.0, -34.5);
      ctx.bezierCurveTo(-2.0, -42.5, 16.0, -37.5, 25.5, -25.0);
      ctx.bezierCurveTo(32.5, -16.0, 32.5, 4.0, 26.5, 20.5);
      ctx.quadraticCurveTo(0, 27.0, -29.0, 22.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'paladin') {
      // Back Radiant Paladin Celestial Plume & Polished Silver-Steel Helm Shell
      const plWave = Math.sin(options.time * 4.5 + phaseOffset) * 2.4 + hairSwing * 0.4;
      const plG = ctx.createLinearGradient(-34, -46, -4, -14);
      plG.addColorStop(0, '#e0f2fe');
      plG.addColorStop(0.45, activePaint ? activePaint.mid : '#38bdf8');
      plG.addColorStop(1, activePaint ? activePaint.dark : '#0284c7');
      ctx.fillStyle = plG;
      ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-2, -33);
      ctx.bezierCurveTo(-18, -49, -38, -34 + plWave * 0.4, -34, -8 + plWave);
      ctx.quadraticCurveTo(-24, -15 + plWave * 0.5, -12, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const pShellG = ctx.createRadialGradient(-8, -14, 4, -1, -1, 30);
      pShellG.addColorStop(0, activePaint ? activePaint.light : '#f8fafc');
      pShellG.addColorStop(0.65, activePaint ? activePaint.dark : '#cbd5e1');
      pShellG.addColorStop(1, activePaint ? activePaint.deep : '#64748b');
      ctx.fillStyle = pShellG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#475569';
      ctx.beginPath();
      ctx.ellipse(-1, -1, 28.5, 27.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'dark_knight') {
      // Back Dark Knight Abyssal Obsidian Horn & Incandescent Violet Rune Glow
      const dkHornTrim = activePaint ? activePaint.trim : '#c084fc';
      const dkHornG = ctx.createLinearGradient(-32, -52, -10, -24);
      dkHornG.addColorStop(0, '#3b0764');
      dkHornG.addColorStop(0.55, activePaint ? activePaint.mid : '#1e1b4b');
      dkHornG.addColorStop(1, '#09090b');
      ctx.fillStyle = dkHornG;
      ctx.strokeStyle = dkHornTrim;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.quadraticCurveTo(-36, -45, -22, -54);
      ctx.quadraticCurveTo(-22, -38, -10, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const dkShellG = ctx.createRadialGradient(-6, -12, 4, -1, -1, 30);
      dkShellG.addColorStop(0, activePaint ? activePaint.mid : '#27272a');
      dkShellG.addColorStop(0.7, activePaint ? activePaint.deep : '#0f172a');
      dkShellG.addColorStop(1, '#020617');
      ctx.fillStyle = dkShellG;
      ctx.strokeStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(-1, -1, 28.8, 27.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'frost_titan') {
      // Back Frost Titan Jagged Glacial Ice Crown Spikes with crystalline bevels
      const frBackG = ctx.createLinearGradient(-30, -48, 28, 18);
      frBackG.addColorStop(0, '#ffffff');
      frBackG.addColorStop(0.35, activePaint ? activePaint.light : '#bae6fd');
      frBackG.addColorStop(0.75, activePaint ? activePaint.mid : '#0284c7');
      frBackG.addColorStop(1, activePaint ? activePaint.deep : '#0c4a6e');
      ctx.fillStyle = frBackG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#082f49';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-25, -14);
      ctx.lineTo(-35, -37);
      ctx.lineTo(-16, -28);
      ctx.lineTo(-14, -49);
      ctx.lineTo(2, -32);
      ctx.lineTo(18, -47);
      ctx.lineTo(22, -24);
      ctx.lineTo(29, -8);
      ctx.lineTo(24, 18);
      ctx.lineTo(-24, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-33, -35);
      ctx.lineTo(-22, -18);
      ctx.moveTo(-14, -47);
      ctx.lineTo(-10, -26);
      ctx.moveTo(17, -45);
      ctx.lineTo(14, -24);
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'dragon_plate') {
      // Back Dragon Plate Swept Golden-Crimson Ribbed Dragon Horn
      const drHornG = ctx.createLinearGradient(-38, -54, -8, -22);
      drHornG.addColorStop(0, '#fef08a');
      drHornG.addColorStop(0.5, activePaint ? activePaint.trim : '#facc15');
      drHornG.addColorStop(1, '#b45309');
      ctx.fillStyle = drHornG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#78350f';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.bezierCurveTo(-30, -34, -42, -46, -36, -55);
      ctx.bezierCurveTo(-30, -40, -18, -32, -6, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ribbed horn grooves
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-22, -31);
      ctx.lineTo(-17, -34);
      ctx.moveTo(-29, -38);
      ctx.lineTo(-24, -41);
      ctx.stroke();

      const drShellG = ctx.createRadialGradient(-8, -12, 4, -1, -1, 30);
      drShellG.addColorStop(0, activePaint ? activePaint.mid : '#b91c1c');
      drShellG.addColorStop(0.7, activePaint ? activePaint.dark : '#7f1d1d');
      drShellG.addColorStop(1, '#450a0a');
      ctx.fillStyle = drShellG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#450a0a';
      ctx.beginPath();
      ctx.ellipse(-1, -1, 28.5, 27.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'mecha_exo') {
      // Back Mecha Exo Swept Stabilizer Antenna Fin + Titanium Dome
      const mcTrim = activePaint ? activePaint.trim : '#22d3ee';
      ctx.fillStyle = activePaint ? activePaint.mid : '#64748b';
      ctx.strokeStyle = mcTrim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.lineTo(-32, -46);
      ctx.lineTo(-22, -43);
      ctx.lineTo(-10, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const mcShellG = ctx.createRadialGradient(-8, -14, 4, -1, -1, 30);
      mcShellG.addColorStop(0, activePaint ? activePaint.light : '#94a3b8');
      mcShellG.addColorStop(0.65, activePaint ? activePaint.dark : '#334155');
      mcShellG.addColorStop(1, '#0f172a');
      ctx.fillStyle = mcShellG;
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(-1, -1, 29, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'astronaut') {
      // Back Pressurized White Space Helmet Bubble + EVA Oxygen Backpack Rim
      ctx.fillStyle = activePaint ? activePaint.mid : '#f97316';
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-34, 4, 14, 24, 4);
      ctx.fill();
      ctx.stroke();

      const astroBackG = ctx.createRadialGradient(-4, -14, 6, 0, 0, 34);
      astroBackG.addColorStop(0, '#ffffff');
      astroBackG.addColorStop(0.7, '#e2e8f0');
      astroBackG.addColorStop(1, '#94a3b8');
      ctx.fillStyle = astroBackG;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -2, 31.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hasHelmet && outfitId === 'pharaoh') {
      // Back Striped Gold & Lapis Nemes Pharaoh Headdress Lappets
      const nemesG = ctx.createLinearGradient(-32, -26, 28, 28);
      nemesG.addColorStop(0, activePaint ? activePaint.light : '#fef08a');
      nemesG.addColorStop(0.5, activePaint ? activePaint.mid : '#eab308');
      nemesG.addColorStop(1, activePaint ? activePaint.dark : '#b45309');
      ctx.fillStyle = nemesG;
      ctx.strokeStyle = activePaint ? activePaint.edge : '#713f12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.bezierCurveTo(-40, -14, -40, 14, -30, 30);
      ctx.lineTo(-16, 26);
      ctx.lineTo(24, 24);
      ctx.bezierCurveTo(34, 12, 36, -14, 22, -28);
      ctx.quadraticCurveTo(0, -38, -26, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Royal lapis lazuli horizontal stripes on BOTH Nemes lappet sides
      ctx.strokeStyle = activePaint ? activePaint.trim : '#0284c7';
      ctx.lineWidth = 2.6;
      [-10, -2, 6, 14, 22].forEach((ny) => {
        ctx.beginPath();
        ctx.moveTo(-36 + Math.abs(ny) * 0.2, ny);
        ctx.lineTo(-22, ny + 1);
        ctx.stroke();
      });
      [-10, -2, 6, 14].forEach((ny) => {
        ctx.beginPath();
        ctx.moveTo(21, ny + 1);
        ctx.lineTo(32 - Math.abs(ny) * 0.22, ny);
        ctx.stroke();
      });
    } else {
      // Flowing crimson headband tails trailing behind the head for Ninja outfit!
      if (outfitId === 'ninja') {
        const tailWave = Math.sin(options.time * 5.2 + phaseOffset) * 3.0 + hairSwing * 0.48;
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-22.0, -14.0);
        ctx.quadraticCurveTo(-36.0, -17.5 + tailWave * 0.45, -45.5, -7.5 + tailWave);
        ctx.lineTo(-40.5, -3.0 + tailWave * 0.85);
        ctx.quadraticCurveTo(-32.5, -11.5 + tailWave * 0.35, -20.5, -9.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // HATLESS BACK HAIR CROWN (harmonized with painted hair color & custom hairstyle silhouette!)
      const backHairG = ctx.createRadialGradient(-4, -18, 4, -2, -2, 34);
      backHairG.addColorStop(0, hairShine);
      backHairG.addColorStop(0.45, hairBase);
      backHairG.addColorStop(0.86, hairDark);
      backHairG.addColorStop(1, hairDeep);
      ctx.fillStyle = backHairG;
      ctx.strokeStyle = hairOutline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (hairId === 'f_chanel_bob') {
        // Rounded sleek Chanel bob curving inward neatly at chin height
        ctx.moveTo(-28.5, 19.5);
        ctx.bezierCurveTo(-33.5, 4.0, -31.5, -19.0, -18.0, -28.0);
        ctx.bezierCurveTo(-5.5, -35.8, 12.0, -34.8, 22.5, -24.8);
        ctx.bezierCurveTo(30.5, -17.0, 31.5, 2.0, 27.5, 17.5);
        ctx.quadraticCurveTo(14.0, 26.5, -16.0, 26.5);
        ctx.quadraticCurveTo(-26.0, 25.0, -28.5, 19.5);
      } else if (hairId === 'm_undercut') {
        // Clean closely tapered undercut back dome
        ctx.moveTo(-24.0, 6.0);
        ctx.bezierCurveTo(-28.5, -3.5, -29.0, -18.5, -17.0, -27.5);
        ctx.bezierCurveTo(-5.5, -35.5, 12.5, -34.5, 22.0, -25.0);
        ctx.bezierCurveTo(28.5, -18.0, 28.5, -5.0, 25.5, 6.0);
        ctx.quadraticCurveTo(12.0, 17.0, -13.0, 17.0);
        ctx.quadraticCurveTo(-22.0, 14.0, -24.0, 6.0);
      } else if (characterId === 'masculino') {
        // Handsome full sculpted back hair dome + subtle dynamic nape tufts
        ctx.moveTo(-25.8, 12.0);
        ctx.bezierCurveTo(-30.5, 0.5, -30.5, -18.5, -18.0, -27.5);
        ctx.bezierCurveTo(-6.5, -35.5, 11.5, -34.5, 22.0, -25.0);
        ctx.bezierCurveTo(29.8, -17.5, 30.2, -3.5, 26.8, 9.5);
        ctx.quadraticCurveTo(14.0, 22.0, -14.0, 22.0);
        ctx.quadraticCurveTo(-24.5, 19.5, -25.8, 12.0);
      } else {
        // Feminino full lush hair volume behind head & framing shoulders
        ctx.moveTo(-27.2, 16.5);
        ctx.bezierCurveTo(-31.8, 2.0, -31.0, -18.5, -18.0, -28.0);
        ctx.bezierCurveTo(-5.5, -35.8, 12.0, -34.8, 22.5, -24.8);
        ctx.bezierCurveTo(29.5, -17.5, 30.2, -2.0, 26.5, 11.5);
        ctx.quadraticCurveTo(12.0, 23.0, -16.0, 23.0);
        ctx.quadraticCurveTo(-25.5, 22.0, -27.2, 16.5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute hair tie ribbon holding Feminino's default flowing ponytail
      if (characterId === 'feminino' && hairId === 'default') {
        ctx.fillStyle = theme.hairTie;
        ctx.strokeStyle = P_EDGE.hair;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(-26.2, -13.0, 3.6, 5.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

  // Sculpted expressive ear peeking from side of hood/hair
  const earG = ctx.createRadialGradient(-24.0, 2.2, 1.0, -24.8, 4.5, 7.4);
  earG.addColorStop(0, '#ffebd6');
  earG.addColorStop(0.54, palette.skin);
  earG.addColorStop(1, '#ad6840');
  ctx.fillStyle = earG;
  ctx.strokeStyle = P_EDGE.skin;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(-24.5, 4.2, 5.6, 7.2, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138, 74, 42, 0.58)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.arc(-24.2, 4.5, 2.8, 0.7, 3.8);
  ctx.stroke();
  // --- ANIMATED EARRINGS AT EARLOBE (10 custom animated styles with smooth pendulum/flutter/glint motion!) ---
  if (earringId !== 'none') {
    const tE = options.time * 4.2 + phaseOffset;
    const earSwing =
      Math.sin(tE) * 0.24 +
      Math.sin(tE * 2.1 - 0.7) * 0.08 +
      Math.max(-0.48, Math.min(0.48, hairSwing * 0.055));
    const earSparkle = 0.5 + 0.5 * Math.sin(options.time * 6.5 + phaseOffset);

    ctx.save();
    ctx.translate(-24.0, 10.6);
    ctx.rotate(earSwing);

    // Small gold/silver clasp stud anchoring earring to earlobe
    ctx.fillStyle = earringId === 'silver_cross' || earringId === 'crystal_drop' || earringId === 'cyber_neon' || earringId === 'pearl_chain'
      ? '#e2e8f0'
      : '#fde047';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (earringId === 'gold_hoop') {
      // Sculpted swinging 18k golden hoop with animated shimmer
      const hoopG = ctx.createLinearGradient(-4, 0, 4, 9);
      hoopG.addColorStop(0, '#fef08a');
      hoopG.addColorStop(0.5, '#eab308');
      hoopG.addColorStop(1, '#a16207');
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 4.5, 4.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = hoopG;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 4.5, 4.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${0.55 + earSparkle * 0.45})`;
      ctx.beginPath();
      ctx.arc(2.5, 2.8, 1.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'silver_cross') {
      // Articulated swinging silver gothic cross with ruby heart
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 1.0);
      ctx.lineTo(0, 3.2);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, 3.2);
      ctx.rotate(Math.sin(tE - 0.65) * 0.14);
      const crossG = ctx.createLinearGradient(-3, 0, 3, 10);
      crossG.addColorStop(0, '#f8fafc');
      crossG.addColorStop(0.55, '#cbd5e1');
      crossG.addColorStop(1, '#475569');
      ctx.fillStyle = crossG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(-1.35, 0, 2.7, 9.6, 0.9);
      ctx.roundRect(-3.8, 2.2, 7.6, 2.5, 0.9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 3.45, 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'crystal_drop') {
      // Sparkling faceted glacial teardrop diamond with pulsing halo
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 1.0);
      ctx.lineTo(0, 3.0);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, 3.0);
      ctx.rotate(Math.sin(tE - 0.5) * 0.16);
      const crysG = ctx.createLinearGradient(-3, 0, 3, 9.5);
      crysG.addColorStop(0, '#ffffff');
      crysG.addColorStop(0.4, '#38bdf8');
      crysG.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = crysG;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(3.6, 4.6);
      ctx.lineTo(0, 9.8);
      ctx.lineTo(-3.6, 4.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Internal diamond facet + twinkle star
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, 1.0);
      ctx.lineTo(1.5, 4.6);
      ctx.lineTo(0, 8.6);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${0.45 + earSparkle * 0.55})`;
      ctx.beginPath();
      ctx.arc(1.1, 3.2, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'ruby_flame') {
      // Living flickering ruby-fire teardrop with dancing flame tongues
      const flicker = Math.sin(options.time * 11.5 + phaseOffset) * 1.15;
      const flameG = ctx.createRadialGradient(0, 6.5, 0.8, 0, 5.5, 6.8);
      flameG.addColorStop(0, '#fef08a');
      flameG.addColorStop(0.42, '#f97316');
      flameG.addColorStop(0.85, '#dc2626');
      flameG.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = flameG;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, 1.0);
      ctx.bezierCurveTo(4.2, 3.5, 4.6, 7.8, 0.8 + flicker * 0.45, 11.4);
      ctx.quadraticCurveTo(0, 9.2, -1.0 + flicker * 0.35, 10.6);
      ctx.bezierCurveTo(-4.6, 7.6, -4.0, 3.5, 0, 1.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing core ember
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(0, 5.6, 1.45, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'moon_star') {
      // Golden crescent moon with dangling swaying mini star!
      const moonG = ctx.createLinearGradient(-4, 1, 4, 10);
      moonG.addColorStop(0, '#fef9c3');
      moonG.addColorStop(0.6, '#facc15');
      moonG.addColorStop(1, '#b45309');
      ctx.fillStyle = moonG;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, 5.2, 4.2, 0.55, Math.PI * 2 - 0.55, false);
      ctx.arc(1.9, 4.8, 3.1, Math.PI * 2 - 0.85, 0.85, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dangling swaying star below moon
      ctx.save();
      ctx.translate(-0.6, 9.8);
      ctx.rotate(Math.sin(tE - 1.0) * 0.35);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 2.6 : 1.15;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (earringId === 'dragon_fang') {
      // Curved ivory dragon fang wrapped in forged golden claw collar
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(-2.3, 1.0, 4.6, 2.5, 1.0);
      ctx.fill();
      ctx.stroke();
      const fangG = ctx.createLinearGradient(-2, 3, 3, 12);
      fangG.addColorStop(0, '#ffffff');
      fangG.addColorStop(0.55, '#fef3c7');
      fangG.addColorStop(1, '#d6d3d1');
      ctx.fillStyle = fangG;
      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-2.1, 3.3);
      ctx.quadraticCurveTo(-2.8, 8.2, 2.2, 12.2);
      ctx.quadraticCurveTo(0.8, 7.6, 2.1, 3.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (earringId === 'cyber_neon') {
      // Rotating holographic neon cyan/magenta energy ring + pulsing core!
      const spin = options.time * 4.5 + phaseOffset;
      ctx.save();
      ctx.translate(0, 6.2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 4.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 4.3, spin, spin + Math.PI * 1.15);
      ctx.stroke();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 4.3, spin + Math.PI, spin + Math.PI * 2.1);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 1.35 + earSparkle * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'pearl_chain') {
      // Three-link cascading luminous pearl chain with sequential wave lag!
      const p1x = Math.sin(tE - 0.3) * 0.7;
      const p2x = Math.sin(tE - 0.85) * 1.5;
      const p3x = Math.sin(tE - 1.45) * 2.4;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(0, 1.2);
      ctx.lineTo(p1x, 4.2);
      ctx.lineTo(p2x, 7.8);
      ctx.lineTo(p3x, 11.4);
      ctx.stroke();
      [
        { x: p1x, y: 4.2, r: 1.75 },
        { x: p2x, y: 7.8, r: 2.05 },
        { x: p3x, y: 11.4, r: 2.45 },
      ].forEach((p) => {
        const pg = ctx.createRadialGradient(p.x - 0.6, p.y - 0.6, 0.3, p.x, p.y, p.r);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.65, '#f1f5f9');
        pg.addColorStop(1, '#94a3b8');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (earringId === 'lightning_bolt') {
      // Crackling electric gold-cyan lightning bolt with micro-jitter spark!
      const zap = Math.sin(options.time * 18.0 + phaseOffset) * 0.55;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0.8, 1.2);
      ctx.lineTo(-2.8, 6.2);
      ctx.lineTo(0.2, 6.2);
      ctx.lineTo(-1.4 + zap * 0.4, 12.2);
      ctx.lineTo(3.2, 5.2);
      ctx.lineTo(0.4, 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (earSparkle > 0.58) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-3.4, 7.6);
        ctx.lineTo(-1.6, 9.2);
        ctx.moveTo(2.8, 3.8);
        ctx.lineTo(4.2, 5.6);
        ctx.stroke();
      }
    } else if (earringId === 'shadow_feather') {
      // Fluttering obsidian-violet crow feather earring with glowing amethyst rachis!
      const flutter = Math.sin(tE * 1.4 - 0.5) * 0.22;
      ctx.save();
      ctx.translate(0, 1.6);
      ctx.rotate(flutter);
      const sfG = ctx.createLinearGradient(-3, 0, 3, 12);
      sfG.addColorStop(0, '#1e1b4b');
      sfG.addColorStop(0.55, '#581c87');
      sfG.addColorStop(1, '#c084fc');
      ctx.fillStyle = sfG;
      ctx.strokeStyle = '#090414';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(3.8, 3.2, 3.4, 8.6, 0.2, 12.0);
      ctx.bezierCurveTo(-3.4, 8.8, -3.6, 3.2, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 0.8);
      ctx.quadraticCurveTo(0.5, 6.0, 0.1, 11.0);
      ctx.stroke();
      ctx.restore();
    } else if (earringId === 'emerald_gem') {
      // Faceted hexagonal emerald jewel drop with gold bezel & sparkle
      const eg = ctx.createLinearGradient(-3, 2, 3, 10);
      eg.addColorStop(0, '#6ee7b7');
      eg.addColorStop(0.5, '#10b981');
      eg.addColorStop(1, '#065f46');
      ctx.fillStyle = eg;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(0, 1.6);
      ctx.lineTo(3.4, 4.4);
      ctx.lineTo(3.4, 8.2);
      ctx.lineTo(0, 10.8);
      ctx.lineTo(-3.4, 8.2);
      ctx.lineTo(-3.4, 4.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${0.5 + earSparkle * 0.5})`;
      ctx.beginPath();
      ctx.arc(-1.1, 4.6, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'heart_ruby') {
      // Pulsing glossy ruby heart earring
      const hp = 1 + Math.sin(tE * 2.1) * 0.08;
      ctx.save();
      ctx.translate(0, 6.2);
      ctx.scale(hp, hp);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, 3.6);
      ctx.bezierCurveTo(4.6, 0.8, 4.4, -3.4, 1.8, -3.4);
      ctx.bezierCurveTo(0.6, -3.4, 0, -2.0, 0, -1.6);
      ctx.bezierCurveTo(0, -2.0, -0.6, -3.4, -1.8, -3.4);
      ctx.bezierCurveTo(-4.4, -3.4, -4.6, 0.8, 0, 3.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(-1.5, -1.3, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'skull_silver') {
      // Mini metallic silver skull charm
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 5.2, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-1.8, 7.2, 3.6, 2.2);
      ctx.strokeRect(-1.8, 7.2, 3.6, 2.2);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-1.2, 5.0, 0.9, 0, Math.PI * 2);
      ctx.arc(1.2, 5.0, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'sakura_blossom') {
      // Rotating 5-petal pink cherry blossom earring with golden center
      ctx.save();
      ctx.translate(0, 6.2);
      ctx.rotate(Math.sin(tE * 1.2) * 0.25);
      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.fillStyle = '#f9a8d4';
        ctx.strokeStyle = '#db2777';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.ellipse(0, -2.6, 1.65, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'mini_sword') {
      // Gleaming miniature knight sword dangling from earlobe!
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, 12.2);
      ctx.lineTo(1.5, 4.4);
      ctx.lineTo(-1.5, 4.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden hilt & crossguard
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.fillRect(-3.4, 3.4, 6.8, 1.5);
      ctx.strokeRect(-3.4, 3.4, 6.8, 1.5);
      ctx.fillRect(-0.9, 1.4, 1.8, 2.0);
    } else if (earringId === 'golden_crown_ear') {
      // Miniature royal gold crown charm with ruby jewel
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3.6, 8.2);
      ctx.lineTo(-4.0, 3.6);
      ctx.lineTo(-1.6, 5.6);
      ctx.lineTo(0, 2.6);
      ctx.lineTo(1.6, 5.6);
      ctx.lineTo(4.0, 3.6);
      ctx.lineTo(3.6, 8.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 6.4, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'sun_emblem') {
      // Spinning radiant sun medallion
      ctx.save();
      ctx.translate(0, 6.4);
      ctx.rotate(tE * 0.65);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.25;
      for (let r = 0; r < 8; r++) {
        const a = (r * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 2.5, Math.sin(a) * 2.5);
        ctx.lineTo(Math.cos(a) * 4.7, Math.sin(a) * 4.7);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (earringId === 'ice_snowflake') {
      // Shimmering 6-point glacial snowflake charm
      ctx.save();
      ctx.translate(0, 6.4);
      ctx.rotate(-tE * 0.5);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.2;
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 4.4, Math.sin(a) * 4.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (earringId === 'diamond_stud') {
      // Sparkling royal cut pure diamond stud with star glint
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, 1.4);
      ctx.lineTo(3.6, 5.2);
      ctx.lineTo(0, 9.2);
      ctx.lineTo(-3.6, 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-0.8, 4.2, 1.1 + earSparkle * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (earringId === 'angel_wing_ear') {
      // Delicate fluttering white-gold celestial wing charm
      const wf = Math.sin(tE * 1.8) * 0.2;
      ctx.save();
      ctx.translate(0, 2.0);
      ctx.rotate(wf);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-5.2, 2.4, -4.4, 9.2);
      ctx.quadraticCurveTo(-1.8, 7.6, -1.0, 10.6);
      ctx.quadraticCurveTo(2.4, 6.8, 1.8, 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  } else if (characterId === 'feminino') {
    // Subtle classic gold stud-hoop on Feminino when no custom earring is selected
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.arc(-24.0, 11.2, 2.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-22.5, 10.2, 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  // SCULPTED PAINTERLY 2.5D HERO FACE (smooth, even warm skin shading without pale patches)
  const faceGrad = ctx.createRadialGradient(8.0, -3.5, 4.0, 2.0, 2.5, 35.0);
  faceGrad.addColorStop(0, '#fbd7b4');
  faceGrad.addColorStop(0.58, palette.skin);
  faceGrad.addColorStop(0.86, '#dfa074');
  faceGrad.addColorStop(1, '#be794f');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = P_EDGE.skin;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  if (characterId === 'masculino') {
    // Rugged sculpted heroic adventurer jaw & strong cheek silhouette
    ctx.moveTo(0, -24.8);
    ctx.bezierCurveTo(17.5, -24.8, 27.2, -14.0, 26.8, -0.5);
    ctx.bezierCurveTo(27.8, 7.5, 26.2, 16.5, 18.8, 22.0);
    ctx.bezierCurveTo(13.5, 25.8, 6.2, 26.4, -1.5, 25.4);
    ctx.bezierCurveTo(-15.0, 23.8, -24.8, 15.8, -25.4, 1.5);
    ctx.bezierCurveTo(-25.8, -13.2, -16.8, -24.8, 0, -24.8);
  } else {
    // Sculpted charismatic heroine cheek & refined tapered chin
    ctx.moveTo(0, -24.5);
    ctx.bezierCurveTo(17.2, -24.5, 26.6, -13.5, 26.4, 0.5);
    ctx.bezierCurveTo(26.6, 11.2, 21.8, 20.5, 12.5, 24.4);
    ctx.bezierCurveTo(6.0, 26.2, -2.5, 25.6, -10.5, 22.8);
    ctx.bezierCurveTo(-20.2, 19.2, -25.2, 11.8, -25.2, 0.8);
    ctx.bezierCurveTo(-25.2, -13.0, -16.5, -24.5, 0, -24.5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clipped painterly volumetric face lighting: hood cast shadow, sculpted cheekbone warmth, luminous front rim
  ctx.save();
  ctx.clip();

  // Deep warm ambient shadow cast by helmet brow or sculpted hair fringe over forehead
  const hoodCast = ctx.createLinearGradient(0, -26, 0, -7);
  hoodCast.addColorStop(0, hasHelmet ? 'rgba(58, 22, 8, 0.58)' : 'rgba(58, 22, 8, 0.25)');
  hoodCast.addColorStop(0.65, hasHelmet ? 'rgba(72, 30, 12, 0.22)' : 'rgba(72, 30, 12, 0.08)');
  hoodCast.addColorStop(1, 'rgba(72, 30, 12, 0)');
  ctx.fillStyle = hoodCast;
  ctx.fillRect(-30, -28, 62, 22);

  // Soft warm core shadow along back jaw & chin underside
  const jawShade = ctx.createRadialGradient(-18, 17, 2, -15, 16, 24);
  jawShade.addColorStop(0, 'rgba(138, 68, 36, 0.34)');
  jawShade.addColorStop(1, 'rgba(138, 68, 36, 0)');
  ctx.fillStyle = jawShade;
  ctx.beginPath();
  ctx.arc(-15, 16, 24, 0, Math.PI * 2);
  ctx.fill();

  // Warm painterly subsurface cheek blush (intensifies softly when happy or woozy!)
  const blushBoost = isHappy ? 1.25 : isDizzy ? 1.15 : damageStage >= 2 ? 0.45 : 0.82;
  const drawPainterlyBlush = (bx: number, by: number, rx: number, ry: number) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, blushBoost);
    const bg = ctx.createRadialGradient(bx, by, 0.5, bx, by, rx);
    bg.addColorStop(
      0,
      isHappy
        ? 'rgba(244, 102, 108, 0.58)'
        : characterId === 'masculino'
        ? 'rgba(224, 108, 62, 0.44)'
        : 'rgba(238, 94, 92, 0.52)'
    );
    bg.addColorStop(1, 'rgba(224, 108, 62, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawPainterlyBlush(-4.5, 10.2, 7.2, 4.4);
  drawPainterlyBlush(20.5, 9.8, 6.2, 3.8);

  // Stage 2 & 3: Rich painterly multi-tone cheek & black-eye bruises BEFORE eyes
  if (damageStage >= 2) {
    const cheekBruiseG = ctx.createRadialGradient(-7.5, 11.2, 1.2, -7.5, 11.2, 7.6);
    cheekBruiseG.addColorStop(
      0,
      damageStage >= 3 ? 'rgba(88, 22, 128, 0.56)' : 'rgba(112, 32, 158, 0.36)'
    );
    cheekBruiseG.addColorStop(0.6, 'rgba(162, 46, 98, 0.24)');
    cheekBruiseG.addColorStop(1, 'rgba(162, 46, 98, 0)');
    ctx.fillStyle = cheekBruiseG;
    ctx.beginPath();
    ctx.ellipse(-7.5, 11.2, 7.8, 5.0, -0.25, 0, Math.PI * 2);
    ctx.fill();

    if (damageStage >= 3) {
      const eyeBruiseG = ctx.createRadialGradient(17.2, 0.8, 1.5, 17.2, 0.8, 9.6);
      eyeBruiseG.addColorStop(0, 'rgba(62, 16, 98, 0.64)');
      eyeBruiseG.addColorStop(0.55, 'rgba(128, 30, 108, 0.38)');
      eyeBruiseG.addColorStop(0.85, 'rgba(180, 120, 48, 0.2)');
      eyeBruiseG.addColorStop(1, 'rgba(76, 20, 118, 0)');
      ctx.fillStyle = eyeBruiseG;
      ctx.beginPath();
      ctx.ellipse(17.2, 0.8, 9.5, 9.2, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (isHurt) {
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.16 + hurtNorm * 0.18).toFixed(3)})`;
    ctx.fillRect(-30, -30, 62, 62);
  }
  if (isFrozen) {
    // Pale icy-blue frost skin tint + chilly nose/cheek frostbite glow
    ctx.fillStyle = 'rgba(125, 211, 252, 0.36)';
    ctx.fillRect(-30, -30, 62, 62);
    const coldNoseG = ctx.createRadialGradient(11.5, 6.2, 0.6, 11.5, 6.2, 7.5);
    coldNoseG.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
    coldNoseG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = coldNoseG;
    ctx.beginPath();
    ctx.arc(11.5, 6.2, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore(); // End clipped face shading

  // --- EXPRESSIVE SCULPTED 2.5D FANTASY EYES, BROWS, STYLIZED NOSE & MOUTH ---
  ctx.strokeStyle = P_EDGE.hair;
  ctx.lineWidth = 2.0;
  const isAlarmed = Boolean(options.isDead && !options.deathHidden && !isFrozen);
  const isThrowingShout = throwProg > 0.28 && !isHurt && !isDizzy && !isHappy && !isFrozen && !isAlarmed;
  const isPowerChargeFace = isFocused && aimPower > 0.55 && !isFrozen && !isAlarmed;

  if (isAlarmed) {
    // STARTLED / PANICKED EXPRESSION right before tombstone impact or gift-wrap!
    const panicJitterX = Math.sin(options.time * 46) * 0.65;
    const panicJitterY = Math.cos(options.time * 52) * 0.55;
    [
      { ex: 1.8, ey: 0.0, rx: 6.2, ry: 7.0 },
      { ex: 17.2, ey: -0.2, rx: 5.8, ry: 6.6 },
    ].forEach(({ ex, ey, rx, ry }) => {
      ctx.fillStyle = '#fffdf9';
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny shocked pupils staring straight up!
      ctx.fillStyle = '#1b0f0a';
      ctx.beginPath();
      ctx.arc(ex + 0.6 + panicJitterX, ey - 2.3 + panicJitterY, 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.4, ey - 3.3, 0.85, 0, Math.PI * 2);
      ctx.fill();
    });

    // High shocked eyebrows
    ctx.strokeStyle = P_EDGE.hair;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4.6, -9.2);
    ctx.quadraticCurveTo(1.8, -14.2, 7.6, -10.2);
    ctx.moveTo(11.8, -10.2);
    ctx.quadraticCurveTo(17.4, -14.2, 23.2, -9.2);
    ctx.stroke();

    // Trembling wide-open "O" gasp mouth!
    const gaspPulse = 1 + Math.sin(options.time * 34) * 0.1;
    const gaspG = ctx.createLinearGradient(6, 10, 15, 22);
    gaspG.addColorStop(0, '#9f1d2c');
    gaspG.addColorStop(1, '#4c0519');
    ctx.fillStyle = gaspG;
    ctx.strokeStyle = P_EDGE.crimson;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(10.6, 15.8, 4.8 * gaspPulse, 5.6 * gaspPulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(10.6, 19.0, 2.6, 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isDizzy) {
    // Pure expressive woozy face: soft eye sockets + animated swirling spirals + bobbing asymmetrical brows + wavy tongue mouth
    const dizzyBob = Math.sin(options.time * 6.5);
    [1.8, 17.0].forEach((ex, idx) => {
      ctx.fillStyle = '#fff9f0';
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(ex, 0.2, 5.8, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = P_EDGE.hair;
      ctx.lineWidth = 1.85;
      const spinDir = idx === 0 ? 1 : -1;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.2; a += 0.28) {
        const r = a * 0.42;
        const sx = ex + Math.cos(a * spinDir + options.time * 9.5 * spinDir) * r;
        const sy = 0.2 + Math.sin(a * spinDir + options.time * 9.5 * spinDir) * r;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    });

    // Asymmetrical woozy bobbing eyebrows
    ctx.strokeStyle = P_EDGE.hair;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4.2, -7.8 + dizzyBob * 1.1);
    ctx.quadraticCurveTo(1.8, -11.4 - dizzyBob * 0.8, 7.6, -7.4);
    ctx.moveTo(11.8, -8.2 - dizzyBob * 0.9);
    ctx.quadraticCurveTo(17.4, -10.8 + dizzyBob * 1.0, 22.8, -6.6);
    ctx.stroke();

    // Wavy dizzy mouth + gently bobbing cute woozy tongue
    const mouthWave = Math.sin(options.time * 7.8) * 0.9;
    ctx.strokeStyle = P_EDGE.skin;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(4.0, 15.2);
    ctx.quadraticCurveTo(8.5, 12.2 + mouthWave, 12.5, 15.2);
    ctx.quadraticCurveTo(16.2, 18.2 - mouthWave, 19.2, 15.2);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.strokeStyle = P_EDGE.crimson;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(14.6, 17.5 + mouthWave * 0.45, 2.7, 3.1, 0.2 + mouthWave * 0.08, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else if (isFrozen) {
    // FREEZING EXPRESSION — wide startled shivering eyes, frosty brows, chattering teeth & hanging nose icicle!
    const chatter = Math.sin(options.time * 42) * 1.05;
    const pupilJitX = Math.sin(options.time * 36) * 0.65;
    const pupilJitY = Math.cos(options.time * 44) * 0.5;

    // Wide startled eyes with icy sclera & shrunken trembling pupils
    [
      { ex: 1.8, ey: 0.4, rx: 5.4, ry: 6.0 },
      { ex: 17.0, ey: 0.2, rx: 5.0, ry: 5.8 },
    ].forEach(({ ex, ey, rx, ry }) => {
      ctx.fillStyle = '#f0f9ff';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny terrified shivering iris + pupil
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(ex + 0.6 + pupilJitX, ey + pupilJitY, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 0.6 + pupilJitX, ey + pupilJitY, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.5, ey - 1.4, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Raised worried shivering eyebrows with frost tips
    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4.2, -5.8);
    ctx.quadraticCurveTo(0.8, -10.0, 6.2, -7.8);
    ctx.moveTo(12.2, -7.8);
    ctx.quadraticCurveTo(17.4, -10.0, 22.0, -5.8);
    ctx.stroke();
    // Frost snow dusting on brows
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-2.8, -7.4);
    ctx.lineTo(4.6, -9.2);
    ctx.moveTo(13.6, -9.2);
    ctx.lineTo(20.6, -7.4);
    ctx.stroke();

    // Chattering frozen teeth mouth (rapid vertical shiver + icy-blue lips!)
    ctx.save();
    ctx.translate(0, chatter * 0.55);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(3.6, 11.4, 13.6, 6.4, 2.8);
    ctx.fill();
    ctx.stroke();
    // Chattering horizontal teeth bite line & vertical tooth dividers
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(4.2, 14.6);
    ctx.lineTo(16.6, 14.6);
    ctx.moveTo(7.4, 11.8);
    ctx.lineTo(7.4, 17.4);
    ctx.moveTo(10.4, 11.8);
    ctx.lineTo(10.4, 17.4);
    ctx.moveTo(13.4, 11.8);
    ctx.lineTo(13.4, 17.4);
    ctx.stroke();
    ctx.restore();

    // Cute tiny translucent icicle hanging from nose tip!
    ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(11.2, 6.8);
    ctx.lineTo(13.6, 6.8);
    ctx.lineTo(12.2, 12.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isHurt) {
    // Expressive clenched > < wince eyes with dynamic impact squash + tense furrowed brows
    const winceSqueeze = 0.85 + hurtNorm * 0.28;
    const winceJitter = Math.sin(options.time * 48) * hurtNorm * 0.65;
    ctx.lineWidth = 2.45;
    ctx.beginPath();
    ctx.moveTo(-3.2, -4.4 * winceSqueeze + winceJitter);
    ctx.lineTo(5.4, 0.5);
    ctx.lineTo(-3.2, 4.8 * winceSqueeze - winceJitter);
    ctx.moveTo(21.6, -4.4 * winceSqueeze - winceJitter);
    ctx.lineTo(13.0, 0.5);
    ctx.lineTo(21.6, 4.8 * winceSqueeze + winceJitter);
    ctx.stroke();

    // Furrowed pinched wince eyebrows
    ctx.strokeStyle = P_EDGE.hair;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-4.0, -8.4 + hurtNorm * 0.8);
    ctx.lineTo(5.8, -4.8 + hurtNorm * 0.9);
    ctx.moveTo(22.4, -8.4 + hurtNorm * 0.8);
    ctx.lineTo(12.6, -4.8 + hurtNorm * 0.9);
    ctx.stroke();

    // Expressive dynamic grimace mouth with upper teeth & tongue
    const mouthG = ctx.createLinearGradient(6, 11, 15, 21);
    mouthG.addColorStop(0, '#9f1d2c');
    mouthG.addColorStop(1, '#580d18');
    ctx.fillStyle = mouthG;
    ctx.strokeStyle = P_EDGE.crimson;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(10.6, 15.6, 5.2 + hurtNorm * 0.9, 4.4 + hurtNorm * 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crisp top teeth rim
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.roundRect(6.5, 11.2 - hurtNorm * 0.5, 8.2, 2.3, 1.0);
    ctx.fill();
    // Soft pink tongue inside
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(10.6, 18.2 + hurtNorm * 0.6, 3.1, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isHappy) {
    // Joyful curved laughing eyes & beaming smile (calm proud stance, no arms-up jump)
    const joyBounce = Math.sin(options.time * 5.2) * 0.5;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(2.0, 2.0 - joyBounce * 0.4, 5.8, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17.0, 2.0 - joyBounce * 0.4, 5.6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    // Cute feminine lash flicks on laughing eyes
    if (characterId === 'feminino') {
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-3.4, 0.2 - joyBounce * 0.4);
      ctx.lineTo(-5.8, -1.6 - joyBounce * 0.4);
      ctx.moveTo(22.2, 0.2 - joyBounce * 0.4);
      ctx.lineTo(24.4, -1.6 - joyBounce * 0.4);
      ctx.stroke();
    }

    // Raised cheerful eyebrows bobbing happily
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(2.0, -5.6 - joyBounce * 0.9, 5.2, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17.0, -5.6 - joyBounce * 0.9, 5.0, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Big beaming animated laugh smile with pearly teeth & warm tongue
    const laughOpen = 6.8 + joyBounce * 0.85;
    ctx.fillStyle = '#9f1d2c';
    ctx.strokeStyle = P_EDGE.crimson;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(10.2, 12.4, laughOpen, 0.04 * Math.PI, 0.96 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.roundRect(4.6, 12.4, 11.2, 2.7, 1.0);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(10.2, 16.8 + joyBounce * 0.55, 3.7, 1.75, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // CONTINUOUS FLUID EYES, EYEBROWS & MOUTH (blinking preserves eyebrows & current mouth seamlessly!)
    const gazeX = Math.max(-1, Math.min(1, options.lookTargetX ?? 0.8)) * 1.75;
    const gazeY = Math.max(-1, Math.min(1, options.lookTargetY ?? 0)) * 1.55;

    // Continuous intensity blends (0..1) so face morphs fluidly instead of popping!
    const aimSquint = Math.max(0, Math.min(1, aimPower));
    const shoutBell = isThrowingShout ? Math.sin(Math.min(1, (throwProg - 0.28) / 0.72) * Math.PI) : 0;
    const browIntensity = Math.max(
      aimSquint,
      shoutBell * 0.95,
      damageStage >= 3 ? 0.9 : damageStage === 2 ? 0.65 : 0
    );

    // Helper to draw a clean 5-point star centered at (sx, sy)
    const drawStarShape = (sx: number, sy: number, outerR: number, innerR: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
        const px = sx + Math.cos(a) * rad;
        const py = sy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // Helper to draw a sculpted heart centered at (hx, hy)
    const drawHeartShape = (hx: number, hy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(hx, hy + r * 0.88);
      ctx.bezierCurveTo(hx - r * 1.18, hy + r * 0.16, hx - r * 1.12, hy - r * 0.88, hx, hy - r * 0.28);
      ctx.bezierCurveTo(hx + r * 1.12, hy - r * 0.88, hx + r * 1.18, hy + r * 0.16, hx, hy + r * 0.88);
      ctx.closePath();
    };

    // Helper to draw a 4-point diamond sparkle
    const drawFourPointSparkle = (sx: number, sy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx + r * 0.18, sy - r * 0.18, sx + r, sy);
      ctx.quadraticCurveTo(sx + r * 0.18, sy + r * 0.18, sx, sy + r);
      ctx.quadraticCurveTo(sx - r * 0.18, sy + r * 0.18, sx - r, sy);
      ctx.quadraticCurveTo(sx - r * 0.18, sy - r * 0.18, sx, sy - r);
      ctx.closePath();
    };

    if (eyesId === 'sleepy') {
      // 6 - OLHOS DORMINDO: relaxed closed sleeping eyelids + animated floating "Zzz"
      const snoreBreath = Math.sin(options.time * 2.6 + phaseOffset) * 0.55;
      // Soft sleepy eyelid shade
      ctx.fillStyle = 'rgba(139, 92, 72, 0.22)';
      ctx.beginPath();
      ctx.ellipse(1.8, 0.8, 6.2, 4.4, 0, 0, Math.PI * 2);
      ctx.ellipse(17.2, 0.8, 5.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Heavy curved closed sleeping lids (dip downward peacefully)
      ctx.strokeStyle = P_EDGE.hair;
      ctx.lineWidth = characterId === 'feminino' ? 2.55 : 2.35;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4.0, 0.4 + snoreBreath * 0.3);
      ctx.quadraticCurveTo(1.8, 5.4 + snoreBreath * 0.4, 7.6, 0.6 + snoreBreath * 0.3);
      ctx.moveTo(11.8, 0.6 + snoreBreath * 0.3);
      ctx.quadraticCurveTo(17.2, 5.4 + snoreBreath * 0.4, 22.4, 0.4 + snoreBreath * 0.3);
      ctx.stroke();

      // Relaxed upper lid crease + cute lashes
      ctx.strokeStyle = 'rgba(72, 34, 16, 0.45)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-2.6, -2.2);
      ctx.quadraticCurveTo(1.8, -0.4, 6.2, -2.0);
      ctx.moveTo(13.0, -2.0);
      ctx.quadraticCurveTo(17.2, -0.4, 21.0, -2.2);
      ctx.stroke();

      if (characterId === 'feminino') {
        ctx.strokeStyle = P_EDGE.hair;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(-3.8, 0.8);
        ctx.lineTo(-6.2, 2.2);
        ctx.moveTo(22.2, 0.8);
        ctx.lineTo(24.4, 2.2);
        ctx.stroke();
      }

      // Animated floating Z z z particles drifting gently up from the face
      const zSeeds = [0, 0.34, 0.68];
      zSeeds.forEach((offset, idx) => {
        const cycle = (options.time * 0.42 + offset + phaseOffset * 0.1) % 1;
        const zx = 22.5 + idx * 3.8 + Math.sin(cycle * Math.PI * 2) * 2.2;
        const zy = -6.0 - cycle * 19.5;
        const alpha = Math.sin(cycle * Math.PI);
        const fontSize = (7.2 + idx * 2.1) * (0.78 + cycle * 0.34);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(0.95, alpha));
        ctx.font = `900 ${fontSize.toFixed(1)}px "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#1e1b4b';
        ctx.fillStyle = '#bae6fd';
        ctx.strokeText('Z', zx, zy);
        ctx.fillText('Z', zx, zy);
        ctx.restore();
      });
    } else if (options.isBlinking) {
      // Smooth closed curved eyelids (keeps brows & mouth below intact!)
      ctx.strokeStyle = P_EDGE.hair;
      ctx.lineWidth = characterId === 'feminino' ? 2.4 : 2.15;
      ctx.beginPath();
      ctx.moveTo(-3.6, 1.6);
      ctx.quadraticCurveTo(1.8, 4.6, 7.2, 1.6);
      ctx.moveTo(12.2, 1.6);
      ctx.quadraticCurveTo(17.2, 4.6, 22.0, 1.6);
      ctx.stroke();
      if (characterId === 'feminino') {
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-3.6, 1.6);
        ctx.lineTo(-6.2, 0.2);
        ctx.moveTo(22.0, 1.6);
        ctx.lineTo(24.4, 0.2);
        ctx.stroke();
      }
    } else {
      // Rich sculpted eyes adapted to the player's equipped EyeStyleId
      const eyePalette =
        eyesId === 'pretty'
          ? {
              top: characterId === 'masculino' ? '#2563eb' : '#7c3aed',
              mid: characterId === 'masculino' ? '#38bdf8' : '#ec4899',
              bot: characterId === 'masculino' ? '#bae6fd' : '#fbcfe8',
              ring: characterId === 'masculino' ? '#1e3a8a' : '#4c1d95',
              glow:
                characterId === 'masculino'
                  ? 'rgba(186, 230, 253, 0.85)'
                  : 'rgba(251, 207, 232, 0.88)',
            }
          : eyesId === 'sparkling'
          ? {
              top: '#0284c7',
              mid: '#38bdf8',
              bot: '#e0f2fe',
              ring: '#0c4a6e',
              glow: 'rgba(224, 242, 254, 0.92)',
            }
          : eyesId === 'star'
          ? {
              top: '#312e81',
              mid: '#4f46e5',
              bot: '#a855f7',
              ring: '#1e1b4b',
              glow: 'rgba(253, 224, 71, 0.85)',
            }
          : eyesId === 'cat_slit'
          ? {
              top: '#047857',
              mid: '#10b981',
              bot: '#bef264',
              ring: '#064e3b',
              glow: 'rgba(190, 242, 100, 0.88)',
            }
          : eyesId === 'galaxy'
          ? {
              top: '#1e1b4b',
              mid: '#7c3aed',
              bot: '#38bdf8',
              ring: '#0f172a',
              glow: 'rgba(240, 171, 252, 0.9)',
            }
          : eyesId === 'ice_crystal'
          ? {
              top: '#0369a1',
              mid: '#38bdf8',
              bot: '#e0f2fe',
              ring: '#082f49',
              glow: 'rgba(224, 242, 254, 0.95)',
            }
          : eyesId === 'crimson_sharingan'
          ? {
              top: '#991b1b',
              mid: '#dc2626',
              bot: '#f87171',
              ring: '#450a0a',
              glow: 'rgba(254, 202, 202, 0.72)',
            }
          : eyesId === 'angry_fierce'
          ? {
              top: '#b91c1c',
              mid: '#f97316',
              bot: '#fde047',
              ring: '#450a0a',
              glow: 'rgba(254, 240, 138, 0.85)',
            }
          : {
              top: characterId === 'masculino' ? '#9a4a0c' : '#0f5c5c',
              mid: characterId === 'masculino' ? '#e59a1e' : '#14b8a6',
              bot: characterId === 'masculino' ? '#fde047' : '#99f6e4',
              ring: characterId === 'masculino' ? '#4a2104' : '#083333',
              glow:
                characterId === 'masculino'
                  ? 'rgba(254, 240, 138, 0.56)'
                  : 'rgba(153, 246, 228, 0.62)',
            };

      const squintFactor = 1.0 - aimSquint * 0.22 - shoutBell * 0.14;
      const pupilScale = 1.0 - aimSquint * 0.18 - shoutBell * 0.1;

      const drawClosedWinkEye = (cx: number, cy: number, rx: number) => {
        ctx.strokeStyle = P_EDGE.hair;
        ctx.lineWidth = characterId === 'feminino' ? 2.8 : 2.55;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - rx * 0.92, cy + 1.6);
        ctx.quadraticCurveTo(cx, cy - 4.4, cx + rx * 0.92, cy + 1.4);
        ctx.stroke();

        // Subtle rosy cheek accent & cute outer lash flick on the winking eye
        ctx.strokeStyle = P_EDGE.hair;
        ctx.lineWidth = 1.85;
        ctx.beginPath();
        ctx.moveTo(cx + rx * 0.84, cy + 0.8);
        ctx.lineTo(cx + rx * 1.18, cy - 1.1);
        if (characterId === 'feminino') {
          ctx.moveTo(cx + rx * 0.72, cy - 0.6);
          ctx.lineTo(cx + rx * 1.12, cy - 2.9);
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(244, 114, 182, 0.24)';
        ctx.beginPath();
        ctx.ellipse(cx + 0.5, cy + 5.2, 4.2, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawSculptedEye = (
        cx: number,
        cy: number,
        rx: number,
        ry: number,
        tilt: number,
        eyeIdx: 0 | 1
      ) => {
        // 10 - UM FECHADO E OUTRO ABERTO: front/right eye is charmingly closed in a wink
        if (eyesId === 'wink' && eyeIdx === 1) {
          drawClosedWinkEye(cx, cy, rx);
          return;
        }

        // OLHOS FELIZES (both eyes joyfully curved upward arcs ^ ^ with rosy blush!)
        if (eyesId === 'happy_arc') {
          drawClosedWinkEye(cx, cy, rx);
          return;
        }

        // OLHOS CYBER VISOR (sleek glowing neon cyan holographic cybernetic lens!)
        if (eyesId === 'cyber_visor') {
          const effRy = ry * 0.72 * squintFactor;
          const scan = Math.sin(options.time * 8 + eyeIdx * 1.5) * 1.4;
          ctx.fillStyle = '#082f49';
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.roundRect(cx - rx * 1.05, cy - effRy, rx * 2.1, effRy * 2, 2.6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#67e8f9';
          ctx.fillRect(cx - rx * 0.75, cy - 1.1 + scan * 0.5, rx * 1.5, 2.2);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(cx + gazeX * 0.6, cy, 1.4, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        // OLHOS ESPIRAL HIPNOSE (animated swirling hypnotic rings!)
        if (eyesId === 'spiral_hypno') {
          const r = Math.min(rx, ry) * 0.98;
          ctx.fillStyle = '#faf5ff';
          ctx.strokeStyle = '#3b0764';
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(options.time * 5.2 * (eyeIdx === 0 ? 1 : -1));
          ctx.strokeStyle = '#7e22ce';
          ctx.lineWidth = 1.55;
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 4.2; a += 0.3) {
            const sr = (a / (Math.PI * 4.2)) * (r * 0.86);
            const sx = Math.cos(a) * sr;
            const sy = Math.sin(a) * sr;
            if (a === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          ctx.restore();
          return;
        }

        // OLHOS DINHEIRO ($ — gleaming emerald-gold cash eyes!)
        if (eyesId === 'money_eyes') {
          const r = Math.min(rx, ry) * 1.0;
          const mg = ctx.createRadialGradient(cx - 1, cy - 1, 0.5, cx, cy, r);
          mg.addColorStop(0, '#fef08a');
          mg.addColorStop(0.55, '#22c55e');
          mg.addColorStop(1, '#14532d');
          ctx.fillStyle = mg;
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fef9c3';
          ctx.font = `900 ${Math.round(r * 1.55)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('$', cx + gazeX * 0.3, cy + 0.6);
          return;
        }

        // 1 - OLHOS REDONDO TODO BRANCO COM CONTORNOS PRETO
        if (eyesId === 'white_round') {
          const roundR = Math.min(rx, ry) * 0.98;
          const whiteG = ctx.createRadialGradient(
            cx - roundR * 0.22,
            cy - roundR * 0.25,
            0.5,
            cx,
            cy,
            roundR
          );
          whiteG.addColorStop(0, '#ffffff');
          whiteG.addColorStop(0.76, '#f8fafc');
          whiteG.addColorStop(1, '#e2e8f0');
          ctx.fillStyle = whiteG;
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 2.45;
          ctx.beginPath();
          ctx.arc(cx, cy, roundR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          return;
        }

        // 8 - OLHOS NEGROS (fully pitch-black abyssal eyes with sleek glossy highlight)
        if (eyesId === 'black') {
          const effRy = ry * squintFactor;
          const voidG = ctx.createRadialGradient(
            cx - rx * 0.2,
            cy - effRy * 0.2,
            0.6,
            cx,
            cy,
            Math.max(rx, effRy) * 1.05
          );
          voidG.addColorStop(0, '#1e293b');
          voidG.addColorStop(0.32, '#090d16');
          voidG.addColorStop(1, '#02040a');
          ctx.fillStyle = voidG;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 1.85;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, effRy, tilt, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Subtle glossy wet dark specular rim + tiny crisp glint
          ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
          ctx.beginPath();
          ctx.ellipse(cx - rx * 0.3, cy - effRy * 0.32, rx * 0.24, effRy * 0.16, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(167, 139, 250, 0.26)';
          ctx.beginPath();
          ctx.ellipse(cx + rx * 0.22, cy + effRy * 0.34, rx * 0.32, effRy * 0.14, 0.2, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        // 4 - OLHOS PUXADOS / OLHOS FEROZES
        const isSlanted = eyesId === 'slanted' || eyesId === 'angry_fierce';
        const effRx = isSlanted ? rx * 1.08 : eyesId === 'pretty' ? rx * 1.06 : rx;
        const effRy = (isSlanted ? ry * 0.66 : eyesId === 'pretty' ? ry * 1.12 : ry) * squintFactor;
        const effTilt =
          eyesId === 'angry_fierce'
            ? eyeIdx === 0
              ? 0.28
              : -0.28
            : isSlanted
            ? eyeIdx === 0
              ? 0.22
              : -0.22
            : tilt;

        // 2 - OLHOS DE FOGO: animated blazing ember aura behind eye
        if (eyesId === 'fire') {
          const flicker = Math.sin(options.time * 16 + eyeIdx * 2.1 + phaseOffset);
          const fireAura = ctx.createRadialGradient(cx, cy, 1.5, cx, cy, effRx * 1.65);
          fireAura.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
          fireAura.addColorStop(0.6, 'rgba(239, 68, 68, 0.22)');
          fireAura.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = fireAura;
          ctx.beginPath();
          ctx.arc(cx, cy, effRx * 1.65, 0, Math.PI * 2);
          ctx.fill();

          // Flickering outer corner flame tongue
          const dir = eyeIdx === 0 ? -1 : 1;
          ctx.save();
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(cx + dir * effRx * 0.72, cy - 0.5);
          ctx.quadraticCurveTo(
            cx + dir * (effRx + 3.8 + flicker * 1.1),
            cy - 4.8 - flicker * 1.4,
            cx + dir * (effRx + 5.8 + flicker * 1.6),
            cy - 8.4 - Math.abs(flicker) * 2.2
          );
          ctx.quadraticCurveTo(
            cx + dir * (effRx + 0.8),
            cy - 5.2,
            cx + dir * effRx * 0.32,
            cy - effRy * 0.75
          );
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(cx + dir * effRx * 0.65, cy - 1.0);
          ctx.quadraticCurveTo(
            cx + dir * (effRx + 2.4 + flicker * 0.8),
            cy - 4.0 - flicker,
            cx + dir * (effRx + 3.4 + flicker),
            cy - 6.0 - Math.abs(flicker) * 1.4
          );
          ctx.quadraticCurveTo(
            cx + dir * (effRx + 0.4),
            cy - 3.6,
            cx + dir * effRx * 0.4,
            cy - effRy * 0.5
          );
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Soft lower-lid recessed skin crease (lifts gently when squinting!)
        ctx.strokeStyle = 'rgba(148, 82, 46, 0.52)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy + 1.4 - aimSquint * 0.45,
          effRx + 0.8,
          effRy * 0.92,
          effTilt,
          0.18 * Math.PI,
          0.84 * Math.PI
        );
        ctx.stroke();

        // Sclera (warm ivory normally, fiery dark-ember for Fire, soft blush for In Love)
        const scleraG = ctx.createLinearGradient(cx, cy - effRy, cx, cy + effRy);
        if (eyesId === 'fire') {
          scleraG.addColorStop(0, '#450a0a');
          scleraG.addColorStop(0.45, '#991b1b');
          scleraG.addColorStop(1, '#dc2626');
        } else if (eyesId === 'in_love') {
          scleraG.addColorStop(0, '#ffe4e6');
          scleraG.addColorStop(0.5, '#fff5f7');
          scleraG.addColorStop(1, '#fecdd3');
        } else {
          scleraG.addColorStop(0, '#e8d8c4');
          scleraG.addColorStop(0.32, '#fffdf9');
          scleraG.addColorStop(1, '#f7ece0');
        }
        ctx.fillStyle = scleraG;
        ctx.strokeStyle = eyesId === 'fire' ? '#450a0a' : P_EDGE.skin;
        ctx.lineWidth = isSlanted ? 1.55 : 1.35;
        ctx.beginPath();
        ctx.ellipse(cx, cy, effRx, effRy, effTilt, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, effRx - 0.45, effRy - 0.45, effTilt, 0, Math.PI * 2);
        ctx.clip();

        const ix = cx + gazeX * (isSlanted ? 0.85 : 1);
        const iy = cy + gazeY * squintFactor * (isSlanted ? 0.65 : 1);

        if (eyesId === 'fire') {
          // Blazing molten fire iris + flickering incandescent flame core
          const pulse = 1 + Math.sin(options.time * 18 + eyeIdx * 1.7) * 0.08;
          const fireIrisG = ctx.createRadialGradient(ix, iy + 0.5, 0.4, ix, iy, effRx * 0.78);
          fireIrisG.addColorStop(0, '#ffffff');
          fireIrisG.addColorStop(0.28, '#fef08a');
          fireIrisG.addColorStop(0.62, '#f97316');
          fireIrisG.addColorStop(1, '#b91c1c');
          ctx.fillStyle = fireIrisG;
          ctx.beginPath();
          ctx.ellipse(ix, iy, effRx * 0.72 * pulse, effRy * 0.84 * pulse, 0, 0, Math.PI * 2);
          ctx.fill();

          // Sharp white-gold flame spark inside center
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath();
          ctx.moveTo(ix, iy - effRy * 0.52 * pulse);
          ctx.quadraticCurveTo(ix + effRx * 0.28, iy + 0.2, ix, iy + effRy * 0.35);
          ctx.quadraticCurveTo(ix - effRx * 0.28, iy + 0.2, ix, iy - effRy * 0.52 * pulse);
          ctx.fill();
        } else if (eyesId === 'in_love') {
          // 5 - OLHOS APAIXONADOS: vibrant pulsing ruby-pink heart filling the iris!
          const heartPulse = 1 + Math.sin(options.time * 6.5 + eyeIdx * 0.8 + phaseOffset) * 0.1;
          const hr = Math.min(effRx, effRy) * 0.78 * heartPulse;
          const heartG = ctx.createLinearGradient(ix, iy - hr, ix, iy + hr);
          heartG.addColorStop(0, '#ff4d79');
          heartG.addColorStop(0.55, '#e11d48');
          heartG.addColorStop(1, '#9f1239');
          ctx.fillStyle = heartG;
          ctx.strokeStyle = '#881337';
          ctx.lineWidth = 0.9;
          drawHeartShape(ix, iy + 0.2, hr);
          ctx.fill();
          ctx.stroke();

          // Glossy white heart specular gleam
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ix - hr * 0.34, iy - hr * 0.26, hr * 0.24, hr * 0.16, -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ix + hr * 0.3, iy + hr * 0.12, hr * 0.12, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Painted multi-stop jewel iris (Default, Sparkling, Slanted, Star, Pretty, Wink)
          const irisScaleX = eyesId === 'pretty' ? 0.76 : isSlanted ? 0.58 : 0.68;
          const irisScaleY = eyesId === 'pretty' ? 0.86 : isSlanted ? 0.88 : 0.78;
          const irisG = ctx.createLinearGradient(ix, iy - effRy * 0.82, ix, iy + effRy * 0.86);
          if (eyesId === 'rainbow') {
            const hueShift = (options.time * 90) % 360;
            irisG.addColorStop(0, `hsl(${hueShift}, 95%, 56%)`);
            irisG.addColorStop(0.35, `hsl(${(hueShift + 90) % 360}, 95%, 56%)`);
            irisG.addColorStop(0.7, `hsl(${(hueShift + 190) % 360}, 95%, 56%)`);
            irisG.addColorStop(1, `hsl(${(hueShift + 280) % 360}, 95%, 62%)`);
          } else {
            irisG.addColorStop(0, eyePalette.ring);
            irisG.addColorStop(0.24, eyePalette.top);
            irisG.addColorStop(0.58, eyePalette.mid);
            irisG.addColorStop(1, eyePalette.bot);
          }
          ctx.fillStyle = irisG;
          ctx.strokeStyle = eyesId === 'rainbow' ? '#312e81' : eyePalette.ring;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(ix, iy + 0.18, effRx * irisScaleX, effRy * irisScaleY, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Subtle luminous inner iris fiber ring
          ctx.strokeStyle = eyePalette.glow;
          ctx.lineWidth = eyesId === 'sparkling' || eyesId === 'pretty' ? 1.05 : 0.75;
          ctx.beginPath();
          ctx.ellipse(
            ix,
            iy + 0.35,
            effRx * (irisScaleX * 0.76),
            effRy * (irisScaleY * 0.74),
            0,
            0.12 * Math.PI,
            0.88 * Math.PI
          );
          ctx.stroke();

          const px = ix + gazeX * 0.1;
          const py = iy + gazeY * 0.1;

          if (eyesId === 'star') {
            // 7 - OLHOS COM ESTRELA: glowing golden 5-point star centered in cosmic iris!
            const starPulse = 1 + Math.sin(options.time * 5.8 + eyeIdx + phaseOffset) * 0.08;
            const starRot = Math.sin(options.time * 1.8 + eyeIdx) * 0.18;
            const starOuter = Math.min(effRx, effRy) * 0.58 * starPulse;
            const starG = ctx.createRadialGradient(px, py, 0.2, px, py, starOuter);
            starG.addColorStop(0, '#ffffff');
            starG.addColorStop(0.42, '#fef08a');
            starG.addColorStop(1, '#f59e0b');
            ctx.fillStyle = starG;
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 0.75;
            drawStarShape(px, py, starOuter, starOuter * 0.44, starRot);
            ctx.fill();
            ctx.stroke();

            // Tiny twinkling stardust dots around star
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.arc(ix - effRx * 0.34, iy - effRy * 0.34, 0.9, 0, Math.PI * 2);
            ctx.arc(ix + effRx * 0.34, iy + effRy * 0.3, 0.8, 0, Math.PI * 2);
            ctx.fill();
          } else if (eyesId === 'cat_slit') {
            // Sharp vertical feline slit pupil
            ctx.fillStyle = '#052e16';
            ctx.beginPath();
            ctx.ellipse(px, py, effRx * 0.13, effRy * 0.68, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (eyesId === 'crimson_sharingan') {
            // Crimson Sharingan: dark ring + center pupil + 3 orbiting tomoe dots!
            const ringR = Math.min(effRx, effRy) * 0.45;
            ctx.strokeStyle = '#09090b';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(px, py, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.arc(px, py, ringR * 0.38, 0, Math.PI * 2);
            ctx.fill();
            const rotS = options.time * 2.4;
            for (let t = 0; t < 3; t++) {
              const a = rotS + (t * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.arc(px + Math.cos(a) * ringR, py + Math.sin(a) * ringR, 1.05, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (eyesId === 'ice_crystal') {
            // Crystalline pale frost pupil + glowing snowflake cross
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.05;
            for (let k = 0; k < 3; k++) {
              const a = (k * Math.PI) / 3 + options.time * 0.4;
              ctx.beginPath();
              ctx.moveTo(px - Math.cos(a) * 2.6, py - Math.sin(a) * 2.6);
              ctx.lineTo(px + Math.cos(a) * 2.6, py + Math.sin(a) * 2.6);
              ctx.stroke();
            }
          } else if (eyesId === 'galaxy') {
            // Cosmic nebula vortex pupil + stardust specks
            ctx.fillStyle = '#090418';
            ctx.beginPath();
            ctx.arc(px, py, effRx * 0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(px - 2.0, py - 1.6, 0.9, 0, Math.PI * 2);
            ctx.arc(px + 2.2, py + 1.2, 0.8, 0, Math.PI * 2);
            ctx.arc(px - 1.0, py + 2.4, 0.7, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Classic / Pretty / Sparkling / Slanted / Rainbow / Angry sculpted pupil
            ctx.fillStyle = '#180c08';
            ctx.beginPath();
            ctx.ellipse(
              px,
              py,
              effRx * (isSlanted ? 0.25 : 0.34) * pupilScale,
              effRy * (isSlanted ? 0.48 : 0.42) * pupilScale,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          // Soft upper eyelid cast shadow across sclera & iris
          const lidShadowG = ctx.createLinearGradient(cx, cy - effRy, cx, cy - effRy * 0.15);
          lidShadowG.addColorStop(0, 'rgba(54, 24, 10, 0.32)');
          lidShadowG.addColorStop(1, 'rgba(54, 24, 10, 0)');
          ctx.fillStyle = lidShadowG;
          ctx.fillRect(
            cx - effRx - 1,
            cy - effRy - 1,
            effRx * 2 + 2,
            effRy * (0.68 + aimSquint * 0.16)
          );

          // Luminous lower-iris jewel crescent glow
          ctx.fillStyle = eyePalette.glow;
          ctx.beginPath();
          ctx.ellipse(ix, iy + effRy * 0.44, effRx * 0.5, effRy * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();

          // Catchlights & special sparkle layers
          const catchPulse = 1 + Math.sin(options.time * 4.5 + phaseOffset) * 0.06;
          if (eyesId === 'sparkling') {
            // 3 - OLHOS BRILHANTES: intense multi-glint diamond sparkles + shimmering radiance
            const glintPulse = 0.85 + Math.sin(options.time * 9.5 + eyeIdx * 1.9 + phaseOffset) * 0.25;
            ctx.fillStyle = '#ffffff';
            drawFourPointSparkle(ix - effRx * 0.22, iy - effRy * 0.22, effRx * 0.42 * glintPulse);
            ctx.fill();
            drawFourPointSparkle(ix + effRx * 0.26, iy + effRy * 0.24, effRx * 0.26 * (1.2 - glintPulse * 0.25));
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ix + effRx * 0.22, iy - effRy * 0.32, effRx * 0.14, 0, Math.PI * 2);
            ctx.arc(ix - effRx * 0.28, iy + effRy * 0.3, effRx * 0.11, 0, Math.PI * 2);
            ctx.fill();
          } else if (eyesId === 'pretty') {
            // 9 - OLHOS BONITOS: lush glossy triple anime catchlights + pastel shimmer ring
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(
              ix - effRx * 0.27,
              iy - effRy * 0.3,
              effRx * 0.34 * catchPulse,
              effRy * 0.28 * catchPulse,
              -0.3,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ix + effRx * 0.26, iy + effRy * 0.28, effRx * 0.17, 0, Math.PI * 2);
            ctx.arc(ix + effRx * 0.24, iy - effRy * 0.26, effRx * 0.11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            drawFourPointSparkle(ix - effRx * 0.18, iy + effRy * 0.3, effRx * 0.18);
            ctx.fill();
          } else {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(
              ix - effRx * 0.25,
              iy - effRy * 0.27,
              effRx * 0.3 * catchPulse,
              effRy * 0.25 * catchPulse,
              -0.28,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ix + effRx * 0.24, iy + effRy * 0.25, effRx * 0.145, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.beginPath();
            ctx.arc(ix + effRx * 0.18, iy - effRy * 0.32, effRx * 0.08, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // Sculpted tapered dark-umber upper lash contour + subtle lower-lash accent
        ctx.strokeStyle = eyesId === 'fire' ? '#450a0a' : P_EDGE.hair;
        ctx.lineWidth =
          eyesId === 'pretty'
            ? 2.85
            : isSlanted
            ? 2.7
            : characterId === 'feminino'
            ? 2.65
            : 2.3;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 0.35, effRx + 0.45, effRy, effTilt, Math.PI * 1.04, Math.PI * 1.96);
        ctx.stroke();

        // Sharp winged eyeliner flick on Slanted & Pretty eyes
        if (isSlanted) {
          const dir = eyeIdx === 0 ? -1 : 1;
          ctx.strokeStyle = P_EDGE.hair;
          ctx.lineWidth = 2.25;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + dir * (effRx - 0.4), cy - 0.8);
          ctx.lineTo(cx + dir * (effRx + 3.2), cy - 3.6);
          ctx.stroke();
        } else if (eyesId === 'pretty') {
          const dir = eyeIdx === 0 ? -1 : 1;
          ctx.strokeStyle = P_EDGE.hair;
          ctx.lineWidth = 2.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + dir * (effRx - 0.3), cy - 2.4);
          ctx.quadraticCurveTo(cx + dir * (effRx + 2.4), cy - 4.4, cx + dir * (effRx + 3.8), cy - 6.0);
          ctx.moveTo(cx + dir * (effRx + 0.1), cy - 0.7);
          ctx.quadraticCurveTo(cx + dir * (effRx + 2.0), cy - 1.9, cx + dir * (effRx + 3.1), cy - 3.0);
          ctx.stroke();
        }

        // Sparkling outer light twinkle hovering just outside the eye
        if (eyesId === 'sparkling') {
          const tw = 0.7 + Math.sin(options.time * 7.5 + eyeIdx * 2.4) * 0.35;
          ctx.fillStyle = '#e0f2fe';
          drawFourPointSparkle(
            cx + (eyeIdx === 0 ? -effRx - 1.4 : effRx + 1.4),
            cy - effRy * 0.65,
            2.4 * tw
          );
          ctx.fill();
        }

        ctx.strokeStyle = 'rgba(62, 26, 12, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.3, effRx * 0.88, effRy * 0.96, effTilt, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      };

      const eyeRy = characterId === 'masculino' ? 5.65 : 6.5;
      drawSculptedEye(1.6, 0.4, 6.1, eyeRy, characterId === 'masculino' ? 0.08 : -0.04, 0);
      drawSculptedEye(17.4, 0.4, 5.5, eyeRy - 0.2, characterId === 'masculino' ? -0.08 : 0.04, 1);

      if (
        characterId === 'feminino' &&
        eyesId !== 'white_round' &&
        eyesId !== 'pretty' &&
        eyesId !== 'happy_arc' &&
        eyesId !== 'cyber_visor'
      ) {
        ctx.strokeStyle = P_EDGE.hair;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-4.1, -2.8 + aimSquint * 0.7);
        ctx.quadraticCurveTo(-6.9, -4.5 + aimSquint * 0.5, -8.3, -6.1 + aimSquint * 0.4);
        ctx.moveTo(-3.6, -1.2 + aimSquint * 0.5);
        ctx.quadraticCurveTo(-5.8, -2.2 + aimSquint * 0.4, -7.0, -3.3 + aimSquint * 0.3);
        if (eyesId !== 'wink') {
          ctx.moveTo(22.5, -2.8 + aimSquint * 0.7);
          ctx.quadraticCurveTo(24.9, -4.3 + aimSquint * 0.5, 25.9, -5.8 + aimSquint * 0.4);
        }
        ctx.stroke();
      }

      // Swollen half-lidded tired eyelid on bruised eye at critical HP (Stage 3)
      if (damageStage >= 3) {
        ctx.fillStyle = palette.skin;
        ctx.strokeStyle = P_EDGE.skin;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.rect(11.4, -6.2, 11.8, 5.8);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(11.4, -0.4);
        ctx.quadraticCurveTo(17.3, 0.9, 23.2, -0.6);
        ctx.stroke();
      }
    }

    // CONTINUOUSLY INTERPOLATED SCULPTED 3D EYEBROWS (harmonized with custom hairstyle color!)
    const browGrad = ctx.createLinearGradient(0, -10, 0, -4);
    browGrad.addColorStop(0, hairShine);
    browGrad.addColorStop(0.55, hairBase);
    browGrad.addColorStop(1, hairDark);
    ctx.fillStyle = browGrad;
    ctx.strokeStyle = hairOutline;
    ctx.lineWidth = 1.1;

    const browThick = characterId === 'masculino' ? 3.5 : 2.3;
    const readyLift = (1 - browIntensity) * (ready * 1.05 + breath * 0.3);
    const browDrop = browIntensity * 1.25 + (damageStage >= 3 ? 0.65 : 0);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // Left (back) sculpted brow — smoothly blends from confident arch to fierce determined slant
    const lbOutY = lerp(-7.4 - readyLift, -8.5 + browDrop, browIntensity);
    const lbMidY = lerp(-10.4 - readyLift, -7.8 + browDrop * 0.5, browIntensity);
    const lbInY = lerp(-6.8 - readyLift, -4.0 + browDrop, browIntensity);
    const lbBotMidY = lerp(-7.8 - readyLift, -5.2 + browDrop * 0.5, browIntensity);
    const lbBotOutY = lerp(-5.2 - readyLift, -5.6 + browDrop, browIntensity);

    ctx.beginPath();
    ctx.moveTo(lerp(-4.4, -4.8, browIntensity), lbOutY);
    ctx.quadraticCurveTo(2.0, lbMidY, lerp(8.0, 8.2, browIntensity), lbInY);
    ctx.lineTo(lerp(7.2, 7.4, browIntensity), lbInY + browThick);
    ctx.quadraticCurveTo(1.7, lbBotMidY, lerp(-4.0, -4.6, browIntensity), lbBotOutY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right (front) sculpted brow
    const rbOutY = lerp(-7.2 - readyLift, -8.2 + browDrop, browIntensity);
    const rbMidY = lerp(-10.2 - readyLift, -7.6 + browDrop * 0.5, browIntensity);
    const rbInY = lerp(-6.8 - readyLift, -4.0 + browDrop, browIntensity);
    const rbBotMidY = lerp(-7.6 - readyLift, -5.2 + browDrop * 0.5, browIntensity);
    const rbBotOutY = lerp(-5.0 - readyLift, -5.4 + browDrop, browIntensity);

    ctx.beginPath();
    ctx.moveTo(lerp(23.2, 23.4, browIntensity), rbOutY);
    ctx.quadraticCurveTo(17.5, rbMidY, lerp(12.2, 11.8, browIntensity), rbInY);
    ctx.lineTo(lerp(12.8, 12.5, browIntensity), rbInY + browThick);
    ctx.quadraticCurveTo(17.7, rbBotMidY, lerp(22.8, 23.0, browIntensity), rbBotOutY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle painterly skin furrow crease between brows during intense focus/shout (pure facial anatomy)
    if (browIntensity > 0.55) {
      ctx.strokeStyle = `rgba(118, 56, 26, ${((browIntensity - 0.55) * 1.1).toFixed(3)})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(9.4, -5.4 + browDrop * 0.4);
      ctx.lineTo(9.1, -2.4 + browDrop * 0.4);
      ctx.moveTo(11.2, -5.2 + browDrop * 0.4);
      ctx.lineTo(11.4, -2.5 + browDrop * 0.4);
      ctx.stroke();
    }

    // Expressive animated sculpted mouth (battle shout -> high-charge grit -> critical grit -> hurt frown -> confident smirk)
    if (isThrowingShout) {
      // Energetic organic bell-curve battle-shout mouth right on throw release!
      const shoutG = ctx.createLinearGradient(5, 11, 16, 20);
      shoutG.addColorStop(0, '#881326');
      shoutG.addColorStop(1, '#4c0519');
      ctx.fillStyle = shoutG;
      ctx.strokeStyle = P_EDGE.crimson;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.ellipse(10.6, 14.8 + shoutBell * 0.35, 4.8 + shoutBell * 1.6, 2.8 + shoutBell * 3.1, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.roundRect(6.5, 11.8 - shoutBell * 0.85, 8.2, 2.1, 0.9);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(10.6, 16.6 + shoutBell * 1.35, 3.2 + shoutBell * 0.4, 1.3 + shoutBell * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (damageStage >= 3) {
      // Gritted resilient teeth with subtle exhausted breathing jaw motion + small lip nick
      const pantY = breath * 0.42;
      ctx.fillStyle = '#fff9ee';
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.roundRect(5.2, 13.0 + pantY * 0.4, 11.4, 4.6 + Math.max(0, pantY), 2.0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8.8, 13.0 + pantY * 0.4);
      ctx.lineTo(8.8, 17.6 + pantY);
      ctx.moveTo(12.6, 13.0 + pantY * 0.4);
      ctx.lineTo(12.6, 17.6 + pantY);
      ctx.moveTo(5.4, 15.3 + pantY * 0.6);
      ctx.lineTo(16.4, 15.3 + pantY * 0.6);
      ctx.stroke();
      // Subtle lip corner cut
      ctx.strokeStyle = '#be123c';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(15.6, 16.5);
      ctx.lineTo(17.4, 18.2);
      ctx.stroke();
    } else if (isPowerChargeFace) {
      // Intense power-charging clenched teeth grin that tightens dynamically as power climbs!
      const gritTight = (aimPower - 0.55) / 0.45;
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4.6 - gritTight * 0.5, 14.0);
      ctx.quadraticCurveTo(10.8, 12.2 - gritTight * 0.35, 17.0 + gritTight * 0.5, 12.8);
      ctx.quadraticCurveTo(16.2 + gritTight * 0.3, 17.3 + gritTight * 0.3, 10.6, 17.4 + gritTight * 0.2);
      ctx.quadraticCurveTo(5.8 - gritTight * 0.3, 17.2, 4.6 - gritTight * 0.5, 14.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(87, 40, 20, 0.5)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(8.8, 13.0);
      ctx.lineTo(8.8, 17.2);
      ctx.moveTo(12.8, 12.8);
      ctx.lineTo(12.8, 17.1);
      ctx.stroke();
    } else if (damageStage === 2) {
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(5.2, 15.8);
      ctx.quadraticCurveTo(10.8, 12.8 + breath * 0.35, 16.0, 15.8);
      ctx.stroke();
    } else if (isFocused) {
      // Determined fierce grit / confident battle smirk
      ctx.fillStyle = '#7c1a24';
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4.8, 14.6);
      ctx.quadraticCurveTo(10.8, 12.8, 16.8, 13.4);
      ctx.quadraticCurveTo(12.2, 17.2 + aimPower * 0.6, 4.8, 14.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.roundRect(7.4, 13.6, 6.2, 1.7, 0.8);
      ctx.fill();
    } else if (characterId === 'feminino') {
      // Confident painted crimson-peach heroine smile with gentle breath modulation
      const smileBreath = breath * 0.32 + ready * 0.35;
      ctx.fillStyle = '#c84b58';
      ctx.strokeStyle = P_EDGE.crimson;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(5.6, 13.4);
      ctx.quadraticCurveTo(11.0, 18.6 + smileBreath, 16.2, 12.8 - smileBreath * 0.35);
      ctx.quadraticCurveTo(11.0, 14.8, 5.6, 13.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 232, 0.55)';
      ctx.beginPath();
      ctx.ellipse(11.0, 16.2 + smileBreath * 0.35, 3.0, 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bold adventurous hero smirk with lower-lip warm highlight cushion & gentle breath life
      const smirkLift = breath * 0.32 + ready * 0.45;
      ctx.strokeStyle = P_EDGE.skin;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(4.8, 14.6);
      ctx.quadraticCurveTo(11.2, 16.8 + smirkLift * 0.4, 16.8, 12.6 - smirkLift * 0.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 232, 206, 0.48)';
      ctx.beginPath();
      ctx.ellipse(11.2, 17.2 + smirkLift * 0.2, 3.6, 1.3, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // SCULPTED STYLIZED PAINTERLY NOSE (signature volumetric touch from the reference art!)
  ctx.save();
  const noseX = 10.6;
  const noseY = characterId === 'masculino' ? 6.4 : 6.0;
  const noseRx = characterId === 'masculino' ? 4.4 : 3.2;
  const noseRy = characterId === 'masculino' ? 3.5 : 2.6;
  // Soft warm cast shadow directly under nose
  ctx.fillStyle = 'rgba(128, 58, 28, 0.34)';
  ctx.beginPath();
  ctx.ellipse(noseX - 0.5, noseY + noseRy * 0.72, noseRx * 0.95, noseRy * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  // Volumetric warm apricot-peach nose bulb
  const noseG = ctx.createRadialGradient(noseX + 1.0, noseY - 1.0, 0.4, noseX, noseY, noseRx * 1.25);
  noseG.addColorStop(0, '#ffebd6');
  noseG.addColorStop(0.45, characterId === 'masculino' ? '#f2a972' : '#f7b68a');
  noseG.addColorStop(1, '#c46c3e');
  ctx.fillStyle = noseG;
  ctx.strokeStyle = 'rgba(116, 54, 26, 0.72)';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(noseX, noseY, noseRx, noseRy, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Delicate nose tip specular dot
  ctx.fillStyle = 'rgba(255, 250, 240, 0.65)';
  ctx.beginPath();
  ctx.ellipse(noseX + 1.0, noseY - 0.9, noseRx * 0.34, noseRy * 0.28, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- 5 MOUTH ACCESSORIES (Chupeta, Chiclete, Máscara Ninja, Palito, Pirulito) ---
  if (mouthId !== 'none') {
    ctx.save();
    if (mouthId === 'ninja_mask') {
      // Sleek dark shinobi lower-face mask wrapping cleanly over nose bridge & jaw!
      const maskG = ctx.createLinearGradient(-16, 4, 24, 24);
      maskG.addColorStop(0, '#334155');
      maskG.addColorStop(0.45, '#1e293b');
      maskG.addColorStop(0.85, '#0f172a');
      maskG.addColorStop(1, '#020617');
      ctx.fillStyle = maskG;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-22.8, 5.2);
      ctx.quadraticCurveTo(-6.0, 8.2, 10.6, 3.6);
      ctx.quadraticCurveTo(20.0, 6.2, 26.2, 5.2);
      ctx.bezierCurveTo(26.5, 13.8, 22.8, 20.8, 15.2, 24.4);
      ctx.quadraticCurveTo(4.0, 27.0, -8.5, 24.0);
      ctx.bezierCurveTo(-18.5, 20.8, -23.6, 13.8, -22.8, 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sculpted cloth fold pleats & subtle metallic shinobi nose-bridge stitch
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-14.0, 12.2);
      ctx.quadraticCurveTo(6.0, 13.8, 22.8, 11.4);
      ctx.moveTo(-10.0, 18.2);
      ctx.quadraticCurveTo(7.0, 19.6, 19.2, 17.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-21.2, 6.2);
      ctx.quadraticCurveTo(-5.0, 9.0, 10.6, 4.8);
      ctx.quadraticCurveTo(19.2, 7.2, 25.0, 6.2);
      ctx.stroke();
    } else if (mouthId === 'pacifier') {
      // Cute glossy stylized pacifier (Chupeta) with butterfly shield, center knob & bobbing pull ring!
      const px = 11.5;
      const py = 14.8 + breath * 0.25;
      const ringSwing = Math.sin(options.time * 3.8 + phaseOffset) * 0.14;
      const isMale = characterId === 'masculino';

      // Butterfly-shaped shield
      const shieldG = ctx.createRadialGradient(px - 1.2, py - 1.6, 0.6, px, py, 7.8);
      shieldG.addColorStop(0, isMale ? '#bae6fd' : '#fbcfe8');
      shieldG.addColorStop(0.55, isMale ? '#38bdf8' : '#f472b6');
      shieldG.addColorStop(1, isMale ? '#0284c7' : '#db2777');
      ctx.fillStyle = shieldG;
      ctx.strokeStyle = isMale ? '#0c4a6e' : '#831843';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(px, py, 7.0, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny breathable side vent cutouts
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(px - 4.1, py, 1.15, 0.75, 0, 0, Math.PI * 2);
      ctx.ellipse(px + 4.1, py, 1.15, 0.75, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hanging translucent pull ring
      ctx.save();
      ctx.translate(px, py + 1.2);
      ctx.rotate(ringSwing);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, 3.2, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(0, 3.2, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Glossy center button cap
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = isMale ? '#0369a1' : '#be185d';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(px, py, 2.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isMale ? '#38bdf8' : '#f472b6';
      ctx.beginPath();
      ctx.arc(px, py, 1.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (mouthId === 'bubblegum') {
      // Animated inflating glossy pink bubblegum bubble!
      const inflate = 0.5 + 0.5 * Math.sin(options.time * 2.3 + phaseOffset);
      const r = 5.4 + inflate * 2.5;
      const bx = 13.8 + inflate * 1.4;
      const by = 14.8 + breath * 0.2;

      const gumG = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.32, r * 0.12, bx, by, r);
      gumG.addColorStop(0, 'rgba(255, 241, 248, 0.96)');
      gumG.addColorStop(0.32, 'rgba(249, 168, 212, 0.94)');
      gumG.addColorStop(0.75, 'rgba(244, 114, 182, 0.92)');
      gumG.addColorStop(1, 'rgba(219, 39, 119, 0.96)');
      ctx.fillStyle = gumG;
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy curved bubblegum specular shine + secondary bounce highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(bx - r * 0.32, by - r * 0.34, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(bx + r * 0.32, by + r * 0.34, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else if (mouthId === 'toothpick') {
      // Cool angled wooden toothpick perched at the corner of the mouth!
      const bob = Math.sin(options.time * 3.8 + phaseOffset) * 0.55;
      ctx.save();
      ctx.translate(13.6, 14.3);
      ctx.rotate(-0.24 + bob * 0.04);
      const woodG = ctx.createLinearGradient(0, -1.2, 13.5, 1.2);
      woodG.addColorStop(0, '#fef3c7');
      woodG.addColorStop(0.55, '#f59e0b');
      woodG.addColorStop(1, '#92400e');
      ctx.fillStyle = woodG;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -0.85);
      ctx.lineTo(13.2, -0.35);
      ctx.lineTo(14.8, 0);
      ctx.lineTo(13.2, 0.45);
      ctx.lineTo(0, 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (mouthId === 'lollipop') {
      // Colorful swirled candy lollipop sticking out of the mouth corner!
      const sway = Math.sin(options.time * 3.4 + phaseOffset) * 0.05;
      ctx.save();
      ctx.translate(13.5, 14.4);
      ctx.rotate(0.28 + sway);

      // Crisp white lollipop stick
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(0, -1.0, 10.6, 2.0, 0.8);
      ctx.fill();
      ctx.stroke();

      // Swirled glossy candy head
      const lx = 13.2;
      const ly = 0;
      const lr = 5.4;
      const candyG = ctx.createRadialGradient(lx - 1.5, ly - 1.6, 0.5, lx, ly, lr);
      candyG.addColorStop(0, '#fda4af');
      candyG.addColorStop(0.55, '#f43f5e');
      candyG.addColorStop(1, '#be123c');
      ctx.fillStyle = candyG;
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Classic white peppermint candy swirl spiral
      ctx.strokeStyle = '#fff1f2';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.4; a += 0.25) {
        const sr = a * 0.42;
        const sx = lx + Math.cos(a) * sr;
        const sy = ly + Math.sin(a) * sr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Glossy sugar shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.ellipse(lx - 1.8, ly - 2.0, 1.7, 0.9, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (mouthId === 'rose_stem') {
      // Romantic red rose held delicately between lips with leafy green stem!
      ctx.save();
      ctx.translate(12.2, 15.2 + breath * 0.22);
      ctx.rotate(0.18 + Math.sin(options.time * 3.0 + phaseOffset) * 0.05);
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.quadraticCurveTo(6, -1.5, 16, 1.2);
      ctx.stroke();
      // Little green leaves
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(6.5, 2.2, 3.2, 1.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Velvet crimson rose bud
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(17.5, 1.2, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(17.5, 1.2, 2.4, 0.2, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();
    } else if (mouthId === 'vampire_fangs') {
      // Sharp pearly-white vampire fangs peeking cleanly below the upper lip!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(6.2, 13.8);
      ctx.lineTo(7.8, 18.8);
      ctx.lineTo(9.4, 14.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(13.2, 14.0);
      ctx.lineTo(14.8, 18.6);
      ctx.lineTo(16.2, 13.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (mouthId === 'cat_smile') {
      // Cute anime ":3" cat mouth + tiny whiskers!
      ctx.strokeStyle = '#3b150c';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4.2, 14.2);
      ctx.quadraticCurveTo(7.4, 17.6, 10.6, 14.2);
      ctx.quadraticCurveTo(13.8, 17.6, 17.0, 14.2);
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(10.6, 17.4, 1.8, 0, Math.PI);
      ctx.fill();
    } else if (mouthId === 'gold_grillz') {
      // Gleaming 24K golden grillz smile with diamond sparkle!
      const gx = 10.8;
      const gy = 14.6;
      const gg = ctx.createLinearGradient(gx - 6, gy - 2, gx + 6, gy + 3);
      gg.addColorStop(0, '#fef08a');
      gg.addColorStop(0.5, '#eab308');
      gg.addColorStop(1, '#a16207');
      ctx.fillStyle = gg;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(gx - 6.2, gy - 2.2, 12.4, 4.6, 2.2);
      ctx.fill();
      ctx.stroke();
      // Tooth divider grooves
      ctx.beginPath();
      [-3.1, 0, 3.1].forEach((dx) => {
        ctx.moveTo(gx + dx, gy - 2.1);
        ctx.lineTo(gx + dx, gy + 2.3);
      });
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx - 1.5, gy - 0.6, 1.0 + Math.abs(Math.sin(options.time * 5)) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (mouthId === 'wheat_straw') {
      // Golden farm wheat stalk swaying cheekily from mouth corner!
      ctx.save();
      ctx.translate(12.0, 15.2);
      ctx.rotate(0.24 + Math.sin(options.time * 3.4 + phaseOffset) * 0.06);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(15, 0);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 0.8;
      [11, 14, 17].forEach((wx) => {
        ctx.beginPath();
        ctx.ellipse(wx, -1.6, 2.2, 1.1, -0.45, 0, Math.PI * 2);
        ctx.ellipse(wx, 1.6, 2.2, 1.1, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    } else if (mouthId === 'whistle') {
      // Metallic silver referee/champion whistle hanging from mouth!
      ctx.save();
      ctx.translate(12.8, 15.2 + breath * 0.2);
      ctx.rotate(0.12);
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-2, -1.8);
      ctx.lineTo(5.5, -2.8);
      ctx.arc(8.5, 0.6, 4.2, -Math.PI * 0.65, Math.PI * 0.85);
      ctx.lineTo(-2, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(8.5, 0.6, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (mouthId === 'cigarette_candy') {
      // Stylized mint-tip candy stick with cute floating sugar sparkle puff!
      ctx.save();
      ctx.translate(12.2, 15.0);
      ctx.rotate(0.14);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.0;
      ctx.fillRect(-2, -1.5, 13.5, 3.0);
      ctx.strokeRect(-2, -1.5, 13.5, 3.0);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(10.2, -1.5, 2.6, 3.0);
      // Floating whimsical candy steam ring
      const sp = (options.time * 1.4) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.65})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(13.5 + sp * 4, -3.5 - sp * 9, 1.5 + sp * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (mouthId === 'surgical_mask') {
      // Crisp white street-fashion / medical face mask with sky-blue pleats & ear straps
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-18.5, 7.8);
      ctx.quadraticCurveTo(6.0, 5.2, 24.5, 7.6);
      ctx.bezierCurveTo(25.2, 15.0, 21.8, 21.5, 13.5, 23.8);
      ctx.quadraticCurveTo(2.0, 25.5, -10.5, 22.8);
      ctx.bezierCurveTo(-17.5, 20.5, -20.5, 14.5, -18.5, 7.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-13.5, 12.6);
      ctx.quadraticCurveTo(6.0, 11.4, 21.5, 12.6);
      ctx.moveTo(-11.0, 17.6);
      ctx.quadraticCurveTo(6.0, 16.6, 19.5, 17.4);
      ctx.stroke();
    } else if (mouthId === 'fire_breath') {
      // Animated blazing mini dragon flame jet breathing from mouth!
      const fl = Math.sin(options.time * 18 + phaseOffset) * 2.2;
      ctx.save();
      ctx.translate(13.5, 15.0);
      const fg = ctx.createLinearGradient(0, 0, 22 + fl, 0);
      fg.addColorStop(0, '#fef08a');
      fg.addColorStop(0.45, '#f97316');
      fg.addColorStop(1, '#dc2626');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, -1.2);
      ctx.quadraticCurveTo(10, -7.2 - fl * 0.4, 21 + fl, -2.0);
      ctx.quadraticCurveTo(14, 0.2, 23 + fl * 0.8, 3.2);
      ctx.quadraticCurveTo(10, 7.2 + fl * 0.3, 0, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(5, 0.3, 4.2, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (mouthId === 'mustache') {
      // Distinguished curled handlebar gentleman mustache synced with hair dye!
      ctx.fillStyle = hairBase;
      ctx.strokeStyle = hairOutline;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(10.8, 12.2);
      ctx.bezierCurveTo(6.5, 9.6, -1.5, 11.5, -2.5, 15.2);
      ctx.quadraticCurveTo(-3.2, 17.8, 0.2, 16.5);
      ctx.quadraticCurveTo(5.0, 15.2, 10.8, 14.2);
      ctx.quadraticCurveTo(16.0, 15.2, 20.5, 16.5);
      ctx.quadraticCurveTo(23.5, 17.6, 22.8, 14.8);
      ctx.bezierCurveTo(21.8, 11.2, 14.8, 9.6, 10.8, 12.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- FRONT SCULPTED HATLESS HAIR OR THEMED HELMET / HOOD / HAT! ---
  ctx.save();
  if (damageStage >= 1) {
    ctx.rotate(damageStage >= 3 ? -0.09 : -0.04);
  }

  if (hasHelmet && outfitId === 'spartan') {
    // CORINTHIAN SPARTAN HELMET (paints seamlessly with activePaint!)
    const helmG = ctx.createRadialGradient(4, -26, 3, -2, -12, 36);
    helmG.addColorStop(0, activePaint ? activePaint.light : '#fef08a');
    helmG.addColorStop(0.32, activePaint ? activePaint.mid : '#eab308');
    helmG.addColorStop(0.72, activePaint ? activePaint.dark : '#a16207');
    helmG.addColorStop(1, activePaint ? activePaint.deep : '#5c3207');
    ctx.fillStyle = helmG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#3b1c04';
    ctx.lineWidth = 1.55;

    ctx.beginPath();
    ctx.moveTo(-25.8, 16.5);
    ctx.bezierCurveTo(-30.5, 4.0, -30.8, -14.5, -21.0, -26.8);
    ctx.bezierCurveTo(-11.0, -37.2, 9.5, -37.5, 21.5, -27.5);
    ctx.bezierCurveTo(28.8, -21.2, 30.8, -12.0, 29.2, -5.5);
    ctx.lineTo(22.2, -8.8);
    ctx.lineTo(13.2, -7.8);
    ctx.lineTo(11.0, 4.2);
    ctx.lineTo(8.8, -7.8);
    ctx.lineTo(-4.8, -9.2);
    ctx.bezierCurveTo(-14.0, -7.5, -16.8, 3.0, -13.5, 13.5);
    ctx.lineTo(-4.8, 18.2);
    ctx.lineTo(-10.2, 23.2);
    ctx.quadraticCurveTo(-20.5, 22.8, -25.8, 16.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(27.8, -2.5);
    ctx.bezierCurveTo(29.2, 6.0, 26.8, 15.5, 20.5, 19.8);
    ctx.lineTo(18.5, 15.2);
    ctx.quadraticCurveTo(23.5, 10.5, 24.4, -1.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activePaint ? activePaint.trim : '#fde047';
    ctx.strokeStyle = activePaint ? activePaint.edge : '#5c3207';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-12.5, -32.2);
    ctx.quadraticCurveTo(3.5, -37.2, 16.5, -30.5);
    ctx.lineTo(13.5, -26.8);
    ctx.quadraticCurveTo(2.0, -31.8, -10.5, -28.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 253, 232, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-2.0, -24.0, 11.5, 3.8, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = activePaint ? activePaint.trim : '#fef9c3';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-11.0, -12.0);
    ctx.quadraticCurveTo(8.5, -14.5, 25.5, -10.0);
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'samurai') {
    // LACQUERED SAMURAI KABUTO HELMET (paints seamlessly with activePaint!)
    const kabutoG = ctx.createRadialGradient(2, -26, 3, -2, -14, 36);
    kabutoG.addColorStop(0, activePaint ? activePaint.light : '#475569');
    kabutoG.addColorStop(0.38, activePaint ? activePaint.mid : '#1e293b');
    kabutoG.addColorStop(0.78, activePaint ? activePaint.dark : '#0f172a');
    kabutoG.addColorStop(1, activePaint ? activePaint.deep : '#020617');
    ctx.fillStyle = kabutoG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#020617';
    ctx.lineWidth = 1.55;

    ctx.beginPath();
    ctx.moveTo(-27.0, -4.0);
    ctx.bezierCurveTo(-29.0, -21.0, -16.5, -35.8, 1.5, -36.2);
    ctx.bezierCurveTo(19.5, -36.2, 30.2, -22.0, 29.2, -6.5);
    ctx.quadraticCurveTo(12.0, -15.5, -8.5, -12.8);
    ctx.quadraticCurveTo(-21.0, -10.8, -27.0, -4.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.34)';
    ctx.lineWidth = 1.25;
    [-12, -2, 9, 19].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(2.0, -35.2);
      ctx.quadraticCurveTo(rx * 0.9, -24.0, rx, -13.5);
      ctx.stroke();
    });

    const visorG = ctx.createLinearGradient(-26, -15, 29, -5);
    visorG.addColorStop(0, activePaint ? activePaint.dark : '#991b1b');
    visorG.addColorStop(0.5, activePaint ? activePaint.mid : '#dc2626');
    visorG.addColorStop(1, activePaint ? activePaint.deep : '#7f1d1d');
    ctx.fillStyle = visorG;
    ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-27.2, -5.0);
    ctx.quadraticCurveTo(3.0, -17.5, 30.8, -6.8);
    ctx.lineTo(28.5, -2.5);
    ctx.quadraticCurveTo(3.0, -12.0, -25.2, -0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activePaint ? activePaint.dark : '#991b1b';
    ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-27.5, -4.0, 10.5, 13.0, 3.0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = activePaint ? activePaint.trim : '#facc15';
    ctx.beginPath();
    ctx.arc(-22.2, 2.5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    const crestG = ctx.createLinearGradient(-14, -52, 26, -18);
    crestG.addColorStop(0, '#fef9c3');
    crestG.addColorStop(0.42, activePaint ? activePaint.trim : '#facc15');
    crestG.addColorStop(0.85, '#ca8a04');
    crestG.addColorStop(1, '#713f12');
    ctx.fillStyle = crestG;
    ctx.strokeStyle = '#5c3207';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(8.5, -16.5);
    ctx.bezierCurveTo(-11.0, -20.0, -18.5, -36.0, -9.5, -50.5);
    ctx.bezierCurveTo(-11.5, -37.0, -2.5, -26.5, 8.8, -24.5);
    ctx.bezierCurveTo(20.5, -26.5, 27.5, -37.0, 26.2, -49.5);
    ctx.bezierCurveTo(34.5, -34.5, 26.5, -19.0, 8.5, -16.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activePaint ? activePaint.mid : '#ef4444';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(8.8, -20.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'reaper') {
    // DRAMATIC GRIM REAPER HOOD (paints seamlessly with activePaint!)
    const hoodG = ctx.createRadialGradient(0, -24, 3, -2, -10, 38);
    hoodG.addColorStop(0, activePaint ? activePaint.light : '#312e81');
    hoodG.addColorStop(0.42, activePaint ? activePaint.mid : '#1e1b4b');
    hoodG.addColorStop(0.8, activePaint ? activePaint.dark : '#090d16');
    hoodG.addColorStop(1, activePaint ? activePaint.deep : '#020617');
    ctx.fillStyle = hoodG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-27.8, 17.5);
    ctx.bezierCurveTo(-34.5, 2.0, -33.0, -20.0, -17.5, -32.5);
    ctx.quadraticCurveTo(0.0, -45.5, 19.5, -31.5);
    ctx.bezierCurveTo(29.5, -24.0, 32.5, -13.0, 30.2, -5.0);
    ctx.quadraticCurveTo(10.5, -18.5, -12.0, -10.5);
    ctx.bezierCurveTo(-20.5, -6.0, -21.8, 8.0, -17.0, 19.5);
    ctx.quadraticCurveTo(-24.0, 21.0, -27.8, 17.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = activePaint ? activePaint.trim : '#c084fc';
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-18.5, 18.0);
    ctx.bezierCurveTo(-22.8, 6.5, -21.5, -6.5, -12.0, -10.8);
    ctx.quadraticCurveTo(10.5, -18.8, 29.8, -5.6);
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'paladin') {
    // RADIANT WHITE-STEEL & GOLD PALADIN WINGED HELM
    const palG = ctx.createRadialGradient(2, -24, 3, -2, -12, 36);
    palG.addColorStop(0, activePaint ? activePaint.light : '#ffffff');
    palG.addColorStop(0.45, activePaint ? activePaint.mid : '#e2e8f0');
    palG.addColorStop(0.85, activePaint ? activePaint.dark : '#94a3b8');
    palG.addColorStop(1, activePaint ? activePaint.deep : '#475569');
    ctx.fillStyle = palG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-26, 15);
    ctx.bezierCurveTo(-30, 0, -29, -20, -16, -31);
    ctx.bezierCurveTo(-2, -39, 16, -36, 26, -23);
    ctx.bezierCurveTo(30, -16, 30, -8, 28, -4);
    ctx.lineTo(16, -9);
    ctx.lineTo(10, -1);
    ctx.lineTo(4, -10);
    ctx.lineTo(-10, -8);
    ctx.bezierCurveTo(-16, -3, -17, 10, -13, 18);
    ctx.quadraticCurveTo(-21, 20, -26, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Polished crown specular sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.beginPath();
    ctx.ellipse(-2, -25, 11, 3.6, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Golden Crown Forehead Trim + Radiant Sapphire Sunstone Brow Gem
    const palGoldG = ctx.createLinearGradient(-16, -20, 26, -6);
    palGoldG.addColorStop(0, '#fef08a');
    palGoldG.addColorStop(0.5, activePaint ? activePaint.trim : '#facc15');
    palGoldG.addColorStop(1, '#ca8a04');
    ctx.fillStyle = palGoldG;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, -13);
    ctx.lineTo(8, -19.5);
    ctx.lineTo(26, -10);
    ctx.lineTo(24, -6);
    ctx.lineTo(8, -13.5);
    ctx.lineTo(-14, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(8, -20.5);
    ctx.lineTo(11.4, -15.5);
    ctx.lineTo(8, -11.5);
    ctx.lineTo(4.6, -15.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted 3-feather Golden Angel Wing Ear Crest
    ctx.fillStyle = palGoldG;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-21, -7);
    ctx.lineTo(-40, -26);
    ctx.lineTo(-31, -12);
    ctx.lineTo(-39, -16);
    ctx.lineTo(-30, -5);
    ctx.lineTo(-36, -6);
    ctx.lineTo(-23, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'dark_knight') {
    // DARK KNIGHT ABYSSAL HORNED OBSIDIAN HELM WITH INCANDESCENT VIOLET RUNE!
    const dkGlow = activePaint ? activePaint.trim : '#c084fc';
    const dkPulse = 0.8 + Math.sin(options.time * 5.2 + phaseOffset) * 0.2;
    const dkG = ctx.createRadialGradient(2, -24, 3, -2, -12, 36);
    dkG.addColorStop(0, activePaint ? activePaint.light : '#52525b');
    dkG.addColorStop(0.45, activePaint ? activePaint.mid : '#27272a');
    dkG.addColorStop(0.85, activePaint ? activePaint.dark : '#0f172a');
    dkG.addColorStop(1, '#020617');
    ctx.fillStyle = dkG;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-27, 16);
    ctx.bezierCurveTo(-31, 0, -29, -22, -14, -33);
    ctx.bezierCurveTo(2, -40, 20, -35, 28, -20);
    ctx.lineTo(29, -4);
    ctx.lineTo(14, -10);
    ctx.lineTo(10, 2.5);
    ctx.lineTo(4, -10);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-15, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic rim glint + violet visor piping
    ctx.strokeStyle = 'rgba(228, 228, 231, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, -27);
    ctx.quadraticCurveTo(4, -33, 19, -24);
    ctx.stroke();

    ctx.strokeStyle = dkGlow;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-12, -8.5);
    ctx.lineTo(4, -10.5);
    ctx.lineTo(10, 1.8);
    ctx.lineTo(14, -10.5);
    ctx.lineTo(28, -4.8);
    ctx.stroke();

    // Curved Front Abyssal Horn with violet glow edge
    const dkHornG = ctx.createLinearGradient(8, -26, 26, -52);
    dkHornG.addColorStop(0, '#09090b');
    dkHornG.addColorStop(0.65, '#3b0764');
    dkHornG.addColorStop(1, dkGlow);
    ctx.fillStyle = dkHornG;
    ctx.strokeStyle = dkGlow;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(12, -26);
    ctx.quadraticCurveTo(29, -43, 22, -54);
    ctx.quadraticCurveTo(20, -38, 4, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pulsing Incandescent Abyssal-Violet Forehead Rune Diamond
    ctx.fillStyle = dkGlow;
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(10, -22.5);
    ctx.lineTo(14.2, -14.5);
    ctx.lineTo(10, -8.5);
    ctx.lineTo(5.8, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(245, 208, 254, ${0.75 * dkPulse})`;
    ctx.beginPath();
    ctx.arc(10, -15, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (hasHelmet && outfitId === 'frost_titan') {
    // FROST TITAN GLACIAL CRYSTAL HELM WITH MULTI-FACET ICE CROWN
    const frG = ctx.createRadialGradient(4, -24, 3, -2, -12, 36);
    frG.addColorStop(0, '#ffffff');
    frG.addColorStop(0.38, activePaint ? activePaint.light : '#bae6fd');
    frG.addColorStop(0.75, activePaint ? activePaint.mid : '#0284c7');
    frG.addColorStop(1, activePaint ? activePaint.deep : '#0c4a6e');
    ctx.fillStyle = frG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#082f49';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.lineTo(-29, -12);
    ctx.lineTo(-18, -32);
    ctx.lineTo(-6, -28);
    ctx.lineTo(6, -45);
    ctx.lineTo(16, -28);
    ctx.lineTo(29, -18);
    ctx.lineTo(29, -5);
    ctx.lineTo(12, -11);
    ctx.lineTo(9, -1);
    ctx.lineTo(4, -11);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-16, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crystalline Frost Facet Bevel Highlights + Glowing Ice-Heart Brow Crystal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(6, -43);
    ctx.lineTo(8, -14);
    ctx.moveTo(-16, -28);
    ctx.lineTo(-12, -10);
    ctx.moveTo(16, -27);
    ctx.lineTo(13, -12);
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(8, -22.5);
    ctx.lineTo(11.6, -16.5);
    ctx.lineTo(8, -10.8);
    ctx.lineTo(4.4, -16.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'dragon_plate') {
    // DRAGON PLATE SCALED CRIMSON & GOLD DRAGON HELM WITH MOLTEN BROW GEM
    const drGold = activePaint ? activePaint.trim : '#facc15';
    const drG = ctx.createRadialGradient(2, -24, 3, -2, -12, 36);
    drG.addColorStop(0, activePaint ? activePaint.light : '#f87171');
    drG.addColorStop(0.45, activePaint ? activePaint.mid : '#dc2626');
    drG.addColorStop(0.85, activePaint ? activePaint.dark : '#7f1d1d');
    drG.addColorStop(1, '#450a0a');
    ctx.fillStyle = drG;
    ctx.strokeStyle = drGold;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-26, 16);
    ctx.bezierCurveTo(-30, -2, -28, -22, -14, -33);
    ctx.bezierCurveTo(2, -40, 20, -34, 28, -20);
    ctx.lineTo(31, -6);
    ctx.lineTo(14, -11);
    ctx.lineTo(10, 3);
    ctx.lineTo(5, -11);
    ctx.lineTo(-11, -8);
    ctx.lineTo(-15, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle embossed dragon scale arcs across crown
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.lineWidth = 1.0;
    [
      [-10, -24],
      [0, -27],
      [10, -24],
      [-5, -19],
      [6, -19],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
    });

    // Swept Ribbed Golden Dragon Horn + Flame Brow Ridge
    const drHornG = ctx.createLinearGradient(8, -24, 36, -44);
    drHornG.addColorStop(0, '#b45309');
    drHornG.addColorStop(0.5, drGold);
    drHornG.addColorStop(1, '#fef9c3');
    ctx.fillStyle = drHornG;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(8, -28);
    ctx.bezierCurveTo(18, -43, 32, -47, 37, -38);
    ctx.bezierCurveTo(28, -36, 18, -30, 14, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(10, -18);
    ctx.lineTo(28, -10);
    ctx.lineTo(25, -7);
    ctx.lineTo(10, -13);
    ctx.lineTo(-12, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing molten-amber draconic brow jewel
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(10, -21);
    ctx.lineTo(13, -15);
    ctx.lineTo(10, -10.5);
    ctx.lineTo(7, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hasHelmet && outfitId === 'mecha_exo') {
    // MECHA EXO TITANIUM HELM WITH GLOWING CYAN V-FIN & TACTICAL SENSORS
    const mcGlow = activePaint ? activePaint.trim : '#22d3ee';
    const mcG = ctx.createLinearGradient(-26, -34, 28, 12);
    mcG.addColorStop(0, '#ffffff');
    mcG.addColorStop(0.45, activePaint ? activePaint.light : '#cbd5e1');
    mcG.addColorStop(0.85, activePaint ? activePaint.mid : '#64748b');
    mcG.addColorStop(1, '#1e293b');
    ctx.fillStyle = mcG;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-26, 15);
    ctx.lineTo(-29, -8);
    ctx.lineTo(-20, -30);
    ctx.lineTo(2, -36);
    ctx.lineTo(24, -26);
    ctx.lineTo(30, -8);
    ctx.lineTo(15, -11);
    ctx.lineTo(10, -3);
    ctx.lineTo(3, -11);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-16, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chamfered titanium plate seam lines & white metallic highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-17, -26);
    ctx.lineTo(2, -31);
    ctx.lineTo(20, -23);
    ctx.stroke();

    // Glowing Cyan Mecha V-Fin Crest + Central Tactical Camera Sensor
    ctx.fillStyle = mcGlow;
    ctx.strokeStyle = '#083344';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(10, -24);
    ctx.lineTo(-11, -45);
    ctx.lineTo(-2, -46);
    ctx.lineTo(11, -30);
    ctx.lineTo(29, -43);
    ctx.lineTo(34, -38.5);
    ctx.lineTo(14, -23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(6.5, -27.5, 7.2, 6.2, 1.4);
    ctx.fill();
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(8.2, -26.0, 3.8, 3.2);

    ctx.fillStyle = mcGlow;
    ctx.fillRect(-24, 2, 6.5, 2.5);
    ctx.fillRect(-24, 6.5, 6.5, 2.5);
  } else if (hasHelmet && outfitId === 'astronaut') {
    // ASTRONAUT SPACE HELMET: Glossy Reflective Gold-Amber Space Visor, HUD Arc & Comm Antenna!
    const rimG = ctx.createLinearGradient(-30, -32, 30, 26);
    rimG.addColorStop(0, '#ffffff');
    rimG.addColorStop(0.6, '#e2e8f0');
    rimG.addColorStop(1, '#94a3b8');
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5.6;
    ctx.beginPath();
    ctx.arc(0, -2, 30.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rimG;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, -2, 30.5, 0, Math.PI * 2);
    ctx.stroke();

    // Semi-translucent golden cosmic glass dome over face (keeps eyes & expression readable!)
    const visorGlassG = ctx.createRadialGradient(8, -10, 4, 4, -2, 26);
    visorGlassG.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    visorGlassG.addColorStop(0.55, 'rgba(245, 158, 11, 0.22)');
    visorGlassG.addColorStop(1, 'rgba(14, 165, 233, 0.28)');
    ctx.fillStyle = visorGlassG;
    ctx.beginPath();
    ctx.ellipse(5, -2, 23.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle futuristic blue visor HUD arc + dual glossy reflections
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.52)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(5, -2, 21.2, -0.55, 0.35);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-6, -15.5, 9.8, 3.4, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(15.5, -13.5, 3.2, 1.5, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Orange space-suit side ear comm pod + blinking antenna beacon
    ctx.fillStyle = activePaint ? activePaint.mid : '#f97316';
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(-33.5, -8, 6.5, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-30.2, -8);
    ctx.lineTo(-30.2, -26.5);
    ctx.stroke();
    const beaconPulse = 0.65 + 0.35 * Math.sin(options.time * 6.5 + phaseOffset);
    ctx.fillStyle = `rgba(56, 189, 248, ${beaconPulse})`;
    ctx.beginPath();
    ctx.arc(-30.2, -28.0, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (hasHelmet && outfitId === 'pharaoh') {
    // PHARAOH NEMES ROYAL STRIPED CROWN + JEWELED BROW BAND + GOLDEN URAEUS COBRA!
    const phG = ctx.createLinearGradient(-28, -32, 28, -8);
    phG.addColorStop(0, activePaint ? activePaint.light : '#fef08a');
    phG.addColorStop(0.5, activePaint ? activePaint.mid : '#eab308');
    phG.addColorStop(1, activePaint ? activePaint.dark : '#b45309');
    ctx.fillStyle = phG;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-27, -6);
    ctx.bezierCurveTo(-28, -24, -14, -36, 4, -36);
    ctx.bezierCurveTo(22, -36, 30, -22, 28, -8);
    ctx.quadraticCurveTo(8, -15, -14, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp alternating royal lapis-lazuli stripes radiating across Nemes crown dome
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = activePaint ? activePaint.trim : '#0284c7';
    ctx.lineWidth = 3.0;
    [-20, -10, 0, 10, 20].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx * 0.6 + 2, -37);
      ctx.lineTo(sx * 1.15 + 2, -9);
      ctx.stroke();
    });
    ctx.restore();

    // Jeweled Turquoise & Lapis Brow Band
    ctx.fillStyle = activePaint ? activePaint.trim : '#0284c7';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-25, -9);
    ctx.quadraticCurveTo(4, -17.5, 28, -9);
    ctx.lineTo(27, -4.5);
    ctx.quadraticCurveTo(4, -12.5, -24, -4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Golden Cobra (Uraeus) rising from center forehead with spread hood & turquoise gem!
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(8, -13);
    ctx.bezierCurveTo(0, -24, 2.5, -35, 10, -41.5);
    ctx.bezierCurveTo(17.5, -35, 20, -24, 12, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(10, -29, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(8.6, -34.2, 1.05, 0, Math.PI * 2);
    ctx.arc(11.4, -34.2, 1.05, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // HATLESS FRONT HAIR CROWN & BANGS: Supports Default + all 10 custom hairstyles (5 Masculino + 5 Feminino) with 12 hair dyes!
    const tuftWave = Math.sin(options.time * 4.4 + phaseOffset) * 1.35 + hairSwing * 0.28;
    const bangWave = windSway * 0.22 + hairSwing * 0.14 + Math.sin(options.time * 4.2 + phaseOffset) * 0.8;
    const hGrad = ctx.createRadialGradient(3, -24, 3, 1, -13, 36);
    hGrad.addColorStop(0, hairShine);
    hGrad.addColorStop(0.45, hairBase);
    hGrad.addColorStop(0.86, hairDark);
    hGrad.addColorStop(1, hairDeep);
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = hairOutline;
    ctx.lineWidth = 1.45;

    if (hairId === 'm_spiky') {
      // 1. MASCULINO: Arrepiado Anime — tall dynamic layered spikes + sharp diagonal bangs
      ctx.beginPath();
      ctx.moveTo(-24.5, 2.0);
      ctx.bezierCurveTo(-29.5, -8.5, -29.0, -21.0, -21.0, -28.0);
      ctx.lineTo(-27.0 + tuftWave * 0.4, -36.5);
      ctx.lineTo(-14.0 + tuftWave * 0.5, -32.5);
      ctx.lineTo(-9.5 + tuftWave * 0.8, -44.5);
      ctx.lineTo(1.5 + tuftWave * 0.7, -35.5);
      ctx.lineTo(12.0 + tuftWave * 1.0, -44.0);
      ctx.lineTo(18.5 + tuftWave * 0.8, -32.0);
      ctx.lineTo(29.5 + tuftWave * 0.9, -34.5);
      ctx.lineTo(26.5 + tuftWave * 0.5, -21.5);
      ctx.lineTo(31.5 + tuftWave * 0.5, -13.5);
      // Sharp diagonal anime bangs
      ctx.lineTo(22.0, -11.5);
      ctx.lineTo(14.5, -6.5);
      ctx.lineTo(9.0, -14.5);
      ctx.lineTo(0.5, -6.0);
      ctx.lineTo(-6.5, -14.8);
      ctx.lineTo(-14.5, -5.5);
      ctx.lineTo(-18.5, 4.0);
      ctx.quadraticCurveTo(-22.0, 5.5, -24.5, 2.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(2.0 + tuftWave * 0.3, -27.0, 12.0, 2.8, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_undercut') {
      // 2. MASCULINO: Fade Moderno — clean tapered buzzed temple fade + sleek voluminous pompadour top!
      ctx.save();
      ctx.fillStyle = hairDark;
      ctx.globalAlpha *= 0.42;
      ctx.beginPath();
      ctx.moveTo(-24.0, 2.0);
      ctx.quadraticCurveTo(-26.5, -9.0, -21.0, -17.0);
      ctx.lineTo(-14.5, -14.0);
      ctx.quadraticCurveTo(-18.0, -5.5, -18.5, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = hGrad;
      ctx.strokeStyle = hairOutline;
      ctx.beginPath();
      ctx.moveTo(-21.0, -14.5);
      ctx.bezierCurveTo(-26.0, -26.5, -12.0, -38.5, 6.0 + tuftWave * 0.4, -39.5);
      ctx.bezierCurveTo(22.5 + tuftWave * 0.6, -40.5, 32.5 + tuftWave * 0.5, -28.0, 28.0, -15.5);
      ctx.quadraticCurveTo(22.0, -12.5, 16.5, -15.0);
      ctx.quadraticCurveTo(5.0, -19.5, -11.5, -14.0);
      ctx.quadraticCurveTo(-17.5, -11.5, -21.0, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleek comb-ridge lines + mirror pompadour gloss
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-12.0, -23.0);
      ctx.quadraticCurveTo(4.0, -31.5, 22.0, -25.5);
      ctx.moveTo(-8.0, -19.0);
      ctx.quadraticCurveTo(7.0, -25.0, 23.0, -19.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(5.5, -31.0, 12.5, 3.0, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_samurai_bun') {
      // 3. MASCULINO: Coque Samurai — swept-back warrior hairline + loose wind-blown temple strands
      ctx.beginPath();
      ctx.moveTo(-24.2, 2.5);
      ctx.bezierCurveTo(-28.8, -9.5, -25.5, -26.5, -11.0, -32.2);
      ctx.bezierCurveTo(4.5, -36.5, 20.5, -30.5, 26.8, -19.0);
      ctx.quadraticCurveTo(28.5, -14.0, 25.2, -10.5);
      ctx.quadraticCurveTo(16.0, -17.5, 2.0, -16.5);
      ctx.quadraticCurveTo(-11.0, -15.5, -17.5, -6.0);
      ctx.quadraticCurveTo(-19.5, 2.0, -22.5, 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Loose warrior framing strand draping gracefully near forehead
      ctx.beginPath();
      ctx.moveTo(15.0, -16.5);
      ctx.quadraticCurveTo(22.5 + bangWave * 0.4, -7.5, 21.5 + bangWave * 0.7, 3.0);
      ctx.quadraticCurveTo(17.5 + bangWave * 0.5, -5.0, 11.5, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-14.0, -22.5);
      ctx.quadraticCurveTo(-2.0, -30.5, 14.0, -24.0);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.ellipse(2.0, -26.0, 10.5, 2.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_dreads') {
      // 4. MASCULINO: Dreads Estilosos — layered tubular dreads sweeping forward & sides with golden cuffs!
      // Base crown cap
      ctx.beginPath();
      ctx.ellipse(0, -19.5, 26.5, 14.5, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const dreadSpecs = [
        { sx: -21, sy: -20, ex: -29 + bangWave * 0.4, ey: 9, w: 6.2, cuff: true },
        { sx: -14, sy: -25, ex: -21 + bangWave * 0.3, ey: 4, w: 6.0, cuff: false },
        { sx: -5, sy: -28, ex: -8 + bangWave * 0.4, ey: -6, w: 5.8, cuff: true },
        { sx: 5, sy: -29, ex: 7 + bangWave * 0.5, ey: -8, w: 5.8, cuff: false },
        { sx: 14, sy: -26, ex: 20 + bangWave * 0.6, ey: -7, w: 5.8, cuff: true },
        { sx: 21, sy: -21, ex: 29 + bangWave * 0.7, ey: -3, w: 5.6, cuff: false },
      ];
      dreadSpecs.forEach((d) => {
        ctx.fillStyle = hGrad;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(d.sx - d.w * 0.5, d.sy);
        ctx.quadraticCurveTo((d.sx + d.ex) * 0.5 - d.w * 0.65, (d.sy + d.ey) * 0.5, d.ex - d.w * 0.38, d.ey);
        ctx.arc(d.ex, d.ey, d.w * 0.38, Math.PI, 0, true);
        ctx.quadraticCurveTo((d.sx + d.ex) * 0.5 + d.w * 0.65, (d.sy + d.ey) * 0.5, d.sx + d.w * 0.5, d.sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Golden metallic dread ring cuff
        if (d.cuff) {
          const cx = d.sx * 0.28 + d.ex * 0.72;
          const cy = d.sy * 0.28 + d.ey * 0.72;
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.roundRect(cx - d.w * 0.44, cy - 1.6, d.w * 0.88, 3.2, 1.1);
          ctx.fill();
          ctx.stroke();
        }
      });
    } else if (hairId === 'm_long_wolf') {
      // 5. MASCULINO: Longo Rebelde — edgy layered wolf-cut with parted curtain bangs & sharp cheek locks
      ctx.beginPath();
      ctx.moveTo(-26.5, 15.0);
      ctx.bezierCurveTo(-31.0, -5.0, -27.5, -25.5, -13.5, -32.2);
      ctx.bezierCurveTo(2.0, -37.5, 19.0, -33.0, 26.2, -21.5);
      ctx.bezierCurveTo(31.2, -13.5, 31.5 + bangWave * 0.3, -1.0, 26.5 + bangWave * 0.4, 8.0);
      ctx.lineTo(22.5 + bangWave * 0.3, -4.0);
      ctx.quadraticCurveTo(18.0, -14.5, 11.5, -6.0);
      ctx.quadraticCurveTo(6.0, -17.0, 1.5, -17.5);
      ctx.quadraticCurveTo(-5.5, -15.0, -11.5, -4.5);
      ctx.quadraticCurveTo(-17.5, 3.0, -18.5, 16.5);
      ctx.quadraticCurveTo(-23.0, 19.0, -26.5, 15.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(2.0, -24.5, 11.5, 2.8, -0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_twin_tails') {
      // 6. FEMININO: Maria-Chiquinha Longa — cute rounded crown + wispy full bangs framing the face
      ctx.beginPath();
      ctx.moveTo(-25.5, 9.5);
      ctx.bezierCurveTo(-29.8, -7.5, -25.5, -27.0, -11.5, -32.5);
      ctx.bezierCurveTo(2.0, -37.2, 18.0, -33.2, 25.2, -23.0);
      ctx.bezierCurveTo(29.8, -16.0, 29.5 + bangWave * 0.25, -7.0, 27.5 + bangWave * 0.25, -3.5);
      ctx.quadraticCurveTo(21.5 + bangWave * 0.3, -11.5, 16.0, -5.8);
      ctx.quadraticCurveTo(10.5, -13.5, 4.0, -6.2);
      ctx.quadraticCurveTo(-3.5, -13.5, -10.5, -5.8);
      ctx.quadraticCurveTo(-17.0, -10.5, -19.2, 9.5);
      ctx.quadraticCurveTo(-22.5, 13.5, -25.5, 9.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
      ctx.beginPath();
      ctx.ellipse(2.5, -23.5, 13.0, 3.2, 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_long_wavy') {
      // 7. FEMININO: Longo Ondulado — glamorous side-parted wavy bangs & soft cheek framing above collar
      ctx.beginPath();
      ctx.moveTo(-26.2, 11.5);
      ctx.bezierCurveTo(-30.5, -6.5, -26.5, -27.0, -11.0, -33.0);
      ctx.bezierCurveTo(3.0, -37.5, 19.0, -33.0, 26.0, -22.5);
      ctx.bezierCurveTo(30.5, -15.0, 30.2 + bangWave * 0.3, -4.5, 27.0 + bangWave * 0.35, 2.5);
      ctx.quadraticCurveTo(22.0 + bangWave * 0.4, -12.5, 11.0, -14.5);
      ctx.quadraticCurveTo(0.0, -16.5, -10.5, -5.0);
      ctx.bezierCurveTo(-16.5, 1.5, -16.8, 9.0, -20.5, 14.5);
      ctx.quadraticCurveTo(-24.2, 15.8, -26.2, 11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
      ctx.beginPath();
      ctx.ellipse(3.0, -24.0, 13.5, 3.4, 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_high_ponytail') {
      // 8. FEMININO: Rabo de Cavalo Alto — sleek pulled-back crown with sweet side framing tendrils
      ctx.beginPath();
      ctx.moveTo(-24.8, 8.5);
      ctx.bezierCurveTo(-29.2, -8.0, -25.0, -27.2, -11.0, -32.8);
      ctx.bezierCurveTo(2.5, -37.2, 18.0, -32.8, 25.2, -22.5);
      ctx.bezierCurveTo(29.5, -15.8, 29.2 + bangWave * 0.25, -7.2, 27.0 + bangWave * 0.25, -4.2);
      ctx.quadraticCurveTo(19.5 + bangWave * 0.4, -13.8, 12.0, -7.5);
      ctx.quadraticCurveTo(4.0, -15.5, -5.5, -7.8);
      ctx.quadraticCurveTo(-14.5, -12.5, -18.8, 8.5);
      ctx.quadraticCurveTo(-22.0, 12.2, -24.8, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
      ctx.beginPath();
      ctx.ellipse(2.0, -24.2, 12.5, 3.0, 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_chanel_bob') {
      // 9. FEMININO: Chanel Elegante — sleek curved bob hugging cheeks with crisp polished bangs!
      ctx.beginPath();
      ctx.moveTo(-27.2, 17.8);
      ctx.bezierCurveTo(-32.2, -2.5, -27.0, -26.5, -11.5, -32.5);
      ctx.bezierCurveTo(2.5, -37.2, 18.5, -33.0, 26.0, -22.5);
      ctx.bezierCurveTo(31.5, -14.5, 32.0, 4.0, 26.0, 16.5);
      ctx.quadraticCurveTo(22.2, 18.5, 20.5, 11.5);
      ctx.quadraticCurveTo(22.5, -2.5, 21.2, -10.5);
      ctx.quadraticCurveTo(12.5, -11.5, 4.0, -9.8);
      ctx.quadraticCurveTo(-5.5, -11.5, -14.5, -9.5);
      ctx.quadraticCurveTo(-19.5, 3.0, -18.5, 16.5);
      ctx.quadraticCurveTo(-23.2, 21.0, -27.2, 17.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mirror-like Chanel silk halo sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(2.5, -22.5, 14.5, 3.2, 0.02, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_braided_crown') {
      // 10. FEMININO: Tranças Duplas — braided headband crest + soft center-parted sweet bangs
      ctx.beginPath();
      ctx.moveTo(-25.5, 10.5);
      ctx.bezierCurveTo(-29.8, -7.0, -25.5, -26.5, -11.0, -32.2);
      ctx.bezierCurveTo(2.0, -37.0, 18.0, -32.8, 25.0, -22.5);
      ctx.bezierCurveTo(29.5, -15.5, 29.0, -6.5, 26.5, -2.5);
      ctx.quadraticCurveTo(19.5, -12.5, 10.5, -6.8);
      ctx.quadraticCurveTo(3.0, -14.5, -4.5, -6.8);
      ctx.quadraticCurveTo(-14.0, -12.5, -19.0, 10.0);
      ctx.quadraticCurveTo(-22.5, 14.0, -25.5, 10.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Woven braided crown band across top of head
      for (let bi = 0; bi < 6; bi++) {
        const t = bi / 5;
        const bx = -16 + t * 33;
        const by = -23.5 - Math.sin(t * Math.PI) * 5.2;
        ctx.fillStyle = bi % 2 === 0 ? hairShine : hairBase;
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(bx, by, 4.2, 2.7, (t - 0.5) * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (hairId === 'm_mohawk') {
      // MASCULINO: Moicano Punk — shaved clean sides with tall sculpted spiked center mohawk fin!
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.lineTo(-26 + tuftWave * 0.4, -37);
      ctx.lineTo(-10 + tuftWave * 0.5, -35);
      ctx.lineTo(-4 + tuftWave * 0.7, -49);
      ctx.lineTo(7 + tuftWave * 0.6, -37);
      ctx.lineTo(18 + tuftWave * 0.8, -46);
      ctx.lineTo(24 + tuftWave * 0.5, -26);
      ctx.quadraticCurveTo(12, -21, -18, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(4, -36, 10, 2.6, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_curly_afro') {
      // MASCULINO: Black Power / Cachos Volumosos — rich sculpted cloud of bouncy curls!
      const puffs = [
        [-21, -10, 11],
        [-22, -23, 12.5],
        [-11, -33, 13.5],
        [4, -36, 14.5],
        [19, -31, 13.5],
        [26, -18, 11.5],
        [12, -22, 12],
        [-5, -22, 12],
      ];
      puffs.forEach(([px, py, pr]) => {
        ctx.beginPath();
        ctx.arc(px + tuftWave * 0.15, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(-21, -10, 11, Math.PI * 0.55, Math.PI * 1.4);
      ctx.arc(-22, -23, 12.5, Math.PI * 0.85, Math.PI * 1.55);
      ctx.arc(-11, -33, 13.5, Math.PI * 1.05, Math.PI * 1.75);
      ctx.arc(4, -36, 14.5, Math.PI * 1.15, Math.PI * 1.88);
      ctx.arc(19, -31, 13.5, Math.PI * 1.35, Math.PI * 2.15);
      ctx.arc(26, -18, 11.5, -Math.PI * 0.3, Math.PI * 0.45);
      ctx.stroke();
    } else if (hairId === 'm_curtain_kpop') {
      // MASCULINO: Franja Cortina K-Pop — smooth glossy middle-parted sweeping bangs!
      ctx.beginPath();
      ctx.moveTo(-25.5, 5.5);
      ctx.bezierCurveTo(-29.5, -9, -26, -27, -11, -33);
      ctx.bezierCurveTo(3, -38, 19, -33, 26.5, -22);
      ctx.bezierCurveTo(31, -14, 30.5, -4, 26.5, 1.5);
      ctx.quadraticCurveTo(20, -13, 10, -15.5);
      ctx.lineTo(6.5, -18.5);
      ctx.quadraticCurveTo(-2, -15, -11.5, -4.5);
      ctx.quadraticCurveTo(-18, 2.5, -19.5, 7.5);
      ctx.quadraticCurveTo(-23, 9.5, -25.5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
      ctx.beginPath();
      ctx.ellipse(-6, -24, 9, 2.8, -0.2, 0, Math.PI * 2);
      ctx.ellipse(15, -23, 8.5, 2.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_pompadour') {
      // MASCULINO: Topete Clássico — tall dramatic sculpted rockabilly front wave!
      ctx.beginPath();
      ctx.moveTo(-24, 2);
      ctx.bezierCurveTo(-28, -10, -26, -26, -11, -34);
      ctx.bezierCurveTo(4, -44, 28, -46, 36 + tuftWave * 0.4, -30);
      ctx.bezierCurveTo(38 + tuftWave * 0.3, -18, 27, -13, 18, -16);
      ctx.quadraticCurveTo(4, -20, -14, -12);
      ctx.quadraticCurveTo(-18.5, -2, -20, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(14, -33, 13, 3.6, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'm_wild_flame') {
      // MASCULINO: Chama Selvagem — towering jagged anime warrior spikes sweeping upward!
      ctx.beginPath();
      ctx.moveTo(-25, 4);
      ctx.lineTo(-32 + tuftWave * 0.3, -24);
      ctx.lineTo(-18, -28);
      ctx.lineTo(-18 + tuftWave * 0.6, -49);
      ctx.lineTo(-3, -36);
      ctx.lineTo(8 + tuftWave * 0.8, -53);
      ctx.lineTo(16, -34);
      ctx.lineTo(31 + tuftWave * 0.7, -43);
      ctx.lineTo(27, -20);
      ctx.lineTo(35 + tuftWave * 0.4, -13);
      ctx.lineTo(21, -11);
      ctx.lineTo(14, -4);
      ctx.lineTo(7, -14);
      ctx.lineTo(-2, -5);
      ctx.lineTo(-11, -13);
      ctx.lineTo(-19, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.beginPath();
      ctx.ellipse(6, -33, 12, 2.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_space_buns') {
      // FEMININO: Coques Duplos — cute sleek crown + airy wispy bangs framing cheeks
      ctx.beginPath();
      ctx.moveTo(-25.5, 9.5);
      ctx.bezierCurveTo(-29.5, -7, -25.5, -27, -11, -33);
      ctx.bezierCurveTo(2.5, -37.5, 18.5, -33, 25.5, -22.5);
      ctx.bezierCurveTo(30, -15, 29.5, -6, 26.5, -2);
      ctx.quadraticCurveTo(20, -12, 13, -6.5);
      ctx.quadraticCurveTo(6, -14, -1, -6.5);
      ctx.quadraticCurveTo(-9, -13, -15, -6);
      ctx.quadraticCurveTo(-18, 2, -20, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(2.5, -23.5, 13, 3.2, 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_hime_cut') {
      // FEMININO: Corte Hime — razor-straight full bangs + iconic blunt cheek-level side locks!
      ctx.beginPath();
      ctx.moveTo(-27.5, 18.5);
      ctx.bezierCurveTo(-31.5, -4, -26.5, -27, -11, -33);
      ctx.bezierCurveTo(3, -37.5, 19, -33, 26.5, -22);
      ctx.bezierCurveTo(31, -13, 31.5, 8, 29.5, 17.5);
      ctx.lineTo(22.5, 17.5);
      ctx.lineTo(22.5, -10.5);
      ctx.lineTo(-14.5, -10.5);
      ctx.lineTo(-16.5, 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mirror-smooth Japanese hime halo shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.54)';
      ctx.beginPath();
      ctx.ellipse(3, -22.5, 15, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_curly_volume') {
      // FEMININO: Cacheadão Volumoso — lush bouncy ringlet curls framing the face!
      const curlClouds = [
        [-24, 14, 9.5],
        [-26, 2, 10.5],
        [-25, -12, 11.5],
        [-17, -26, 12.5],
        [-2, -33, 13.5],
        [14, -30, 13],
        [25, -19, 11.5],
        [28, -5, 10],
        [26, 9, 9],
      ];
      curlClouds.forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Soft curly fringe sweeping above brows
      ctx.beginPath();
      ctx.ellipse(3, -19, 17, 9, 0.04, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    } else if (hairId === 'f_pixie_short') {
      // FEMININO: Pixie Curto — chic modern asymmetric pixie with feather-swept bangs!
      ctx.beginPath();
      ctx.moveTo(-24, 4);
      ctx.bezierCurveTo(-28, -10, -24, -27, -10, -32.5);
      ctx.bezierCurveTo(4, -37, 19, -32, 26, -21);
      ctx.bezierCurveTo(30, -14, 29, -7, 25.5, -5.5);
      ctx.quadraticCurveTo(15, -15, -2, -11);
      ctx.quadraticCurveTo(-13, -7, -18, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(4, -23.5, 11.5, 2.8, -0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairId === 'f_drill_twins') {
      // FEMININO: Cachos Espirais — regal noble princess crown + delicate curled bangs
      ctx.beginPath();
      ctx.moveTo(-25.5, 10);
      ctx.bezierCurveTo(-29.8, -7.5, -25.5, -27, -11, -33);
      ctx.bezierCurveTo(2.5, -37.5, 18.5, -33, 25.5, -22.5);
      ctx.bezierCurveTo(30, -15, 29.5, -6, 26.5, -2.5);
      ctx.quadraticCurveTo(19, -12, 12.5, -5.5);
      ctx.quadraticCurveTo(5.5, -14, -2, -5.8);
      ctx.quadraticCurveTo(-11, -13, -19, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(2.5, -23.5, 13.5, 3.2, 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (characterId === 'masculino') {
      // DEFAULT MASCULINO: Sculpted heroic hair crown + swept bangs + wind-animated cowlick!
      ctx.beginPath();
      ctx.moveTo(-24.0, 1.5);
      ctx.bezierCurveTo(-28.8, -8.5, -27.2, -23.5, -15.5, -30.2);
      ctx.quadraticCurveTo(-10.5 + tuftWave * 0.4, -37.5, -2.0 + tuftWave * 0.6, -34.2);
      ctx.quadraticCurveTo(6.5 + tuftWave * 0.8, -39.5, 16.5 + tuftWave * 0.7, -31.8);
      ctx.bezierCurveTo(25.2, -27.5, 29.8 + tuftWave * 0.5, -18.5, 28.8 + tuftWave * 0.5, -10.8);
      ctx.quadraticCurveTo(22.0, -13.2, 16.5, -10.2);
      ctx.quadraticCurveTo(10.5, -16.8, 3.2, -9.8);
      ctx.quadraticCurveTo(-4.8, -16.2, -12.8, -8.8);
      ctx.quadraticCurveTo(-17.8, -4.5, -18.8, 3.5);
      ctx.quadraticCurveTo(-22.0, 5.2, -24.0, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11.5, -24.5);
      ctx.quadraticCurveTo(-16.5, -15.5, -16.8, -4.5);
      ctx.moveTo(2.0, -29.5);
      ctx.quadraticCurveTo(9.5, -22.0, 14.5, -12.5);
      ctx.moveTo(12.5, -27.5);
      ctx.quadraticCurveTo(19.5, -21.5, 23.0, -13.0);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.ellipse(2.5 + tuftWave * 0.25, -24.8, 10.5, 2.9, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.beginPath();
      ctx.ellipse(15.5 + tuftWave * 0.3, -17.5, 5.2, 1.8, 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // DEFAULT FEMININO: Lush sculpted full hair crown, wavy bangs & framing cheek locks!
      ctx.beginPath();
      ctx.moveTo(-25.8, 12.2);
      ctx.bezierCurveTo(-30.2, -6.5, -25.8, -26.5, -11.5, -32.2);
      ctx.bezierCurveTo(1.5, -36.8, 17.5, -33.2, 24.8, -23.2);
      ctx.bezierCurveTo(29.8, -16.0, 29.8 + bangWave * 0.3, -6.5, 27.6 + bangWave * 0.3, -1.8);
      ctx.quadraticCurveTo(20.5 + bangWave, -12.8, 14.5 + bangWave * 0.5, -5.2);
      ctx.quadraticCurveTo(7.2, -16.0, -2.5, -7.2);
      ctx.quadraticCurveTo(-13.2, -14.2, -18.6, 10.5);
      ctx.quadraticCurveTo(-22.2, 16.0, -25.8, 12.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12.5, -24.0);
      ctx.quadraticCurveTo(-18.2, -11.5, -20.5, 6.0);
      ctx.moveTo(4.0, -29.0);
      ctx.quadraticCurveTo(12.0, -20.5, 15.5, -8.0);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(2.5, -23.5, 12.8, 3.2, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.ellipse(-18.5, -8.0, 2.5, 7.2, 0.25, 0, Math.PI * 2);
      ctx.fill();

      if (damageStage >= 1) {
        ctx.strokeStyle = hairOutline;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(4, -31);
        ctx.quadraticCurveTo(14.5, -40, 20.5, -30.5);
        ctx.stroke();
      }
    }
  }

  // --- OVER-HAIR HEADGEAR FOR NINJA (HEADBAND), COOL (FOREHEAD SHADES), AND WITCH (POINTED HAT)! ---
  if (hatId === 'none' && outfitId === 'ninja') {
    // Classic Ninja cloth headband + brushed metallic forehead protector plate with engraved shinobi swirl!
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-25.5, -10.2);
    ctx.quadraticCurveTo(3.0, -18.2, 27.6, -11.0);
    ctx.lineTo(27.0, -6.2);
    ctx.quadraticCurveTo(3.0, -13.0, -25.0, -5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brushed steel shinobi forehead plate + twin rivets + swirl emblem
    const plateG = ctx.createLinearGradient(-4, -16, 20, -8);
    plateG.addColorStop(0, '#f8fafc');
    plateG.addColorStop(0.5, '#cbd5e1');
    plateG.addColorStop(1, '#64748b');
    ctx.fillStyle = plateG;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(-2.5, -15.4, 21.5, 6.2, 1.8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0.2, -12.3, 0.9, 0, Math.PI * 2);
    ctx.arc(16.2, -12.3, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(8.2, -12.3, 2.0, 0, Math.PI * 1.65);
    ctx.stroke();
  } else if (hatId === 'none' && outfitId === 'cool') {
    // Sleek neon-rimmed streetwear sunglasses perched stylishly on the forehead/hair (leaves custom eyes 100% visible!)
    const rimCol = characterId === 'masculino' ? '#22d3ee' : '#f472b6';
    ctx.save();
    ctx.translate(4.5, -17.5);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.roundRect(-13.5, -3.5, 11.2, 6.6, 2.6);
    ctx.roundRect(1.5, -3.5, 11.2, 6.6, 2.6);
    ctx.fill();
    ctx.stroke();
    // Bridge bar
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-2.3, -0.8);
    ctx.lineTo(1.5, -0.8);
    ctx.stroke();
    // Diagonal glossy lens glint
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-10.5, 1.8);
    ctx.lineTo(-6.2, -2.2);
    ctx.moveTo(4.5, 1.8);
    ctx.lineTo(8.8, -2.2);
    ctx.stroke();
    ctx.restore();
  } else if (hatId === 'none' && outfitId === 'witch') {
    // MAJESTIC POINTED WIZARD / WITCH HAT (paints seamlessly with activePaint!)
    const hatSway = Math.sin(options.time * 3.5 + phaseOffset) * 1.6 + hairSwing * 0.3;

    const brimG = ctx.createLinearGradient(-34, -20, 34, -10);
    brimG.addColorStop(0, activePaint ? activePaint.dark : '#3b0764');
    brimG.addColorStop(0.5, activePaint ? activePaint.mid : '#6b21a8');
    brimG.addColorStop(1, activePaint ? activePaint.deep : '#2e1065');
    ctx.fillStyle = brimG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#1e1b4b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(2.0, -18.5, 34.5, 8.8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const coneG = ctx.createLinearGradient(-16, -62, 18, -18);
    coneG.addColorStop(0, activePaint ? activePaint.light : '#a855f7');
    coneG.addColorStop(0.45, activePaint ? activePaint.mid : '#6b21a8');
    coneG.addColorStop(1, activePaint ? activePaint.deep : '#2e1065');
    ctx.fillStyle = coneG;
    ctx.strokeStyle = activePaint ? activePaint.edge : '#1e1b4b';
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-20.5, -19.5);
    ctx.bezierCurveTo(-17.5, -36.0, -10.0, -52.0, -16.5 + hatSway, -60.5);
    ctx.quadraticCurveTo(4.0 + hatSway * 0.5, -54.5, 15.0, -35.5);
    ctx.lineTo(22.5, -20.5);
    ctx.quadraticCurveTo(1.5, -14.8, -20.5, -19.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activePaint ? activePaint.trim : '#d946ef';
    ctx.strokeStyle = activePaint ? activePaint.edge : '#4a044e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-20.2, -20.5);
    ctx.quadraticCurveTo(1.5, -15.5, 21.8, -21.2);
    ctx.lineTo(20.0, -26.2);
    ctx.quadraticCurveTo(1.5, -21.2, -18.5, -25.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(2.5, -25.4, 7.6, 6.2, 1.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = activePaint ? activePaint.deep : '#4a044e';
    ctx.beginPath();
    ctx.roundRect(4.5, -23.7, 3.6, 2.8, 0.5);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-4.5 + hatSway * 0.3, -38.5, 2.2, 0, Math.PI * 2);
    ctx.arc(5.5 + hatSway * 0.2, -33.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 10 MODELED CUSTOM HATS (sit cleanly over hair/head and combine seamlessly with armor stats!) ---
  if (hatId !== 'none') {
    const hatFloat = Math.sin(options.time * 3.4 + phaseOffset) * 1.15 + hairSwing * 0.22;
    ctx.save();
    if (hatId === 'street_cap') {
      // Sculpted Streetwear Snapback Cap with curved glossy brim & cyan embroidered crest
      const capG = ctx.createRadialGradient(-2, -30, 3, 0, -22, 28);
      capG.addColorStop(0, '#38bdf8');
      capG.addColorStop(0.5, '#0284c7');
      capG.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = capG;
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-25.5, -14.0);
      ctx.bezierCurveTo(-26.5, -31.0, -14.0, -39.5, 2.5, -39.0);
      ctx.bezierCurveTo(18.5, -38.5, 26.8, -28.5, 26.5, -15.5);
      ctx.quadraticCurveTo(2.0, -19.5, -25.5, -14.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Top button + stitched panel ribs
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(2.0, -38.8);
      ctx.quadraticCurveTo(-8.5, -28.0, -11.5, -17.0);
      ctx.moveTo(2.0, -38.8);
      ctx.quadraticCurveTo(12.5, -28.5, 14.5, -17.2);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(2.0, -39.2, 3.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bold forward snapback visor brim
      const visorG = ctx.createLinearGradient(0, -19, 39, -11);
      visorG.addColorStop(0, '#0f172a');
      visorG.addColorStop(0.6, '#1e293b');
      visorG.addColorStop(1, '#334155');
      ctx.fillStyle = visorG;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-16.0, -16.8);
      ctx.quadraticCurveTo(14.0, -21.0, 39.5, -13.5);
      ctx.quadraticCurveTo(36.0, -8.5, 23.5, -10.0);
      ctx.quadraticCurveTo(4.0, -14.5, -16.0, -14.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Embroidered white/gold W emblem on front panel
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(6.5, -31.0, 10.5, 8.2, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(11.75, -26.9, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hatId === 'cowboy_hat') {
      // Modeled Western Leather Cowboy Hat with upturned curved brim & gold sheriff star band
      const brimG = ctx.createLinearGradient(-38, -22, 38, -12);
      brimG.addColorStop(0, '#5c2d12');
      brimG.addColorStop(0.5, '#9a4d22');
      brimG.addColorStop(1, '#451a03');
      ctx.fillStyle = brimG;
      ctx.strokeStyle = '#291205';
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(-36.5, -21.5);
      ctx.bezierCurveTo(-28.0, -11.0, 28.0, -11.5, 38.0, -21.0);
      ctx.bezierCurveTo(34.5, -14.0, 18.0, -10.5, 0.5, -11.2);
      ctx.bezierCurveTo(-18.5, -11.8, -33.5, -14.5, -36.5, -21.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pinched cattleman crown
      const crownG = ctx.createLinearGradient(-18, -46, 18, -16);
      crownG.addColorStop(0, '#c26d38');
      crownG.addColorStop(0.48, '#8b451c');
      crownG.addColorStop(1, '#451a03');
      ctx.fillStyle = crownG;
      ctx.beginPath();
      ctx.moveTo(-21.0, -16.5);
      ctx.bezierCurveTo(-20.0, -34.0, -14.0, -45.5, -5.0, -44.5);
      ctx.quadraticCurveTo(1.5, -39.0, 8.5, -44.5);
      ctx.bezierCurveTo(16.5, -45.0, 21.5, -33.5, 22.0, -16.5);
      ctx.quadraticCurveTo(0.5, -12.5, -21.0, -16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Leather band + golden sheriff star buckle
      ctx.fillStyle = '#3b1506';
      ctx.beginPath();
      ctx.moveTo(-20.8, -18.0);
      ctx.quadraticCurveTo(0.5, -14.2, 21.6, -18.0);
      ctx.lineTo(21.2, -23.0);
      ctx.quadraticCurveTo(0.5, -19.2, -20.4, -23.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 4.2 : 1.9;
        const px = 4.5 + Math.cos(a) * r;
        const py = -19.6 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hatId === 'royal_crown') {
      // Sculpted Imperial Golden Crown with velvet cushion, ruby/sapphire gems & pulsing shimmer!
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0.5, -31.5, 17.0, 9.2, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const goldG = ctx.createLinearGradient(-20, -48, 22, -20);
      goldG.addColorStop(0, '#fef9c3');
      goldG.addColorStop(0.35, '#facc15');
      goldG.addColorStop(0.75, '#ca8a04');
      goldG.addColorStop(1, '#713f12');
      ctx.fillStyle = goldG;
      ctx.strokeStyle = '#5c3207';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-20.0, -20.5);
      ctx.lineTo(-22.5, -39.5);
      ctx.lineTo(-10.5, -31.5);
      ctx.lineTo(0.5, -47.5);
      ctx.lineTo(11.5, -31.5);
      ctx.lineTo(23.5, -39.5);
      ctx.lineTo(21.0, -20.5);
      ctx.quadraticCurveTo(0.5, -16.5, -20.0, -20.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pearls on crown tips
      [
        [-22.5, -40.5],
        [0.5, -48.8],
        [23.5, -40.5],
      ].forEach(([px, py]) => {
        ctx.fillStyle = '#fefce8';
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Center ruby + side emeralds/sapphires
      [
        { x: 0.5, y: -25.8, col: '#ef4444', r: 3.3 },
        { x: -11.5, y: -24.5, col: '#38bdf8', r: 2.4 },
        { x: 12.5, y: -24.5, col: '#38bdf8', r: 2.4 },
      ].forEach((gem) => {
        ctx.fillStyle = gem.col;
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(gem.x, gem.y, gem.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(gem.x - 0.8, gem.y - 0.9, gem.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (hatId === 'wizard_hat') {
      // Arcane Starry Archmage Hat with swaying tip & glowing celestial runes!
      const brimG = ctx.createLinearGradient(-36, -20, 36, -10);
      brimG.addColorStop(0, '#1e1b4b');
      brimG.addColorStop(0.5, '#4338ca');
      brimG.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = brimG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(2.0, -18.2, 35.5, 9.0, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const coneG = ctx.createLinearGradient(-16, -64, 20, -18);
      coneG.addColorStop(0, '#818cf8');
      coneG.addColorStop(0.45, '#3730a3');
      coneG.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(-21.0, -19.2);
      ctx.bezierCurveTo(-18.0, -37.0, -9.0, -54.0, -15.5 + hatFloat * 1.35, -63.0);
      ctx.quadraticCurveTo(5.5 + hatFloat * 0.65, -55.0, 15.5, -35.5);
      ctx.lineTo(22.5, -20.0);
      ctx.quadraticCurveTo(1.5, -14.2, -21.0, -19.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden celestial sash + twinkling stars
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-20.4, -20.4);
      ctx.quadraticCurveTo(1.5, -15.4, 21.8, -21.0);
      ctx.lineTo(20.2, -25.8);
      ctx.quadraticCurveTo(1.5, -20.8, -18.8, -25.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const twinkle = 0.65 + 0.35 * Math.sin(options.time * 5.2 + phaseOffset);
      ctx.fillStyle = `rgba(254, 240, 138, ${twinkle})`;
      [
        [-5.5 + hatFloat * 0.4, -40.5, 2.5],
        [6.5 + hatFloat * 0.2, -34.0, 1.9],
        [-1.0 + hatFloat * 0.65, -50.5, 1.7],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (hatId === 'straw_hat') {
      // Classic Woven Golden Straw Hat with crimson silk ribbon!
      const strawBrimG = ctx.createLinearGradient(-37, -20, 37, -11);
      strawBrimG.addColorStop(0, '#ca8a04');
      strawBrimG.addColorStop(0.5, '#fde047');
      strawBrimG.addColorStop(1, '#a16207');
      ctx.fillStyle = strawBrimG;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(1.5, -17.5, 36.5, 8.8, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const domeG = ctx.createRadialGradient(-3, -34, 3, 1, -24, 24);
      domeG.addColorStop(0, '#fef9c3');
      domeG.addColorStop(0.55, '#facc15');
      domeG.addColorStop(1, '#b45309');
      ctx.fillStyle = domeG;
      ctx.beginPath();
      ctx.moveTo(-20.5, -18.5);
      ctx.bezierCurveTo(-20.5, -36.5, -11.5, -43.5, 1.5, -43.5);
      ctx.bezierCurveTo(14.5, -43.5, 22.0, -36.0, 22.0, -18.5);
      ctx.quadraticCurveTo(1.5, -13.8, -20.5, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Woven texture hatch strokes
      ctx.strokeStyle = 'rgba(133, 77, 14, 0.34)';
      ctx.lineWidth = 1.0;
      [-10, -2, 6, 14].forEach((wx) => {
        ctx.beginPath();
        ctx.moveTo(wx, -41.0);
        ctx.lineTo(wx + 1.5, -24.0);
        ctx.stroke();
      });
      // Crimson silk ribbon band
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-20.4, -19.4);
      ctx.quadraticCurveTo(1.5, -14.8, 21.8, -19.4);
      ctx.lineTo(21.2, -25.2);
      ctx.quadraticCurveTo(1.5, -20.6, -19.8, -25.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hatId === 'samurai_kasa') {
      // Iconic Wide Ronin Conical Bamboo Kasa Hat with lacquered rim & crimson chin cords!
      const kasaG = ctx.createLinearGradient(-42, -38, 42, -12);
      kasaG.addColorStop(0, '#92400e');
      kasaG.addColorStop(0.35, '#fbbf24');
      kasaG.addColorStop(0.68, '#d97706');
      kasaG.addColorStop(1, '#78350f');
      ctx.fillStyle = kasaG;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-42.5, -13.5);
      ctx.quadraticCurveTo(-18.0, -35.5, 1.5, -42.5);
      ctx.quadraticCurveTo(21.0, -35.5, 44.5, -13.0);
      ctx.quadraticCurveTo(1.5, -21.5, -42.5, -13.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Radial bamboo slats
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.36)';
      ctx.lineWidth = 1.05;
      [-28, -14, 1.5, 16, 30].forEach((rx) => {
        ctx.beginPath();
        ctx.moveTo(1.5, -41.5);
        ctx.lineTo(rx, -17.0);
        ctx.stroke();
      });
      // Lacquered golden apex cap
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(1.5, -41.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hatId === 'pirate_tricorn') {
      // Sculpted Captain's Tricorn Pirate Hat with golden trim, skull emblem & flowing crimson feather!
      // Flowing crimson plume behind hat
      const plumeG = ctx.createLinearGradient(-34, -54, -10, -22);
      plumeG.addColorStop(0, '#fca5a5');
      plumeG.addColorStop(0.5, '#ef4444');
      plumeG.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = plumeG;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-14.0, -28.0);
      ctx.bezierCurveTo(-28.0, -48.0 + hatFloat, -40.0, -40.0 + hatFloat, -36.0, -22.0 + hatFloat * 0.7);
      ctx.quadraticCurveTo(-26.0, -28.0, -14.0, -28.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tricorn velvet body with golden piped edge
      const triG = ctx.createLinearGradient(-32, -44, 34, -14);
      triG.addColorStop(0, '#334155');
      triG.addColorStop(0.45, '#0f172a');
      triG.addColorStop(1, '#020617');
      ctx.fillStyle = triG;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-34.0, -18.5);
      ctx.bezierCurveTo(-24.0, -42.0, -8.0, -46.5, 2.5, -44.0);
      ctx.bezierCurveTo(16.0, -47.0, 29.0, -39.0, 36.0, -18.0);
      ctx.quadraticCurveTo(16.0, -12.0, 2.0, -17.5);
      ctx.quadraticCurveTo(-14.0, -12.5, -34.0, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mini golden skull emblem on front
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(3.0, -30.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(1.6, -30.8, 1.0, 0, Math.PI * 2);
      ctx.arc(4.5, -30.8, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hatId === 'beanie') {
      // Cozy Ribbed Knit Street Beanie with swaying pom-pom & folded cuff!
      const beanG = ctx.createRadialGradient(-4, -34, 3, 0, -24, 28);
      beanG.addColorStop(0, '#fb7185');
      beanG.addColorStop(0.52, '#e11d48');
      beanG.addColorStop(1, '#881337');
      ctx.fillStyle = beanG;
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-25.5, -14.5);
      ctx.bezierCurveTo(-28.0, -34.5, -14.5, -45.0, 0.5, -44.5);
      ctx.bezierCurveTo(16.5, -44.0, 27.5, -33.0, 26.5, -14.5);
      ctx.quadraticCurveTo(0.5, -18.5, -25.5, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Folded knit cuff with ribbing
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.roundRect(-26.8, -21.0, 54.0, 9.2, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,228,230,0.36)';
      ctx.lineWidth = 1.1;
      for (let rx = -20; rx <= 20; rx += 6.5) {
        ctx.beginPath();
        ctx.moveTo(rx, -20.5);
        ctx.lineTo(rx, -12.5);
        ctx.stroke();
      }
      // Fluffy swaying pom-pom on top
      ctx.fillStyle = '#ffe4e6';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(-1.5 + hatFloat * 0.7, -47.5, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hatId === 'top_hat') {
      // Aristocratic Satin Silk Top Hat with glossy vertical highlight & crimson satin band!
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.ellipse(1.5, -17.5, 34.0, 7.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const cylG = ctx.createLinearGradient(-20, -48, 22, -18);
      cylG.addColorStop(0, '#334155');
      cylG.addColorStop(0.28, '#1e293b');
      cylG.addColorStop(0.75, '#0f172a');
      cylG.addColorStop(1, '#020617');
      ctx.fillStyle = cylG;
      ctx.beginPath();
      ctx.moveTo(-19.5, -18.5);
      ctx.lineTo(-22.5, -51.5);
      ctx.quadraticCurveTo(1.5, -55.0, 24.5, -51.5);
      ctx.lineTo(21.0, -18.5);
      ctx.quadraticCurveTo(1.5, -14.2, -19.5, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Vertical silk sheen strip
      ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.beginPath();
      ctx.roundRect(-12.0, -50.5, 6.5, 29.0, 2.5);
      ctx.fill();
      // Crimson satin ribbon + golden clasp
      ctx.fillStyle = '#be123c';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-19.8, -19.5);
      ctx.quadraticCurveTo(1.5, -15.5, 21.0, -19.5);
      ctx.lineTo(21.4, -25.8);
      ctx.quadraticCurveTo(1.5, -21.8, -20.2, -25.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(7.5, -24.5, 5.2, 5.2, 1.2);
      ctx.fill();
    } else if (hatId === 'viking_helm') {
      // Forged Iron Viking War Helm with dramatic curved ivory horns & steel rivets!
      const drawHorn = (side: -1 | 1) => {
        const hornG = ctx.createLinearGradient(side * 16, -24, side * 42, -52);
        hornG.addColorStop(0, '#fefce8');
        hornG.addColorStop(0.55, '#e7e5e4');
        hornG.addColorStop(1, '#78716c');
        ctx.fillStyle = hornG;
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(side * 20.5, -22.5);
        ctx.bezierCurveTo(side * 36.5, -25.5, side * 43.0, -39.0, side * 34.5, -52.5);
        ctx.bezierCurveTo(side * 35.5, -40.0, side * 29.5, -33.5, side * 19.5, -31.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Brass horn cuff ring
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(side * 21.0, -27.0, 3.2, 5.4, side * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      drawHorn(-1);
      drawHorn(1);
      // Forged iron dome
      const ironG = ctx.createRadialGradient(-3, -32, 3, 0, -22, 30);
      ironG.addColorStop(0, '#cbd5e1');
      ironG.addColorStop(0.45, '#64748b');
      ironG.addColorStop(1, '#1e293b');
      ctx.fillStyle = ironG;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(-26.5, -14.0);
      ctx.bezierCurveTo(-27.5, -31.5, -15.5, -42.0, 0.5, -42.0);
      ctx.bezierCurveTo(16.5, -42.0, 27.5, -31.5, 27.0, -14.0);
      ctx.quadraticCurveTo(0.5, -18.8, -26.5, -14.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Center steel crest band + brow band with forged rivets
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-27.2, -19.5, 54.8, 6.2, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-2.4, -42.0, 5.8, 24.0, 2.0);
      ctx.fill();
      ctx.stroke();
      [-18, -9, 0.5, 10, 19].forEach((rx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(rx, -16.4, 1.35, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  ctx.restore();

  // Stage 3: Sculpted forehead gauze wrap + classic throbbing cartoon head bump ("galo")
  if (damageStage >= 3) {
    ctx.save();
    // Throbbing swollen cartoon head bump on crown with radiating pain lines
    const throb = 1 + Math.sin(options.time * 9.5) * 0.14;
    const bumpX = 4.5;
    const bumpY = -28.5;
    const bumpG = ctx.createRadialGradient(bumpX - 1.5, bumpY - 2, 1, bumpX, bumpY, 7.5 * throb);
    bumpG.addColorStop(0, '#fecdd3');
    bumpG.addColorStop(0.55, '#fb7185');
    bumpG.addColorStop(1, '#be123c');
    ctx.fillStyle = bumpG;
    ctx.strokeStyle = P_EDGE.crimson;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(bumpX, bumpY, 5.8 * throb, 4.6 * throb, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crisp cartoon pain pulse ticks above bump
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.5;
    for (let t = -1; t <= 1; t++) {
      const ang = -Math.PI * 0.5 + t * 0.58;
      const r1 = 7.2 * throb;
      const r2 = 11.4 * throb;
      ctx.beginPath();
      ctx.moveTo(bumpX + Math.cos(ang) * r1, bumpY + Math.sin(ang) * r1);
      ctx.lineTo(bumpX + Math.cos(ang) * r2, bumpY + Math.sin(ang) * r2);
      ctx.stroke();
    }

    // Layered sculpted gauze forehead wrap
    const wrapHeadG = ctx.createLinearGradient(-23, -13, 24, -5);
    wrapHeadG.addColorStop(0, '#ebe0cc');
    wrapHeadG.addColorStop(0.5, '#fffaf0');
    wrapHeadG.addColorStop(1, '#dfd2bc');
    ctx.fillStyle = wrapHeadG;
    ctx.strokeStyle = P_EDGE.leather;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-23.5, -10.8);
    ctx.quadraticCurveTo(1, -14.8, 24.5, -10.0);
    ctx.lineTo(24.0, -4.4);
    ctx.quadraticCurveTo(1, -9.2, -23.0, -5.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Overlapping wrap seam line
    ctx.strokeStyle = 'rgba(110, 82, 54, 0.42)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-9, -12.6);
    ctx.lineTo(4, -7.8);
    ctx.stroke();
    // Crimson spot
    ctx.fillStyle = 'rgba(190, 24, 54, 0.72)';
    ctx.beginPath();
    ctx.arc(13.2, -9.0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- PROGRESSIVE VISIBLE FACE INJURIES (Stage 1 -> Stage 3) ---
  if (damageStage >= 1) {
    ctx.save();
    // Cheek scratch marks
    ctx.strokeStyle = 'rgba(165, 24, 24, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16.6, 11.2);
    ctx.lineTo(20.6, 13.6);
    ctx.moveTo(17.8, 9.6);
    ctx.lineTo(21.8, 11.8);
    ctx.stroke();

    // Detailed shaded adhesive cheek band-aid with perforations
    ctx.translate(-12.2, 10.6);
    ctx.rotate(-0.26);
    const bandG = ctx.createLinearGradient(-6, -3, 6, 3);
    bandG.addColorStop(0, '#fae0a8');
    bandG.addColorStop(1, '#e6b96e');
    ctx.fillStyle = bandG;
    ctx.strokeStyle = P_EDGE.leather;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(-6.2, -2.9, 12.4, 5.8, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff9ee';
    ctx.fillRect(-2.1, -2.1, 4.2, 4.2);
    // Micro bandage air-dots
    ctx.fillStyle = 'rgba(120, 68, 28, 0.45)';
    [-4.3, -3.5, 3.5, 4.3].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -0.9, 0.45, 0, Math.PI * 2);
      ctx.arc(dx, 0.9, 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  if (damageStage >= 2) {
    ctx.save();
    if (damageStage === 2) {
      // Crossed forehead X-plaster
      ctx.translate(6.5, -13.0);
      ctx.rotate(0.25);
      ctx.fillStyle = '#f5d493';
      ctx.strokeStyle = P_EDGE.leather;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-5.4, -2.3, 10.8, 4.6, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(-1.35);
      ctx.beginPath();
      ctx.roundRect(-5.4, -2.3, 10.8, 4.6, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.roundRect(-1.8, -1.8, 3.6, 3.6, 0.8);
      ctx.fill();
    }
    ctx.restore();

    // Animated glossy sweat bead (dual beads at critical HP Stage 3!)
    const drawSweatBead = (sx: number, phaseShift: number, sz: number) => {
      ctx.save();
      const cycle = ((options.time * 16 + phaseShift) % 13) / 13;
      const dropY = -12 + cycle * 13;
      ctx.globalAlpha = cycle > 0.78 ? (1 - cycle) / 0.22 : 1;
      const dropGrad = ctx.createRadialGradient(sx - 0.8, dropY - 1, 0.4, sx, dropY + 1, 4.2 * sz);
      dropGrad.addColorStop(0, '#ffffff');
      dropGrad.addColorStop(0.45, '#7dd3fc');
      dropGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = dropGrad;
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(sx, dropY - 4.8 * sz);
      ctx.quadraticCurveTo(sx + 3.6 * sz, dropY + 1 * sz, sx, dropY + 3.8 * sz);
      ctx.quadraticCurveTo(sx - 3.6 * sz, dropY + 1 * sz, sx, dropY - 4.8 * sz);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSweatBead(-18.8, 0, 1.0);
    if (damageStage >= 3) {
      drawSweatBead(22.6, 6.5, 0.78);
    }
  }

  ctx.restore(); // End head transform

  // --- 4. ARTICULATED 2-BONE CHUNKY THROWING ARM + RIVETED BRACER + 4-FINGERED HAND + WEAPON ---
  const shoulderX = -7.0;
  const shoulderY = -20.2 + breathLag * 0.55 - aimPower * 1.15;
  let fallbackArmAngle =
    1.05 +
    Math.sin(options.time * 2.85 + phaseOffset - 0.55) * 0.068 -
    ready * 0.1;
  let weaponWristFlex = -0.18 + Math.sin(options.time * 2.85 + phaseOffset - 1.2) * 0.048;

  if (aimPower > 0.02) {
    const aimBias = ((options.smoothAimAngle ?? 40) - 35) * 0.009;
    const pullEase = 1 - Math.pow(1 - aimPower, 1.45);
    const tension = aimPower > 0.85 ? Math.sin(options.time * 34) * 0.022 * (aimPower - 0.85) * 6 : 0;
    fallbackArmAngle = -0.36 - pullEase * 2.26 - aimBias + tension;
    const throwGrip = 0.44;
    weaponWristFlex = weaponWristFlex + (throwGrip - pullEase * 0.28 - weaponWristFlex) * Math.min(1, aimPower * 2.4);
  } else if (throwProg > 0) {
    const whipCurve = Math.sin(throwProg * Math.PI * 0.88);
    const localLaunch =
      options.lastLaunchAngle !== undefined
        ? Math.max(-1.05, Math.min(0.65, facing === 1 ? options.lastLaunchAngle : Math.PI - options.lastLaunchAngle))
        : -0.3;
    fallbackArmAngle = 0.86 + (-0.28 + localLaunch * 0.36) * whipCurve;
    weaponWristFlex = 0.44 + whipCurve * 0.34;
  }

  const armAngle = options.throwArmAngle ?? fallbackArmAngle;
  const throwElbowBend =
    throwProg > 0.12
      ? -0.04 * Math.sin(throwProg * Math.PI)
      : aimPower > 0.02
      ? -0.32 - aimPower * 0.44
      : -0.2 - Math.sin(options.time * 3.0 + phaseOffset - 0.9) * 0.05;

  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(armAngle);

  // Chunky muscular sculpted upper arm (or Pajama / Tuxedo / Samurai sleeve!)
  const upperThick = characterId === 'masculino' ? 10.8 : 9.6;
  const foreThick = characterId === 'masculino' ? 10.2 : 9.0;
  const throwArmCols: [string, string, string, string] =
    outfitId === 'pajama'
      ? activePaint
        ? [theme.vest[0], theme.vest[1], theme.vest[2], theme.vestEdge]
        : ['#e0f2fe', '#7dd3fc', '#38bdf8', '#0c4a6e']
      : outfitId === 'elegant' ||
        outfitId === 'kimono' ||
        outfitId === 'reaper' ||
        outfitId === 'witch' ||
        outfitId === 'pirate' ||
        outfitId === 'astronaut' ||
        outfitId === 'cyberpunk' ||
        outfitId === 'royal_noble' ||
        outfitId === 'paladin' ||
        outfitId === 'dark_knight' ||
        outfitId === 'frost_titan' ||
        outfitId === 'dragon_plate' ||
        outfitId === 'mecha_exo'
      ? [theme.vest[0], theme.vest[1], theme.vest[2], theme.vestEdge]
      : outfitId === 'samurai' || outfitId === 'ninja'
      ? activePaint
        ? [theme.pants[0], theme.pants[1], theme.pants[2], theme.vestEdge]
        : ['#334155', '#1e293b', '#0f172a', '#020617']
      : ['#ffe2c4', palette.skin, palette.skinShadow, P_EDGE.skin];

  drawPainterlyLimb(0, 0, 10.4, 0, upperThick, throwArmCols[0], throwArmCols[1], throwArmCols[2], throwArmCols[3]);

  // Overlapping custom sculpted shoulder pauldron / gala epaulette
  if (showFantasyArmor || outfitId === 'royal_noble' || outfitId === 'pirate') {
    ctx.save();
    if (outfitId === 'royal_noble' || outfitId === 'pirate') {
      // Ornate 24K Gold Captain / Imperial Epaulette on throwing shoulder
      const epG = ctx.createLinearGradient(-4, -8, 6, 8);
      epG.addColorStop(0, '#fef08a');
      epG.addColorStop(0.5, '#eab308');
      epG.addColorStop(1, '#a16207');
      ctx.fillStyle = epG;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-5.0, -7.8, 7.6, 15.6, 3.0);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      for (let fy = -5.5; fy <= 5.5; fy += 2.75) {
        ctx.beginPath();
        ctx.moveTo(2.4, fy);
        ctx.lineTo(6.2, fy);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(34, 14, 4, 0.44)';
      ctx.beginPath();
      ctx.ellipse(2.6, 0.8, 7.6, 8.6, 0, 0, Math.PI * 2);
      ctx.fill();
      const paulGrad = ctx.createRadialGradient(-1.5, -3.0, 1.2, 0.5, 0, 9.5);
      paulGrad.addColorStop(0, theme.pauldron[0]);
      paulGrad.addColorStop(0.55, theme.pauldron[1]);
      paulGrad.addColorStop(1, theme.pauldron[2]);
      ctx.fillStyle = paulGrad;
      ctx.strokeStyle = theme.vestEdge;
      ctx.lineWidth = 1.4;
      if (outfitId === 'samurai') {
        ctx.beginPath();
        ctx.roundRect(-5.8, -7.8, 12.2, 15.6, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-1.0, -7.0);
        ctx.lineTo(-1.0, 7.0);
        ctx.moveTo(2.8, -7.0);
        ctx.lineTo(2.8, 7.0);
        ctx.stroke();
      } else if (outfitId === 'paladin') {
        const palTrim = activePaint ? activePaint.trim : '#facc15';
        ctx.fillStyle = palTrim;
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-4.5, -4.5);
        ctx.lineTo(-11.5, -10.5);
        ctx.lineTo(-7.2, -1.5);
        ctx.lineTo(-11.2, 2.2);
        ctx.lineTo(-4.5, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = paulGrad;
        ctx.strokeStyle = palTrim;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0.6, 0, 7.6, 8.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0.8, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (outfitId === 'dark_knight') {
        const dkGlow = activePaint ? activePaint.trim : '#c084fc';
        ctx.beginPath();
        ctx.moveTo(-6.2, -5.5);
        ctx.lineTo(-11.2, -9.8);
        ctx.lineTo(-3.2, -8.5);
        ctx.lineTo(6.8, -7.2);
        ctx.lineTo(9.2, 0);
        ctx.lineTo(6.8, 7.2);
        ctx.lineTo(-3.5, 8.5);
        ctx.lineTo(-10.5, 9.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = dkGlow;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4.5, -2.2);
        ctx.lineTo(1.2, 0.6);
        ctx.lineTo(5.6, -1.5);
        ctx.stroke();
      } else if (outfitId === 'frost_titan') {
        ctx.beginPath();
        ctx.moveTo(-5.8, -6.2);
        ctx.lineTo(-10.8, -10.2);
        ctx.lineTo(-1.5, -8.8);
        ctx.lineTo(7.4, -6.5);
        ctx.lineTo(9.4, 0.5);
        ctx.lineTo(6.5, 7.6);
        ctx.lineTo(-2.5, 8.8);
        ctx.lineTo(-9.5, 6.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-8.2, -8.0);
        ctx.lineTo(4.2, 0.4);
        ctx.lineTo(-5.5, 5.2);
        ctx.stroke();
      } else if (outfitId === 'dragon_plate') {
        const drGold = activePaint ? activePaint.trim : '#facc15';
        ctx.strokeStyle = drGold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6.8, -6.5);
        ctx.lineTo(-11.4, -2.5);
        ctx.lineTo(-6.5, 0.5);
        ctx.lineTo(-10.8, 4.5);
        ctx.lineTo(-4.5, 8.2);
        ctx.quadraticCurveTo(6.8, 9.5, 8.6, 0);
        ctx.quadraticCurveTo(6.8, -9.5, -6.8, -6.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = drGold;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.arc(0.8, 0, 4.4, -Math.PI * 0.65, Math.PI * 0.65);
        ctx.stroke();
      } else if (outfitId === 'mecha_exo') {
        const mcGlow = activePaint ? activePaint.trim : '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(-6.2, -7.2);
        ctx.lineTo(5.8, -8.4);
        ctx.lineTo(8.8, -3.5);
        ctx.lineTo(8.8, 3.5);
        ctx.lineTo(5.8, 8.4);
        ctx.lineTo(-6.2, 7.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-2.6, -4.5, 4.2, 9.0);
        ctx.fillStyle = mcGlow;
        ctx.fillRect(-1.4, -3.5, 1.8, 7.0);
      } else {
        ctx.beginPath();
        ctx.ellipse(0.5, 0, 7.2, 8.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawRivet(0.6, -2.6, 1.7);
      }
    }
    ctx.restore();
  }

  // Chunky forearm pivoting cleanly from elbow
  ctx.translate(10.4, 0);
  ctx.rotate(throwElbowBend);
  drawPainterlyLimb(0, 0, 9.8, 0, foreThick, throwArmCols[0], throwArmCols[1], throwArmCols[2], throwArmCols[3]);

  // Wrist detail: bespoke cuffs, glowing neon bands, pressurized seals, hammered Egyptian bracers & armored gauntlets!
  if (outfitId === 'pajama') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(5.2, -foreThick * 0.56, 3.2, foreThick * 1.12, 1.4);
    ctx.fill();
    ctx.stroke();
  } else if (outfitId === 'elegant') {
    ctx.fillStyle = characterId === 'masculino' ? '#ffffff' : '#facc15';
    ctx.strokeStyle = characterId === 'masculino' ? '#334155' : '#854d0e';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.roundRect(5.6, -foreThick * 0.54, 2.8, foreThick * 1.08, 1.1);
    ctx.fill();
    ctx.stroke();
  } else if (outfitId === 'summer') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(5.2, -foreThick * 0.52, 2.7, foreThick * 1.04, 1.1);
    ctx.fill();
    ctx.stroke();
  } else if (outfitId === 'pirate') {
    // Cream lace wrist ruffle + gold-braided folded Corsair cuff
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(6.4, -foreThick * 0.58, 2.6, foreThick * 1.16, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.vest[1];
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(3.2, -foreThick * 0.62, 4.2, foreThick * 1.24, 1.3);
    ctx.fill();
    ctx.stroke();
  } else if (outfitId === 'astronaut') {
    // Pressurized bright orange metallic EVA wrist-lock seal ring
    ctx.fillStyle = activePaint ? activePaint.mid : '#f97316';
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(4.8, -foreThick * 0.6, 3.6, foreThick * 1.2, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(6.6, -foreThick * 0.48);
    ctx.lineTo(6.6, foreThick * 0.48);
    ctx.stroke();
  } else if (outfitId === 'cyberpunk') {
    // Dark techwear wrist cuff with glowing cyan & magenta neon light bands
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.roundRect(3.8, -foreThick * 0.58, 4.6, foreThick * 1.16, 1.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(5.2, -foreThick * 0.44, 1.8, foreThick * 0.88);
  } else if (outfitId === 'royal_noble') {
    // Plush spotted white ermine fur royal cuff with gold band
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.roundRect(4.0, -foreThick * 0.62, 4.5, foreThick * 1.24, 1.8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(6.2, -2.0, 0.95, 0, Math.PI * 2);
    ctx.arc(6.2, 2.2, 0.95, 0, Math.PI * 2);
    ctx.fill();
  } else if (outfitId === 'pharaoh') {
    // Hammered 24K gold Egyptian wrist bracer with turquoise & lapis inlay bands
    const phBrG = ctx.createLinearGradient(3, -foreThick * 0.6, 9, foreThick * 0.6);
    phBrG.addColorStop(0, '#fef08a');
    phBrG.addColorStop(0.5, '#eab308');
    phBrG.addColorStop(1, '#a16207');
    ctx.fillStyle = phBrG;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(3.0, -foreThick * 0.58, 5.8, foreThick * 1.16, 1.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(4.8, -foreThick * 0.48, 2.2, foreThick * 0.96);
  } else {
    drawRivetedBracer(4.8, 0, 8.2, foreThick + 2.4, 0, theme.bracer[0], theme.bracer[1], theme.bracer[2]);
    // Signature glowing / gilded gauntlet accents for the 5 newest plate armors
    if (outfitId === 'paladin' || outfitId === 'dragon_plate') {
      ctx.strokeStyle = activePaint ? activePaint.trim : '#facc15';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(2.4, 0);
      ctx.lineTo(7.4, 0);
      ctx.stroke();
    } else if (outfitId === 'dark_knight') {
      ctx.strokeStyle = activePaint ? activePaint.trim : '#c084fc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(2.4, -1.6);
      ctx.lineTo(5.2, 0.8);
      ctx.lineTo(7.6, -1.2);
      ctx.stroke();
    } else if (outfitId === 'frost_titan') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(2.2, -2.5);
      ctx.lineTo(7.5, 2.2);
      ctx.stroke();
    } else if (outfitId === 'mecha_exo') {
      ctx.fillStyle = activePaint ? activePaint.trim : '#22d3ee';
      ctx.fillRect(3.2, -1.1, 4.4, 2.2);
    }
  }

  // Draw equipped weapon (or active Paper Airplane / Cryo Freeze Orb!) BEHIND fingers so the hand visibly grips it!
  if (options.showWeapon) {
    ctx.save();
    ctx.translate(12.8, 0);
    ctx.rotate(weaponWristFlex - throwElbowBend * 0.25);
    const heldSpecial = options.heldSpecialKind ?? 'normal';
    if (heldSpecial === 'paper_plane') {
      // Folded Paper Airplane held right in the throwing hand!
      const flutter = Math.sin(options.time * 10) * 0.05;
      ctx.save();
      ctx.rotate(-0.18 + flutter);
      ctx.scale(1.06, 1.06);
      const halo = ctx.createRadialGradient(2, 0, 2, 2, 0, 22);
      halo.addColorStop(0, 'rgba(125, 211, 252, 0.55)');
      halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(2, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-16, -12.5);
      ctx.lineTo(-9.5, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-9.5, -1);
      ctx.lineTo(-13.5, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-13.5, 6.2);
      ctx.lineTo(-17, 11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10, -7.2);
      ctx.lineTo(10, -1.8);
      ctx.stroke();
      ctx.restore();
    } else if (heldSpecial === 'freeze') {
      // Glossy 3D Ice Cube held right in the throwing hand!
      ctx.save();
      const pulse = 0.94 + Math.sin(options.time * 7.5) * 0.08;
      ctx.translate(3, 0);
      ctx.scale(pulse, pulse);
      const frostAura = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      frostAura.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
      frostAura.addColorStop(0.5, 'rgba(56, 189, 248, 0.62)');
      frostAura.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = frostAura;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(options.time * 3.2) * 0.14);
      drawIceCubeVector(ctx, 13.5);
      ctx.restore();
    } else {
      drawWeaponShape(ctx, weaponKind, 1.06, options.time, options.weaponSkin ?? 'default');
    }
    ctx.restore();
  }

  // Large expressive sculpted 4-fingered painterly hand gripping the weapon
  drawSculptedHand(
    11.4,
    0,
    0,
    '#ffebd6',
    palette.skin,
    palette.skinShadow,
    P_EDGE.skin,
    characterId === 'feminino'
  );

  ctx.restore();

  ctx.restore(); // End upper body
  ctx.restore(); // End fighter transform

  // --- 5. UNDER-CHARACTER NAME + [LEVEL 0-100 BADGE] (LEFT) · [HIGHLIGHTED HP BAR + NUMERIC HP] (CENTER) · [FLUID VIP ICON] (RIGHT) ---
  const showUnderHud = Boolean(
    (options.showUnderHud || options.showNameplate) && options.nameLabel && !options.isDead
  );
  if (showUnderHud) {
    const hudX = x + bodyOffX * 0.35 + (options.deathOffsetX ?? 0);
    const hudY = y + 20 * scale + (options.deathOffsetY ?? 0);
    ctx.save();
    ctx.translate(hudX, hudY);

    // 1st line: Enlarged, crisp high-contrast Player Name directly under character
    const label = options.nameLabel!.slice(0, 16);
    const nameFontPx = Math.max(12.5, 14.8 * scale);
    ctx.font = `800 ${nameFontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const measuredNameW = getCachedNameWidth(ctx, label, nameFontPx);

    ctx.save();
    if (options.isActiveTurn) {
      // Fast zero-blur golden active-turn outer halo
      ctx.lineWidth = Math.max(6.2, 7.2 * scale);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
      ctx.strokeText(label, 0, 0);
    }
    ctx.lineWidth = Math.max(3.6, 4.3 * scale);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeText(label, 0, 0);
    ctx.fillStyle = options.isActiveTurn ? '#fef08a' : '#ffffff';
    ctx.fillText(label, 0, 0);
    ctx.restore();

    // 2nd line: [LEVEL SHIELD] (LEFT) · [PROMINENT HP BAR WITH HP NUMBER INSIDE] (CENTER) · [FLUID VIP] (RIGHT)
    const hasLevel = options.level !== undefined;
    const barW = Math.max(88 * scale, Math.min(120 * scale, measuredNameW + 22 * scale));
    const barH = 15.8 * scale;
    const barY = 16.5 * scale;
    const radius = barH * 0.48;

    let lvW = 0;
    let lvH = 0;
    const leftGap = hasLevel ? 4.5 * scale : 0;
    if (hasLevel) {
      const lvRect = getLevelSpriteRect(options.level!);
      lvH = 31.5 * scale;
      lvW = Math.min(41 * scale, lvH * (lvRect.sw / Math.max(1, lvRect.sh)));
    }

    const vipLevel = Math.max(0, Math.floor(options.vipLevel ?? 0));
    let vipW = 0;
    let vipH = 0;
    const rightGap = vipLevel > 0 ? 5.5 * scale : 0;
    if (vipLevel > 0) {
      const vipRect = getVipSpriteRect(vipLevel);
      vipH = 28.5 * scale;
      vipW = Math.min(54 * scale, vipH * (vipRect.sw / Math.max(1, vipRect.sh)));
    }

    const totalW = lvW + leftGap + barW + rightGap + vipW;
    const startX = -totalW / 2;
    const barX = startX + lvW + leftGap;
    const rowCenterY = barY + barH * 0.5;

    const hpClamped = Math.max(0, Math.min(1, options.displayHpRatio ?? options.hpRatio));
    const trailClamped = Math.max(
      hpClamped,
      Math.min(1, options.damageTrailRatio ?? hpClamped)
    );
    const isLowHp = hpClamped > 0 && hpClamped <= 0.3;
    const lowPulse = isLowHp ? 0.5 + 0.5 * Math.sin(options.time * 7.5) : 0;

    // Center: Highlighted RPG HP Bar with fast zero-blur halo/drop shadow & numeric HP inside
    ctx.save();
    if (options.isActiveTurn) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.30)';
      ctx.beginPath();
      ctx.roundRect(barX - 2.4 * scale, barY - 2.4 * scale, barW + 4.8 * scale, barH + 4.8 * scale, radius + 2 * scale);
      ctx.fill();
    } else if (isLowHp) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(0.22 + lowPulse * 0.24).toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(barX - 2.2 * scale, barY - 2.2 * scale, barW + 4.4 * scale, barH + 4.4 * scale, radius + 2 * scale);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.beginPath();
      ctx.roundRect(barX, barY + 1.8 * scale, barW, barH, radius);
      ctx.fill();
    }

    const trackGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
    trackGrad.addColorStop(0, 'rgba(6, 11, 24, 0.96)');
    trackGrad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
    ctx.fillStyle = trackGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, radius);
    ctx.fill();
    ctx.restore();

    const innerPad = Math.max(1.5, 1.8 * scale);
    const innerW = Math.max(4, barW - innerPad * 2);
    const innerH = Math.max(4, barH - innerPad * 2);
    const innerRadius = Math.max(2, radius - innerPad * 0.85);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(barX + innerPad, barY + innerPad, innerW, innerH, innerRadius);
    ctx.clip();

    // Subtle recessed inner background sheen
    ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
    ctx.fillRect(barX + innerPad, barY + innerPad, innerW, innerH * 0.45);

    // Delayed damage trail
    if (trailClamped > hpClamped + 0.005) {
      const trailGrad = ctx.createLinearGradient(barX, barY + innerPad, barX, barY + innerPad + innerH);
      trailGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      trailGrad.addColorStop(1, 'rgba(245, 158, 11, 0.85)');
      ctx.fillStyle = trailGrad;
      ctx.fillRect(barX + innerPad, barY + innerPad, innerW * trailClamped, innerH);
    }

    // Active HP fill with rich vibrant gradient + glass highlight + subtle moving sheen
    if (hpClamped > 0) {
      const fillW = Math.max(3, innerW * hpClamped);
      const hpGrad = ctx.createLinearGradient(barX, barY + innerPad, barX, barY + innerPad + innerH);
      if (options.side === 'right') {
        if (hpClamped > 0.35) {
          hpGrad.addColorStop(0, '#fb7185');
          hpGrad.addColorStop(0.48, '#f43f5e');
          hpGrad.addColorStop(1, '#be123c');
        } else {
          hpGrad.addColorStop(0, '#fcd34d');
          hpGrad.addColorStop(0.5, '#f59e0b');
          hpGrad.addColorStop(1, '#b45309');
        }
      } else {
        if (hpClamped > 0.35) {
          hpGrad.addColorStop(0, '#4ade80');
          hpGrad.addColorStop(0.48, '#10b981');
          hpGrad.addColorStop(1, '#047857');
        } else {
          hpGrad.addColorStop(0, '#fb7185');
          hpGrad.addColorStop(0.5, '#ef4444');
          hpGrad.addColorStop(1, '#b91c1c');
        }
      }
      ctx.fillStyle = hpGrad;
      ctx.fillRect(barX + innerPad, barY + innerPad, fillW, innerH);

      // Glossy top glass reflection
      const glossGrad = ctx.createLinearGradient(barX, barY + innerPad, barX, barY + innerPad + innerH * 0.52);
      glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
      ctx.fillStyle = glossGrad;
      ctx.fillRect(barX + innerPad, barY + innerPad, fillW, innerH * 0.52);

      // Subtle smooth specular sheen gliding across the HP bar
      const barCycle = 3.8;
      const barPhase = ((options.time + (options.side === 'right' ? 1.9 : 0)) % barCycle) / barCycle;
      if (barPhase < 0.34) {
        const sp = barPhase / 0.34;
        const sx = barX + innerPad - innerW * 0.25 + sp * (fillW + innerW * 0.5);
        const sheenGrad = ctx.createLinearGradient(sx - 18 * scale, 0, sx + 18 * scale, innerH);
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(barX + innerPad, barY + innerPad, fillW, innerH);
      }

      // Crisp luminous edge at current HP frontier
      if (hpClamped < 0.99) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fillRect(barX + innerPad + fillW - 1.5, barY + innerPad, 1.5, innerH);
      }
    }
    ctx.restore();

    // Crisp outer metallic border around the HP bar
    ctx.strokeStyle = options.isActiveTurn
      ? '#facc15'
      : isLowHp
      ? `rgba(252, 165, 165, ${(0.65 + lowPulse * 0.35).toFixed(2)})`
      : 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = options.isActiveTurn ? 2.1 : 1.55;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, radius);
    ctx.stroke();

    // Numeric HP displayed clearly INSIDE the HP bar
    const maxHpVal = Math.max(1, Math.round(options.maxHp ?? 100));
    const curHpVal =
      options.currentHp !== undefined
        ? Math.max(0, Math.min(maxHpVal, Math.ceil(options.currentHp)))
        : Math.max(0, Math.round(hpClamped * maxHpVal));
    const hpText = `${curHpVal}/${maxHpVal}`;
    ctx.save();
    ctx.font = `800 ${Math.max(9.2, 10.6 * scale)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2.6, 3.0 * scale);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.strokeText(hpText, barX + barW * 0.5, rowCenterY + 0.5 * scale);
    ctx.fillStyle = isLowHp ? '#fef08a' : '#ffffff';
    ctx.fillText(hpText, barX + barW * 0.5, rowCenterY + 0.5 * scale);
    ctx.restore();

    // DDTank-style Energy Bar directly underneath the HP Bar!
    if (options.energyRatio !== undefined) {
      const eBarH = Math.max(5.5, 6.6 * scale);
      const eBarY = barY + barH + 3.2 * scale;
      const eRadius = eBarH * 0.5;
      const eClamped = Math.max(0, Math.min(1, options.energyRatio));
      const ePad = Math.max(1.0, 1.2 * scale);
      const eInnerW = Math.max(4, barW - ePad * 2);
      const eInnerH = Math.max(3, eBarH - ePad * 2);

      // Dark metallic track
      ctx.save();
      ctx.fillStyle = 'rgba(4, 12, 26, 0.92)';
      ctx.beginPath();
      ctx.roundRect(barX, eBarY, barW, eBarH, eRadius);
      ctx.fill();

      // Vibrant cyan-to-gold DDTank energy fill
      if (eClamped > 0.005) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(barX + ePad, eBarY + ePad, eInnerW, eInnerH, Math.max(1.5, eRadius - ePad));
        ctx.clip();
        const eFillW = Math.max(2.5, eInnerW * eClamped);
        const eGrad = ctx.createLinearGradient(barX, eBarY, barX + barW, eBarY);
        if (eClamped >= 0.99) {
          eGrad.addColorStop(0, '#38bdf8');
          eGrad.addColorStop(0.55, '#0ea5e9');
          eGrad.addColorStop(1, '#facc15');
        } else {
          eGrad.addColorStop(0, '#22d3ee');
          eGrad.addColorStop(0.6, '#0284c7');
          eGrad.addColorStop(1, '#38bdf8');
        }
        ctx.fillStyle = eGrad;
        ctx.fillRect(barX + ePad, eBarY + ePad, eFillW, eInnerH);

        // Top glass sheen
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.fillRect(barX + ePad, eBarY + ePad, eFillW, eInnerH * 0.45);
        ctx.restore();
      }

      // Subtle 25% segment notches
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 1.0;
      for (let seg = 1; seg <= 3; seg++) {
        const sx = barX + (barW * seg) / 4;
        ctx.beginPath();
        ctx.moveTo(sx, eBarY + 1);
        ctx.lineTo(sx, eBarY + eBarH - 1);
        ctx.stroke();
      }

      // Crisp cyan-silver border
      ctx.strokeStyle =
        eClamped >= 0.99 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(barX, eBarY, barW, eBarH, eRadius);
      ctx.stroke();
      ctx.restore();
    }

    // Left of HP Bar: Crisp Illustrated Level 0..100 Shield Badge (zero-blur for 60fps performance)
    if (hasLevel) {
      const lvCenterX = startX + lvW * 0.5;
      const lvCenterY = rowCenterY - 0.5 * scale;
      drawLevelSpriteBadge(ctx, options.level!, lvCenterX, lvCenterY, lvW, lvH, {
        time: undefined,
        subtleEffect: false,
        shadow: false,
        highlight: false,
      });
    }

    // Right of HP Bar: Crisp VIP Emblem (zero-blur for 60fps performance)
    if (vipLevel > 0) {
      const vipCenterX = barX + barW + rightGap + vipW * 0.5;
      const vipCenterY = rowCenterY - 0.5 * scale;
      drawVipSpriteBadge(ctx, vipLevel, vipCenterX, vipCenterY, vipW, vipH, {
        time: undefined,
        subtleEffect: false,
        shadow: false,
        fluidHighlight: false,
      });
    }

    ctx.restore();
  }

  // --- 6. OVERHEAD EQUIPPED TITLE (DIRECTLY ABOVE HEAD) + CRISP RANK ICON ABOVE TITLE ---
  const equippedTitleDef =
    !options.isDead && options.selectedTitle ? getTitleById(options.selectedTitle) : null;
  const equippedRankTitleSprite =
    !options.isDead && options.selectedTitle
      ? getRankRewardByTitleId(options.selectedTitle)
      : null;
  const equippedCustomTitleSprite =
    !options.isDead && options.selectedTitle
      ? getCustomTitleById(options.selectedTitle)
      : null;
  const hasOverheadTitle = Boolean(
    equippedTitleDef || equippedRankTitleSprite || equippedCustomTitleSprite
  );
  const bx = x + bodyOffX * 0.45 + (options.deathOffsetX ?? 0);
  const baseOverheadY =
    y -
    victoryBounce +
    Math.min(0, bodyOffY) * 0.6 +
    (options.deathOffsetY ?? 0);

  if (hasOverheadTitle && !options.isDead) {
    const titleBob =
      Math.sin(options.time * 2.4 + (facing > 0 ? 0.2 : 1.7)) * 1.8 * scale;
    const titleY = baseOverheadY - 132 * scale + titleBob;
    if (equippedRankTitleSprite) {
      drawRankRewardTitleSprite(
        ctx,
        equippedRankTitleSprite.tierId,
        bx,
        titleY,
        132 * scale,
        32 * scale,
        { time: options.time, subtleEffect: activeRenderQuality === 'high' }
      );
    } else if (equippedCustomTitleSprite) {
      drawCustomTitleSprite(
        ctx,
        equippedCustomTitleSprite.id,
        bx,
        titleY,
        148 * scale,
        42 * scale,
        { time: options.time, subtleEffect: activeRenderQuality === 'high' }
      );
    } else if (equippedTitleDef) {
      drawCanvasMissionTitle(ctx, equippedTitleDef, bx, titleY, scale, options.time);
    }
  }

  if (options.rankPoints !== undefined && !options.isDead) {
    const rankSize = 52 * scale;
    const rankOffsetY = hasOverheadTitle ? 176 : 150;
    const badgeY = baseOverheadY - rankOffsetY * scale;

    drawRankBadge(ctx, options.rankPoints, bx, badgeY, rankSize, {
      shadow: false,
      time: undefined,
      subtleEffect: false,
    });

    // Subtle active turn pointer floating cleanly above the rank badge
    if (showUnderHud && options.isActiveTurn) {
      const arrowBob = Math.sin(options.time * 3.8) * 1.6;
      const ay = badgeY - 31 * scale + arrowBob;
      ctx.save();
      ctx.globalAlpha = 0.84;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, ay + 5.5);
      ctx.lineTo(bx - 5.2, ay - 1.8);
      ctx.lineTo(bx + 5.2, ay - 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- 7. ANIMATED FLOATING CHAT / EMOJI BUBBLE (unflipped, floating cleanly above title & rank badge) ---
  if ((options.emoteText || options.emoteEmojiId) && options.emoteTimer && options.emoteTimer > 0) {
    const bubbleOffsetY =
      options.rankPoints !== undefined
        ? hasOverheadTitle
          ? 230
          : 202
        : hasOverheadTitle
        ? 170
        : 132;
    ctx.save();
    ctx.translate(x + (options.deathOffsetX ?? 0), y - bubbleOffsetY * scale);
    drawFloatingChatBubble(ctx, {
      bubbleId: sanitizeChatBubbleId(options.emoteBubbleId),
      text: options.emoteText ?? null,
      emojiDraw: options.emoteEmojiId
        ? (cx, cy, size) => {
            drawMatchEmojiOnCanvas(ctx, options.emoteEmojiId!, cx, cy, size);
          }
        : null,
      timer: options.emoteTimer,
      maxDuration: options.emoteMaxDuration ?? 2.6,
      timeSec: options.time,
      inkColor: INK,
    });
    ctx.restore();
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const a2 = a1 + Math.PI / 5;
    const x1 = Math.cos(a1) * r;
    const y1 = Math.sin(a1) * r;
    const x2 = Math.cos(a2) * (r * 0.46);
    const y2 = Math.sin(a2) * (r * 0.46);
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawComicStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  color: string,
  spikes = 10
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes;
    const r = i % 2 === 0 ? outerR : outerR * 0.56;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner bright core highlight
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha *= 0.42;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes + 0.12;
    const r = i % 2 === 0 ? outerR * 0.58 : outerR * 0.3;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = Math.cos(a) * r;
    const oy = Math.sin(a) * r;
    const ix = Math.cos(mid) * (r * 0.22);
    const iy = Math.sin(mid) * (r * 0.22);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTrainingDummy(
  ctx: CanvasRenderingContext2D,
  dummy: TrainingTargetState
): void {
  const recoil = dummy.recoilAngle;
  const shakeX =
    dummy.flinchTimer > 0
      ? Math.sin(dummy.flinchTimer * 48) * Math.min(1, dummy.flinchTimer / 0.35) * 3.2
      : 0;

  ctx.save();
  ctx.translate(dummy.x + shakeX, dummy.y);
  ctx.scale(dummy.squashX, dummy.squashY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 25, 38, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2.5, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(recoil);

  // Wooden base & post
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-6, -24);
  ctx.lineTo(6, -24);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-6, -78, 12, 76, 4);
  ctx.fill();
  ctx.stroke();

  // Chunky cartoon straw arms
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(-31, -60, 62, 13, 6);
  ctx.fill();
  ctx.stroke();

  // Barrel torso
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.roundRect(-20, -70, 40, 44, 10);
  ctx.fill();
  ctx.stroke();

  // Crisp cartoon Bullseye Target Board
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -49, 19.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(0, -49, 13.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, -49, 8.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, -49, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Oversized Chibi Burlap Head with Bullseye Crosshair
  ctx.fillStyle = '#e7c68b';
  ctx.beginPath();
  ctx.ellipse(0, -90, 21.5, 19.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.roundRect(-13, -74, 26, 6, 3);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -90, 9.5, 0, Math.PI * 2);
  ctx.moveTo(-13, -90);
  ctx.lineTo(13, -90);
  ctx.moveTo(0, -103);
  ctx.lineTo(0, -77);
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(0, -90, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawIceCubeVector(ctx: CanvasRenderingContext2D, r: number): void {
  const hw = r * 0.92;
  const qh = r * 0.48;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Top glossy face
  const topG = ctx.createLinearGradient(-hw * 0.5, -r, hw * 0.5, 0);
  topG.addColorStop(0, '#ffffff');
  topG.addColorStop(0.55, '#e0f2fe');
  topG.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = topG;
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = Math.max(1.2, r * 0.11);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(hw, -qh);
  ctx.lineTo(0, 0.08 * r);
  ctx.lineTo(-hw, -qh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left bright cyan face
  const leftG = ctx.createLinearGradient(-hw, -qh, 0, r);
  leftG.addColorStop(0, '#bae6fd');
  leftG.addColorStop(0.5, '#38bdf8');
  leftG.addColorStop(1, '#0284c7');
  ctx.fillStyle = leftG;
  ctx.beginPath();
  ctx.moveTo(-hw, -qh);
  ctx.lineTo(0, 0.08 * r);
  ctx.lineTo(0, r);
  ctx.lineTo(-hw, qh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right deep sapphire-ice face
  const rightG = ctx.createLinearGradient(0, 0, hw, r);
  rightG.addColorStop(0, '#38bdf8');
  rightG.addColorStop(0.55, '#0369a1');
  rightG.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = rightG;
  ctx.beginPath();
  ctx.moveTo(hw, -qh);
  ctx.lineTo(0, 0.08 * r);
  ctx.lineTo(0, r);
  ctx.lineTo(hw, qh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner frosted specular glare & beveled white edge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.82);
  ctx.lineTo(hw * 0.68, -qh);
  ctx.lineTo(0, -r * 0.14);
  ctx.lineTo(-hw * 0.68, -qh);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-hw * 0.72, -qh * 0.4);
  ctx.lineTo(-hw * 0.18, r * 0.12);
  ctx.lineTo(-hw * 0.42, qh * 1.25);
  ctx.lineTo(-hw * 0.72, qh * 0.9);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(1.0, r * 0.085);
  ctx.beginPath();
  ctx.moveTo(-hw * 0.78, -qh * 0.96);
  ctx.lineTo(0, 0.04 * r);
  ctx.lineTo(hw * 0.78, -qh * 0.96);
  ctx.moveTo(0, 0.08 * r);
  ctx.lineTo(0, r * 0.84);
  ctx.stroke();

  ctx.restore();
}

// Reusable zero-allocation scratch buffers for crater terrain contour sampling
const CRATER_SAMPLES = 10;
const CRATER_BUF_X = new Float64Array(CRATER_SAMPLES + 1);
const CRATER_BUF_Y = new Float64Array(CRATER_SAMPLES + 1);

function traceCraterContour(ctx: CanvasRenderingContext2D, count: number, yOffset: number): void {
  ctx.beginPath();
  ctx.moveTo(CRATER_BUF_X[0]!, CRATER_BUF_Y[0]! + yOffset);
  for (let i = 1; i < count; i++) {
    const prevX = CRATER_BUF_X[i - 1]!;
    const prevY = CRATER_BUF_Y[i - 1]! + yOffset;
    const curX = CRATER_BUF_X[i]!;
    const curY = CRATER_BUF_Y[i]! + yOffset;
    if (i < count - 1) {
      ctx.quadraticCurveTo(prevX, prevY, (prevX + curX) * 0.5, (prevY + curY) * 0.5);
    } else {
      ctx.lineTo(curX, curY);
    }
  }
}

/** Crisp cartoon heart helper used for static DDTank floral/love crater rims & flying heart particles */
function drawCartoonHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fillColor: string,
  strokeColor = '#881337'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1.0, r * 0.2);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.78);
  ctx.bezierCurveTo(-r * 1.28, -r * 0.06, -r * 0.96, -r * 1.16, 0, -r * 0.36);
  ctx.bezierCurveTo(r * 0.96, -r * 1.16, r * 1.28, -r * 0.06, 0, r * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny glossy highlight dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.arc(-r * 0.36, -r * 0.32, Math.max(0.8, r * 0.18), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Crisp static tribal feather emblem for Lança da Tribo scorched crater rims */
function drawStaticRimFeather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#1e1b18';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(-size * 0.15, -size * 0.46, size * 0.95, -size * 0.1);
  ctx.quadraticCurveTo(size * 0.48, size * 0.06, size * 0.85, size * 0.2);
  ctx.quadraticCurveTo(-size * 0.15, size * 0.46, -size, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-size * 1.08, 0.2);
  ctx.lineTo(size * 0.72, 0);
  ctx.stroke();
  ctx.restore();
}

/** Crisp static pointed lotus petal emblem for Flor de Lótus scorched crater rims */
function drawStaticLotusPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  fillColor: string,
  tipColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  // Pointed teardrop lotus petal silhouette
  ctx.moveTo(-size * 0.95, 0);
  ctx.bezierCurveTo(-size * 0.42, -size * 0.62, size * 0.38, -size * 0.58, size * 1.05, 0);
  ctx.bezierCurveTo(size * 0.38, size * 0.58, -size * 0.42, size * 0.62, -size * 0.95, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner soft blush petal highlight & fine center lotus rib
  ctx.fillStyle = tipColor;
  ctx.beginPath();
  ctx.moveTo(-size * 0.55, 0);
  ctx.quadraticCurveTo(size * 0.05, -size * 0.28, size * 0.72, 0);
  ctx.quadraticCurveTo(size * 0.05, size * 0.28, -size * 0.55, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-size * 0.72, 0);
  ctx.lineTo(size * 0.62, 0);
  ctx.stroke();
  ctx.restore();
}

/** Crisp static velvety rose/bouquet petal emblem for Buquê de Flores scorched crater rims */
function drawStaticBouquetPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  fillColor: string,
  strokeColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  // Rounded cupped rose petal silhouette
  ctx.moveTo(-size * 0.75, 0);
  ctx.bezierCurveTo(-size * 0.55, -size * 0.72, size * 0.55, -size * 0.82, size * 0.82, -size * 0.14);
  ctx.quadraticCurveTo(size * 0.95, 0, size * 0.82, size * 0.14);
  ctx.bezierCurveTo(size * 0.55, size * 0.82, -size * 0.55, size * 0.72, -size * 0.75, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft velvet highlight crescent along upper petal fold
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(size * 0.1, -size * 0.2, size * 0.36, size * 0.14, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Enhanced DDTank-Style Sculpted Weapon Craters:
 * Draws recessed cavity depth, deterministic cracked-earth fissures, multi-band scorched/themed
 * crater crusts, fresh-impact cooling glow, subtle lightweight ambient elemental details
 * (smoldering embers/wisps, frost shimmer, bubbling toxic ooze, aqua sheen, 24k gold glints),
 * embedded cropped weapon sprite cutouts, and sharp weapon motifs — all with 0 heap allocations!
 */
function drawWeaponCraterEffects(
  ctx: CanvasRenderingContext2D,
  craters: TerrainCrater[],
  getTerrainY: (x: number) => number,
  time: number,
  minVisibleX: number,
  maxVisibleX: number,
  quality: GraphicsQuality = 'high'
): void {
  if (!craters || craters.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ptCount = CRATER_SAMPLES + 1;
  const stampStep = quality === 'low' ? 3 : 2;
  const isHigh = quality === 'high';
  const isLow = quality === 'low';

  for (let c = 0; c < craters.length; c++) {
    const cr = craters[c]!;
    const halfR = Math.max(12, cr.radius * 0.98);

    // Viewport frustum culling — skip completely off-screen craters!
    if (cr.x + halfR + 34 < minVisibleX || cr.x - halfR - 34 > maxVisibleX) continue;

    // Sample crater contour directly into reusable typed arrays (0 allocations)
    const span = halfR * 2;
    const invSamples = 1 / CRATER_SAMPLES;
    for (let i = 0; i < ptCount; i++) {
      const wx = cr.x - halfR + i * invSamples * span;
      CRATER_BUF_X[i] = wx;
      CRATER_BUF_Y[i] = getTerrainY(wx);
    }

    const isFreezeCrater = cr.effectStyle === 'frost' && cr.weaponKind !== 'snowball' && cr.weaponKind !== 'fridge';
    const spec = getWeaponCraterSpec(cr.weaponKind, isFreezeCrater ? 'freeze' : 'normal');
    const rimW = Math.max(6.8, Math.min(14.5, cr.depth * 0.29));
    const skin = cr.weaponSkin ?? 'default';
    const isDiamondSkin = skin === 'diamond' && !isFreezeCrater;
    const isGoldSkin = skin === 'gold' && !isFreezeCrater;
    const isToxic = !isFreezeCrater && cr.weaponKind === 'toxic_potion';
    const isExplosive = !isFreezeCrater && spec.effectStyle === 'explosive';
    const isFrost = isFreezeCrater || spec.effectStyle === 'frost';
    const isSea = !isFreezeCrater && spec.effectStyle === 'mythic_sea';
    const isMythicDark = !isFreezeCrater && spec.effectStyle === 'mythic_dark';
    const isGoldenStyle = isGoldSkin || (!isFreezeCrater && spec.effectStyle === 'golden');

    const age = Math.max(0, time - cr.createdAt);
    const heatDuration = isDiamondSkin || isGoldSkin ? 4.2 : 2.6;
    const freshHeat = Math.max(0, 1 - age / heatDuration);
    const outerRimCol = isDiamondSkin ? '#0b2545' : isGoldSkin ? '#451a03' : spec.outerRim;
    const innerRimCol = isDiamondSkin ? '#0ea5e9' : isGoldSkin ? '#d97706' : spec.innerRim;
    const edgeHiCol = isDiamondSkin ? '#f0f9ff' : isGoldSkin ? '#fef9c3' : spec.edgeHighlight;

    // 1. Deep recessed carved cavity shadow hugging the excavated terrain wall
    ctx.globalAlpha = 0.36;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = rimW + 10.5;
    traceCraterContour(ctx, ptCount, 6.8);
    ctx.stroke();

    // 2. Deterministic cracked-earth fissures radiating downward into the excavated soil!
    const crackCount = isLow ? 3 : 5;
    const veinColor = isDiamondSkin
      ? '#bae6fd'
      : isExplosive
      ? '#fb923c'
      : isFrost
      ? '#7dd3fc'
      : isToxic
      ? '#a3e635'
      : isMythicDark
      ? cr.weaponKind === 'shadow_axe'
        ? '#22d3ee'
        : cr.weaponKind === 'ninja_katana'
        ? '#fbbf24'
        : '#fb7185'
      : isGoldenStyle
      ? '#fde047'
      : null;

    for (let k = 0; k < crackCount; k++) {
      const idx = Math.max(
        2,
        Math.min(ptCount - 3, Math.round(((k + 0.5) / crackCount) * (ptCount - 4)) + 2)
      );
      const px = CRATER_BUF_X[idx]!;
      const py = CRATER_BUF_Y[idx]!;
      const hash = Math.sin(cr.seed * 3.7 + k * 7.13);
      const dirX = hash * 10.5;
      const lenY = 10 + Math.abs(Math.cos(cr.seed * 2.1 + k * 5.3)) * 12;
      const midX = px + dirX * 0.52 + (hash > 0 ? -3.4 : 3.4);
      const midY = py + lenY * 0.52 + 2.5;
      const endX = px + dirX;
      const endY = py + lenY + 3.5;

      // Dark chiseled earth fracture line
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, py + 2.5);
      ctx.lineTo(midX, midY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Glowing elemental fracture vein inside cracks (brightest when freshly blasted!)
      if (veinColor && (!isLow || freshHeat > 0.1)) {
        const pulse = 0.55 + 0.45 * Math.sin(time * (isDiamondSkin || isGoldSkin ? 4.6 : 3.8) + cr.seed + k * 1.4);
        const veinReach = isDiamondSkin || isGoldSkin ? 0.72 : 0.35;
        ctx.globalAlpha = Math.min(
          0.98,
          (isDiamondSkin || isGoldSkin ? 0.48 : 0.28) + freshHeat * 0.62 + pulse * 0.22
        );
        ctx.strokeStyle = veinColor;
        ctx.lineWidth = (isDiamondSkin || isGoldSkin ? 1.55 : 1.15) + freshHeat * 0.9;
        ctx.beginPath();
        ctx.moveTo(px, py + 2.4);
        ctx.lineTo(midX, midY);
        ctx.lineTo(
          endX * veinReach + midX * (1 - veinReach),
          endY * veinReach + midY * (1 - veinReach)
        );
        ctx.stroke();

        // Crisp specular core inside gold/diamond veins
        if ((isDiamondSkin || isGoldSkin) && isHigh) {
          ctx.globalAlpha = Math.min(0.95, 0.38 + pulse * 0.35 + freshHeat * 0.28);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.85 + freshHeat * 0.4;
          ctx.beginPath();
          ctx.moveTo(px, py + 2.4);
          ctx.lineTo(midX, midY);
          ctx.stroke();
        }
      }
    }

    // 3. Deep outer charred shadow outline hugging the carved crater wall
    ctx.globalAlpha = 0.84;
    ctx.strokeStyle = outerRimCol;
    ctx.lineWidth = rimW + 5.2;
    traceCraterContour(ctx, ptCount, 4.4);
    ctx.stroke();

    // 4. Signature DDTank colored burnt crust band along the crater rim
    ctx.globalAlpha = 0.96;
    ctx.strokeStyle = innerRimCol;
    ctx.lineWidth = rimW * 0.88;
    traceCraterContour(ctx, ptCount, 2.0);
    ctx.stroke();

    // 5. Crisp top specular highlight rim edge
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = edgeHiCol;
    ctx.lineWidth = Math.max(2.2, rimW * 0.28);
    traceCraterContour(ctx, ptCount, 0.3);
    ctx.stroke();

    // 6. Fresh-impact thermal / energy afterglow that cools down smoothly over time!
    if (freshHeat > 0.01) {
      const heatEase = freshHeat * freshHeat;
      if (isDiamondSkin || isGoldSkin) {
        // Outer luminous prestige halo pulse hugging the crater bowl
        ctx.globalAlpha = heatEase * 0.36;
        ctx.strokeStyle = isDiamondSkin ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = rimW * (1.25 + heatEase * 0.85);
        traceCraterContour(ctx, ptCount, 1.4);
        ctx.stroke();
      }
      ctx.globalAlpha = heatEase * (isDiamondSkin || isGoldSkin ? 0.78 : 0.62);
      ctx.strokeStyle = isDiamondSkin
        ? '#e0f2fe'
        : isGoldSkin
        ? '#fef08a'
        : isExplosive
        ? '#fde047'
        : isFrost
        ? '#e0f2fe'
        : isToxic
        ? '#d9f99d'
        : edgeHiCol;
      ctx.lineWidth = rimW * (0.65 + heatEase * 0.55);
      traceCraterContour(ctx, ptCount, 1.2);
      ctx.stroke();
    }

    // 7. Organic scorched pebbles / soot rubble specks blending the crater into the arena soil
    if (!isLow) {
      ctx.fillStyle = outerRimCol;
      ctx.globalAlpha = 0.68;
      for (let i = 1; i <= ptCount - 2; i += 2) {
        const px = CRATER_BUF_X[i]!;
        const py = CRATER_BUF_Y[i]!;
        const jx = Math.sin(cr.seed * 4.3 + i * 3.1) * 4.5;
        const jy = 5.5 + ((i * 7 + Math.floor(cr.seed)) % 5) * 1.4;
        const pr = 1.4 + ((i + Math.floor(cr.seed)) % 3) * 0.65;
        ctx.beginPath();
        ctx.ellipse(px + jx, py + jy, pr * 1.25, pr * 0.85, jx * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8. Subtle, lightweight ambient elemental life on craters (0 allocations, frustum-culled!)
    if (!isLow) {
      const midIdx = Math.floor(ptCount * 0.5);
      const centerX = CRATER_BUF_X[midIdx]!;
      const centerY = CRATER_BUF_Y[midIdx]!;

      if (isDiamondSkin) {
        // Pure Diamond Crater: shimmering crystal basin sheen + faceted diamond spires + rising stardust + twinkles
        const shimmer = 0.5 + 0.5 * Math.sin(time * 3.8 + cr.seed);
        ctx.globalAlpha = 0.34 + shimmer * 0.22 + freshHeat * 0.2;
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = Math.max(4.4, rimW * 0.72);
        traceCraterContour(ctx, ptCount, 0.7);
        ctx.stroke();

        ctx.globalAlpha = 0.62 + shimmer * 0.28;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.8, rimW * 0.24);
        traceCraterContour(ctx, ptCount, -0.4);
        ctx.stroke();

        // Faceted pure-diamond crystal shards embedded along the crater rim
        const spireCount = isHigh ? 5 : 3;
        for (let s = 0; s < spireCount; s++) {
          const si = Math.max(
            2,
            Math.min(ptCount - 3, Math.round(((s + 0.5) / spireCount) * (ptCount - 4)) + 2)
          );
          const sx = CRATER_BUF_X[si]!;
          const sy = CRATER_BUF_Y[si]! + 1.6;
          const sh = 6.2 + ((s * 3 + Math.floor(cr.seed * 7)) % 5) * 1.45;
          const sw = 3.4 + (s % 2) * 0.9;
          const tilt = Math.sin(cr.seed * 2.1 + s * 3.7) * 2.4;

          ctx.globalAlpha = 0.96;
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = '#0c4a6e';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(sx - sw, sy + 1.6);
          ctx.lineTo(sx - sw * 0.45 + tilt * 0.4, sy - sh * 0.62);
          ctx.lineTo(sx + tilt, sy - sh);
          ctx.lineTo(sx + sw * 0.55 + tilt * 0.4, sy - sh * 0.55);
          ctx.lineTo(sx + sw, sy + 1.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Brilliant left ice-white facet plane
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.moveTo(sx - sw * 0.8, sy + 1.1);
          ctx.lineTo(sx - sw * 0.38 + tilt * 0.4, sy - sh * 0.58);
          ctx.lineTo(sx + tilt, sy - sh + 0.8);
          ctx.lineTo(sx + tilt * 0.12, sy + 1.1);
          ctx.closePath();
          ctx.fill();

          // Razor-white specular crown edge
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(sx + tilt, sy - sh + 0.8);
          ctx.lineTo(sx - sw * 0.35 + tilt * 0.4, sy - sh * 0.58);
          ctx.stroke();
        }

        // Rising pure diamond crystal motes
        const dMotes = isHigh ? 4 : 2;
        for (let m = 0; m < dMotes; m++) {
          const mp = (time * 0.68 + cr.seed * 0.19 + m / dMotes) % 1;
          const mx =
            centerX +
            (m - (dMotes - 1) * 0.5) * (halfR * 0.42) +
            Math.sin(mp * 5.8 + cr.seed + m * 1.7) * 4.5;
          const my = centerY - 2 - mp * 26;
          const ma = Math.sin(mp * Math.PI) * 0.92;
          const mr = 2.0 + (1 - mp * 0.45) * 1.9;
          ctx.globalAlpha = ma;
          ctx.fillStyle = m % 2 === 0 ? '#ffffff' : '#bae6fd';
          ctx.beginPath();
          ctx.moveTo(mx, my - mr);
          ctx.lineTo(mx + mr * 0.68, my);
          ctx.lineTo(mx, my + mr);
          ctx.lineTo(mx - mr * 0.68, my);
          ctx.closePath();
          ctx.fill();
        }

        // Multi-point staggered twinkling diamond star glints
        const dGlints = isHigh ? 4 : 2;
        for (let g = 0; g < dGlints; g++) {
          const ph = (time * 1.55 + cr.seed * 0.37 + g * (1 / dGlints)) % 1;
          const gi = 2 + (Math.floor(time * 1.55 + cr.seed * 5 + g * 4) % Math.max(1, ptCount - 4));
          const tw = Math.sin(ph * Math.PI);
          if (tw > 0.12) {
            ctx.globalAlpha = tw * 0.98;
            drawTinySparkle(
              ctx,
              CRATER_BUF_X[gi]!,
              CRATER_BUF_Y[gi]! - 2.4 - (g % 2) * 3.0,
              (4.2 + (g % 2) * 1.4) * tw,
              g % 2 === 0 ? '#ffffff' : '#bae6fd'
            );
          }
        }
      } else if (isExplosive) {
        // Gently pulsing smoldering ember coals on the crater floor
        const coalPulse = 0.55 + 0.45 * Math.sin(time * 4.6 + cr.seed);
        for (let k = -1; k <= 1; k++) {
          const ci = Math.max(2, Math.min(ptCount - 3, midIdx + k * 3));
          const cx = CRATER_BUF_X[ci]!;
          const cy = CRATER_BUF_Y[ci]! + 2.4;
          ctx.globalAlpha = (0.35 + freshHeat * 0.45 + coalPulse * 0.25) * 0.9;
          ctx.fillStyle = k === 0 ? '#fde047' : '#f97316';
          ctx.beginPath();
          ctx.ellipse(cx, cy, 3.2 + coalPulse * 1.1, 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle curling smoke/heat wisps rising from freshly blasted explosive craters (fades after 14s)
        const smokeStrength = Math.max(0, 1 - age / 14);
        if (smokeStrength > 0.04) {
          const wispCount = isHigh ? 3 : 2;
          for (let w = 0; w < wispCount; w++) {
            const phase = (time * 0.55 + cr.seed * 0.17 + w / wispCount) % 1;
            const wx =
              centerX +
              (w - 1) * halfR * 0.34 +
              Math.sin(phase * 6.5 + cr.seed + w * 2) * (5 + phase * 6);
            const wy = centerY - 2 - phase * 30;
            const wr = 3.2 + phase * 6.2;
            const wAlpha = Math.sin(phase * Math.PI) * 0.26 * smokeStrength;
            ctx.globalAlpha = wAlpha;
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.arc(wx, wy, wr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (isFrost) {
        // Chilling crystalline frost sheen + animated glinting ice sparkles
        ctx.globalAlpha = 0.26 + Math.sin(time * 2.8 + cr.seed) * 0.06;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = rimW * 0.55;
        traceCraterContour(ctx, ptCount, -1.0);
        ctx.stroke();

        const glintIdx = 2 + (Math.floor(time * 1.4 + cr.seed) % Math.max(1, ptCount - 4));
        const gx = CRATER_BUF_X[glintIdx]!;
        const gy = CRATER_BUF_Y[glintIdx]! - 1.5;
        const tw = Math.sin((time * 1.4 + cr.seed) % 1 * Math.PI);
        if (tw > 0.15) {
          ctx.globalAlpha = tw * 0.92;
          drawTinySparkle(ctx, gx, gy, 3.6 * tw, '#ffffff');
        }
      } else if (isToxic) {
        // Glossy bubbling neon-green acid ooze pool + rising popping acid bubbles!
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = Math.max(3.2, rimW * 0.42);
        traceCraterContour(ctx, ptCount, 1.4);
        ctx.stroke();

        const bCount = isHigh ? 3 : 2;
        for (let b = 0; b < bCount; b++) {
          const bp = (time * 0.95 + cr.seed * 0.23 + b / bCount) % 1;
          const bi = Math.max(2, Math.min(ptCount - 3, midIdx + (b - 1) * 3));
          const bx = CRATER_BUF_X[bi]! + Math.sin(bp * 5 + b) * 3.5;
          const by = CRATER_BUF_Y[bi]! - bp * 12;
          const br = (1.8 + bp * 2.8) * (1 - bp * 0.25);
          ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.9;
          ctx.fillStyle = '#d9f99d';
          ctx.strokeStyle = '#365314';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (isSea) {
        // Wet shimmering aqua water sheen along the crater basin
        const waveShift = Math.sin(time * 3.4 + cr.seed) * 0.12;
        ctx.globalAlpha = 0.34 + waveShift;
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = Math.max(2.6, rimW * 0.36);
        traceCraterContour(ctx, ptCount, 0.8);
        ctx.stroke();
      } else if (isGoldenStyle) {
        // Upgraded 24k Golden Crater: warm molten gold rim sheen + embedded gold nuggets + rising stardust + twinkles
        const gPulse = 0.5 + 0.5 * Math.sin(time * 3.4 + cr.seed);
        ctx.globalAlpha = (isGoldSkin ? 0.38 : 0.26) + gPulse * 0.18 + freshHeat * 0.22;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = Math.max(4.0, rimW * (isGoldSkin ? 0.68 : 0.5));
        traceCraterContour(ctx, ptCount, 0.9);
        ctx.stroke();

        if (isGoldSkin) {
          ctx.globalAlpha = 0.58 + gPulse * 0.26;
          ctx.strokeStyle = '#fefce8';
          ctx.lineWidth = Math.max(1.6, rimW * 0.22);
          traceCraterContour(ctx, ptCount, -0.3);
          ctx.stroke();

          // Gleaming sculpted 24k gold nuggets tucked along the gilded crater lip
          const nugCount = isHigh ? 5 : 3;
          for (let n = 0; n < nugCount; n++) {
            const ni = Math.max(
              2,
              Math.min(ptCount - 3, Math.round(((n + 0.45) / nugCount) * (ptCount - 4)) + 2)
            );
            const nx = CRATER_BUF_X[ni]!;
            const ny = CRATER_BUF_Y[ni]! + 2.0;
            const nr = 3.2 + (n % 2) * 1.1;
            ctx.globalAlpha = 0.96;
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.ellipse(nx, ny, nr * 1.25, nr * 0.85, Math.sin(cr.seed + n * 2.1) * 0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.ellipse(nx - nr * 0.28, ny - nr * 0.26, nr * 0.55, nr * 0.34, -0.25, 0, Math.PI * 2);
            ctx.fill();
          }

          // Rising 24k golden stardust motes floating upward from the gilded cavity
          const gMotes = isHigh ? 4 : 2;
          for (let m = 0; m < gMotes; m++) {
            const mp = (time * 0.62 + cr.seed * 0.23 + m / gMotes) % 1;
            const mx =
              centerX +
              (m - (gMotes - 1) * 0.5) * (halfR * 0.4) +
              Math.sin(mp * 5.2 + cr.seed + m * 1.9) * 4.2;
            const my = centerY - 2 - mp * 24;
            const ma = Math.sin(mp * Math.PI) * 0.88;
            const mr = 1.7 + (1 - mp * 0.4) * 1.6;
            ctx.globalAlpha = ma;
            ctx.fillStyle = m % 2 === 0 ? '#fef9c3' : '#facc15';
            ctx.beginPath();
            ctx.arc(mx, my, mr, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Gleaming 24k gold star twinkles along gilded crater rim
        const gCount = isGoldSkin ? (isHigh ? 4 : 2) : isHigh ? 2 : 1;
        for (let g = 0; g < gCount; g++) {
          const ph = (time * 1.45 + cr.seed * 0.31 + g * (1 / gCount)) % 1;
          const gi = 2 + (Math.floor(time * 1.45 + cr.seed * 3 + g * 5) % Math.max(1, ptCount - 4));
          const tw = Math.sin(ph * Math.PI);
          if (tw > 0.12) {
            ctx.globalAlpha = tw * 0.96;
            drawTinySparkle(
              ctx,
              CRATER_BUF_X[gi]!,
              CRATER_BUF_Y[gi]! - 2.0 - (g % 2) * 2.5,
              (isGoldSkin ? 4.4 : 3.8) * tw,
              g % 2 === 0 ? '#ffffff' : '#fef08a'
            );
          }
        }
      } else if (isMythicDark) {
        // Subtle pulsing arcane dark-energy aura along the scorched shadow lip
        const arcanePulse = 0.5 + 0.5 * Math.sin(time * 3.6 + cr.seed);
        ctx.globalAlpha = 0.2 + arcanePulse * 0.22;
        ctx.strokeStyle = edgeHiCol;
        ctx.lineWidth = Math.max(2.4, rimW * 0.34);
        traceCraterContour(ctx, ptCount, 1.5);
        ctx.stroke();
      }
    }

    // 9. Paste static cropped cutouts from the weapon's own sprite along the scorched rim!
    if (!isFreezeCrater) {
      const frags = getWeaponSpriteFragments(cr.weaponKind, skin);
      if (frags && frags.length > 0) {
        const seedInt = Math.floor(cr.seed * 13);
        const stampSize = Math.max(15, Math.min(25, cr.radius * 0.38));
        let fragCursor = seedInt;
        for (let i = 2; i <= ptCount - 3; i += stampStep) {
          const px = CRATER_BUF_X[i]!;
          const py = CRATER_BUF_Y[i]!;
          const slope = Math.atan2(
            CRATER_BUF_Y[i + 1]! - CRATER_BUF_Y[i - 1]!,
            CRATER_BUF_X[i + 1]! - CRATER_BUF_X[i - 1]!
          );
          const tiltJitter = Math.sin(cr.seed + i * 2.3) * 0.36;
          const sz = stampSize * (0.86 + ((seedInt + i) % 3) * 0.11);

          ctx.save();
          ctx.translate(px, py + 2.2);
          ctx.rotate(slope + tiltJitter);
          // Subtle grounded contact shadow so sprite fragments sit firmly in the blasted rim
          if (!isLow) {
            ctx.globalAlpha = 0.32;
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.ellipse(0, 2.2, sz * 0.36, sz * 0.16, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 0.96;
          drawWeaponSpriteFragment(ctx, cr.weaponKind, fragCursor, sz, skin);
          ctx.restore();
          fragCursor += 1;
        }
      }
    }

    // 10. Upgraded DDTank border accents tucked along the burnt rim
    const motif = spec.rimMotif;
    if (motif !== 'none') {
      const motifStep = isLow ? 4 : 2;
      for (let i = 1; i <= ptCount - 2; i += motifStep) {
        const px = CRATER_BUF_X[i]!;
        const py = CRATER_BUF_Y[i]!;
        const slope = Math.atan2(
          CRATER_BUF_Y[Math.min(ptCount - 1, i + 1)]! - CRATER_BUF_Y[Math.max(0, i - 1)]!,
          CRATER_BUF_X[Math.min(ptCount - 1, i + 1)]! - CRATER_BUF_X[Math.max(0, i - 1)]!
        );

        if (motif === 'hearts') {
          const isRed = (i + Math.floor(cr.seed)) % 2 === 0;
          ctx.globalAlpha = 0.96;
          drawCartoonHeart(
            ctx,
            px,
            py + 1.4,
            isRed ? 5.4 : 4.4,
            isRed ? '#f43f5e' : '#f9a8d4',
            '#881337'
          );
        } else if (motif === 'feathers') {
          const fPalette =
            cr.weaponKind === 'celestial_boomerang'
              ? ['#ffffff', '#bae6fd', '#fde047']
              : ['#dc2626', '#14b8a6', '#e7d3b0'];
          const col = fPalette[(i + Math.floor(cr.seed)) % fPalette.length]!;
          ctx.globalAlpha = 0.96;
          drawStaticRimFeather(
            ctx,
            px,
            py + 2.0,
            6.8,
            slope + Math.sin(cr.seed + i * 1.9) * 0.55,
            col
          );
        } else if (motif === 'lotus_petals') {
          const lotusFills = ['#ec4899', '#f472b6', '#f9a8d4', '#fbcfe8'];
          const fillCol = lotusFills[(i + Math.floor(cr.seed)) % lotusFills.length]!;
          const tipCol = (i + Math.floor(cr.seed)) % 2 === 0 ? 'rgba(253, 242, 248, 0.68)' : 'rgba(251, 207, 232, 0.58)';
          ctx.globalAlpha = 0.96;
          drawStaticLotusPetal(
            ctx,
            px,
            py + 1.4,
            6.0 + ((i + Math.floor(cr.seed)) % 2) * 1.1,
            slope + Math.sin(cr.seed + i * 2.05) * 0.62,
            fillCol,
            tipCol
          );
        } else if (motif === 'bouquet_petals') {
          const bIdx = (i + Math.floor(cr.seed)) % 4;
          const bFill = bIdx === 0 ? '#e11d48' : bIdx === 1 ? '#f9a8d4' : bIdx === 2 ? '#facc15' : '#fb7185';
          const bStroke = bIdx === 2 ? '#a16207' : '#881337';
          ctx.globalAlpha = 0.96;
          drawStaticBouquetPetal(
            ctx,
            px,
            py + 1.4,
            5.4 + (bIdx % 2) * 0.9,
            slope + Math.sin(cr.seed + i * 2.3) * 0.65,
            bFill,
            bStroke
          );
        } else if (motif === 'petals') {
          ctx.save();
          ctx.translate(px, py + 1.2);
          ctx.rotate(slope + Math.sin(cr.seed + i * 2.1) * 0.6);
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = i % 3 === 0 ? '#fce7f3' : '#f472b6';
          ctx.strokeStyle = '#9d174d';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(-5.0, 0);
          ctx.quadraticCurveTo(0, -3.6, 5.0, 0);
          ctx.quadraticCurveTo(0, 3.6, -5.0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (motif === 'embers') {
          // Glowing magma crack + hot ember coal accent
          const dx = Math.sin(cr.seed + i * 3.1) * 7.8;
          const dy = 10.0 + (i % 3) * 3.8;
          const glow = isLow ? 0.85 : 0.72 + 0.28 * Math.sin(time * 4.2 + cr.seed + i);
          ctx.globalAlpha = 0.9 * glow;
          ctx.strokeStyle = '#7c2d12';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(px, py + 1.5);
          ctx.lineTo(px + dx * 0.5, py + dy * 0.55);
          ctx.lineTo(px + dx, py + dy);
          ctx.stroke();
          ctx.strokeStyle = i % 2 === 0 ? '#fb923c' : '#fde047';
          ctx.lineWidth = 1.65;
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(px, py + 1.6, 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (motif === 'frost') {
          // Faceted dual-tone crystal ice shard jutting from the rim
          const sh = 7.2 + ((i * 5 + Math.floor(cr.seed)) % 6);
          const tilt = ((i % 3) - 1) * 2.6;
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = '#075985';
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(px - 4.0, py + 2.2);
          ctx.lineTo(px + tilt, py - sh);
          ctx.lineTo(px + 4.0, py + 2.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Bright crystalline highlight face
          ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
          ctx.beginPath();
          ctx.moveTo(px - 3.2, py + 1.6);
          ctx.lineTo(px + tilt, py - sh + 1.0);
          ctx.lineTo(px + tilt * 0.25, py + 1.6);
          ctx.closePath();
          ctx.fill();
        } else if (motif === 'crosses') {
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#ffffff';
          ctx.strokeStyle = '#7f1d1d';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.roundRect(px - 4.4, py - 0.5, 8.8, 3.0, 0.8);
          ctx.roundRect(px - 1.5, py - 3.4, 3.0, 8.8, 0.8);
          ctx.fill();
          ctx.stroke();
        } else if (motif === 'stars') {
          const starCol = i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#ef4444' : '#4ade80';
          ctx.globalAlpha = 0.95;
          drawStar(ctx, px, py + 1.0, 4.5, starCol);
        } else if (motif === 'slashes') {
          // Sharp tapered blade gouge with crisp metallic gleam
          const slashLean = ((i % 2 === 0 ? 1 : -1) * 4.5);
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = outerRimCol;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(px - slashLean * 0.7, py - 0.8);
          ctx.lineTo(px + slashLean, py + 10.2);
          ctx.stroke();
          ctx.strokeStyle = edgeHiCol;
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.moveTo(px - slashLean * 0.6, py - 1.1);
          ctx.lineTo(px + slashLean * 0.88, py + 8.8);
          ctx.stroke();
        } else if (motif === 'bubbles') {
          // Palette-aware glossy bubbles (toxic neon green vs aquatic sky-cyan)
          const br = 2.8 + (i % 3) * 0.9;
          ctx.globalAlpha = 0.94;
          ctx.fillStyle = isToxic ? 'rgba(163, 230, 53, 0.58)' : 'rgba(103, 232, 249, 0.48)';
          ctx.strokeStyle = isToxic ? '#365314' : '#bae6fd';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(px, py + 0.8, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
          ctx.beginPath();
          ctx.arc(px - br * 0.3, py + 0.8 - br * 0.3, Math.max(0.7, br * 0.28), 0, Math.PI * 2);
          ctx.fill();
        } else if (motif === 'sparkles') {
          const tw = isLow ? 1 : 0.72 + 0.28 * Math.sin(time * 4.4 + cr.seed + i * 1.3);
          ctx.globalAlpha = 0.94 * tw;
          drawTinySparkle(ctx, px, py + 0.6, 3.1 * tw, edgeHiCol);
        }
      }
    }
  }

  ctx.restore();
}

export function renderGameScene(input: RenderSceneInput): void {
  const {
    ctx,
    width,
    height,
    arenaId,
    worldWidth,
    getTerrainY,
    camX,
    camY,
    camZoom,
    shakeX,
    shakeY,
    time,
    wind,
    fighters,
    activeSlotId,
    teamSize = 1,
    trainingTarget,
    projectiles,
    stuckWeapons,
    terrainMarks = [],
    terrainCraters = [],
    getCraterDepthAt,
    particles,
    callouts,
    drag,
    props,
    clouds,
    isAiming,
    activeFighterSide,
    screenFlashAlpha,
    screenFlashColor,
    settings,
    zoomMode = 'normal',
    localSide = 'left',
    viewerSide,
    isKillCam = false,
    activeHeldSpecialKind = 'normal',
    powerAlerts = [],
    deathCinema = null,
  } = input;

  const effectiveViewerSide: 'left' | 'right' = viewerSide ?? localSide;
  const isHiddenEnemy = (f: FighterState): boolean =>
    !isKillCam && !f.isDead && f.invisibleTurns > 0 && f.side !== effectiveViewerSide;
  const isStealthAlly = (f: FighterState): boolean =>
    !f.isDead && f.invisibleTurns > 0 && f.side === effectiveViewerSide;

  const theme = ARENA_MAP[arenaId];
  const graphicsQuality: GraphicsQuality = settings.graphicsQuality ?? 'high';
  activeRenderQuality = graphicsQuality;

  // 1. Rich Multi-Layered Animated Arena Backdrop (Sky, Landmarks, Parallax, Wildlife & Atmosphere)
  drawArenaBackdrop({
    ctx,
    arenaId,
    width,
    height,
    camX,
    time,
    wind,
    clouds,
    quality: graphicsQuality,
  });

  // 2. World-Space Camera Transform
  ctx.save();
  ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-camX, -camY);

  // Layered Terrain Polygon & Swaying Flora / Rooftop Markings (adaptive resolution by graphics quality)
  const step =
    graphicsQuality === 'low'
      ? camZoom < 0.45
        ? 22
        : 16
      : graphicsQuality === 'medium'
      ? camZoom < 0.45
        ? 16
        : 12
      : camZoom < 0.45
      ? 14
      : 10;
  const safeZoom = Math.max(0.18, camZoom);
  const halfVisibleW = width / (2 * safeZoom);
  const marginX = Math.max(260, step * 14);
  const startX = Math.floor((camX - halfVisibleW - marginX) / step) * step;
  const endX = Math.ceil((camX + halfVisibleW + marginX) / step) * step;
  const topY = camY - height / (2 * safeZoom) - 280;
  const bottomY = camY + height / (2 * safeZoom) + 960;

  // Environment Props (frustum-culled, abyss-aware & scaled to graphics quality)
  drawArenaPropsList(
    ctx,
    arenaId,
    props,
    getTerrainY,
    time,
    wind,
    graphicsQuality,
    startX,
    endX,
    getCraterDepthAt
  );

  drawArenaTerrain({
    ctx,
    arenaId,
    startX,
    endX,
    bottomY,
    step,
    getTerrainY,
    getCraterDepthAt,
    time,
    wind,
    quality: graphicsQuality,
  });

  // Static DDTank-Style Weapon Scorched Crater Borders with Cropped Weapon Sprite Cutouts (frustum-culled!)
  drawWeaponCraterEffects(ctx, terrainCraters, getTerrainY, time, startX, endX, graphicsQuality);
  void terrainMarks;
  void theme;

  // Stuck Weapons in Terrain (frustum-culled + damped impact vibration wobble!)
  stuckWeapons.forEach((sw) => {
    if (sw.attachedTo) return;
    if (sw.x < startX - 90 || sw.x > endX + 90) return;
    const wobble =
      sw.wobbleTimer > 0
        ? Math.sin(sw.wobbleTimer * 56) * (sw.wobbleTimer / 0.45) * sw.wobbleAmp
        : 0;
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.rotate(sw.angle + wobble);
    ctx.globalAlpha = Math.min(1, sw.ttl);
    drawWeaponShape(ctx, sw.kind, 1.06, time, sw.skin ?? 'default');
    ctx.restore();
  });

  // Ghost previous shot arc
  if (isAiming && settings.showGhostArc && drag.ghostPoints.length > 1) {
    ctx.save();
    drag.ghostPoints.forEach((pt, idx) => {
      const alpha = Math.max(0.08, (0.36 - idx * 0.025) * settings.aimOpacity);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = settings.aimColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Active Aiming Dotted Arc Preview (flowing animated trajectory — hidden when hovering the Cancel X button)
  if (isAiming && drag.active && !drag.cancelHovered && drag.previewPoints.length > 1) {
    drawAimTrajectory(ctx, drag.previewPoints, settings, time);
  }

  // Draw Equipped Passive Pets patrolling back-and-forth behind each alive fighter with real-world stature & live mood reactions!
  fighters.forEach((f) => {
    if (!f.petId || f.isDead || f.deathHidden || f.fallingIntoAbyss) return;
    if (isHiddenEnemy(f)) return;
    const anchorOffset = getPetBattleAnchorOffset(f.petId);
    const petScale = getPetWorldScale(f.petId);
    const petIsFlying = isFlyingPet(f.petId);
    const anchorX = f.x - f.facing * anchorOffset;
    const seed = (f.side === 'right' ? 1.85 : 0) + f.slotIndex * 1.15;
    const patrol = computePetPatrol(f.petId, f.facing, time, seed);
    const isOwnerWalking = f.walkDir !== 0;
    const petX = anchorX + (isOwnerWalking ? patrol.offsetX * 0.35 : patrol.offsetX);
    const petGroundY = getTerrainY(petX) + patrol.offsetY;
    const petSlope = petIsFlying
      ? 0
      : Math.atan2(getTerrainY(petX + 10) - getTerrainY(petX - 10), 20);
    const hasReact = f.petReactTimer > 0;
    const reactType = f.petReactType;
    const petMood: PetMood =
      f.hurtTimer > 0 || (hasReact && (reactType === 'owner_hit' || reactType === 'owner_headshot'))
        ? 'hurt'
        : f.frozenTurns > 0 || (hasReact && reactType === 'owner_freeze')
        ? 'frozen'
        : f.dizzy
        ? 'dizzy'
        : f.victoryJumpTimer > 0 ||
          (hasReact && reactType === 'owner_victory') ||
          f.emoteText === 'BOA!' ||
          f.emoteText === 'CRÍTICO!' ||
          f.emoteText === 'NA MOSCA!'
        ? 'happy'
        : f.smoothAimPower > 0.14
        ? 'aiming'
        : 'idle';

    const allyStealth = isStealthAlly(f);
    if (allyStealth) {
      ctx.save();
      ctx.globalAlpha = 0.34 + Math.sin(time * 3.4 + f.slotIndex) * 0.05;
    }
    drawPet(ctx, f.petId, petX, petGroundY, isOwnerWalking ? f.facing : patrol.facing, {
      time: time + seed,
      scale: petScale,
      slope: petSlope,
      walkSpeed: isOwnerWalking ? 1 : patrol.walkSpeed,
      bankAngle: patrol.bankAngle,
      mood: petMood,
      reactionIntensity: hasReact ? Math.min(1, f.petReactTimer / 0.85) : f.hurtTimer > 0 ? 0.9 : 0,
      pendant: f.petPendant,
      pendantLetter: f.petPendantLetter,
    });
    if (allyStealth) {
      ctx.restore();
    }
  });

  // Draw Redesigned 2D Cartoon Fighters with Articulated 2-Bone Springs & Under-Character Name/HP
  fighters.forEach((f) => {
    // Invisible opponents are completely hidden from the opposing team!
    if (isHiddenEnemy(f)) return;

    const isThisActive = activeSlotId ? f.slotId === activeSlotId : f.side === activeFighterSide;
    const isCurrentShooter = isAiming && isThisActive;
    const fighterHeldSpecial: 'normal' | 'freeze' | 'paper_plane' =
      isThisActive && !f.isDead && f.frozenTurns <= 0 ? activeHeldSpecialKind : 'normal';
    const isBackwardPose =
      (f.smoothAimPower > 0.04 && f.smoothAimAngle > 90) ||
      (f.throwAnimTimer > 0 && Boolean(f.lastAim && f.lastAim.angleDeg > 90));
    const renderFacing: 1 | -1 = isBackwardPose ? (f.facing === 1 ? -1 : 1) : f.facing;
    const renderAimAngle = f.smoothAimAngle > 90 ? 180 - f.smoothAimAngle : f.smoothAimAngle;
    const allyStealth = isStealthAlly(f);

    if (allyStealth) {
      // Subtle translucent violet-cyan stealth mist under feet (visible only to self & allies)
      ctx.save();
      const mistX = f.x + f.bodyOffsetX;
      const mistY = f.y + Math.min(0, f.bodyOffsetY);
      const mistG = ctx.createRadialGradient(mistX, mistY - 12, 4, mistX, mistY - 12, 48);
      mistG.addColorStop(0, 'rgba(167, 139, 250, 0.24)');
      mistG.addColorStop(0.65, 'rgba(56, 189, 248, 0.10)');
      mistG.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = mistG;
      ctx.beginPath();
      ctx.ellipse(mistX, mistY - 6, 46, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.4 + Math.sin(time * 3.2 + f.slotIndex) * 0.05;
    }

    const fighterDrawOpts = {
      time,
      hpRatio: f.hp / f.maxHp,
      displayHpRatio: f.displayHp / f.maxHp,
      damageTrailRatio: f.damageTrailHp / f.maxHp,
      currentHp: f.hp <= 0 ? 0 : f.displayHp,
      maxHp: f.maxHp,
      energyRatio: f.displayEnergy / Math.max(1, f.maxEnergy),
      currentEnergy: f.displayEnergy,
      maxEnergy: f.maxEnergy,
      frozenTurns: f.frozenTurns,
      smoothAimPower: f.smoothAimPower,
      smoothAimAngle: renderAimAngle,
      isAimingNow: f.smoothAimPower > 0.05,
      hurtTimer: f.hurtTimer,
      throwAnimTimer: f.throwAnimTimer,
      dizzy: f.dizzy,
      showWeapon: !f.isDead && (isCurrentShooter || f.throwAnimTimer <= 0),
      heldSpecialKind: fighterHeldSpecial,
      squashX: f.squashX,
      squashY: f.squashY,
      bodyOffsetX: f.bodyOffsetX,
      bodyOffsetY: f.bodyOffsetY,
      torsoTilt: f.torsoTilt,
      headTilt: f.headTilt,
      hairSwing: f.hairSwing,
      readyBlend: f.readyBlend,
      stridePhase: f.stridePhase,
      walkBlend: f.walkBlend,
      lastLaunchAngle: f.lastLaunchAngle,
      terrainSlope: f.terrainSlope,
      throwArmAngle: f.throwArmAngle,
      frontArmAngle: f.frontArmAngle,
      lookTargetX: f.lookTargetX,
      lookTargetY: f.lookTargetY,
      isBlinking: f.isBlinking,
      victoryJumpTimer: f.victoryJumpTimer,
      deathOffsetX: f.deathOffsetX,
      deathOffsetY: f.deathOffsetY,
      deathRot: f.deathRot,
      deathScale: f.deathScale,
      deathHidden: f.deathHidden,
      wind,
      emoteText: f.emoteText,
      emoteEmojiId: f.emoteEmojiId,
      emoteBubbleId: f.emoteBubbleId,
      emoteTimer: f.emoteTimer,
      emoteMaxDuration: f.emoteMaxDuration,
      rankPoints: f.rankPoints,
      level: f.level,
      vipLevel: f.vipLevel,
      selectedTitle: f.selectedTitle,
      isDead: f.isDead,
      nameLabel: f.label,
      showUnderHud: true,
      isActiveTurn: isThisActive,
      side: f.side,
      weaponSkin: f.weaponSkin,
      outfitId: f.outfitId,
      outfitColor: f.outfitColor,
      wingsId: f.wingsId,
      eyesId: f.eyesId,
      mouthId: f.mouthId,
      hairId: f.hairId,
      hairColor: f.hairColor,
      earringId: f.earringId,
      hatId: f.hatId,
    };

    drawFighter(ctx, f.characterId, f.weaponKind, f.x, f.y, renderFacing, fighterDrawOpts);

    if (allyStealth) {
      ctx.restore();
      // Sleek minimal ally-only stealth badge showing remaining invisible turns
      ctx.save();
      const bx = f.x + f.bodyOffsetX;
      const by = f.y - 108 + Math.min(0, f.bodyOffsetY) + Math.sin(time * 2.8 + f.slotIndex) * 1.5;
      ctx.translate(bx, by);
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = 'rgba(30, 27, 75, 0.72)';
      ctx.strokeStyle = 'rgba(196, 181, 253, 0.62)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-34, -8.5, 68, 17, 8.5);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 9px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ddd6fe';
      ctx.fillText(`INVIS · ${f.invisibleTurns}T`, 0, 0.5);
      ctx.restore();
    }

    // Round Spherical Energy Shield Dome around the fighter (with live % durability arc & turns)
    if (!f.isDead && !f.deathHidden && f.shieldTurns > 0 && f.shieldHp > 0) {
      const pct = Math.max(0, Math.min(1, f.shieldHp / Math.max(1, f.shieldMaxHp)));
      const sx = f.x + f.bodyOffsetX;
      const sy = f.y - 46 + Math.min(0, f.bodyOffsetY);
      const sr = 56;
      const breathe = 1 + Math.sin(time * 3.6 + f.slotIndex) * 0.016;
      const isLow = pct <= 0.3;
      const isMid = !isLow && pct <= 0.6;
      const rimColor = isLow ? '#fb7185' : isMid ? '#fbbf24' : '#38bdf8';
      const rimBright = isLow ? '#fecdd3' : isMid ? '#fef08a' : '#bae6fd';
      const fillOuter = isLow
        ? 'rgba(244, 63, 94, 0.24)'
        : isMid
        ? 'rgba(245, 158, 11, 0.20)'
        : 'rgba(56, 189, 248, 0.22)';
      const fillMid = isLow
        ? 'rgba(244, 63, 94, 0.07)'
        : isMid
        ? 'rgba(245, 158, 11, 0.06)'
        : 'rgba(56, 189, 248, 0.06)';

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(breathe, breathe);
      if (allyStealth) ctx.globalAlpha = 0.55;

      // Soft translucent spherical dome body
      const domeG = ctx.createRadialGradient(-sr * 0.22, -sr * 0.28, sr * 0.14, 0, 0, sr);
      domeG.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
      domeG.addColorStop(0.68, fillMid);
      domeG.addColorStop(0.92, fillOuter);
      domeG.addColorStop(1, rimBright);
      ctx.fillStyle = domeG;
      ctx.beginPath();
      ctx.arc(0, 0, sr, 0, Math.PI * 2);
      ctx.fill();

      // Subtle base ring outline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, sr, 0, Math.PI * 2);
      ctx.stroke();

      // Live circular durability gauge arc around the shield perimeter
      ctx.save();
      if (useCanvasShadows()) {
        ctx.shadowColor = rimColor;
        ctx.shadowBlur = 9;
      }
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, sr, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pct);
      ctx.stroke();
      ctx.restore();

      // Curved glass specular crescent highlight (upper-left)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, sr - 6, -Math.PI * 0.84, -Math.PI * 0.46);
      ctx.stroke();

      // Secondary subtle shimmer opposite arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, sr - 6, Math.PI * 0.14, Math.PI * 0.36);
      ctx.stroke();

      // Subtle energy cracks when shield durability drops below 45%
      if (pct < 0.45) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(sr * 0.54, -sr * 0.42);
        ctx.lineTo(sr * 0.32, -sr * 0.22);
        ctx.lineTo(sr * 0.42, -sr * 0.04);
        if (pct < 0.25) {
          ctx.moveTo(-sr * 0.58, sr * 0.24);
          ctx.lineTo(-sr * 0.34, sr * 0.12);
          ctx.lineTo(-sr * 0.22, sr * 0.3);
        }
        ctx.stroke();
      }

      // Clean compact durability % & remaining turns tag resting at the top arc of the dome
      const badgeY = -sr - 10;
      const shieldLabel = `${Math.max(1, Math.ceil(pct * 100))}% · ${f.shieldTurns}T`;
      ctx.font = '700 9px "JetBrains Mono", monospace';
      const lw = ctx.measureText(shieldLabel).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-lw / 2 - 7, badgeY - 7.5, lw + 14, 15, 7.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rimBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shieldLabel, 0, badgeY + 0.5);

      ctx.restore();
    }

    // Faceted translucent Ice Prison overlay when frozen by the Gelo power!
    if (!f.isDead && !f.deathHidden && f.frozenTurns > 0) {
      ctx.save();
      const ix = f.x + f.bodyOffsetX;
      const iy = f.y + Math.min(0, f.bodyOffsetY);
      const pulse = 0.92 + Math.sin(time * 5.2 + f.slotIndex) * 0.08;
      ctx.translate(ix, iy);

      // Chilly blue mist under feet
      const mistG = ctx.createRadialGradient(0, -4, 4, 0, -4, 46);
      mistG.addColorStop(0, 'rgba(125, 211, 252, 0.45)');
      mistG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = mistG;
      ctx.beginPath();
      ctx.ellipse(0, -2, 46, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main translucent crystal Ice Cube Prison encasing the fighter (clearer across the face so freezing expression shines through!)
      const iceGrad = ctx.createLinearGradient(-34, -108, 34, 4);
      iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
      iceGrad.addColorStop(0.42, 'rgba(125, 211, 252, 0.24)');
      iceGrad.addColorStop(0.82, 'rgba(14, 165, 233, 0.34)');
      iceGrad.addColorStop(1, 'rgba(3, 105, 161, 0.46)');
      ctx.fillStyle = iceGrad;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-36, -106, 72, 108, 10);
      ctx.fill();
      ctx.stroke();

      // Top ice-cube bevel rim
      ctx.fillStyle = 'rgba(240, 249, 255, 0.38)';
      ctx.beginPath();
      ctx.moveTo(-34, -100);
      ctx.lineTo(-22, -112);
      ctx.lineTo(28, -112);
      ctx.lineTo(34, -100);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark outer ink outline for crisp readability
      ctx.strokeStyle = 'rgba(12, 74, 110, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-36, -106, 72, 108, 10);
      ctx.stroke();

      // Subtle glossy corner specular streaks (framing the face cleanly!)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(-30, -96);
      ctx.lineTo(-18, -96);
      ctx.lineTo(-28, -56);
      ctx.lineTo(-32, -62);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(22, -38);
      ctx.lineTo(31, -54);
      ctx.lineTo(31, -24);
      ctx.lineTo(18, -8);
      ctx.closePath();
      ctx.fill();

      // Subtle frost cracks inside crystal
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-20, -64);
      ctx.lineTo(-4, -52);
      ctx.lineTo(8, -60);
      ctx.moveTo(-4, -52);
      ctx.lineTo(-10, -34);
      ctx.moveTo(16, -34);
      ctx.lineTo(4, -22);
      ctx.stroke();

      // Floating ice badge above crystal block
      ctx.save();
      ctx.translate(0, -122 + Math.sin(time * 4.5) * 3);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(12, 74, 110, 0.92)';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-38, -11, 76, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(`GELO · ${f.frozenTurns}T`, 0, 0.5);
      ctx.restore();

      ctx.restore();
    }

    // Weapons stuck on this fighter (follows spring body recoil + vibrates on impact)
    if (!f.deathHidden) {
      stuckWeapons.forEach((sw) => {
        if (sw.attachedTo !== f.slotId && sw.attachedTo !== f.side) return;
        if (sw.attachedTo === f.side && teamSize > 1) return;
        const wobble =
          sw.wobbleTimer > 0
            ? Math.sin(sw.wobbleTimer * 56) * (sw.wobbleTimer / 0.45) * sw.wobbleAmp
            : 0;
        ctx.save();
        ctx.translate(
          f.x + f.bodyOffsetX + f.deathOffsetX + (sw.offsetX ?? 0),
          f.y + Math.min(0, f.bodyOffsetY) + f.deathOffsetY + (sw.offsetY ?? -50)
        );
        ctx.rotate(sw.angle + f.deathRot + wobble);
        ctx.globalAlpha = Math.min(1, sw.ttl);
        drawWeaponShape(ctx, sw.kind, 1.0 * f.deathScale, time, sw.skin ?? 'default');
        ctx.restore();
      });
    }
  });

  // Draw Training Dummy (Modo Treino — only when in Alvo mode, i.e., no Bot fighter present)
  const showTrainingDummy = Boolean(trainingTarget && fighters.length <= 1);
  if (showTrainingDummy && trainingTarget) {
    drawTrainingDummy(ctx, trainingTarget);
  }

  // Active Projectiles + Silky Quadratic Tapered Motion Ribbon Trails!
  projectiles.forEach((p) => {
    if (!p.active) return;
    const isFreezeProj = p.specialKind === 'freeze';
    const isPlaneProj = p.specialKind === 'paper_plane';
    const weaponDef = WEAPON_MAP[p.kind];
    const trailAccent = isFreezeProj
      ? '#38bdf8'
      : isPlaneProj
      ? '#7dd3fc'
      : p.skin === 'diamond'
      ? '#7dd3fc'
      : p.skin === 'gold'
      ? '#facc15'
      : weaponDef.accentColor;
    const pts = [...p.trail, { x: p.x, y: p.y }];

    if (pts.length > 2) {
      const isDiamondProj = !isFreezeProj && !isPlaneProj && p.skin === 'diamond';
      const isGoldProj = !isFreezeProj && !isPlaneProj && p.skin === 'gold';
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft comet head glow trailing behind active gold/diamond projectiles
      if (isDiamondProj || isGoldProj) {
        const headHalo = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, isDiamondProj ? 36 : 33);
        if (isDiamondProj) {
          headHalo.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
          headHalo.addColorStop(0.4, 'rgba(125, 211, 252, 0.34)');
          headHalo.addColorStop(0.75, 'rgba(56, 189, 248, 0.12)');
          headHalo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          headHalo.addColorStop(0, 'rgba(255, 253, 235, 0.56)');
          headHalo.addColorStop(0.4, 'rgba(250, 204, 21, 0.32)');
          headHalo.addColorStop(0.75, 'rgba(245, 158, 11, 0.12)');
          headHalo.addColorStop(1, 'rgba(245, 158, 11, 0)');
        }
        ctx.fillStyle = headHalo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isDiamondProj ? 36 : 33, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth curved quadratic-midpoint ribbon wake
      for (let i = 1; i < pts.length - 1; i++) {
        const t = i / (pts.length - 1);
        const easedT = t * t;
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const mx1 = (p0.x + p1.x) * 0.5;
        const my1 = (p0.y + p1.y) * 0.5;
        const mx2 = (p1.x + p2.x) * 0.5;
        const my2 = (p1.y + p2.y) * 0.5;

        if (isDiamondProj) {
          const breathe = 1 + Math.sin(time * 18 - i * 0.42) * 0.14;
          const dx = p2.x - p0.x;
          const dy = p2.y - p0.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const waveOff = Math.sin(time * 15 - i * 0.55) * (3.2 + easedT * 5.2);

          // Layer 1: Wide glacial diamond outer energy wake
          ctx.globalAlpha = easedT * 0.46;
          ctx.strokeStyle = i % 3 === 0 ? '#bae6fd' : '#0ea5e9';
          ctx.lineWidth = (5.5 + easedT * 24) * breathe;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Layer 2: Brilliant sky-crystal mid ribbon
          ctx.globalAlpha = easedT * 0.82;
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = (3.2 + easedT * 13.5) * breathe;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Layer 2.5: Twin shimmering crystalline helix filament along the wake
          ctx.globalAlpha = easedT * 0.65;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.1 + easedT * 2.4;
          ctx.beginPath();
          ctx.moveTo(mx1 + nx * waveOff, my1 + ny * waveOff);
          ctx.quadraticCurveTo(p1.x - nx * waveOff * 0.5, p1.y - ny * waveOff * 0.5, mx2 + nx * waveOff, my2 + ny * waveOff);
          ctx.stroke();

          // Layer 3: Pure white razor diamond core
          ctx.globalAlpha = easedT * 0.99;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.0 + easedT * 5.6;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Faceted diamond rhombi & 4-point star sparkles twinkling along the curve
          if (i % 3 === 0 && t > 0.16) {
            const sideShift = ((i % 2 === 0 ? 1 : -1) * (2.5 + (1 - t) * 4.0));
            const sx = p1.x + nx * sideShift;
            const sy = p1.y + ny * sideShift;
            const sp = (2.6 + easedT * 4.4) * (0.7 + 0.3 * Math.sin(time * 18 + i * 1.4));
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(time * 4.2 + i * 0.9);
            ctx.globalAlpha = easedT * 0.94;
            if (i % 6 === 0) {
              ctx.fillStyle = '#e0f2fe';
              ctx.strokeStyle = '#0ea5e9';
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(0, -sp * 1.1);
              ctx.lineTo(sp * 0.72, 0);
              ctx.lineTo(0, sp * 1.1);
              ctx.lineTo(-sp * 0.72, 0);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.moveTo(0, -sp);
              ctx.lineTo(sp * 0.25, -sp * 0.25);
              ctx.lineTo(sp, 0);
              ctx.lineTo(sp * 0.25, sp * 0.25);
              ctx.lineTo(0, sp);
              ctx.lineTo(-sp * 0.25, sp * 0.25);
              ctx.lineTo(-sp, 0);
              ctx.lineTo(-sp * 0.25, -sp * 0.25);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
        } else if (isGoldProj) {
          const breathe = 1 + Math.sin(time * 15 - i * 0.42) * 0.13;
          const dx = p2.x - p0.x;
          const dy = p2.y - p0.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const waveOff = Math.sin(time * 13 - i * 0.5) * (2.8 + easedT * 4.6);

          // Layer 1: Wide molten amber-gold luminous outer wake
          ctx.globalAlpha = easedT * 0.44;
          ctx.strokeStyle = i % 3 === 0 ? '#d97706' : '#f59e0b';
          ctx.lineWidth = (5.2 + easedT * 22) * breathe;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Layer 2: Rich 24k liquid-gold mid-ribbon
          ctx.globalAlpha = easedT * 0.8;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = (3.0 + easedT * 12.2) * breathe;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Layer 2.5: Shimmering liquid-gold swirl ribbon filament
          ctx.globalAlpha = easedT * 0.6;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.1 + easedT * 2.3;
          ctx.beginPath();
          ctx.moveTo(mx1 - nx * waveOff, my1 - ny * waveOff);
          ctx.quadraticCurveTo(p1.x + nx * waveOff * 0.5, p1.y + ny * waveOff * 0.5, mx2 - nx * waveOff, my2 - ny * waveOff);
          ctx.stroke();

          // Layer 3: Radiant white-gold specular starlight core
          ctx.globalAlpha = easedT * 0.98;
          ctx.strokeStyle = '#fefce8';
          ctx.lineWidth = 1.9 + easedT * 5.2;
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Fluid star glints & miniature golden facets shimmering along the golden ribbon curve
          if (i % 3 === 0 && t > 0.16) {
            const sideShift = ((i % 2 === 0 ? -1 : 1) * (2.2 + (1 - t) * 3.8));
            const sx = p1.x + nx * sideShift;
            const sy = p1.y + ny * sideShift;
            const sp = (2.5 + easedT * 4.2) * (0.68 + 0.32 * Math.sin(time * 16 + i * 1.3));
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(time * 3.8 + i);
            ctx.globalAlpha = easedT * 0.92;
            ctx.fillStyle = i % 6 === 0 ? '#fef08a' : '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, -sp);
            ctx.lineTo(sp * 0.28, -sp * 0.28);
            ctx.lineTo(sp, 0);
            ctx.lineTo(sp * 0.28, sp * 0.28);
            ctx.lineTo(0, sp);
            ctx.lineTo(-sp * 0.28, sp * 0.28);
            ctx.lineTo(-sp, 0);
            ctx.lineTo(-sp * 0.28, -sp * 0.28);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        } else {
          // Outer luminous aura
          ctx.globalAlpha = easedT * (isFreezeProj || isPlaneProj ? 0.62 : 0.48);
          ctx.strokeStyle = trailAccent;
          ctx.lineWidth = (isPlaneProj ? 2.4 : 3) + easedT * (isPlaneProj ? 9 : 13);
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();

          // Crisp bright inner aerodynamic core
          ctx.globalAlpha = easedT * 0.9;
          ctx.strokeStyle = isFreezeProj
            ? '#e0f2fe'
            : isPlaneProj
            ? '#ffffff'
            : '#ffffff';
          ctx.lineWidth = 1.4 + easedT * (isPlaneProj ? 3.8 : 4.8);
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (isPlaneProj) {
      // Folded Paper Airplane projectile (Avião de Papel!)
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const flutter = Math.sin(time * 28 + p.id) * 0.07;
      ctx.scale(1.18, 1.18 * (1 + flutter));

      // Soft aerodynamic halo
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      halo.addColorStop(0, 'rgba(125, 211, 252, 0.55)');
      halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      // Upper paper wing (bright white with crisp ink outline)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(-18, -14);
      ctx.lineTo(-11, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner shaded crease fold
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(-11, -1);
      ctx.lineTo(-15, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower wing flap
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(-15, 7);
      ctx.lineTo(-19, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blue notebook stripe accent on wing
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(10, -2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (isFreezeProj) {
      // Glossy 3D Ice Cube projectile (Poder Gelo!)
      ctx.save();
      ctx.translate(p.x, p.y);

      // Luminous frost aura
      const frostAura = ctx.createRadialGradient(0, 0, 3, 0, 0, 32);
      frostAura.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      frostAura.addColorStop(0.45, 'rgba(56, 189, 248, 0.62)');
      frostAura.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = frostAura;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(p.angle * 0.55);
      drawIceCubeVector(ctx, 16.5);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    drawWeaponShape(ctx, p.kind, 1.24, time, p.skin ?? 'default');
    ctx.restore();
  });

  // Brand-New 2D Cartoon VFX Particles (frustum-culled for rock-solid framerate!)
  const pCullBottomY = camY + height / (2 * safeZoom) + 280;
  for (let pi = 0; pi < particles.length; pi++) {
    const pt = particles[pi];
    const pPad = Math.max(130, pt.size * 3.2);
    if (
      pt.x < startX - pPad ||
      pt.x > endX + pPad ||
      pt.y < topY - pPad ||
      pt.y > pCullBottomY + pPad
    ) {
      continue;
    }
    const t = Math.max(0, Math.min(1, pt.maxLife > 0 ? pt.life / pt.maxLife : 0));
    ctx.save();
    ctx.globalAlpha = pt.alpha * Math.min(1, t * 1.45);
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rotation);

    if (pt.shape === 'impact_flash') {
      // Punchy layered anime/DDTank impact flash: soft tinted blast halo + razor 4-point flare + white-hot core!
      const prog = Math.max(0, Math.min(1, 1 - t));
      const easeOut = 1 - Math.pow(1 - prog, 3);
      const r = Math.max(2, pt.size * (0.42 + easeOut * 0.96));
      const sec = pt.secondaryColor || '#ffffff';

      // Outer luminous blast halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.35);
      halo.addColorStop(0, '#ffffff');
      halo.addColorStop(0.32, sec);
      halo.addColorStop(0.66, pt.color);
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Sharp 4-point cross lens flare snapping outward
      const spikeLen = r * (1.28 + easeOut * 0.48) * t;
      const spikeW = Math.max(1.5, r * 0.19 * t);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -spikeLen);
      ctx.lineTo(spikeW, -spikeW);
      ctx.lineTo(spikeLen, 0);
      ctx.lineTo(spikeW, spikeW);
      ctx.lineTo(0, spikeLen);
      ctx.lineTo(-spikeW, spikeW);
      ctx.lineTo(-spikeLen, 0);
      ctx.lineTo(-spikeW, -spikeW);
      ctx.closePath();
      ctx.fill();

      // Crisp incandescent impact core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.5, r * 0.44 * Math.pow(t, 0.55)), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'comicburst') {
      const burstScale = 0.65 + (1 - t) * 0.7;
      drawComicStarburst(ctx, 0, 0, pt.size * burstScale, pt.color, 11);
    } else if (pt.shape === 'groundring') {
      const prog = Math.max(0, Math.min(1, 1 - t));
      const easeOut = 1 - Math.pow(1 - prog, 2.6);
      const expand = 0.35 + easeOut * 1.28;
      const rx = pt.size * expand;
      const ry = pt.size * 0.27 * expand;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(1.4, 4.4 * t);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp inner highlight ripple
      ctx.strokeStyle = pt.secondaryColor || '#ffffff';
      ctx.lineWidth = Math.max(0.9, 2.0 * t);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.86, ry * 0.86, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'clod') {
      const r = pt.size;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.2);
      ctx.lineTo(-r * 0.35, -r * 0.85);
      ctx.lineTo(r * 0.72, -r * 0.55);
      ctx.lineTo(r * 0.92, r * 0.35);
      ctx.lineTo(0, r * 0.82);
      ctx.lineTo(-r * 0.82, r * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pt.shape === 'blade') {
      const l = pt.size;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-l * 0.65, 0);
      ctx.quadraticCurveTo(0, -l * 0.28, l * 0.75, 0);
      ctx.quadraticCurveTo(0, l * 0.22, -l * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pt.shape === 'ring') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.2 * t;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * (1.75 - t * 0.75), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.8 * t;
      ctx.stroke();
    } else if (pt.shape === 'slash') {
      // Razor-sharp tapered anime crescent arc expanding cleanly on blade impacts!
      const prog = Math.max(0, Math.min(1, 1 - t));
      const r = pt.size * (0.78 + prog * 0.55);
      const thick = Math.max(2.2, pt.size * 0.22 * t);
      ctx.lineCap = 'round';
      // Bold ink outline crescent
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(0, 0, r + thick * 0.65, -0.95, 0.95);
      ctx.arc(0, 0, Math.max(1, r - thick * 0.55), 0.95, -0.95, true);
      ctx.closePath();
      ctx.fill();
      // Vivid weapon blade glow crescent
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, r + thick * 0.42, -0.9, 0.9);
      ctx.arc(0, 0, Math.max(1, r - thick * 0.28), 0.9, -0.9, true);
      ctx.closePath();
      ctx.fill();
      // Gleaming white razor core
      ctx.strokeStyle = pt.secondaryColor || '#ffffff';
      ctx.lineWidth = Math.max(1.1, 2.4 * t);
      ctx.beginPath();
      ctx.arc(0, 0, r + thick * 0.14, -0.78, 0.78);
      ctx.stroke();
    } else if (pt.shape === 'spark') {
      // Kinetic velocity-aligned razor speed-spark with incandescent core!
      const spd = Math.hypot(pt.vx, pt.vy);
      if (spd > 20) {
        ctx.rotate(Math.atan2(pt.vy, pt.vx) - pt.rotation);
      }
      const len = pt.size * (1.45 + Math.min(1.1, spd / 280));
      const wid = Math.max(1.2, pt.size * 0.34 * (0.45 + t * 0.55));
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(0, -wid);
      ctx.lineTo(len, 0);
      ctx.lineTo(0, wid);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-len * 0.58, 0);
      ctx.lineTo(0, -wid * 0.46);
      ctx.lineTo(len * 0.65, 0);
      ctx.lineTo(0, wid * 0.46);
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'star') {
      drawStar(ctx, 0, 0, pt.size, pt.color);
    } else if (pt.shape === 'glint') {
      drawGlint(ctx, 0, 0, pt.size * (0.4 + Math.sin(t * Math.PI) * 1.2), pt.color);
    } else if (pt.shape === 'puff') {
      const prog = Math.max(0, Math.min(1, 1 - t));
      const grow = Math.max(0, Math.min(1, prog / 0.18));
      const easeGrow = 1 - Math.pow(1 - grow, 3);
      const puffR = Math.max(0.5, pt.size * (0.45 + easeGrow * 0.95) * (0.85 + prog * 0.35));
      // Soft atmospheric outer glow halo
      const haloG = ctx.createRadialGradient(0, 0, puffR * 0.3, 0, 0, puffR * 1.35);
      haloG.addColorStop(0, 'rgba(255,255,255,0.28)');
      haloG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = haloG;
      ctx.beginPath();
      ctx.arc(0, 0, puffR * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric cel-shaded cloud body
      const cloudG = ctx.createRadialGradient(
        -puffR * 0.25,
        -puffR * 0.28,
        puffR * 0.1,
        0,
        0,
        puffR
      );
      cloudG.addColorStop(0, '#ffffff');
      cloudG.addColorStop(0.68, pt.color);
      cloudG.addColorStop(1, 'rgba(148, 163, 184, 0.72)');
      ctx.fillStyle = cloudG;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, puffR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.arc(-puffR * 0.28, -puffR * 0.26, puffR * 0.36, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'ribbon') {
      const phase = (1 - t) * 16 + pt.size;
      const flutter = Math.cos(phase) * 0.45 + 0.55;
      ctx.scale(1, Math.max(0.24, flutter));
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-pt.size * 0.9, -pt.size * 0.38, pt.size * 1.8, pt.size * 0.76, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillRect(-pt.size * 0.65, -pt.size * 0.24, pt.size * 1.3, pt.size * 0.2);
    } else if (pt.shape === 'streamer') {
      // Silky flowing glossy celebratory confetti streamer ribbon!
      const len = pt.size * 2.8;
      const wave = Math.sin((1 - t) * 18 + pt.size) * pt.size * 0.72;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
      ctx.lineWidth = 5.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, 0);
      ctx.bezierCurveTo(-len * 0.16, -wave, len * 0.16, wave, len * 0.5, 0);
      ctx.stroke();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (pt.shape === 'shockwave') {
      // Smooth luminous multi-ring energy shockwave with soft radial aura!
      const prog = Math.max(0, Math.min(1, 1 - t));
      const easeOut = 1 - Math.pow(1 - prog, 3.2);
      const r = Math.max(0.5, pt.size * (0.18 + easeOut * 1.15));
      const glowG = ctx.createRadialGradient(0, 0, Math.max(1, r * 0.58), 0, 0, r * 1.14);
      glowG.addColorStop(0, 'rgba(255,255,255,0)');
      glowG.addColorStop(0.7, pt.color);
      glowG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha *= 0.48 * Math.pow(t, 0.85);
      ctx.fillStyle = glowG;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(1.2, 6.8 * t);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pt.secondaryColor || '#ffffff';
      ctx.lineWidth = Math.max(0.8, 2.8 * t);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha *= 0.55 * t;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(0.7, 2.0 * t);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (pt.shape === 'iceblock') {
      // Gleaming prism ice monolith encasing the fighter with glowing frost aura & progressive cracks!
      const s = pt.size;
      const prog = 1 - t;
      const pop =
        prog < 0.18
          ? 0.48 + (1 - Math.pow(1 - prog / 0.18, 3)) * 0.57
          : 1.04 + Math.sin(prog * 18) * 0.015;
      ctx.scale(pop, pop);

      // Chilling frost mist halo behind the crystal block
      const auraG = ctx.createRadialGradient(0, 0, s * 0.25, 0, 0, s * 1.45);
      auraG.addColorStop(0, 'rgba(186, 230, 253, 0.52)');
      auraG.addColorStop(0.6, 'rgba(56, 189, 248, 0.24)');
      auraG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = auraG;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.45, 0, Math.PI * 2);
      ctx.fill();

      const iceG = ctx.createLinearGradient(-s * 0.68, -s * 1.05, s * 0.68, s * 0.92);
      iceG.addColorStop(0, 'rgba(248, 250, 252, 0.88)');
      iceG.addColorStop(0.38, 'rgba(186, 230, 253, 0.72)');
      iceG.addColorStop(0.74, 'rgba(56, 189, 248, 0.65)');
      iceG.addColorStop(1, 'rgba(3, 105, 161, 0.78)');
      ctx.fillStyle = iceG;
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, -s * 0.86);
      ctx.lineTo(s * 0.08, -s * 1.08);
      ctx.lineTo(s * 0.66, -s * 0.74);
      ctx.lineTo(s * 0.62, s * 0.84);
      ctx.lineTo(-s * 0.64, s * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crisp crystalline bevel rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.52, -s * 0.76);
      ctx.lineTo(s * 0.08, -s * 0.96);
      ctx.lineTo(s * 0.56, -s * 0.66);
      ctx.stroke();

      // Diagonal gleaming specular glass facets
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.48, -s * 0.74);
      ctx.lineTo(-s * 0.06, -s * 0.88);
      ctx.lineTo(-s * 0.34, s * 0.58);
      ctx.lineTo(-s * 0.52, s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.12, -s * 0.82);
      ctx.lineTo(s * 0.4, -s * 0.64);
      ctx.lineTo(s * 0.1, s * 0.24);
      ctx.closePath();
      ctx.fill();

      // Progressive glowing white fracture web right before shatter!
      if (prog > 0.3) {
        const crackAlpha = Math.min(1, (prog - 0.3) / 0.35);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(crackAlpha * 0.75).toFixed(2)})`;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.04, -s * 0.1);
        ctx.lineTo(-s * 0.46, -s * 0.48);
        ctx.moveTo(-s * 0.04, -s * 0.1);
        ctx.lineTo(s * 0.48, -s * 0.3);
        ctx.moveTo(-s * 0.04, -s * 0.1);
        ctx.lineTo(s * 0.32, s * 0.56);
        ctx.moveTo(-s * 0.04, -s * 0.1);
        ctx.lineTo(-s * 0.4, s * 0.48);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${crackAlpha.toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
    } else if (pt.shape === 'meteor') {
      // Blazing volcanic meteor with multi-layer flame wake & incandescent magma core!
      const r = pt.size;
      const pulse = 1 + Math.sin((1 - t) * 40) * 0.08;

      // Outer radiant atmospheric heat halo
      const haloG = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.1);
      haloG.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      haloG.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
      haloG.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = haloG;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Wide crimson-orange flame cone
      const tailG = ctx.createLinearGradient(-r * 5.2, 0, r * 0.9, 0);
      tailG.addColorStop(0, 'rgba(239, 68, 68, 0)');
      tailG.addColorStop(0.35, 'rgba(239, 68, 68, 0.68)');
      tailG.addColorStop(0.72, 'rgba(249, 115, 22, 0.92)');
      tailG.addColorStop(0.92, 'rgba(253, 224, 71, 0.98)');
      tailG.addColorStop(1, '#ffffff');
      ctx.fillStyle = tailG;
      ctx.beginPath();
      ctx.moveTo(-r * 5.2, 0);
      ctx.quadraticCurveTo(-r * 1.6, -r * 1.38 * pulse, r * 0.6, -r * 0.74);
      ctx.arc(0, 0, r * 0.88, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.quadraticCurveTo(-r * 1.6, r * 1.38 * pulse, -r * 5.2, 0);
      ctx.closePath();
      ctx.fill();

      // Inner white-hot plasma jet
      const innerTailG = ctx.createLinearGradient(-r * 2.8, 0, r * 0.6, 0);
      innerTailG.addColorStop(0, 'rgba(253, 224, 71, 0)');
      innerTailG.addColorStop(0.7, 'rgba(254, 249, 195, 0.88)');
      innerTailG.addColorStop(1, '#ffffff');
      ctx.fillStyle = innerTailG;
      ctx.beginPath();
      ctx.moveTo(-r * 2.8, 0);
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.62, r * 0.45, -r * 0.36);
      ctx.lineTo(r * 0.45, r * 0.36);
      ctx.quadraticCurveTo(-r * 0.9, r * 0.62, -r * 2.8, 0);
      ctx.closePath();
      ctx.fill();

      // Cragged volcanic magma boulder with glowing lava veins
      const rockG = ctx.createRadialGradient(r * 0.22, -r * 0.16, r * 0.08, 0, 0, r * 0.8);
      rockG.addColorStop(0, '#ffffff');
      rockG.addColorStop(0.28, '#fef08a');
      rockG.addColorStop(0.56, '#ea580c');
      rockG.addColorStop(0.82, '#7c2d12');
      rockG.addColorStop(1, '#292524');
      ctx.fillStyle = rockG;
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rr = r * (0.66 + (i % 2 === 0 ? 0.15 : -0.05));
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pt.shape === 'ember') {
      // Glowing molten volcanic spark with bright core & trailing streak
      const r = pt.size * (0.55 + t * 0.55);
      const emG = ctx.createRadialGradient(0, 0, 0.4, 0, 0, r * 1.9);
      emG.addColorStop(0, '#ffffff');
      emG.addColorStop(0.35, '#fef08a');
      emG.addColorStop(0.7, pt.color);
      emG.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = emG;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 2.1, r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'bolt') {
      // Luminous multi-branch jagged sky-to-ground electric storm pillar!
      const h = pt.size;
      const jitter = Math.sin((1 - t) * 48) * 6.5;
      const jitter2 = Math.cos((1 - t) * 62) * 5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Wide electric ozone halo
      ctx.strokeStyle =
        pt.color === '#ffffff' ? 'rgba(56, 189, 248, 0.42)' : 'rgba(250, 204, 21, 0.36)';
      ctx.lineWidth = 22 * t + 4;
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(-18 + jitter, -h * 0.72);
      ctx.lineTo(15 - jitter2, -h * 0.48);
      ctx.lineTo(-16 + jitter, -h * 0.22);
      ctx.lineTo(13 - jitter2, 6);
      ctx.lineTo(-4, 52);
      ctx.stroke();

      // Vivid plasma core + dual side fork branches
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 6.4 * t + 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(-18 + jitter, -h * 0.72);
      ctx.lineTo(15 - jitter2, -h * 0.48);
      ctx.lineTo(-16 + jitter, -h * 0.22);
      ctx.lineTo(13 - jitter2, 6);
      ctx.lineTo(-4, 52);
      // Right branch
      ctx.moveTo(15 - jitter2, -h * 0.48);
      ctx.lineTo(42 + jitter * 0.5, -h * 0.28);
      ctx.lineTo(28, -h * 0.1);
      // Left branch
      ctx.moveTo(-16 + jitter, -h * 0.22);
      ctx.lineTo(-44 - jitter2 * 0.4, -4);
      ctx.lineTo(-32, 18);
      ctx.stroke();

      // White-hot inner lightning filament
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6 * t + 0.7;
      ctx.stroke();
    } else if (pt.shape === 'ghost') {
      // Ultra-fluid luminous cartoon ghost spirit with figure-8 sway, breathing scale, golden halo & star twinkle!
      const prog = 1 - t;
      const enterScale = Math.min(1, prog / 0.16);
      const easeEnter = 1 - Math.pow(1 - enterScale, 3);
      const exitFade = Math.min(1, t * 3.6);
      const breath = 1 + Math.sin(prog * 14) * 0.055;
      const r = pt.size * (0.32 + easeEnter * 0.68) * (0.94 + prog * 0.18);
      const sway = Math.sin(prog * 9.5) * 16 + Math.sin(prog * 19) * 3.2;
      const tilt = Math.cos(prog * 9.5) * 0.14;
      const tailWave = Math.sin(prog * 20) * r * 0.14;
      ctx.globalAlpha *= exitFade;
      ctx.translate(sway, 0);
      ctx.rotate(tilt);
      ctx.scale(breath, 1 / breath);

      // Radiant double-layered ethereal aqua-violet spirit glow
      const auraG = ctx.createRadialGradient(0, 0, r * 0.16, 0, 0, r * 1.68);
      auraG.addColorStop(0, 'rgba(224, 242, 254, 0.78)');
      auraG.addColorStop(0.45, 'rgba(103, 232, 249, 0.4)');
      auraG.addColorStop(0.78, 'rgba(196, 181, 253, 0.2)');
      auraG.addColorStop(1, 'rgba(165, 243, 252, 0)');
      ctx.fillStyle = auraG;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.68, 0, Math.PI * 2);
      ctx.fill();

      // Floating glowing golden angel halo
      const haloY = -r * 1.04 + Math.sin(prog * 15) * 3.4;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.ellipse(0, haloY, r * 0.4, r * 0.125, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Translucent softly graded ghost body
      const bodyG = ctx.createLinearGradient(0, -r * 0.84, 0, r * 0.78);
      bodyG.addColorStop(0, '#ffffff');
      bodyG.addColorStop(0.5, pt.color);
      bodyG.addColorStop(1, 'rgba(165, 243, 252, 0.34)');
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = '#0e7490';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, -r * 0.24, r * 0.58, Math.PI, 0);
      ctx.lineTo(r * 0.58, r * 0.54 + tailWave);
      ctx.quadraticCurveTo(r * 0.38, r * 0.28, r * 0.22, r * 0.6 - tailWave);
      ctx.quadraticCurveTo(0, r * 0.78, -r * 0.22, r * 0.58 + tailWave);
      ctx.quadraticCurveTo(-r * 0.38, r * 0.3, -r * 0.58, r * 0.54 - tailWave);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute blushing cheeks + surprised cartoon eyes & "O" mouth
      ctx.fillStyle = 'rgba(244, 114, 182, 0.54)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.31, -r * 0.1, r * 0.12, r * 0.075, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.31, -r * 0.1, r * 0.12, r * 0.075, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.26, r * 0.098, 0, Math.PI * 2);
      ctx.arc(r * 0.18, -r * 0.26, r * 0.098, 0, Math.PI * 2);
      ctx.ellipse(0, -r * 0.02, r * 0.092, r * 0.145, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-r * 0.21, -r * 0.29, r * 0.036, 0, Math.PI * 2);
      ctx.arc(r * 0.15, -r * 0.29, r * 0.036, 0, Math.PI * 2);
      ctx.fill();

      // Tiny twinkling 4-point star next to halo
      const twinkle = 0.45 + 0.55 * Math.sin(prog * 22);
      const sr = r * 0.22 * twinkle;
      const sx = r * 0.58;
      const sy = haloY + r * 0.06;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.28, sy - sr * 0.28);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.28, sy + sr * 0.28);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.28, sy + sr * 0.28);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.28, sy - sr * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'shard') {
      // Gleaming prism crystalline ice shard with specular shine
      const s = pt.size;
      const shG = ctx.createLinearGradient(-s * 0.55, -s, s * 0.55, s);
      shG.addColorStop(0, '#ffffff');
      shG.addColorStop(0.45, pt.color);
      shG.addColorStop(1, '#0284c7');
      ctx.fillStyle = shG;
      ctx.strokeStyle = '#075985';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.08);
      ctx.lineTo(s * 0.58, -s * 0.12);
      ctx.lineTo(s * 0.18, s * 1.04);
      ctx.lineTo(-s * 0.54, s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(s * 0.3, -s * 0.1);
      ctx.lineTo(-s * 0.1, s * 0.38);
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'vortex') {
      // Deep swirling cosmic dimensional singularity portal with 5 spiral nebula arms & radiant rim!
      const prog = Math.max(0, Math.min(1, 1 - t));
      const openCurve = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const vr = Math.max(2, pt.size * (0.28 + openCurve * 1.02));

      // Outer cosmic nebula halo
      const haloG = ctx.createRadialGradient(0, 0, vr * 0.4, 0, 0, vr * 1.48);
      haloG.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
      haloG.addColorStop(0.55, 'rgba(34, 211, 238, 0.24)');
      haloG.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = haloG;
      ctx.beginPath();
      ctx.arc(0, 0, vr * 1.48, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, vr * 1.15);
      grad.addColorStop(0, '#030712');
      grad.addColorStop(0.28, '#3b0764');
      grad.addColorStop(0.6, '#9333ea');
      grad.addColorStop(0.84, '#22d3ee');
      grad.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, vr * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layered logarithmic spiral plasma arms
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 5; arm++) {
        const baseA = (arm * Math.PI * 2) / 5;
        ctx.strokeStyle = arm % 2 === 0 ? '#f0abfc' : '#67e8f9';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, vr * 0.78, baseA, baseA + 1.05);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(0, 0, vr * 0.48, baseA + 0.45, baseA + 1.38);
        ctx.stroke();
      }

      // Luminous shimmering accretion ring around the event horizon
      ctx.strokeStyle = `rgba(240, 171, 252, ${(0.75 + Math.sin(prog * 24) * 0.25).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, vr * 0.28, 0, Math.PI * 2);
      ctx.stroke();

      // Pitch-black singularity event horizon center
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(0, 0, vr * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'tombstone') {
      // ULTRA-FLUID LÁPIDE! Dynamic plummet stretch & wind cone, spring-damped slam squash + micro-rebound + harmonic rock, growing seismic cracks, drifting mist & glowing carved R.I.P.!
      const prog = 1 - t;
      const isSettled = pt.maxLife > 0.5;
      const slamDamp = isSettled ? Math.exp(-prog * 6.8) : 0;
      const rockDamp = isSettled ? Math.exp(-prog * 5.8) : 0;
      // Starts compressed wide right on impact (cos=1), springs tall, then settles organically
      const squash = isSettled ? 1 + Math.cos(prog * 27) * 0.25 * slamDamp : 1 / Math.sqrt(1.06 + prog * 0.16);
      const rockAngle = isSettled ? Math.sin(prog * 21) * 0.135 * rockDamp : 0;
      const sx = squash;
      const sy = isSettled ? 1 / Math.max(0.74, squash) : 1.06 + prog * 0.16;
      const s = pt.size;
      const microHop =
        isSettled && prog < 0.15
          ? -Math.sin((prog / 0.15) * Math.PI) * s * 0.085 * Math.exp(-prog * 6)
          : 0;
      const smoothExit = isSettled ? Math.min(1, t * 4.4) : 1;

      ctx.globalAlpha = smoothExit;

      // Ground contact shadow & animated growing seismic ground cracks (stay anchored to terrain!)
      if (isSettled) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, s * 0.04, s * (0.84 + slamDamp * 0.14), s * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();

        const crackGrow = 1 - Math.pow(1 - Math.min(1, prog / 0.13), 3);
        const crackAlpha = crackGrow * Math.min(1, t * 3.6);
        ctx.save();
        ctx.strokeStyle = `rgba(30, 41, 59, ${(0.76 * crackAlpha).toFixed(2)})`;
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s * 0.58, s * 0.05);
        ctx.lineTo(-s * (0.58 + 0.36 * crackGrow), s * (0.05 + 0.08 * crackGrow));
        ctx.lineTo(-s * (0.58 + 0.54 * crackGrow), s * (0.05 + 0.03 * crackGrow));
        ctx.moveTo(s * 0.58, s * 0.05);
        ctx.lineTo(s * (0.58 + 0.38 * crackGrow), s * (0.05 + 0.09 * crackGrow));
        ctx.lineTo(s * (0.58 + 0.58 * crackGrow), s * (0.05 + 0.04 * crackGrow));
        ctx.moveTo(-s * 0.22, s * 0.12);
        ctx.lineTo(-s * (0.22 + 0.24 * crackGrow), s * (0.12 + 0.11 * crackGrow));
        ctx.moveTo(s * 0.24, s * 0.11);
        ctx.lineTo(s * (0.24 + 0.22 * crackGrow), s * (0.11 + 0.1 * crackGrow));
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(0, s * 0.04 + microHop);
      ctx.rotate(rockAngle);
      ctx.scale(sx, sy);

      // Multi-layered falling air-pressure cone & curved speed-streaks while plummeting from the sky
      if (!isSettled) {
        ctx.save();
        const windG = ctx.createLinearGradient(0, -s * 1.65, 0, s * 0.12);
        windG.addColorStop(0, 'rgba(226, 232, 240, 0)');
        windG.addColorStop(0.55, 'rgba(186, 230, 253, 0.34)');
        windG.addColorStop(1, 'rgba(248, 250, 252, 0.72)');
        ctx.fillStyle = windG;
        ctx.beginPath();
        ctx.moveTo(-s * 0.76, -s * 0.02);
        ctx.lineTo(-s * 0.34, -s * 1.62);
        ctx.lineTo(s * 0.34, -s * 1.62);
        ctx.lineTo(s * 0.76, -s * 0.02);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(240, 249, 255, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, -s * 0.06);
        ctx.lineTo(-s * 0.44, -s * 1.32);
        ctx.moveTo(s * 0.62, -s * 0.06);
        ctx.lineTo(s * 0.44, -s * 1.32);
        ctx.stroke();
        ctx.restore();
      }

      // Soft eerie moonlight halo behind settled monument
      if (isSettled) {
        const auraPulse = 0.9 + 0.1 * Math.sin(prog * 11);
        const aura = ctx.createRadialGradient(0, -s * 0.32, s * 0.12, 0, -s * 0.32, s * 1.42 * auraPulse);
        aura.addColorStop(0, 'rgba(186, 230, 253, 0.38)');
        aura.addColorStop(0.52, 'rgba(148, 163, 184, 0.16)');
        aura.addColorStop(1, 'rgba(148, 163, 184, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -s * 0.32, s * 1.42 * auraPulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Anchor monument so bottom sits cleanly on terrain (y = 0)
      ctx.translate(0, -s * 0.52);

      // Lower foundation stone plinth
      const plinthG = ctx.createLinearGradient(-s * 0.68, s * 0.34, s * 0.68, s * 0.54);
      plinthG.addColorStop(0, '#64748b');
      plinthG.addColorStop(0.55, '#475569');
      plinthG.addColorStop(1, '#334155');
      ctx.fillStyle = plinthG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-s * 0.68, s * 0.35, s * 1.36, s * 0.21, 5);
      ctx.fill();
      ctx.stroke();

      // Upper stepped stone pedestal
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.roundRect(-s * 0.56, s * 0.24, s * 1.12, s * 0.14, 4);
      ctx.fill();
      ctx.stroke();

      // 3D rear-right granite thickness extrusion
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, s * 0.26);
      ctx.lineTo(-s * 0.42, -s * 0.3);
      ctx.arc(s * 0.07, -s * 0.3, s * 0.49, Math.PI, 0);
      ctx.lineTo(s * 0.56, s * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main arched front granite slab
      const stoneG = ctx.createLinearGradient(-s * 0.52, -s * 0.82, s * 0.48, s * 0.28);
      stoneG.addColorStop(0, '#f8fafc');
      stoneG.addColorStop(0.32, '#cbd5e1');
      stoneG.addColorStop(0.72, '#94a3b8');
      stoneG.addColorStop(1, '#64748b');
      ctx.fillStyle = stoneG;
      ctx.beginPath();
      ctx.moveTo(-s * 0.49, s * 0.26);
      ctx.lineTo(-s * 0.49, -s * 0.3);
      ctx.arc(0, -s * 0.3, s * 0.49, Math.PI, 0);
      ctx.lineTo(s * 0.49, s * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Silky diagonal moonlight sheen sweeping across the carved granite slab!
      if (isSettled && prog > 0.08 && prog < 0.78) {
        const sp = (prog - 0.08) / 0.7;
        const easeSp = sp * sp * (3 - 2 * sp);
        const sweepX = -s * 0.95 + easeSp * s * 1.9;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-s * 0.47, s * 0.24);
        ctx.lineTo(-s * 0.47, -s * 0.3);
        ctx.arc(0, -s * 0.3, s * 0.47, Math.PI, 0);
        ctx.lineTo(s * 0.47, s * 0.24);
        ctx.closePath();
        ctx.clip();
        const shG = ctx.createLinearGradient(sweepX - s * 0.28, -s * 0.8, sweepX + s * 0.28, s * 0.3);
        shG.addColorStop(0, 'rgba(255, 255, 255, 0)');
        shG.addColorStop(0.5, 'rgba(224, 242, 254, 0.52)');
        shG.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = shG;
        ctx.fillRect(-s * 0.55, -s * 0.85, s * 1.1, s * 1.15);
        ctx.restore();
      }

      // Moonlight top rim highlight along the arch
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, -s * 0.3, s * 0.43, Math.PI * 1.08, Math.PI * 1.85);
      ctx.stroke();

      // Recessed inner chiseled frame
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.37, s * 0.18);
      ctx.lineTo(-s * 0.37, -s * 0.28);
      ctx.arc(0, -s * 0.28, s * 0.37, Math.PI, 0);
      ctx.lineTo(s * 0.37, s * 0.18);
      ctx.closePath();
      ctx.stroke();

      // Weathered stone crack fissure on upper right
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.35, -s * 0.62);
      ctx.lineTo(s * 0.24, -s * 0.48);
      ctx.lineTo(s * 0.29, -s * 0.41);
      ctx.lineTo(s * 0.19, -s * 0.34);
      ctx.stroke();

      // Embossed Gothic Cross Crest with subtle ethereal cyan moonlight pulse
      const spiritGlow = isSettled ? 0.35 + 0.35 * Math.sin(prog * 14) : 0.2;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.55 + spiritGlow * 0.4).toFixed(2)})`;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.6);
      ctx.lineTo(0, -s * 0.28);
      ctx.moveTo(-s * 0.13, -s * 0.48);
      ctx.lineTo(s * 0.13, -s * 0.48);
      ctx.stroke();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.6);
      ctx.lineTo(0, -s * 0.28);
      ctx.moveTo(-s * 0.13, -s * 0.48);
      ctx.lineTo(s * 0.13, -s * 0.48);
      ctx.stroke();

      // Deep-carved "R.I.P." with light stone lower bevel
      ctx.font = `900 ${Math.round(s * 0.27)}px "Fredoka", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.64)';
      ctx.fillText('R.I.P.', 1, -s * 0.02 + 1.3);
      ctx.fillStyle = '#0f172a';
      ctx.fillText('R.I.P.', 0, -s * 0.02);

      // Lush comic emerald moss & gently swaying grass blades at bottom plinth
      const grassSway = isSettled ? Math.sin(prog * 14) * s * 0.03 : 0;
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-s * 0.42, s * 0.35, s * 0.11, Math.PI, 0);
      ctx.arc(-s * 0.28, s * 0.35, s * 0.085, Math.PI, 0);
      ctx.arc(s * 0.44, s * 0.35, s * 0.075, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(-s * 0.36, s * 0.35, s * 0.07, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.48, s * 0.35);
      ctx.quadraticCurveTo(-s * 0.54 + grassSway, s * 0.24, -s * 0.52 + grassSway * 1.4, s * 0.18);
      ctx.moveTo(s * 0.48, s * 0.35);
      ctx.quadraticCurveTo(s * 0.54 + grassSway, s * 0.25, s * 0.53 + grassSway * 1.3, s * 0.2);
      ctx.stroke();

      ctx.restore();

      // Drifting translucent graveyard mist curl softly wrapping the plinth base
      if (isSettled) {
        const mistAlpha = Math.sin(Math.min(1, prog * 2.5) * Math.PI * 0.5) * Math.min(1, t * 3.5) * 0.42;
        const mistDrift = Math.sin(prog * 6.5) * s * 0.14;
        ctx.save();
        ctx.globalAlpha = mistAlpha;
        const mistG = ctx.createRadialGradient(mistDrift, -s * 0.04, s * 0.06, mistDrift, -s * 0.04, s * 0.92);
        mistG.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
        mistG.addColorStop(0.55, 'rgba(203, 213, 225, 0.42)');
        mistG.addColorStop(1, 'rgba(203, 213, 225, 0)');
        ctx.fillStyle = mistG;
        ctx.beginPath();
        ctx.ellipse(mistDrift, -s * 0.02, s * 0.96, s * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (pt.shape === 'giftbox') {
      // ULTRA-FLUID VIROU PRESENTE! Elastic easeOutBack pop-in with joyful spring rock, anticipation crouch -> hinged lid spring-pop with rotating golden sun-shafts, flexing 4-loop satin bow & pendulum "-W" tag!
      const prog = 1 - t;
      let popIn = 1;
      if (prog < 0.17) {
        const u = prog / 0.17;
        const c1 = 1.75;
        const c3 = c1 + 1;
        popIn = 0.22 + 0.78 * (1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2));
      } else {
        popIn = 1 + Math.sin((prog - 0.17) * 22) * 0.045 * Math.exp(-(prog - 0.17) * 5.0);
      }
      // Subtle playful anticipation crouch right before the lid springs open (0.16..0.22)
      const crouchAnticip = prog >= 0.15 && prog < 0.22 ? Math.sin(((prog - 0.15) / 0.07) * Math.PI) : 0;
      const lidPhase = prog >= 0.21 && prog <= 0.49 ? (prog - 0.21) / 0.28 : 0;
      // Snappy open + buoyant float + soft settle bounce when lid closes!
      const lidHop = lidPhase > 0 ? Math.pow(Math.sin(lidPhase * Math.PI), 0.72) : 0;
      const lidCloseBounce =
        prog > 0.49 ? Math.sin((prog - 0.49) * 34) * 0.055 * Math.exp(-(prog - 0.49) * 12) : 0;
      const entryRock = Math.sin(prog * 24) * 0.11 * Math.exp(-prog * 6.5);
      const idleRock = Math.sin(prog * 10) * 0.022;
      const boxSquashX = 1 + lidHop * 0.1 + crouchAnticip * 0.13 + lidCloseBounce;
      const boxSquashY = 1 - lidHop * 0.075 - crouchAnticip * 0.11 - lidCloseBounce * 0.9;
      const boxHopY = lidHop > 0 ? Math.sin(lidPhase * Math.PI) * pt.size * 0.075 : 0;
      const bowFlex = lidHop * 0.26 + Math.sin(prog * 22) * 0.065 * Math.exp(-prog * 2.2) - crouchAnticip * 0.12;
      const s = pt.size * popIn;

      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Festive radiant golden-crimson holiday halo
      const haloPulse = 0.92 + 0.08 * Math.sin(prog * 14);
      const halo = ctx.createRadialGradient(0, -s * 0.44, s * 0.14, 0, -s * 0.44, s * 1.54 * haloPulse);
      halo.addColorStop(0, `rgba(254, 240, 138, ${(0.42 + lidHop * 0.34).toFixed(2)})`);
      halo.addColorStop(0.55, 'rgba(239, 68, 68, 0.15)');
      halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -s * 0.44, s * 1.54 * haloPulse, 0, Math.PI * 2);
      ctx.fill();

      // Ground contact shadow (shrinks gently during joyful hop!)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.03, s * 0.76 * boxSquashX * (1 - lidHop * 0.08), s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anchor box cleanly on terrain (y = 0) with elastic rock & joyful lift during lid pop
      ctx.translate(0, -s * 0.5 - boxHopY);
      ctx.rotate(entryRock + idleRock);
      ctx.scale(boxSquashX, boxSquashY);

      // Volumetric multi-shaft golden light fan pouring out when the lid springs open!
      if (lidHop > 0.03) {
        ctx.save();
        ctx.globalAlpha *= lidHop * 0.94;
        const beamG = ctx.createLinearGradient(0, -s * 0.34, 0, -s * 1.48);
        beamG.addColorStop(0, 'rgba(255, 253, 230, 0.96)');
        beamG.addColorStop(0.5, 'rgba(253, 224, 71, 0.56)');
        beamG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(-s * 0.46, -s * 0.32);
        ctx.lineTo(-s * 0.96, -s * 1.44);
        ctx.lineTo(s * 0.96, -s * 1.44);
        ctx.lineTo(s * 0.46, -s * 0.32);
        ctx.closePath();
        ctx.fill();
        // 3 shimmering angled sun-shafts inside the fan
        const rayShift = Math.sin(prog * 18) * s * 0.08;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
        [-0.36, 0, 0.36].forEach((offset) => {
          ctx.beginPath();
          ctx.moveTo(s * (offset * 0.45 - 0.07), -s * 0.32);
          ctx.lineTo(s * (offset * 1.15 - 0.14) + rayShift, -s * 1.32);
          ctx.lineTo(s * (offset * 1.15 + 0.14) + rayShift, -s * 1.32);
          ctx.lineTo(s * (offset * 0.45 + 0.07), -s * 0.32);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }

      // 3D Crimson Gift Box Body with diagonal glossy specular sheen
      const boxG = ctx.createLinearGradient(-s * 0.56, -s * 0.38, s * 0.56, s * 0.52);
      boxG.addColorStop(0, '#fb7185');
      boxG.addColorStop(0.28, '#ef4444');
      boxG.addColorStop(0.7, '#dc2626');
      boxG.addColorStop(1, '#991b1b');
      ctx.fillStyle = boxG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-s * 0.54, -s * 0.34, s * 1.08, s * 0.86, 7);
      ctx.fill();
      ctx.stroke();

      // Glossy specular highlight & dark right bevel on box body
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.roundRect(-s * 0.48, -s * 0.28, s * 0.24, s * 0.74, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(127, 29, 29, 0.34)';
      ctx.beginPath();
      ctx.roundRect(s * 0.34, -s * 0.32, s * 0.18, s * 0.82, 4);
      ctx.fill();

      // Subtle golden holiday polka-dots on box front
      ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
      for (const [dx, dy] of [
        [-0.34, -0.14],
        [0.34, -0.16],
        [-0.32, 0.32],
        [0.32, 0.3],
      ]) {
        ctx.beginPath();
        ctx.arc(s * dx, s * dy, s * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metallic Satin Gold Cross-Ribbons on Box Body
      const ribG = ctx.createLinearGradient(-s * 0.14, -s * 0.34, s * 0.14, s * 0.52);
      ribG.addColorStop(0, '#fef9c3');
      ribG.addColorStop(0.42, '#facc15');
      ribG.addColorStop(0.82, '#eab308');
      ribG.addColorStop(1, '#b45309');
      ctx.fillStyle = ribG;
      ctx.fillRect(-s * 0.54, s * 0.02, s * 1.08, s * 0.18);
      ctx.strokeRect(-s * 0.54, s * 0.02, s * 1.08, s * 0.18);
      ctx.fillRect(-s * 0.13, -s * 0.34, s * 0.26, s * 0.86);
      ctx.strokeRect(-s * 0.13, -s * 0.34, s * 0.26, s * 0.86);

      // Smooth diagonal glossy sheen sweeping across the crimson box & gold ribbon!
      if (prog > 0.12 && prog < 0.8) {
        const sp = (prog - 0.12) / 0.68;
        const easeSp = sp * sp * (3 - 2 * sp);
        const sxSweep = -s * 0.95 + easeSp * s * 1.9;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-s * 0.53, -s * 0.33, s * 1.06, s * 0.84, 6);
        ctx.clip();
        const glG = ctx.createLinearGradient(sxSweep - s * 0.24, -s * 0.4, sxSweep + s * 0.24, s * 0.55);
        glG.addColorStop(0, 'rgba(255, 255, 255, 0)');
        glG.addColorStop(0.5, 'rgba(254, 249, 195, 0.5)');
        glG.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glG;
        ctx.fillRect(-s * 0.6, -s * 0.4, s * 1.2, s * 0.96);
        ctx.restore();
      }

      // Animated Hinged Lid + Elastic Sculpted 4-Loop Satin Bow (lifts & tilts playfully!)
      ctx.save();
      ctx.translate(-s * 0.08, -s * 0.34 - lidHop * s * 0.32 + crouchAnticip * s * 0.03);
      ctx.rotate(-lidHop * 0.29 + lidCloseBounce * 0.5);
      ctx.translate(s * 0.08, s * 0.34);

      // Lid underside shadow lip
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.roundRect(-s * 0.59, -s * 0.32, s * 1.18, s * 0.07, 3);
      ctx.fill();

      // Overhanging Glossy Lid
      const lidG = ctx.createLinearGradient(-s * 0.62, -s * 0.55, s * 0.62, -s * 0.3);
      lidG.addColorStop(0, '#fda4af');
      lidG.addColorStop(0.3, '#ef4444');
      lidG.addColorStop(1, '#b91c1c');
      ctx.fillStyle = lidG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-s * 0.62, -s * 0.54, s * 1.24, s * 0.25, 6);
      ctx.fill();
      ctx.stroke();

      // Gold Ribbon Band across Lid
      ctx.fillStyle = ribG;
      ctx.fillRect(-s * 0.14, -s * 0.54, s * 0.28, s * 0.25);
      ctx.strokeRect(-s * 0.14, -s * 0.54, s * 0.28, s * 0.25);

      // Flowing curled ribbon tails fluttering organically off the bow
      const tailWave = Math.sin(prog * 18) * s * 0.045 + lidHop * s * 0.06;
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-s * 0.08, -s * 0.54);
      ctx.quadraticCurveTo(-s * 0.32, -s * 0.44 - tailWave * 0.5, -s * 0.42, -s * 0.33 - tailWave);
      ctx.lineTo(-s * 0.25, -s * 0.31 - tailWave * 0.6);
      ctx.quadraticCurveTo(-s * 0.18, -s * 0.42, -s * 0.02, -s * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.54);
      ctx.quadraticCurveTo(s * 0.32, -s * 0.44 + tailWave * 0.5, s * 0.42, -s * 0.33 + tailWave);
      ctx.lineTo(s * 0.25, -s * 0.31 + tailWave * 0.6);
      ctx.quadraticCurveTo(s * 0.18, -s * 0.42, s * 0.02, -s * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lush 4-Loop Sculpted Satin Bow with elastic wing-flex during lid bounce!
      ctx.fillStyle = '#facc15';
      ctx.lineWidth = 2.1;
      ctx.save();
      ctx.translate(-s * 0.04, -s * 0.58);
      ctx.rotate(-bowFlex);
      ctx.beginPath();
      ctx.ellipse(-s * 0.25, -s * 0.11, s * 0.28, s * 0.165, -0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-s * 0.17, -s * 0.09, s * 0.145, s * 0.082, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#facc15';
      ctx.save();
      ctx.translate(s * 0.04, -s * 0.58);
      ctx.rotate(bowFlex);
      ctx.beginPath();
      ctx.ellipse(s * 0.25, -s * 0.11, s * 0.28, s * 0.165, 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(s * 0.17, -s * 0.09, s * 0.145, s * 0.082, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Central bow knot with glossy catchlight
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-s * 0.12, -s * 0.67, s * 0.24, s * 0.2, 6);
      ctx.fill();
      ctx.stroke();

      // Pendulum-damped Golden Gift Tag ("-W") swinging smoothly with lid acceleration
      ctx.save();
      ctx.translate(s * 0.46, -s * 0.44);
      ctx.rotate(0.2 + Math.sin(prog * 16) * 0.28 * Math.max(0.22, 1 - prog * 0.8) + lidHop * 0.36);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.06, s * 0.12);
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-s * 0.06, s * 0.1, s * 0.3, s * 0.19, 3);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${Math.max(8, Math.round(s * 0.13))}px "Fredoka", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('-W', s * 0.09, s * 0.2);
      ctx.restore();

      ctx.restore();

      // 4 Orbiting 4-point diamond star glints sparkling around the gift box
      for (let k = 0; k < 4; k++) {
        const ang = prog * 4.5 + (k * Math.PI) / 2;
        const gx = Math.cos(ang) * s * 0.85;
        const gy = -s * 0.24 + Math.sin(ang * 1.35) * s * 0.4;
        const twinkle = 0.42 + 0.58 * Math.sin(prog * 22 + k * 1.7);
        const gr = s * 0.125 * twinkle;
        ctx.fillStyle = k % 2 === 1 ? '#ffffff' : '#fef08a';
        ctx.beginPath();
        ctx.moveTo(gx, gy - gr);
        ctx.lineTo(gx + gr * 0.3, gy - gr * 0.3);
        ctx.lineTo(gx + gr, gy);
        ctx.lineTo(gx + gr * 0.3, gy + gr * 0.3);
        ctx.lineTo(gx, gy + gr);
        ctx.lineTo(gx - gr * 0.3, gy + gr * 0.3);
        ctx.lineTo(gx - gr, gy);
        ctx.lineTo(gx - gr * 0.3, gy - gr * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    } else if (pt.shape === 'cash_bill') {
      // Silky S-curved $ banknote banking & flipping smoothly in 3D through the air!
      const prog = 1 - t;
      const flutter = Math.cos(prog * 15 + pt.rotation * 2.2);
      const wave = Math.sin(prog * 12 + pt.rotation * 1.7) * pt.size * 0.24;
      const w = pt.size * 1.95;
      const h = pt.size * 1.0;
      const hw = w * 0.5;
      const hh = h * 0.5;
      const frontSide = flutter >= 0;
      ctx.globalAlpha = Math.min(1, t * 4.5);
      ctx.rotate(pt.rotation + Math.sin(prog * 9.5 + pt.rotation) * 0.32);
      ctx.scale(1, 0.36 + Math.abs(flutter) * 0.64);

      const bg = ctx.createLinearGradient(-hw, -hh, hw, hh);
      if (frontSide) {
        bg.addColorStop(0, '#4ade80');
        bg.addColorStop(0.5, '#22c55e');
        bg.addColorStop(1, '#15803d');
      } else {
        bg.addColorStop(0, '#16a34a');
        bg.addColorStop(0.55, '#15803d');
        bg.addColorStop(1, '#14532d');
      }
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-hw, -hh + wave * 0.5);
      ctx.quadraticCurveTo(0, -hh - wave, hw, -hh + wave * 0.5);
      ctx.lineTo(hw, hh + wave * 0.5);
      ctx.quadraticCurveTo(0, hh - wave, -hw, hh + wave * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner cream banknote border & center medallion
      ctx.strokeStyle = frontSide ? 'rgba(220, 252, 231, 0.85)' : 'rgba(187, 247, 208, 0.55)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.82, -hh * 0.72 + wave * 0.35);
      ctx.quadraticCurveTo(0, -hh * 0.72 - wave * 0.75, hw * 0.82, -hh * 0.72 + wave * 0.35);
      ctx.lineTo(hw * 0.82, hh * 0.72 + wave * 0.35);
      ctx.quadraticCurveTo(0, hh * 0.72 - wave * 0.75, -hw * 0.82, hh * 0.72 + wave * 0.35);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = frontSide ? '#dcfce7' : '#bbf7d0';
      ctx.beginPath();
      ctx.ellipse(0, -wave * 0.2, w * 0.16, h * 0.33, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#15803d';
      ctx.font = `900 ${Math.max(8, Math.round(h * 0.66))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, -wave * 0.2 + 0.5);
    } else if (pt.shape === 'gold_coin') {
      // Spinning gleaming 3D gold coin with extruded metallic rim & specular sweep!
      const prog = 1 - t;
      const spinX = Math.cos(prog * 20 + pt.rotation * 3);
      const absSpin = Math.max(0.16, Math.abs(spinX));
      const r = pt.size * 0.74;
      const rimDepth = (1 - absSpin) * r * 0.36 * (spinX >= 0 ? 1 : -1);
      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Soft warm golden glow halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.45);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // 3D extruded coin edge thickness
      ctx.save();
      ctx.translate(rimDepth, 0);
      ctx.scale(absSpin, 1);
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Main front coin face
      ctx.save();
      ctx.scale(absSpin, 1);
      const cg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.08, 0, 0, r);
      cg.addColorStop(0, '#fefce8');
      cg.addColorStop(0.35, '#fde047');
      cg.addColorStop(0.75, '#f59e0b');
      cg.addColorStop(1, '#b45309');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#92400e';
      ctx.font = `900 ${Math.max(8, Math.round(r * 1.15))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.6);

      // Glossy diagonal specular flash when facing camera
      if (absSpin > 0.68) {
        ctx.fillStyle = `rgba(255, 255, 255, ${((absSpin - 0.68) / 0.32) * 0.58})`;
        ctx.beginPath();
        ctx.ellipse(-r * 0.28, -r * 0.32, r * 0.32, r * 0.14, -0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (pt.shape === 'money_pile') {
      // VIROU DINHEIRO E MOEDAS! Elastic treasure mound + plump $ money bag + volumetric sunbeams + sweeping sheen!
      const prog = 1 - t;
      const popP = Math.min(1, prog / 0.14);
      const easeOutBack = 1 + 2.1 * Math.pow(popP - 1, 3) + 1.1 * Math.pow(popP - 1, 2);
      const beat3Hop =
        prog > 0.18 && prog < 0.36 ? Math.sin(((prog - 0.18) / 0.18) * Math.PI) : 0;
      const bounce =
        Math.sin(prog * 18) * Math.exp(-prog * 5.0) * 0.12 + beat3Hop * 0.13;
      const s = pt.size * Math.max(0.25, easeOutBack);
      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Soft volumetric rotating golden sunbeams behind the treasure
      ctx.save();
      ctx.translate(0, -s * 0.45);
      const glow = ctx.createRadialGradient(0, 0, s * 0.08, 0, 0, s * 1.48);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
      glow.addColorStop(0.52, 'rgba(34, 197, 94, 0.22)');
      glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.48, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(prog * 1.15);
      ctx.fillStyle = 'rgba(254, 249, 195, 0.2)';
      for (let ray = 0; ray < 8; ray++) {
        ctx.rotate((Math.PI * 2) / 8);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-s * 0.14, -s * 1.32);
        ctx.lineTo(s * 0.14, -s * 1.32);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Ground contact shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.beginPath();
      ctx.ellipse(0, 3, s * (0.98 - beat3Hop * 0.1), s * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -beat3Hop * s * 0.16);
      ctx.scale(1 + bounce, 1 - bounce * 0.85);

      // Sculpted golden coin mound base
      const moundG = ctx.createLinearGradient(0, -s * 0.72, 0, 0);
      moundG.addColorStop(0, '#fef9c3');
      moundG.addColorStop(0.4, '#facc15');
      moundG.addColorStop(0.82, '#d97706');
      moundG.addColorStop(1, '#92400e');
      ctx.fillStyle = moundG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, 0);
      ctx.quadraticCurveTo(-s * 0.62, -s * 0.7, 0, -s * 0.76);
      ctx.quadraticCurveTo(s * 0.62, -s * 0.7, s * 0.9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plump cartoon canvas "$" Money Bag perched proudly on top!
      ctx.save();
      ctx.translate(0, -s * 0.62);
      const bagSway = Math.sin(prog * 14) * Math.exp(-prog * 3.0) * 0.12 + beat3Hop * 0.08;
      ctx.rotate(bagSway);
      const bagG = ctx.createRadialGradient(-s * 0.16, -s * 0.34, s * 0.06, 0, -s * 0.24, s * 0.56);
      bagG.addColorStop(0, '#fef3c7');
      bagG.addColorStop(0.55, '#fde68a');
      bagG.addColorStop(1, '#b45309');
      ctx.fillStyle = bagG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      // Bag ruffled neck top
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, -s * 0.66);
      ctx.lineTo(-s * 0.24, -s * 0.86);
      ctx.quadraticCurveTo(0, -s * 0.92, s * 0.24, -s * 0.86);
      ctx.lineTo(s * 0.16, -s * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Plump belly of the money bag
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.66);
      ctx.bezierCurveTo(-s * 0.56, -s * 0.42, -s * 0.52, s * 0.08, 0, s * 0.08);
      ctx.bezierCurveTo(s * 0.52, s * 0.08, s * 0.56, -s * 0.42, s * 0.18, -s * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crimson tie-rope knot around neck
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-s * 0.2, -s * 0.71, s * 0.4, s * 0.1, 4);
      ctx.fill();
      ctx.stroke();
      // Bold emerald "$" emblem stamped on bag
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.1;
      ctx.font = `900 ${Math.max(14, Math.round(s * 0.44))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, -s * 0.27);
      ctx.restore();

      // Overlapping crispy green cash stacks with golden bands
      const stacks: Array<[number, number, number]> = [
        [-s * 0.38, -s * 0.22, -0.24],
        [s * 0.38, -s * 0.2, 0.26],
        [0, -s * 0.34, -0.04],
      ];
      stacks.forEach(([sx, sy, rot]) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.85;
        ctx.beginPath();
        ctx.roundRect(-s * 0.34, -s * 0.14, s * 0.68, s * 0.28, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#4ade80';
        ctx.fillRect(-s * 0.3, -s * 0.11, s * 0.6, s * 0.1);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-s * 0.08, -s * 0.14, s * 0.16, s * 0.28);
        ctx.strokeRect(-s * 0.08, -s * 0.14, s * 0.16, s * 0.28);
        ctx.restore();
      });

      // Individual gleaming gold coins scattered along the foreground rim
      const coinPts: Array<[number, number]> = [
        [-0.62, -0.12],
        [-0.24, -0.08],
        [0.18, -0.1],
        [0.6, -0.12],
        [-0.44, -0.44],
        [0.44, -0.42],
      ];
      coinPts.forEach(([cx, cy]) => {
        const cg = ctx.createRadialGradient(
          cx * s - s * 0.03,
          cy * s - s * 0.03,
          s * 0.01,
          cx * s,
          cy * s,
          s * 0.12
        );
        cg.addColorStop(0, '#fefce8');
        cg.addColorStop(0.55, '#fde047');
        cg.addColorStop(1, '#d97706');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.arc(cx * s, cy * s, s * 0.115, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Orbiting 4-point twinkling diamond sparkles
      for (let k = 0; k < 4; k++) {
        const ang = prog * 5.2 + (k * Math.PI) / 2;
        const gx = Math.cos(ang) * s * 0.84;
        const gy = -s * 0.68 + Math.sin(ang * 1.35) * s * 0.34;
        const gr = s * 0.13 * (0.45 + 0.55 * Math.abs(Math.sin(prog * 18 + k * 1.4)));
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(gx, gy - gr);
        ctx.lineTo(gx + gr * 0.28, gy - gr * 0.28);
        ctx.lineTo(gx + gr, gy);
        ctx.lineTo(gx + gr * 0.28, gy + gr * 0.28);
        ctx.lineTo(gx, gy + gr);
        ctx.lineTo(gx - gr * 0.28, gy + gr * 0.28);
        ctx.lineTo(gx - gr, gy);
        ctx.lineTo(gx - gr * 0.28, gy - gr * 0.28);
        ctx.closePath();
        ctx.fill();
      }
    } else if (pt.shape === 'snowman_prop') {
      // VIROU BONECO DE NEVE! Fluid 3-stage snowball assembly + rosy cheeks + striped fluttering scarf + cheerful hat tip!
      const prog = 1 - t;
      const elastic = (p: number) => {
        const c = Math.max(0, Math.min(1, p));
        return c === 0 ? 0 : 1 + 2.2 * Math.pow(c - 1, 3) + 1.2 * Math.pow(c - 1, 2);
      };
      const b1Scale = elastic(prog / 0.1);
      const b2Scale = elastic((prog - 0.04) / 0.11);
      const b3Scale = elastic((prog - 0.08) / 0.11);
      const hatTip =
        prog > 0.2 && prog < 0.42 ? Math.sin(((prog - 0.2) / 0.22) * Math.PI) : 0;
      const wobble = Math.sin(prog * 13) * Math.exp(-prog * 3.2) * 0.14;
      const squash = Math.sin(prog * 17) * Math.exp(-prog * 4.4) * 0.1;
      const s = pt.size;
      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Soft icy frost aura behind snowman
      const frostAura = ctx.createRadialGradient(0, -s * 0.72, s * 0.12, 0, -s * 0.72, s * 1.28);
      frostAura.addColorStop(0, 'rgba(186, 230, 253, 0.42)');
      frostAura.addColorStop(0.6, 'rgba(125, 211, 252, 0.16)');
      frostAura.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = frostAura;
      ctx.beginPath();
      ctx.arc(0, -s * 0.72, s * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Ground contact shadow + mini snowdrift mound
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 3, s * 0.74, s * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.68 * Math.min(1, b1Scale), s * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(wobble);
      ctx.scale(1 + squash, 1 - squash);

      // Playful waving twig arms with crimson mittens
      if (b2Scale > 0.15) {
        ctx.save();
        const armWave = Math.sin(prog * 13) * 0.24 + hatTip * 0.42;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s * 0.35, -s * 0.74);
        ctx.lineTo(-s * 0.86 * b2Scale, -s * (0.96 - armWave * 0.28));
        ctx.moveTo(-s * 0.68 * b2Scale, -s * (0.88 - armWave * 0.2));
        ctx.lineTo(-s * 0.78 * b2Scale, -s * 1.07);
        ctx.moveTo(s * 0.35, -s * 0.74);
        ctx.lineTo(s * 0.86 * b2Scale, -s * (0.98 + armWave * 0.34));
        ctx.moveTo(s * 0.68 * b2Scale, -s * (0.89 + armWave * 0.24));
        ctx.lineTo(s * 0.78 * b2Scale, -s * (1.09 + armWave * 0.2));
        ctx.stroke();
        ctx.restore();
      }

      // Sculpted cel-shaded Snowballs (bottom, torso, head) with staggered elastic pop-in
      const drawBall = (cy: number, r: number, sc: number) => {
        if (sc <= 0.05) return;
        const rr = r * sc;
        const bg = ctx.createRadialGradient(-rr * 0.32, cy - rr * 0.32, rr * 0.1, 0, cy, rr * 1.08);
        bg.addColorStop(0, '#ffffff');
        bg.addColorStop(0.62, '#f0f9ff');
        bg.addColorStop(0.88, '#bae6fd');
        bg.addColorStop(1, '#7dd3fc');
        ctx.fillStyle = bg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, cy, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp snow crescent highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.ellipse(-rr * 0.34, cy - rr * 0.34, rr * 0.24, rr * 0.13, -0.6, 0, Math.PI * 2);
        ctx.fill();
      };
      drawBall(-s * 0.38, s * 0.45, b1Scale);
      drawBall(-s * 0.85, s * 0.35, b2Scale);
      drawBall(-s * 1.26, s * 0.27, b3Scale);

      // Shiny coal buttons on torso
      if (b2Scale > 0.5) {
        ctx.fillStyle = '#0f172a';
        [-0.73, -0.89].forEach((by) => {
          ctx.beginPath();
          ctx.arc(0, s * by, s * 0.048, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath();
          ctx.arc(-s * 0.014, s * by - s * 0.015, s * 0.016, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
        });
      }

      // Cozy crimson & gold striped knit scarf with silky fluttering tail
      if (b2Scale > 0.5) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.roundRect(-s * 0.3, -s * 1.07, s * 0.6, s * 0.14, 6);
        ctx.fill();
        ctx.stroke();
        // Gold knit stripes
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-s * 0.17, -s * 1.06, s * 0.06, s * 0.12);
        ctx.fillRect(s * 0.11, -s * 1.06, s * 0.06, s * 0.12);

        const tailSway = Math.sin(prog * 15) * s * 0.1;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(s * 0.12, -s * 0.99);
        ctx.quadraticCurveTo(s * 0.4 + tailSway, -s * 0.82, s * 0.28 + tailSway * 1.2, -s * 0.6);
        ctx.lineTo(s * 0.14 + tailSway * 0.8, -s * 0.63);
        ctx.quadraticCurveTo(s * 0.22 + tailSway * 0.3, -s * 0.82, s * 0.04, -s * 0.97);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Expressive face (rosy cheeks, gleaming coal eyes, dotted smile, sculpted carrot nose)
      if (b3Scale > 0.5) {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.52)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.14, -s * 1.22, s * 0.055, s * 0.032, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.14, -s * 1.22, s * 0.055, s * 0.032, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyes with sparkle catchlight
        [-0.09, 0.09].forEach((ex) => {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(s * ex, -s * 1.31, s * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(s * ex - s * 0.013, -s * 1.324, s * 0.015, 0, Math.PI * 2);
          ctx.fill();
        });

        // Happy dotted coal smile
        ctx.fillStyle = '#0f172a';
        for (let sm = -2; sm <= 2; sm++) {
          ctx.beginPath();
          ctx.arc(sm * s * 0.042, -s * 1.155 - Math.abs(sm) * s * 0.012, s * 0.016, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright shaded orange carrot nose
        const carrotG = ctx.createLinearGradient(0, -s * 1.26, s * 0.3, -s * 1.18);
        carrotG.addColorStop(0, '#fb923c');
        carrotG.addColorStop(1, '#ea580c');
        ctx.fillStyle = carrotG;
        ctx.strokeStyle = '#9a3412';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.26);
        ctx.lineTo(s * 0.3, -s * 1.21);
        ctx.lineTo(0, -s * 1.17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Classic glossy black top hat with crimson band & joyful Beat 3 hat-tip!
        ctx.save();
        ctx.translate(hatTip * s * 0.08, -s * 1.46 - hatTip * s * 0.24);
        ctx.rotate(-0.08 + hatTip * 0.32);
        const hatG = ctx.createLinearGradient(-s * 0.22, -s * 0.36, s * 0.22, 0);
        hatG.addColorStop(0, '#475569');
        hatG.addColorStop(0.45, '#1e293b');
        hatG.addColorStop(1, '#090d16');
        ctx.fillStyle = hatG;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(-s * 0.34, -s * 0.05, s * 0.68, s * 0.1, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-s * 0.21, -s * 0.36, s * 0.42, s * 0.33, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-s * 0.21, -s * 0.12, s * 0.42, s * 0.075);
        // Little festive holly leaf & berry on hat band
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(-s * 0.13, -s * 0.12, s * 0.06, s * 0.03, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-s * 0.08, -s * 0.1, s * 0.025, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (pt.shape === 'trash_can_prop') {
      // VIROU LATA DE LIXO! Elastic metallic slam + Beat 3 dramatic lid pop with peeking dizzy eyes + glossy ribs + figure-8 flies!
      const prog = 1 - t;
      const popP = Math.min(1, prog / 0.14);
      const easeOutBack = 1 + 2.0 * Math.pow(popP - 1, 3) + 1.0 * Math.pow(popP - 1, 2);
      const rattle = Math.sin(prog * 34) * Math.exp(-prog * 3.1) * 0.16;
      // Synchronized Beat 3 lid pop (prog ~ 0.19..0.44) + damped metallic clatter!
      const beat3LidPop =
        prog > 0.19 && prog < 0.45 ? Math.sin(((prog - 0.19) / 0.26) * Math.PI) : 0;
      const lidClatter =
        Math.abs(Math.sin(prog * 22)) * Math.exp(-prog * 2.4) * 0.32 + beat3LidPop * 0.78;
      const squash =
        Math.sin(prog * 20) * Math.exp(-prog * 5.2) * 0.14 + beat3LidPop * 0.08;
      const s = pt.size * Math.max(0.28, easeOutBack);
      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Soft toxic-lime stink aura
      const stinkGlow = ctx.createRadialGradient(0, -s * 0.9, s * 0.1, 0, -s * 0.9, s * 1.15);
      stinkGlow.addColorStop(0, 'rgba(163, 230, 53, 0.28)');
      stinkGlow.addColorStop(1, 'rgba(132, 204, 22, 0)');
      ctx.fillStyle = stinkGlow;
      ctx.beginPath();
      ctx.arc(0, -s * 0.9, s * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Ground contact shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
      ctx.beginPath();
      ctx.ellipse(0, 3, s * 0.68, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(rattle);
      ctx.scale(1 + squash, 1 - squash * 0.82);

      // Undulating green cartoon stink ribbons wafting upward
      ctx.save();
      ctx.strokeStyle = 'rgba(163, 230, 53, 0.82)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      [-0.26, 0.02, 0.28].forEach((ox, idx) => {
        const waveOff = prog * 11 + idx * 1.9;
        ctx.beginPath();
        ctx.moveTo(s * ox, -s * 1.04);
        ctx.bezierCurveTo(
          s * ox + Math.sin(waveOff) * s * 0.16,
          -s * 1.3,
          s * ox - Math.sin(waveOff) * s * 0.16,
          -s * 1.52,
          s * ox + Math.cos(waveOff) * s * 0.11,
          -s * 1.72
        );
        ctx.stroke();
      });
      ctx.restore();

      // Dark interior rim cavity + cheeky peeking cartoon eyes when lid pops open on Beat 3!
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.92, s * 0.52, s * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (beat3LidPop > 0.18) {
        const peekY = -s * 0.95 - beat3LidPop * s * 0.18;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(-s * 0.12, peekY, s * 0.085, s * 0.095, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.12, peekY, s * 0.085, s * 0.095, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Dizzy spiral pupils
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-s * 0.11, peekY, s * 0.036, 0, Math.PI * 2);
        ctx.arc(s * 0.11, peekY, s * 0.036, 0, Math.PI * 2);
        ctx.fill();
      }

      // Galvanized ribbed metal can body
      const canG = ctx.createLinearGradient(-s * 0.56, -s * 0.92, s * 0.56, 0);
      canG.addColorStop(0, '#e2e8f0');
      canG.addColorStop(0.24, '#cbd5e1');
      canG.addColorStop(0.55, '#94a3b8');
      canG.addColorStop(0.84, '#64748b');
      canG.addColorStop(1, '#334155');
      ctx.fillStyle = canG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.46, 0);
      ctx.lineTo(-s * 0.55, -s * 0.92);
      ctx.lineTo(s * 0.55, -s * 0.92);
      ctx.lineTo(s * 0.46, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy diagonal metallic sheen stripe
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.9);
      ctx.lineTo(-s * 0.18, -s * 0.9);
      ctx.lineTo(-s * 0.24, -s * 0.04);
      ctx.lineTo(-s * 0.36, -s * 0.04);
      ctx.closePath();
      ctx.fill();

      // Corrugated vertical metal ribs with light/dark bevels
      [-0.3, -0.1, 0.1, 0.3].forEach((rx) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(s * rx * 0.96, -s * 0.84);
        ctx.lineTo(s * rx * 0.86, -s * 0.08);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(s * rx * 0.96 - 2, -s * 0.84);
        ctx.lineTo(s * rx * 0.86 - 2, -s * 0.08);
        ctx.stroke();
      });

      // Comic yellow banana peel hanging cheekily over right rim + crumpled paper ball!
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(s * 0.24, -s * 0.92);
      ctx.quadraticCurveTo(s * 0.62, -s * 1.0, s * 0.64, -s * 0.58);
      ctx.quadraticCurveTo(s * 0.46, -s * 0.72, s * 0.22, -s * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(s * 0.28, -s * 0.92);
      ctx.quadraticCurveTo(s * 0.48, -s * 0.96, s * 0.46, -s * 0.68);
      ctx.quadraticCurveTo(s * 0.36, -s * 0.78, s * 0.24, -s * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clattering hinged metal lid popping dramatically on Beat 3!
      ctx.save();
      ctx.translate(-s * 0.54, -s * 0.94);
      ctx.rotate(-0.14 - lidClatter);
      const lidG = ctx.createLinearGradient(0, -s * 0.18, s * 1.16, 0);
      lidG.addColorStop(0, '#f1f5f9');
      lidG.addColorStop(0.55, '#cbd5e1');
      lidG.addColorStop(1, '#64748b');
      ctx.fillStyle = lidG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.roundRect(-s * 0.08, -s * 0.16, s * 1.24, s * 0.18, 6);
      ctx.fill();
      ctx.stroke();
      // Lid arch handle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(s * 0.54, -s * 0.16, s * 0.15, Math.PI, 0);
      ctx.stroke();
      ctx.restore();

      // 3 Orbiting figure-8 comic buzzing flies with rapidly fluttering translucent wings!
      for (let f = 0; f < 3; f++) {
        const fa = prog * 11 + (f * Math.PI * 2) / 3;
        const fx = Math.cos(fa) * s * (0.7 + f * 0.08);
        const fy = -s * (1.22 + f * 0.12) + Math.sin(fa * 2) * s * 0.2;
        const wingFlap = Math.sin(prog * 70 + f * 2) * 0.45;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(fx, fy, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.ellipse(fx - 2.5, fy - 2.2, 2.8, 1.4, -0.5 + wingFlap, 0, Math.PI * 2);
        ctx.ellipse(fx + 2.5, fy - 2.2, 2.8, 1.4, 0.5 - wingFlap, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pt.shape === 'shark_jaw') {
      // ENGOLIDO POR TUBARÃO! Phase 0: Circling dorsal fin -> Phase 1: Explosive Great White breach -> Phase 2: Kinetic CHOMP -> Phase 3: Heavy submerge!
      const prog = 1 - t;
      const s = pt.size;
      ctx.globalAlpha = Math.min(1, t * 5.2);

      // Phase-synchronized breach & jaw curves (matches engine.ts ft 0..1.82s!)
      // Phase 0: 0..0.155 (circling dorsal fin ambush)
      // Phase 1: 0.155..0.34 (explosive vertical breach with wide open jaws)
      // Phase 2: 0.34..0.58 (snappy kinetic CHOMP with squash recoil & bite sparks!)
      // Phase 3: 0.58..1.0 (heavy plunge back beneath churning waves)
      let breachY = s * 1.4;
      let jawGap = 0.52;
      let stretchX = 1;
      let stretchY = 1;
      let headShake = 0;
      let chompFlash = 0;

      if (prog < 0.155) {
        breachY = s * 1.4;
      } else if (prog < 0.34) {
        const p = (prog - 0.155) / 0.185;
        const easeOut = 1 - Math.pow(1 - p, 2.6);
        breachY = s * 0.35 - s * 1.56 * easeOut;
        jawGap = 0.52 + Math.sin(p * Math.PI) * 0.08;
        stretchX = 0.92 + p * 0.08;
        stretchY = 1.12 - p * 0.12;
      } else if (prog < 0.58) {
        const p = (prog - 0.34) / 0.24;
        const snap = Math.min(1, p * 4.2);
        const snapImpact = Math.sin(snap * Math.PI);
        breachY = -s * 1.21 + Math.sin(p * Math.PI) * s * 0.1;
        jawGap = Math.max(0.02, 0.52 * (1 - snap));
        stretchX = 1 + snapImpact * 0.14;
        stretchY = 1 - snapImpact * 0.12;
        headShake = Math.sin(p * Math.PI * 5) * Math.exp(-p * 2.5) * 0.07;
        chompFlash = p < 0.28 ? 1 - p / 0.28 : 0;
      } else {
        const p = (prog - 0.58) / 0.42;
        const easeIn = p * p;
        breachY = -s * 1.21 + s * 1.95 * easeIn;
        jawGap = 0.03;
        stretchX = 1 - easeIn * 0.08;
        stretchY = 1 + easeIn * 0.1;
      }

      // Deep ocean portal whirlpool beneath the waterline (back rim)
      const portalScale =
        prog < 0.12
          ? prog / 0.12
          : prog > 0.82
          ? Math.max(0, (1 - prog) / 0.18)
          : 1;
      if (portalScale > 0.02) {
        const portalG = ctx.createRadialGradient(0, 2, s * 0.1, 0, 2, s * 1.18 * portalScale);
        portalG.addColorStop(0, '#0c4a6e');
        portalG.addColorStop(0.65, '#0284c7');
        portalG.addColorStop(1, '#38bdf8');
        ctx.fillStyle = portalG;
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, 3, s * 1.16 * portalScale, s * 0.24 * portalScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Phase 0: Menacing shark dorsal fin circling rapidly inside the water portal!
      if (prog < 0.17) {
        const finP = prog / 0.17;
        const finAng = finP * Math.PI * 2.6;
        const finX = Math.cos(finAng) * s * 0.62;
        const finDir = -Math.sin(finAng) >= 0 ? 1 : -1;
        ctx.save();
        ctx.translate(finX, -s * 0.02 + Math.sin(finAng) * s * 0.06);
        ctx.scale(finDir, 1);
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-s * 0.22, s * 0.04);
        ctx.quadraticCurveTo(-s * 0.04, -s * 0.44, s * 0.2, -s * 0.36);
        ctx.quadraticCurveTo(s * 0.06, -s * 0.12, s * 0.18, s * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Clip cleanly at ground/waterline so Great White Shark emerges FROM below!
      if (prog >= 0.145) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-s * 2.5, -s * 3.1, s * 5.0, s * 3.14);
        ctx.clip();

        ctx.save();
        ctx.translate(0, breachY + s * 0.56);
        ctx.rotate(headShake);
        ctx.scale(stretchX, stretchY);

        // Massive Sculpted Slate-Blue Great White Shark Body & Swept Pectoral Fins
        const bodyG = ctx.createLinearGradient(-s * 0.72, 0, s * 0.72, 0);
        bodyG.addColorStop(0, '#1e3a5f');
        bodyG.addColorStop(0.28, '#2b6cb0');
        bodyG.addColorStop(0.58, '#475569');
        bodyG.addColorStop(1, '#1e293b');
        ctx.fillStyle = bodyG;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;

        // Dynamic swept pectoral fins flexing slightly during breach
        const finFlex = Math.sin(prog * 22) * s * 0.05;
        ctx.beginPath();
        ctx.moveTo(-s * 0.56, s * 0.18);
        ctx.quadraticCurveTo(-s * 1.32, s * 0.48 + finFlex, -s * 1.06, s * 0.84 + finFlex);
        ctx.lineTo(-s * 0.52, s * 0.56);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.56, s * 0.18);
        ctx.quadraticCurveTo(s * 1.32, s * 0.48 - finFlex, s * 1.06, s * 0.84 - finFlex);
        ctx.lineTo(s * 0.52, s * 0.56);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Main powerful conical snout & torso rising vertically
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, s * 1.15);
        ctx.bezierCurveTo(
          -s * 0.74,
          s * 0.1,
          -s * 0.6,
          -s * 0.56,
          0,
          -s * 0.98 - jawGap * s * 0.3
        );
        ctx.bezierCurveTo(s * 0.6, -s * 0.56, s * 0.74, s * 0.1, s * 0.7, s * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glossy wet-skin highlight streaks along the snout flanks
        ctx.fillStyle = 'rgba(224, 242, 254, 0.32)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.36, -s * 0.35, s * 0.1, s * 0.32, 0.25, 0, Math.PI * 2);
        ctx.fill();

        // Pale White Great White Underbelly
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-s * 0.46, s * 1.1);
        ctx.quadraticCurveTo(0, -s * 0.18, s * 0.46, s * 1.1);
        ctx.closePath();
        ctx.fill();

        // Curved Gill Slits
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        [-0.48, 0.48].forEach((gx) => {
          for (let g = 0; g < 3; g++) {
            ctx.beginPath();
            ctx.moveTo(s * gx, s * (0.14 + g * 0.14));
            ctx.lineTo(s * gx * 0.74, s * (0.21 + g * 0.14));
            ctx.stroke();
          }
        });

        // Wide-open Crimson Maw + Pink Tongue + Twin Rows of Gleaming Serrated Teeth!
        const mawTop = -s * 0.54 - jawGap * s * 0.34;
        const mawBot = -s * 0.12 + jawGap * s * 0.48;
        const mawMidY = (mawTop + mawBot) * 0.5;
        const mawRy = Math.max(5, (mawBot - mawTop) * 0.52);

        const mawG = ctx.createRadialGradient(0, mawMidY, s * 0.06, 0, mawMidY, s * 0.52);
        mawG.addColorStop(0, '#4c0519');
        mawG.addColorStop(0.65, '#9f1239');
        mawG.addColorStop(1, '#be123c');
        ctx.fillStyle = mawG;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(0, mawMidY, s * 0.48, mawRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pink cartoon tongue visible when jaws open wide
        if (jawGap > 0.16) {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(0, mawBot - mawRy * 0.35, s * 0.24, mawRy * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Upper & lower razor triangular shark teeth rows curving along the jaw arc
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.15;
        for (let ti = -3; ti <= 3; ti++) {
          const frac = ti / 3;
          const tx = ti * s * 0.118;
          const curveOff = frac * frac * s * 0.1;
          const toothH = s * (0.19 - Math.abs(frac) * 0.045);
          // Upper tooth pointing down
          ctx.beginPath();
          ctx.moveTo(tx - s * 0.056, mawTop + s * 0.07 + curveOff);
          ctx.lineTo(tx, mawTop + s * 0.07 + curveOff + toothH);
          ctx.lineTo(tx + s * 0.056, mawTop + s * 0.07 + curveOff);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Lower tooth pointing up
          ctx.beginPath();
          ctx.moveTo(tx - s * 0.052, mawBot - s * 0.05 - curveOff);
          ctx.lineTo(tx, mawBot - s * 0.05 - curveOff - toothH * 0.92);
          ctx.lineTo(tx + s * 0.052, mawBot - s * 0.05 - curveOff);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Bright white kinetic bite-impact glint right across the teeth on CHOMP!
        if (chompFlash > 0.05) {
          ctx.save();
          ctx.globalAlpha = chompFlash;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(0, mawMidY, s * 0.65 * chompFlash, s * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Fierce furrowed predator brow & gleaming shark eyes
        [-0.36, 0.36].forEach((ex) => {
          const ey = -s * 0.58 - jawGap * s * 0.14;
          ctx.fillStyle = '#09090b';
          ctx.beginPath();
          ctx.arc(s * ex, ey, s * 0.072, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(s * ex - s * 0.015, ey - s * 0.012, s * 0.028, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(s * ex - s * 0.024, ey - s * 0.024, s * 0.016, 0, Math.PI * 2);
          ctx.fill();
          // Angry angled brow ridge
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(s * ex - Math.sign(ex) * s * 0.09, ey - s * 0.04);
          ctx.lineTo(s * ex + Math.sign(ex) * s * 0.09, ey - s * 0.11);
          ctx.stroke();
        });

        ctx.restore();
        ctx.restore();
      }

      // Animated churning foaming ocean splash collar right at waterline (y = 0)
      if (portalScale > 0.02) {
        const foamWave = Math.sin(prog * 28) * s * 0.05;
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        for (let fi = -4; fi <= 4; fi++) {
          const fx = fi * s * 0.22 * portalScale;
          const fy = -s * 0.01 + Math.sin(prog * 22 + fi * 1.3) * s * 0.05 + foamWave;
          const fr = s * (0.14 + (1 - Math.abs(fi) / 5) * 0.05) * portalScale;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    } else if (pt.shape === 'fish') {
      // ENGOLIDO POR PEIXE! Giant expressive cartoon monster fish/shark leaping in a fluid arc & chomping!
      const prog = 1 - t;
      const s = pt.size;
      const jawOpen = prog < 0.45 ? 0.48 : Math.max(0.05, 0.48 - (prog - 0.45) * 1.6);
      const tailFlick = Math.sin(prog * 28) * 0.26;
      ctx.globalAlpha = Math.min(1, t * 5);

      // Articulated flapping tail fin
      ctx.save();
      ctx.translate(-s * 0.92, 0);
      ctx.rotate(tailFlick);
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-s * 0.58, -s * 0.52);
      ctx.quadraticCurveTo(-s * 0.32, 0, -s * 0.58, s * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Glossy dorsal fin
      ctx.fillStyle = '#0369a1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.48);
      ctx.quadraticCurveTo(s * 0.06, -s * 0.98, s * 0.24, -s * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main fish torso with bright turquoise-to-sky gradient & white belly
      const fishG = ctx.createLinearGradient(0, -s * 0.58, 0, s * 0.55);
      fishG.addColorStop(0, '#0284c7');
      fishG.addColorStop(0.55, '#38bdf8');
      fishG.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = fishG;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chomping wide-open comic mouth & teeth!
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.moveTo(s * 0.26, 0);
      ctx.arc(s * 0.26, 0, s * 0.72, -jawOpen, jawOpen);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pearly cartoon teeth
      ctx.fillStyle = '#ffffff';
      for (let ti = 0; ti < 3; ti++) {
        const tx = s * (0.48 + ti * 0.15);
        ctx.beginPath();
        ctx.moveTo(tx, -s * 0.22 * (jawOpen / 0.48));
        ctx.lineTo(tx + s * 0.06, -s * 0.04);
        ctx.lineTo(tx + s * 0.12, -s * 0.22 * (jawOpen / 0.48));
        ctx.fill();
      }

      // Big expressive cartoon eye
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(s * 0.34, -s * 0.24, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.39, -s * 0.24, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.42, -s * 0.29, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'puddle') {
      // DERRETEU! Glossy spreading bubbling cartoon puddle on the ground!
      const prog = 1 - t;
      const spread = Math.min(1, prog * 3.8);
      const rx = pt.size * (0.35 + spread * 0.95);
      const ry = pt.size * (0.14 + spread * 0.18);
      ctx.globalAlpha = Math.min(1, t * 3.5);

      // Outer glowing rim
      const glowG = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx * 1.18);
      glowG.addColorStop(0, 'rgba(163, 230, 53, 0.42)');
      glowG.addColorStop(1, 'rgba(132, 204, 22, 0)');
      ctx.fillStyle = glowG;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.18, ry * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Undulating glossy slime/melted puddle silhouette
      const pudG = ctx.createRadialGradient(-rx * 0.18, -ry * 0.2, 2, 0, 0, rx);
      pudG.addColorStop(0, '#d9f99d');
      pudG.addColorStop(0.5, pt.color || '#84cc16');
      pudG.addColorStop(1, '#3f6212');
      ctx.fillStyle = pudG;
      ctx.strokeStyle = '#1a2e05';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy specular shine + animated popping bubbles!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.3, -ry * 0.22, rx * 0.28, ry * 0.24, -0.1, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 3; b++) {
        const bp = (prog * 3.4 + b * 0.33) % 1;
        const bx = (b - 1) * rx * 0.44;
        const br = (2.5 + bp * 5.2) * (1 - bp * 0.25);
        ctx.fillStyle = '#ecfccb';
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, -bp * 7, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (pt.shape === 'sprite_frag') {
      // Real cropped cutout from the weapon's own sprite tumbling through the air on impact!
      const shrink = 0.72 + Math.min(1, t * 1.5) * 0.28;
      const drawn =
        pt.weaponKind &&
        drawWeaponSpriteFragment(
          ctx,
          pt.weaponKind,
          pt.fragIndex ?? 0,
          pt.size * shrink,
          pt.weaponSkin ?? 'default'
        );
      if (!drawn) {
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size * 0.45);
        ctx.lineTo(pt.size * 0.4, 0);
        ctx.lineTo(0, pt.size * 0.45);
        ctx.lineTo(-pt.size * 0.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (pt.shape === 'heart') {
      const pop = Math.min(1, (1 - t) * 5 + 0.45);
      drawCartoonHeart(ctx, 0, 0, pt.size * pop, pt.color || '#f43f5e', '#881337');
    } else if (pt.shape === 'petal') {
      // Authentic notched-tip Japanese sakura blossom petal with 3D silky tumble & soft radial glow!
      const prog = 1 - t;
      const flutter = Math.sin(prog * 14 + pt.rotation * 1.7) * 0.42;
      const flipY = 0.38 + Math.abs(Math.cos(prog * 11 + pt.rotation * 2.1)) * 0.62;
      ctx.globalAlpha = Math.min(1, t * 3.8);
      ctx.rotate(flutter);
      ctx.scale(1, flipY);
      const s = pt.size;
      const isYellow = pt.color === '#facc15';
      const baseCol = pt.color || '#f9a8d4';
      const pg = ctx.createRadialGradient(-s * 0.25, 0, s * 0.08, 0, 0, s * 1.15);
      if (isYellow) {
        pg.addColorStop(0, '#fef9c3');
        pg.addColorStop(0.65, '#facc15');
        pg.addColorStop(1, '#ca8a04');
      } else {
        pg.addColorStop(0, '#fff1f2');
        pg.addColorStop(0.45, baseCol);
        pg.addColorStop(1, '#ec4899');
      }
      ctx.fillStyle = pg;
      ctx.strokeStyle = isYellow ? '#a16207' : 'rgba(157, 23, 77, 0.72)';
      ctx.lineWidth = 0.95;
      // Classic notched cherry-blossom petal shape (pointed base -> lush rounded lobes -> heart notch tip)
      ctx.beginPath();
      ctx.moveTo(-s * 0.92, 0);
      ctx.bezierCurveTo(-s * 0.38, -s * 0.74, s * 0.48, -s * 0.76, s * 0.98, -s * 0.24);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(s * 0.98, s * 0.24);
      ctx.bezierCurveTo(s * 0.48, s * 0.76, -s * 0.38, s * 0.74, -s * 0.92, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate silky center highlight vein
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-s * 0.64, 0);
      ctx.lineTo(s * 0.56, 0);
      ctx.stroke();
    } else if (pt.shape === 'feather') {
      // Vibrant tumbling feather (works for both Lança da Tribo colorful feathers & chicken death effect!)
      const flutter = Math.sin((1 - t) * 18 + pt.rotation) * 0.35;
      ctx.rotate(flutter);
      const s = pt.size;
      ctx.globalAlpha = Math.min(1, t * 2.8);
      const baseCol = pt.color || '#ffffff';
      ctx.fillStyle = baseCol;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-s * 1.1, 0);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, s * 0.95, -s * 0.14);
      ctx.quadraticCurveTo(s * 0.45, s * 0.05, s * 0.85, s * 0.22);
      ctx.quadraticCurveTo(-s * 0.2, s * 0.5, -s * 1.1, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Central feather quill
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-s * 1.22, 0.4);
      ctx.quadraticCurveTo(0, -s * 0.08, s * 0.82, 0);
      ctx.stroke();
    } else if (pt.shape === 'snowflake') {
      // Delicate 6-arm luminous crystalline snowflake with fine dendrite side-barbs & frost glow!
      const s = pt.size;
      ctx.globalAlpha = Math.min(1, t * 3.6);
      const snowGlow = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.3);
      snowGlow.addColorStop(0, 'rgba(224, 242, 254, 0.52)');
      snowGlow.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = snowGlow;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pt.color || '#e0f2fe';
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ca * s, sa * s);
        // Tiny crystalline V-barbs at 60% arm length
        const bx = ca * s * 0.58;
        const by = sa * s * 0.58;
        const bLen = s * 0.3;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * bLen, by + Math.sin(a + 0.65) * bLen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * bLen, by + Math.sin(a - 0.65) * bLen);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'droplet') {
      // Glossy splash droplet aligned cleanly to velocity with color-matched outline (water, acid, juice, ink, yolk)
      const ang = Math.atan2(pt.vy, pt.vx);
      ctx.rotate(ang - pt.rotation);
      const s = pt.size;
      const fill = pt.color || '#38bdf8';
      const outline =
        fill === '#a3e635' || fill === '#22c55e' || fill === '#bef264' || fill === '#84cc16'
          ? '#14532d'
          : fill === '#facc15' || fill === '#fb923c' || fill === '#fde047'
          ? '#92400e'
          : fill === '#ef4444' || fill === '#a855f7'
          ? '#7f1d1d'
          : fill === '#2563eb' || fill === '#60a5fa'
          ? '#1e3a8a'
          : '#0369a1';
      ctx.fillStyle = fill;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(s * 1.35, 0);
      ctx.quadraticCurveTo(-s * 0.3, -s * 0.72, -s * 0.85, 0);
      ctx.quadraticCurveTo(-s * 0.3, s * 0.72, s * 1.35, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.beginPath();
      ctx.arc(s * 0.22, -s * 0.16, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'ko_emblem') {
      // Renewed Nocaute Estrelado: elastic comic K.O.! crest with golden sunburst & orbiting gleaming stars
      const age = 1 - t;
      // Elastic spring-in (0..0.18) and smooth shrink-out (0.78..1.0)
      const popScale =
        age < 0.14
          ? 0.25 + (age / 0.14) * 0.98
          : age < 0.24
          ? 1.23 - ((age - 0.14) / 0.1) * 0.23
          : t < 0.22
          ? Math.max(0.01, t / 0.22)
          : 1 + Math.sin(age * 16) * 0.035;
      const s = pt.size * popScale;
      ctx.globalAlpha = Math.min(1, t * 4.5);

      // Soft golden radiant aura
      const aura = ctx.createRadialGradient(0, 0, s * 0.12, 0, 0, s * 2.15);
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      aura.addColorStop(0.5, 'rgba(245, 158, 11, 0.28)');
      aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.15, 0, Math.PI * 2);
      ctx.fill();

      // Rotating 12-point jagged comic burst halo behind the badge
      ctx.save();
      ctx.rotate(age * 2.4);
      const spikes = 12;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? s * 1.48 : s * 0.88;
        const a = (i * Math.PI) / spikes;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad * 0.84;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner sunny yellow star flash
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? s * 1.12 : s * 0.66;
        const a = (i * Math.PI) / spikes + 0.14;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad * 0.82;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 5 Orbiting gleaming golden stars around the K.O. emblem
      for (let st = 0; st < 5; st++) {
        const orbitA = (st * Math.PI * 2) / 5 + age * 5.2;
        const ox = Math.cos(orbitA) * s * 1.56;
        const oy = Math.sin(orbitA) * s * 0.92;
        const starR = s * (0.24 + 0.05 * Math.sin(age * 18 + st));
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(age * 7 + st);
        ctx.fillStyle = st % 2 === 0 ? '#fef08a' : '#ffffff';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? starR : starR * 0.44;
          const a = (k * Math.PI) / 5 - Math.PI / 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Bold 3D beveled "K.O.!" lettering
      ctx.save();
      ctx.rotate(-0.08 + Math.sin(age * 14) * 0.04);
      const fontSize = Math.round(s * 0.92);
      ctx.font = `900 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      // Extruded drop shadow
      ctx.fillStyle = '#451a03';
      ctx.fillText('K.O.!', 2.5, 4);
      // Crisp ink outline
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(4, s * 0.17);
      ctx.strokeText('K.O.!', 0, 0);
      // Warm metallic gold gradient fill
      const txtGrad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
      txtGrad.addColorStop(0, '#ffffff');
      txtGrad.addColorStop(0.28, '#fef08a');
      txtGrad.addColorStop(0.68, '#f59e0b');
      txtGrad.addColorStop(1, '#ea580c');
      ctx.fillStyle = txtGrad;
      ctx.fillText('K.O.!', 0, 0);
      ctx.restore();
    } else if (pt.shape === 'cartoon_cloud') {
      // Renewed Fumaça de Desenho: volumetric cel-shaded billowing Looney-Tunes smoke cluster + comic spiral curls
      const age = 1 - t;
      const swell =
        age < 0.14
          ? 0.35 + (age / 0.14) * 0.78
          : 1.13 + (age - 0.14) * 0.32;
      const s = pt.size * swell;
      ctx.globalAlpha = Math.min(1, t * 2.6);

      // 7 overlapping bulbous smoke lobes
      const lobes = [
        { x: 0, y: 0, r: 0.64 },
        { x: -0.58, y: -0.14, r: 0.48 },
        { x: 0.58, y: -0.12, r: 0.46 },
        { x: -0.32, y: -0.54, r: 0.46 },
        { x: 0.34, y: -0.52, r: 0.44 },
        { x: -0.42, y: 0.36, r: 0.42 },
        { x: 0.44, y: 0.34, r: 0.42 },
      ];

      // Outer bold cartoon ink silhouette
      ctx.fillStyle = INK;
      for (const l of lobes) {
        const wobble = Math.sin(age * 9 + l.x * 5) * 0.04;
        ctx.beginPath();
        ctx.arc(l.x * s, l.y * s, (l.r + wobble) * s + 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cool slate bottom-shadow body
      ctx.fillStyle = '#cbd5e1';
      for (const l of lobes) {
        const wobble = Math.sin(age * 9 + l.x * 5) * 0.04;
        ctx.beginPath();
        ctx.arc(l.x * s, l.y * s, (l.r + wobble) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Warm plush sunlit cream top volume
      ctx.fillStyle = pt.color || '#fffbeb';
      for (const l of lobes) {
        const wobble = Math.sin(age * 9 + l.x * 5) * 0.04;
        ctx.beginPath();
        ctx.arc(l.x * s - s * 0.05, l.y * s - s * 0.08, (l.r + wobble) * s * 0.86, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bright white specular top puffs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-0.34 * s, -0.58 * s, 0.22 * s, 0, Math.PI * 2);
      ctx.arc(0.30 * s, -0.56 * s, 0.2 * s, 0, Math.PI * 2);
      ctx.arc(-0.04 * s, -0.18 * s, 0.25 * s, 0, Math.PI * 2);
      ctx.fill();

      // Animated swirling cartoon spiral curls inside the cloud!
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.58)';
      ctx.lineWidth = Math.max(1.8, s * 0.055);
      ctx.lineCap = 'round';
      const curls = [
        { cx: -0.34 * s, cy: 0.06 * s, dir: 1, r: 0.22 * s },
        { cx: 0.34 * s, cy: -0.06 * s, dir: -1, r: 0.2 * s },
      ];
      for (const c of curls) {
        ctx.save();
        ctx.translate(c.cx, c.cy);
        ctx.rotate(age * 3.2 * c.dir);
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const prog = k / 16;
          const ang = prog * Math.PI * 2.5 * c.dir;
          const rad = prog * c.r;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
    } else if (pt.shape === 'smoke_ring') {
      // Cheeky rising elliptical cartoon smoke O-ring
      const age = 1 - t;
      const rx = pt.size * (0.75 + age * 1.15);
      const ry = rx * (0.34 + Math.sin(age * 6) * 0.05);
      ctx.globalAlpha = Math.min(1, t * 2.2);
      ctx.rotate(Math.sin(age * 5 + pt.rotation) * 0.14);
      // Outer ink ring
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(4, pt.size * 0.32 * (0.65 + t * 0.35));
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Plush cream inner smoke torus
      ctx.strokeStyle = pt.color || '#f8fafc';
      ctx.lineWidth = Math.max(2.2, pt.size * 0.21 * (0.65 + t * 0.35));
      ctx.beginPath();
      ctx.ellipse(0, -0.8, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'speed_burst') {
      // Crisp radial anime/comic impact speed-lines radiating from the lethal hit
      if (graphicsQuality !== 'low') {
        const age = 1 - t;
        const innerR = pt.size * (0.28 + age * 0.85);
        const outerR = pt.size * (0.95 + age * 1.75);
        ctx.globalAlpha = Math.min(1, t * 1.8) * 0.88;
        const rays = 14;
        for (let i = 0; i < rays; i++) {
          const a = (i * Math.PI * 2) / rays + pt.rotation + (i % 2 === 0 ? 0 : 0.09);
          const r1 = innerR * (i % 2 === 0 ? 0.88 : 1.08);
          const r2 = outerR * (i % 2 === 0 ? 1.08 : 0.84);
          ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : pt.color || '#fef08a';
          ctx.lineWidth = Math.max(1.4, (i % 2 === 0 ? 3.2 : 1.9) * t);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
      }
    } else if (pt.shape === 'rect') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      ctx.strokeRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
    } else {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Refined, Subtle Floating Callouts (world-space in live match; compact centered screen-space during KillCam)
  if (!isKillCam) {
    callouts.forEach((c) => {
      const progress = Math.max(0, Math.min(1, 1 - c.life / c.maxLife));
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const fadeIn = Math.min(1, progress / 0.16);
      const fadeOut =
        progress < 0.48
          ? 1
          : Math.max(0, 1 - Math.pow((progress - 0.48) / 0.52, 1.5));
      const alpha = fadeIn * fadeOut * 0.84;
      const smoothScale =
        progress < 0.16
          ? 0.88 + (1 - Math.pow(1 - progress / 0.16, 2)) * 0.12
          : 1.0 - (progress - 0.16) * 0.05;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(c.x, c.y - easeOutCubic * 22);
      ctx.scale(c.scale * smoothScale, c.scale * smoothScale);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 15px "Exo 2", "Bricolage Grotesque", system-ui, sans-serif';
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      if (useCanvasShadows()) {
        ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1;
      }
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.strokeText(c.text, 0, 0);
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, 0, 0);

      if (c.subtext) {
        ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.strokeText(c.subtext, 0, 15);
        ctx.fillStyle = '#f1f5f9';
        ctx.fillText(c.subtext, 0, 15);
      }
      ctx.restore();
    });
  }

  ctx.restore(); // End world space

  // 2.5 Tactical Zoom Overview Beacons & Off-Screen Opponent Locator
  const toScreen = (wx: number, wy: number) => ({
    sx: width / 2 + shakeX + (wx - camX) * camZoom,
    sy: height / 2 + shakeY + (wy - camY) * camZoom,
  });

  const activeShooter =
    fighters.find((f) => (activeSlotId ? f.slotId === activeSlotId : f.side === activeFighterSide)) ??
    fighters[0];

  if (!isKillCam && (zoomMode === 'overview' || camZoom < 0.62)) {
    // Draw subtle, airy tactical markers cleanly ABOVE the overhead Rank Icon
    const bobPin = Math.sin(time * 2.6) * 1.4;
    fighters.forEach((f) => {
      if (f.isDead || isHiddenEnemy(f)) return;
      const isAlly = f.side === effectiveViewerSide;
      const hasOverheadTitle = Boolean(f.selectedTitle);
      const hasRank = f.rankPoints !== undefined;
      // Clear Rank Icon top edge (+ active turn pointer) with generous breathing room
      const aboveRankOffset = hasRank
        ? hasOverheadTitle
          ? 226
          : 198
        : hasOverheadTitle
        ? 162
        : 128;
      const pt = toScreen(f.x, f.y - aboveRankOffset);
      if (pt.sx < -40 || pt.sx > width + 40) return;

      const pinY = Math.max(52, Math.min(height - 96, pt.sy + bobPin));
      const distM =
        activeShooter && activeShooter.slotId !== f.slotId
          ? Math.round(Math.abs(f.x - activeShooter.x) / 34)
          : null;
      const isSelfTag = distM === null;
      const pinColor = isAlly ? '#6ee7b7' : '#f87171';
      const borderColor = isAlly
        ? 'rgba(110, 231, 183, 0.45)'
        : 'rgba(248, 113, 113, 0.52)';

      ctx.save();
      ctx.globalAlpha = isSelfTag ? 0.78 : 0.86;
      ctx.translate(pt.sx, pinY);

      // Delicate downward micro-chevron pointer
      ctx.fillStyle = pinColor;
      ctx.beginPath();
      ctx.moveTo(0, 5.5);
      ctx.lineTo(-4.2, 0.2);
      ctx.lineTo(4.2, 0.2);
      ctx.closePath();
      ctx.fill();

      // Subtle frosted VOCÊ / distance micro-tag cleanly above the Rank Icon
      const tagText = isSelfTag ? 'VOCÊ' : `${f.label.slice(0, 9)} · ${distM}m`;
      ctx.font = isSelfTag
        ? '700 9px "Plus Jakarta Sans", system-ui, sans-serif'
        : '600 9.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(tagText).width;
      const bw = tw + 12;
      const bh = 16;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh - 1.5, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelfTag ? 'rgba(167, 243, 208, 0.94)' : 'rgba(248, 250, 252, 0.92)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, 0, -bh / 2 - 1.2);
      ctx.restore();
    });

    if (showTrainingDummy && trainingTarget) {
      const pt = toScreen(trainingTarget.x, trainingTarget.y - 115);
      const pinY = Math.max(78, Math.min(height - 96, pt.sy + bobPin));
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.translate(pt.sx, pinY);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-4.5, 0.2);
      ctx.lineTo(4.5, 0.2);
      ctx.closePath();
      ctx.fill();

      const tagText = `Alvo · ${trainingTarget.distanceMeters}m`;
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(tagText).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 7, -18, tw + 14, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, 0, -9.8);
      ctx.restore();
    }
  } else if (activeShooter) {
    // Normal zoom: show a sleek screen-edge directional indicator for the nearest VISIBLE off-screen opponent
    const targets: Array<{ x: number; y: number; label: string; isDummy?: boolean }> =
      showTrainingDummy && trainingTarget
        ? [{ x: trainingTarget.x, y: trainingTarget.y, label: 'Alvo', isDummy: true }]
        : fighters
            .filter((f) => !f.isDead && !isHiddenEnemy(f) && f.side !== activeShooter.side)
            .map((f) => ({ x: f.x, y: f.y, label: f.label }));

    const offscreenTarget = targets
      .map((t) => ({ ...t, screen: toScreen(t.x, t.y - 45), distPx: Math.abs(t.x - activeShooter.x) }))
      .filter((t) => t.screen.sx < 24 || t.screen.sx > width - 24)
      .sort((a, b) => a.distPx - b.distPx)[0];

    if (offscreenTarget) {
      const onRight = offscreenTarget.screen.sx > width - 24;
      const distM = Math.round(offscreenTarget.distPx / 34);
      const elevDiff = activeShooter.y - offscreenTarget.y; // > 0 means enemy is higher up
      const elevMark = elevDiff > 24 ? ' ▲' : elevDiff < -24 ? ' ▼' : '';
      const edgeY = Math.max(94, Math.min(height - 135, offscreenTarget.screen.sy));
      const badgeText = onRight ? `${distM}m${elevMark} →` : `← ${distM}m${elevMark}`;

      ctx.save();
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(badgeText).width;
      const bw = tw + 22;
      const bh = 28;
      const bx = onRight ? width - bw - 12 : 12;
      const by = edgeY - bh / 2;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.strokeStyle = offscreenTarget.isDummy ? 'rgba(245, 158, 11, 0.85)' : 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      // Target beacon dot
      ctx.fillStyle = offscreenTarget.isDummy ? '#f59e0b' : '#ef4444';
      ctx.beginPath();
      ctx.arc(onRight ? bx + 9 : bx + bw - 9, edgeY, 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, bx + (onRight ? bw / 2 + 4 : bw / 2 - 4), edgeY + 0.5);
      ctx.restore();
    }
  }

  // 3. Screen-Space Slingshot Drag Indicator + Drag-to-Cancel (X) Button
  if (isAiming && drag.active) {
    const cancelHovered = Boolean(drag.cancelHovered);
    const cancelX = drag.cancelX ?? Math.max(58, width - 68);
    const cancelY = drag.cancelY ?? Math.max(120, height - 112);

    // 3a. Slingshot rubberband & angle/power pill (hidden when cursor is over the Cancel X button)
    if (drag.aim && !cancelHovered) {
      ctx.save();
      if (settings.showSlingshot) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(drag.startX, drag.startY, 13, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = INK;
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(drag.startX, drag.startY);
        ctx.lineTo(drag.currentX, drag.currentY);
        ctx.stroke();

        ctx.strokeStyle = settings.aimColor;
        ctx.lineWidth = 3.8;
        ctx.stroke();

        ctx.fillStyle = settings.aimColor;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(drag.currentX, drag.currentY, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      const activeF =
        fighters.find((f) => (activeSlotId ? f.slotId === activeSlotId : f.side === activeFighterSide)) ??
        fighters[0];
      const baseFacing = activeF?.facing ?? 1;
      const isBackwardThrow = drag.aim.angleDeg > 90;
      const worldDir = isBackwardThrow ? -baseFacing : baseFacing;
      const displayDeg = Math.round(isBackwardThrow ? 180 - drag.aim.angleDeg : drag.aim.angleDeg);
      const dirArrow = worldDir < 0 ? '←' : '→';
      const labelY = Math.max(88, drag.startY - 46);
      const labelX = Math.min(Math.max(108, drag.startX), width - 108);
      const text =
        worldDir < 0
          ? `${dirArrow} ${displayDeg}°  ·  ${drag.aim.powerPct}%`
          : `${displayDeg}° ${dirArrow}  ·  ${drag.aim.powerPct}%`;
      ctx.font = '700 15px "JetBrains Mono", monospace';
      const textW = ctx.measureText(text).width;
      ctx.fillStyle = isBackwardThrow ? 'rgba(30, 27, 75, 0.94)' : 'rgba(20, 25, 38, 0.92)';
      ctx.strokeStyle = isBackwardThrow ? 'rgba(56, 189, 248, 0.72)' : 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(labelX - textW / 2 - 14, labelY - 17, textW + 28, 34, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isBackwardThrow ? '#bae6fd' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, labelX, labelY);
      ctx.restore();
    }

    // 3b. Drag-to-Cancel (X) Target Button
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(time * (cancelHovered ? 12 : 5));
    const btnRadius = cancelHovered ? 37 + pulse * 3 : 29;

    // Dashed tether line from pointer to cancel zone when hovering
    if (cancelHovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(drag.currentX, drag.currentY);
      ctx.lineTo(cancelX, cancelY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle ring around finger/cursor
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(drag.currentX, drag.currentY, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Outer ambient red glow ring
    const glowR = btnRadius + (cancelHovered ? 22 : 12);
    const glowG = ctx.createRadialGradient(cancelX, cancelY, btnRadius * 0.4, cancelX, cancelY, glowR);
    glowG.addColorStop(0, cancelHovered ? 'rgba(239, 68, 68, 0.58)' : 'rgba(239, 68, 68, 0.26)');
    glowG.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glowG;
    ctx.beginPath();
    ctx.arc(cancelX, cancelY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Expanding pulse halo when hovered
    if (cancelHovered) {
      ctx.strokeStyle = `rgba(254, 202, 202, ${(0.75 - pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cancelX, cancelY, btnRadius + 6 + pulse * 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Button main circle fill
    const btnGrad = ctx.createLinearGradient(cancelX, cancelY - btnRadius, cancelX, cancelY + btnRadius);
    if (cancelHovered) {
      btnGrad.addColorStop(0, '#f87171');
      btnGrad.addColorStop(0.55, '#dc2626');
      btnGrad.addColorStop(1, '#991b1b');
    } else {
      btnGrad.addColorStop(0, 'rgba(30, 20, 28, 0.88)');
      btnGrad.addColorStop(1, 'rgba(69, 10, 10, 0.86)');
    }
    ctx.fillStyle = btnGrad;
    ctx.strokeStyle = cancelHovered ? '#fef2f2' : 'rgba(248, 113, 113, 0.88)';
    ctx.lineWidth = cancelHovered ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.arc(cancelX, cancelY, btnRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp bold X mark
    const xSize = cancelHovered ? 13 : 10.5;
    ctx.strokeStyle = cancelHovered ? '#ffffff' : '#fecaca';
    ctx.lineWidth = cancelHovered ? 4.4 : 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cancelX - xSize, cancelY - xSize);
    ctx.lineTo(cancelX + xSize, cancelY + xSize);
    ctx.moveTo(cancelX + xSize, cancelY - xSize);
    ctx.lineTo(cancelX - xSize, cancelY + xSize);
    ctx.stroke();

    // Caption badge ("Cancelar" or "SOLTE PARA CANCELAR")
    const cancelLabel = cancelHovered ? 'SOLTE PARA CANCELAR' : 'Cancelar';
    ctx.font = cancelHovered
      ? '800 11px "Plus Jakarta Sans", system-ui, sans-serif'
      : '700 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
    const clw = ctx.measureText(cancelLabel).width;
    const pillW = clw + 18;
    const pillH = 22;
    const pillX = Math.min(Math.max(pillW / 2 + 10, cancelX), width - pillW / 2 - 10);
    const pillY = cancelHovered ? cancelY - btnRadius - 22 : cancelY + btnRadius + 16;

    ctx.fillStyle = cancelHovered ? 'rgba(185, 28, 28, 0.96)' : 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = cancelHovered ? 'rgba(254, 226, 226, 0.85)' : 'rgba(248, 113, 113, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pillX - pillW / 2, pillY - pillH / 2, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cancelLabel, pillX, pillY + 0.5);
    ctx.restore();
  }

  // 3.5 Subtle, Airy Rising Icon-Only Battle Power Indicators (clean minimal medallion, zero clutter)
  if (powerAlerts.length > 0) {
    powerAlerts.forEach((alert, idx) => {
      const p = Math.max(0, Math.min(1, alert.age / Math.max(0.01, alert.maxAge)));
      // Gentle settle-in + smooth low-amplitude float + graceful fade-out
      let popScale = 1;
      if (p < 0.16) {
        const u = p / 0.16;
        popScale = 0.76 + Math.sin(u * Math.PI * 0.5) * 0.27;
      } else if (p < 0.28) {
        const u = (p - 0.16) / 0.12;
        popScale = 1.03 - u * 0.03;
      }
      const fadeIn = Math.min(1, p / 0.1);
      const fadeOut = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.38) : 1;
      const alpha = fadeIn * fadeOut * fadeOut * 0.86;
      if (alpha <= 0.01) return;

      // Project world anchor to screen space, softly rising above the fighter
      const projX = width / 2 + (alert.worldX - camX) * camZoom;
      const projY = height / 2 + (alert.worldY - camY) * camZoom;
      const riseEase = 1 - Math.pow(1 - p, 2.2);
      const swayX = Math.sin(p * Math.PI * 1.6 + idx) * 3;
      const anchorX = Math.min(Math.max(46, projX), width - 46) + swayX;
      const startY = Math.min(Math.max(height * 0.26, projY - 26), height * 0.66);
      const anchorY = startY - riseEase * 54;

      const themeCfg =
        alert.kind === 'freeze'
          ? {
              bgTop: 'rgba(14, 116, 144, 0.82)',
              bgBot: 'rgba(8, 47, 73, 0.88)',
              border: 'rgba(125, 211, 252, 0.8)',
              glow: 'rgba(56, 189, 248, 0.42)',
              ring: 'rgba(186, 230, 253, 0.45)',
              spark: '#bae6fd',
            }
          : alert.kind === 'double_shot'
          ? {
              bgTop: 'rgba(180, 83, 9, 0.82)',
              bgBot: 'rgba(69, 26, 3, 0.88)',
              border: 'rgba(252, 211, 77, 0.8)',
              glow: 'rgba(251, 191, 36, 0.42)',
              ring: 'rgba(254, 240, 138, 0.45)',
              spark: '#fde68a',
            }
          : alert.kind === 'triple_shot'
          ? {
              bgTop: 'rgba(194, 65, 12, 0.82)',
              bgBot: 'rgba(67, 20, 7, 0.88)',
              border: 'rgba(253, 186, 116, 0.85)',
              glow: 'rgba(249, 115, 22, 0.44)',
              ring: 'rgba(254, 215, 170, 0.45)',
              spark: '#fed7aa',
            }
          : alert.kind === 'double_triple'
          ? {
              bgTop: 'rgba(190, 24, 93, 0.84)',
              bgBot: 'rgba(76, 5, 25, 0.9)',
              border: 'rgba(253, 224, 71, 0.88)',
              glow: 'rgba(244, 63, 94, 0.48)',
              ring: 'rgba(254, 240, 138, 0.5)',
              spark: '#fde047',
            }
          : alert.kind === 'shield'
          ? {
              bgTop: 'rgba(2, 132, 199, 0.82)',
              bgBot: 'rgba(12, 74, 110, 0.88)',
              border: 'rgba(125, 211, 252, 0.86)',
              glow: 'rgba(56, 189, 248, 0.46)',
              ring: 'rgba(186, 230, 253, 0.5)',
              spark: '#7dd3fc',
            }
          : alert.kind === 'invisible'
          ? {
              bgTop: 'rgba(109, 40, 217, 0.8)',
              bgBot: 'rgba(46, 16, 101, 0.88)',
              border: 'rgba(196, 181, 253, 0.82)',
              glow: 'rgba(167, 139, 250, 0.44)',
              ring: 'rgba(221, 214, 254, 0.45)',
              spark: '#ddd6fe',
            }
          : alert.kind === 'paper_plane'
          ? {
              bgTop: 'rgba(4, 120, 87, 0.82)',
              bgBot: 'rgba(6, 78, 59, 0.88)',
              border: 'rgba(110, 231, 183, 0.82)',
              glow: 'rgba(52, 211, 153, 0.42)',
              ring: 'rgba(167, 243, 208, 0.45)',
              spark: '#a7f3d0',
            }
          : {
              bgTop: 'rgba(29, 78, 216, 0.84)',
              bgBot: 'rgba(15, 23, 42, 0.9)',
              border: 'rgba(147, 197, 253, 0.82)',
              glow: 'rgba(96, 165, 250, 0.46)',
              ring: 'rgba(253, 224, 71, 0.45)',
              spark: '#7dd3fc',
            };

      const radius = 17.5;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(anchorX, anchorY);
      ctx.scale(popScale, popScale);

      // Soft delicate activation halo ring
      if (p < 0.38) {
        const rp = p / 0.38;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - rp) * 0.42;
        ctx.strokeStyle = themeCfg.ring;
        ctx.lineWidth = 1.6 * (1 - rp * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 2 + rp * 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Soft frosted glass medallion
      if (useCanvasShadows()) {
        ctx.shadowColor = themeCfg.glow;
        ctx.shadowBlur = 10;
      }
      const medG = ctx.createRadialGradient(-4, -5, 2, 0, 0, radius);
      medG.addColorStop(0, themeCfg.bgTop);
      medG.addColorStop(1, themeCfg.bgBot);
      ctx.fillStyle = medG;
      ctx.strokeStyle = themeCfg.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Subtle top glass sheen
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius - 1.5, 0, Math.PI * 2);
      ctx.clip();
      const glossG = ctx.createLinearGradient(0, -radius, 0, 1);
      glossG.addColorStop(0, 'rgba(255,255,255,0.26)');
      glossG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glossG;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.44, radius * 0.8, radius * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Clean Vector Power Icon (scaled cleanly to 17.5px radius)
      ctx.save();
      ctx.scale(0.72, 0.72);
      if (alert.kind === 'freeze') {
        ctx.rotate(Math.sin(p * Math.PI * 1.6) * 0.05);
        drawIceCubeVector(ctx, 13.5);
      } else if (alert.kind === 'double_shot') {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const offsets = [
          { dx: -4.2, dy: -3.2, shaft: '#fef08a', head: '#fbbf24' },
          { dx: 4.2, dy: 3.4, shaft: '#fed7aa', head: '#f97316' },
        ];
        for (const o of offsets) {
          ctx.strokeStyle = o.shaft;
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.moveTo(-8 + o.dx, 7 + o.dy);
          ctx.lineTo(7.5 + o.dx, -8.5 + o.dy);
          ctx.stroke();
          ctx.fillStyle = o.head;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(10.5 + o.dx, -11.5 + o.dy);
          ctx.lineTo(2.0 + o.dx, -10.2 + o.dy);
          ctx.lineTo(9.2 + o.dx, -3.0 + o.dy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (alert.kind === 'triple_shot' || alert.kind === 'double_triple') {
        // 3 fanned glowing darts radiating upward-right
        const rays = [
          { ang: -0.95, col: '#fef08a', head: '#f59e0b' },
          { ang: -0.68, col: '#ffffff', head: alert.kind === 'double_triple' ? '#f43f5e' : '#f97316' },
          { ang: -0.41, col: '#fed7aa', head: '#fb923c' },
        ];
        ctx.lineCap = 'round';
        for (const r of rays) {
          ctx.save();
          ctx.rotate(r.ang);
          ctx.strokeStyle = r.col;
          ctx.lineWidth = 2.7;
          ctx.beginPath();
          ctx.moveTo(-11, 0);
          ctx.lineTo(9.5, 0);
          ctx.stroke();
          ctx.fillStyle = r.head;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(6.8, -4.2);
          ctx.lineTo(6.8, 4.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (alert.kind === 'shield') {
        // Round spherical energy dome icon
        const sg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 14);
        sg.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
        sg.addColorStop(0.65, 'rgba(56, 189, 248, 0.35)');
        sg.addColorStop(1, 'rgba(14, 165, 233, 0.85)');
        ctx.fillStyle = sg;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 9.2, -Math.PI * 0.84, -Math.PI * 0.42);
        ctx.stroke();
      } else if (alert.kind === 'invisible') {
        // Sleek stealth eye-with-slash mist icon
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, 0);
        ctx.quadraticCurveTo(0, -10.5, 13, 0);
        ctx.quadraticCurveTo(0, 10.5, -13, 0);
        ctx.stroke();
        ctx.fillStyle = '#c4b5fd';
        ctx.beginPath();
        ctx.arc(0, 0, 4.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-11, 10.5);
        ctx.lineTo(11, -10.5);
        ctx.stroke();
      } else if (alert.kind === 'paper_plane') {
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(14.5, -9.5);
        ctx.lineTo(-12.5, -1.5);
        ctx.lineTo(-2.0, 3.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7';
        ctx.beginPath();
        ctx.moveTo(14.5, -9.5);
        ctx.lineTo(-2.0, 3.8);
        ctx.lineTo(-1.0, 10.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d1fae5';
        ctx.beginPath();
        ctx.moveTo(14.5, -9.5);
        ctx.lineTo(-2.0, 3.8);
        ctx.lineTo(5.8, 10.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (alert.kind === 'freeze_triple') {
        // 3 mini ice cubes fanned
        const pts = [
          { x: -7.5, y: -5.5 },
          { x: 0.5, y: 0 },
          { x: 7.5, y: 6.2 },
        ];
        for (const pt of pts) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          drawIceCubeVector(ctx, 6.4);
          ctx.restore();
        }
      } else {
        // freeze_double: twin mini ice cubes
        ctx.save();
        ctx.translate(-6.2, -4.0);
        drawIceCubeVector(ctx, 7.6);
        ctx.restore();
        ctx.save();
        ctx.translate(6.2, 4.4);
        drawIceCubeVector(ctx, 7.6);
        ctx.restore();
      }
      ctx.restore();

      // Just 2 subtle micro-sparkles (clean, not noisy)
      for (let s = 0; s < 2; s++) {
        const ang = s * Math.PI + p * 1.8 - 0.6;
        const spX = Math.cos(ang) * (radius + 4);
        const spY = Math.sin(ang) * (radius + 3) - p * 6;
        drawTinySparkle(ctx, spX, spY, 1.8, themeCfg.spark);
      }

      ctx.restore();
    });
  }

  // 3.5 Cinematic Death Spotlight, Anamorphic Letterbox & Impact Speed-Lines
  if (deathCinema && deathCinema.alpha > 0.01) {
    const a = Math.max(0, Math.min(1, deathCinema.alpha));
    const fx = Math.max(width * 0.1, Math.min(width * 0.9, deathCinema.focalX));
    const fy = Math.max(height * 0.14, Math.min(height * 0.86, deathCinema.focalY));
    ctx.save();

    // Soft radial spotlight vignette illuminating the dying fighter
    const spotR = Math.max(width, height) * 0.72;
    const vig = ctx.createRadialGradient(fx, fy, Math.min(width, height) * 0.14, fx, fy, spotR);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(0.55, `rgba(7, 10, 22, ${0.22 * a})`);
    vig.addColorStop(1, `rgba(4, 7, 16, ${0.58 * a})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Subtle accent halo at the focal point during the opening impact beat
    if (deathCinema.burstProgress < 0.45) {
      const burstFade = (1 - deathCinema.burstProgress / 0.45) * a;
      const halo = ctx.createRadialGradient(fx, fy, 8, fx, fy, Math.min(width, height) * 0.34);
      halo.addColorStop(0, deathCinema.color);
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = burstFade * 0.24;
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    // Crisp screen-space comic/anime speed-lines on initial impact (skip on low graphics quality)
    if (graphicsQuality !== 'low' && deathCinema.burstProgress < 0.34) {
      const burstFade = (1 - deathCinema.burstProgress / 0.34) * a;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.globalAlpha = burstFade * 0.36;
      const maxDist = Math.hypot(width, height);
      const count = graphicsQuality === 'high' ? 28 : 16;
      for (let i = 0; i < count; i++) {
        const ang = (i * Math.PI * 2) / count + deathCinema.burstProgress * 0.4;
        const inner = Math.min(width, height) * (0.28 + (i % 3) * 0.06);
        ctx.strokeStyle = i % 4 === 0 ? deathCinema.color : '#ffffff';
        ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * maxDist, Math.sin(ang) * maxDist);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Smooth anamorphic widescreen letterbox bars
    const barH = Math.round(height * 0.056 * a);
    if (barH > 1) {
      ctx.fillStyle = `rgba(3, 6, 14, ${0.86 * a})`;
      ctx.fillRect(0, 0, width, barH);
      ctx.fillRect(0, height - barH, width, barH);
      // Translucent accent rim line
      ctx.globalAlpha = 0.42 * a;
      ctx.fillStyle = deathCinema.color;
      ctx.fillRect(0, barH - 1, width, 1.5);
      ctx.fillRect(0, height - barH, width, 1.5);
    }
    ctx.restore();
  }

  // 4. Screen Flash
  if (screenFlashAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = screenFlashColor;
    ctx.globalAlpha = screenFlashAlpha;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
