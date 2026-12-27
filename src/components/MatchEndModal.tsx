import {
  Gem,
  Home,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Video,
} from './Icons';
import { useEffect, useState } from 'react';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  DIAMOND_SKIN_BONUS_ATTRIBUTES,
  GOLD_SKIN_BONUS_ATTRIBUTES,
  getTotalPearlsCount,
} from '../game/attributes';
import { ARENA_MAP, PET_MAP, PET_PENDANT_MAP, WEAPON_MAP, getLevelInfo } from '../game/data';
import { getRankFromPoints } from '../game/ranks';
import { sound } from '../game/sound';
import { MatchSummary } from '../game/types';
import { PetPreview, WeaponPreview } from './CharacterAvatar';
import { GoldCoinIcon, VipBadge, WDiamondIcon } from './CurrencyBadges';
import { AttributePearlIcon, GachaKeyIcon } from './GameIcons';
import { LevelBadge } from './LevelBadge';
import { MatchEndDiorama } from './MatchEndDiorama';
import { RankBadge } from './RankBadge';

interface MatchEndModalProps {
  summary: MatchSummary;
  vipLevel?: number;
  rematchStatus?: {
    votes: number;
    needed: number;
    opponentVoted: boolean;
    localVoted: boolean;
  };
  isOnlineBotFill?: boolean;
  opponentLeft?: boolean;
  onReplay: () => void;
  onReplayKillCam?: () => void;
  onExitMenu: () => void;
}

export function MatchEndModal({
  summary,
  vipLevel = 0,
  rematchStatus,
  isOnlineBotFill = false,
  opponentLeft = false,
  onReplay,
  onReplayKillCam,
  onExitMenu,
}: MatchEndModalProps) {
  const isTrainingMode = summary.mode === 'training';
  const isOnlineMode = summary.mode === 'duel_online';
  const mySide = summary.localSide ?? 'left';

  const isVictory = isTrainingMode
    ? summary.hits > 0
    : summary.mode === 'duel_local'
    ? true
    : summary.winner === mySide;

  const accuracy = Math.min(
    100,
    Math.round((summary.hits / Math.max(1, summary.totalShots)) * 100)
  );

  const headline = isTrainingMode
    ? 'Treino Concluído!'
    : summary.mode === 'duel_local'
    ? `${summary.winnerLabel} Venceu!`
    : isVictory
    ? 'Vitória!'
    : 'Derrota';

  const arenaName = summary.arenaId ? ARENA_MAP[summary.arenaId]?.name : null;

  const isRankedMatch = Boolean(summary.isRanked && summary.rankPointsAfter !== undefined);
  const rankAfter = isRankedMatch ? getRankFromPoints(summary.rankPointsAfter!) : null;
  const rankDelta = summary.rankDelta ?? 0;

  // XP level progression calculation (pre-match -> post-match)
  const xpAfter = summary.xpAfter ?? summary.xpEarned;
  const xpBefore = summary.xpBefore ?? Math.max(0, xpAfter - summary.xpEarned);
  const levelBefore = getLevelInfo(xpBefore);
  const levelAfter = getLevelInfo(xpAfter);
  const leveledUp = levelAfter.level > levelBefore.level;

  // Smooth count-up animation for Gold Coins & XP obtained
  const [animProgress, setAnimProgress] = useState(0);
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 680;
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - raw, 3);
      setAnimProgress(eased);
      if (raw < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [summary]);

  const displayedCoins = Math.round(summary.coinsEarned * animProgress);
  const displayedXp = Math.round(summary.xpEarned * animProgress);
  const displayedXpRatio = leveledUp
    ? animProgress < 0.45
      ? levelBefore.progressPct / 100 + (1 - levelBefore.progressPct / 100) * (animProgress / 0.45)
      : (levelAfter.progressPct / 100) * ((animProgress - 0.45) / 0.55)
    : levelBefore.progressPct / 100 +
      ((levelAfter.progressPct - levelBefore.progressPct) / 100) * animProgress;

  const replayLabel = isRankedMatch
    ? 'Nova Ranqueada'
    : isOnlineMode
    ? rematchStatus?.localVoted
      ? `Aguardando rival (${rematchStatus.votes}/${rematchStatus.needed})...`
      : rematchStatus?.opponentVoted
      ? 'Aceitar Revanche!'
      : 'Pedir Revanche'
    : isOnlineBotFill
    ? 'Nova Partida Online'
    : 'Jogar Novamente';

  const canReplayKillCam = Boolean(summary.hasKillCam && onReplayKillCam && !isTrainingMode);

  const hasKeys = (summary.keysEarned ?? 0) > 0;
  const hasPearls = Boolean(
    summary.pearlsEarned && getTotalPearlsCount(summary.pearlsEarned) > 0
  );

  return (
    <div
      className="fixed inset-0 z-50 h-[var(--app-vh,100dvh)] max-h-[var(--app-vh,100dvh)] flex items-center justify-center bg-[#030712]/84 backdrop-blur-md p-2 sm:p-3 px-safe overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={headline}
    >
      <div className="tab-panel-enter w-full max-w-5xl h-full max-h-[min(520px,calc(var(--app-vh,100dvh)-0.75rem))] rpg-modal-shell text-slate-100 rounded-2xl overflow-hidden flex flex-col">
        {/* Zero-Scroll 2-Column Landscape Layout (Diorama Left · Rewards, Stats & Actions Right) */}
        <div className="flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.18fr)] apk-matchend-split gap-2 p-2 sm:p-3 overflow-hidden">
          {/* LEFT COLUMN: Full-Height Animated Victory / Defeat Diorama + Headline */}
          <section className="relative shrink-0 h-[148px] sm:h-full sm:min-h-0 rounded-xl border border-sky-400/20 bg-[#071022] overflow-hidden flex flex-col">
            <MatchEndDiorama
              summary={summary}
              isVictory={isVictory}
              className="flex-1 min-h-0 h-full"
            />

            {/* Top Arena & Result Badges */}
            <div className="pointer-events-none absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 text-[11px]">
              <div className="px-2 py-0.5 rounded-lg bg-[#040a18]/78 backdrop-blur-sm border border-white/10 text-slate-200 font-semibold flex items-center gap-1.5 truncate">
                <span className="truncate">{arenaName ?? 'Arena'}</span>
                {summary.teamSize && summary.teamSize > 1 && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="font-mono-num text-amber-300 font-bold">
                      {summary.teamSize}x{summary.teamSize}
                    </span>
                  </>
                )}
                {isRankedMatch && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="text-sky-300 font-bold">Ranqueada</span>
                  </>
                )}
              </div>

              {summary.isNewBestStreak && (
                <div className="px-2 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400/45 backdrop-blur-sm text-amber-200 font-bold flex items-center gap-1 shrink-0">
                  <Trophy className="w-3 h-3 text-amber-300" />
                  Recorde!
                </div>
              )}
            </div>

            {/* Bottom Headline Strip inside Hero Card */}
            <div className="shrink-0 px-3 py-1.5 bg-[#081226]/95 border-t border-sky-400/15 text-center">
              <h2
                className={`font-display text-xl sm:text-2xl font-extrabold tracking-tight leading-none ${
                  isVictory
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300'
                    : 'text-rose-200'
                }`}
              >
                {headline}
              </h2>

              {(summary.mode === 'duel_ai' || isOnlineMode || summary.isRanked) && (
                <p className="text-[11px] text-slate-400 mt-1 font-mono-num flex items-center justify-center gap-1.5 truncate">
                  <span>{summary.teamSize && summary.teamSize > 1 ? 'Rivais:' : 'Oponente:'}</span>
                  {summary.opponentRankPoints !== undefined && (
                    <RankBadge rankPoints={summary.opponentRankPoints} size={16} />
                  )}
                  <span className="font-semibold text-white truncate">{summary.opponentNick}</span>
                  {(!summary.teamSize || summary.teamSize === 1) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">Nv. {summary.opponentLevel}</span>
                    </>
                  )}
                </p>
              )}
            </div>
          </section>

          {/* RIGHT COLUMN: Compact Rewards + Drops + Stats + Pinned Always-Visible Buttons */}
          <section className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden">
            {/* Scroll-safe interior ONLY if extreme bonus stack occurs; zero scroll in normal matches */}
            <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 overflow-y-auto apk-thin-scroll pr-0.5">
              {/* Rewards Strip: Ouros Obtidos & XP Progress */}
              <div className="grid grid-cols-2 gap-2">
                {/* Ouros Obtidos */}
                <div className="p-2.5 rounded-xl bg-[#0f1d36] border border-amber-400/22 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-400/25 flex items-center justify-center shrink-0">
                      <GoldCoinIcon size={22} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-medium text-slate-400 truncate">
                        Ouros obtidos
                      </div>
                      <div className="font-mono-num text-lg sm:text-xl font-extrabold text-amber-300 leading-tight">
                        +{displayedCoins}
                      </div>
                    </div>
                  </div>
                  {vipLevel > 0 && (
                    <div className="shrink-0 flex flex-col items-end gap-0.5">
                      <VipBadge vipLevel={vipLevel} size="xs" />
                      <span className="text-[9px] text-amber-200/80 font-semibold">Bônus</span>
                    </div>
                  )}
                </div>

                {/* Experiência (XP) & Level Bar */}
                <div className="p-2.5 rounded-xl bg-[#0f1d36] border border-sky-400/22 flex flex-col justify-between gap-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-medium text-slate-400 truncate">
                        Experiência
                      </div>
                      <div className="font-mono-num text-lg sm:text-xl font-extrabold text-sky-300 leading-tight">
                        +{displayedXp} XP
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-right shrink-0">
                      <div className="leading-tight">
                        <div className="font-mono-num text-[11px] font-bold text-white">
                          Nv. {levelAfter.level}
                        </div>
                        <div className="text-[9.5px] text-slate-400 max-w-[74px] truncate">
                          {levelAfter.rankTitle}
                        </div>
                      </div>
                      <LevelBadge level={levelAfter.level} size={26} animated />
                    </div>
                  </div>

                  <div>
                    <div className="h-1.5 rounded-full bg-[#071022] border border-white/10 overflow-hidden">
                      <div
                        className={`h-full origin-left transition-transform duration-150 ${
                          leveledUp
                            ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400'
                            : 'bg-gradient-to-r from-sky-500 to-cyan-300'
                        }`}
                        style={{
                          transform: `scaleX(${Math.max(0.03, Math.min(1, displayedXpRatio))})`,
                        }}
                      />
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[9.5px] font-mono-num">
                      {leveledUp ? (
                        <span className="text-amber-300 font-bold inline-flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" />
                          Nv. {levelAfter.level}!
                        </span>
                      ) : (
                        <span className="text-slate-400">Nível</span>
                      )}
                      <span className="text-slate-300">
                        {levelAfter.currentLevelXp}/{levelAfter.nextLevelXp} XP
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact Bonus Drops Row (Keys + Pearls) */}
              {(hasKeys || hasPearls) && (
                <div className="p-2 rounded-xl bg-[#0c1a33] border border-amber-400/28 flex flex-wrap items-center justify-between gap-2">
                  {hasKeys && (
                    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/14 border border-amber-400/35">
                      <GachaKeyIcon size={16} />
                      <span className="text-[11px] font-extrabold text-amber-200">
                        +{summary.keysEarned} Chave de Baú
                      </span>
                    </div>
                  )}
                  {hasPearls && summary.pearlsEarned && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CHARACTER_ATTRIBUTE_DEFS.map((def) => {
                        const count = summary.pearlsEarned?.[def.id] ?? 0;
                        if (count <= 0) return null;
                        return (
                          <div
                            key={def.id}
                            className={`px-2 py-1 rounded-lg border ${def.borderClass} bg-[#071022] flex items-center gap-1`}
                          >
                            <AttributePearlIcon attributeId={def.id} size={15} />
                            <span className={`text-[10.5px] font-bold ${def.textClass}`}>
                              {def.name}
                            </span>
                            <span className="font-mono-num text-[10.5px] font-extrabold text-white">
                              +{count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Diamond-Encrusted Weapon Skin Unlock Celebration (1,000 Kills Mastery!) */}
              {summary.diamondSkinJustUnlocked && (
                <div className="p-2 rounded-xl bg-gradient-to-r from-cyan-500/24 via-sky-400/18 to-indigo-500/24 border border-cyan-300/65 flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-lg bg-[#071022] border border-cyan-300/60 flex items-center justify-center shrink-0">
                    <WeaponPreview
                      weaponKind={summary.diamondSkinJustUnlocked}
                      weaponSkin="diamond"
                      size={40}
                    />
                  </div>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-200 flex items-center gap-1">
                      <Gem className="w-3 h-3" />
                      Camuflagem Diamante Desbloqueada!
                    </div>
                    <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                      {WEAPON_MAP[summary.diamondSkinJustUnlocked]?.name ?? 'Arma'} — Diamante (1.000 Kills)
                    </div>
                    <div className="text-[10px] font-mono-num font-bold text-cyan-100 truncate">
                      +{DIAMOND_SKIN_BONUS_ATTRIBUTES.attack} Atq · +
                      {DIAMOND_SKIN_BONUS_ATTRIBUTES.damage} Dano · +
                      {DIAMOND_SKIN_BONUS_ATTRIBUTES.aim} Energia
                    </div>
                  </div>
                </div>
              )}

              {/* Golden Weapon Skin Unlock Celebration (500 Kills Mastery!) */}
              {summary.goldenSkinJustUnlocked && (
                <div className="p-2 rounded-xl bg-gradient-to-r from-amber-500/22 via-yellow-400/16 to-amber-500/22 border border-amber-300/60 flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-lg bg-[#071022] border border-amber-300/55 flex items-center justify-center shrink-0">
                    <WeaponPreview
                      weaponKind={summary.goldenSkinJustUnlocked}
                      weaponSkin="gold"
                      size={40}
                    />
                  </div>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Skin de Ouro Desbloqueada!
                    </div>
                    <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                      {WEAPON_MAP[summary.goldenSkinJustUnlocked]?.name ?? 'Arma'} — Ouro
                    </div>
                    <div className="text-[10px] font-mono-num font-bold text-amber-200 truncate">
                      +{GOLD_SKIN_BONUS_ATTRIBUTES.attack} Atq · +
                      {GOLD_SKIN_BONUS_ATTRIBUTES.damage} Dano · +{GOLD_SKIN_BONUS_ATTRIBUTES.aim}{' '}
                      Energia
                    </div>
                  </div>
                </div>
              )}

              {/* Pet Collar Pendant Unlock Celebration (100/200/300/400/500 Matches!) */}
              {summary.petPendantJustUnlocked && (() => {
                const unlock = summary.petPendantJustUnlocked;
                const petDef = PET_MAP[unlock.petId];
                const pendantDef = PET_PENDANT_MAP[unlock.pendantId];
                return (
                  <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500/22 via-amber-400/14 to-sky-500/22 border border-emerald-300/55 flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-lg bg-[#071022] border border-emerald-300/50 flex items-center justify-center shrink-0 overflow-hidden">
                      <PetPreview
                        petId={unlock.petId}
                        pendant={unlock.pendantId}
                        size={40}
                        animated={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Novo Pingente de Coleira!
                      </div>
                      <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                        {petDef?.name ?? 'Pet'} — {pendantDef?.name ?? unlock.pendantId}
                      </div>
                      <div className="text-[10px] font-mono-num font-bold text-amber-200 truncate">
                        {unlock.matches} partidas completadas com este pet!
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Compact Ranked Division Progression */}
              {isRankedMatch && rankAfter && (
                <div
                  className={`p-2 rounded-xl border flex items-center gap-2.5 ${rankAfter.tier.badgeBg} ${rankAfter.tier.badgeBorder}`}
                >
                  <div className="shrink-0 w-10 h-10 rounded-lg bg-[#071022]/90 border border-sky-400/20 flex items-center justify-center">
                    <RankBadge rankPoints={rankAfter.points} size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 leading-tight">
                      <span
                        className={`font-display text-sm font-extrabold truncate ${rankAfter.tier.textColor}`}
                      >
                        {rankAfter.fullName}
                        {summary.rankPromoted ? ' · Subiu!' : summary.rankDemoted ? ' · Caiu' : ''}
                      </span>
                      <span
                        className={`font-mono-num text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${
                          rankDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {rankDelta >= 0 ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5" />
                        )}
                        {rankDelta >= 0 ? `+${rankDelta}` : rankDelta} PDL
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#071022]/85 border border-white/10 overflow-hidden">
                        <div
                          className="h-full transition-transform origin-left duration-300"
                          style={{
                            backgroundColor: rankAfter.tier.accentColor,
                            transform: `scaleX(${Math.max(0.04, rankAfter.progressPct / 100)})`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-mono-num text-slate-300 shrink-0">
                        {rankAfter.isMaxDivision
                          ? `${rankAfter.divisionPoints} PDL`
                          : `${rankAfter.divisionPoints}/100`}
                      </span>
                      <span className="hidden md:inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-sky-300 shrink-0">
                        <WDiamondIcon size={10} />
                        Temp.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Compact Estatísticas da Partida */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[11px] font-semibold text-slate-400">
                    Estatísticas da partida
                  </h3>
                  {!isTrainingMode && (
                    <span className="text-[11px] font-mono-num text-slate-400">
                      {summary.hits}/{summary.totalShots} acertos
                    </span>
                  )}
                </div>

                <div
                  className={`grid gap-1.5 text-center ${
                    isTrainingMode ? 'grid-cols-3' : 'grid-cols-4'
                  }`}
                >
                  {isTrainingMode ? (
                    <>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-white leading-tight">
                          {summary.hits}/{summary.totalShots}
                        </div>
                        <div className="text-[10px] text-slate-400">Acertos</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-white leading-tight">
                          {summary.bestStreak}
                        </div>
                        <div className="text-[10px] text-slate-400">Melhor seq.</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-white leading-tight">
                          {summary.headshots}
                        </div>
                        <div className="text-[10px] text-slate-400">Headshots</div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-white leading-tight">
                          {summary.kills}/{summary.deaths}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">Kills/Mortes</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-amber-300 leading-tight">
                          {summary.headshots}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">Headshots</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-emerald-300 leading-tight">
                          {accuracy}%
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">Precisão</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0f1d36] border border-sky-400/15">
                        <div className="font-mono-num text-base font-bold text-sky-300 leading-tight">
                          {summary.longestHitMeters}m
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">Distância</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Pinned Always-Visible Action Buttons */}
            <div className="shrink-0 flex items-center gap-2 pt-0.5">
              {(!isOnlineMode || !opponentLeft || isRankedMatch) && (
                <button
                  type="button"
                  disabled={isOnlineMode && !isRankedMatch && Boolean(rematchStatus?.localVoted)}
                  onClick={() => {
                    sound.playClick();
                    onReplay();
                  }}
                  className="tab-btn-interactive flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shadow-lg"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span className="truncate">{replayLabel}</span>
                </button>
              )}

              {canReplayKillCam && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onReplayKillCam?.();
                  }}
                  className="tab-btn-interactive min-h-[42px] px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Video className="w-4 h-4 text-amber-300 shrink-0" />
                  KillCam
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onExitMenu();
                }}
                className="tab-btn-interactive min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/20 text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Home className="w-4 h-4 shrink-0" />
                Menu
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
