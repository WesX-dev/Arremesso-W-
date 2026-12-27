import { memo, useEffect, useRef } from 'react';
import { getActiveGraphicsQuality, getEffectiveDpr } from '../game/display';
import { drawFighter, drawPet, drawWeaponShape } from '../game/renderer';
import {
  CharacterId,
  EarringId,
  EyeStyleId,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  PetPendantId,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from '../game/types';
import { onWeaponSpriteReady } from '../game/weaponSprites';

// Unified single RAF clock shared across all UI CharacterAvatar & PetPreview canvases
// Prevents multiple competing requestAnimationFrame loops in lobby/profile/shop modals
// and pauses automatically while a live match is playing so 100% of frame budget goes to gameplay.
type PreviewClockListener = (nowMs: number) => void;
const previewClockListeners = new Set<PreviewClockListener>();
let previewClockRafId = 0;
let previewClockLastTick = 0;
let uiPreviewsPaused = false;

function runPreviewClock(now: number) {
  if (previewClockListeners.size === 0 || uiPreviewsPaused) {
    previewClockRafId = 0;
    return;
  }
  const quality = getActiveGraphicsQuality();
  const dense = previewClockListeners.size > 4;
  const interval =
    quality === 'low'
      ? 80
      : quality === 'medium'
      ? dense
        ? 58
        : 42
      : dense
      ? 45
      : 33;

  if (!document.hidden && now - previewClockLastTick >= interval) {
    previewClockLastTick = now;
    for (const cb of previewClockListeners) cb(now);
  }
  previewClockRafId = requestAnimationFrame(runPreviewClock);
}

function subscribePreviewClock(cb: PreviewClockListener): () => void {
  previewClockListeners.add(cb);
  if (!previewClockRafId && !uiPreviewsPaused && typeof window !== 'undefined') {
    previewClockRafId = requestAnimationFrame(runPreviewClock);
  }
  return () => {
    previewClockListeners.delete(cb);
    if (previewClockListeners.size === 0 && previewClockRafId) {
      cancelAnimationFrame(previewClockRafId);
      previewClockRafId = 0;
    }
  };
}

export function setUiPreviewsPaused(paused: boolean): void {
  if (uiPreviewsPaused === paused) return;
  uiPreviewsPaused = paused;
  if (paused) {
    if (previewClockRafId) {
      cancelAnimationFrame(previewClockRafId);
      previewClockRafId = 0;
    }
  } else if (previewClockListeners.size > 0 && !previewClockRafId && typeof window !== 'undefined') {
    previewClockLastTick = 0;
    previewClockRafId = requestAnimationFrame(runPreviewClock);
  }
}

interface CharacterAvatarProps {
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  outfitId?: OutfitId;
  outfitColor?: OutfitColorId;
  wingsId?: WingId;
  hairId?: HairId;
  hairColor?: HairColorId;
  eyesId?: EyeStyleId;
  mouthId?: MouthAccessoryId;
  earringId?: EarringId;
  hatId?: HatId;
  size?: number;
  facing?: 1 | -1;
  showWeapon?: boolean;
  animated?: boolean;
  className?: string;
}

export const CharacterAvatar = memo(function CharacterAvatar({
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
  size = 96,
  facing = 1,
  showWeapon = true,
  animated = false,
  className = '',
}: CharacterAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const quality = getActiveGraphicsQuality();
    const dpr = Math.min(
      quality === 'low' ? 1 : quality === 'medium' ? 1.35 : 1.75,
      getEffectiveDpr('balanced', quality)
    );
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const hasWings = Boolean(wingsId && wingsId !== 'none');
    const hasTallHat = Boolean(hatId && hatId !== 'none');
    const scale = hasWings ? size / 160 : hasTallHat ? size / 146 : size / 136;

    const drawFrame = (t: number, blinking: boolean, isAnimatedFrame: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const breeze = isAnimatedFrame
        ? Math.sin(t * 2.05) * 0.22 + Math.sin(t * 4.1) * 0.07
        : 0;
      const sway = isAnimatedFrame
        ? Math.sin(t * 1.65) * 0.045 + Math.sin(t * 3.3) * 0.012
        : 0;
      const breathBob = isAnimatedFrame ? Math.sin(t * 2.9) * (size * 0.014) : 0;
      const gazeX = isAnimatedFrame ? 0.45 + Math.sin(t * 0.95) * 0.36 : 0.45;
      const gazeY = isAnimatedFrame ? Math.cos(t * 1.25) * 0.2 : -0.05;
      const throwArmAngle = isAnimatedFrame
        ? 1.0 + Math.sin(t * 2.9 - 0.5) * 0.12
        : 1.05;
      const frontArmAngle = isAnimatedFrame
        ? 0.22 + Math.sin(t * 2.9 + 0.55) * 0.11
        : 0.24;
      const anchorX = size * 0.5;
      const anchorY = (hasTallHat ? size * 0.93 : size * 0.91) - breathBob;
      try {
        drawFighter(ctx, characterId, weaponKind, anchorX, anchorY, facing, {
          time: t,
          hpRatio: 1,
          showWeapon,
          weaponSkin,
          outfitId,
          outfitColor,
          wingsId,
          hairId,
          hairColor,
          eyesId,
          mouthId,
          earringId,
          hatId,
          scale,
          isBlinking: blinking,
          readyBlend: isAnimatedFrame ? 0.52 + Math.sin(t * 1.9) * 0.08 : 0.15,
          torsoTilt: sway,
          headTilt: -sway * 0.85,
          hairSwing: breeze * 22,
          wind: isAnimatedFrame ? 3.4 : 0,
          throwArmAngle,
          frontArmAngle,
          lookTargetX: gazeX,
          lookTargetY: gazeY,
        });
      } catch {
        // Fallback silently on unexpected canvas error
      }
    };

    const staticTime = hasWings ? 0.22 : 0.4;
    if (!animated || quality === 'low') {
      drawFrame(staticTime, false, false);
      return onWeaponSpriteReady(() => drawFrame(staticTime, false, false));
    }

    let isVisible = true;
    let unsubClock: (() => void) | undefined;
    const start = performance.now();

    const onTick = (now: number) => {
      if (!isVisible) return;
      const elapsed = (now - start) / 1000;
      const blinkCycle = elapsed % 3.4;
      const isBlinking = blinkCycle > 3.26;
      drawFrame(elapsed, isBlinking, true);
    };

    const syncClock = () => {
      if (isVisible) {
        if (!unsubClock) unsubClock = subscribePreviewClock(onTick);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    drawFrame(0.4, false, true);
    syncClock();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          syncClock();
        },
        { rootMargin: '60px' }
      );
      observer.observe(canvas);
    }

    return () => {
      unsubClock?.();
      observer?.disconnect();
    };
  }, [
    characterId,
    weaponKind,
    weaponSkin,
    outfitId,
    outfitColor,
    wingsId,
    hairId,
    hairColor,
    eyesId,
    mouthId,
    earringId,
    hatId,
    size,
    facing,
    showWeapon,
    animated,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`block select-none ${className}`}
      aria-hidden="true"
    />
  );
});

interface WeaponPreviewProps {
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  size?: number;
  width?: number;
  wide?: boolean;
  zoom?: number;
  className?: string;
}

export const WeaponPreview = memo(function WeaponPreview({
  weaponKind,
  weaponSkin = 'default',
  size = 64,
  width,
  wide = false,
  zoom = 1,
  className = '',
}: WeaponPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasW = width ?? Math.round(size * (wide ? 2.15 : 1));
  const canvasH = size;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const quality = getActiveGraphicsQuality();
    const dpr = Math.min(
      quality === 'low' ? 1 : quality === 'medium' ? 1.35 : 1.75,
      getEffectiveDpr('balanced', quality)
    );
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);
    const scale = (canvasH / 66) * zoom;

    const drawWeaponFrame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      ctx.save();
      ctx.translate(canvasW * 0.5, canvasH * 0.5);
      // Use a gentler showcase tilt in wide preview frames so long weapons (trident, spear, staff) never clip vertically
      ctx.rotate(wide ? -0.2 : -0.42);
      try {
        drawWeaponShape(ctx, weaponKind, scale, t, weaponSkin);
      } catch {
        // Fallback silently on unexpected weapon draw error
      }
      ctx.restore();
    };

    drawWeaponFrame(0.6);
    return onWeaponSpriteReady(() => drawWeaponFrame(0.6));
  }, [weaponKind, weaponSkin, canvasW, canvasH, wide, zoom]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `min(100%, ${canvasW}px)`,
        maxHeight: `${canvasH}px`,
        aspectRatio: `${canvasW} / ${canvasH}`,
      }}
      className={`block select-none ${className}`}
      aria-hidden="true"
    />
  );
});

interface PetPreviewProps {
  petId: OwnedPetId;
  pendant?: PetPendantId;
  pendantLetter?: string;
  size?: number;
  width?: number;
  wide?: boolean;
  facing?: 1 | -1;
  animated?: boolean;
  className?: string;
}

export const PetPreview = memo(function PetPreview({
  petId,
  pendant = 'none',
  pendantLetter = 'W',
  size = 76,
  width,
  wide = false,
  facing = 1,
  animated = true,
  className = '',
}: PetPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasW = width ?? Math.round(size * (wide ? 2.05 : 1.45));
  const canvasH = size;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const quality = getActiveGraphicsQuality();
    const dpr = Math.min(
      quality === 'low' ? 1 : quality === 'medium' ? 1.3 : 1.65,
      getEffectiveDpr('balanced', quality)
    );
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    // Properly frame flying pets (bat/owl), towering moose antlers, large mammals, and ground critters
    const isFlying = petId === 'bat' || petId === 'owl';
    const isLargeMammal =
      petId === 'bear' ||
      petId === 'bull' ||
      petId === 'rhino' ||
      petId === 'gorilla' ||
      petId === 'tiger';
    const scale =
      petId === 'moose'
        ? canvasH / 76
        : petId === 'owl'
        ? canvasH / 76
        : petId === 'bat'
        ? canvasH / 72
        : petId === 'gorilla'
        ? canvasH / 62
        : petId === 'tiger'
        ? canvasH / 58
        : isLargeMammal
        ? canvasH / 59
        : petId === 'pitbull'
        ? canvasH / 55
        : petId === 'siamese_cat'
        ? canvasH / 54
        : petId === 'frog'
        ? canvasH / 46
        : petId === 'scorpion' || petId === 'spider'
        ? canvasH / 52
        : canvasH / 54;
    const baselineY = isFlying
      ? canvasH * 0.94
      : petId === 'moose'
      ? canvasH * 0.89
      : isLargeMammal
      ? canvasH * 0.87
      : petId === 'frog'
      ? canvasH * 0.82
      : canvasH * 0.84;
    // Slight horizontal rebalance for long-snout/horned/long-tailed silhouettes so everything stays centered
    const centerBiasX =
      petId === 'moose' || petId === 'rhino' || petId === 'bull'
        ? -facing * 4.0 * scale
        : petId === 'bear' || petId === 'gorilla'
        ? -facing * 2.2 * scale
        : petId === 'tiger'
        ? -facing * 1.4 * scale
        : petId === 'pitbull'
        ? -facing * 1.6 * scale
        : petId === 'siamese_cat'
        ? facing * 1.2 * scale
        : 0;

    const smoother = (edge0: number, edge1: number, x: number) => {
      const u = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
      return u * u * u * (u * (u * 6 - 15) + 10);
    };

    const drawPetFrame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      // Living showcase rhythm: ground pets smoothly alternate calm poised idle (showcasing authentic species gestures) and natural stride
      let previewWalk = 0;
      if (animated) {
        if (isFlying) {
          previewWalk = 0.72 + Math.sin(t * 1.4) * 0.14;
        } else {
          const cycle = (t % 7.2) / 7.2;
          if (cycle < 0.36) {
            previewWalk = 0.72 * smoother(0.0, 0.12, cycle) * (1 - smoother(0.24, 0.36, cycle));
          } else {
            previewWalk = 0;
          }
        }
      }
      try {
        drawPet(ctx, petId, canvasW * 0.5 + centerBiasX, baselineY, facing, {
          time: t,
          scale,
          slope: 0,
          walkSpeed: previewWalk,
          bankAngle: animated && isFlying ? Math.sin(t * 1.9) * 0.11 : 0,
          pendant,
          pendantLetter,
        });
      } catch {
        // Fallback silently on unexpected pet draw error
      }
    };

    // On Low graphics quality, render a crisp static pet snapshot so pet lists have zero RAF overhead
    if (!animated || quality === 'low') {
      drawPetFrame(0.5);
      return;
    }

    let isVisible = true;
    let unsubClock: (() => void) | undefined;
    const start = performance.now();

    const onTick = (now: number) => {
      if (!isVisible) return;
      drawPetFrame((now - start) / 1000);
    };

    const syncClock = () => {
      if (isVisible) {
        if (!unsubClock) unsubClock = subscribePreviewClock(onTick);
      } else if (unsubClock) {
        unsubClock();
        unsubClock = undefined;
      }
    };

    drawPetFrame(0.5);
    syncClock();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.boundingClientRect.width === 0 ? true : entry.isIntersecting;
          syncClock();
        },
        { rootMargin: '60px' }
      );
      observer.observe(canvas);
    }

    return () => {
      unsubClock?.();
      observer?.disconnect();
    };
  }, [petId, pendant, pendantLetter, canvasW, canvasH, facing, animated]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `min(100%, ${canvasW}px)`,
        maxHeight: `${canvasH}px`,
        aspectRatio: `${canvasW} / ${canvasH}`,
      }}
      className={`block select-none ${className}`}
      aria-hidden="true"
    />
  );
});
