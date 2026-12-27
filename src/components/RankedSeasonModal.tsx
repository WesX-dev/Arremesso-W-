import { Check, Lock } from './Icons';
import { useEffect, useState } from 'react';
import {
  RANK_SEASON_W_REWARDS,
  RANK_TIERS,
  SEASON_DURATION_DAYS,
  formatSeasonCountdown,
  getCurrentRankedSeason,
  getPointsForRank,
  getRankFromPoints,
  getSeasonWRewardForPoints,
} from '../game/ranks';
import { RANK_REWARD_BY_TIER, isRankRewardUnlocked } from '../game/rankRewards';
import { sound } from '../game/sound';
import {
  CharacterId,
  ProfileAvatarId,
  ProfileFrameId,
  TitleId,
  WeaponKind,
} from '../game/types';
import { FramedAvatar, TitleCrestBadge, WDiamondIcon } from './CurrencyBadges';
import {
  GiftBoxIcon,
  MobileBackArrowIcon,
  RankedTrophyIcon,
  SeasonScrollIcon,
} from './GameIcons';
import { RankBadge } from './RankBadge';

export interface SeasonClaimPayload {
  endedSeasonNumber: number;
  nextSeasonNumber: number;
  finalRankPoints: number;
  rewardW: number;
}

interface RankedSeasonModalProps {
  open: boolean;
  mode: 'info' | 'claim';
  rankPoints: number;
  peakRankPoints: number;
  rankedMatches: number;
  selectedAvatarId: ProfileAvatarId;
  selectedCharacter: CharacterId;
  selectedWeapon: WeaponKind;
  selectedFrame: ProfileFrameId;
  selectedTitle: TitleId;
  unlockedFrames: ProfileFrameId[];
  claimedTitles: Exclude<TitleId, ''>[];
  claimPayload?: SeasonClaimPayload | null;
  onEquipFrame?: (frame: ProfileFrameId) => void;
  onEquipTitle?: (titleId: TitleId) => void;
  onClaimSeason?: () => void;
  onOpenGlobalLeaderboard?: () => void;
  onClose: () => void;
}

export function RankedSeasonModal({
  open,
  mode,
  rankPoints,
  peakRankPoints,
  rankedMatches,
  selectedAvatarId,
  selectedCharacter,
  selectedWeapon,
  selectedFrame,
  selectedTitle,
  unlockedFrames,
  claimedTitles,
  claimPayload,
  onEquipFrame,
  onEquipTitle,
  onClaimSeason,
  onOpenGlobalLeaderboard,
  onClose,
}: RankedSeasonModalProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open || mode === 'claim') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mode, onClose]);

  if (!open) return null;

  const season = getCurrentRankedSeason(nowMs);
  const currentRank = getRankFromPoints(rankPoints);
  const estimatedRewardW = getSeasonWRewardForPoints(rankPoints);
  const isQualified = rankedMatches > 0 || rankPoints > 0;
  const effectivePeak = Math.max(rankPoints, peakRankPoints);

  if (mode === 'claim' && claimPayload) {
    const finalRank = getRankFromPoints(claimPayload.finalRankPoints);
    const tierReward = RANK_REWARD_BY_TIER[finalRank.tier.id];
    return (
      <div
        className="fixed inset-0 z-50 h-[var(--app-vh,100dvh)] flex items-center justify-center bg-[#030712]/88 backdrop-blur-md p-4"
        role="dialog"
        aria-modal="true"
        aria-label={`Fim da Temporada ${claimPayload.endedSeasonNumber}`}
      >
        <div className="tab-panel-enter w-full max-w-md rounded-2xl border border-sky-400/25 bg-[#0a1428] overflow-hidden shadow-2xl text-slate-100">
          <div className="px-5 pt-5 pb-4 text-center bg-gradient-to-b from-[#11264f] via-[#0c1a36] to-[#0a1428] border-b border-sky-400/18">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-2">
              <RankedTrophyIcon size={18} />
              <span>Temporada {claimPayload.endedSeasonNumber} Encerrada</span>
            </div>
            <div className="mx-auto w-20 h-20 rounded-2xl bg-[#071022] border border-sky-400/28 flex items-center justify-center mb-2">
              <RankBadge rankPoints={finalRank.points} size={66} />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              {finalRank.fullName}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              O elo foi reiniciado para a Temporada {claimPayload.nextSeasonNumber} (ciclo de{' '}
              {SEASON_DURATION_DAYS} dias).
            </p>
          </div>

          <div className="p-5 space-y-4">
            <div className="rounded-2xl rpg-tile p-4 text-center">
              <div className="text-xs font-bold text-sky-300">
                Recompensa de Fim de Temporada
              </div>
              <div className="mt-2 flex items-center justify-center gap-2">
                <WDiamondIcon size={30} />
                <span className="font-mono-num text-3xl font-black text-white">
                  +{claimPayload.rewardW}
                </span>
                <span className="text-sm font-extrabold text-sky-300">Moedas W</span>
              </div>
              {tierReward && claimPayload.rewardW > 0 && (
                <div className="mt-3.5 pt-3.5 border-t border-sky-400/15 flex flex-col items-center gap-2.5">
                  <div className="text-[11px] font-semibold text-slate-400">
                    Título e Moldura do seu Elo Garantidos
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <FramedAvatar
                      avatarId={selectedAvatarId}
                      characterId={selectedCharacter}
                      weaponKind={selectedWeapon}
                      frameId={tierReward.frameId}
                      size={56}
                      animated
                    />
                    <TitleCrestBadge titleId={tierReward.titleId} size="sm" />
                  </div>
                </div>
              )}
              {claimPayload.rewardW === 0 && (
                <p className="text-xs text-slate-400 mt-2">
                  Jogue pelo menos 1 partida ranqueada na nova temporada para garantir Moedas W,
                  título e moldura!
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playVictory();
                onClaimSeason?.();
              }}
              className="tab-btn-interactive w-full min-h-[48px] px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-display font-extrabold text-sm shadow-lg flex items-center justify-center gap-2"
            >
              <GiftBoxIcon size={19} />
              {claimPayload.rewardW > 0
                ? `Resgatar +${claimPayload.rewardW} W e Iniciar Temp. ${claimPayload.nextSeasonNumber}`
                : `Iniciar Temporada ${claimPayload.nextSeasonNumber}`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Temporada Ranqueada ${season.seasonNumber}`}
    >
      {/* Unified Slim Top Bar */}
      <header className="shrink-0 border-b border-sky-400/16 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-xs font-bold text-slate-100 flex items-center gap-1.5 shrink-0"
          >
            <MobileBackArrowIcon size={16} />
            <span>Voltar</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <SeasonScrollIcon size={18} />
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Temporada {season.seasonNumber}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenGlobalLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenGlobalLeaderboard();
                }}
                className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/32 border border-amber-400/50 text-amber-100 text-[11px] font-extrabold flex items-center gap-1"
              >
                <RankedTrophyIcon size={14} />
                <span>Top 100</span>
              </button>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0b1830] border border-sky-400/25 font-mono-num text-xs font-extrabold text-sky-300">
              <WDiamondIcon size={13} />+{estimatedRewardW} W
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-2.5 flex flex-col gap-2.5 overflow-hidden pb-safe">
        {/* Compact Season Summary Banner */}
        <div className="shrink-0 rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#0f244a] via-[#0c1b39] to-[#191d48] text-white px-3.5 py-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#071022]/85 border border-sky-400/28 flex items-center justify-center shrink-0">
                <RankBadge rankPoints={currentRank.points} size={36} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-sky-300">Seu Elo Atual</div>
                <div className="font-display text-base sm:text-lg font-extrabold truncate leading-tight">
                  {currentRank.fullName}
                </div>
                <div className="text-[11px] text-slate-300 font-mono-num truncate">
                  {isQualified
                    ? `Pico: ${effectivePeak} PDL · Qualificado`
                    : 'Jogue 1 ranqueada para qualificar'}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] font-semibold text-amber-300">Encerra em</div>
              <div className="font-mono-num text-sm sm:text-base font-black text-white leading-tight">
                {formatSeasonCountdown(season.remainingMs)}
              </div>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[#071022]/80 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-blue-400 to-amber-300 transition-transform origin-left duration-500"
              style={{ transform: `scaleX(${Math.max(0.03, season.progressPct / 100)})` }}
            />
          </div>
        </div>

        {/* Clean Multi-Column Grid of All 10 Elos (Never Stretched!) */}
        <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 content-start">
            {RANK_TIERS.map((tier, idx) => {
              const isCurrent = tier.id === currentRank.tier.id;
              const samplePts = getPointsForRank(idx, 4);
              const rewardW = RANK_SEASON_W_REWARDS[tier.id];
              const rewardDef = RANK_REWARD_BY_TIER[tier.id];
              const unlockedByRank = isRankRewardUnlocked(tier.id, effectivePeak, rankedMatches);
              const frameOwned = unlockedByRank || unlockedFrames.includes(rewardDef.frameId);
              const titleOwned = unlockedByRank || claimedTitles.includes(rewardDef.titleId);
              const frameEquipped = selectedFrame === rewardDef.frameId;
              const titleEquipped = selectedTitle === rewardDef.titleId;

              return (
                <div
                  key={tier.id}
                  className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                    isCurrent
                      ? `${tier.badgeBg} ${tier.badgeBorder} ring-1 ring-sky-400/55`
                      : unlockedByRank
                      ? 'rpg-tile !border-emerald-400/32'
                      : 'bg-[#091326] border-sky-400/14 opacity-90'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#071022]/85 border border-sky-400/20 flex items-center justify-center shrink-0">
                      <RankBadge rankPoints={samplePts} size={28} animated />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-xs sm:text-sm font-display font-extrabold truncate ${tier.textColor}`}>
                        {tier.name}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono-num text-slate-400">
                        <span>
                          {rewardDef.minRankPoints === 0
                            ? '1 jogo'
                            : `${rewardDef.minRankPoints} PDL`}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5 font-extrabold text-sky-300">
                          <WDiamondIcon size={10} />+{rewardW} W
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-1.5 py-1">
                    <FramedAvatar
                      avatarId={selectedAvatarId}
                      characterId={selectedCharacter}
                      weaponKind={selectedWeapon}
                      frameId={rewardDef.frameId}
                      size={46}
                      animated
                    />
                    <TitleCrestBadge titleId={rewardDef.titleId} size="sm" />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {titleOwned && onEquipTitle ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onEquipTitle(titleEquipped ? '' : rewardDef.titleId);
                        }}
                        className={`tab-btn-interactive min-h-[30px] text-[10px] font-bold px-1.5 rounded-lg inline-flex items-center justify-center gap-0.5 whitespace-nowrap ${
                          titleEquipped
                            ? 'bg-emerald-600 text-white'
                            : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100'
                        }`}
                      >
                        {titleEquipped && <Check className="w-3 h-3" />}
                        {titleEquipped ? 'Ativo' : 'Título'}
                      </button>
                    ) : (
                      <span className="min-h-[30px] rounded-lg bg-black/30 inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-500">
                        <Lock className="w-2.5 h-2.5" />
                        Título
                      </span>
                    )}

                    {frameOwned && onEquipFrame ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onEquipFrame(rewardDef.frameId);
                        }}
                        className={`tab-btn-interactive min-h-[30px] text-[10px] font-bold px-1.5 rounded-lg inline-flex items-center justify-center gap-0.5 whitespace-nowrap ${
                          frameEquipped
                            ? 'bg-emerald-600 text-white'
                            : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100'
                        }`}
                      >
                        {frameEquipped && <Check className="w-3 h-3" />}
                        {frameEquipped ? 'Ativa' : 'Moldura'}
                      </button>
                    ) : (
                      <span className="min-h-[30px] rounded-lg bg-black/30 inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-500">
                        <Lock className="w-2.5 h-2.5" />
                        Moldura
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
