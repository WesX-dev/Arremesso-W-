import { onAuthStateChanged, User as FirebaseUser } from '@firebase/auth';
import {
  ComponentType,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { setUiPreviewsPaused } from './components/CharacterAvatar';
import { setBadgeClockPaused } from './components/CurrencyBadges';
import { LoadingScreen } from './components/LoadingScreen';
import { RareDropTicker } from './components/RareDropTicker';
import { TitleMenu } from './components/TitleMenu';
import type { LoadingFighterCard } from './components/BattleLoadingScreen';
import type { SeasonClaimPayload } from './components/RankedSeasonModal';
import type { ReportTarget } from './components/ReportPlayerModal';
import type { RealMoneyRechargeRequest, ShopTab } from './components/ShopModal';
import { auth, isAdminUser } from './firebase';
import {
  applyAdminFullUnlocks,
  buildAdminPricePreviewProgress,
  isAdminUnlockAllEnabled,
  setAdminUnlockAllEnabled,
} from './game/adminUnlock';

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 2
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => window.setTimeout(resolve, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

const BattleLoadingScreen = lazyWithRetry(() =>
  import('./components/BattleLoadingScreen').then((m) => ({ default: m.BattleLoadingScreen }))
);
const GameCanvas = lazyWithRetry(() =>
  import('./components/GameCanvas').then((m) => ({ default: m.GameCanvas }))
);
const AdminPanelModal = lazyWithRetry(() =>
  import('./components/AdminPanelModal').then((m) => ({ default: m.AdminPanelModal }))
);
const InitialCharacterModal = lazyWithRetry(() =>
  import('./components/CharacterChoiceModal').then((m) => ({ default: m.InitialCharacterModal }))
);
const PaidCharacterChangeModal = lazyWithRetry(() =>
  import('./components/CharacterChoiceModal').then((m) => ({ default: m.PaidCharacterChangeModal }))
);
const InspectPlayerModal = lazyWithRetry(() =>
  import('./components/InspectPlayerModal').then((m) => ({ default: m.InspectPlayerModal }))
);
const InviteOverlay = lazyWithRetry(() =>
  import('./components/InviteOverlay').then((m) => ({ default: m.InviteOverlay }))
);
const MatchEndModal = lazyWithRetry(() =>
  import('./components/MatchEndModal').then((m) => ({ default: m.MatchEndModal }))
);
const MultiplayerModal = lazyWithRetry(() =>
  import('./components/MultiplayerModal').then((m) => ({ default: m.MultiplayerModal }))
);
const PlayerDirectoryModal = lazyWithRetry(() =>
  import('./components/PlayerDirectoryModal').then((m) => ({ default: m.PlayerDirectoryModal }))
);
const ProfileModal = lazyWithRetry(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const RankedSeasonModal = lazyWithRetry(() =>
  import('./components/RankedSeasonModal').then((m) => ({ default: m.RankedSeasonModal }))
);
const GlobalLeaderboardModal = lazyWithRetry(() =>
  import('./components/GlobalLeaderboardModal').then((m) => ({
    default: m.GlobalLeaderboardModal,
  }))
);
const RosterSheet = lazyWithRetry(() =>
  import('./components/RosterSheet').then((m) => ({ default: m.RosterSheet }))
);
const SettingsScreen = lazyWithRetry(() =>
  import('./components/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);
const ReportPlayerModal = lazyWithRetry(() =>
  import('./components/ReportPlayerModal').then((m) => ({ default: m.ReportPlayerModal }))
);
const ShopModal = lazyWithRetry(() =>
  import('./components/ShopModal').then((m) => ({ default: m.ShopModal }))
);
const WeeklyRewardsModal = lazyWithRetry(() =>
  import('./components/WeeklyRewardsModal').then((m) => ({ default: m.WeeklyRewardsModal }))
);
const TutorialModal = lazyWithRetry(() =>
  import('./components/TutorialModal').then((m) => ({ default: m.TutorialModal }))
);
import {
  markTutorialCompleted,
  shouldAutoShowTutorial,
} from './game/tutorial';
import {
  getVipBonusMultiplier,
  getVipLevelForSpend,
  getVipTier,
  getVipUnlocksForLevel,
} from './game/cosmetics';
import {
  PET_MAP,
  WEAPON_MAP,
  getEquippedPetPendantInfo,
  getHighestUnlockedMasteryPendant,
  getLevelInfo,
  getPetAttributes,
  isPetPendantUnlocked,
  resolveArenaSelection,
  sanitizePetPendant,
  sanitizePetPendantLetter,
} from './game/data';
import { installViewportSync, syncGraphicsQualityAttribute } from './game/display';
import {
  findOnlinePlayerForFriend,
  findOnlinePlayerForProfile,
  isBlockedEntryMatching,
  isFriendEntryMatching,
  isPlayerBlocked,
} from './game/friends';
import {
  GACHA_CHEST_MAP,
  GachaChestId,
  GachaRollResult,
  rollGachaChest,
} from './game/gacha';
import { MultiplayerSnapshot, multiplayer } from './game/multiplayer';
import {
  BotFillMatchConfig,
  GlobalChatMessage,
  OnlinePlayerInfo,
  PendingInviteInfo,
  PlayerLoadout,
} from './game/multiplayerTypes';
import {
  CHAMPION_MIN_POINTS,
  calculateRankedResult,
  getCurrentRankedSeason,
  getSeasonWRewardForPoints,
} from './game/ranks';
import { getUnlockedRankRewards } from './game/rankRewards';
import {
  RareDropAlert,
  generateBotRareDropChatMessage,
  rareDropFromChatMessage,
} from './game/rareDrops';
import { sound } from './game/sound';
import {
  CHARACTER_CHANGE_COST_W,
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  NICK_CHANGE_COST_W,
  loadProgress,
  sanitizeProgress,
  saveProgress,
} from './game/storage';
import {
  WEEKLY_DUPLICATE_WEAPON_FALLBACK,
  getWeeklyRewardsSnapshot,
} from './game/weeklyRewards';
import {
  ATTRIBUTE_IDS,
  DIAMOND_SKIN_KILL_REQUIREMENT,
  GOLD_SKIN_KILL_REQUIREMENT,
  MAX_ATTRIBUTE_LEVEL,
  ZERO_ATTRIBUTE_PEARLS,
  ZERO_CHARACTER_ATTRIBUTES,
  getEquippedWeaponSkin,
  getPearlUpgradeCost,
  isWeaponDiamondUnlocked,
  isWeaponGoldUnlocked,
  rollMatchPearlRewards,
} from './game/attributes';
import {
  ArenaId,
  ArenaSelection,
  CharacterAttributeId,
  CharacterId,
  DeathEffectId,
  EarringId,
  EyeStyleId,
  GameMode,
  GameSettings,
  HairColorId,
  HairId,
  HatId,
  MasteryPetPendantId,
  MatchSummary,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  PetId,
  PetPendantId,
  PlayerProgress,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  PublicPlayerProfile,
  ReportReasonId,
  TeamSize,
  TitleId,
  WeaponKind,
  WeaponSkinId,
  WeeklyRewardDayIndex,
  WingId,
} from './game/types';
import {
  applyRankedAbandonPenalty,
  clearActiveRankedSession,
  consumeAbandonedRankedSession,
  getNextRankedBanMinutes,
  markActiveRankedSession,
  recordCleanRankedFinish,
} from './game/abandonPenalty';
import {
  fetchSinglePublicProfile,
  loadPlayerFromCloud,
  recordRealMoneyPurchase,
  savePlayerToCloud,
  signInWithGoogleAccount,
  signOutAccount,
  submitPlayerReport,
} from './services/playerCloud';

type ScreenState = 'TITLE_MENU' | 'BATTLE_LOADING' | 'PLAYING';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [loadingDone, setLoadingDone] = useState(false);
  const [pendingPaidChar, setPendingPaidChar] = useState<CharacterId | null>(null);

  const [screen, setScreen] = useState<ScreenState>('TITLE_MENU');
  const [selectedMode, setSelectedMode] = useState<GameMode>('duel_online');
  const [onlineBotFill, setOnlineBotFill] = useState<BotFillMatchConfig | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [playersOpen, setPlayersOpen] = useState(false);
  const [inspectedProfile, setInspectedProfile] = useState<PublicPlayerProfile | null>(null);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('weapons');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [multiplayerOpen, setMultiplayerOpen] = useState(false);
  const [multiplayerRankedView, setMultiplayerRankedView] = useState(false);
  const [selectedTeamSize, setSelectedTeamSize] = useState<TeamSize>(1);
  const [inviteRoomCode, setInviteRoomCode] = useState('');
  const [p2SheetOpen, setP2SheetOpen] = useState(false);
  const [seasonInfoOpen, setSeasonInfoOpen] = useState(false);
  const [globalLeaderboardOpen, setGlobalLeaderboardOpen] = useState(false);
  const [weeklyRewardsOpen, setWeeklyRewardsOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [guidedTrainingActive, setGuidedTrainingActive] = useState(false);
  const [seasonClaim, setSeasonClaim] = useState<SeasonClaimPayload | null>(null);

  const [mpState, setMpState] = useState<MultiplayerSnapshot>(() => multiplayer.getState());
  const [matchKey, setMatchKey] = useState(1);
  const [rolledLocalArena, setRolledLocalArena] = useState<ArenaId>(() =>
    resolveArenaSelection(progress.selectedArena)
  );
  const [matchSummary, setMatchSummary] = useState<MatchSummary | null>(null);
  const [isReplayingKillCam, setIsReplayingKillCam] = useState(false);
  const [killCamReplayNonce, setKillCamReplayNonce] = useState(0);
  const [battleNotice, setBattleNotice] = useState<{
    text: string;
    tone: 'ban' | 'warn' | 'info';
  } | null>(null);
  const lastOnlineMatchIdRef = useRef<string | null>(null);
  const prevActiveRoomCodeRef = useRef<string | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const battleNoticeTimerRef = useRef<number | null>(null);
  const latestProgressRef = useRef<PlayerProgress>(progress);

  latestProgressRef.current = progress;
  const isAdmin = isAdminUser(firebaseUser);
  const [adminUnlockAll, setAdminUnlockAll] = useState<boolean>(() => isAdminUnlockAllEnabled());
  const isAdminPricePreview = isAdmin && !adminUnlockAll;
  const shopViewProgress = useMemo(
    () => (isAdminPricePreview ? buildAdminPricePreviewProgress(progress) : progress),
    [isAdminPricePreview, progress]
  );

  const handleToggleAdminUnlockAll = useCallback(
    (enabled: boolean) => {
      setAdminUnlockAll(enabled);
      setAdminUnlockAllEnabled(enabled);
      if (enabled && isAdminUser(firebaseUser)) {
        setProgress((prev) => applyAdminFullUnlocks(prev));
      }
    },
    [firebaseUser]
  );

  const [rareDropQueue, setRareDropQueue] = useState<RareDropAlert[]>([]);
  const rareDropBootTsRef = useRef<number>(Date.now());
  const seenRareDropIdsRef = useRef<Set<string>>(new Set());

  const handleRareDropComplete = useCallback((alertId: string) => {
    setRareDropQueue((prev) => prev.filter((item) => item.id !== alertId));
  }, []);

  const buildDropFallbackLoadout = useCallback(
    (snap: PlayerProgress): PlayerLoadout => {
      const petPendantInfo = getEquippedPetPendantInfo(snap, snap.selectedPet);
      return {
        uid: firebaseUser?.uid,
        nick: snap.playerNick,
        level: getLevelInfo(snap.xp).level,
        rankPoints: snap.rankPoints,
        vipLevel: snap.vipLevel,
        characterId: snap.selectedCharacter,
        weaponKind: snap.selectedWeapon,
        deathEffectId: snap.selectedDeathEffect,
        selectedFrame: snap.selectedFrame,
        selectedTitle: snap.selectedTitle,
        selectedPet: snap.selectedPet,
        selectedPetPendant: petPendantInfo.pendant,
        selectedPetPendantLetter: petPendantInfo.letter,
      };
    },
    [firebaseUser?.uid]
  );

  // Feed live Global Chat rare-drop alerts (real players + server bots) into the top scrolling marquee
  useEffect(() => {
    const fresh: RareDropAlert[] = [];
    for (const msg of mpState.chatMessages) {
      if (!msg.announcementKind) continue;
      if (seenRareDropIdsRef.current.has(msg.id)) continue;
      seenRareDropIdsRef.current.add(msg.id);
      if (msg.timestamp < rareDropBootTsRef.current - 3000) continue;
      const alert = rareDropFromChatMessage(msg);
      if (alert) fresh.push(alert);
    }
    if (fresh.length > 0) {
      setRareDropQueue((prev) => [...prev, ...fresh].slice(-8));
    }
  }, [mpState.chatMessages]);

  // Offline fallback randomized bot rare-drop announcements when server WS is disconnected
  useEffect(() => {
    if (!loadingDone) return;
    let cancelled = false;
    let timerId: number | null = null;

    const scheduleOfflineBotDrop = (initial: boolean) => {
      const delayMs = initial
        ? 22_000 + Math.floor(Math.random() * 14_000)
        : 42_000 + Math.floor(Math.random() * 48_000);
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        if (multiplayer.getState().connectionState !== 'connected') {
          const botMsg = generateBotRareDropChatMessage(
            Date.now(),
            multiplayer.getGlobalLeaderboardBots().bots
          );
          multiplayer.injectLocalChatMessage(botMsg);
        }
        scheduleOfflineBotDrop(false);
      }, delayMs);
    };

    scheduleOfflineBotDrop(true);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [loadingDone]);

  const showBattleNotice = useCallback((text: string, tone: 'ban' | 'warn' | 'info') => {
    setBattleNotice({ text, tone });
    if (battleNoticeTimerRef.current) window.clearTimeout(battleNoticeTimerRef.current);
    battleNoticeTimerRef.current = window.setTimeout(() => {
      setBattleNotice(null);
    }, 8500);
  }, []);

  // Detect if player closed tab or refreshed mid-ranked match on previous session
  useEffect(() => {
    if (consumeAbandonedRankedSession()) {
      const res = applyRankedAbandonPenalty(latestProgressRef.current);
      setProgress(res.nextProgress);
      showBattleNotice(
        `Você saiu de uma partida Ranqueada em andamento! Sem recompensas e banimento de ${res.banMinutes} min aplicado.`,
        'ban'
      );
    }
  }, [showBattleNotice]);

  useEffect(() => {
    const cleanViewport = installViewportSync();
    return () => {
      cleanViewport();
    };
  }, []);

  useEffect(() => {
    sound.setEnabled(progress.soundEnabled);
    syncGraphicsQualityAttribute(progress.settings.graphicsQuality);
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    sound.setMenuMusicActive(loadingDone && screen === 'TITLE_MENU');
    const isPlayingMatch = screen === 'PLAYING';
    setUiPreviewsPaused(isPlayingMatch);
    setBadgeClockPaused(isPlayingMatch);
    return () => {
      sound.setMenuMusicActive(false);
    };
  }, [loadingDone, screen]);

  // Detect 20-day Ranked Season rollover to grant end-of-season Moedas W and reset elo
  useEffect(() => {
    const checkSeasonReset = () => {
      if (screen !== 'TITLE_MENU') return;
      const current = getCurrentRankedSeason();
      const snap = latestProgressRef.current;
      if (snap.rankedSeasonNumber < current.seasonNumber) {
        const qualified = snap.rankedMatches > 0 || snap.rankPoints > 0;
        const rewardW = qualified ? getSeasonWRewardForPoints(snap.rankPoints) : 0;
        setSeasonClaim({
          endedSeasonNumber: snap.rankedSeasonNumber,
          nextSeasonNumber: current.seasonNumber,
          finalRankPoints: snap.rankPoints,
          rewardW,
        });
      }
    };
    checkSeasonReset();
    const timer = window.setInterval(checkSeasonReset, 60000);
    return () => window.clearInterval(timer);
  }, [screen, progress.rankedSeasonNumber]);

  const handleClaimSeasonReward = useCallback(() => {
    if (!seasonClaim) return;
    setProgress((prev) => {
      const wasChampionUnrecorded =
        prev.rankPoints >= CHAMPION_MIN_POINTS &&
        (prev.lastChampionSeason ?? 0) !== prev.rankedSeasonNumber;
      return {
        ...prev,
        wDiamonds: prev.wDiamonds + seasonClaim.rewardW,
        peakRankPoints: Math.max(prev.peakRankPoints, prev.rankPoints),
        championCount: (prev.championCount ?? 0) + (wasChampionUnrecorded ? 1 : 0),
        rankPoints: 0,
        rankedWins: 0,
        rankedMatches: 0,
        rankedSeasonNumber: seasonClaim.nextSeasonNumber,
      };
    });
    setSeasonClaim(null);
  }, [seasonClaim]);

  const handleClaimWeeklyReward = useCallback(
    (dayIndex: WeeklyRewardDayIndex) => {
      let noticeText: string | null = null;
      setProgress((prev) => {
        const snap = getWeeklyRewardsSnapshot(prev, Date.now());
        const day = snap.days.find((d) => d.dayIndex === dayIndex);
        if (!day || !day.canClaim) return prev;

        const prevClaimed =
          prev.weeklyRewards && prev.weeklyRewards.weekKey === snap.weekKey
            ? prev.weeklyRewards.claimedDays
            : [];
        const nextClaimed = Array.from(
          new Set<WeeklyRewardDayIndex>([...prevClaimed, dayIndex])
        ).sort((a, b) => a - b);

        let coins = prev.coins;
        let xp = prev.xp;
        let wDiamonds = prev.wDiamonds;
        const pearls = {
          ...ZERO_ATTRIBUTE_PEARLS,
          ...(prev.attributePearls ?? ZERO_ATTRIBUTE_PEARLS),
        };
        let unlockedWeapons = prev.unlockedWeapons;

        if (day.kind === 'coins' && day.coins) {
          coins += day.coins;
          noticeText = `Recompensa de ${day.fullLabel}: +${day.coins.toLocaleString('pt-BR')} Ouro!`;
        } else if (day.kind === 'xp' && day.xp) {
          xp += day.xp;
          noticeText = `Recompensa de ${day.fullLabel}: +${day.xp} XP!`;
        } else if (day.kind === 'pearls' && day.pearls) {
          pearls.attack += day.pearls.attack ?? 0;
          pearls.defense += day.pearls.defense ?? 0;
          pearls.damage += day.pearls.damage ?? 0;
          pearls.aim += day.pearls.aim ?? 0;
          noticeText = `Recompensa de ${day.fullLabel}: +4 Pérolas de Atributo!`;
        } else if (day.kind === 'wDiamonds' && day.wDiamonds) {
          wDiamonds += day.wDiamonds;
          noticeText = `Recompensa de ${day.fullLabel}: +${day.wDiamonds} Moedas W!`;
        } else if (day.kind === 'weapon' && day.weaponId) {
          if (!prev.unlockedWeapons.includes(day.weaponId)) {
            unlockedWeapons = [...prev.unlockedWeapons, day.weaponId];
            noticeText = `Arma da Semana desbloqueada: ${day.title}!`;
          } else {
            coins += WEEKLY_DUPLICATE_WEAPON_FALLBACK.coins;
            wDiamonds += WEEKLY_DUPLICATE_WEAPON_FALLBACK.wDiamonds;
            pearls.attack += WEEKLY_DUPLICATE_WEAPON_FALLBACK.pearls.attack;
            pearls.defense += WEEKLY_DUPLICATE_WEAPON_FALLBACK.pearls.defense;
            pearls.damage += WEEKLY_DUPLICATE_WEAPON_FALLBACK.pearls.damage;
            pearls.aim += WEEKLY_DUPLICATE_WEAPON_FALLBACK.pearls.aim;
            noticeText = `Você já tinha ${day.title}: bônus +${WEEKLY_DUPLICATE_WEAPON_FALLBACK.coins} Ouro, +${WEEKLY_DUPLICATE_WEAPON_FALLBACK.wDiamonds} W e +4 Pérolas!`;
          }
        }

        return {
          ...prev,
          coins,
          xp,
          wDiamonds,
          attributePearls: pearls,
          unlockedWeapons,
          weeklyRewards: {
            weekKey: snap.weekKey,
            claimedDays: nextClaimed,
          },
        };
      });
      if (noticeText) {
        showBattleNotice(noticeText, 'info');
      }
    },
    [showBattleNotice]
  );

  // Listen to Firebase Auth state & hydrate player save from Firestore
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setCloudReady(false);
      if (!user) return;

      try {
        const localCurrent = latestProgressRef.current;
        const adminAccount = isAdminUser(user);
        const freshBase: PlayerProgress = sanitizeProgress({
          ...DEFAULT_PROGRESS,
          playerNick:
            user.displayName && user.displayName.trim().length > 0
              ? user.displayName.trim().slice(0, 16)
              : DEFAULT_PROGRESS.playerNick,
          photoUrl: user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL : '',
          xp: 0,
          coins: 100,
          wDiamonds: 0,
          gachaKeys: 0,
          soundEnabled: localCurrent.soundEnabled,
          settings: { ...DEFAULT_SETTINGS, ...localCurrent.settings },
        });
        const cloudProgress = await loadPlayerFromCloud(user, freshBase);
        if (cloudProgress) {
          const finalProgress = adminAccount ? applyAdminFullUnlocks(cloudProgress) : cloudProgress;
          setProgress(finalProgress);
          if (adminAccount) {
            await savePlayerToCloud(user, finalProgress);
          }
        } else {
          // Brand-new account: always starts at Level 1 (xp 0), 100 coins, 0 W, 0 keys
          const initialProgress = adminAccount ? applyAdminFullUnlocks(freshBase) : freshBase;
          setProgress(initialProgress);
          await savePlayerToCloud(user, initialProgress);
        }
      } catch (err) {
        console.warn('Falha ao carregar conta da nuvem:', err);
      } finally {
        setCloudReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Debounced cloud sync whenever progress changes while signed in
  useEffect(() => {
    if (!firebaseUser || !cloudReady) return;
    if (cloudSyncTimerRef.current !== null) {
      window.clearTimeout(cloudSyncTimerRef.current);
    }
    cloudSyncTimerRef.current = window.setTimeout(() => {
      savePlayerToCloud(firebaseUser, progress).catch((err) => {
        console.warn('Erro ao sincronizar perfil na nuvem:', err);
      });
    }, 2200);
    return () => {
      if (cloudSyncTimerRef.current !== null) {
        window.clearTimeout(cloudSyncTimerRef.current);
      }
    };
  }, [firebaseUser, cloudReady, progress]);

  const handleSignInGoogle = useCallback(async (): Promise<boolean> => {
    setAuthBusy(true);
    try {
      await signInWithGoogleAccount();
      return true;
    } catch (err) {
      console.warn('Login Google cancelado ou indisponível:', err);
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutAccount();
      setAdminOpen(false);
      // Reset local guest state to a fresh Level 1 / 100 coins / 0 W / 0 keys baseline
      setProgress((prev) => ({
        ...DEFAULT_PROGRESS,
        soundEnabled: prev.soundEnabled,
        settings: { ...DEFAULT_SETTINGS, ...prev.settings },
      }));
    } catch (err) {
      console.warn('Erro ao sair da conta:', err);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const playerLevel = getLevelInfo(progress.xp).level;

  const activeWeaponSkin = getEquippedWeaponSkin(progress, progress.selectedWeapon);
  const activePetPendantInfo = getEquippedPetPendantInfo(progress, progress.selectedPet);

  const myLoadout: PlayerLoadout = useMemo(
    () => ({
      nick: progress.playerNick,
      level: playerLevel,
      rankPoints: progress.rankPoints,
      championCount: progress.championCount ?? 0,
      characterId: progress.selectedCharacter,
      weaponKind: progress.selectedWeapon,
      weaponSkin: activeWeaponSkin,
      characterAttributes: progress.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES,
      deathEffectId: progress.selectedDeathEffect,
      uid: firebaseUser?.uid,
      photoUrl: progress.photoUrl,
      avatarId: progress.selectedAvatarId,
      vipLevel: progress.vipLevel,
      selectedFrame: progress.selectedFrame,
      selectedProfileEffect: progress.selectedProfileEffect,
      selectedTitle: progress.selectedTitle,
      selectedPet: progress.selectedPet,
      selectedPetPendant: activePetPendantInfo.pendant,
      selectedPetPendantLetter: activePetPendantInfo.letter,
      selectedOutfit: progress.selectedOutfit,
      selectedOutfitColor: progress.selectedOutfitColor,
      selectedWings: progress.selectedWings,
      selectedHair: progress.selectedHair,
      selectedHairColor: progress.selectedHairColor,
      selectedEyes: progress.selectedEyes,
      selectedMouth: progress.selectedMouth,
      selectedEarring: progress.selectedEarring,
      selectedHat: progress.selectedHat,
      wins: progress.wins,
      losses: progress.losses,
      kills: progress.kills,
      deaths: progress.deaths,
      headshots: progress.headshots,
      longestHitMeters: progress.longestHitMeters,
      hiddenFromOnline: isAdmin,
    }),
    [
      progress.playerNick,
      playerLevel,
      progress.rankPoints,
      progress.championCount,
      progress.selectedCharacter,
      progress.selectedWeapon,
      activeWeaponSkin,
      progress.characterAttributes,
      progress.selectedDeathEffect,
      firebaseUser?.uid,
      progress.photoUrl,
      progress.selectedAvatarId,
      progress.vipLevel,
      progress.selectedFrame,
      progress.selectedProfileEffect,
      progress.selectedTitle,
      progress.selectedPet,
      activePetPendantInfo.pendant,
      activePetPendantInfo.letter,
      progress.selectedOutfit,
      progress.selectedOutfitColor,
      progress.selectedWings,
      progress.selectedHair,
      progress.selectedHairColor,
      progress.selectedEyes,
      progress.selectedMouth,
      progress.selectedEarring,
      progress.selectedHat,
      progress.wins,
      progress.losses,
      progress.kills,
      progress.deaths,
      progress.headshots,
      progress.longestHitMeters,
      isAdmin,
    ]
  );

  // Connect WebSocket presence after initial loading wave to avoid startup request bursts
  useEffect(() => {
    if (!loadingDone) return;
    multiplayer.connect(myLoadout);
  }, [loadingDone, myLoadout]);

  // Keep saved friend entries enriched with live UID/clientId/nick so online presence stays accurate
  useEffect(() => {
    if (mpState.onlinePlayers.length === 0) return;
    setProgress((prev) => {
      if (prev.friends.length === 0) return prev;
      let changed = false;
      const nextFriends = prev.friends.map((friend) => {
        const online = findOnlinePlayerForFriend(
          friend,
          mpState.onlinePlayers,
          mpState.clientId,
          firebaseUser?.uid
        );
        if (!online) return friend;
        const nextUid = online.loadout.uid ?? friend.uid;
        const nextClientId = online.clientId;
        const nextNick = online.loadout.nick || friend.nick;
        if (
          friend.uid !== nextUid ||
          friend.clientId !== nextClientId ||
          friend.nick !== nextNick ||
          friend.characterId !== online.loadout.characterId ||
          friend.weaponKind !== online.loadout.weaponKind ||
          friend.rankPoints !== online.loadout.rankPoints
        ) {
          changed = true;
          return {
            ...friend,
            uid: nextUid,
            clientId: nextClientId,
            nick: nextNick,
            characterId: online.loadout.characterId,
            weaponKind: online.loadout.weaponKind,
            rankPoints: online.loadout.rankPoints,
            vipLevel: online.loadout.vipLevel ?? friend.vipLevel,
          };
        }
        return friend;
      });
      return changed ? { ...prev, friends: nextFriends } : prev;
    });
  }, [mpState.onlinePlayers, mpState.clientId, firebaseUser?.uid]);

  // Detect ?sala=XXXX invite link on load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('sala');
      if (code && code.trim().length >= 3) {
        setInviteRoomCode(code.trim().toUpperCase().slice(0, 6));
        setSelectedMode('duel_online');
        setMultiplayerOpen(true);
      }
    } catch {
      // Ignore invalid URL query
    }
  }, []);

  // Subscribe to real-time WebSocket multiplayer state (both real players & AI backfill)
  useEffect(() => {
    return multiplayer.subscribe((next) => {
      setMpState(next);

      // Auto-decline room invites from blocked users
      if (next.incomingInvite) {
        const senderBlocked = isPlayerBlocked(latestProgressRef.current.blockedUsers, {
          uid: next.incomingInvite.fromLoadout.uid,
          clientId: next.incomingInvite.fromClientId,
          nick: next.incomingInvite.fromLoadout.nick,
        });
        if (senderBlocked) {
          multiplayer.respondInvite(next.incomingInvite.inviteId, false);
        }
      }

      // Sync server-authoritative ranked abandonment ban if active
      if (next.serverRankedBan && next.serverRankedBan.banUntilMs > Date.now()) {
        setProgress((prev) => {
          const prevUntil = prev.rankedBanUntilMs ?? 0;
          if (
            next.serverRankedBan!.banUntilMs <= prevUntil &&
            (prev.rankedAbandonCount ?? 0) >= next.serverRankedBan!.abandonCount
          ) {
            return prev;
          }
          return {
            ...prev,
            rankedBanUntilMs: Math.max(prevUntil, next.serverRankedBan!.banUntilMs),
            rankedAbandonCount: Math.max(
              prev.rankedAbandonCount ?? 0,
              next.serverRankedBan!.abandonCount
            ),
          };
        });
      }

      if (next.activeMatch) {
        const matchToken = `${next.activeMatch.roomCode}_${next.activeMatch.matchNumber}`;
        if (lastOnlineMatchIdRef.current !== matchToken) {
          lastOnlineMatchIdRef.current = matchToken;
          setOnlineBotFill(null);
          setSelectedMode(next.activeMatch.isRanked ? 'ranked' : 'duel_online');
          setMultiplayerOpen(false);
          setMatchSummary(null);
          setMatchKey((k) => k + 1);
          setScreen('BATTLE_LOADING');
        }
      } else if (next.botFillMatch) {
        const botToken = next.botFillMatch.matchId;
        if (lastOnlineMatchIdRef.current !== botToken) {
          lastOnlineMatchIdRef.current = botToken;
          setOnlineBotFill(next.botFillMatch);
          setSelectedMode(next.botFillMatch.isRanked ? 'ranked' : 'duel_online');
          setMultiplayerOpen(false);
          setMatchSummary(null);
          setMatchKey((k) => k + 1);
          setScreen('BATTLE_LOADING');
        }
      }

      // Auto-open lobby modal when joining a room via accepted invite
      const nextRoomCode = next.activeRoom?.code ?? null;
      if (nextRoomCode && prevActiveRoomCodeRef.current !== nextRoomCode && next.activeRoom) {
        setMultiplayerRankedView(Boolean(next.activeRoom.isRanked));
        setSelectedTeamSize(next.activeRoom.teamSize);
        setMultiplayerOpen(true);
      }
      prevActiveRoomCodeRef.current = nextRoomCode;
    });
  }, []);

  const handleStartGame = useCallback(
    (modeOverride?: GameMode) => {
      const mode = modeOverride ?? selectedMode;
      if (mode === 'ranked') {
        setMultiplayerRankedView(true);
        setMultiplayerOpen(true);
        return;
      }
      if (mode === 'duel_online' || mode === 'duel_ai') {
        setMultiplayerRankedView(false);
        setMultiplayerOpen(true);
        return;
      }
      setOnlineBotFill(null);
      setMatchSummary(null);
      setIsReplayingKillCam(false);
      setKillCamReplayNonce(0);
      setRolledLocalArena((prev) => resolveArenaSelection('random', prev));
      setMatchKey((k) => k + 1);
      // Show 30s VS Battle Loading Screen for real battles; Training enters immediately
      setScreen(mode === 'training' ? 'PLAYING' : 'BATTLE_LOADING');
    },
    [selectedMode]
  );

  const handleMatchEnd = useCallback(
    (summary: MatchSummary) => {
      const vipMult = getVipBonusMultiplier(progress.vipLevel);
      const petAttrs = getPetAttributes(progress.selectedPet);
      const boostedCoins = Math.round(
        summary.coinsEarned * vipMult * (1 + petAttrs.bonusCoinsPct / 100)
      );
      const boostedXp = Math.round(
        summary.xpEarned * vipMult * (1 + petAttrs.bonusXpPct / 100)
      );
      // Moedas W não são concedidas em partidas; apenas ao finalizar a temporada ranqueada
      const wEarned = 0;
      // Cada partida concluída (exceto treino) concede +1 Chave para o sistema de Gacha
      const keysEarned = summary.mode !== 'training' ? 1 : 0;

      const isNewBest =
        summary.mode === 'training' && summary.bestStreak > progress.bestTrainingStreak;
      const isCompetitiveMatch =
        summary.mode === 'duel_ai' || summary.mode === 'duel_online' || Boolean(summary.isRanked);
      const mySide = summary.localSide ?? 'left';
      const didWin = isCompetitiveMatch && summary.winner === mySide;
      const didLose = isCompetitiveMatch && summary.winner !== mySide;

      // Pérolas de atributos coloridas obtidas apenas em partidas Online ou Ranqueadas
      const isOnlineOrRankedMatch =
        summary.mode === 'duel_online' ||
        Boolean(summary.isRanked) ||
        (summary.mode === 'duel_ai' &&
          (selectedMode === 'duel_online' || selectedMode === 'ranked'));
      const pearlsEarned = isOnlineOrRankedMatch
        ? rollMatchPearlRewards({
            didWin,
            isRanked: Boolean(summary.isRanked),
            headshots: summary.headshots,
          })
        : undefined;

      // Progresso de 500 kills (Ouro) e 1.000 kills (Cravejada de Diamantes) com a mesma arma
      const usedWeapon: WeaponKind = summary.localWeaponUsed ?? progress.selectedWeapon;
      const weaponKillsAdded = isCompetitiveMatch ? Math.max(0, summary.kills) : 0;
      const prevWeaponKills = progress.weaponKills?.[usedWeapon] ?? 0;
      const nextWeaponKills = prevWeaponKills + weaponKillsAdded;
      const wasGoldAlready = isWeaponGoldUnlocked(progress, usedWeapon);
      const goldenSkinJustUnlocked: WeaponKind | undefined =
        !wasGoldAlready && nextWeaponKills >= GOLD_SKIN_KILL_REQUIREMENT ? usedWeapon : undefined;
      const wasDiamondAlready = isWeaponDiamondUnlocked(progress, usedWeapon);
      const diamondSkinJustUnlocked: WeaponKind | undefined =
        !wasDiamondAlready && nextWeaponKills >= DIAMOND_SKIN_KILL_REQUIREMENT
          ? usedWeapon
          : undefined;

      if (diamondSkinJustUnlocked) {
        const diamondWeaponName =
          WEAPON_MAP[diamondSkinJustUnlocked]?.name ?? diamondSkinJustUnlocked;
        multiplayer.announceGachaDrop(
          'diamond',
          'weapon',
          diamondWeaponName,
          buildDropFallbackLoadout(progress)
        );
      } else if (goldenSkinJustUnlocked) {
        const goldWeaponName = WEAPON_MAP[goldenSkinJustUnlocked]?.name ?? goldenSkinJustUnlocked;
        multiplayer.announceGachaDrop(
          'gold',
          'weapon',
          goldWeaponName,
          buildDropFallbackLoadout(progress)
        );
      }

      // Progresso de partidas com o pet selecionado para desbloquear pingentes de coleira (100/200/300/400/500)
      const activePet: OwnedPetId | null =
        isCompetitiveMatch && progress.selectedPet ? progress.selectedPet : null;
      const prevPetMatches = activePet ? progress.petMatches?.[activePet] ?? 0 : 0;
      const nextPetMatches = activePet ? prevPetMatches + 1 : 0;
      const prevMasteryPendant = activePet
        ? getHighestUnlockedMasteryPendant(prevPetMatches)
        : 'none';
      const nextMasteryPendant = activePet
        ? getHighestUnlockedMasteryPendant(nextPetMatches)
        : 'none';
      const petPendantJustUnlocked:
        | { petId: OwnedPetId; pendantId: MasteryPetPendantId; matches: number }
        | undefined =
        activePet &&
        nextMasteryPendant !== 'none' &&
        nextMasteryPendant !== prevMasteryPendant
          ? {
              petId: activePet,
              pendantId: nextMasteryPendant,
              matches: nextPetMatches,
            }
          : undefined;

      const applyPearlAndWeaponProgress = (prev: PlayerProgress) => {
        const curPearls = prev.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;
        const nextPearls = pearlsEarned
          ? {
              attack: curPearls.attack + pearlsEarned.attack,
              defense: curPearls.defense + pearlsEarned.defense,
              damage: curPearls.damage + pearlsEarned.damage,
              aim: curPearls.aim + pearlsEarned.aim,
            }
          : curPearls;

        const curWeaponKills = { ...(prev.weaponKills ?? { knife: 0 }) };
        if (weaponKillsAdded > 0) {
          curWeaponKills[usedWeapon] = (curWeaponKills[usedWeapon] ?? 0) + weaponKillsAdded;
        }

        const unlockedGoldSet = new Set<WeaponKind>(prev.unlockedGoldenWeapons ?? []);
        const unlockedDiamondSet = new Set<WeaponKind>(prev.unlockedDiamondWeapons ?? []);
        const nextSkins = { ...(prev.equippedWeaponSkins ?? {}) };
        if ((curWeaponKills[usedWeapon] ?? 0) >= GOLD_SKIN_KILL_REQUIREMENT) {
          if (!unlockedGoldSet.has(usedWeapon)) {
            unlockedGoldSet.add(usedWeapon);
            nextSkins[usedWeapon] = 'gold';
          }
        }
        if ((curWeaponKills[usedWeapon] ?? 0) >= DIAMOND_SKIN_KILL_REQUIREMENT) {
          unlockedGoldSet.add(usedWeapon);
          if (!unlockedDiamondSet.has(usedWeapon)) {
            unlockedDiamondSet.add(usedWeapon);
            nextSkins[usedWeapon] = 'diamond';
          }
        }

        const nextPetMatchesMap = { ...(prev.petMatches ?? {}) };
        const nextEquippedPetPendants = { ...(prev.equippedPetPendants ?? {}) };
        if (activePet) {
          const prevCount = nextPetMatchesMap[activePet] ?? 0;
          const updatedCount = prevCount + 1;
          nextPetMatchesMap[activePet] = updatedCount;
          const beforeTier = getHighestUnlockedMasteryPendant(prevCount);
          const afterTier = getHighestUnlockedMasteryPendant(updatedCount);
          if (
            afterTier &&
            afterTier !== beforeTier &&
            nextEquippedPetPendants[activePet] !== 'vip_letter'
          ) {
            nextEquippedPetPendants[activePet] = afterTier;
          }
        }

        return {
          attributePearls: nextPearls,
          weaponKills: curWeaponKills,
          unlockedGoldenWeapons: Array.from(unlockedGoldSet),
          unlockedDiamondWeapons: Array.from(unlockedDiamondSet),
          equippedWeaponSkins: nextSkins,
          petMatches: nextPetMatchesMap,
          equippedPetPendants: nextEquippedPetPendants,
        };
      };

      clearActiveRankedSession();
      setIsReplayingKillCam(false);
      const xpBefore = progress.xp;
      const xpAfter = progress.xp + boostedXp;

      if (summary.isRanked) {
        const oppPts = summary.opponentRankPoints ?? progress.rankPoints;
        const rankedResult = calculateRankedResult(
          progress.rankPoints,
          oppPts,
          didWin,
          summary.headshots
        );
        setMatchSummary({
          ...summary,
          coinsEarned: boostedCoins,
          xpEarned: boostedXp,
          xpBefore,
          xpAfter,
          wDiamondsEarned: wEarned,
          keysEarned,
          pearlsEarned,
          goldenSkinJustUnlocked,
          diamondSkinJustUnlocked,
          petPendantJustUnlocked,
          isNewBestStreak: isNewBest,
          rankPointsBefore: progress.rankPoints,
          rankPointsAfter: rankedResult.nextPoints,
          rankDelta: rankedResult.delta,
          rankPromoted: rankedResult.promoted,
          rankDemoted: rankedResult.demoted,
        });
        setProgress((prev) => {
          const nextPeak = Math.max(prev.peakRankPoints, rankedResult.nextPoints);
          const nextRankedMatches = prev.rankedMatches + 1;
          const earnedRank = getUnlockedRankRewards(nextPeak, nextRankedMatches);
          const extra = applyPearlAndWeaponProgress(prev);
          const currentSeasonNum = prev.rankedSeasonNumber || getCurrentRankedSeason().seasonNumber;
          const reachedChampionThisSeason =
            rankedResult.nextPoints >= CHAMPION_MIN_POINTS &&
            (prev.lastChampionSeason ?? 0) !== currentSeasonNum;
          return recordCleanRankedFinish({
            ...prev,
            ...extra,
            coins: prev.coins + boostedCoins,
            gachaKeys: (prev.gachaKeys ?? 0) + keysEarned,
            xp: prev.xp + boostedXp,
            rankPoints: rankedResult.nextPoints,
            peakRankPoints: nextPeak,
            championCount: (prev.championCount ?? 0) + (reachedChampionThisSeason ? 1 : 0),
            lastChampionSeason: reachedChampionThisSeason
              ? currentSeasonNum
              : prev.lastChampionSeason,
            rankedMatches: nextRankedMatches,
            rankedWins: didWin ? prev.rankedWins + 1 : prev.rankedWins,
            matchesPlayed: prev.matchesPlayed + 1,
            wins: didWin ? prev.wins + 1 : prev.wins,
            losses: didLose ? prev.losses + 1 : prev.losses,
            kills: prev.kills + summary.kills,
            deaths: prev.deaths + summary.deaths,
            headshots: prev.headshots + summary.headshots,
            longestHitMeters: Math.max(prev.longestHitMeters, summary.longestHitMeters),
            unlockedFrames: Array.from(new Set([...prev.unlockedFrames, ...earnedRank.frames])),
            claimedTitles: Array.from(new Set([...prev.claimedTitles, ...earnedRank.titles])),
          });
        });
        return;
      }

      setMatchSummary({
        ...summary,
        coinsEarned: boostedCoins,
        xpEarned: boostedXp,
        xpBefore,
        xpAfter,
        wDiamondsEarned: wEarned,
        keysEarned,
        pearlsEarned,
        goldenSkinJustUnlocked,
        diamondSkinJustUnlocked,
        petPendantJustUnlocked,
        isNewBestStreak: isNewBest,
      });
      setProgress((prev) => {
        const extra = applyPearlAndWeaponProgress(prev);
        return {
          ...prev,
          ...extra,
          coins: prev.coins + boostedCoins,
          gachaKeys: (prev.gachaKeys ?? 0) + keysEarned,
          xp: prev.xp + boostedXp,
          matchesPlayed: isCompetitiveMatch ? prev.matchesPlayed + 1 : prev.matchesPlayed,
          wins: didWin ? prev.wins + 1 : prev.wins,
          losses: didLose ? prev.losses + 1 : prev.losses,
          kills: isCompetitiveMatch ? prev.kills + summary.kills : prev.kills,
          deaths: isCompetitiveMatch ? prev.deaths + summary.deaths : prev.deaths,
          headshots: prev.headshots + summary.headshots,
          longestHitMeters: Math.max(prev.longestHitMeters, summary.longestHitMeters),
          bestTrainingStreak:
            summary.mode === 'training' && summary.bestStreak > prev.bestTrainingStreak
              ? summary.bestStreak
              : prev.bestTrainingStreak,
        };
      });
    },
    [
      selectedMode,
      progress.bestTrainingStreak,
      progress.rankPoints,
      progress.vipLevel,
      progress.selectedPet,
      progress.petMatches,
      progress.selectedWeapon,
      progress.weaponKills,
      progress.unlockedGoldenWeapons,
      progress.unlockedDiamondWeapons,
      progress.xp,
    ]
  );

  const handleReplay = useCallback(() => {
    if (selectedMode === 'duel_online' || selectedMode === 'ranked') {
      const isRanked = selectedMode === 'ranked';
      const replayTeamSize: TeamSize =
        matchSummary?.teamSize ??
        mpState.activeMatch?.teamSize ??
        onlineBotFill?.teamSize ??
        selectedTeamSize;
      if (onlineBotFill || isRanked) {
        if (!onlineBotFill && mpState.activeMatch && !isRanked) {
          multiplayer.voteRematch();
          return;
        }
        if (mpState.activeMatch) {
          multiplayer.leaveRoom();
          lastOnlineMatchIdRef.current = null;
        }
        setMatchSummary(null);
        setOnlineBotFill(null);
        setScreen('TITLE_MENU');
        setMultiplayerRankedView(isRanked);
        setSelectedTeamSize(replayTeamSize);
        setMultiplayerOpen(true);
        multiplayer.joinQueue('random', myLoadout, isRanked, replayTeamSize);
        return;
      }
      multiplayer.voteRematch();
      return;
    }
    setMatchSummary(null);
    setIsReplayingKillCam(false);
    setKillCamReplayNonce(0);
    setRolledLocalArena((prev) => resolveArenaSelection('random', prev));
    setMatchKey((k) => k + 1);
  }, [
    selectedMode,
    matchSummary?.teamSize,
    selectedTeamSize,
    onlineBotFill,
    mpState.activeMatch,
    progress.selectedArena,
    myLoadout,
  ]);

  const handleExitMenu = useCallback(() => {
    const leavingMidMatch = screen === 'PLAYING' && !matchSummary;
    const isOnlineSession = Boolean(
      selectedMode === 'duel_online' ||
        selectedMode === 'ranked' ||
        mpState.activeMatch ||
        onlineBotFill
    );
    const isRankedSession = Boolean(
      mpState.activeMatch?.isRanked || onlineBotFill?.isRanked || selectedMode === 'ranked'
    );
    const opponentAlreadyLeft = Boolean(mpState.activeMatch && mpState.opponentLeftReason);

    clearActiveRankedSession();

    if (leavingMidMatch && !opponentAlreadyLeft) {
      if (isRankedSession) {
        const res = applyRankedAbandonPenalty(latestProgressRef.current);
        setProgress(res.nextProgress);
        showBattleNotice(
          `Abandono de Ranqueada! Você saiu sem ganhar nada e recebeu banimento de ${res.banMinutes} min na Ranqueada.`,
          'ban'
        );
      } else if (isOnlineSession) {
        showBattleNotice(
          'Você saiu da partida online antes do final. Nenhuma recompensa foi concedida.',
          'warn'
        );
      }
    }

    if (isOnlineSession) {
      multiplayer.leaveRoom();
      multiplayer.clearMatchReadyState();
      lastOnlineMatchIdRef.current = null;
      setOnlineBotFill(null);
    }
    setMatchSummary(null);
    setIsReplayingKillCam(false);
    setKillCamReplayNonce(0);
    setGuidedTrainingActive(false);
    setScreen('TITLE_MENU');
  }, [
    screen,
    matchSummary,
    selectedMode,
    mpState.activeMatch,
    mpState.opponentLeftReason,
    onlineBotFill,
    showBattleNotice,
  ]);

  const handleUpdateNick = (rawNick: string) => {
    const playerNick = rawNick.trim().slice(0, 16);
    if (!playerNick) return;
    setProgress((prev) => {
      if (playerNick === prev.playerNick) return prev;
      const used = prev.nickChangesUsed ?? 0;
      if (used === 0) {
        return {
          ...prev,
          playerNick,
          nickChangesUsed: 1,
        };
      }
      if (prev.wDiamonds < NICK_CHANGE_COST_W) return prev;
      return {
        ...prev,
        playerNick,
        wDiamonds: prev.wDiamonds - NICK_CHANGE_COST_W,
        nickChangesUsed: used + 1,
      };
    });
  };

  const handleSelectAvatarId = (selectedAvatarId: ProfileAvatarId) => {
    setProgress((prev) => ({ ...prev, selectedAvatarId }));
  };

  const handleSelectArena = (_arena: ArenaSelection) => {
    setProgress((prev) => ({ ...prev, selectedArena: 'random' }));
    setRolledLocalArena((prev) => resolveArenaSelection('random', prev));
  };

  const handleUnlockTopGlobalRewards = useCallback((bestRank: 1 | 2 | 3) => {
    const earnedFrames: ProfileFrameId[] =
      bestRank === 1
        ? ['cf_top1_global', 'cf_top2_global', 'cf_top3_global']
        : bestRank === 2
        ? ['cf_top2_global', 'cf_top3_global']
        : ['cf_top3_global'];
    const earnedTitles: Exclude<TitleId, ''>[] =
      bestRank === 1
        ? ['ct_top1_global', 'ct_top2_global', 'ct_top3_global']
        : bestRank === 2
        ? ['ct_top2_global', 'ct_top3_global']
        : ['ct_top3_global'];
    setProgress((prev) => {
      const nextFrames = Array.from(new Set<ProfileFrameId>([...prev.unlockedFrames, ...earnedFrames]));
      const nextTitles = Array.from(new Set<Exclude<TitleId, ''>>([...prev.claimedTitles, ...earnedTitles]));
      if (
        nextFrames.length === prev.unlockedFrames.length &&
        nextTitles.length === prev.claimedTitles.length
      ) {
        return prev;
      }
      sound.playCoin();
      return {
        ...prev,
        unlockedFrames: nextFrames,
        claimedTitles: nextTitles,
      };
    });
  }, []);

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleResetSettings = () => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...DEFAULT_SETTINGS },
    }));
  };

  const handleSelectCharacter = (id: CharacterId, target: 'p1' | 'p2') => {
    if (target === 'p2') {
      setProgress((prev) => ({ ...prev, selectedP2Character: id }));
      return;
    }
    const snap = latestProgressRef.current;
    if (id === snap.selectedCharacter) return;
    if ((snap.characterChangesUsed ?? 0) === 0) {
      setProgress((prev) => ({
        ...prev,
        selectedCharacter: id,
        characterChangesUsed: 1,
      }));
      return;
    }
    setPendingPaidChar(id);
  };

  const handleConfirmInitialCharacter = (id: CharacterId) => {
    setProgress((prev) => ({
      ...prev,
      selectedCharacter: id,
      characterChangesUsed: Math.max(1, prev.characterChangesUsed ?? 0),
    }));
    if (latestProgressRef.current.matchesPlayed === 0) {
      setTutorialOpen(true);
    }
  };

  const handleConfirmPaidCharacter = (id: CharacterId) => {
    setProgress((prev) => {
      if (id === prev.selectedCharacter) return prev;
      if (prev.wDiamonds < CHARACTER_CHANGE_COST_W) return prev;
      return {
        ...prev,
        selectedCharacter: id,
        wDiamonds: prev.wDiamonds - CHARACTER_CHANGE_COST_W,
        characterChangesUsed: (prev.characterChangesUsed ?? 1) + 1,
      };
    });
    setPendingPaidChar(null);
  };

  const handleEquipWeapon = (weapon: WeaponKind, target: 'p1' | 'p2' = 'p1') => {
    setProgress((prev) =>
      target === 'p2'
        ? { ...prev, selectedP2Weapon: weapon }
        : { ...prev, selectedWeapon: weapon }
    );
  };

  const handleSelectWeaponSkin = (weaponKind: WeaponKind, skin: WeaponSkinId) => {
    setProgress((prev) => {
      if (skin === 'gold' && !isWeaponGoldUnlocked(prev, weaponKind)) {
        return prev;
      }
      if (skin === 'diamond' && !isWeaponDiamondUnlocked(prev, weaponKind)) {
        return prev;
      }
      return {
        ...prev,
        equippedWeaponSkins: {
          ...(prev.equippedWeaponSkins ?? {}),
          [weaponKind]: skin,
        },
      };
    });
  };

  const handleUpgradeAttribute = (attrId: CharacterAttributeId) => {
    setProgress((prev) => {
      const attrs = { ...(prev.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES) };
      const pearls = { ...(prev.attributePearls ?? ZERO_ATTRIBUTE_PEARLS) };
      const currentLevel = attrs[attrId] ?? 0;
      if (currentLevel >= MAX_ATTRIBUTE_LEVEL) return prev;
      const cost = getPearlUpgradeCost(currentLevel);
      if ((pearls[attrId] ?? 0) < cost) return prev;
      pearls[attrId] = Math.max(0, (pearls[attrId] ?? 0) - cost);
      attrs[attrId] = Math.min(MAX_ATTRIBUTE_LEVEL, currentLevel + 1);
      return {
        ...prev,
        characterAttributes: attrs,
        attributePearls: pearls,
      };
    });
  };

  const handleBuyAttributePearl = (
    attrId: CharacterAttributeId | 'all4',
    qty: number,
    wCost: number
  ) => {
    setProgress((prev) => {
      const safeCost = Math.max(0, Math.floor(wCost));
      const safeQty = Math.max(1, Math.floor(qty));
      if (prev.wDiamonds < safeCost) return prev;
      const pearls = { ...(prev.attributePearls ?? ZERO_ATTRIBUTE_PEARLS) };
      if (attrId === 'all4') {
        for (const id of ATTRIBUTE_IDS) {
          pearls[id] = Math.min(99999, (pearls[id] ?? 0) + safeQty);
        }
      } else {
        pearls[attrId] = Math.min(99999, (pearls[attrId] ?? 0) + safeQty);
      }
      return {
        ...prev,
        wDiamonds: prev.wDiamonds - safeCost,
        attributePearls: pearls,
      };
    });
  };

  const handleBuyWeapon = (weapon: WeaponKind, cost: number, currency: 'coins' | 'wDiamonds') => {
    const snap = latestProgressRef.current;
    const canUnlockNow =
      !snap.unlockedWeapons.includes(weapon) &&
      (currency === 'wDiamonds' ? snap.wDiamonds >= cost : snap.coins >= cost);

    setProgress((prev) => {
      if (prev.unlockedWeapons.includes(weapon)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedWeapons: [...prev.unlockedWeapons, weapon],
          selectedWeapon: weapon,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedWeapons: [...prev.unlockedWeapons, weapon],
        selectedWeapon: weapon,
      };
    });

    if (canUnlockNow) {
      const def = WEAPON_MAP[weapon];
      if (def && (def.rarity === 'legendary' || def.rarity === 'mythic')) {
        multiplayer.announceGachaDrop(
          def.rarity,
          'weapon',
          def.name,
          buildDropFallbackLoadout(snap)
        );
      }
    }
  };

  const handleEquipDeathEffect = (effect: DeathEffectId) => {
    setProgress((prev) => {
      if (effect !== 'tombstone' && !prev.unlockedDeathEffects.includes(effect)) return prev;
      return { ...prev, selectedDeathEffect: effect };
    });
  };

  const handleBuyDeathEffect = (
    effect: DeathEffectId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedDeathEffects.includes(effect)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedDeathEffects: [...prev.unlockedDeathEffects, effect],
          selectedDeathEffect: effect,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedDeathEffects: [...prev.unlockedDeathEffects, effect],
        selectedDeathEffect: effect,
      };
    });
  };

  const handleOpenGachaChest = useCallback((chestId: GachaChestId): GachaRollResult | null => {
    const current = latestProgressRef.current;
    const chest = GACHA_CHEST_MAP[chestId];
    if (!chest) return null;
    if ((current.gachaKeys ?? 0) < chest.keyCost || current.coins < chest.coinCost) {
      return null;
    }

    const result = rollGachaChest(chestId, current.unlockedWeapons, current.unlockedPets);
    setProgress((prev) => {
      if ((prev.gachaKeys ?? 0) < chest.keyCost || prev.coins < chest.coinCost) {
        return prev;
      }
      const nextWeapons =
        result.isNewUnlock && result.weaponId && !prev.unlockedWeapons.includes(result.weaponId)
          ? [...prev.unlockedWeapons, result.weaponId]
          : prev.unlockedWeapons;
      const nextPets =
        result.isNewUnlock && result.petId && !prev.unlockedPets.includes(result.petId)
          ? [...prev.unlockedPets, result.petId]
          : prev.unlockedPets;

      return {
        ...prev,
        gachaKeys: Math.max(0, (prev.gachaKeys ?? 0) - chest.keyCost),
        coins: Math.max(0, prev.coins - chest.coinCost + result.totalCoinsGained),
        wDiamonds: prev.wDiamonds + result.totalWGained,
        unlockedWeapons: nextWeapons,
        unlockedPets: nextPets,
      };
    });

    if (
      (result.rarity === 'legendary' || result.rarity === 'mythic') &&
      !result.isComingSoonTier
    ) {
      multiplayer.announceGachaDrop(result.rarity, result.itemType, result.itemName, {
        nick: current.playerNick,
        level: getLevelInfo(current.xp).level,
        rankPoints: current.rankPoints,
        vipLevel: current.vipLevel,
        characterId: current.selectedCharacter,
        weaponKind: current.selectedWeapon,
        deathEffectId: current.selectedDeathEffect,
        selectedFrame: current.selectedFrame,
        selectedTitle: current.selectedTitle,
      });
    }

    return result;
  }, []);

  const handleEquipFrame = (frame: ProfileFrameId) => {
    setProgress((prev) => ({ ...prev, selectedFrame: frame }));
  };

  const handleClaimFrame = (frame: ProfileFrameId, rewardCoins: number) => {
    setProgress((prev) => {
      if (prev.unlockedFrames.includes(frame)) return prev;
      return {
        ...prev,
        coins: prev.coins + Math.max(0, rewardCoins),
        unlockedFrames: [...prev.unlockedFrames, frame],
        selectedFrame: frame,
      };
    });
  };

  const handleBuyFrame = (
    frame: ProfileFrameId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedFrames.includes(frame)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedFrames: [...prev.unlockedFrames, frame],
          selectedFrame: frame,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedFrames: [...prev.unlockedFrames, frame],
        selectedFrame: frame,
      };
    });
  };

  const handleEquipProfileEffect = (effect: ProfileEffectId) => {
    setProgress((prev) => ({ ...prev, selectedProfileEffect: effect }));
  };

  const handleEquipChatBubble = (bubbleId: NonNullable<PlayerProgress['selectedChatBubble']>) => {
    setProgress((prev) => ({ ...prev, selectedChatBubble: bubbleId }));
  };

  const handleBuyChatBubble = (
    bubbleId: NonNullable<PlayerProgress['selectedChatBubble']>,
    costW: number
  ) => {
    setProgress((prev) => {
      const owned = prev.unlockedChatBubbles ?? ['classic'];
      if (owned.includes(bubbleId)) return prev;
      if (prev.wDiamonds < costW) return prev;
      return {
        ...prev,
        wDiamonds: prev.wDiamonds - costW,
        unlockedChatBubbles: Array.from(new Set([...owned, bubbleId])),
        selectedChatBubble: bubbleId,
      };
    });
  };

  const handleBuyProfileEffect = (
    effect: ProfileEffectId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedProfileEffects.includes(effect)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedProfileEffects: [...prev.unlockedProfileEffects, effect],
          selectedProfileEffect: effect,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedProfileEffects: [...prev.unlockedProfileEffects, effect],
        selectedProfileEffect: effect,
      };
    });
  };

  const handleClaimTitle = (titleId: Exclude<TitleId, ''>, rewardCoins: number) => {
    setProgress((prev) => {
      if (prev.claimedTitles.includes(titleId)) return prev;
      return {
        ...prev,
        coins: prev.coins + rewardCoins,
        claimedTitles: [...prev.claimedTitles, titleId],
        selectedTitle: titleId,
      };
    });
  };

  const handleBuyTitle = (titleId: Exclude<TitleId, ''>, coinCost: number) => {
    setProgress((prev) => {
      if (prev.claimedTitles.includes(titleId)) return prev;
      if (coinCost <= 0 || prev.coins < coinCost) return prev;
      return {
        ...prev,
        coins: prev.coins - coinCost,
        claimedTitles: [...prev.claimedTitles, titleId],
        selectedTitle: titleId,
      };
    });
  };

  const handleEquipTitle = (titleId: TitleId) => {
    setProgress((prev) => ({ ...prev, selectedTitle: titleId }));
  };

  const handleEquipPet = (petId: PetId) => {
    setProgress((prev) => {
      if (petId && !prev.unlockedPets.includes(petId)) return prev;
      return { ...prev, selectedPet: petId };
    });
  };

  const handleSelectPetPendant = (petId: OwnedPetId, pendant: PetPendantId) => {
    setProgress((prev) => {
      if (!prev.unlockedPets.includes(petId)) return prev;
      const clean = sanitizePetPendant(pendant);
      const matches = prev.petMatches?.[petId] ?? 0;
      if (!isPetPendantUnlocked(clean, matches, prev.vipLevel)) return prev;
      return {
        ...prev,
        equippedPetPendants: {
          ...(prev.equippedPetPendants ?? {}),
          [petId]: clean,
        },
      };
    });
  };

  const handleSelectPetPendantLetter = (petId: OwnedPetId, letter: string) => {
    setProgress((prev) => {
      if (!prev.unlockedPets.includes(petId)) return prev;
      if (prev.vipLevel < 1) return prev;
      const cleanLetter = sanitizePetPendantLetter(letter);
      return {
        ...prev,
        petPendantLetters: {
          ...(prev.petPendantLetters ?? {}),
          [petId]: cleanLetter,
        },
        equippedPetPendants: {
          ...(prev.equippedPetPendants ?? {}),
          [petId]: 'vip_letter',
        },
      };
    });
  };

  const handleBuyPet = (
    petId: OwnedPetId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    const snap = latestProgressRef.current;
    const canUnlockNow =
      !snap.unlockedPets.includes(petId) &&
      (currency === 'wDiamonds' ? snap.wDiamonds >= cost : snap.coins >= cost);

    setProgress((prev) => {
      if (prev.unlockedPets.includes(petId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedPets: [...prev.unlockedPets, petId],
          selectedPet: petId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedPets: [...prev.unlockedPets, petId],
        selectedPet: petId,
      };
    });

    if (canUnlockNow) {
      const def = PET_MAP[petId];
      if (def && (def.rarity === 'legendary' || def.rarity === 'mythic')) {
        multiplayer.announceGachaDrop(
          def.rarity,
          'pet',
          def.name,
          buildDropFallbackLoadout(snap)
        );
      }
    }
  };

  const handleEquipOutfit = (outfitId: OutfitId) => {
    setProgress((prev) => {
      if (outfitId !== 'default' && !prev.unlockedOutfits.includes(outfitId)) return prev;
      return { ...prev, selectedOutfit: outfitId };
    });
  };

  const handleBuyOutfit = (
    outfitId: OutfitId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedOutfits.includes(outfitId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedOutfits: [...prev.unlockedOutfits, outfitId],
          selectedOutfit: outfitId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedOutfits: [...prev.unlockedOutfits, outfitId],
        selectedOutfit: outfitId,
      };
    });
  };

  const handleEquipOutfitColor = (colorId: OutfitColorId) => {
    setProgress((prev) => {
      if (colorId !== 'original' && !prev.unlockedOutfitColors.includes(colorId)) return prev;
      return { ...prev, selectedOutfitColor: colorId };
    });
  };

  const handleBuyOutfitColor = (
    colorId: OutfitColorId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedOutfitColors.includes(colorId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedOutfitColors: [...prev.unlockedOutfitColors, colorId],
          selectedOutfitColor: colorId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedOutfitColors: [...prev.unlockedOutfitColors, colorId],
        selectedOutfitColor: colorId,
      };
    });
  };

  const handleEquipWings = (wingsId: WingId) => {
    setProgress((prev) => {
      if (wingsId !== 'none' && !prev.unlockedWings.includes(wingsId)) return prev;
      return { ...prev, selectedWings: wingsId };
    });
  };

  const handleBuyWings = (
    wingsId: WingId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedWings.includes(wingsId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedWings: [...prev.unlockedWings, wingsId],
          selectedWings: wingsId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedWings: [...prev.unlockedWings, wingsId],
        selectedWings: wingsId,
      };
    });
  };

  const handleEquipHair = (hairId: HairId) => {
    setProgress((prev) => {
      if (hairId !== 'default' && !prev.unlockedHairs.includes(hairId)) return prev;
      return { ...prev, selectedHair: hairId };
    });
  };

  const handleBuyHair = (
    hairId: HairId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedHairs.includes(hairId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedHairs: [...prev.unlockedHairs, hairId],
          selectedHair: hairId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedHairs: [...prev.unlockedHairs, hairId],
        selectedHair: hairId,
      };
    });
  };

  const handleEquipHairColor = (colorId: HairColorId) => {
    setProgress((prev) => {
      if (colorId !== 'original' && !prev.unlockedHairColors.includes(colorId)) return prev;
      return { ...prev, selectedHairColor: colorId };
    });
  };

  const handleBuyHairColor = (
    colorId: HairColorId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedHairColors.includes(colorId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedHairColors: [...prev.unlockedHairColors, colorId],
          selectedHairColor: colorId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedHairColors: [...prev.unlockedHairColors, colorId],
        selectedHairColor: colorId,
      };
    });
  };

  const handleEquipEyes = (eyesId: EyeStyleId) => {
    setProgress((prev) => {
      if (eyesId !== 'default' && !prev.unlockedEyes.includes(eyesId)) return prev;
      return { ...prev, selectedEyes: eyesId };
    });
  };

  const handleBuyEyes = (
    eyesId: EyeStyleId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedEyes.includes(eyesId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedEyes: [...prev.unlockedEyes, eyesId],
          selectedEyes: eyesId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedEyes: [...prev.unlockedEyes, eyesId],
        selectedEyes: eyesId,
      };
    });
  };

  const handleEquipMouth = (mouthId: MouthAccessoryId) => {
    setProgress((prev) => {
      if (mouthId !== 'none' && !prev.unlockedMouths.includes(mouthId)) return prev;
      return { ...prev, selectedMouth: mouthId };
    });
  };

  const handleBuyMouth = (
    mouthId: MouthAccessoryId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedMouths.includes(mouthId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedMouths: [...prev.unlockedMouths, mouthId],
          selectedMouth: mouthId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedMouths: [...prev.unlockedMouths, mouthId],
        selectedMouth: mouthId,
      };
    });
  };

  const handleEquipEarring = (earringId: EarringId) => {
    setProgress((prev) => {
      if (earringId !== 'none' && !prev.unlockedEarrings.includes(earringId)) return prev;
      return { ...prev, selectedEarring: earringId };
    });
  };

  const handleBuyEarring = (
    earringId: EarringId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedEarrings.includes(earringId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedEarrings: [...prev.unlockedEarrings, earringId],
          selectedEarring: earringId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedEarrings: [...prev.unlockedEarrings, earringId],
        selectedEarring: earringId,
      };
    });
  };

  const handleEquipHat = (hatId: HatId) => {
    setProgress((prev) => {
      if (hatId !== 'none' && !prev.unlockedHats.includes(hatId)) return prev;
      return { ...prev, selectedHat: hatId };
    });
  };

  const handleBuyHat = (
    hatId: HatId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => {
    setProgress((prev) => {
      if (prev.unlockedHats.includes(hatId)) return prev;
      if (currency === 'wDiamonds') {
        if (prev.wDiamonds < cost) return prev;
        return {
          ...prev,
          wDiamonds: prev.wDiamonds - cost,
          unlockedHats: [...prev.unlockedHats, hatId],
          selectedHat: hatId,
        };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedHats: [...prev.unlockedHats, hatId],
        selectedHat: hatId,
      };
    });
  };

  const handleRealMoneyRecharge = (req: RealMoneyRechargeRequest) => {
    const prevSnapshot = latestProgressRef.current;
    const nextSpend = Math.round((prevSnapshot.totalSpentBrl + req.amountBrl) * 100) / 100;
    const computedVip = getVipLevelForSpend(nextSpend, prevSnapshot.vipLevel);
    const nextVip = Math.max(computedVip, req.targetVipLevel ?? 0);

    // Grant reach-bonus W for each newly achieved VIP tier (only if not already included in direct VIP pack)
    let extraVipBonusW = 0;
    if (!req.targetVipLevel && nextVip > prevSnapshot.vipLevel) {
      for (let lvl = prevSnapshot.vipLevel + 1; lvl <= nextVip; lvl++) {
        extraVipBonusW += getVipTier(lvl)?.bonusWOnReach ?? 0;
      }
    }

    const vipUnlocks = getVipUnlocksForLevel(nextVip);
    const totalWGranted = req.wDiamondsGranted + extraVipBonusW;
    const totalKeysGranted = Math.max(0, Math.floor(req.keysGranted ?? 0));

    setProgress((prev) => ({
      ...prev,
      totalSpentBrl: nextSpend,
      vipLevel: nextVip,
      wDiamonds: prev.wDiamonds + totalWGranted,
      gachaKeys: (prev.gachaKeys ?? 0) + totalKeysGranted,
      unlockedFrames: Array.from(new Set([...prev.unlockedFrames, ...vipUnlocks.frames])),
      unlockedProfileEffects: Array.from(
        new Set([...prev.unlockedProfileEffects, ...vipUnlocks.effects])
      ),
    }));

    if (firebaseUser) {
      recordRealMoneyPurchase(firebaseUser, {
        nick: prevSnapshot.playerNick,
        packageId: req.packageId,
        label: req.label,
        amountBrl: req.amountBrl,
        wDiamondsGranted: totalWGranted,
        keysGranted: totalKeysGranted,
        paymentMethod: req.paymentMethod,
        vipLevelBefore: prevSnapshot.vipLevel,
        vipLevelAfter: nextVip,
      }).catch((err) => {
        console.warn('Falha ao registrar recarga no histórico:', err);
      });
    }
  };

  const inspectReqIdRef = useRef(0);
  const inspectedProfileCacheRef = useRef<
    Map<string, { profile: PublicPlayerProfile; fetchedAt: number }>
  >(new Map());

  const handleCloseInspectPlayer = useCallback(() => {
    inspectReqIdRef.current += 1;
    setInspectedProfile(null);
  }, []);

  const handleInspectPlayer = useCallback(async (profile: PublicPlayerProfile) => {
    if (!profile) return;
    const reqId = ++inspectReqIdRef.current;
    const uid = typeof profile.uid === 'string' ? profile.uid.trim() : '';
    const isVirtualBot = uid.startsWith('bot_');

    let initialProfile = profile;
    if (!isVirtualBot) {
      const liveOnlinePlayers = multiplayer.getState().onlinePlayers;
      const matchedOnline = findOnlinePlayerForProfile(profile, liveOnlinePlayers, '');
      if (matchedOnline) {
        const l = matchedOnline.loadout;
        const wins = l.wins ?? profile.wins ?? 0;
        const losses = l.losses ?? profile.losses ?? 0;
        initialProfile = {
          ...profile,
          uid: l.uid || profile.uid,
          nick: l.nick || profile.nick,
          photoUrl: l.photoUrl ?? profile.photoUrl,
          avatarId: l.avatarId ?? profile.avatarId,
          level: Number.isFinite(l.level) ? Math.max(1, Math.floor(l.level)) : profile.level,
          rankPoints: Number.isFinite(l.rankPoints)
            ? Math.max(0, Math.floor(l.rankPoints))
            : profile.rankPoints,
          peakRankPoints: Math.max(profile.peakRankPoints ?? 0, l.rankPoints ?? 0),
          championCount: Math.max(profile.championCount ?? 0, l.championCount ?? 0),
          vipLevel: l.vipLevel ?? profile.vipLevel,
          selectedCharacter: l.characterId ?? profile.selectedCharacter,
          selectedWeapon: l.weaponKind ?? profile.selectedWeapon,
          selectedWeaponSkin: l.weaponSkin ?? profile.selectedWeaponSkin ?? 'default',
          selectedDeathEffect: l.deathEffectId ?? profile.selectedDeathEffect ?? 'tombstone',
          selectedFrame: l.selectedFrame ?? profile.selectedFrame ?? 'default',
          selectedProfileEffect:
            l.selectedProfileEffect ?? profile.selectedProfileEffect ?? 'none',
          selectedTitle: l.selectedTitle ?? profile.selectedTitle ?? '',
          selectedPet: l.selectedPet ?? profile.selectedPet ?? '',
          selectedPetPendant: l.selectedPetPendant ?? profile.selectedPetPendant ?? 'none',
          selectedPetPendantLetter:
            l.selectedPetPendantLetter ?? profile.selectedPetPendantLetter ?? 'W',
          selectedOutfit: l.selectedOutfit ?? profile.selectedOutfit ?? 'default',
          selectedOutfitColor:
            l.selectedOutfitColor ?? profile.selectedOutfitColor ?? 'original',
          selectedWings: l.selectedWings ?? profile.selectedWings ?? 'none',
          selectedHair: l.selectedHair ?? profile.selectedHair ?? 'default',
          selectedHairColor: l.selectedHairColor ?? profile.selectedHairColor ?? 'original',
          selectedEyes: l.selectedEyes ?? profile.selectedEyes ?? 'default',
          selectedMouth: l.selectedMouth ?? profile.selectedMouth ?? 'none',
          selectedEarring: l.selectedEarring ?? profile.selectedEarring ?? 'none',
          selectedHat: l.selectedHat ?? profile.selectedHat ?? 'none',
          characterAttributes: l.characterAttributes ?? profile.characterAttributes,
          wins,
          losses,
          kills: l.kills ?? profile.kills ?? 0,
          deaths: l.deaths ?? profile.deaths ?? 0,
          matchesPlayed: Math.max(profile.matchesPlayed ?? 0, wins + losses),
          headshots: l.headshots ?? profile.headshots ?? 0,
          longestHitMeters: l.longestHitMeters ?? profile.longestHitMeters ?? 0,
        };
      }
    }

    const canFetchCloud =
      Boolean(uid) &&
      !isVirtualBot &&
      !uid.startsWith('online_') &&
      !uid.startsWith('friend_');

    if (canFetchCloud) {
      const cached = inspectedProfileCacheRef.current.get(uid);
      if (cached && Date.now() - cached.fetchedAt < 60_000) {
        setInspectedProfile({ ...initialProfile, ...cached.profile });
        return;
      }
    }

    setInspectedProfile(initialProfile);

    if (canFetchCloud) {
      try {
        const fresh = await fetchSinglePublicProfile(uid);
        if (fresh) {
          if (inspectedProfileCacheRef.current.size >= 80) {
            const oldestKey = inspectedProfileCacheRef.current.keys().next().value;
            if (oldestKey !== undefined) inspectedProfileCacheRef.current.delete(oldestKey);
          }
          inspectedProfileCacheRef.current.set(uid, { profile: fresh, fetchedAt: Date.now() });
          if (inspectReqIdRef.current === reqId) {
            setInspectedProfile((prev) => (prev ? { ...prev, ...fresh } : prev));
          }
        }
      } catch (err) {
        console.warn('Falha ao atualizar perfil inspecionado:', err);
      }
    }
  }, []);

  const handleAddFriend = (entry: {
    nick: string;
    uid?: string;
    clientId?: string;
    characterId?: CharacterId;
    weaponKind?: WeaponKind;
    rankPoints?: number;
    vipLevel?: number;
  }) => {
    const cleaned = entry.nick.trim().slice(0, 24);
    if (!cleaned) return;
    const rawUid =
      entry.uid && !entry.uid.startsWith('online_') ? entry.uid.trim() : undefined;
    const syntheticClientId =
      !entry.clientId && entry.uid && entry.uid.startsWith('online_')
        ? entry.uid.slice('online_'.length)
        : entry.clientId;

    // Auto-enrich from live online roster if currently connected
    const matchedOnline = findOnlinePlayerForFriend(
      {
        nick: cleaned,
        uid: rawUid,
        clientId: syntheticClientId,
        addedAt: 0,
      },
      mpState.onlinePlayers,
      mpState.clientId,
      firebaseUser?.uid
    );

    const resolvedUid = matchedOnline?.loadout.uid ?? rawUid;
    const resolvedClientId = matchedOnline?.clientId ?? syntheticClientId;
    const resolvedNick = matchedOnline?.loadout.nick ?? cleaned;

    setProgress((prev) => {
      const target = {
        uid: resolvedUid,
        clientId: resolvedClientId,
        nick: resolvedNick,
      };
      const exists = prev.friends.some((f) => isFriendEntryMatching(f, target));
      if (exists) {
        return {
          ...prev,
          friends: prev.friends.map((f) =>
            isFriendEntryMatching(f, target)
              ? {
                  ...f,
                  nick: resolvedNick,
                  uid: resolvedUid ?? f.uid,
                  clientId: resolvedClientId ?? f.clientId,
                  characterId:
                    matchedOnline?.loadout.characterId ?? entry.characterId ?? f.characterId,
                  weaponKind:
                    matchedOnline?.loadout.weaponKind ?? entry.weaponKind ?? f.weaponKind,
                  rankPoints:
                    matchedOnline?.loadout.rankPoints ?? entry.rankPoints ?? f.rankPoints,
                  vipLevel: matchedOnline?.loadout.vipLevel ?? entry.vipLevel ?? f.vipLevel,
                }
              : f
          ),
        };
      }
      const nextFriend = {
        nick: resolvedNick,
        uid: resolvedUid,
        clientId: resolvedClientId,
        characterId: matchedOnline?.loadout.characterId ?? entry.characterId,
        weaponKind: matchedOnline?.loadout.weaponKind ?? entry.weaponKind,
        rankPoints: matchedOnline?.loadout.rankPoints ?? entry.rankPoints,
        vipLevel: matchedOnline?.loadout.vipLevel ?? entry.vipLevel,
        addedAt: Date.now(),
      };
      return {
        ...prev,
        friends: [nextFriend, ...prev.friends].slice(0, 40),
      };
    });
  };

  const handleRemoveFriend = (
    target: string | { uid?: string; clientId?: string; nick: string }
  ) => {
    const normalized = typeof target === 'string' ? { nick: target } : target;
    const rawUid =
      normalized.uid &&
      !normalized.uid.startsWith('online_') &&
      !normalized.uid.startsWith('friend_')
        ? normalized.uid.trim()
        : undefined;
    const syntheticClientId =
      !normalized.clientId && normalized.uid && normalized.uid.startsWith('online_')
        ? normalized.uid.slice('online_'.length)
        : normalized.clientId;
    const matchTarget = {
      uid: rawUid,
      clientId: syntheticClientId,
      nick: normalized.nick,
    };
    setProgress((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => !isFriendEntryMatching(f, matchTarget)),
    }));
    showBattleNotice(`${normalized.nick} foi removido dos seus amigos.`, 'info');
  };

  const handleBlockUser = (target: { uid?: string; clientId?: string; nick: string }) => {
    const cleaned = target.nick.trim().slice(0, 24);
    if (!cleaned) return;
    const rawUid =
      target.uid && !target.uid.startsWith('online_') && !target.uid.startsWith('friend_')
        ? target.uid.trim()
        : undefined;
    const syntheticClientId =
      !target.clientId && target.uid && target.uid.startsWith('online_')
        ? target.uid.slice('online_'.length)
        : target.clientId;
    const matchTarget = {
      uid: rawUid,
      clientId: syntheticClientId,
      nick: cleaned,
    };
    setProgress((prev) => {
      const alreadyBlocked = prev.blockedUsers.some((b) =>
        isBlockedEntryMatching(b, matchTarget)
      );
      const nextBlocked = alreadyBlocked
        ? prev.blockedUsers
        : [
            {
              nick: cleaned,
              uid: rawUid,
              clientId: syntheticClientId,
              blockedAt: Date.now(),
            },
            ...prev.blockedUsers,
          ].slice(0, 100);
      return {
        ...prev,
        blockedUsers: nextBlocked,
        friends: prev.friends.filter((f) => !isFriendEntryMatching(f, matchTarget)),
      };
    });
    showBattleNotice(
      `${cleaned} foi bloqueado. Mensagens e convites dele estão ocultos.`,
      'info'
    );
  };

  const handleUnblockUser = (target: { uid?: string; clientId?: string; nick: string }) => {
    const rawUid =
      target.uid && !target.uid.startsWith('online_') && !target.uid.startsWith('friend_')
        ? target.uid.trim()
        : undefined;
    const syntheticClientId =
      !target.clientId && target.uid && target.uid.startsWith('online_')
        ? target.uid.slice('online_'.length)
        : target.clientId;
    const matchTarget = {
      uid: rawUid,
      clientId: syntheticClientId,
      nick: target.nick,
    };
    setProgress((prev) => ({
      ...prev,
      blockedUsers: prev.blockedUsers.filter((b) => !isBlockedEntryMatching(b, matchTarget)),
    }));
    showBattleNotice(`${target.nick} foi desbloqueado.`, 'info');
  };

  const handleSubmitPlayerReport = async (payload: {
    target: ReportTarget;
    reason: ReportReasonId;
    details: string;
    alsoBlock: boolean;
  }) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Faça login com uma conta Google verificada para enviar denúncias.');
    }
    const cleanReportedUid =
      payload.target.uid &&
      !payload.target.uid.startsWith('online_') &&
      !payload.target.uid.startsWith('friend_')
        ? payload.target.uid
        : payload.target.clientId ?? '';

    await submitPlayerReport(firebaseUser, {
      reporterNick: progress.playerNick,
      reportedUid: cleanReportedUid,
      reportedNick: payload.target.nick,
      reason: payload.reason,
      details: payload.details,
      context: payload.target.context,
    });

    if (payload.alsoBlock) {
      handleBlockUser({
        uid: payload.target.uid,
        clientId: payload.target.clientId,
        nick: payload.target.nick,
      });
    }
  };

  const handleQuickInviteOnlinePlayer = (player: OnlinePlayerInfo) => {
    multiplayer.connect(myLoadout);
    if (!mpState.activeRoom) {
      multiplayer.createRoom('random', false, myLoadout, {
        isRanked: false,
        roomKind: 'custom',
        teamSize: selectedTeamSize,
      });
    }
    multiplayer.sendInvite({
      targetClientId: player.clientId,
      targetUid: player.loadout.uid,
      targetNick: player.loadout.nick,
      targetSide: 'right',
      preferredRoomKind: 'custom',
    });
    setInspectedProfile(null);
    setPlayersOpen(false);
    setMultiplayerRankedView(false);
    setMultiplayerOpen(true);
  };

  const handleAcceptInvite = (invite: PendingInviteInfo) => {
    multiplayer.respondInvite(invite.inviteId, true, myLoadout);
    setMultiplayerRankedView(Boolean(invite.isRanked));
    setSelectedTeamSize(invite.teamSize);
    setMultiplayerOpen(true);
  };

  const handleDeclineInvite = (invite: PendingInviteInfo) => {
    multiplayer.respondInvite(invite.inviteId, false);
  };

  const openShopAt = (tab: ShopTab = 'weapons') => {
    setShopTab(tab);
    setShopOpen(true);
  };

  const isOnlineOrRanked = selectedMode === 'duel_online' || selectedMode === 'ranked';
  const onlineMatch = isOnlineOrRanked && !onlineBotFill ? mpState.activeMatch : null;
  const isOnlineBotFilled = isOnlineOrRanked && Boolean(onlineBotFill);
  const isCurrentMatchRanked = Boolean(
    onlineMatch?.isRanked || onlineBotFill?.isRanked || selectedMode === 'ranked'
  );
  const canvasMode: GameMode = isOnlineBotFilled
    ? 'duel_ai'
    : selectedMode === 'ranked'
    ? 'duel_online'
    : selectedMode;

  const activeArenaId: ArenaId = onlineMatch
    ? onlineMatch.arenaId
    : onlineBotFill
    ? onlineBotFill.arenaId
    : rolledLocalArena;
  const activeDifficulty = onlineBotFill ? onlineBotFill.difficulty : progress.difficulty;

  const leftNick = onlineMatch ? onlineMatch.leftPlayer.nick : progress.playerNick;
  const leftLevel = onlineMatch ? onlineMatch.leftPlayer.level : playerLevel;
  const leftRankPoints = onlineMatch ? onlineMatch.leftPlayer.rankPoints : progress.rankPoints;
  const leftCharacterId = onlineMatch
    ? onlineMatch.leftPlayer.characterId
    : progress.selectedCharacter;
  const leftWeaponKind = onlineMatch
    ? onlineMatch.leftPlayer.weaponKind
    : progress.selectedWeapon;
  const leftDeathEffectId = onlineMatch
    ? onlineMatch.leftPlayer.deathEffectId
    : progress.selectedDeathEffect;
  const leftVipLevel = onlineMatch
    ? onlineMatch.leftPlayer.vipLevel ?? 0
    : progress.vipLevel;
  const leftTitle = onlineMatch
    ? onlineMatch.leftPlayer.selectedTitle ?? ''
    : progress.selectedTitle;
  const leftPet: PetId = onlineMatch
    ? onlineMatch.leftPlayer.selectedPet ?? ''
    : progress.selectedPet;
  const leftPetPendant: PetPendantId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? activePetPendantInfo.pendant
      : onlineMatch.leftPlayer.selectedPetPendant ?? 'none'
    : activePetPendantInfo.pendant;
  const leftPetPendantLetter: string = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? activePetPendantInfo.letter
      : onlineMatch.leftPlayer.selectedPetPendantLetter ?? 'W'
    : activePetPendantInfo.letter;
  const leftWeaponSkin: WeaponSkinId = onlineMatch
    ? onlineMatch.leftPlayer.weaponSkin ?? 'default'
    : activeWeaponSkin;
  const leftOutfitId: OutfitId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedOutfit
      : onlineMatch.leftPlayer.selectedOutfit ?? 'default'
    : progress.selectedOutfit;
  const leftOutfitColor: OutfitColorId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedOutfitColor
      : onlineMatch.leftPlayer.selectedOutfitColor ?? 'original'
    : progress.selectedOutfitColor;
  const leftWingsId: WingId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedWings
      : onlineMatch.leftPlayer.selectedWings ?? 'none'
    : progress.selectedWings;
  const leftHairId: HairId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedHair
      : onlineMatch.leftPlayer.selectedHair ?? 'default'
    : progress.selectedHair;
  const leftHairColor: HairColorId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedHairColor
      : onlineMatch.leftPlayer.selectedHairColor ?? 'original'
    : progress.selectedHairColor;
  const leftEyesId: EyeStyleId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedEyes
      : onlineMatch.leftPlayer.selectedEyes ?? 'default'
    : progress.selectedEyes;
  const leftMouthId: MouthAccessoryId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedMouth
      : onlineMatch.leftPlayer.selectedMouth ?? 'none'
    : progress.selectedMouth;
  const leftEarringId: EarringId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedEarring
      : onlineMatch.leftPlayer.selectedEarring ?? 'none'
    : progress.selectedEarring;
  const leftHatId: HatId = onlineMatch
    ? onlineMatch.localSide === 'left'
      ? progress.selectedHat
      : onlineMatch.leftPlayer.selectedHat ?? 'none'
    : progress.selectedHat;
  const leftAttributes = onlineMatch
    ? onlineMatch.leftPlayer.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES
    : progress.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES;

  const rightNick = onlineMatch
    ? onlineMatch.rightPlayer.nick
    : onlineBotFill
    ? onlineBotFill.botPlayer.nick
    : 'Jogador 2';
  const rightLevel = onlineMatch
    ? onlineMatch.rightPlayer.level
    : onlineBotFill
    ? onlineBotFill.botPlayer.level
    : playerLevel;
  const rightRankPoints = onlineMatch
    ? onlineMatch.rightPlayer.rankPoints
    : onlineBotFill
    ? onlineBotFill.botPlayer.rankPoints
    : progress.rankPoints;
  const rightCharacterId = onlineMatch
    ? onlineMatch.rightPlayer.characterId
    : onlineBotFill
    ? onlineBotFill.botPlayer.characterId
    : selectedMode === 'duel_local'
    ? progress.selectedP2Character
    : progress.selectedCharacter;
  const rightWeaponKind = onlineMatch
    ? onlineMatch.rightPlayer.weaponKind
    : onlineBotFill
    ? onlineBotFill.botPlayer.weaponKind
    : selectedMode === 'duel_local'
    ? progress.selectedP2Weapon
    : progress.selectedWeapon;
  const rightDeathEffectId = onlineMatch
    ? onlineMatch.rightPlayer.deathEffectId
    : onlineBotFill
    ? onlineBotFill.botPlayer.deathEffectId
    : progress.selectedDeathEffect;
  const rightVipLevel = onlineMatch
    ? onlineMatch.rightPlayer.vipLevel ?? 0
    : onlineBotFill
    ? onlineBotFill.botPlayer.vipLevel ?? 0
    : 0;
  const rightTitle = onlineMatch
    ? onlineMatch.rightPlayer.selectedTitle ?? ''
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedTitle ?? ''
    : '';
  const rightPet: PetId = onlineMatch
    ? onlineMatch.rightPlayer.selectedPet ?? ''
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedPet ?? ''
    : '';
  const rightPetPendant: PetPendantId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? activePetPendantInfo.pendant
      : onlineMatch.rightPlayer.selectedPetPendant ?? 'none'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedPetPendant ?? 'none'
    : 'none';
  const rightPetPendantLetter: string = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? activePetPendantInfo.letter
      : onlineMatch.rightPlayer.selectedPetPendantLetter ?? 'W'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedPetPendantLetter ?? 'W'
    : 'W';
  const rightWeaponSkin: WeaponSkinId = onlineMatch
    ? onlineMatch.rightPlayer.weaponSkin ?? 'default'
    : onlineBotFill
    ? onlineBotFill.botPlayer.weaponSkin ?? 'default'
    : 'default';
  const rightOutfitId: OutfitId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedOutfit
      : onlineMatch.rightPlayer.selectedOutfit ?? 'default'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedOutfit ?? 'default'
    : 'default';
  const rightOutfitColor: OutfitColorId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedOutfitColor
      : onlineMatch.rightPlayer.selectedOutfitColor ?? 'original'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedOutfitColor ?? 'original'
    : 'original';
  const rightWingsId: WingId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedWings
      : onlineMatch.rightPlayer.selectedWings ?? 'none'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedWings ?? 'none'
    : 'none';
  const rightHairId: HairId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedHair
      : onlineMatch.rightPlayer.selectedHair ?? 'default'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedHair ?? 'default'
    : 'default';
  const rightHairColor: HairColorId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedHairColor
      : onlineMatch.rightPlayer.selectedHairColor ?? 'original'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedHairColor ?? 'original'
    : 'original';
  const rightEyesId: EyeStyleId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedEyes
      : onlineMatch.rightPlayer.selectedEyes ?? 'default'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedEyes ?? 'default'
    : 'default';
  const rightMouthId: MouthAccessoryId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedMouth
      : onlineMatch.rightPlayer.selectedMouth ?? 'none'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedMouth ?? 'none'
    : 'none';
  const rightEarringId: EarringId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedEarring
      : onlineMatch.rightPlayer.selectedEarring ?? 'none'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedEarring ?? 'none'
    : 'none';
  const rightHatId: HatId = onlineMatch
    ? onlineMatch.localSide === 'right'
      ? progress.selectedHat
      : onlineMatch.rightPlayer.selectedHat ?? 'none'
    : onlineBotFill
    ? onlineBotFill.botPlayer.selectedHat ?? 'none'
    : 'none';
  const rightAttributes = onlineMatch
    ? onlineMatch.rightPlayer.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES
    : onlineBotFill
    ? onlineBotFill.botPlayer.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES
    : ZERO_CHARACTER_ATTRIBUTES;

  const inspectedOnlinePlayer = inspectedProfile
    ? findOnlinePlayerForProfile(
        inspectedProfile,
        mpState.onlinePlayers,
        mpState.clientId,
        firebaseUser?.uid
      )
    : undefined;
  const inspectedIsFriend = inspectedProfile
    ? progress.friends.some((f) =>
        isFriendEntryMatching(f, {
          uid: inspectedProfile.uid,
          clientId: inspectedOnlinePlayer?.clientId,
          nick: inspectedProfile.nick,
        })
      )
    : false;
  const inspectedIsSelf = Boolean(
    inspectedProfile &&
      ((firebaseUser?.uid && inspectedProfile.uid === firebaseUser.uid) ||
        inspectedProfile.uid === `online_${mpState.clientId}`)
  );
  const inspectedIsBlocked = inspectedProfile
    ? isPlayerBlocked(progress.blockedUsers, {
        uid: inspectedProfile.uid,
        clientId: inspectedOnlinePlayer?.clientId,
        nick: inspectedProfile.nick,
      })
    : false;
  const reportTargetIsBlocked = reportTarget
    ? isPlayerBlocked(progress.blockedUsers, {
        uid: reportTarget.uid,
        clientId: reportTarget.clientId,
        nick: reportTarget.nick,
      })
    : false;

  const handleLoadingComplete = useCallback(() => {
    setLoadingDone(true);
  }, []);

  const handleSendChatMessage = useCallback((text: string) => {
    multiplayer.sendGlobalChat(text);
  }, []);

  const syncedMatchParticipants = useMemo(() => {
    const rawList = onlineMatch?.participants ?? onlineBotFill?.participants ?? null;
    if (!rawList || rawList.length === 0) return null;
    return rawList.map((p) => {
      const isLocal = Boolean(
        onlineMatch
          ? p.slotId === onlineMatch.localSlotId || p.clientId === mpState.clientId
          : !p.isBot && p.side === 'left'
      );
      if (!isLocal) return p;
      return {
        ...p,
        loadout: {
          ...p.loadout,
          selectedOutfit: progress.selectedOutfit,
          selectedOutfitColor: progress.selectedOutfitColor,
          selectedWings: progress.selectedWings,
          selectedHair: progress.selectedHair,
          selectedHairColor: progress.selectedHairColor,
          selectedEyes: progress.selectedEyes,
          selectedMouth: progress.selectedMouth,
          selectedEarring: progress.selectedEarring,
          selectedHat: progress.selectedHat,
          selectedPet: progress.selectedPet,
          selectedPetPendant: activePetPendantInfo.pendant,
          selectedPetPendantLetter: activePetPendantInfo.letter,
        },
      };
    });
  }, [
    onlineMatch,
    onlineBotFill,
    mpState.clientId,
    progress.selectedOutfit,
    progress.selectedOutfitColor,
    progress.selectedWings,
    progress.selectedHair,
    progress.selectedHairColor,
    progress.selectedEyes,
    progress.selectedMouth,
    progress.selectedEarring,
    progress.selectedHat,
    progress.selectedPet,
    activePetPendantInfo.pendant,
    activePetPendantInfo.letter,
  ]);

  const loadingFighters = useMemo<LoadingFighterCard[]>(() => {
    if (syncedMatchParticipants && syncedMatchParticipants.length > 0) {
      return syncedMatchParticipants.map((p) => {
        const isLocal = Boolean(
          onlineMatch
            ? p.slotId === onlineMatch.localSlotId || p.clientId === mpState.clientId
            : !p.isBot && p.side === 'left'
        );
        return {
          slotId: p.slotId,
          side: p.side,
          clientId: p.clientId,
          nick: p.loadout.nick,
          level: p.loadout.level,
          rankPoints: p.loadout.rankPoints,
          characterId: p.loadout.characterId,
          weaponKind: p.loadout.weaponKind,
          weaponSkin: p.loadout.weaponSkin,
          outfitId: isLocal ? progress.selectedOutfit : p.loadout.selectedOutfit,
          outfitColor: isLocal ? progress.selectedOutfitColor : p.loadout.selectedOutfitColor,
          wingsId: isLocal ? progress.selectedWings : p.loadout.selectedWings,
          hairId: isLocal ? progress.selectedHair : p.loadout.selectedHair,
          hairColor: isLocal ? progress.selectedHairColor : p.loadout.selectedHairColor,
          eyesId: isLocal ? progress.selectedEyes : p.loadout.selectedEyes,
          mouthId: isLocal ? progress.selectedMouth : p.loadout.selectedMouth,
          earringId: isLocal ? progress.selectedEarring : p.loadout.selectedEarring,
          hatId: isLocal ? progress.selectedHat : p.loadout.selectedHat,
          petId: p.loadout.selectedPet,
          petPendant: isLocal ? activePetPendantInfo.pendant : p.loadout.selectedPetPendant,
          petPendantLetter: isLocal
            ? activePetPendantInfo.letter
            : p.loadout.selectedPetPendantLetter,
          isBot: p.isBot,
          isLocal,
        };
      });
    }
    return [
      {
        slotId: 'left_0',
        side: 'left',
        clientId: mpState.clientId,
        nick: leftNick,
        level: leftLevel,
        rankPoints: leftRankPoints,
        characterId: leftCharacterId,
        weaponKind: leftWeaponKind,
        weaponSkin: leftWeaponSkin,
        outfitId: leftOutfitId,
        outfitColor: leftOutfitColor,
        wingsId: leftWingsId,
        hairId: leftHairId,
        hairColor: leftHairColor,
        eyesId: leftEyesId,
        mouthId: leftMouthId,
        earringId: leftEarringId,
        hatId: leftHatId,
        petId: leftPet,
        petPendant: leftPetPendant,
        petPendantLetter: leftPetPendantLetter,
        isBot: false,
        isLocal: true,
      },
      {
        slotId: 'right_0',
        side: 'right',
        nick: rightNick,
        level: rightLevel,
        rankPoints: rightRankPoints,
        characterId: rightCharacterId,
        weaponKind: rightWeaponKind,
        weaponSkin: rightWeaponSkin,
        outfitId: rightOutfitId,
        outfitColor: rightOutfitColor,
        wingsId: rightWingsId,
        hairId: rightHairId,
        hairColor: rightHairColor,
        eyesId: rightEyesId,
        mouthId: rightMouthId,
        earringId: rightEarringId,
        hatId: rightHatId,
        petId: rightPet,
        petPendant: rightPetPendant,
        petPendantLetter: rightPetPendantLetter,
        isBot: selectedMode !== 'duel_local',
        isLocal: false,
      },
    ];
  }, [
    syncedMatchParticipants,
    onlineMatch,
    mpState.clientId,
    progress.selectedOutfit,
    progress.selectedOutfitColor,
    progress.selectedWings,
    progress.selectedHair,
    progress.selectedHairColor,
    progress.selectedEyes,
    progress.selectedMouth,
    progress.selectedEarring,
    progress.selectedHat,
    activePetPendantInfo.pendant,
    activePetPendantInfo.letter,
    leftNick,
    leftLevel,
    leftRankPoints,
    leftCharacterId,
    leftWeaponKind,
    leftWeaponSkin,
    leftOutfitId,
    leftOutfitColor,
    leftWingsId,
    leftHairId,
    leftHairColor,
    leftEyesId,
    leftMouthId,
    leftEarringId,
    leftHatId,
    leftPet,
    leftPetPendant,
    leftPetPendantLetter,
    rightNick,
    rightLevel,
    rightRankPoints,
    rightCharacterId,
    rightWeaponKind,
    rightWeaponSkin,
    rightOutfitId,
    rightOutfitColor,
    rightWingsId,
    rightHairId,
    rightHairColor,
    rightEyesId,
    rightMouthId,
    rightEarringId,
    rightHatId,
    rightPet,
    rightPetPendant,
    rightPetPendantLetter,
    selectedMode,
  ]);

  const handleBattleLoadingComplete = useCallback(() => {
    if (isCurrentMatchRanked) {
      markActiveRankedSession(
        onlineMatch?.roomCode ?? onlineBotFill?.matchId ?? `ranked_${Date.now()}`
      );
    }
    setScreen('PLAYING');
  }, [isCurrentMatchRanked, onlineMatch?.roomCode, onlineBotFill?.matchId]);

  const handleBattleLoadingCancel = useCallback(
    (reason?: string) => {
      clearActiveRankedSession();
      if (onlineMatch || onlineBotFill || isOnlineOrRanked) {
        multiplayer.leaveRoom();
        multiplayer.clearMatchReadyState();
        lastOnlineMatchIdRef.current = null;
        setOnlineBotFill(null);
      }
      setMatchSummary(null);
      setScreen('TITLE_MENU');
      if (reason) {
        showBattleNotice(reason, 'info');
      }
    },
    [onlineMatch, onlineBotFill, isOnlineOrRanked, showBattleNotice]
  );

  const handleOpenSettingsModal = useCallback(() => setSettingsOpen(true), []);
  const handleKillCamReplayEnd = useCallback(() => setIsReplayingKillCam(false), []);
  const handleReportChatAuthor = useCallback((msg: GlobalChatMessage) => {
    setReportTarget({
      uid: msg.uid,
      clientId: msg.clientId,
      nick: msg.nick,
      context: 'chat',
      prefillDetails: `Mensagem no chat: "${msg.text.slice(0, 140)}"`,
    });
  }, []);

  const showInitialCharacterModal =
    loadingDone && screen === 'TITLE_MENU' && (progress.characterChangesUsed ?? 0) === 0;

  const autoTutorialCheckedRef = useRef(false);
  useEffect(() => {
    if (!loadingDone || screen !== 'TITLE_MENU' || autoTutorialCheckedRef.current) return;
    if (showInitialCharacterModal) return;
    autoTutorialCheckedRef.current = true;
    if (shouldAutoShowTutorial(progress.matchesPlayed, progress.characterChangesUsed ?? 0)) {
      setTutorialOpen(true);
    }
  }, [loadingDone, screen, showInitialCharacterModal, progress.matchesPlayed, progress.characterChangesUsed]);

  return (
    <div className="w-full h-full">
      {!loadingDone && (
        <LoadingScreen
          firebaseUser={firebaseUser}
          authBusy={authBusy}
          onSignInGoogle={handleSignInGoogle}
          onComplete={handleLoadingComplete}
        />
      )}

      {loadingDone && (
        <RareDropTicker
          alerts={rareDropQueue}
          inMatch={screen === 'PLAYING'}
          onAlertComplete={handleRareDropComplete}
        />
      )}

      {battleNotice && (
        <div className="fixed top-3 left-1/2 z-[90] w-[calc(100%-24px)] max-w-lg -translate-x-1/2 px-1">
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold shadow-2xl backdrop-blur-md ${
              battleNotice.tone === 'ban'
                ? 'border-rose-400/70 bg-rose-950/95 text-rose-100'
                : battleNotice.tone === 'warn'
                ? 'border-amber-400/65 bg-amber-950/95 text-amber-100'
                : 'border-sky-400/60 bg-slate-900/95 text-sky-100'
            }`}
          >
            <span>{battleNotice.text}</span>
            <button
              type="button"
              onClick={() => setBattleNotice(null)}
              className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-extrabold text-white hover:bg-white/20"
            >
              OK
            </button>
          </div>
        </div>
      )}

      <Suspense
        fallback={
          <div className="w-full h-full bg-[#040915]" aria-hidden="true" />
        }
      >
        {loadingDone &&
          (screen === 'TITLE_MENU' ? (
            <TitleMenu
              progress={progress}
              selectedMode={selectedMode}
              isAdmin={isAdmin}
              firebaseUser={firebaseUser}
              authBusy={authBusy}
              onSignInGoogle={handleSignInGoogle}
              onSelectMode={setSelectedMode}
              onSelectCharacterP1={(id) => handleSelectCharacter(id, 'p1')}
              onSelectArena={handleSelectArena}
              onUpdateGraphicsQuality={(graphicsQuality) =>
                handleUpdateSettings({ graphicsQuality })
              }
              onToggleSound={handleToggleSound}
              onOpenSettings={() => setSettingsOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onOpenPlayers={() => setPlayersOpen(true)}
              onOpenShop={openShopAt}
              onOpenAdmin={() => setAdminOpen(true)}
              onOpenMultiplayer={() => {
                setMultiplayerRankedView(false);
                setMultiplayerOpen(true);
              }}
              onOpenRanked={() => {
                setMultiplayerRankedView(true);
                setMultiplayerOpen(true);
              }}
              onOpenSeasonInfo={() => setSeasonInfoOpen(true)}
              onOpenGlobalLeaderboard={() => setGlobalLeaderboardOpen(true)}
              onOpenWeeklyRewards={() => setWeeklyRewardsOpen(true)}
              onOpenTutorial={() => setTutorialOpen(true)}
              onOpenRosterP2={() => setP2SheetOpen(true)}
              onStartGame={handleStartGame}
              chatMessages={mpState.chatMessages}
              onlineCount={mpState.onlineCount}
              connectionState={mpState.connectionState}
              myClientId={mpState.clientId}
              onSendChatMessage={handleSendChatMessage}
              onInspectPlayer={handleInspectPlayer}
              onReportChatAuthor={handleReportChatAuthor}
            />
          ) : screen === 'BATTLE_LOADING' ? (
            <BattleLoadingScreen
              mode={canvasMode}
              arenaId={activeArenaId}
              isRanked={isCurrentMatchRanked}
              teamSize={onlineMatch?.teamSize ?? onlineBotFill?.teamSize ?? 1}
              fighters={loadingFighters}
              isOnlineMatch={Boolean(onlineMatch || onlineBotFill || isOnlineOrRanked)}
              isOnlinePvp={Boolean(onlineMatch)}
              roomCode={onlineMatch?.roomCode ?? onlineBotFill?.roomCode}
              localClientId={mpState.clientId}
              connectionState={mpState.connectionState}
              matchReadyState={onlineMatch ? mpState.matchReadyState : null}
              onSendReady={() => {
                if (onlineMatch) multiplayer.sendMatchReady(onlineMatch.roomCode);
              }}
              onComplete={handleBattleLoadingComplete}
              onCancel={handleBattleLoadingCancel}
            />
          ) : (
            <GameCanvas
              mode={canvasMode}
              teamSize={onlineMatch?.teamSize ?? onlineBotFill?.teamSize ?? 1}
              isRanked={isCurrentMatchRanked}
              isOnlineMatch={Boolean(onlineMatch || onlineBotFill || isOnlineOrRanked)}
              nextRankedBanMinutes={getNextRankedBanMinutes(progress.rankedAbandonCount ?? 0)}
              arenaId={activeArenaId}
              difficulty={activeDifficulty}
              leftNick={leftNick}
              leftLevel={leftLevel}
              leftRankPoints={leftRankPoints}
              leftVipLevel={leftVipLevel}
              leftTitle={leftTitle}
              leftPet={leftPet}
              leftPetPendant={leftPetPendant}
              leftPetPendantLetter={leftPetPendantLetter}
              rightNick={rightNick}
              rightLevel={rightLevel}
              rightRankPoints={rightRankPoints}
              rightVipLevel={rightVipLevel}
              rightTitle={rightTitle}
              rightPet={rightPet}
              rightPetPendant={rightPetPendant}
              rightPetPendantLetter={rightPetPendantLetter}
              leftCharacterId={leftCharacterId}
              rightCharacterId={rightCharacterId}
              leftWeaponKind={leftWeaponKind}
              rightWeaponKind={rightWeaponKind}
              leftWeaponSkin={leftWeaponSkin}
              rightWeaponSkin={rightWeaponSkin}
              leftOutfitId={leftOutfitId}
              rightOutfitId={rightOutfitId}
              leftOutfitColor={leftOutfitColor}
              rightOutfitColor={rightOutfitColor}
              leftWingsId={leftWingsId}
              rightWingsId={rightWingsId}
              leftHairId={leftHairId}
              rightHairId={rightHairId}
              leftHairColor={leftHairColor}
              rightHairColor={rightHairColor}
              leftEyesId={leftEyesId}
              rightEyesId={rightEyesId}
              leftMouthId={leftMouthId}
              rightMouthId={rightMouthId}
              leftEarringId={leftEarringId}
              rightEarringId={rightEarringId}
              leftHatId={leftHatId}
              rightHatId={rightHatId}
              leftAttributes={leftAttributes}
              rightAttributes={rightAttributes}
              leftDeathEffectId={leftDeathEffectId}
              rightDeathEffectId={rightDeathEffectId}
              unlockedDeathEffects={progress.unlockedDeathEffects}
              onSelectDeathEffect={handleEquipDeathEffect}
              selectedChatBubble={progress.selectedChatBubble ?? 'classic'}
              participants={syncedMatchParticipants}
              localClientId={mpState.clientId}
              onlineSeed={onlineMatch}
              onlineBotRoomCode={onlineBotFill?.roomCode ?? null}
              opponentLeftReason={onlineMatch ? mpState.opponentLeftReason : null}
              soundEnabled={progress.soundEnabled}
              settings={progress.settings}
              onToggleSound={handleToggleSound}
              onOpenSettings={handleOpenSettingsModal}
              onExitToMenu={handleExitMenu}
              onMatchEnd={handleMatchEnd}
              killCamReplayNonce={killCamReplayNonce}
              onKillCamReplayEnd={handleKillCamReplayEnd}
              guidedTutorial={guidedTrainingActive}
              onDismissGuidedTutorial={() => setGuidedTrainingActive(false)}
              matchKey={matchKey}
            />
          ))}
      </Suspense>

      <Suspense fallback={null}>
        {screen === 'TITLE_MENU' &&
          mpState.incomingInvite &&
          !isPlayerBlocked(progress.blockedUsers, {
            uid: mpState.incomingInvite.fromLoadout.uid,
            clientId: mpState.incomingInvite.fromClientId,
            nick: mpState.incomingInvite.fromLoadout.nick,
          }) && (
            <InviteOverlay
              invite={mpState.incomingInvite}
              onAccept={handleAcceptInvite}
              onDecline={handleDeclineInvite}
            />
          )}

        {showInitialCharacterModal && (
          <InitialCharacterModal
            open={showInitialCharacterModal}
            currentCharacter={progress.selectedCharacter}
            weaponKind={progress.selectedWeapon}
            onConfirmInitial={handleConfirmInitialCharacter}
          />
        )}

        {pendingPaidChar && (
          <PaidCharacterChangeModal
            targetCharacter={pendingPaidChar}
            wDiamonds={progress.wDiamonds}
            weaponKind={progress.selectedWeapon}
            onCancel={() => setPendingPaidChar(null)}
            onConfirmPaid={handleConfirmPaidCharacter}
            onOpenShopW={() => {
              setProfileOpen(false);
              openShopAt('vip');
            }}
          />
        )}

        {multiplayerOpen && (
          <MultiplayerModal
            open={multiplayerOpen}
            rankedMode={multiplayerRankedView}
            initialRoomCode={inviteRoomCode}
            teamSize={selectedTeamSize}
            onSelectTeamSize={setSelectedTeamSize}
            onClose={() => {
              setMultiplayerOpen(false);
              setInviteRoomCode('');
            }}
            progress={progress}
            myLoadout={myLoadout}
            myUid={firebaseUser?.uid}
            mpState={mpState}
            onSelectArena={handleSelectArena}
            onAddFriend={handleAddFriend}
            onRemoveFriend={handleRemoveFriend}
            onInspectPlayer={handleInspectPlayer}
            onOpenGlobalLeaderboard={() => setGlobalLeaderboardOpen(true)}
          />
        )}

        {profileOpen && (
          <ProfileModal
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            progress={progress}
            firebaseUser={firebaseUser}
            authBusy={authBusy}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onUpdateNick={handleUpdateNick}
            onSelectAvatarId={handleSelectAvatarId}
            onSelectCharacter={(id) => handleSelectCharacter(id, 'p1')}
            onSelectWeapon={(w) => handleEquipWeapon(w, 'p1')}
            onSelectWeaponSkin={handleSelectWeaponSkin}
            onSelectDeathEffect={handleEquipDeathEffect}
            onSelectFrame={handleEquipFrame}
            onClaimFrame={handleClaimFrame}
            onSelectProfileEffect={handleEquipProfileEffect}
            onBuyProfileEffect={handleBuyProfileEffect}
            onClaimTitle={handleClaimTitle}
            onEquipTitle={handleEquipTitle}
            onSelectPet={handleEquipPet}
            onSelectPetPendant={handleSelectPetPendant}
            onSelectPetPendantLetter={handleSelectPetPendantLetter}
            onOpenShop={openShopAt}
          />
        )}

        {playersOpen && (
          <PlayerDirectoryModal
            open={playersOpen}
            onClose={() => setPlayersOpen(false)}
            onlinePlayers={mpState.onlinePlayers}
            myClientId={mpState.clientId}
            myUid={firebaseUser?.uid}
            friends={progress.friends}
            blockedUsers={progress.blockedUsers}
            onInspectPlayer={handleInspectPlayer}
            onRemoveFriend={handleRemoveFriend}
            onBlockPlayer={handleBlockUser}
            onUnblockPlayer={handleUnblockUser}
            onReportPlayer={(target) =>
              setReportTarget({
                uid: target.uid,
                clientId: target.clientId,
                nick: target.nick,
                context: 'profile',
              })
            }
          />
        )}

        {inspectedProfile && (
          <InspectPlayerModal
            profile={inspectedProfile}
            onClose={handleCloseInspectPlayer}
            isOwnProfile={inspectedIsSelf}
            isAlreadyFriend={inspectedIsFriend}
            isBlocked={inspectedIsBlocked}
            onlinePlayer={inspectedOnlinePlayer}
            onInvitePlayer={handleQuickInviteOnlinePlayer}
            onAddFriend={(p) =>
              handleAddFriend({
                nick: p.nick,
                uid: p.uid,
                clientId: inspectedOnlinePlayer?.clientId,
                characterId: p.selectedCharacter,
                weaponKind: p.selectedWeapon,
                rankPoints: p.rankPoints,
                vipLevel: p.vipLevel,
              })
            }
            onRemoveFriend={(p) =>
              handleRemoveFriend({
                uid: p.uid,
                clientId: inspectedOnlinePlayer?.clientId,
                nick: p.nick,
              })
            }
            onBlockPlayer={(p) =>
              handleBlockUser({
                uid: p.uid,
                clientId: inspectedOnlinePlayer?.clientId,
                nick: p.nick,
              })
            }
            onUnblockPlayer={(p) =>
              handleUnblockUser({
                uid: p.uid,
                clientId: inspectedOnlinePlayer?.clientId,
                nick: p.nick,
              })
            }
            onReportPlayer={(p) =>
              setReportTarget({
                uid: p.uid,
                clientId: inspectedOnlinePlayer?.clientId,
                nick: p.nick,
                context: 'profile',
              })
            }
          />
        )}

        {reportTarget && (
          <ReportPlayerModal
            target={reportTarget}
            isSignedIn={Boolean(firebaseUser && firebaseUser.emailVerified)}
            isAlreadyBlocked={reportTargetIsBlocked}
            onClose={() => setReportTarget(null)}
            onSignInGoogle={handleSignInGoogle}
            onSubmitReport={handleSubmitPlayerReport}
          />
        )}

        {shopOpen && (
          <ShopModal
            open={shopOpen}
            initialTab={shopTab}
            isAdminPricePreview={isAdminPricePreview}
            onClose={() => setShopOpen(false)}
            progress={shopViewProgress}
            playerEmail={firebaseUser?.email ?? undefined}
            coins={shopViewProgress.coins}
            wDiamonds={shopViewProgress.wDiamonds}
            gachaKeys={shopViewProgress.gachaKeys ?? 0}
            vipLevel={shopViewProgress.vipLevel}
            totalSpentBrl={shopViewProgress.totalSpentBrl}
            selectedAvatarId={shopViewProgress.selectedAvatarId}
            selectedCharacter={shopViewProgress.selectedCharacter}
            selectedWeapon={shopViewProgress.selectedWeapon}
            unlockedWeapons={shopViewProgress.unlockedWeapons}
            selectedDeathEffect={shopViewProgress.selectedDeathEffect}
            unlockedDeathEffects={shopViewProgress.unlockedDeathEffects}
            selectedFrame={shopViewProgress.selectedFrame}
            unlockedFrames={shopViewProgress.unlockedFrames}
            selectedProfileEffect={shopViewProgress.selectedProfileEffect}
            unlockedProfileEffects={shopViewProgress.unlockedProfileEffects}
            selectedPet={shopViewProgress.selectedPet}
            unlockedPets={shopViewProgress.unlockedPets}
            selectedOutfit={shopViewProgress.selectedOutfit}
            unlockedOutfits={shopViewProgress.unlockedOutfits}
            selectedOutfitColor={shopViewProgress.selectedOutfitColor}
            unlockedOutfitColors={shopViewProgress.unlockedOutfitColors}
            selectedWings={shopViewProgress.selectedWings}
            unlockedWings={shopViewProgress.unlockedWings}
            selectedHair={shopViewProgress.selectedHair}
            unlockedHairs={shopViewProgress.unlockedHairs}
            selectedHairColor={shopViewProgress.selectedHairColor}
            unlockedHairColors={shopViewProgress.unlockedHairColors}
            selectedEyes={shopViewProgress.selectedEyes}
            unlockedEyes={shopViewProgress.unlockedEyes}
            selectedMouth={shopViewProgress.selectedMouth}
            unlockedMouths={shopViewProgress.unlockedMouths}
            selectedEarring={shopViewProgress.selectedEarring}
            unlockedEarrings={shopViewProgress.unlockedEarrings}
            selectedHat={shopViewProgress.selectedHat}
            unlockedHats={shopViewProgress.unlockedHats}
            selectedChatBubble={shopViewProgress.selectedChatBubble ?? 'classic'}
            unlockedChatBubbles={shopViewProgress.unlockedChatBubbles ?? ['classic']}
            onOpenGachaChest={handleOpenGachaChest}
            onBuyWeapon={handleBuyWeapon}
            onEquipWeapon={(w) => handleEquipWeapon(w, 'p1')}
            onBuyOutfit={handleBuyOutfit}
            onEquipOutfit={handleEquipOutfit}
            onBuyOutfitColor={handleBuyOutfitColor}
            onEquipOutfitColor={handleEquipOutfitColor}
            onBuyWings={handleBuyWings}
            onEquipWings={handleEquipWings}
            onBuyHair={handleBuyHair}
            onEquipHair={handleEquipHair}
            onBuyHairColor={handleBuyHairColor}
            onEquipHairColor={handleEquipHairColor}
            onBuyEyes={handleBuyEyes}
            onEquipEyes={handleEquipEyes}
            onBuyMouth={handleBuyMouth}
            onEquipMouth={handleEquipMouth}
            onBuyEarring={handleBuyEarring}
            onEquipEarring={handleEquipEarring}
            onBuyHat={handleBuyHat}
            onEquipHat={handleEquipHat}
            onBuyDeathEffect={handleBuyDeathEffect}
            onEquipDeathEffect={handleEquipDeathEffect}
            onClaimFrame={handleClaimFrame}
            onBuyFrame={handleBuyFrame}
            onEquipFrame={handleEquipFrame}
            onBuyProfileEffect={handleBuyProfileEffect}
            onEquipProfileEffect={handleEquipProfileEffect}
            onBuyChatBubble={handleBuyChatBubble}
            onEquipChatBubble={handleEquipChatBubble}
            onBuyPet={handleBuyPet}
            onEquipPet={handleEquipPet}
            onSelectPetPendant={handleSelectPetPendant}
            onSelectPetPendantLetter={handleSelectPetPendantLetter}
            onUpgradeAttribute={handleUpgradeAttribute}
            onBuyAttributePearl={handleBuyAttributePearl}
            onSelectWeaponSkin={handleSelectWeaponSkin}
            onRealMoneyRecharge={handleRealMoneyRecharge}
          />
        )}

        {adminOpen && (
          <AdminPanelModal
            open={adminOpen}
            onClose={() => setAdminOpen(false)}
            firebaseUser={firebaseUser}
            authBusy={authBusy}
            onVerifyAdmin={handleSignInGoogle}
            onSignOutAdmin={handleSignOut}
            localProgressTemplate={progress}
            onSyncSelfProgress={(updated) => setProgress(updated)}
            adminUnlockAll={adminUnlockAll}
            onToggleAdminUnlockAll={handleToggleAdminUnlockAll}
          />
        )}

        {p2SheetOpen && (
          <RosterSheet
            open={p2SheetOpen}
            onClose={() => setP2SheetOpen(false)}
            selectedCharacterId={progress.selectedP2Character}
            selectedWeaponKind={progress.selectedP2Weapon}
            unlockedWeapons={progress.unlockedWeapons}
            onSelectCharacter={(id) => handleSelectCharacter(id, 'p2')}
            onSelectWeapon={(w) => handleEquipWeapon(w, 'p2')}
          />
        )}

        {settingsOpen && (
          <SettingsScreen
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            settings={progress.settings}
            soundEnabled={progress.soundEnabled}
            characterId={progress.selectedCharacter}
            weaponKind={progress.selectedWeapon}
            onUpdateSettings={handleUpdateSettings}
            onResetSettings={handleResetSettings}
            onToggleSound={handleToggleSound}
          />
        )}

        {matchSummary && !isReplayingKillCam && (
          <MatchEndModal
            summary={matchSummary}
            vipLevel={progress.vipLevel}
            rematchStatus={onlineMatch ? mpState.rematchStatus : undefined}
            isOnlineBotFill={isOnlineBotFilled}
            opponentLeft={Boolean(onlineMatch && mpState.opponentLeftReason)}
            onReplay={() => {
              setIsReplayingKillCam(false);
              handleReplay();
            }}
            onReplayKillCam={() => {
              setIsReplayingKillCam(true);
              setKillCamReplayNonce((n) => n + 1);
            }}
            onExitMenu={() => {
              setIsReplayingKillCam(false);
              handleExitMenu();
            }}
          />
        )}

        {(Boolean(seasonClaim) || seasonInfoOpen) && (
          <RankedSeasonModal
            open={Boolean(seasonClaim) || seasonInfoOpen}
            mode={seasonClaim ? 'claim' : 'info'}
            rankPoints={progress.rankPoints}
            peakRankPoints={progress.peakRankPoints}
            rankedMatches={progress.rankedMatches}
            selectedAvatarId={progress.selectedAvatarId}
            selectedCharacter={progress.selectedCharacter}
            selectedWeapon={progress.selectedWeapon}
            selectedFrame={progress.selectedFrame}
            selectedTitle={progress.selectedTitle}
            unlockedFrames={progress.unlockedFrames}
            claimedTitles={progress.claimedTitles}
            claimPayload={seasonClaim}
            onEquipFrame={handleEquipFrame}
            onEquipTitle={handleEquipTitle}
            onClaimSeason={handleClaimSeasonReward}
            onOpenGlobalLeaderboard={() => {
              setSeasonInfoOpen(false);
              setGlobalLeaderboardOpen(true);
            }}
            onClose={() => {
              if (!seasonClaim) setSeasonInfoOpen(false);
            }}
          />
        )}

        {globalLeaderboardOpen && (
          <GlobalLeaderboardModal
            open={globalLeaderboardOpen}
            progress={progress}
            myUid={firebaseUser?.uid}
            isStealthAdmin={isAdmin}
            onlinePlayers={mpState.onlinePlayers}
            onInspectPlayer={handleInspectPlayer}
            onUnlockTopGlobalRewards={handleUnlockTopGlobalRewards}
            onClose={() => setGlobalLeaderboardOpen(false)}
          />
        )}

        {weeklyRewardsOpen && (
          <WeeklyRewardsModal
            open={weeklyRewardsOpen}
            progress={progress}
            onClose={() => setWeeklyRewardsOpen(false)}
            onClaimDay={handleClaimWeeklyReward}
          />
        )}

        {tutorialOpen && (
          <TutorialModal
            open={tutorialOpen}
            onClose={() => {
              markTutorialCompleted();
              setTutorialOpen(false);
            }}
            onStartTraining={() => {
              markTutorialCompleted();
              setTutorialOpen(false);
              setSelectedMode('training');
              setGuidedTrainingActive(true);
              handleStartGame('training');
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
