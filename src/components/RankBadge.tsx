import { memo, useEffect, useMemo, useState } from 'react';
import { getOrRenderCachedBadgeUrl, invalidateBadgeCachePrefix } from '../game/badgeCache';
import { getEffectiveDpr } from '../game/display';
import { drawRankBadge, ensureRankSpriteLoaded, getRankFromPoints, onRankSpriteReady } from '../game/ranks';

interface RankBadgeProps {
  rankPoints: number;
  size?: number;
  className?: string;
  showTitle?: boolean;
  animated?: boolean;
}

let rankSpriteGen = 0;
let rankSpriteSubscribed = false;
const rankGenListeners = new Set<(gen: number) => void>();

function subscribeRankSpriteGen(cb: (gen: number) => void): () => void {
  rankGenListeners.add(cb);
  if (!rankSpriteSubscribed) {
    rankSpriteSubscribed = true;
    onRankSpriteReady(() => {
      rankSpriteGen += 1;
      invalidateBadgeCachePrefix('rank:');
      for (const listener of rankGenListeners) listener(rankSpriteGen);
    });
  }
  return () => {
    rankGenListeners.delete(cb);
  };
}

export const RankBadge = memo(function RankBadge({
  rankPoints,
  size = 44,
  className = '',
  showTitle = true,
}: RankBadgeProps) {
  const [sheetGen, setSheetGen] = useState(rankSpriteGen);
  const rank = getRankFromPoints(rankPoints);

  const pad = Math.max(4, Math.ceil(size * 0.16));
  const box = size + pad * 2;
  const dpr = Math.min(2, getEffectiveDpr('native'));

  const src = useMemo(() => {
    if (!ensureRankSpriteLoaded()) return null;
    const key = `rank:${rank.tier.id}:${rank.division}:${size}:${dpr.toFixed(2)}:g${sheetGen}`;
    return getOrRenderCachedBadgeUrl(key, box, box, dpr, (ctx) => {
      if (!ensureRankSpriteLoaded()) return false;
      drawRankBadge(ctx, rankPoints, box / 2, box / 2, size, {
        shadow: size >= 28,
        subtleEffect: false,
        time: undefined,
      });
      return true;
    });
  }, [rank.tier.id, rank.division, rankPoints, size, box, dpr, sheetGen]);

  useEffect(() => {
    const unsub = subscribeRankSpriteGen(setSheetGen);
    if (!src && ensureRankSpriteLoaded()) {
      setSheetGen((g) => g + 1);
    }
    return unsub;
  }, [src]);

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none transition-transform duration-200 hover:scale-[1.06] ${className}`}
      style={{ width: size, height: size }}
      title={showTitle ? rank.fullName : undefined}
      aria-label={`Elo ${rank.fullName}`}
    >
      {src && (
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          style={{ width: box, height: box, margin: -pad }}
          className="block shrink-0 pointer-events-none"
        />
      )}
    </span>
  );
});
