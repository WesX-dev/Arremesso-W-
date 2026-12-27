import React, { memo, useEffect, useMemo, useState } from 'react';
import { getOrRenderCachedBadgeUrl, invalidateBadgeCachePrefix } from '../game/badgeCache';
import { getEffectiveDpr } from '../game/display';
import {
  clampBadgeLevel,
  drawLevelSpriteBadge,
  getLevelSpriteRect,
  getTransparentLevelSprite,
  onLevelSpritesReady,
} from '../game/levelIcons';

interface LevelBadgeProps {
  level: number;
  size?: number;
  animated?: boolean;
  className?: string;
  title?: string;
}

let levelSpriteGen = 0;
let levelSpriteSubscribed = false;
const levelGenListeners = new Set<(gen: number) => void>();

function subscribeLevelSpriteGen(cb: (gen: number) => void): () => void {
  levelGenListeners.add(cb);
  if (!levelSpriteSubscribed) {
    levelSpriteSubscribed = true;
    onLevelSpritesReady(() => {
      levelSpriteGen += 1;
      invalidateBadgeCachePrefix('lvl:');
      for (const listener of levelGenListeners) listener(levelSpriteGen);
    });
  }
  return () => {
    levelGenListeners.delete(cb);
  };
}

export const LevelBadge: React.FC<LevelBadgeProps> = memo(function LevelBadge({
  level,
  size = 26,
  className = '',
  title,
}: LevelBadgeProps) {
  const clamped = clampBadgeLevel(level);
  const [sheetGen, setSheetGen] = useState(levelSpriteGen);

  const rect = getLevelSpriteRect(clamped);
  const aspect = rect.sw / Math.max(1, rect.sh);
  const pad = Math.max(3, Math.ceil(size * 0.14));
  const innerH = size;
  const innerW = Math.round(size * Math.min(1.42, Math.max(0.85, aspect)));
  const cssW = innerW + pad * 2;
  const cssH = innerH + pad * 2;
  const dpr = Math.min(2, getEffectiveDpr('native'));

  const src = useMemo(() => {
    if (!getTransparentLevelSprite(clamped)) return null;
    const key = `lvl:${clamped}:${innerW}x${innerH}:${dpr.toFixed(2)}:g${sheetGen}`;
    return getOrRenderCachedBadgeUrl(key, cssW, cssH, dpr, (ctx) => {
      if (!getTransparentLevelSprite(clamped)) return false;
      drawLevelSpriteBadge(ctx, clamped, cssW / 2, cssH / 2, innerW, innerH, {
        time: undefined,
        subtleEffect: false,
        shadow: size >= 24,
      });
      return true;
    });
  }, [clamped, cssW, cssH, innerW, innerH, size, dpr, sheetGen]);

  useEffect(() => {
    const unsub = subscribeLevelSpriteGen(setSheetGen);
    if (!src && getTransparentLevelSprite(clamped)) {
      setSheetGen((g) => g + 1);
    }
    return unsub;
  }, [src, clamped]);

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none ${className}`}
      style={{
        width: innerW,
        height: innerH,
      }}
      title={title ?? `Nível ${clamped}`}
      aria-label={`Nível ${clamped}`}
    >
      {src && (
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          style={{
            width: cssW,
            height: cssH,
            margin: -pad,
          }}
          className="pointer-events-none block"
        />
      )}
    </span>
  );
});
