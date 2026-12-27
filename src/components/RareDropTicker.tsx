import { Crown, Gem, Sparkles, Trophy } from './Icons';
import { memo, useEffect } from 'react';
import { RareDropAlert } from '../game/rareDrops';
import { sound } from '../game/sound';

interface RareDropTickerProps {
  alerts: RareDropAlert[];
  inMatch?: boolean;
  onAlertComplete: (id: string) => void;
}

const TIER_STYLES = {
  diamond: {
    bar: 'bg-gradient-to-r from-[#041428]/95 via-[#0d274a]/96 to-[#161538]/95 border-cyan-300/65 shadow-[0_2px_12px_rgba(56,189,248,0.34)]',
    badge: 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 text-slate-950',
    text: 'text-cyan-100',
    accent: 'text-cyan-300',
    label: 'DIAMANTE',
  },
  gold: {
    bar: 'bg-gradient-to-r from-[#1a1202]/95 via-[#281b04]/96 to-[#1a1202]/95 border-amber-400/55 shadow-[0_2px_10px_rgba(245,158,11,0.28)]',
    badge: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950',
    text: 'text-amber-100',
    accent: 'text-yellow-300',
    label: 'OURO',
  },
  mythic: {
    bar: 'bg-gradient-to-r from-[#1d0716]/95 via-[#2c0922]/96 to-[#1d0716]/95 border-rose-400/55 shadow-[0_2px_10px_rgba(244,63,94,0.28)]',
    badge: 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white',
    text: 'text-rose-100',
    accent: 'text-fuchsia-200',
    label: 'MÍTICO',
  },
  legendary: {
    bar: 'bg-gradient-to-r from-[#1a0f04]/95 via-[#2b1806]/96 to-[#1a0f04]/95 border-orange-400/50 shadow-[0_2px_10px_rgba(251,146,60,0.24)]',
    badge: 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950',
    text: 'text-amber-50',
    accent: 'text-amber-300',
    label: 'LENDÁRIO',
  },
} as const;

/**
 * Slim, GPU-composited horizontal scrolling marquee pinned to the very top of
 * the viewport so rare drops glide cleanly across both lobby and live matches
 * without backdrop-blur stalls or blocking gameplay.
 */
export const RareDropTicker = memo(function RareDropTicker({
  alerts,
  inMatch = false,
  onAlertComplete,
}: RareDropTickerProps) {
  const current = alerts[0] ?? null;
  const currentId = current?.id ?? null;
  const currentTier = current?.tier ?? null;

  useEffect(() => {
    if (!currentId || !currentTier) return;
    if (!inMatch) {
      sound.playRareDropAlert(currentTier);
    }
    const timer = window.setTimeout(() => {
      onAlertComplete(currentId);
    }, 10_600);
    return () => window.clearTimeout(timer);
  }, [currentId, currentTier, inMatch, onAlertComplete]);

  if (!current) return null;

  const theme = TIER_STYLES[current.tier];

  return (
    <div
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-[58] pointer-events-none select-none overflow-hidden"
      style={{ paddingTop: 'env(safe-area-inset-top)', contain: 'layout style paint' }}
    >
      <div
        className={`relative h-7 sm:h-7.5 w-full border-b flex items-center overflow-hidden ${theme.bar}`}
      >
        <div
          key={current.id}
          onAnimationEnd={() => onAlertComplete(current.id)}
          className="rare-drop-marquee-track will-change-transform inline-flex items-center gap-2 whitespace-nowrap text-[11px] sm:text-xs font-extrabold tracking-wide"
        >
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-black uppercase tracking-wider shrink-0 shadow-sm ${theme.badge}`}
          >
            {current.tier === 'diamond' ? (
              <Gem className="w-2.5 h-2.5" />
            ) : current.tier === 'gold' ? (
              <Trophy className="w-2.5 h-2.5" />
            ) : current.tier === 'mythic' ? (
              <Crown className="w-2.5 h-2.5" />
            ) : (
              <Sparkles className="w-2.5 h-2.5" />
            )}
            {theme.label}
          </span>
          <span className={theme.text}>{current.bannerText}</span>
          {alerts.length > 1 && (
            <span className={`text-[10px] font-mono-num opacity-75 ${theme.accent}`}>
              +{alerts.length - 1}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
