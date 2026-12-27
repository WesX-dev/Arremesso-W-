import React from 'react';
import { CHAT_BUBBLE_MAP, type ChatBubbleId, sanitizeChatBubbleId } from '../game/chatBubbles';
import { MatchEmojiSprite } from './MatchEmojiSprite';

interface ChatBubblePreviewProps {
  bubbleId: ChatBubbleId | string;
  text?: string;
  emojiId?: string;
  compact?: boolean;
  className?: string;
  animated?: boolean;
}

export const ChatBubblePreview: React.FC<ChatBubblePreviewProps> = ({
  bubbleId,
  text = 'Na mosca!',
  emojiId,
  compact = false,
  className = '',
  animated = true,
}) => {
  const safeId = sanitizeChatBubbleId(bubbleId);
  const def = CHAT_BUBBLE_MAP[safeId];

  const sheenColor =
    safeId === 'neon_cyber'
      ? 'from-transparent via-cyan-300/35 to-transparent'
      : safeId === 'inferno_magma'
      ? 'from-transparent via-amber-300/35 to-transparent'
      : safeId === 'ice_crystal'
      ? 'from-transparent via-white/40 to-transparent'
      : safeId === 'royal_gold'
      ? 'from-transparent via-yellow-200/45 to-transparent'
      : safeId === 'galaxy_prism'
      ? 'from-transparent via-fuchsia-300/40 to-transparent'
      : '';

  const tailClass =
    safeId === 'classic'
      ? 'bg-white border-r-2 border-b-2 border-slate-900'
      : safeId === 'neon_cyber'
      ? 'bg-[#07152e] border-r-2 border-b-2 border-cyan-300'
      : safeId === 'inferno_magma'
      ? 'bg-[#7c230f] border-r-2 border-b-2 border-amber-400'
      : safeId === 'ice_crystal'
      ? 'bg-[#0e7490] border-r-2 border-b-2 border-sky-100'
      : safeId === 'royal_gold'
      ? 'bg-[#784908] border-r-2 border-b-2 border-yellow-300'
      : 'bg-[#3b1566] border-r-2 border-b-2 border-fuchsia-300';

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        animated ? 'motion-safe:animate-[bubbleFloat_2.8s_ease-in-out_infinite]' : ''
      } ${className}`}
    >
      <div
        className={`relative overflow-hidden rounded-2xl flex items-center gap-1.5 font-extrabold leading-tight ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-2 text-xs sm:text-[13px]'
        } ${def.previewClass}`}
      >
        {safeId !== 'classic' && animated && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-22deg] bg-gradient-to-r ${sheenColor} motion-safe:animate-[bubbleSheen_3.2s_ease-in-out_infinite]`}
          />
        )}
        {safeId === 'inferno_magma' && animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-0.5 h-1.5 w-1.5 rounded-full bg-amber-300 opacity-80 motion-safe:animate-[bubbleSpark_1.9s_ease-out_infinite]"
          />
        )}
        {safeId === 'ice_crystal' && animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2 top-0.5 h-1.5 w-1.5 rotate-45 bg-sky-100 opacity-85 motion-safe:animate-[bubbleSpark_2.6s_ease-in-out_infinite]"
          />
        )}
        {safeId === 'royal_gold' && animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-0.5 text-[9px] text-yellow-200 motion-safe:animate-[bubbleSpark_2.2s_ease-in-out_infinite]"
          >
            ✦
          </span>
        )}
        {safeId === 'galaxy_prism' && animated && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2 top-1 h-1.5 w-1.5 rounded-full bg-cyan-300 motion-safe:animate-[bubbleSpark_2.1s_ease-in-out_infinite]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 bottom-1 h-1 w-1 rounded-full bg-fuchsia-200 motion-safe:animate-[bubbleSpark_2.7s_ease-in-out_infinite]"
            />
          </>
        )}
        {emojiId && (
          <MatchEmojiSprite emojiId={emojiId} size={compact ? 18 : 22} className="relative z-10" />
        )}
        {text && <span className="relative z-10 break-words max-w-[180px]">{text}</span>}
      </div>
      {!compact && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[2px] ${tailClass}`}
        />
      )}
    </div>
  );
};
