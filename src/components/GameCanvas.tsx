import {
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FastForward,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Target,
  Video,
  Volume2,
  VolumeX,
  Zap,
  ZoomIn,
  ZoomOut,
} from './Icons';
import { memo, useEffect, useRef, useState } from 'react';
import { DEATH_EFFECT_MAP } from '../game/data';
import { getEffectiveDpr, subscribeViewportChanges } from '../game/display';
import {
  ArremessoEngine,
  BATTLE_POWER_COSTS,
  BATTLE_POWER_DELAYS,
  MAX_POWER_USES_PER_MATCH,
} from '../game/engine';
import {
  BanShieldIcon,
  CameraZoomLensIcon,
  DoubleShotPowerIcon,
  IcePowerIcon,
  InvisiblePowerIcon,
  PaperPlanePowerIcon,
  ShieldPowerIcon,
  TripleShotPowerIcon,
  WindGaugeIcon,
} from './GameIcons';
import { type ChatBubbleId, sanitizeChatBubbleId } from '../game/chatBubbles';
import { TrainingTutorialBar } from './TrainingTutorialBar';
import { MatchChatOverlay } from './MatchChatOverlay';
import { multiplayer } from '../game/multiplayer';
import { MatchChatMessage, MatchParticipant, MatchSeedConfig } from '../game/multiplayerTypes';
import { sound } from '../game/sound';
import {
  ArenaId,
  BattlePowerId,
  CharacterAttributes,
  CharacterId,
  DeathEffectId,
  Difficulty,
  EarringId,
  EyeStyleId,
  GameMode,
  GameSettings,
  HairColorId,
  HairId,
  HatId,
  HudFighterItem,
  HudSnapshot,
  MatchSummary,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  PetId,
  PetPendantId,
  TeamSize,
  TitleId,
  TrainingDummyMode,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from '../game/types';

interface GameCanvasProps {
  mode: GameMode;
  teamSize?: TeamSize;
  isRanked?: boolean;
  isOnlineMatch?: boolean;
  nextRankedBanMinutes?: number;
  arenaId: ArenaId;
  difficulty: Difficulty;
  leftNick: string;
  leftLevel: number;
  leftRankPoints: number;
  leftVipLevel?: number;
  leftTitle?: TitleId;
  leftPet?: PetId;
  leftPetPendant?: PetPendantId;
  leftPetPendantLetter?: string;
  rightNick: string;
  rightLevel: number;
  rightRankPoints: number;
  rightVipLevel?: number;
  rightTitle?: TitleId;
  rightPet?: PetId;
  rightPetPendant?: PetPendantId;
  rightPetPendantLetter?: string;
  leftCharacterId: CharacterId;
  rightCharacterId: CharacterId;
  leftWeaponKind: WeaponKind;
  rightWeaponKind: WeaponKind;
  leftWeaponSkin?: WeaponSkinId;
  rightWeaponSkin?: WeaponSkinId;
  leftOutfitId?: OutfitId;
  rightOutfitId?: OutfitId;
  leftOutfitColor?: OutfitColorId;
  rightOutfitColor?: OutfitColorId;
  leftWingsId?: WingId;
  rightWingsId?: WingId;
  leftHairId?: HairId;
  rightHairId?: HairId;
  leftHairColor?: HairColorId;
  rightHairColor?: HairColorId;
  leftEyesId?: EyeStyleId;
  rightEyesId?: EyeStyleId;
  leftMouthId?: MouthAccessoryId;
  rightMouthId?: MouthAccessoryId;
  leftEarringId?: EarringId;
  rightEarringId?: EarringId;
  leftHatId?: HatId;
  rightHatId?: HatId;
  leftAttributes?: CharacterAttributes;
  rightAttributes?: CharacterAttributes;
  leftDeathEffectId: DeathEffectId;
  rightDeathEffectId: DeathEffectId;
  unlockedDeathEffects?: DeathEffectId[];
  onSelectDeathEffect?: (effectId: DeathEffectId) => void;
  selectedChatBubble?: ChatBubbleId;
  participants?: MatchParticipant[] | null;
  localClientId?: string;
  onlineSeed?: MatchSeedConfig | null;
  onlineBotRoomCode?: string | null;
  opponentLeftReason?: string | null;
  soundEnabled: boolean;
  settings: GameSettings;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onExitToMenu: () => void;
  onMatchEnd: (summary: MatchSummary) => void;
  onKillCamReplayEnd?: () => void;
  killCamReplayNonce?: number;
  guidedTutorial?: boolean;
  onDismissGuidedTutorial?: () => void;
  matchKey: number;
}

export const GameCanvas = memo(function GameCanvas({
  mode,
  teamSize = 1,
  isRanked = false,
  isOnlineMatch = false,
  nextRankedBanMinutes = 2,
  arenaId,
  difficulty,
  leftNick,
  leftLevel,
  leftRankPoints,
  leftVipLevel = 0,
  leftTitle = '',
  leftPet = '',
  leftPetPendant = 'none',
  leftPetPendantLetter = 'W',
  rightNick,
  rightLevel,
  rightRankPoints,
  rightVipLevel = 0,
  rightTitle = '',
  rightPet = '',
  rightPetPendant = 'none',
  rightPetPendantLetter = 'W',
  leftCharacterId,
  rightCharacterId,
  leftWeaponKind,
  rightWeaponKind,
  leftWeaponSkin = 'default',
  rightWeaponSkin = 'default',
  leftOutfitId = 'default',
  rightOutfitId = 'default',
  leftOutfitColor = 'original',
  rightOutfitColor = 'original',
  leftWingsId = 'none',
  rightWingsId = 'none',
  leftHairId = 'default',
  rightHairId = 'default',
  leftHairColor = 'original',
  rightHairColor = 'original',
  leftEyesId = 'default',
  rightEyesId = 'default',
  leftMouthId = 'none',
  rightMouthId = 'none',
  leftEarringId = 'none',
  rightEarringId = 'none',
  leftHatId = 'none',
  rightHatId = 'none',
  leftAttributes,
  rightAttributes,
  leftDeathEffectId,
  rightDeathEffectId,
  unlockedDeathEffects,
  onSelectDeathEffect,
  participants = null,
  localClientId = '',
  onlineSeed = null,
  onlineBotRoomCode = null,
  opponentLeftReason = null,
  soundEnabled,
  settings,
  onToggleSound,
  onOpenSettings,
  onExitToMenu,
  onMatchEnd,
  onKillCamReplayEnd,
  killCamReplayNonce = 0,
  guidedTutorial = false,
  onDismissGuidedTutorial,
  matchKey,
  selectedChatBubble = 'classic',
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRectRef = useRef<{ left: number; top: number }>({ left: 0, top: 0 });
  const engineRef = useRef<ArremessoEngine | null>(null);
  const pausedRef = useRef(false);
  const settingsRef = useRef<GameSettings>(settings);
  const onMatchEndRef = useRef(onMatchEnd);
  const onKillCamReplayEndRef = useRef(onKillCamReplayEnd);
  const [paused, setPaused] = useState(false);
  const [matchChatMessages, setMatchChatMessages] = useState<MatchChatMessage[]>([]);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [actualFps, setActualFps] = useState<number>(
    settings.fpsCap === 'unlimited' ? 60 : settings.fpsCap
  );

  const latestMatchConfigRef = useRef({
    mode,
    teamSize,
    isRanked,
    arenaId,
    difficulty,
    leftNick,
    leftLevel,
    leftRankPoints,
    leftVipLevel,
    leftTitle,
    leftPet,
    leftPetPendant,
    leftPetPendantLetter,
    rightNick,
    rightLevel,
    rightRankPoints,
    rightVipLevel,
    rightTitle,
    rightPet,
    rightPetPendant,
    rightPetPendantLetter,
    leftCharacterId,
    rightCharacterId,
    leftWeaponKind,
    rightWeaponKind,
    leftWeaponSkin,
    rightWeaponSkin,
    leftOutfitId,
    rightOutfitId,
    leftOutfitColor,
    rightOutfitColor,
    leftWingsId,
    rightWingsId,
    leftHairId,
    rightHairId,
    leftHairColor,
    rightHairColor,
    leftEyesId,
    rightEyesId,
    leftMouthId,
    rightMouthId,
    leftEarringId,
    rightEarringId,
    leftHatId,
    rightHatId,
    leftAttributes,
    rightAttributes,
    leftDeathEffectId,
    rightDeathEffectId,
    participants,
    localClientId,
    onlineSeed,
    onlineBotRoomCode,
  });
  latestMatchConfigRef.current = {
    mode,
    teamSize,
    isRanked,
    arenaId,
    difficulty,
    leftNick,
    leftLevel,
    leftRankPoints,
    leftVipLevel,
    leftTitle,
    leftPet,
    leftPetPendant,
    leftPetPendantLetter,
    rightNick,
    rightLevel,
    rightRankPoints,
    rightVipLevel,
    rightTitle,
    rightPet,
    rightPetPendant,
    rightPetPendantLetter,
    leftCharacterId,
    rightCharacterId,
    leftWeaponKind,
    rightWeaponKind,
    leftWeaponSkin,
    rightWeaponSkin,
    leftOutfitId,
    rightOutfitId,
    leftOutfitColor,
    rightOutfitColor,
    leftWingsId,
    rightWingsId,
    leftHairId,
    rightHairId,
    leftHairColor,
    rightHairColor,
    leftEyesId,
    rightEyesId,
    leftMouthId,
    rightMouthId,
    leftEarringId,
    rightEarringId,
    leftHatId,
    rightHatId,
    leftAttributes,
    rightAttributes,
    leftDeathEffectId,
    rightDeathEffectId,
    participants,
    localClientId,
    onlineSeed,
    onlineBotRoomCode,
  };

  useEffect(() => {
    onMatchEndRef.current = onMatchEnd;
  }, [onMatchEnd]);

  useEffect(() => {
    onKillCamReplayEndRef.current = onKillCamReplayEnd;
  }, [onKillCamReplayEnd]);

  useEffect(() => {
    if (killCamReplayNonce > 0) {
      setPaused(false);
      pausedRef.current = false;
      const started = engineRef.current?.replayKillCam() ?? false;
      if (!started) {
        onKillCamReplayEndRef.current?.();
      }
    }
  }, [killCamReplayNonce]);

  useEffect(() => {
    settingsRef.current = settings;
    engineRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    // Do not freeze real-time online match physics when menu overlay opens
    pausedRef.current = mode === 'duel_online' ? false : paused;
  }, [paused, mode]);

  useEffect(() => {
    setPaused(false);
    pausedRef.current = false;

    const cfg = latestMatchConfigRef.current;
    const engine = new ArremessoEngine({
      mode: cfg.mode,
      teamSize: cfg.teamSize,
      isRanked: cfg.isRanked,
      arenaId: cfg.arenaId,
      difficulty: cfg.difficulty,
      leftNick: cfg.leftNick,
      leftLevel: cfg.leftLevel,
      leftRankPoints: cfg.leftRankPoints,
      leftVipLevel: cfg.leftVipLevel,
      leftTitle: cfg.leftTitle,
      leftPet: cfg.leftPet,
      leftPetPendant: cfg.leftPetPendant,
      leftPetPendantLetter: cfg.leftPetPendantLetter,
      rightNick: cfg.rightNick,
      rightLevel: cfg.rightLevel,
      rightRankPoints: cfg.rightRankPoints,
      rightVipLevel: cfg.rightVipLevel,
      rightTitle: cfg.rightTitle,
      rightPet: cfg.rightPet,
      rightPetPendant: cfg.rightPetPendant,
      rightPetPendantLetter: cfg.rightPetPendantLetter,
      leftCharacterId: cfg.leftCharacterId,
      rightCharacterId: cfg.rightCharacterId,
      leftWeaponKind: cfg.leftWeaponKind,
      rightWeaponKind: cfg.rightWeaponKind,
      leftWeaponSkin: cfg.leftWeaponSkin,
      rightWeaponSkin: cfg.rightWeaponSkin,
      leftOutfitId: cfg.leftOutfitId,
      rightOutfitId: cfg.rightOutfitId,
      leftOutfitColor: cfg.leftOutfitColor,
      rightOutfitColor: cfg.rightOutfitColor,
      leftWingsId: cfg.leftWingsId,
      rightWingsId: cfg.rightWingsId,
      leftHairId: cfg.leftHairId,
      rightHairId: cfg.rightHairId,
      leftHairColor: cfg.leftHairColor,
      rightHairColor: cfg.rightHairColor,
      leftEyesId: cfg.leftEyesId,
      rightEyesId: cfg.rightEyesId,
      leftMouthId: cfg.leftMouthId,
      rightMouthId: cfg.rightMouthId,
      leftEarringId: cfg.leftEarringId,
      rightEarringId: cfg.rightEarringId,
      leftHatId: cfg.leftHatId,
      rightHatId: cfg.rightHatId,
      leftAttributes: cfg.leftAttributes,
      rightAttributes: cfg.rightAttributes,
      leftDeathEffectId: cfg.leftDeathEffectId,
      rightDeathEffectId: cfg.rightDeathEffectId,
      participants: cfg.participants,
      localClientId: cfg.localClientId,
      onlineSeed: cfg.onlineSeed,
      onlineBotRoomCode: cfg.onlineBotRoomCode,
      settings: settingsRef.current,
      onLocalAimUpdate:
        cfg.mode === 'duel_online'
          ? (active, angleDeg, powerPct, slotId, extra) =>
              multiplayer.emitAimUpdate(active, angleDeg, powerPct, slotId, extra)
          : undefined,
      onLocalShotFire:
        cfg.mode === 'duel_online'
          ? (angleDeg, powerPct, slotId, powers) =>
              multiplayer.fireShot(angleDeg, powerPct, slotId, powers)
          : undefined,
      onLocalTurnResolved:
        cfg.mode === 'duel_online'
          ? (payload) => multiplayer.reportTurnResolved(payload)
          : undefined,
      onHudUpdate: (snapshot) => setHud(snapshot),
      onMatchEnd: (summary) => onMatchEndRef.current(summary),
      onKillCamReplayEnd: () => onKillCamReplayEndRef.current?.(),
    });
    engineRef.current = engine;

    const unsubs: Array<() => void> = [];
    setMatchChatMessages([]);
    if (mode === 'duel_online') {
      unsubs.push(multiplayer.onRemoteAim((aim) => engine.applyRemoteAim(aim)));
      unsubs.push(multiplayer.onShotBroadcast((shot) => engine.executeNetworkShot(shot)));
      unsubs.push(multiplayer.onTurnSync((sync) => engine.applyTurnSync(sync)));
      unsubs.push(
        multiplayer.onEmote((payload) =>
          engine.showEmote(payload.side, payload.text ?? '', payload.slotId, {
            emojiId: payload.emojiId ?? null,
            bubbleId: payload.bubbleId ?? 'classic',
          })
        )
      );
      unsubs.push(
        multiplayer.onMatchChat((msg) => {
          setMatchChatMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg].slice(-40)
          );
          engine.showEmote(msg.side, msg.text, msg.slotId, {
            emojiId: msg.emojiId ?? null,
            bubbleId: msg.bubbleId,
          });
        })
      );
    }

    let rafId = 0;
    let lastRenderTime = performance.now();
    let fpsWindowStart = lastRenderTime;
    let fpsFrameCount = 0;

    // Cache canvas 2D context & layout metrics outside RAF to prevent 60fps mobile layout reflows!
    let cachedCtx: CanvasRenderingContext2D | null = null;
    let cachedCssW = 0;
    let cachedCssH = 0;
    let cachedDpr = 1;
    let lastResMode = settingsRef.current.resolutionMode;
    let lastQuality = settingsRef.current.graphicsQuality;

    const syncCanvasMetrics = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (!cachedCtx) {
        cachedCtx = canvas.getContext('2d', { alpha: false });
      }
      const rect = canvas.getBoundingClientRect();
      canvasRectRef.current = { left: rect.left, top: rect.top };
      const dpr = getEffectiveDpr(
        settingsRef.current.resolutionMode,
        settingsRef.current.graphicsQuality
      );
      cachedCssW = Math.max(1, rect.width);
      cachedCssH = Math.max(1, rect.height);
      cachedDpr = dpr;
      lastResMode = settingsRef.current.resolutionMode;
      lastQuality = settingsRef.current.graphicsQuality;
      engine.setViewport(cachedCssW, cachedCssH);
      const targetW = Math.max(1, Math.round(cachedCssW * dpr));
      const targetH = Math.max(1, Math.round(cachedCssH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    syncCanvasMetrics();

    const frame = (now: number) => {
      if (document.hidden) {
        lastRenderTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }
      const curSettings = settingsRef.current;
      const cap = curSettings.fpsCap;
      if (cap !== 'unlimited') {
        const minInterval = 1000 / cap;
        if (now - lastRenderTime < minInterval - 0.6) {
          rafId = requestAnimationFrame(frame);
          return;
        }
      }

      const dt = (now - lastRenderTime) / 1000;
      lastRenderTime = now;

      if (curSettings.showFpsCounter) {
        fpsFrameCount += 1;
        const fpsElapsed = now - fpsWindowStart;
        if (fpsElapsed >= 400) {
          setActualFps(Math.round((fpsFrameCount * 1000) / fpsElapsed));
          fpsFrameCount = 0;
          fpsWindowStart = now;
        }
      }

      if (
        cachedCssW <= 1 ||
        cachedCssH <= 1 ||
        !cachedCtx ||
        curSettings.resolutionMode !== lastResMode ||
        curSettings.graphicsQuality !== lastQuality
      ) {
        syncCanvasMetrics();
      }

      if (cachedCtx && cachedCssW > 1 && cachedCssH > 1) {
        cachedCtx.setTransform(cachedDpr, 0, 0, cachedDpr, 0, 0);
        if (!pausedRef.current) {
          engine.update(dt);
        }
        engine.render(cachedCtx, cachedCssW, cachedCssH);
      }
      rafId = requestAnimationFrame(frame);
    };

    const unsubViewport = subscribeViewportChanges(() => {
      syncCanvasMetrics();
    });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvasRef.current) {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasMetrics();
      });
      resizeObserver.observe(canvasRef.current);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      unsubViewport();
      resizeObserver?.disconnect();
      unsubs.forEach((u) => u());
      engineRef.current = null;
    };
  }, [matchKey, mode, onlineSeed?.roomCode, onlineSeed?.matchNumber, onlineBotRoomCode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (paused || opponentLeftReason) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    canvasRectRef.current = { left: rect.left, top: rect.top };
    engineRef.current?.handlePointerDown(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (paused || opponentLeftReason) return;
    const { left, top } = canvasRectRef.current;
    engineRef.current?.handlePointerMove(e.clientX - left, e.clientY - top);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    engineRef.current?.handlePointerUp();
  };

  const handleAdjustDistance = (delta: number) => {
    sound.playClick();
    engineRef.current?.adjustTrainingDistance(delta);
  };

  const handleCycleWind = () => {
    sound.playClick();
    engineRef.current?.cycleTrainingWind();
  };

  const handleSetTrainingDummyMode = (nextMode: TrainingDummyMode) => {
    engineRef.current?.setTrainingDummyMode(nextMode);
  };

  const handleCycleTrainingDeathEffect = () => {
    const pool: DeathEffectId[] =
      unlockedDeathEffects && unlockedDeathEffects.length > 0
        ? unlockedDeathEffects
        : ['tombstone'];
    const currentId = hud?.trainingDeathEffectId ?? leftDeathEffectId;
    const idx = pool.indexOf(currentId);
    const nextId = pool[(idx + 1) % pool.length] ?? currentId;
    engineRef.current?.setLeftDeathEffect(nextId);
    onSelectDeathEffect?.(nextId);
  };

  const handleFinishTraining = () => {
    sound.playClick();
    engineRef.current?.finishTraining();
  };

  const handleZoomStep = (dir: 'in' | 'out') => {
    sound.playClick();
    engineRef.current?.stepZoom(dir);
  };

  const handleToggleMapZoom = () => {
    sound.playClick();
    engineRef.current?.toggleOverviewZoom();
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (paused || opponentLeftReason) return;
    if (Math.abs(e.deltaY) < 8) return;
    engineRef.current?.stepZoom(e.deltaY > 0 ? 'out' : 'in');
  };

  const handleSkipKillCam = () => {
    sound.playClick();
    engineRef.current?.skipKillCam();
  };

  const handleTogglePower = (powerId: BattlePowerId) => {
    engineRef.current?.toggleBattlePower(powerId);
  };

  const handleWalkPress = (dir: -1 | 1) => {
    if (paused || opponentLeftReason) return;
    engineRef.current?.setWalkDirection(dir);
  };

  const handleWalkRelease = () => {
    engineRef.current?.setWalkDirection(0);
  };

  useEffect(() => {
    let leftHeld = false;
    let rightHeld = false;

    const syncWalkKeys = () => {
      if (paused || opponentLeftReason) {
        engineRef.current?.setWalkDirection(0);
        return;
      }
      const dir: -1 | 0 | 1 =
        leftHeld && !rightHeld ? -1 : rightHeld && !leftHeld ? 1 : 0;
      engineRef.current?.setWalkDirection(dir);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (paused || opponentLeftReason) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (hud?.phase === 'KILLCAM') {
        if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          engineRef.current?.skipKillCam();
        }
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (!leftHeld) {
          leftHeld = true;
          syncWalkKeys();
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (!rightHeld) {
          rightHeld = true;
          syncWalkKeys();
        }
        return;
      }
      if (e.key === '1') {
        engineRef.current?.toggleBattlePower('freeze');
      } else if (e.key === '2') {
        engineRef.current?.toggleBattlePower('double_shot');
      } else if (e.key === '3') {
        engineRef.current?.toggleBattlePower('triple_shot');
      } else if (e.key === '4') {
        engineRef.current?.toggleBattlePower('shield');
      } else if (e.key === '5') {
        engineRef.current?.toggleBattlePower('invisible');
      } else if (e.key === '6') {
        engineRef.current?.toggleBattlePower('paper_plane');
      } else if (e.key === 'z' || e.key === 'Z' || e.key === 'm' || e.key === 'M') {
        engineRef.current?.toggleOverviewZoom();
      } else if (e.key === '-' || e.key === '_') {
        engineRef.current?.stepZoom('out');
      } else if (e.key === '+' || e.key === '=') {
        engineRef.current?.stepZoom('in');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        leftHeld = false;
        syncWalkKeys();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        rightHeld = false;
        syncWalkKeys();
      }
    };

    const onBlur = () => {
      leftHeld = false;
      rightHeld = false;
      engineRef.current?.setWalkDirection(0);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      engineRef.current?.setWalkDirection(0);
    };
  }, [paused, opponentLeftReason, hud?.phase]);

  const activeBubbleId = sanitizeChatBubbleId(selectedChatBubble);

  const appendLocalChat = (
    side: 'left' | 'right',
    slotId: string,
    nick: string,
    text: string,
    emojiId?: string,
    bubbleId: ChatBubbleId = activeBubbleId
  ) => {
    const msg: MatchChatMessage = {
      id: `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      clientId: localClientId || side,
      side,
      slotId,
      nick,
      text,
      emojiId,
      bubbleId,
      timestamp: Date.now(),
    };
    setMatchChatMessages((prev) => [...prev, msg].slice(-40));
    engineRef.current?.showEmote(side, text, slotId, { emojiId: emojiId ?? null, bubbleId });
  };

  const maybeScheduleBotReply = () => {
    if (mode === 'duel_online' || mode === 'duel_local' || mode === 'training') return;
    if (Math.random() >= 0.45) return;
    const replies: Array<{ text: string; emojiId: string; bubble: ChatBubbleId }> = [
      { text: 'Boa!', emojiId: 'clap', bubble: 'classic' },
      { text: 'Na mosca!', emojiId: 'boom', bubble: 'inferno_magma' },
      { text: 'GG!', emojiId: 'cool', bubble: 'royal_gold' },
      { text: 'Eita!', emojiId: 'eyes', bubble: 'neon_cyber' },
      { text: 'Calma!', emojiId: 'shaka', bubble: 'ice_crystal' },
    ];
    const pick = replies[Math.floor(Math.random() * replies.length)]!;
    window.setTimeout(() => {
      appendLocalChat('right', 'right_0', rightNick, pick.text, pick.emojiId, pick.bubble);
    }, 950);
  };

  const handleSendMatchChat = (text: string, emojiId?: string) => {
    sound.playClick();
    const clean = text.trim().slice(0, 80);
    if (!clean && !emojiId) return;
    if (mode === 'duel_online') {
      multiplayer.sendMatchChat(clean, emojiId, activeBubbleId);
    } else {
      appendLocalChat(
        'left',
        hud?.localSlotId ?? 'left_0',
        leftNick,
        clean,
        emojiId,
        activeBubbleId
      );
      maybeScheduleBotReply();
    }
  };

  const handleSendMatchEmoji = (emojiId: string, text?: string) => {
    sound.playClick();
    if (mode === 'duel_online') {
      multiplayer.sendEmote(undefined, emojiId, activeBubbleId);
    } else {
      engineRef.current?.showEmote('left', text ?? '', hud?.localSlotId ?? 'left_0', {
        emojiId,
        bubbleId: activeBubbleId,
      });
      if (Math.random() < 0.45 && mode !== 'duel_local' && mode !== 'training') {
        const botEmojis = ['thumbs_up', 'cool', 'clap', 'boom', 'wink', 'shaka'];
        const replyEmoji = botEmojis[Math.floor(Math.random() * botEmojis.length)]!;
        window.setTimeout(() => {
          engineRef.current?.showEmote('right', '', 'right_0', {
            emojiId: replyEmoji,
            bubbleId: 'neon_cyber',
          });
        }, 850);
      }
    }
  };

  const isTrainingMode = mode === 'training';
  const isOnlineMode = mode === 'duel_online';
  const isOnlineStyle = isOnlineMode || Boolean(onlineBotRoomCode);
  const displayRoomCode = onlineSeed?.roomCode ?? onlineBotRoomCode;

  const activeTeamFighter: HudFighterItem | null = hud
    ? [...hud.leftTeam, ...hud.rightTeam].find((f) => f.slotId === hud.activeSlotId) ?? null
    : null;
  const activeFighter =
    hud && (hud.activeTurn === 'left' ? hud.leftFighter : hud.rightFighter);
  const activeFighterLabel = activeTeamFighter?.label ?? activeFighter?.label ?? '';

  const isMyTurn =
    hud &&
    (isOnlineMode || mode === 'duel_ai'
      ? hud.activeSlotId === hud.localSlotId
      : true);

  const teamTag = hud && hud.teamSize > 1 ? `${hud.teamSize}x${hud.teamSize}` : null;

  const windAbs = hud ? Math.abs(hud.wind) : 0;
  const windToneClass =
    windAbs === 0
      ? 'text-slate-300'
      : windAbs <= 2
      ? 'text-sky-300'
      : windAbs <= 4
      ? 'text-amber-300'
      : 'text-rose-300';
  const windAriaLabel =
    !hud || hud.wind === 0
      ? 'Vento calmo'
      : hud.wind > 0
      ? `Vento para direita força ${hud.wind}`
      : `Vento para esquerda força ${Math.abs(hud.wind)}`;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden select-none bg-sky-300">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleCanvasWheel}
        className="block w-full h-full touch-none cursor-crosshair"
        aria-label="Arena de Arremesso -W"
      />

      {/* Clean, Subtle & Fluid Top HUD (hidden during Final KillCam broadcast) */}
      {hud && hud.phase !== 'KILLCAM' && (
        <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 pt-safe px-safe landscape-hud-top sm:px-5">
          <div className="max-w-6xl mx-auto flex items-start justify-between gap-2 sm:gap-3">
            {/* Top-Left Slot: Upper FPS Counter, Compact Map/Zoom Bar & Training Stats */}
            <div className="min-w-[116px] sm:min-w-[148px] flex flex-col items-start gap-1.5">
              {settings.showFpsCounter && (
                <div
                  className="landscape-hud-fps inline-flex items-center gap-1.5 font-mono-num text-[10.5px] font-bold tracking-tight text-white/90 bg-slate-950/22 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-white/15 [text-shadow:0_1px_2px_rgba(2,6,23,0.85)]"
                  aria-hidden="true"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  {actualFps} FPS
                </div>
              )}

              {/* Compact Translucent Camera Zoom / Map Bar (top-left — never covers bottom powers) */}
              {!paused &&
                !opponentLeftReason &&
                hud.phase !== 'DEATH_ANIM' &&
                hud.phase !== 'MATCH_END' && (
                  <div className="pointer-events-auto landscape-hud-zoom inline-flex items-center gap-0.5 bg-slate-950/24 backdrop-blur-md p-0.5 rounded-xl border border-white/16 shadow-[0_4px_14px_rgba(2,6,23,0.18)]">
                    <button
                      type="button"
                      onClick={() => handleZoomStep('out')}
                      disabled={hud.zoomMode === 'overview'}
                      className="min-h-[32px] min-w-[30px] flex items-center justify-center rounded-lg text-white hover:bg-white/15 disabled:opacity-35 transition-colors [filter:drop-shadow(0_1px_2px_rgba(2,6,23,0.8))]"
                      aria-label="Afastar câmera"
                      title="Afastar câmera (-)"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleMapZoom}
                      className={`min-h-[32px] px-2 rounded-lg text-[11px] font-bold flex items-center gap-1 whitespace-nowrap transition-colors [text-shadow:0_1px_2px_rgba(2,6,23,0.75)] ${
                        hud.zoomMode === 'overview'
                          ? 'bg-amber-400/90 text-slate-950 [text-shadow:none]'
                          : hud.zoomMode === 'medium'
                          ? 'bg-sky-500/60 text-white'
                          : 'bg-white/12 hover:bg-white/22 text-white'
                      }`}
                      aria-label="Alternar visão do mapa para localizar oponente"
                      title="Ver mapa e posição do oponente (Z)"
                    >
                      <CameraZoomLensIcon size={14} />
                      {hud.zoomMode === 'overview'
                        ? 'Mapa'
                        : hud.zoomMode === 'medium'
                        ? 'Médio'
                        : 'Perto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleZoomStep('in')}
                      disabled={hud.zoomMode === 'normal'}
                      className="min-h-[32px] min-w-[30px] flex items-center justify-center rounded-lg text-white hover:bg-white/15 disabled:opacity-35 transition-colors [filter:drop-shadow(0_1px_2px_rgba(2,6,23,0.8))]"
                      aria-label="Aproximar câmera"
                      title="Aproximar câmera (+)"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              {isTrainingMode && hud.trainingTarget && (
                <div className="bg-slate-950/26 backdrop-blur-md text-white px-2.5 py-1.5 rounded-xl border border-white/16 shadow-[0_4px_14px_rgba(2,6,23,0.2)] [text-shadow:0_1px_2px_rgba(2,6,23,0.85)]">
                  <div className="text-[10px] text-white/85 leading-none font-mono-num">
                    {hud.trainingDummyMode === 'bot' ? 'Treino · BOT' : 'Treino · Alvo'} · HS {hud.trainingTarget.headshots}
                  </div>
                  <div className="font-mono-num text-xs sm:text-sm font-extrabold mt-0.5 leading-none">
                    {hud.trainingTarget.hits}/{hud.trainingTarget.shots}
                    <span className="text-[11px] font-bold text-amber-300 ml-1.5">
                      Seq {hud.trainingTarget.streak}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Center Translucent Telemetry Island: Mode, Distance, Intuitive Wind & Live Timer */}
            <div className="flex flex-col items-center bg-slate-950/24 backdrop-blur-md text-white px-3 sm:px-4 py-1.5 rounded-2xl border border-white/18 shadow-[0_6px_22px_rgba(2,6,23,0.18)] [text-shadow:0_1px_3px_rgba(2,6,23,0.88)]">
              <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-mono-num font-semibold">
                {(isRanked || teamTag || (isOnlineStyle && displayRoomCode)) && (
                  <>
                    <div className="flex flex-col items-start leading-none">
                      <span className="text-[8.5px] uppercase tracking-wider text-white/65 font-bold">
                        {isRanked ? 'Modo' : teamTag ? 'Time' : 'Sala'}
                      </span>
                      <span
                        className={`text-[11px] sm:text-xs font-extrabold mt-0.5 ${
                          isRanked ? 'text-amber-200' : 'text-emerald-200'
                        }`}
                      >
                        {isRanked
                          ? `Ranq.${teamTag ? ` ${teamTag}` : ''}`
                          : teamTag
                          ? teamTag
                          : displayRoomCode}
                      </span>
                    </div>
                    <span aria-hidden="true" className="w-px h-6 bg-white/18" />
                  </>
                )}

                {/* Intuitive Directional Wind Indicator + 5-Bar Strength Meter */}
                <div
                  className="flex items-center gap-1.5"
                  title={windAriaLabel}
                  aria-label={windAriaLabel}
                >
                  <WindGaugeIcon wind={hud.wind} size={22} />
                  <div className="flex flex-col items-start leading-none">
                    <div className="flex items-center gap-1">
                      <span className="text-[8.5px] uppercase tracking-wider text-white/70 font-bold">
                        Vento
                      </span>
                      <span className={`font-extrabold text-[11px] sm:text-xs ${windToneClass}`}>
                        {windAbs === 0
                          ? 'Calmo'
                          : hud.wind > 0
                          ? `${windAbs} →`
                          : `← ${windAbs}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 mt-1" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((bar) => {
                        const active = windAbs >= bar;
                        const barColor =
                          windAbs <= 2
                            ? 'bg-sky-300'
                            : windAbs <= 4
                            ? 'bg-amber-300'
                            : 'bg-rose-400';
                        return (
                          <span
                            key={bar}
                            className={`h-1 w-2.5 rounded-full transition-colors ${
                              active ? barColor : 'bg-white/20'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Intuitive Live Turn Timer + Smooth Progress Bar */}
                {!isTrainingMode &&
                  (hud.phase === 'AIMING' ||
                    hud.phase === 'FINISH_HIM' ||
                    hud.phase === 'AI_THINKING' ||
                    hud.phase === 'REMOTE_WAITING') && (() => {
                    const secs = Math.max(0, Math.ceil(hud.turnTimeLeft));
                    const totalSecs = Math.max(1, hud.turnTimeLimit || 15);
                    const pct = Math.max(0, Math.min(100, (hud.turnTimeLeft / totalSecs) * 100));
                    const isUrgent = secs <= 3;
                    const isWarn = secs <= 5 && secs > 3;
                    return (
                      <>
                        <span aria-hidden="true" className="w-px h-6 bg-white/18" />
                        <div
                          className={`flex flex-col items-center leading-none min-w-[46px] px-1.5 py-0.5 rounded-lg transition-colors ${
                            isUrgent
                              ? 'bg-rose-500/32 border border-rose-300/60 animate-pulse'
                              : isWarn
                              ? 'bg-amber-500/22 border border-amber-300/45'
                              : 'bg-white/[0.06] border border-white/12'
                          }`}
                          title={`Tempo restante do turno: ${secs}s`}
                        >
                          <div className="flex items-center gap-1">
                            <Clock
                              className={`w-3 h-3 ${
                                isUrgent
                                  ? 'text-rose-200'
                                  : isWarn
                                  ? 'text-amber-200'
                                  : 'text-sky-200'
                              }`}
                            />
                            <span
                              className={`font-extrabold text-xs sm:text-[13px] ${
                                isUrgent
                                  ? 'text-rose-100'
                                  : isWarn
                                  ? 'text-amber-100'
                                  : 'text-white'
                              }`}
                            >
                              {secs}s
                            </span>
                          </div>
                          <div className="w-full h-1 rounded-full bg-slate-950/45 overflow-hidden mt-1">
                            <div
                              className={`h-full rounded-full transition-all duration-150 ${
                                isUrgent
                                  ? 'bg-rose-400'
                                  : isWarn
                                  ? 'bg-amber-300'
                                  : 'bg-emerald-300'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </>
                    );
                  })()}
              </div>
            </div>

            {/* Right Subtle Translucent Controls */}
            <div className="min-w-[116px] sm:min-w-[148px] flex items-start justify-end">
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleSound();
                  }}
                  className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] flex items-center justify-center rounded-xl bg-slate-950/24 text-white hover:bg-slate-950/40 border border-white/18 backdrop-blur-md transition-all active:scale-95 [filter:drop-shadow(0_1px_2px_rgba(2,6,23,0.75))]"
                  aria-label={soundEnabled ? 'Silenciar áudio' : 'Ativar áudio'}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setPaused((p) => !p);
                  }}
                  className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] flex items-center justify-center rounded-xl bg-slate-950/24 text-white hover:bg-slate-950/40 border border-white/18 backdrop-blur-md transition-all active:scale-95 [filter:drop-shadow(0_1px_2px_rgba(2,6,23,0.75))]"
                  aria-label="Menu da partida"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upgraded Expressive Floating Turn & VS Matchup Banners */}
      {hud?.turnBanner && hud.phase !== 'KILLCAM' && !paused && !opponentLeftReason && (() => {
        const raw = hud.turnBanner;
        const vsMatch = raw.match(/^(?:([^·]+?)\s*·\s*)?(.+?)\s+vs\s+(.+)$/i);
        const isYourTurn = /sua vez/i.test(raw);
        const isFinish = hud.isFinishHim || /golpe final/i.test(raw);
        const opponentTurnMatch = !vsMatch && !isYourTurn && !isFinish ? raw.match(/^(?:([^·]+?)\s*·\s*)?(Vez d[eo]\s+)(.+)$/i) : null;

        return (
          <div className="pointer-events-none fixed top-[4.6rem] sm:top-20 landscape-hud-banner left-0 right-0 z-20 flex justify-center px-4">
            {vsMatch ? (
              <div
                key={raw}
                className="flex flex-col items-center gap-1 px-5 sm:px-7 py-2 rounded-2xl bg-gradient-to-b from-slate-950/52 via-slate-950/44 to-slate-950/38 backdrop-blur-md border border-amber-300/24 shadow-[0_10px_28px_rgba(2,6,23,0.38)]"
              >
                {vsMatch[1] && (
                  <span className="font-epic text-[10px] sm:text-[11px] font-bold tracking-[0.26em] text-amber-300/90 uppercase">
                    {vsMatch[1].trim()}
                  </span>
                )}
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  <span className="animate-vs-left font-battle text-lg sm:text-2xl font-extrabold italic tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-100 to-sky-300 drop-shadow-[0_2px_10px_rgba(56,189,248,0.45)] max-w-[130px] sm:max-w-[200px] truncate">
                    {vsMatch[2].trim()}
                  </span>
                  <span className="animate-vs-crest relative inline-flex items-center justify-center font-epic text-sm sm:text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)] px-1">
                    VS
                  </span>
                  <span className="animate-vs-right font-battle text-lg sm:text-2xl font-extrabold italic tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-rose-100 to-rose-300 drop-shadow-[0_2px_10px_rgba(251,113,133,0.45)] max-w-[130px] sm:max-w-[200px] truncate">
                    {vsMatch[3].trim()}
                  </span>
                </div>
                <div className="animate-banner-wing w-40 sm:w-56 h-[1.5px] bg-gradient-to-r from-transparent via-amber-300/75 to-transparent" />
              </div>
            ) : isFinish ? (
              <div
                key={raw}
                className="animate-banner-enter flex flex-col items-center px-6 sm:px-8 py-2 rounded-2xl bg-gradient-to-r from-red-950/62 via-rose-900/56 to-red-950/62 backdrop-blur-md border border-amber-400/45 shadow-[0_10px_28px_rgba(185,28,28,0.38)]"
              >
                <div className="flex items-center gap-3">
                  <span className="animate-banner-wing w-7 sm:w-10 h-[1.5px] bg-gradient-to-r from-transparent to-amber-300" />
                  <span className="font-epic text-lg sm:text-2xl font-black tracking-[0.14em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-orange-500 drop-shadow-[0_2px_12px_rgba(251,191,36,0.55)]">
                    {raw}
                  </span>
                  <span className="animate-banner-wing w-7 sm:w-10 h-[1.5px] bg-gradient-to-l from-transparent to-amber-300" />
                </div>
              </div>
            ) : isYourTurn ? (
              <div
                key={raw}
                className="animate-banner-enter relative overflow-hidden flex flex-col items-center px-6 sm:px-8 py-1.5 sm:py-2 rounded-2xl bg-slate-950/42 backdrop-blur-md border border-emerald-300/38 shadow-[0_10px_26px_rgba(6,78,59,0.28)]"
              >
                <div className="flex items-center gap-3">
                  <span className="animate-banner-wing w-6 sm:w-9 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-300 to-amber-200" />
                  <span className="font-epic text-base sm:text-xl font-black tracking-[0.16em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-emerald-200 to-amber-300 drop-shadow-[0_2px_10px_rgba(52,211,153,0.45)]">
                    {raw}
                  </span>
                  <span className="animate-banner-wing w-6 sm:w-9 h-[1.5px] bg-gradient-to-l from-transparent via-emerald-300 to-amber-200" />
                </div>
              </div>
            ) : opponentTurnMatch ? (
              <div
                key={raw}
                className="animate-banner-enter flex items-center gap-2 px-5 sm:px-6 py-1.5 sm:py-2 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-white/20 shadow-[0_8px_22px_rgba(2,6,23,0.32)]"
              >
                {opponentTurnMatch[1] && (
                  <span className="font-epic text-[10px] font-bold tracking-[0.18em] text-amber-300/90 uppercase">
                    {opponentTurnMatch[1].trim()} ·
                  </span>
                )}
                <span className="font-battle text-xs sm:text-sm font-semibold tracking-wide text-slate-200">
                  {opponentTurnMatch[2].trim()}
                </span>
                <span className="font-battle text-base sm:text-lg font-extrabold italic tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-sky-200 max-w-[150px] sm:max-w-[220px] truncate">
                  {opponentTurnMatch[3].trim()}
                </span>
              </div>
            ) : (
              <div
                key={raw}
                className="animate-banner-enter px-5 py-1.5 rounded-2xl bg-slate-950/38 backdrop-blur-md border border-white/20 shadow-lg font-battle text-sm sm:text-base font-bold tracking-wide text-white"
              >
                {raw}
              </div>
            )}
          </div>
        );
      })()}

      {/* Cinematic Final KillCam (Câmera da Última Morte) Broadcast Overlay */}
      {hud?.phase === 'KILLCAM' && hud.killCam && !opponentLeftReason && (
        <div
          className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between"
          role="region"
          aria-label="Final KillCam - Câmera da Última Morte"
        >
          {/* Sleek Minimal Top Cinema Letterbox */}
          <div className="bg-[#040814]/88 backdrop-blur-md border-b border-amber-400/18 pt-safe px-4 sm:px-6 py-2 shadow-[0_8px_24px_rgba(2,6,23,0.65)]">
            <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5">
              <span
                className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.85)]"
                aria-hidden="true"
              />
              <Video className="w-3.5 h-3.5 text-amber-300/90 shrink-0" />
              <span className="font-epic text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-white/90 whitespace-nowrap">
                Final KillCam
              </span>
              {hud.killCam.isSlowMo && (
                <>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="font-mono-num text-[11px] font-semibold text-amber-300/90 whitespace-nowrap">
                    {hud.killCam.speedMultiplier.toFixed(1)}x
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Bottom Cinema Letterbox, Timeline & Skip Control */}
          <div className="bg-[#040814]/90 backdrop-blur-md border-t border-sky-400/18 pb-safe px-4 sm:px-6 py-2.5 shadow-[0_-8px_24px_rgba(2,6,23,0.68)]">
            <div className="max-w-5xl mx-auto flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-300 mb-1.5">
                  <span className="font-medium text-slate-300/90">
                    Câmera da Última Morte
                  </span>
                  <span className="text-amber-300 font-bold">
                    {Math.round(hud.killCam.progress * 100)}%
                  </span>
                </div>
                <div className="relative h-1.5 rounded-full bg-slate-800/90 overflow-hidden border border-white/10">
                  <div
                    className={`h-full origin-left transition-transform duration-75 ${
                      hud.killCam.isSlowMo
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-rose-400'
                        : 'bg-gradient-to-r from-sky-400 to-amber-300'
                    }`}
                    style={{
                      transform: `scaleX(${Math.max(0.02, hud.killCam.progress)})`,
                    }}
                  />
                  {/* Golden Impact Point Marker */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.95)]"
                    style={{ left: `${Math.round(hud.killCam.impactProgress * 100)}%` }}
                    title="Momento do golpe fatal"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSkipKillCam}
                className="pointer-events-auto tab-btn-interactive min-h-[44px] px-4 py-2 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-white text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FastForward className="w-4 h-4 text-amber-300" />
                Pular
              </button>
            </div>
          </div>
        </div>
      )}

      {isTrainingMode &&
        guidedTutorial &&
        hud &&
        hud.trainingTarget &&
        !paused &&
        !opponentLeftReason &&
        !hud.isDragging && (
          <TrainingTutorialBar
            shots={hud.trainingTarget.shots}
            hits={hud.trainingTarget.hits}
            dummyMode={hud.trainingDummyMode ?? 'target'}
            onDismiss={() => onDismissGuidedTutorial?.()}
          />
        )}

      {/* Bottom Thumb-Zone Contextual Bar */}
      {hud && hud.phase !== 'KILLCAM' && !paused && !opponentLeftReason && !hud.isDragging && (
        <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 pb-safe px-safe landscape-hud-bottom flex justify-center">
          {isTrainingMode && hud.phase === 'AIMING' ? (() => {
            const trainingMode: TrainingDummyMode = hud.trainingDummyMode ?? 'target';
            const activeEffId = hud.trainingDeathEffectId ?? leftDeathEffectId;
            const activeEffDef = DEATH_EFFECT_MAP[activeEffId];
            const canCycleEffect = (unlockedDeathEffects?.length ?? 1) > 1;
            return (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-slate-950/28 backdrop-blur-md p-1.5 rounded-2xl border border-white/16 shadow-[0_6px_22px_rgba(2,6,23,0.22)] [text-shadow:0_1px_2px_rgba(2,6,23,0.85)]">
              <div
                className="flex items-center p-0.5 rounded-xl bg-slate-950/32 border border-white/14"
                role="group"
                aria-label="Tipo de alvo no treino"
              >
                <button
                  type="button"
                  onClick={() => handleSetTrainingDummyMode('target')}
                  className={`min-h-[44px] px-2.5 sm:px-3 rounded-[10px] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    trainingMode === 'target'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Target className="w-3.5 h-3.5 shrink-0" />
                  Alvo
                </button>
                <button
                  type="button"
                  onClick={() => handleSetTrainingDummyMode('bot')}
                  className={`min-h-[44px] px-2.5 sm:px-3 rounded-[10px] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    trainingMode === 'bot'
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5 shrink-0" />
                  BOT
                </button>
              </div>
              {trainingMode === 'bot' && (
                <button
                  type="button"
                  onClick={handleCycleTrainingDeathEffect}
                  disabled={!canCycleEffect}
                  className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/35 text-amber-100 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-75"
                  title={
                    canCycleEffect
                      ? 'Trocar efeito de morte para testar no BOT'
                      : 'Efeito de morte equipado'
                  }
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="max-w-[128px] truncate">
                    {activeEffDef?.name ?? 'Efeito'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleWalkPress(-1);
                }}
                onPointerUp={handleWalkRelease}
                onPointerLeave={handleWalkRelease}
                onPointerCancel={handleWalkRelease}
                className="min-h-[44px] min-w-[44px] px-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-white text-xs font-bold flex items-center justify-center transition-colors"
                aria-label="Andar para esquerda"
                title="Andar para esquerda (A / ←)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleWalkPress(1);
                }}
                onPointerUp={handleWalkRelease}
                onPointerLeave={handleWalkRelease}
                onPointerCancel={handleWalkRelease}
                className="min-h-[44px] min-w-[44px] px-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-white text-xs font-bold flex items-center justify-center transition-colors"
                aria-label="Andar para direita"
                title="Andar para direita (D / →)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleAdjustDistance(-5)}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
                aria-label="Aproximar alvo em 5 metros"
              >
                <Minus className="w-3.5 h-3.5" />
                5m
              </button>
              <button
                type="button"
                onClick={() => handleAdjustDistance(5)}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
                aria-label="Afastar alvo em 5 metros"
              >
                <Plus className="w-3.5 h-3.5" />
                5m
              </button>
              <button
                type="button"
                onClick={handleCycleWind}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <WindGaugeIcon wind={hud.wind} size={18} />
                Vento
              </button>
              <button
                type="button"
                onClick={handleFinishTraining}
                className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                Encerrar
              </button>
            </div>
            );
          })() : (hud.phase === 'AIMING' || hud.phase === 'FINISH_HIM') && isMyTurn ? (() => {
            const curEnergy = activeTeamFighter?.energy ?? activeFighter?.energy ?? 100;
            const maxEnergy = activeTeamFighter?.maxEnergy ?? activeFighter?.maxEnergy ?? 100;
            const energyPct = Math.max(0, Math.min(100, Math.round((curEnergy / Math.max(1, maxEnergy)) * 100)));
            const sel = hud.selectedPowers;
            const selectedCost =
              (sel.paperPlane ? BATTLE_POWER_COSTS.paper_plane : 0) +
              (sel.freeze ? BATTLE_POWER_COSTS.freeze : 0) +
              (sel.doubleShot ? BATTLE_POWER_COSTS.double_shot : 0) +
              (sel.tripleShot ? BATTLE_POWER_COSTS.triple_shot : 0);

            const freezeUsesLeft =
              activeTeamFighter?.freezeUsesLeft ??
              activeFighter?.freezeUsesLeft ??
              MAX_POWER_USES_PER_MATCH.freeze;
            const planeUsesLeft =
              activeTeamFighter?.paperPlaneUsesLeft ??
              activeFighter?.paperPlaneUsesLeft ??
              MAX_POWER_USES_PER_MATCH.paper_plane;
            const shieldUsesLeft =
              activeTeamFighter?.shieldUsesLeft ??
              activeFighter?.shieldUsesLeft ??
              MAX_POWER_USES_PER_MATCH.shield;
            const invisibleUsesLeft =
              activeTeamFighter?.invisibleUsesLeft ??
              activeFighter?.invisibleUsesLeft ??
              MAX_POWER_USES_PER_MATCH.invisible;

            const shieldHp = activeTeamFighter?.shieldHp ?? activeFighter?.shieldHp ?? 0;
            const shieldMaxHp = activeTeamFighter?.shieldMaxHp ?? activeFighter?.shieldMaxHp ?? 0;
            const shieldTurns = activeTeamFighter?.shieldTurns ?? activeFighter?.shieldTurns ?? 0;
            const shieldCooldownTurns =
              activeTeamFighter?.shieldCooldownTurns ?? activeFighter?.shieldCooldownTurns ?? 0;
            const shieldActive = shieldTurns > 0 && shieldHp > 0;
            const shieldPct =
              shieldActive && shieldMaxHp > 0
                ? Math.max(1, Math.ceil((shieldHp / shieldMaxHp) * 100))
                : 0;

            const invisibleTurns =
              activeTeamFighter?.invisibleTurns ?? activeFighter?.invisibleTurns ?? 0;
            const invisibleActive = invisibleTurns > 0;

            const freezeDepleted = freezeUsesLeft <= 0;
            const planeDepleted = planeUsesLeft <= 0;
            const shieldDepleted = shieldUsesLeft <= 0;
            const invisibleDepleted = invisibleUsesLeft <= 0;

            const costWithoutDouble = selectedCost - (sel.doubleShot ? BATTLE_POWER_COSTS.double_shot : 0);
            const costWithoutTriple = selectedCost - (sel.tripleShot ? BATTLE_POWER_COSTS.triple_shot : 0);
            const canEnableDouble =
              sel.doubleShot ||
              curEnergy >= BATTLE_POWER_COSTS.double_shot ||
              curEnergy >= costWithoutDouble + BATTLE_POWER_COSTS.double_shot;
            const canEnableTriple =
              sel.tripleShot ||
              curEnergy >= BATTLE_POWER_COSTS.triple_shot ||
              curEnergy >= costWithoutTriple + BATTLE_POWER_COSTS.triple_shot;

            return (
              <div className="pointer-events-auto flex flex-col items-center w-full max-w-[99vw] sm:max-w-4xl px-1.5">
                <div className="flex items-center gap-1.5 sm:gap-2 max-w-full bg-slate-950/26 backdrop-blur-md px-2 sm:px-3 py-1.5 rounded-2xl border border-white/16 shadow-[0_6px_22px_rgba(2,6,23,0.22),inset_0_1px_0_rgba(255,255,255,0.12)] [text-shadow:0_1px_2px_rgba(2,6,23,0.85)]">
                  {/* Ergonomic Walk Controls */}
                  <div className="flex items-center gap-1 pr-1.5 border-r border-white/15 shrink-0">
                    <button
                      type="button"
                      disabled={curEnergy <= 1}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleWalkPress(-1);
                      }}
                      onPointerUp={handleWalkRelease}
                      onPointerLeave={handleWalkRelease}
                      onPointerCancel={handleWalkRelease}
                      className="min-h-[42px] min-w-[38px] sm:min-w-[42px] rounded-xl bg-white/[0.12] hover:bg-sky-400/30 active:scale-95 active:bg-sky-400/45 disabled:opacity-30 text-white border border-white/16 flex items-center justify-center transition-all"
                      aria-label="Andar para esquerda"
                      title="Andar para esquerda (A / ←)"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      type="button"
                      disabled={curEnergy <= 1}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleWalkPress(1);
                      }}
                      onPointerUp={handleWalkRelease}
                      onPointerLeave={handleWalkRelease}
                      onPointerCancel={handleWalkRelease}
                      className="min-h-[42px] min-w-[38px] sm:min-w-[42px] rounded-xl bg-white/[0.12] hover:bg-sky-400/30 active:scale-95 active:bg-sky-400/45 disabled:opacity-30 text-white border border-white/16 flex items-center justify-center transition-all"
                      aria-label="Andar para direita"
                      title="Andar para direita (D / →)"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>

                  {/* Slim Fluid Energy + Delay Gauge */}
                  <div className="flex flex-col justify-center min-w-[66px] sm:min-w-[84px] pr-1.5 sm:pr-2 border-r border-white/15 shrink-0">
                    <div className="flex items-center justify-between text-[10px] font-mono-num font-bold leading-none mb-1">
                      <Zap className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="text-white">
                        {curEnergy}
                        {selectedCost > 0 ? (
                          <span className="text-amber-200">-{selectedCost}</span>
                        ) : (
                          <span className="text-white/70">/{maxEnergy}</span>
                        )}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-950/45 overflow-hidden border border-white/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 transition-all duration-150"
                        style={{ width: `${energyPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-mono-num leading-none mt-1 text-white/75">
                      <span>DL</span>
                      <span
                        className={`font-extrabold ${
                          hud.canStealNextTurn ? 'text-amber-200' : 'text-sky-200'
                        }`}
                      >
                        +{hud.estimatedShotDelay}
                      </span>
                    </div>
                  </div>

                  {/* Sleek Scroll-Safe 6-Power Tactical Dock */}
                  <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
                    {/* 1: Gelo */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('freeze')}
                      disabled={!sel.freeze && (freezeDepleted || curEnergy < BATTLE_POWER_COSTS.freeze)}
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        sel.freeze
                          ? 'bg-gradient-to-b from-sky-300 to-cyan-400 text-slate-950 border-white shadow-[0_0_16px_rgba(56,189,248,0.68)]'
                          : 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-50 border-sky-400/32 disabled:opacity-30 disabled:cursor-not-allowed'
                      }`}
                      title={`Gelo: congela quem acertar por até 5 turnos — descongela ao levar dano (${freezeUsesLeft}/${MAX_POWER_USES_PER_MATCH.freeze} · +${BATTLE_POWER_DELAYS.freeze} DL) — Tecla 1`}
                    >
                      <IcePowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="flex items-center gap-1 text-[10.5px] sm:text-[11px]">
                          <span className="hidden md:inline">Gelo</span>
                          <span
                            className={`font-mono-num text-[9px] px-1 rounded font-black ${
                              freezeDepleted
                                ? 'bg-rose-950/80 text-rose-300'
                                : sel.freeze
                                ? 'bg-slate-950/20 text-slate-950'
                                : 'bg-sky-950/75 text-sky-200'
                            }`}
                          >
                            {freezeUsesLeft}
                          </span>
                        </span>
                        <span
                          className={`font-mono-num text-[9px] font-bold ${
                            sel.freeze ? 'text-slate-900/80' : 'text-sky-300/90'
                          }`}
                        >
                          ⚡{BATTLE_POWER_COSTS.freeze}
                        </span>
                      </div>
                    </button>

                    {/* 2: 2x (Combinable with 3x!) */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('double_shot')}
                      disabled={!canEnableDouble}
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        sel.doubleShot
                          ? 'bg-gradient-to-b from-amber-300 to-orange-400 text-slate-950 border-white shadow-[0_0_16px_rgba(251,191,36,0.68)]'
                          : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-50 border-amber-400/32 disabled:opacity-30 disabled:cursor-not-allowed'
                      }`}
                      title={`2x: dispara 2 rajadas seguidas · Combina com 3x! (+${BATTLE_POWER_DELAYS.double_shot} DL) — Tecla 2`}
                    >
                      <DoubleShotPowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="text-[10.5px] sm:text-[11px]">2x</span>
                        <span
                          className={`font-mono-num text-[9px] font-bold ${
                            sel.doubleShot ? 'text-slate-900/80' : 'text-amber-300/90'
                          }`}
                        >
                          ⚡{BATTLE_POWER_COSTS.double_shot}
                        </span>
                      </div>
                    </button>

                    {/* 3: 3x (3 simultaneous projectiles, combinable with 2x!) */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('triple_shot')}
                      disabled={!canEnableTriple}
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        sel.tripleShot
                          ? 'bg-gradient-to-b from-orange-300 to-rose-400 text-slate-950 border-white shadow-[0_0_16px_rgba(249,115,22,0.72)]'
                          : 'bg-orange-500/15 hover:bg-orange-500/25 text-orange-50 border-orange-400/32 disabled:opacity-30 disabled:cursor-not-allowed'
                      }`}
                      title={`3x: 3 disparos simultâneos · Combina com 2x (95⚡)! (+${BATTLE_POWER_DELAYS.triple_shot} DL) — Tecla 3`}
                    >
                      <TripleShotPowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="text-[10.5px] sm:text-[11px]">3x</span>
                        <span
                          className={`font-mono-num text-[9px] font-bold ${
                            sel.tripleShot ? 'text-slate-900/80' : 'text-orange-300/90'
                          }`}
                        >
                          ⚡{BATTLE_POWER_COSTS.triple_shot}
                        </span>
                      </div>
                    </button>

                    {/* 4: Escudo Redondo (3 turnos, durabilidade %, recarga 2 turnos, máx. 2x) */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('shield')}
                      disabled={
                        shieldActive ||
                        shieldCooldownTurns > 0 ||
                        shieldDepleted ||
                        curEnergy < BATTLE_POWER_COSTS.shield
                      }
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        shieldActive
                          ? 'bg-gradient-to-b from-cyan-400/35 to-sky-700/55 text-cyan-100 border-cyan-300/80 shadow-[0_0_14px_rgba(56,189,248,0.5)]'
                          : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-50 border-cyan-400/32 disabled:opacity-35 disabled:cursor-not-allowed'
                      }`}
                      title={`Escudo redondo (3 turnos · durabilidade % · recarga 2 turnos · ${shieldUsesLeft}/${MAX_POWER_USES_PER_MATCH.shield} usos) — Tecla 4`}
                    >
                      <ShieldPowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="flex items-center gap-1 text-[10.5px] sm:text-[11px]">
                          {shieldActive ? (
                            <span className="font-mono-num text-cyan-200">{shieldPct}%</span>
                          ) : shieldCooldownTurns > 0 ? (
                            <span className="font-mono-num text-amber-300">CD {shieldCooldownTurns}T</span>
                          ) : (
                            <>
                              <span className="hidden md:inline">Escudo</span>
                              <span
                                className={`font-mono-num text-[9px] px-1 rounded font-black ${
                                  shieldDepleted
                                    ? 'bg-rose-950/80 text-rose-300'
                                    : 'bg-cyan-950/75 text-cyan-200'
                                }`}
                              >
                                {shieldUsesLeft}
                              </span>
                            </>
                          )}
                        </span>
                        <span className="font-mono-num text-[9px] font-bold text-cyan-300/90">
                          {shieldActive ? `${shieldTurns}T` : `⚡${BATTLE_POWER_COSTS.shield}`}
                        </span>
                      </div>
                    </button>

                    {/* 5: Invisível (3 turnos, oculto para inimigos, revelado ao levar dano, máx. 2x) */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('invisible')}
                      disabled={
                        invisibleActive ||
                        invisibleDepleted ||
                        curEnergy < BATTLE_POWER_COSTS.invisible
                      }
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        invisibleActive
                          ? 'bg-gradient-to-b from-violet-400/38 to-indigo-800/60 text-violet-100 border-violet-300/80 shadow-[0_0_14px_rgba(167,139,250,0.5)]'
                          : 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-50 border-violet-400/32 disabled:opacity-35 disabled:cursor-not-allowed'
                      }`}
                      title={`Invisível por 3 turnos (só aliados veem · qualquer dano revela · ${invisibleUsesLeft}/${MAX_POWER_USES_PER_MATCH.invisible} usos) — Tecla 5`}
                    >
                      <InvisiblePowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="flex items-center gap-1 text-[10.5px] sm:text-[11px]">
                          {invisibleActive ? (
                            <span className="font-mono-num text-violet-200">{invisibleTurns}T</span>
                          ) : (
                            <>
                              <span className="hidden md:inline">Invis.</span>
                              <span
                                className={`font-mono-num text-[9px] px-1 rounded font-black ${
                                  invisibleDepleted
                                    ? 'bg-rose-950/80 text-rose-300'
                                    : 'bg-violet-950/75 text-violet-200'
                                }`}
                              >
                                {invisibleUsesLeft}
                              </span>
                            </>
                          )}
                        </span>
                        <span className="font-mono-num text-[9px] font-bold text-violet-300/90">
                          {invisibleActive ? 'OCULTO' : `⚡${BATTLE_POWER_COSTS.invisible}`}
                        </span>
                      </div>
                    </button>

                    {/* 6: Avião de Papel */}
                    <button
                      type="button"
                      onClick={() => handleTogglePower('paper_plane')}
                      disabled={
                        !sel.paperPlane && (planeDepleted || curEnergy < BATTLE_POWER_COSTS.paper_plane)
                      }
                      className={`relative min-h-[44px] px-2 sm:px-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                        sel.paperPlane
                          ? 'bg-gradient-to-b from-emerald-300 to-teal-400 text-slate-950 border-white shadow-[0_0_16px_rgba(52,211,153,0.68)]'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-50 border-emerald-400/32 disabled:opacity-30 disabled:cursor-not-allowed'
                      }`}
                      title={`Avião: voa até onde cair (${planeUsesLeft}/${MAX_POWER_USES_PER_MATCH.paper_plane} · +${BATTLE_POWER_DELAYS.paper_plane} DL) — Tecla 6`}
                    >
                      <PaperPlanePowerIcon size={23} />
                      <div className="flex flex-col items-start leading-tight">
                        <span className="flex items-center gap-1 text-[10.5px] sm:text-[11px]">
                          <span className="hidden md:inline">Avião</span>
                          <span
                            className={`font-mono-num text-[9px] px-1 rounded font-black ${
                              planeDepleted
                                ? 'bg-rose-950/80 text-rose-300'
                                : sel.paperPlane
                                ? 'bg-slate-950/20 text-slate-950'
                                : 'bg-emerald-950/75 text-emerald-200'
                            }`}
                          >
                            {planeUsesLeft}
                          </span>
                        </span>
                        <span
                          className={`font-mono-num text-[9px] font-bold ${
                            sel.paperPlane ? 'text-slate-900/80' : 'text-emerald-300/90'
                          }`}
                        >
                          ⚡{BATTLE_POWER_COSTS.paper_plane}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            );
          })() : isOnlineMode && hud.phase === 'REMOTE_WAITING' ? (
            <div className="bg-slate-950/28 backdrop-blur-md text-amber-100 px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-bold border border-amber-300/28 shadow-[0_4px_16px_rgba(2,6,23,0.2)] [text-shadow:0_1px_2px_rgba(2,6,23,0.85)]">
              Aguardando jogada de {activeFighterLabel}...
            </div>
          ) : null}
        </div>
      )}

      {/* In-Match Chat & Emoji Overlay (all modes) */}
      {hud && !paused && !opponentLeftReason && hud.phase !== 'KILLCAM' && hud.phase !== 'MATCH_END' && (
        <div className="fixed bottom-[80px] right-2 sm:bottom-[88px] sm:right-4 z-40 pointer-events-auto">
          <MatchChatOverlay
            messages={matchChatMessages}
            selectedBubbleId={activeBubbleId}
            localSide={hud.localSlotId?.startsWith('right') ? 'right' : 'left'}
            onSendChat={handleSendMatchChat}
            onSendEmoji={handleSendMatchEmoji}
          />
        </div>
      )}

      {/* Opponent Disconnected Overlay */}
      {opponentLeftReason && (
        <div
          className="fixed inset-0 z-50 bg-[#030712]/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Partida encerrada"
        >
          <div className="w-full max-w-xs bg-[#0c172c] text-slate-100 rounded-2xl p-6 shadow-2xl border border-sky-400/20 text-center tab-panel-enter">
            <h2 className="font-display text-xl font-bold text-white">Oponente saiu</h2>
            <p className="text-sm text-slate-300 mt-1.5">{opponentLeftReason}</p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onExitToMenu();
              }}
              className="tab-btn-interactive mt-5 w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-950/50"
            >
              Voltar ao Menu
            </button>
          </div>
        </div>
      )}

      {/* Pause / Match Menu Overlay */}
      {paused && !opponentLeftReason && (
        <div
          className="fixed inset-0 z-40 bg-[#030712]/72 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Menu da Partida"
        >
          <div className="w-full max-w-xs bg-[#0c172c] text-slate-100 rounded-3xl p-6 shadow-2xl border border-sky-400/25 tab-panel-enter">
            <h2 className="font-display text-2xl font-bold text-center text-white">
              {isRanked ? 'Partida Ranqueada' : isOnlineMatch || isOnlineMode ? 'Partida Online' : 'Jogo Pausado'}
            </h2>
            <p className="text-sm text-slate-400 text-center mt-1">
              {isOnlineMode && onlineSeed?.roomCode
                ? `Sala ${onlineSeed.roomCode} · Arremesso -W`
                : 'Arremesso -W'}
            </p>

            {hud?.phase !== 'MATCH_END' && isRanked && (
              <div className="mt-4 rounded-2xl border border-rose-400/55 bg-rose-950/70 p-3 text-left flex items-start gap-2.5">
                <BanShieldIcon size={22} className="mt-0.5" />
                <div className="text-[11px] leading-snug text-rose-100">
                  <div className="font-extrabold text-rose-200 mb-0.5">
                    Punição de Abandono Ativa!
                  </div>
                  Sair agora cancela todas as recompensas e aplica banimento de{' '}
                  <span className="font-black text-amber-300">{nextRankedBanMinutes} min</span> na
                  Ranqueada (aumenta se abandonar novamente).
                </div>
              </div>
            )}

            {hud?.phase !== 'MATCH_END' && !isRanked && (isOnlineMatch || isOnlineMode) && (
              <div className="mt-4 rounded-2xl border border-amber-400/45 bg-amber-950/55 p-3 text-center text-[11px] leading-snug text-amber-100 font-semibold">
                Sair antes do fim da partida online cancela todas as recompensas (moedas, XP, chaves e pérolas).
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPaused(false);
                }}
                className="tab-btn-interactive w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-emerald-950/50"
              >
                <Play className="w-4 h-4" />
                Continuar
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenSettings();
                }}
                className="tab-btn-interactive w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/25 text-sky-100 font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Settings className="w-4 h-4" />
                Configurações
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPaused(false);
                  onExitToMenu();
                }}
                className={`tab-btn-interactive w-full min-h-[48px] px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap ${
                  isRanked && hud?.phase !== 'MATCH_END'
                    ? 'bg-rose-600/85 hover:bg-rose-500 border border-rose-300/40 text-white'
                    : 'bg-slate-800/85 hover:bg-slate-800 border border-slate-700 text-slate-200'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                {isRanked && hud?.phase !== 'MATCH_END'
                  ? 'Abandonar Ranqueada'
                  : isOnlineMatch || isOnlineMode
                  ? 'Sair Sem Recompensas'
                  : 'Voltar ao Menu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
