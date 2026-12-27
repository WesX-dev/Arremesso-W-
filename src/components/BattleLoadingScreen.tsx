import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ARENA_MAP } from '../game/data';
import { sound } from '../game/sound';
import {
  ArenaId,
  CharacterId,
  EarringId,
  EyeStyleId,
  GameMode,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  PetId,
  PetPendantId,
  TeamSize,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from '../game/types';
import type { MatchReadyState } from '../game/multiplayerTypes';
import type { ConnectionState } from '../game/multiplayer';
import { CharacterAvatar, PetPreview } from './CharacterAvatar';
import { RankBadge } from './RankBadge';
import { ReadyCheckIcon, SignalBarsIcon } from './GameIcons';

export interface LoadingFighterCard {
  slotId: string;
  side: 'left' | 'right';
  clientId?: string | null;
  nick: string;
  level: number;
  rankPoints: number;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  outfitId?: OutfitId;
  outfitColor?: OutfitColorId;
  wingsId?: WingId;
  hairId?: HairId;
  hairColor?: HairColorId;
  eyesId?: EyeStyleId;
  mouthId?: MouthAccessoryId;
  earringId?: EarringId;
  hatId?: HatId;
  petId?: PetId;
  petPendant?: PetPendantId;
  petPendantLetter?: string;
  isBot?: boolean;
  isLocal?: boolean;
}

interface BattleLoadingScreenProps {
  mode: GameMode;
  arenaId: ArenaId;
  isRanked: boolean;
  teamSize: TeamSize;
  fighters: LoadingFighterCard[];
  isOnlineMatch: boolean;
  isOnlinePvp: boolean;
  roomCode?: string;
  localClientId: string;
  connectionState: ConnectionState;
  matchReadyState: MatchReadyState | null;
  onSendReady: () => void;
  onComplete: () => void;
  onCancel: (reason?: string) => void;
}

const TOTAL_LOADING_SECONDS = 30;

export const BattleLoadingScreen: React.FC<BattleLoadingScreenProps> = ({
  mode,
  arenaId,
  isRanked,
  teamSize,
  fighters,
  isOnlineMatch,
  isOnlinePvp,
  localClientId,
  connectionState,
  matchReadyState,
  onSendReady,
  onComplete,
  onCancel,
}) => {
  const arena = ARENA_MAP[arenaId];
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [localClickedReady, setLocalClickedReady] = useState(false);
  const [readyBots, setReadyBots] = useState<Record<string, boolean>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const localDeadlineRef = useRef<number>(Date.now() + TOTAL_LOADING_SECONDS * 1000);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onCancelRef = useRef(onCancel);
  const onSendReadyRef = useRef(onSendReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    onSendReadyRef.current = onSendReady;
  }, [onSendReady]);

  // Track real browser internet connectivity to protect against drops
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // High-frequency tick for smooth 30s countdown ring
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 120);
    return () => window.clearInterval(id);
  }, []);

  // Bots gradually confirm ready between 1.0s and 2.5s so the loading screen feels alive
  useEffect(() => {
    const botSlots = fighters.filter((f) => f.isBot).map((f) => f.slotId);
    if (botSlots.length === 0) return;
    const timers: number[] = [];
    botSlots.forEach((slotId, idx) => {
      const delayMs = 950 + idx * 420 + Math.floor(Math.random() * 450);
      const t = window.setTimeout(() => {
        setReadyBots((prev) => ({ ...prev, [slotId]: true }));
      }, delayMs);
      timers.push(t);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [fighters]);

  const networkStable =
    browserOnline && (!isOnlinePvp || connectionState === 'connected');

  const deadlineMs =
    isOnlinePvp && matchReadyState?.deadlineMs
      ? matchReadyState.deadlineMs
      : localDeadlineRef.current;

  const remainingMs = Math.max(0, deadlineMs - nowMs);
  const remainingSec = Math.ceil(remainingMs / 1000);
  const progressRatio = Math.max(0, Math.min(1, remainingMs / (TOTAL_LOADING_SECONDS * 1000)));

  const leftTeam = useMemo(
    () => fighters.filter((f) => f.side === 'left'),
    [fighters]
  );
  const rightTeam = useMemo(
    () => fighters.filter((f) => f.side === 'right'),
    [fighters]
  );

  // Determine readiness per fighter
  const getFighterStatus = (
    f: LoadingFighterCard
  ): 'ready' | 'loading' | 'reconnecting' => {
    if (f.isBot) {
      return readyBots[f.slotId] ? 'ready' : 'loading';
    }
    if (isOnlinePvp && matchReadyState) {
      if (f.clientId && matchReadyState.disconnectedClientIds.includes(f.clientId)) {
        return 'reconnecting';
      }
      if (f.clientId && matchReadyState.readyClientIds.includes(f.clientId)) {
        return 'ready';
      }
      if (f.isLocal && !networkStable) return 'reconnecting';
      return 'loading';
    }
    if (f.isLocal) {
      if (isOnlineMatch && !browserOnline) return 'reconnecting';
      return localClickedReady ? 'ready' : 'loading';
    }
    return 'ready';
  };

  const localIsReady = isOnlinePvp
    ? Boolean(
        localClickedReady ||
          (matchReadyState && matchReadyState.readyClientIds.includes(localClientId))
      )
    : localClickedReady;

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    sound.playSpecial();
    onCompleteRef.current();
  };

  const triggerCancel = (reason?: string) => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCancelRef.current(reason);
  };

  // React to server PvP start or abort
  useEffect(() => {
    if (!isOnlinePvp || !matchReadyState || completedRef.current) return;
    if (matchReadyState.abortedReason) {
      triggerCancel(matchReadyState.abortedReason);
      return;
    }
    if (matchReadyState.started) {
      triggerComplete();
    }
  }, [isOnlinePvp, matchReadyState]);

  // Ensure PvP ready acknowledgment is never missed on flaky mobile connections
  useEffect(() => {
    if (!isOnlinePvp || !localClickedReady || completedRef.current) return;
    if (connectionState !== 'connected') return;
    if (matchReadyState?.readyClientIds.includes(localClientId)) return;
    const retryId = window.setInterval(() => {
      if (!completedRef.current) {
        onSendReadyRef.current();
      }
    }, 1500);
    return () => window.clearInterval(retryId);
  }, [isOnlinePvp, localClickedReady, connectionState, matchReadyState, localClientId]);

  // Safety net: if PvP countdown passed deadline + 2.5s while connected and not aborted, enter match
  useEffect(() => {
    if (!isOnlinePvp || completedRef.current) return;
    if (matchReadyState?.abortedReason) return;
    if (networkStable && nowMs >= deadlineMs + 2500) {
      triggerComplete();
    }
  }, [isOnlinePvp, networkStable, nowMs, deadlineMs, matchReadyState?.abortedReason]);

  // For non-PvP matches (Online Bot-Fill, VS AI, Local 2P):
  // Trigger entry cleanly on Ready click WITHOUT remainingMs in the dependency array!
  useEffect(() => {
    if (isOnlinePvp || completedRef.current) return;
    if (!localClickedReady) return;
    if (isOnlineMatch && !browserOnline) return;

    const t = window.setTimeout(() => {
      triggerComplete();
    }, 240);
    return () => window.clearTimeout(t);
  }, [isOnlinePvp, isOnlineMatch, browserOnline, localClickedReady]);

  // Separate countdown expiration check for non-PvP matches
  useEffect(() => {
    if (isOnlinePvp || completedRef.current) return;
    if (remainingMs > 0) return;

    if (isOnlineMatch && !browserOnline) {
      triggerCancel(
        'Conexão de internet instável durante o carregamento. A partida foi cancelada sem punição.'
      );
    } else {
      triggerComplete();
    }
  }, [isOnlinePvp, isOnlineMatch, browserOnline, remainingMs]);

  const handleReadyClick = () => {
    if (isOnlineMatch && !networkStable) return;
    sound.playClick();
    setLocalClickedReady(true);
    if (isOnlinePvp) {
      onSendReadyRef.current();
    }
  };

  const modeLabel = isRanked
    ? `Ranqueada ${teamSize}x${teamSize}`
    : mode === 'duel_online'
    ? `Online ${teamSize}x${teamSize}`
    : mode === 'duel_local'
    ? 'Duelo Local'
    : `Batalha ${teamSize}x${teamSize}`;

  const isDuo = teamSize > 1;
  const ringRadius = 22;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - progressRatio);

  const renderFighterShowcase = (f: LoadingFighterCard) => {
    const isLeft = f.side === 'left';
    const status = getFighterStatus(f);
    const ownedPet: OwnedPetId | null = f.petId ? f.petId : null;

    return (
      <div
        key={f.slotId}
        className="relative flex flex-col items-center justify-end min-w-0 flex-1"
      >
        {/* Dramatic Overhead Spotlight & Pedestal Stage */}
        <div className="relative flex items-end justify-center">
          {/* Vertical Team Aura Beam behind character */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -top-8 bottom-3 rounded-full blur-2xl opacity-55"
            style={{
              background: f.isLocal
                ? 'radial-gradient(ellipse at 50% 62%, rgba(251,191,36,0.42), rgba(56,189,248,0.22) 55%, transparent 76%)'
                : isLeft
                ? 'radial-gradient(ellipse at 50% 62%, rgba(56,189,248,0.42), rgba(37,99,235,0.16) 58%, transparent 76%)'
                : 'radial-gradient(ellipse at 50% 62%, rgba(251,113,133,0.44), rgba(225,29,72,0.18) 58%, transparent 76%)',
            }}
          />

          {/* Glowing DDTank Stage Pedestal Disk under character feet */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full ${
              isDuo ? 'w-24 sm:w-32 h-5' : 'w-32 sm:w-44 h-6'
            }`}
            style={{
              background: f.isLocal
                ? 'radial-gradient(ellipse at center, rgba(251,191,36,0.62) 0%, rgba(56,189,248,0.3) 52%, transparent 76%)'
                : isLeft
                ? 'radial-gradient(ellipse at center, rgba(56,189,248,0.58) 0%, rgba(14,165,233,0.2) 55%, transparent 76%)'
                : 'radial-gradient(ellipse at center, rgba(251,113,133,0.58) 0%, rgba(225,29,72,0.2) 55%, transparent 76%)',
              boxShadow: f.isLocal
                ? '0 0 22px rgba(251,191,36,0.35)'
                : isLeft
                ? '0 0 22px rgba(56,189,248,0.3)'
                : '0 0 22px rgba(244,63,94,0.3)',
            }}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border ${
              isDuo ? 'w-20 sm:w-28 h-3' : 'w-28 sm:w-36 h-3.5'
            } ${
              f.isLocal
                ? 'border-amber-300/65'
                : isLeft
                ? 'border-sky-300/55'
                : 'border-rose-300/55'
            }`}
          />

          {/* Character + Companion Pet standing together on stage */}
          <div
            className={`relative z-10 flex items-end justify-center ${
              isLeft ? 'flex-row' : 'flex-row-reverse'
            }`}
          >
            <div
              className={`relative flex items-end justify-center shrink-0 ${
                isDuo
                  ? 'ddtank-hero-2v2 w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] md:w-[148px] md:h-[148px]'
                  : 'ddtank-hero-1v1 w-[148px] h-[148px] sm:w-[174px] sm:h-[174px] md:w-[196px] md:h-[196px]'
              }`}
            >
              <CharacterAvatar
                characterId={f.characterId}
                weaponKind={f.weaponKind}
                weaponSkin={f.weaponSkin}
                outfitId={f.outfitId}
                outfitColor={f.outfitColor}
                wingsId={f.wingsId}
                hairId={f.hairId}
                hairColor={f.hairColor}
                eyesId={f.eyesId}
                mouthId={f.mouthId}
                earringId={f.earringId}
                hatId={f.hatId}
                facing={isLeft ? 1 : -1}
                showWeapon={true}
                animated={true}
                size={isDuo ? 148 : 196}
                className="!w-full !h-full drop-shadow-[0_12px_18px_rgba(2,6,23,0.75)]"
              />
            </div>

            {ownedPet && (
              <div
                className={`ddtank-pet-wrap relative z-10 shrink-0 pb-1 ${
                  isLeft ? '-ml-4 sm:-ml-5' : '-mr-4 sm:-mr-5'
                } ${isDuo ? 'hidden min-[560px]:block w-12 h-11' : 'w-14 h-12 sm:w-16 sm:h-14'}`}
              >
                <PetPreview
                  petId={ownedPet}
                  pendant={f.petPendant}
                  pendantLetter={f.petPendantLetter}
                  size={isDuo ? 44 : 58}
                  facing={isLeft ? 1 : -1}
                  animated={true}
                  className="drop-shadow-[0_6px_10px_rgba(2,6,23,0.7)]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Clean Unboxed DDTank Nameplate directly below pedestal */}
        <div className="relative z-10 mt-1.5 flex flex-col items-center text-center max-w-full px-1">
          <div className="flex items-center justify-center gap-1.5 max-w-full">
            <RankBadge rankPoints={f.rankPoints} size={isDuo ? 18 : 22} />
            <span
              className={`font-display font-black tracking-tight truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                isDuo ? 'text-xs sm:text-sm max-w-[110px] sm:max-w-[140px]' : 'text-sm sm:text-lg max-w-[160px] sm:max-w-[220px]'
              } ${f.isLocal ? 'text-amber-200' : 'text-white'}`}
            >
              {f.nick}
            </span>
            {status === 'ready' && (
              <span
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-[0_0_10px_rgba(52,211,153,0.65)]"
                title="Pronto"
              >
                <ReadyCheckIcon size={11} />
              </span>
            )}
          </div>

          <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[10.5px] sm:text-xs font-bold leading-none">
            <span className={isLeft ? 'text-sky-200/85' : 'text-rose-200/85'}>
              Nv.{f.level}
            </span>
            {status === 'reconnecting' && (
              <>
                <span className="text-white/30">·</span>
                <span className="text-rose-300">Reconectando...</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="apk-loading-screen fixed inset-0 z-50 h-[var(--app-vh,100dvh)] max-h-[var(--app-vh,100dvh)] flex flex-col justify-between overflow-hidden px-safe py-2 sm:py-3 text-white select-none"
      style={{ backgroundColor: '#050814' }}
    >
      {/* DDTank Dramatic Diagonal Blue vs Red Clash Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Left Electric Cobalt Side */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 22% 50%, rgba(14,116,228,0.48) 0%, rgba(11,36,88,0.62) 44%, rgba(5,10,24,0.96) 80%)',
            clipPath: 'polygon(0 0, 56% 0, 44% 100%, 0 100%)',
          }}
        />
        {/* Right Crimson Flame Side */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 78% 50%, rgba(225,29,72,0.46) 0%, rgba(96,15,38,0.62) 44%, rgba(12,6,18,0.96) 80%)',
            clipPath: 'polygon(56% 0, 100% 0, 100% 100%, 44% 100%)',
          }}
        />
        {/* Subtle Arena Sky Color Accent along top edge */}
        <div
          className="absolute inset-x-0 top-0 h-32 opacity-20"
          style={{
            background: `linear-gradient(180deg, ${arena.skyTop} 0%, transparent 100%)`,
          }}
        />
        {/* Diagonal Dynamic Speed Lines */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-16deg, rgba(255,255,255,0.9) 0px, rgba(255,255,255,0.9) 1px, transparent 1px, transparent 22px)',
          }}
        />
        {/* Diagonal Golden Clash Beam (Landscape / Desktop) */}
        <div
          className="ddtank-split-slash ddtank-energy-glow hidden min-[480px]:block absolute top-[-12%] bottom-[-12%] left-1/2 w-[3px] -translate-x-1/2 rotate-[10deg]"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(253,224,71,0.55) 22%, rgba(255,255,255,0.98) 50%, rgba(251,146,60,0.6) 78%, transparent 100%)',
            boxShadow:
              '0 0 26px 4px rgba(251,191,36,0.55), 0 0 60px 8px rgba(249,115,22,0.28)',
          }}
        />
        {/* Horizontal Golden Clash Beam (Portrait Mobile) */}
        <div
          className="ddtank-split-horizontal ddtank-energy-glow block min-[480px]:hidden absolute inset-x-4 top-1/2 h-[2px] -translate-y-1/2"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.75) 22%, rgba(255,255,255,0.95) 50%, rgba(251,113,133,0.75) 78%, transparent 100%)',
            boxShadow: '0 0 20px 3px rgba(251,191,36,0.45)',
          }}
        />
        {/* Vignette for clean contrast at top & bottom bars */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,7,18,0.72) 0%, transparent 18%, transparent 80%, rgba(3,7,18,0.82) 100%)',
          }}
        />
      </div>

      {/* Slim Single-Line Top Header (Zero Telemetry Clutter) */}
      <header className="relative z-10 shrink-0 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`font-display text-xs sm:text-sm font-black uppercase tracking-wider shrink-0 ${
              isRanked ? 'text-amber-300' : 'text-sky-300'
            }`}
          >
            {modeLabel}
          </span>
          <span className="text-white/30">·</span>
          <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
            {arena.name}
          </span>
        </div>

        {!networkStable && (
          <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-rose-300">
            <SignalBarsIcon size={14} />
            <span className="whitespace-nowrap">Reconectando...</span>
          </div>
        )}
      </header>

      {/* Hero DDTank Character Clash Stage */}
      <main className="relative z-10 flex-1 min-h-0 mx-auto flex w-full max-w-6xl items-center justify-center py-1">
        <div className="ddtank-vs-grid grid w-full grid-cols-1 min-[480px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-4">
          {/* Left Blue Team */}
          <div
            className={`ddtank-enter-left flex items-end justify-center min-w-0 ${
              isDuo ? 'gap-2 sm:gap-5' : ''
            }`}
          >
            {leftTeam.map((f) => renderFighterShowcase(f))}
          </div>

          {/* Center DDTank Metallic Gold VS Emblem + Sleek Countdown Ring */}
          <div className="ddtank-enter-vs ddtank-vs-badge flex flex-row min-[480px]:flex-col items-center justify-center gap-2.5 sm:gap-2 px-2 shrink-0">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-16 w-20 sm:h-20 sm:w-24 rounded-full blur-xl opacity-75"
                style={{
                  background:
                    'radial-gradient(circle, rgba(251,191,36,0.72) 0%, rgba(234,88,12,0.34) 55%, transparent 78%)',
                }}
              />
              <span
                className="relative font-display italic font-black text-4xl sm:text-6xl leading-none tracking-tighter bg-gradient-to-b from-yellow-100 via-amber-300 to-orange-500 bg-clip-text text-transparent pr-1"
                style={{
                  filter:
                    'drop-shadow(0 4px 0 rgba(124,45,18,0.95)) drop-shadow(0 8px 18px rgba(0,0,0,0.85))',
                }}
              >
                VS
              </span>
            </div>

            {/* Compact Countdown Ring */}
            <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 54 54">
                <circle
                  cx="27"
                  cy="27"
                  r={ringRadius}
                  fill="rgba(4,9,22,0.82)"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="4"
                />
                <circle
                  cx="27"
                  cy="27"
                  r={ringRadius}
                  fill="none"
                  stroke={
                    !networkStable
                      ? '#fb7185'
                      : remainingSec <= 8
                      ? '#fbbf24'
                      : '#38bdf8'
                  }
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-150 ease-linear"
                />
              </svg>
              <span className="absolute font-mono-num text-xs sm:text-sm font-black text-white tabular-nums leading-none">
                {remainingSec}s
              </span>
            </div>
          </div>

          {/* Right Red Team */}
          <div
            className={`ddtank-enter-right flex items-end justify-center min-w-0 ${
              isDuo ? 'gap-2 sm:gap-5' : ''
            }`}
          >
            {rightTeam.map((f) => renderFighterShowcase(f))}
          </div>
        </div>
      </main>

      {/* Slim Bottom Ready Action Bar */}
      <footer className="relative z-10 shrink-0 mx-auto flex w-full max-w-3xl flex-col items-center gap-2">
        {/* Hairline 30s countdown bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-150 ${
              !networkStable
                ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                : 'bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400'
            }`}
            style={{ width: `${Math.round((1 - progressRatio) * 100)}%` }}
          />
        </div>

        <div className="flex w-full items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="min-h-[42px] rounded-xl border border-white/18 bg-slate-950/75 px-4 py-2 text-xs sm:text-sm font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white active:scale-[0.98] whitespace-nowrap"
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={localIsReady || (isOnlineMatch && !networkStable)}
            onClick={handleReadyClick}
            className={`min-h-[42px] flex-1 sm:flex-initial sm:min-w-[240px] flex items-center justify-center gap-2 rounded-xl px-5 py-2 font-display text-sm sm:text-base font-black tracking-wide transition active:scale-[0.98] whitespace-nowrap ${
              localIsReady
                ? 'border border-emerald-400/50 bg-emerald-500/22 text-emerald-100 cursor-default'
                : isOnlineMatch && !networkStable
                ? 'border border-rose-400/40 bg-rose-500/20 text-rose-200 cursor-not-allowed'
                : 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-teal-600 text-slate-950 shadow-[0_6px_22px_rgba(16,185,129,0.4)] hover:brightness-110'
            }`}
          >
            <ReadyCheckIcon size={18} />
            <span>
              {localIsReady
                ? isOnlinePvp
                  ? 'PRONTO · AGUARDANDO...'
                  : 'ENTRANDO NA ARENA...'
                : isOnlineMatch && !networkStable
                ? 'SEM CONEXÃO...'
                : 'ESTOU PRONTO!'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
