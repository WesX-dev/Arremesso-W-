import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Search, TrendingDown, TrendingUp, X } from './Icons';
import { getLevelInfo } from '../game/data';
import {
  GlobalLeaderboardEntry,
  createInitialLiveRankedBots,
  mergeGlobalTop100,
  resolveLeaderboardEntryProfile,
  stepLiveRankedBots,
} from '../game/globalLeaderboard';
import { multiplayer } from '../game/multiplayer';
import type { LiveRankedBotEntry, OnlinePlayerInfo } from '../game/multiplayerTypes';
import {
  GLOBAL_TOP100_MIN_POINTS,
  formatSeasonCountdown,
  getCurrentRankedSeason,
  getRankFromPoints,
} from '../game/ranks';
import { sound } from '../game/sound';
import type { PlayerProgress, PublicPlayerProfile } from '../game/types';
import { subscribeGlobalTopRealPlayers } from '../services/playerCloud';
import { VipBadge } from './CurrencyBadges';
import { MobileBackArrowIcon, RankedTrophyIcon } from './GameIcons';
import { GlobalPodiumStage } from './GlobalPodiumStage';
import { LevelBadge } from './LevelBadge';
import { RankBadge } from './RankBadge';

interface GlobalLeaderboardModalProps {
  open: boolean;
  progress: PlayerProgress;
  myUid?: string;
  isStealthAdmin?: boolean;
  onlinePlayers: OnlinePlayerInfo[];
  onInspectPlayer: (profile: PublicPlayerProfile) => void;
  onUnlockTopGlobalRewards?: (bestRank: 1 | 2 | 3) => void;
  onClose: () => void;
}

type LeaderboardFilter = 'all' | 'top10' | 'active';

const LeaderboardRow = memo(function LeaderboardRow({
  entry,
  onSelect,
}: {
  entry: GlobalLeaderboardEntry;
  onSelect: (entry: GlobalLeaderboardEntry) => void;
}) {
  const winRate =
    entry.rankedMatches > 0
      ? Math.round((entry.rankedWins / entry.rankedMatches) * 100)
      : 0;

  const isTop3 = entry.rank <= 3;
  const rankStyle =
    entry.rank === 1
      ? 'bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-slate-950 border-amber-200/80 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
      : entry.rank === 2
      ? 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 text-slate-950 border-white/70'
      : entry.rank === 3
      ? 'bg-gradient-to-br from-orange-300 via-amber-600 to-orange-800 text-white border-orange-300/60'
      : entry.rank <= 10
      ? 'bg-amber-500/16 text-amber-300 border-amber-400/35'
      : 'bg-[#071022] text-slate-300 border-sky-400/18';

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      style={{ contentVisibility: 'auto', containIntrinsicSize: '60px' }}
      className={`w-full text-left px-2.5 sm:px-3 py-2 rounded-xl border transition-colors flex items-center gap-2.5 ${
        entry.isSelf
          ? 'bg-gradient-to-r from-sky-500/22 via-indigo-500/18 to-[#0b1830] border-sky-400/70 ring-1 ring-sky-400/35'
          : isTop3
          ? 'bg-gradient-to-r from-amber-500/12 via-[#0d1c38] to-[#0a152c] border-amber-400/35 hover:border-amber-300/65'
          : 'bg-[#0a162d]/95 hover:bg-[#102243] border-sky-400/15 hover:border-sky-400/38'
      }`}
    >
      {/* Rank Position Badge */}
      <div
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border font-mono-num text-xs sm:text-sm font-black flex items-center justify-center shrink-0 ${rankStyle}`}
      >
        {entry.rank <= 3 ? `#${entry.rank}` : entry.rank}
      </div>

      {/* Cached Champion Rank Badge */}
      <div className="shrink-0">
        <RankBadge rankPoints={entry.rankPoints} size={28} />
      </div>

      {/* Player Identity */}
      <div className="min-w-0 flex-1 leading-tight">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`font-display text-xs sm:text-sm font-extrabold truncate ${
              entry.isSelf ? 'text-sky-200' : 'text-white'
            }`}
          >
            {entry.nick}
          </span>
          {entry.isSelf && (
            <span className="px-1.5 py-0.5 rounded bg-sky-400 text-slate-950 text-[9px] font-black uppercase shrink-0">
              Você
            </span>
          )}
          <VipBadge vipLevel={entry.vipLevel} size="xs" />
          {entry.inMatch && (
            <span
              className="hidden xs:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
              title="Em partida ranqueada"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[10px] font-mono-num text-slate-400">
          <span className="inline-flex items-center gap-1 text-slate-300">
            <LevelBadge level={entry.level} size={12} animated={false} />
            Nv.{entry.level}
          </span>
          <span className="inline-flex items-center gap-0.5 text-amber-300 font-bold">
            <Crown className="w-2.5 h-2.5 text-amber-400" />
            {entry.championCount}× Campeão
          </span>
          <span className="hidden sm:inline text-slate-400">
            {entry.rankedWins}V · {winRate}% WR
          </span>
        </div>
      </div>

      {/* PDL & Live Delta */}
      <div className="text-right shrink-0 font-mono-num">
        <div className="text-xs sm:text-sm font-black text-amber-200">
          {entry.rankPoints.toLocaleString('pt-BR')}
          <span className="text-[10px] font-bold text-amber-300/75 ml-1">PDL</span>
        </div>
        {entry.lastDelta !== 0 ? (
          <div
            className={`inline-flex items-center justify-end gap-0.5 text-[10px] font-extrabold ${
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
        ) : (
          <div className="text-[10px] text-slate-500">
            {entry.inMatch ? 'Jogando...' : 'Campeão I'}
          </div>
        )}
      </div>
    </button>
  );
});

export function GlobalLeaderboardModal({
  open,
  progress,
  myUid,
  isStealthAdmin = false,
  onlinePlayers,
  onInspectPlayer,
  onUnlockTopGlobalRewards,
  onClose,
}: GlobalLeaderboardModalProps) {
  const [liveBots, setLiveBots] = useState<LiveRankedBotEntry[]>(() => {
    const existing = multiplayer.getGlobalLeaderboardBots().bots;
    return existing.length > 0 ? existing : createInitialLiveRankedBots(Date.now());
  });
  const [firestorePlayers, setFirestorePlayers] = useState<PublicPlayerProfile[]>([]);
  const [filter, setFilter] = useState<LeaderboardFilter>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(() => Date.now());
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) setVisibleCount(20);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Subscribe to real-time WS bot leaderboard + offline fallback ticker ONLY while open
  useEffect(() => {
    if (!open) return;
    let receivedWsUpdate = false;
    const unsubWs = multiplayer.subscribeLeaderboard((bots, updatedAt) => {
      if (bots.length > 0) {
        receivedWsUpdate = true;
        setLiveBots((prev) => (prev === bots ? prev : bots));
        if (updatedAt) {
          setLastUpdatedAt((prev) => (prev === updatedAt ? prev : updatedAt));
        }
      }
    });

    const fallbackInterval = window.setInterval(() => {
      if (receivedWsUpdate && multiplayer.getState().connectionState === 'connected') {
        return;
      }
      const now = Date.now();
      setLiveBots((prev) => stepLiveRankedBots(prev, now));
      setLastUpdatedAt(now);
    }, 9500);

    return () => {
      unsubWs();
      window.clearInterval(fallbackInterval);
    };
  }, [open]);

  // Subscribe to real-time Firestore real players (>= 5000 PDL) ONLY while open
  useEffect(() => {
    if (!open) return;
    const unsubCloud = subscribeGlobalTopRealPlayers((players) => {
      setFirestorePlayers(players);
      setLastUpdatedAt(Date.now());
    }, GLOBAL_TOP100_MIN_POINTS);

    return () => {
      unsubCloud();
    };
  }, [open]);

  const myLevel = useMemo(() => getLevelInfo(progress.xp).level, [progress.xp]);
  const myRankInfo = useMemo(() => getRankFromPoints(progress.rankPoints), [progress.rankPoints]);
  const season = useMemo(() => getCurrentRankedSeason(lastUpdatedAt), [lastUpdatedAt]);

  const snapshot = useMemo(
    () =>
      mergeGlobalTop100({
        liveBots,
        firestoreRealPlayers: firestorePlayers,
        onlinePlayers,
        localPlayer: {
          uid: myUid,
          progress,
          level: myLevel,
          isStealthAdmin,
        },
        now: lastUpdatedAt,
      }),
    [liveBots, firestorePlayers, onlinePlayers, myUid, progress, myLevel, isStealthAdmin, lastUpdatedAt]
  );

  // Grant exclusive Top 1 / Top 2 / Top 3 Global frames & titles when player reaches the podium
  useEffect(() => {
    if (!open || !onUnlockTopGlobalRewards || !snapshot.myEntry) return;
    const rank = snapshot.myEntry.rank;
    if (rank >= 1 && rank <= 3) {
      const rankKey = rank as 1 | 2 | 3;
      const neededFrames =
        rankKey === 1
          ? ['cf_top1_global', 'cf_top2_global', 'cf_top3_global']
          : rankKey === 2
          ? ['cf_top2_global', 'cf_top3_global']
          : ['cf_top3_global'];
      const neededTitles =
        rankKey === 1
          ? ['ct_top1_global', 'ct_top2_global', 'ct_top3_global']
          : rankKey === 2
          ? ['ct_top2_global', 'ct_top3_global']
          : ['ct_top3_global'];
      const missingFrame = neededFrames.some(
        (id) => !progress.unlockedFrames.includes(id as typeof progress.unlockedFrames[number])
      );
      const missingTitle = neededTitles.some(
        (id) => !progress.claimedTitles.includes(id as typeof progress.claimedTitles[number])
      );
      if (missingFrame || missingTitle) {
        onUnlockTopGlobalRewards(rankKey);
      }
    }
  }, [open, snapshot.myEntry, progress.unlockedFrames, progress.claimedTitles, onUnlockTopGlobalRewards]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.entries.filter((entry) => {
      if (filter === 'top10' && entry.rank > 10) return false;
      if (filter === 'active' && !entry.inMatch && entry.lastDelta === 0) return false;
      if (q && !entry.nick.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [snapshot.entries, filter, search]);

  const podiumEntries = useMemo<
    [GlobalLeaderboardEntry, GlobalLeaderboardEntry, GlobalLeaderboardEntry] | null
  >(() => {
    if (search.trim() || filter !== 'all' || snapshot.entries.length < 3) return null;
    return [snapshot.entries[1]!, snapshot.entries[0]!, snapshot.entries[2]!];
  }, [snapshot.entries, search, filter]);

  const displayedRows = useMemo(() => {
    if (!podiumEntries) return filteredEntries;
    return filteredEntries.filter((entry) => entry.rank > 3);
  }, [filteredEntries, podiumEntries]);

  const visibleRows = useMemo(
    () => displayedRows.slice(0, visibleCount),
    [displayedRows, visibleCount]
  );

  const handleListScroll = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 360) {
      setVisibleCount((prev) =>
        prev >= displayedRows.length ? prev : Math.min(displayedRows.length, prev + 25)
      );
    }
  }, [displayedRows.length]);

  const handleSelectEntry = useCallback(
    (entry: GlobalLeaderboardEntry) => {
      sound.playClick();
      onInspectPlayer(resolveLeaderboardEntryProfile(entry, Date.now()));
    },
    [onInspectPlayer]
  );

  const handleJumpToSelf = () => {
    if (!snapshot.myEntry || !listRef.current) return;
    sound.playClick();
    setFilter('all');
    setSearch('');
    const targetRank = snapshot.myEntry.rank;
    if (targetRank <= 3) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setVisibleCount((prev) => Math.max(prev, targetRank + 6));
    const podiumOffset = typeof window !== 'undefined' && window.innerWidth >= 640 ? 350 : 290;
    const rowIdx = targetRank - 4;
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({
        top: Math.max(0, podiumOffset + rowIdx * 62 - 60),
        behavior: 'smooth',
      });
    });
  };

  if (!open) return null;

  const progressToGlobalPct = Math.min(
    100,
    Math.max(0, Math.round((snapshot.myRankPoints / GLOBAL_TOP100_MIN_POINTS) * 100))
  );

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Top 100 Global Ranqueada"
    >
      {/* Slim Native Mobile Top Bar */}
      <header className="shrink-0 border-b border-amber-400/22 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-5xl mx-auto flex items-center justify-between gap-2">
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

          <div className="flex items-center gap-2 min-w-0">
            <RankedTrophyIcon size={19} />
            <div className="min-w-0 leading-tight">
              <h1 className="font-display text-sm sm:text-base font-extrabold text-amber-100 truncate">
                Top 100 Global
              </h1>
              <div className="text-[10px] font-mono-num text-amber-300/80 truncate">
                Temp. {season.seasonNumber} · {formatSeasonCountdown(season.remainingMs)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive h-8 w-8 rounded-lg bg-[#0d1c38] hover:bg-[#14284e] border border-sky-400/25 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Fechar Top 100 Global"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <div className="flex-1 min-h-0 w-full max-w-5xl mx-auto px-safe py-2.5 flex flex-col gap-2.5 overflow-hidden pb-safe">
        {/* Qualification & Live Status Card */}
        <section
          className={`shrink-0 rounded-2xl border p-3 sm:p-3.5 ${
            snapshot.myEntry
              ? 'bg-gradient-to-r from-amber-500/18 via-[#0e1f3d] to-sky-500/14 border-amber-400/45'
              : 'bg-[#08142b] border-sky-400/24'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#060f22] border border-amber-400/35 flex items-center justify-center shrink-0">
                <RankBadge rankPoints={progress.rankPoints} size={36} />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                    {progress.playerNick}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/16 border border-amber-400/35 text-[10px] font-mono-num font-extrabold text-amber-200">
                    <Crown className="w-2.5 h-2.5 text-amber-300" />
                    {snapshot.myChampionCount}× Campeão
                  </span>
                </div>

                {snapshot.myEntry ? (
                  <p className="text-[11px] sm:text-xs text-emerald-300 font-bold mt-0.5">
                    Você está em #{snapshot.myEntry.rank} no Top 100 Global ({snapshot.myRankPoints.toLocaleString('pt-BR')} PDL)!
                  </p>
                ) : snapshot.isQualified ? (
                  <p className="text-[11px] sm:text-xs text-amber-200 font-semibold mt-0.5">
                    Você tem {snapshot.myRankPoints.toLocaleString('pt-BR')} PDL · Corte atual do Top 100:{' '}
                    <strong className="font-mono-num">{snapshot.cutoffPoints.toLocaleString('pt-BR')} PDL</strong>
                  </p>
                ) : (
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                    {snapshot.isChampion ? (
                      <>
                        Você já é <strong className="text-amber-300">Campeão</strong>! Faltam{' '}
                        <strong className="font-mono-num text-white">
                          {snapshot.pointsNeeded.toLocaleString('pt-BR')} PDL
                        </strong>{' '}
                        para entrar no Top 100 Global.
                      </>
                    ) : (
                      <>
                        Requisito: <strong className="text-amber-300">Rank Campeão + 5.000 PDL</strong> · Faltam{' '}
                        <strong className="font-mono-num text-white">
                          {snapshot.pointsNeeded.toLocaleString('pt-BR')} PDL
                        </strong>
                      </>
                    )}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {snapshot.myEntry && (
                <button
                  type="button"
                  onClick={handleJumpToSelf}
                  className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold"
                >
                  Minha Posição
                </button>
              )}
              <div className="px-2.5 py-1 rounded-lg bg-[#060f22] border border-emerald-400/30 text-[10px] font-bold text-emerald-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.85)]" />
                <span>Ao Vivo</span>
              </div>
            </div>
          </div>

          {!snapshot.isQualified && (
            <div className="mt-2.5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                <span>
                  {myRankInfo.fullName} · {snapshot.myRankPoints.toLocaleString('pt-BR')} PDL
                </span>
                <span className="text-amber-300 font-bold">
                  Meta: {GLOBAL_TOP100_MIN_POINTS.toLocaleString('pt-BR')} PDL ({progressToGlobalPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#050b18] border border-sky-400/20 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-indigo-400 to-amber-400 transition-transform origin-left duration-300"
                  style={{ transform: `scaleX(${Math.max(0.02, progressToGlobalPct / 100)})` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Search & Filter Row */}
        <div className="shrink-0 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(20);
              }}
              placeholder="Buscar jogador no Top 100..."
              className="w-full min-h-[36px] pl-8 pr-3 rounded-xl bg-[#081328] border border-sky-400/22 focus:border-amber-400/60 focus:outline-none text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {(
              [
                { id: 'all', label: 'Top 100' },
                { id: 'top10', label: 'Top 10' },
                { id: 'active', label: 'Em Ação' },
              ] as Array<{ id: LeaderboardFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setFilter(tab.id);
                  setVisibleCount(20);
                }}
                className={`tab-btn-interactive min-h-[36px] px-2.5 sm:px-3 rounded-xl border text-[11px] font-extrabold ${
                  filter === tab.id
                    ? 'bg-amber-400/22 border-amber-400/65 text-amber-100'
                    : 'bg-[#081328] border-sky-400/18 text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Top 3 Podium + Top 100 List */}
        <div
          ref={listRef}
          onScroll={handleListScroll}
          className="flex-1 min-h-0 overflow-y-auto apk-thin-scroll pr-0.5 space-y-2.5 pb-2"
        >
          {/* Animated Top 3 Character Podium */}
          {podiumEntries && (
            <GlobalPodiumStage
              entries={podiumEntries}
              onSelect={handleSelectEntry}
            />
          )}

          {/* Section Divider when Podium is shown */}
          {podiumEntries && displayedRows.length > 0 && (
            <div className="flex items-center gap-2 px-1 pt-0.5">
              <span className="text-[10px] font-mono-num font-extrabold uppercase tracking-wider text-slate-400">
                Classificação #4 – #{snapshot.entries.length}
              </span>
              <span className="h-[1px] flex-1 bg-sky-400/15" />
            </div>
          )}

          {/* Ranked Rows (progressively rendered as user scrolls) */}
          <div className="space-y-1.5">
            {displayedRows.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#081328] border border-sky-400/18 text-center text-xs text-slate-400">
                Nenhum jogador encontrado com esse filtro.
              </div>
            ) : (
              <>
                {visibleRows.map((entry) => (
                  <LeaderboardRow
                    key={entry.uid}
                    entry={entry}
                    onSelect={handleSelectEntry}
                  />
                ))}
                {visibleRows.length < displayedRows.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) => Math.min(displayedRows.length, prev + 30))
                    }
                    className="w-full min-h-[38px] rounded-xl bg-[#0a162d] hover:bg-[#102243] border border-sky-400/22 text-xs font-bold text-sky-200 transition-colors"
                  >
                    Carregar mais ({displayedRows.length - visibleRows.length} restantes)
                  </button>
                )}
              </>
            )}
          </div>

          <p className="text-[10px] text-slate-500 text-center pt-1 pb-2">
            Toque em qualquer jogador do Top 100 Global para ver perfil, estatísticas, skins, pet, armas e títulos de Campeão.
          </p>
        </div>
      </div>
    </div>
  );
}
