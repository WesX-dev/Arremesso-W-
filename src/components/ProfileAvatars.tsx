import { memo, useMemo } from 'react';
import {
  AvatarCategory,
  drawProfileAvatarCanvas,
  PROFILE_AVATAR_MAP,
  PROFILE_AVATARS,
  ProfileAvatarDef,
  StaticAvatarId,
} from '../game/avatarRenderer';
import { getOrRenderCachedBadgeUrl } from '../game/badgeCache';
import { getEffectiveDpr } from '../game/display';
import { ProfileAvatarId } from '../game/types';

export type { AvatarCategory, ProfileAvatarDef };
export { PROFILE_AVATAR_MAP, PROFILE_AVATARS };

/**
 * 40 High-Craft Cel-Shaded 2D RPG Profile Avatars (20 upgraded classics + 20 new).
 * Rendered once per avatar ID into a Retina-cached offscreen PNG data URL via badgeCache
 * so profile grids, chat feeds, and Top 100 Global scroll at locked 60fps.
 */
export const ProfileAvatarArt = memo(function ProfileAvatarArt({
  avatarId,
  size = 64,
}: {
  avatarId: Exclude<ProfileAvatarId, 'character'>;
  size?: number;
}) {
  const safeId: StaticAvatarId = PROFILE_AVATAR_MAP[avatarId] ? avatarId : 'avatar_01';
  const def = PROFILE_AVATAR_MAP[safeId];
  const dpr = Math.min(2, getEffectiveDpr('native'));
  const renderPx = size > 72 ? 128 : 96;

  const src = useMemo(() => {
    const key = `avatar_v2:${safeId}:${renderPx}:${dpr.toFixed(2)}`;
    return getOrRenderCachedBadgeUrl(key, renderPx, renderPx, dpr, (ctx) => {
      drawProfileAvatarCanvas(ctx, safeId, renderPx);
    });
  }, [safeId, renderPx, dpr]);

  if (!src) {
    return (
      <span
        aria-label={def.name}
        className="w-full h-full block"
        style={{ background: `linear-gradient(135deg, ${def.bgFrom}, ${def.bgTo})` }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={def.name}
      width={size}
      height={size}
      draggable={false}
      className="w-full h-full object-cover block select-none"
    />
  );
});
