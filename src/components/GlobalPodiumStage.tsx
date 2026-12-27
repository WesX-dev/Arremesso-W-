import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, TrendingDown, TrendingUp } from './Icons';
import { getActiveGraphicsQuality } from '../game/display';
import {
  GlobalLeaderboardEntry,
  resolveLeaderboardEntryProfile,
} from '../game/globalLeaderboard';
import { GLOBAL_TOP100_MIN_POINTS } from '../game/ranks';
import type { PublicPlayerProfile } from '../game/types';
import { CharacterAvatar, PetPreview } from './CharacterAvatar';
import { VipBadge } from './CurrencyBadges';
import { RankBadge } from './RankBadge';

interface GlobalPodiumStageProps {
  /** Exactly 3 entries in visual podium order: [#2 (left), #1 (center), #3 (right)] */
  entries: [GlobalLeaderboardEntry, GlobalLeaderboardEntry, GlobalLeaderboardEntry];
  onSelect: (entry: GlobalLeaderboardEntry) => void;
}

const CONFETTI_COLORS = [
  '#fbbf24', // Royal Gold
  '#fde047', // Bright Gold
  '#fef08a', // Champagne
  '#38bdf8', // Electric Sky
  '#fb7185', // Rose Gold / Pink
  '#34d399', // Emerald
  '#c084fc', // Violet
  '#ffffff', // Crisp White Flash
];

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  color: string;
  isCircle: boolean;
  isBurst: boolean;
  alpha: number;
}

/**
 * Ultra-lightweight 2D Canvas confetti overlay for the Championship Podium.
 * - Pre-allocated fixed pool (zero per-frame allocations)
 * - Runs at DPR 1 capped at ~32fps, auto-pauses when hidden or offscreen
 * - Guaranteed to render vibrantly on every browser and graphics tier (zero CSS rotate3d bugs)
 */
const PodiumConfettiCanvas = memo(function PodiumConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const quality = getActiveGraphicsQuality();
    const rainCount = quality === 'low' ? 18 : quality === 'medium' ? 26 : 34;
    const burstCount = quality === 'low' ? 12 : 20;

    let width = Math.max(280, canvas.clientWidth || canvas.parentElement?.clientWidth || 360);
    let height = Math.max(220, canvas.clientHeight || canvas.parentElement?.clientHeight || 280);
    canvas.width = width;
    canvas.height = height;

    const pickColor = (i: number) => CONFETTI_COLORS[i % CONFETTI_COLORS.length]!;

    const resetRainParticle = (p: ConfettiParticle, randomY: boolean, idx: number) => {
      p.x = Math.random() * width;
      p.y = randomY ? Math.random() * height : -12 - Math.random() * 42;
      p.vx = (Math.random() - 0.5) * 14;
      p.vy = 36 + Math.random() * 44;
      p.w = 5 + Math.random() * 4.5;
      p.h = 8 + Math.random() * 6;
      p.rot = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 3.8;
      p.flip = Math.random() * Math.PI * 2;
      p.vFlip = 3.2 + Math.random() * 4.5;
      p.swayPhase = Math.random() * Math.PI * 2;
      p.swaySpeed = 1.6 + Math.random() * 1.8;
      p.swayAmp = 14 + Math.random() * 18;
      p.color = pickColor(idx + Math.floor(Math.random() * CONFETTI_COLORS.length));
      p.isCircle = idx % 6 === 0;
      p.isBurst = false;
      p.alpha = 0.85 + Math.random() * 0.15;
    };

    const particles: ConfettiParticle[] = [];

    // 1) Continuous celebratory rain (pre-seeded across the podium so confetti is immediately visible!)
    for (let i = 0; i < rainCount; i++) {
      const p: ConfettiParticle = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        w: 6,
        h: 10,
        rot: 0,
        vRot: 0,
        flip: 0,
        vFlip: 0,
        swayPhase: 0,
        swaySpeed: 2,
        swayAmp: 16,
        color: '#fbbf24',
        isCircle: false,
        isBurst: false,
        alpha: 1,
      };
      resetRainParticle(p, true, i);
      particles.push(p);
    }

    // 2) Initial twin celebratory bursts launching from bottom-left & bottom-right stage corners
    for (let i = 0; i < burstCount; i++) {
      const fromLeft = i % 2 === 0;
      const spread = Math.random();
      const speed = 175 + Math.random() * 140;
      const angle = fromLeft
        ? -Math.PI * (0.24 + spread * 0.22)
        : -Math.PI * (0.54 + spread * 0.22);
      particles.push({
        x: fromLeft ? width * 0.08 : width * 0.92,
        y: height * 0.78,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 6 + Math.random() * 4,
        h: 9 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7.5,
        flip: Math.random() * Math.PI * 2,
        vFlip: 5.5 + Math.random() * 5,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 2.2 + Math.random() * 1.5,
        swayAmp: 18,
        color: pickColor(i),
        isCircle: i % 5 === 0,
        isBurst: true,
        alpha: 1,
      });
    }

    const syncSize = () => {
      const nextW = Math.max(240, Math.round(canvas.clientWidth || canvas.parentElement?.clientWidth || width));
      const nextH = Math.max(200, Math.round(canvas.clientHeight || canvas.parentElement?.clientHeight || height));
      if (nextW !== width || nextH !== height) {
        width = nextW;
        height = nextH;
        canvas.width = width;
        canvas.height = height;
      }
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncSize);
      ro.observe(canvas);
    }

    let isVisible = true;
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (e) isVisible = e.boundingClientRect.width === 0 ? true : e.isIntersecting;
        },
        { rootMargin: '40px' }
      );
      io.observe(canvas);
    }

    let rafId = 0;
    let lastTime = performance.now();
    const minFrameMs = quality === 'low' ? 40 : 30; // ~25fps on low, ~33fps on medium/high

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || !isVisible) {
        lastTime = now;
        return;
      }
      const elapsedMs = now - lastTime;
      if (elapsedMs < minFrameMs) return;
      const dt = Math.min(0.06, elapsedMs / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]!;

        if (p.isBurst) {
          // Air drag + gravity so burst arcs naturally and floats down like real paper confetti
          p.vx *= Math.pow(0.24, dt);
          p.vy += 260 * dt;
          if (p.vy > 68) p.vy = 68;
          p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
          p.y += p.vy * dt;
        } else {
          p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
          p.y += p.vy * dt;
        }

        p.swayPhase += p.swaySpeed * dt;
        p.rot += p.vRot * dt;
        p.flip += p.vFlip * dt;

        // Wrap horizontally & respawn at top when falling past bottom edge
        if (p.x < -14) p.x = width + 10;
        else if (p.x > width + 14) p.x = -10;

        if (p.y > height + 16) {
          resetRainParticle(p, false, i);
          continue;
        }

        // Smooth fade in near top and fade out near bottom floor
        const topFade = p.y < 24 ? Math.max(0.15, (p.y + 12) / 36) : 1;
        const bottomFade = p.y > height - 48 ? Math.max(0, (height - p.y) / 48) : 1;
        const alpha = p.alpha * topFade * bottomFade;
        if (alpha <= 0.03) continue;

        const flipScale = Math.cos(p.flip);
        const drawH = Math.max(1.8, Math.abs(flipScale) * p.h);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = flipScale > 0.82 ? '#fffbeb' : p.color;
        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w * 0.5, -drawH * 0.5, p.w, drawH);
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-30 block"
    />
  );
});

const SPARK_POSITIONS = [
  { left: '22%', bottom: '18%', delay: '0s', size: 4 },
  { left: '41%', bottom: '28%', delay: '1.1s', size: 3 },
  { left: '60%', bottom: '22%', delay: '2.2s', size: 4 },
  { left: '77%', bottom: '15%', delay: '0.65s', size: 3 },
];

interface PodiumSlotProps {
  slotRank: 1 | 2 | 3;
  entry: GlobalLeaderboardEntry;
  profile: PublicPlayerProfile;
  isWide: boolean;
  onSelect: (entry: GlobalLeaderboardEntry) => void;
}

const PodiumSlot = memo(function PodiumSlot({
  slotRank,
  entry,
  profile,
  isWide,
  onSelect,
}: PodiumSlotProps) {
  const isFirst = slotRank === 1;
  const isSecond = slotRank === 2;
  const facing: 1 | -1 = slotRank === 3 ? -1 : 1;

  const avatarSize = isFirst ? (isWide ? 140 : 106) : isWide ? 114 : 84;
  const petSize = isFirst ? (isWide ? 56 : 42) : isWide ? 44 : 34;
  const equippedPet = profile.selectedPet;

  const theme = isFirst
    ? {
        enterClass: 'podium-slot-enter-1',
        spotlight: 'from-amber-400/28 via-yellow-300/12 to-transparent',
        auraColor: 'rgba(251, 191, 36, 0.38)',
        capBg:
          'bg-gradient-to-b from-amber-100 via-amber-400 to-amber-600 border-amber-100/90 shadow-[0_0_20px_rgba(251,191,36,0.5)]',
        pedestalBg:
          'bg-gradient-to-b from-[#4a320c] via-[#24190c] to-[#0c0e18] border-amber-400/75 shadow-[0_14px_30px_rgba(245,158,11,0.26)]',
        pedestalHeight: 'min-h-[112px] sm:min-h-[132px]',
        medalBg:
          'bg-gradient-to-br from-amber-100 via-yellow-400 to-amber-600 text-slate-950 border-amber-100/95 shadow-[0_3px_12px_rgba(251,191,36,0.55)]',
        rimAccent: 'via-amber-200/30',
        watermark: 'text-amber-300/[0.11]',
        pdlText: 'text-amber-200',
        crestText: 'text-amber-300',
      }
    : isSecond
    ? {
        enterClass: 'podium-slot-enter-2',
        spotlight: 'from-sky-300/20 via-slate-300/8 to-transparent',
        auraColor: 'rgba(186, 230, 253, 0.28)',
        capBg:
          'bg-gradient-to-b from-white via-slate-300 to-slate-500 border-white/85 shadow-[0_0_14px_rgba(203,213,225,0.34)]',
        pedestalBg:
          'bg-gradient-to-b from-[#203250] via-[#121f38] to-[#0a1120] border-slate-300/55 shadow-[0_10px_24px_rgba(15,23,42,0.5)]',
        pedestalHeight: 'min-h-[92px] sm:min-h-[108px]',
        medalBg:
          'bg-gradient-to-br from-white via-slate-200 to-slate-400 text-slate-950 border-white/85 shadow-[0_2px_8px_rgba(203,213,225,0.35)]',
        rimAccent: 'via-sky-100/16',
        watermark: 'text-slate-200/[0.09]',
        pdlText: 'text-sky-100',
        crestText: 'text-slate-200',
      }
    : {
        enterClass: 'podium-slot-enter-3',
        spotlight: 'from-orange-400/20 via-amber-500/8 to-transparent',
        auraColor: 'rgba(251, 146, 60, 0.28)',
        capBg:
          'bg-gradient-to-b from-orange-100 via-amber-600 to-orange-800 border-orange-200/80 shadow-[0_0_14px_rgba(234,88,12,0.32)]',
        pedestalBg:
          'bg-gradient-to-b from-[#3a1f10] via-[#1e130f] to-[#0c0e18] border-orange-400/55 shadow-[0_10px_24px_rgba(15,23,42,0.5)]',
        pedestalHeight: 'min-h-[80px] sm:min-h-[94px]',
        medalBg:
          'bg-gradient-to-br from-orange-200 via-amber-600 to-orange-800 text-white border-orange-200/80 shadow-[0_2px_8px_rgba(234,88,12,0.35)]',
        rimAccent: 'via-orange-200/16',
        watermark: 'text-orange-300/[0.09]',
        pdlText: 'text-orange-200',
        crestText: 'text-orange-300',
      };

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      className={`group relative flex flex-col items-center justify-end text-center focus:outline-none podium-slot-enter ${theme.enterClass} ${
        isFirst ? 'z-20' : 'z-10'
      }`}
      aria-label={`Ver perfil do ${slotRank}º colocado ${entry.nick}, ${entry.rankPoints} PDL`}
    >
      {/* Vertical Arena Spotlight Beam */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-6 inset-x-1 sm:inset-x-2 bottom-10 bg-gradient-to-b ${theme.spotlight} rounded-t-full opacity-85`}
      />

      {/* Rotating Golden Sunburst Halo behind #1 Champion (zero-blur GPU transform) */}
      {isFirst && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 w-44 h-44 sm:w-56 sm:h-56 overflow-hidden rounded-full podium-rays opacity-55"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.22) 15deg, transparent 34deg, transparent 60deg, rgba(254,240,138,0.18) 76deg, transparent 96deg, transparent 120deg, rgba(251,191,36,0.22) 136deg, transparent 156deg, transparent 180deg, rgba(254,240,138,0.18) 196deg, transparent 216deg, transparent 240deg, rgba(251,191,36,0.22) 256deg, transparent 276deg, transparent 300deg, rgba(254,240,138,0.18) 316deg, transparent 336deg)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 18%, transparent 72%)',
            maskImage: 'radial-gradient(circle at center, black 18%, transparent 72%)',
          }}
        />
      )}

      {/* Ambient Floating Golden Sparks behind #1 */}
      {isFirst && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 bottom-24 overflow-hidden"
        >
          {SPARK_POSITIONS.map((spark, idx) => (
            <span
              key={idx}
              className="podium-spark absolute rounded-full bg-amber-200 shadow-[0_0_6px_rgba(252,211,77,0.95)]"
              style={{
                left: spark.left,
                bottom: spark.bottom,
                width: spark.size,
                height: spark.size,
                animationDelay: spark.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Floating Crown for #1 Champion / Rank Crest for #2 & #3 */}
      {isFirst ? (
        <div
          aria-hidden="true"
          className="podium-crown-float relative z-20 mb-0.5 flex items-center justify-center"
        >
          <div className="px-2.5 py-0.5 rounded-full bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-500 border border-amber-100/95 shadow-[0_4px_16px_rgba(251,191,36,0.6)] flex items-center gap-1">
            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-950 fill-amber-100/75" />
            <span className="font-mono-num text-[9px] sm:text-[10px] font-black text-slate-950 tracking-wide uppercase">
              Top 1
            </span>
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="relative z-20 mb-1 flex items-center justify-center"
        >
          <span
            className={`px-2 py-0.5 rounded-full border font-mono-num text-[9px] sm:text-[10px] font-black ${theme.medalBg}`}
          >
            #{slotRank}
          </span>
        </div>
      )}

      {/* Live Animated Character + Equipped Pet Standing on Pedestal */}
      <div className="podium-fighter-lift relative z-20 flex items-end justify-center -mb-2.5 sm:-mb-3">
        {/* Breathing Floor Aura Glow (zero-blur pure radial gradient for mobile GPU speed) */}
        <div
          aria-hidden="true"
          className="podium-spotlight-breathe pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-[94%] h-8 rounded-full"
          style={{
            background: `radial-gradient(ellipse at center, ${theme.auraColor} 0%, transparent 72%)`,
          }}
        />

        {/* Grounded Contact Shadow directly under character boots */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-14 sm:w-20 h-2.5 rounded-full bg-slate-950/78"
        />

        {/* Equipped Pet perched beside the champion */}
        {equippedPet && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 z-10 ${
              slotRank === 3
                ? '-right-3.5 sm:-right-5'
                : '-left-3.5 sm:-left-5'
            }`}
          >
            <PetPreview
              petId={equippedPet}
              pendant={profile.selectedPetPendant}
              pendantLetter={profile.selectedPetPendantLetter}
              size={petSize}
              facing={facing}
              animated={isFirst}
            />
          </div>
        )}

        <div className="relative z-20">
          <CharacterAvatar
            characterId={profile.selectedCharacter}
            weaponKind={profile.selectedWeapon}
            weaponSkin={profile.selectedWeaponSkin}
            outfitId={profile.selectedOutfit}
            outfitColor={profile.selectedOutfitColor}
            wingsId={profile.selectedWings}
            hairId={profile.selectedHair}
            hairColor={profile.selectedHairColor}
            eyesId={profile.selectedEyes}
            mouthId={profile.selectedMouth}
            earringId={profile.selectedEarring}
            hatId={profile.selectedHat}
            size={avatarSize}
            facing={facing}
            animated
          />
        </div>
      </div>

      {/* Physical Stepped Pedestal Block */}
      <div className="w-full relative z-10">
        {/* Beveled Metallic Top Cap */}
        <div
          className={`h-3 sm:h-3.5 mx-0.5 rounded-t-lg border-t border-x ${theme.capBg} relative overflow-hidden`}
        >
          <div className="absolute inset-x-2 top-0 h-[1px] bg-white/85" />
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-slate-950/35" />
        </div>

        {/* Pedestal Front Body */}
        <div
          className={`relative overflow-hidden rounded-b-xl rounded-t-[3px] border-x border-b px-1.5 sm:px-2.5 pt-2.5 pb-2 sm:pt-3 sm:pb-2.5 flex flex-col items-center justify-between transition-colors ${
            theme.pedestalBg
          } ${theme.pedestalHeight} ${
            entry.isSelf ? 'ring-2 ring-sky-400/85' : 'group-hover:brightness-110'
          }`}
        >
          {/* Inner subtle top inset highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-0 h-[1px] bg-white/15"
          />

          {/* Specular Metallic Shimmer Sweep */}
          <div
            aria-hidden="true"
            className={`${
              isFirst ? 'podium-shimmer' : 'podium-shimmer-soft'
            } pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent ${
              theme.rimAccent
            } to-transparent`}
            style={
              isFirst
                ? undefined
                : { animationDelay: isSecond ? '1.6s' : '3.2s' }
            }
          />

          {/* Engraved Pedestal Numeral Watermark */}
          <span
            aria-hidden="true"
            className={`pointer-events-none select-none absolute -bottom-3 right-1.5 font-display text-5xl sm:text-6xl font-black leading-none ${theme.watermark}`}
          >
            {slotRank}
          </span>

          {/* Player Name & Self/VIP Tag */}
          <div className="relative z-10 w-full min-w-0">
            <div className="flex items-center justify-center gap-1 min-w-0">
              <span
                className={`font-display text-[11px] sm:text-xs font-extrabold truncate leading-tight ${
                  entry.isSelf ? 'text-sky-200' : 'text-white'
                }`}
              >
                {entry.nick}
              </span>
              {entry.vipLevel > 0 && (
                <span className="hidden sm:inline-flex shrink-0">
                  <VipBadge vipLevel={entry.vipLevel} size="xs" />
                </span>
              )}
            </div>

            {entry.isSelf && (
              <div className="mt-0.5">
                <span className="inline-block px-1.5 py-0.2 rounded bg-sky-400 text-slate-950 text-[8px] font-black uppercase">
                  Você
                </span>
              </div>
            )}
          </div>

          {/* PDL + Live Delta */}
          <div className="relative z-10 my-1 leading-tight font-mono-num">
            <div className={`text-xs sm:text-sm font-black ${theme.pdlText}`}>
              {entry.rankPoints.toLocaleString('pt-BR')}
              <span className="text-[9px] sm:text-[10px] font-bold opacity-75 ml-0.5">
                PDL
              </span>
            </div>

            {entry.lastDelta !== 0 && (
              <div
                className={`inline-flex items-center justify-center gap-0.5 text-[9px] sm:text-[10px] font-extrabold ${
                  entry.lastDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {entry.lastDelta > 0 ? (
                  <TrendingUp className="w-2.5 h-2.5" />
                ) : (
                  <TrendingDown className="w-2.5 h-2.5" />
                )}
                <span>
                  {entry.lastDelta > 0 ? `+${entry.lastDelta}` : entry.lastDelta}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Prestige Row: Official Champion Emblem + Champion Count */}
          <div className="relative z-10 flex items-center justify-center gap-1 text-[9px] sm:text-[10px] font-mono-num font-bold">
            <RankBadge
              rankPoints={GLOBAL_TOP100_MIN_POINTS}
              size={isFirst ? 22 : 18}
              showTitle={false}
            />
            <span className={`inline-flex items-center gap-0.5 truncate ${theme.crestText}`}>
              <span>{entry.championCount}×</span>
              <span className="hidden sm:inline">Campeão</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
});

export const GlobalPodiumStage = memo(function GlobalPodiumStage({
  entries,
  onSelect,
}: GlobalPodiumStageProps) {
  const [isWide, setIsWide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Stable timestamp aligned with the active Monday-00:00 weekly rotation index
  const weekBucketMs = useMemo(() => Date.now(), []);

  const [secondEntry, firstEntry, thirdEntry] = entries;

  const secondProfile = useMemo(
    () => resolveLeaderboardEntryProfile(secondEntry, weekBucketMs),
    [secondEntry, weekBucketMs]
  );
  const firstProfile = useMemo(
    () => resolveLeaderboardEntryProfile(firstEntry, weekBucketMs),
    [firstEntry, weekBucketMs]
  );
  const thirdProfile = useMemo(
    () => resolveLeaderboardEntryProfile(thirdEntry, weekBucketMs),
    [thirdEntry, weekBucketMs]
  );

  return (
    <section
      aria-label="Pódio dos 3 melhores jogadores globais"
      className="podium-stage relative rounded-2xl border border-amber-400/38 bg-gradient-to-b from-[#102348] via-[#09152e] to-[#050b18] overflow-hidden px-2 sm:px-4 pt-3 pb-3.5 shadow-[0_16px_38px_rgba(2,6,23,0.68)]"
    >
      {/* Arena Ambient Overhead Radial Glow (zero-blur for 60fps mobile compositing) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-80 sm:w-[30rem] h-44 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(251, 191, 36, 0.22) 0%, rgba(251, 191, 36, 0.06) 46%, transparent 74%)',
        }}
      />

      {/* Optimized 2D Canvas Confetti Layer (bursts + continuous celebratory rain) */}
      <PodiumConfettiCanvas />

      {/* Subtle Arena Stage Horizon Floor & Dais Trim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#030712] via-[#071124]/85 to-transparent border-t border-amber-400/14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 sm:inset-x-10 bottom-2 h-1.5 rounded-full bg-gradient-to-r from-transparent via-amber-400/28 to-transparent"
      />

      {/* Stage Header Crest */}
      <div className="relative z-10 flex items-center justify-center gap-2 mb-2 sm:mb-3">
        <span className="h-[1px] w-8 sm:w-16 bg-gradient-to-r from-transparent via-amber-400/55 to-amber-300/80" />
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#071228]/80 border border-amber-400/32 font-display text-[10px] sm:text-xs font-black tracking-[0.16em] uppercase text-amber-200">
          <Crown className="w-3 h-3 text-amber-400" />
          <span>Pódio dos Campeões</span>
        </span>
        <span className="h-[1px] w-8 sm:w-16 bg-gradient-to-l from-transparent via-amber-400/55 to-amber-300/80" />
      </div>

      {/* 3-Tier Championship Podium Grid: #2 Left · #1 Center · #3 Right */}
      <div className="relative z-10 grid grid-cols-3 items-end gap-1.5 sm:gap-3.5 max-w-2xl mx-auto pt-1">
        <PodiumSlot
          slotRank={2}
          entry={secondEntry}
          profile={secondProfile}
          isWide={isWide}
          onSelect={onSelect}
        />
        <PodiumSlot
          slotRank={1}
          entry={firstEntry}
          profile={firstProfile}
          isWide={isWide}
          onSelect={onSelect}
        />
        <PodiumSlot
          slotRank={3}
          entry={thirdEntry}
          profile={thirdProfile}
          isWide={isWide}
          onSelect={onSelect}
        />
      </div>
    </section>
  );
});
