import React from 'react';
import {
  MATCH_EMOJI_MAP,
  MATCH_EMOJI_SHEET_H,
  MATCH_EMOJI_SHEET_URL,
  MATCH_EMOJI_SHEET_W,
} from '../game/matchEmojis';

interface MatchEmojiSpriteProps {
  emojiId: string;
  size?: number;
  className?: string;
}

export const MatchEmojiSprite: React.FC<MatchEmojiSpriteProps> = ({
  emojiId,
  size = 28,
  className = '',
}) => {
  const def = MATCH_EMOJI_MAP[emojiId];
  if (!def) return null;

  const scale = size / Math.max(def.sw, def.sh);
  const w = Math.round(def.sw * scale);
  const h = Math.round(def.sh * scale);
  const bgW = MATCH_EMOJI_SHEET_W * scale;
  const bgH = MATCH_EMOJI_SHEET_H * scale;
  const bgX = -def.sx * scale;
  const bgY = -def.sy * scale;

  return (
    <span
      role="img"
      aria-label={def.label}
      title={def.label}
      className={`inline-block shrink-0 select-none align-middle ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        style={{
          width: `${w}px`,
          height: `${h}px`,
          backgroundImage: `url(${MATCH_EMOJI_SHEET_URL})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${bgW}px ${bgH}px`,
          backgroundPosition: `${bgX}px ${bgY}px`,
          display: 'block',
        }}
      />
    </span>
  );
};
