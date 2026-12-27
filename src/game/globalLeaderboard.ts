import { getEquippedPetPendantInfo } from './data.ts';
import {
  buildVirtualBotPublicProfile,
  getBotWeeklyRotationIndex,
  syncLiveRankedBotsRegistry,
} from './botProfiles.ts';
import type { LiveRankedBotEntry, OnlinePlayerInfo } from './multiplayerTypes.ts';
import {
  CHAMPION_MIN_POINTS,
  GLOBAL_TOP100_MIN_POINTS,
  getCurrentRankedSeason,
  isChampionRank,
  isGlobalTop100Eligible,
} from './ranks.ts';
import type { CharacterId, PlayerProgress, PublicPlayerProfile } from './types.ts';

export interface GlobalRankedBotSeed {
  nick: string;
  characterId: CharacterId;
  tierBand: 'apex' | 'elite' | 'pro' | 'contender';
}

// 108 natural, varied Brazilian & international English player handles (zero repetitive dot-suffix templates)
export const GLOBAL_RANKED_BOT_SEEDS: readonly GlobalRankedBotSeed[] = [
  // Apex Top Contenders (16)
  { nick: 'NightOwl', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'Maverick7', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'ThiagoMelo', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'NovaBloom', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'IronPeak', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'HelenaR', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'GhostByte', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'KaueF', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'VelvetVex', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'LucaoZ', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'ScarlettV', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'DaviRocha', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'AmberFox', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'StoneCold', characterId: 'masculino', tierBand: 'apex' },
  { nick: 'BabiReis', characterId: 'feminino', tierBand: 'apex' },
  { nick: 'ArthurLopes', characterId: 'masculino', tierBand: 'apex' },

  // Elite Champions (28)
  { nick: 'RenanDias', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'DriftKing', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'Skyline', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'EnzoFarias', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'YasRocha', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'RaissaM', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'Pedrao_', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'JulesBee', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'LorenzoV', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'ChloeSpark', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'ViniCosta', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'LuanaB', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'SarahLynn', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'HenriqueS', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'NickZero', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'IsadoraF', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'KauaMendes', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'MapleLeaf', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'MelissaN', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'GabeHunter', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'AliciaC', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'JoaoVictor', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'SammyJay', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'EsterV', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'LucasPinto', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'GigiMoreno', characterId: 'feminino', tierBand: 'elite' },
  { nick: 'StormRider', characterId: 'masculino', tierBand: 'elite' },
  { nick: 'VitoriaA', characterId: 'feminino', tierBand: 'elite' },

  // Pro Champions (32)
  { nick: 'BrenoSouza', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'TatiNha', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'ViniJr9', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'DaniloR', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'PixelPeony', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'Vitinho', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'RafaGomes', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'clairebear', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'GabiOliveira', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'Becca', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'Felps', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'RubyJ', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'Kamilly', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'MateusR', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'LunaRay', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'Ryanzin', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'BiaFerreira', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'YuriS', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'MarcelaD', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'CodyFlash', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'HeloisaM', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'LoganWolf', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'MayaBrooks', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'NathanB', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'CarolD', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'ThalesN', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'Mandinha23', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'AndreP', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'BrendaL', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'FrostByte', characterId: 'masculino', tierBand: 'pro' },
  { nick: 'PaolaC', characterId: 'feminino', tierBand: 'pro' },
  { nick: 'LeandroM', characterId: 'masculino', tierBand: 'pro' },

  // Contenders 5000+ PDL (32)
  { nick: 'StehM', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'DouglasH', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'LiviaR', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'CaioDuarte', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'Feh_2004', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'AlexMercer', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'TainaL', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'JhonnyP', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'ElisaV', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'DiogoT', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'NatashaK', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'BobBuilder', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'JuOliveira', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'AllanD', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'PriBorges', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'MarcosV', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'SabrinaG', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'ZackAttack', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'AlineS', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'KelvinR', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'DebsC', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'PatricioM', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'SimoneB', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'AceWalker', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'VaneP', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'Juninho', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'GraceH', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'AndyCole', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'FlaviaR', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'RobsonG', characterId: 'masculino', tierBand: 'contender' },
  { nick: 'MoniqueS', characterId: 'feminino', tierBand: 'contender' },
  { nick: 'WillParker', characterId: 'masculino', tierBand: 'contender' },
];

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizeBotUid(nick: string): string {
  return `bot_${nick.toLowerCase().replace(/[^a-z0-9_.-]/g, '')}`;
}

/**
 * Generates the initial live ranked pool for all 108 top-tier bots.
 * Deterministic per ranked season so restarts feel seamless and consistent.
 */
export function createInitialLiveRankedBots(now = Date.now()): LiveRankedBotEntry[] {
  const season = getCurrentRankedSeason(now);
  const weekIdx = getBotWeeklyRotationIndex(now);
  const total = GLOBAL_RANKED_BOT_SEEDS.length;

  const list: LiveRankedBotEntry[] = GLOBAL_RANKED_BOT_SEEDS.map((seed, idx) => {
    const rng = createRng(hashSeed(`global_lb::s${season.seasonNumber}::w${weekIdx}::${seed.nick}`));
    // Smooth curve from ~7380 down to ~5008 PDL
    const norm = 1 - idx / Math.max(1, total - 1);
    const curved = Math.pow(norm, 1.85);
    const basePts = Math.round(5008 + curved * 2340 + (rng() - 0.5) * 95);
    const rankPoints = Math.max(GLOBAL_TOP100_MIN_POINTS + 4, basePts);
    const peakRankPoints = rankPoints + Math.floor(rng() * 140);

    const championCount =
      seed.tierBand === 'apex'
        ? 5 + Math.floor(rng() * 8) // 5..12x
        : seed.tierBand === 'elite'
        ? 3 + Math.floor(rng() * 5) // 3..7x
        : seed.tierBand === 'pro'
        ? 2 + Math.floor(rng() * 3) // 2..4x
        : 1 + Math.floor(rng() * 2); // 1..2x

    const level =
      seed.tierBand === 'apex'
        ? 54 + Math.floor(rng() * 36)
        : seed.tierBand === 'elite'
        ? 40 + Math.floor(rng() * 28)
        : seed.tierBand === 'pro'
        ? 28 + Math.floor(rng() * 24)
        : 20 + Math.floor(rng() * 20);

    const vipLevel =
      seed.tierBand === 'apex'
        ? rng() < 0.9 ? 6 + Math.floor(rng() * 9) : 0
        : seed.tierBand === 'elite'
        ? rng() < 0.72 ? 3 + Math.floor(rng() * 7) : 0
        : rng() < 0.45 ? 1 + Math.floor(rng() * 5) : 0;

    const rankedMatches =
      seed.tierBand === 'apex'
        ? 260 + Math.floor(rng() * 260)
        : seed.tierBand === 'elite'
        ? 180 + Math.floor(rng() * 180)
        : 110 + Math.floor(rng() * 140);
    const wr =
      seed.tierBand === 'apex'
        ? 0.64 + rng() * 0.14
        : seed.tierBand === 'elite'
        ? 0.58 + rng() * 0.12
        : 0.52 + rng() * 0.12;
    const rankedWins = Math.min(rankedMatches, Math.round(rankedMatches * wr));

    return {
      uid: normalizeBotUid(seed.nick),
      nick: seed.nick,
      characterId: seed.characterId,
      level,
      rankPoints,
      peakRankPoints,
      championCount,
      vipLevel,
      rankedWins,
      rankedMatches,
      lastDelta: 0,
      lastUpdatedAt: now - Math.floor(rng() * 120_000),
      inMatch: rng() < 0.14,
    };
  });

  list.sort((a, b) => b.rankPoints - a.rankPoints || b.championCount - a.championCount);
  syncLiveRankedBotsRegistry(list);
  return list;
}

/**
 * Advances the live bot leaderboard by simulating 4–7 completed ranked matches per tick.
 * Keeps top contenders dynamic in real time without ever flooding CPU or bandwidth.
 */
export function stepLiveRankedBots(
  current: LiveRankedBotEntry[],
  now = Date.now()
): LiveRankedBotEntry[] {
  if (current.length === 0) return createInitialLiveRankedBots(now);

  const next = current.map((b) => ({
    ...b,
    // Decay old delta badge after 35s so only fresh live movements pulse
    lastDelta: now - b.lastUpdatedAt > 35_000 ? 0 : b.lastDelta,
  }));

  const updatesCount = 4 + Math.floor(Math.random() * 4);
  const picked = new Set<number>();

  for (let u = 0; u < updatesCount; u++) {
    // Bias activity slightly toward Top 40 so players watching the leaderboard see real battles at the top
    const idx =
      Math.random() < 0.58
        ? Math.floor(Math.random() * Math.min(40, next.length))
        : Math.floor(Math.random() * next.length);
    if (picked.has(idx)) continue;
    picked.add(idx);

    const bot = next[idx]!;
    // Soft mean-reversion keeps top points believable (5005..7900)
    const highPenalty = bot.rankPoints > 7350 ? 0.24 : bot.rankPoints > 6800 ? 0.1 : 0;
    const lowBoost = bot.rankPoints < 5070 ? 0.28 : 0;
    const winProb = Math.max(0.28, Math.min(0.84, 0.56 - highPenalty + lowBoost));
    const won = Math.random() < winProb;

    const delta = won
      ? 16 + Math.floor(Math.random() * 19) // +16..+34 PDL
      : -(12 + Math.floor(Math.random() * 14)); // -12..-25 PDL

    const updatedPts = Math.max(GLOBAL_TOP100_MIN_POINTS + 2, Math.min(8200, bot.rankPoints + delta));
    const actualDelta = updatedPts - bot.rankPoints;

    bot.rankPoints = updatedPts;
    bot.peakRankPoints = Math.max(bot.peakRankPoints, updatedPts);
    bot.rankedMatches += 1;
    if (won) bot.rankedWins += 1;
    bot.lastDelta = actualDelta;
    bot.lastUpdatedAt = now;
    bot.inMatch = Math.random() < 0.22;
  }

  // Randomly toggle inMatch indicator on 2-3 others to convey live activity
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(Math.random() * next.length);
    const bot = next[idx];
    if (bot && !picked.has(idx)) {
      bot.inMatch = Math.random() < 0.25;
    }
  }

  next.sort(
    (a, b) =>
      b.rankPoints - a.rankPoints ||
      b.championCount - a.championCount ||
      b.rankedWins - a.rankedWins ||
      a.nick.localeCompare(b.nick)
  );
  syncLiveRankedBotsRegistry(next);
  return next;
}

export interface GlobalLeaderboardEntry {
  rank: number;
  uid: string;
  nick: string;
  isBot: boolean;
  isSelf: boolean;
  isOnline: boolean;
  inMatch: boolean;
  characterId: CharacterId;
  level: number;
  rankPoints: number;
  peakRankPoints: number;
  championCount: number;
  vipLevel: number;
  rankedWins: number;
  rankedMatches: number;
  lastDelta: number;
  lastUpdatedAt: number;
  /** Attached real-player public profile if real player (bots lazily build via buildVirtualBotPublicProfile) */
  realProfile?: PublicPlayerProfile;
}

export interface GlobalLeaderboardSnapshot {
  entries: GlobalLeaderboardEntry[];
  realPlayerCount: number;
  myEntry: GlobalLeaderboardEntry | null;
  myRankPoints: number;
  myChampionCount: number;
  isChampion: boolean;
  isQualified: boolean;
  pointsNeeded: number;
  cutoffPoints: number;
}

export interface LocalLeaderboardPlayer {
  uid?: string;
  progress: PlayerProgress;
  level: number;
  isStealthAdmin?: boolean;
}

function buildPublicProfileFromOnline(p: OnlinePlayerInfo): PublicPlayerProfile {
  const l = p.loadout;
  const wins = l.wins ?? 0;
  const losses = l.losses ?? 0;
  const rankPoints = Math.max(0, Math.floor(l.rankPoints || 0));
  return {
    uid: l.uid || `online_${p.clientId}`,
    nick: l.nick || 'Jogador',
    photoUrl: l.photoUrl ?? '',
    avatarId: l.avatarId ?? 'avatar_01',
    level: Math.max(1, Math.floor(l.level || 1)),
    xp: Math.max(0, (l.level || 1) * 120),
    rankPoints,
    peakRankPoints: rankPoints,
    championCount: Math.max(0, Math.floor(l.championCount ?? (rankPoints >= CHAMPION_MIN_POINTS ? 1 : 0))),
    vipLevel: Math.max(0, Math.min(16, Math.floor(l.vipLevel ?? 0))),
    selectedCharacter: l.characterId ?? 'masculino',
    selectedWeapon: l.weaponKind ?? 'knife',
    selectedWeaponSkin: l.weaponSkin ?? 'default',
    selectedDeathEffect: l.deathEffectId ?? 'tombstone',
    selectedFrame: l.selectedFrame ?? 'default',
    selectedProfileEffect: l.selectedProfileEffect ?? 'none',
    selectedTitle: l.selectedTitle ?? '',
    selectedPet: l.selectedPet ?? '',
    selectedPetPendant: l.selectedPetPendant ?? 'none',
    selectedPetPendantLetter: l.selectedPetPendantLetter ?? 'W',
    selectedOutfit: l.selectedOutfit ?? 'default',
    selectedOutfitColor: l.selectedOutfitColor ?? 'original',
    selectedWings: l.selectedWings ?? 'none',
    selectedHair: l.selectedHair ?? 'default',
    selectedHairColor: l.selectedHairColor ?? 'original',
    selectedEyes: l.selectedEyes ?? 'default',
    selectedMouth: l.selectedMouth ?? 'none',
    selectedEarring: l.selectedEarring ?? 'none',
    selectedHat: l.selectedHat ?? 'none',
    characterAttributes: l.characterAttributes,
    wins,
    losses,
    kills: l.kills ?? 0,
    deaths: l.deaths ?? 0,
    matchesPlayed: wins + losses,
    rankedWins: wins,
    rankedMatches: wins + losses,
    headshots: l.headshots ?? 0,
    longestHitMeters: l.longestHitMeters ?? 0,
    isPublic: true,
  };
}

function buildPublicProfileFromLocal(local: LocalLeaderboardPlayer): PublicPlayerProfile {
  const p = local.progress;
  const rawSkin = p.equippedWeaponSkins?.[p.selectedWeapon];
  const skin = rawSkin === 'diamond' ? 'diamond' : rawSkin === 'gold' ? 'gold' : 'default';
  const petPendantInfo = getEquippedPetPendantInfo(p, p.selectedPet);
  return {
    uid: local.uid || `local_${p.playerNick.toLowerCase().replace(/[^a-z0-9_.-]/g, '')}`,
    nick: p.playerNick,
    photoUrl: p.photoUrl,
    avatarId: p.selectedAvatarId,
    level: local.level,
    xp: p.xp,
    rankPoints: p.rankPoints,
    peakRankPoints: Math.max(p.peakRankPoints, p.rankPoints),
    championCount: p.championCount ?? (p.peakRankPoints >= CHAMPION_MIN_POINTS ? 1 : 0),
    vipLevel: p.vipLevel,
    selectedCharacter: p.selectedCharacter,
    selectedWeapon: p.selectedWeapon,
    selectedWeaponSkin: skin,
    selectedDeathEffect: p.selectedDeathEffect,
    selectedFrame: p.selectedFrame,
    selectedProfileEffect: p.selectedProfileEffect,
    selectedTitle: p.selectedTitle,
    selectedPet: p.selectedPet,
    selectedPetPendant: petPendantInfo.pendant,
    selectedPetPendantLetter: petPendantInfo.letter,
    selectedPetMatches: petPendantInfo.matches,
    selectedOutfit: p.selectedOutfit,
    selectedOutfitColor: p.selectedOutfitColor,
    selectedWings: p.selectedWings,
    selectedHair: p.selectedHair,
    selectedHairColor: p.selectedHairColor,
    selectedEyes: p.selectedEyes,
    selectedMouth: p.selectedMouth,
    selectedEarring: p.selectedEarring,
    selectedHat: p.selectedHat,
    characterAttributes: p.characterAttributes,
    wins: p.wins,
    losses: p.losses,
    kills: p.kills,
    deaths: p.deaths,
    matchesPlayed: p.matchesPlayed,
    rankedWins: p.rankedWins,
    rankedMatches: p.rankedMatches,
    headshots: p.headshots,
    longestHitMeters: p.longestHitMeters,
    isPublic: !local.isStealthAdmin,
  };
}

/**
 * Merges live server bots + Firestore real players + live WS online players + local player
 * into a unified, strictly filtered (Campeão + >= 5000 PDL) Top 100 Global Leaderboard.
 */
export function mergeGlobalTop100(params: {
  liveBots: LiveRankedBotEntry[];
  firestoreRealPlayers: PublicPlayerProfile[];
  onlinePlayers: OnlinePlayerInfo[];
  localPlayer: LocalLeaderboardPlayer;
  now?: number;
}): GlobalLeaderboardSnapshot {
  const { liveBots, firestoreRealPlayers, onlinePlayers, localPlayer, now = Date.now() } = params;
  const myUid = localPlayer.uid?.trim() || '';
  const myNickLower = localPlayer.progress.playerNick.trim().toLowerCase();

  // Track live WS online players by uid and lowercase nick for instant online/in-match status
  const onlineByUid = new Map<string, OnlinePlayerInfo>();
  const onlineByNick = new Map<string, OnlinePlayerInfo>();
  for (const op of onlinePlayers) {
    if (op.loadout.hiddenFromOnline) continue;
    if (op.loadout.uid) onlineByUid.set(op.loadout.uid, op);
    const nk = op.loadout.nick.trim().toLowerCase();
    if (nk) onlineByNick.set(nk, op);
  }

  // Deduplicated pool of real qualified players (>= 5000 PDL)
  const realMap = new Map<string, GlobalLeaderboardEntry>();
  const realNicks = new Set<string>();

  const upsertRealPlayer = (
    prof: PublicPlayerProfile,
    opts: { isSelf: boolean; isOnline: boolean; inMatch: boolean }
  ) => {
    if (!isGlobalTop100Eligible(prof.rankPoints)) return;
    const key = prof.uid && !prof.uid.startsWith('online_') ? `uid:${prof.uid}` : `nick:${prof.nick.trim().toLowerCase()}`;
    const existing = realMap.get(key);
    const champCount = Math.max(
      prof.championCount ?? 0,
      prof.peakRankPoints >= CHAMPION_MIN_POINTS ? 1 : 0,
      existing?.championCount ?? 0
    );
    const bestPts = Math.max(prof.rankPoints, existing?.rankPoints ?? 0);
    const mergedProfile: PublicPlayerProfile = {
      ...(existing?.realProfile ?? prof),
      ...prof,
      rankPoints: bestPts,
      peakRankPoints: Math.max(prof.peakRankPoints, bestPts, existing?.peakRankPoints ?? 0),
      championCount: champCount,
    };

    realMap.set(key, {
      rank: 0,
      uid: mergedProfile.uid,
      nick: mergedProfile.nick,
      isBot: false,
      isSelf: opts.isSelf || Boolean(existing?.isSelf),
      isOnline: opts.isOnline || Boolean(existing?.isOnline),
      inMatch: opts.inMatch || Boolean(existing?.inMatch),
      characterId: mergedProfile.selectedCharacter,
      level: mergedProfile.level,
      rankPoints: bestPts,
      peakRankPoints: mergedProfile.peakRankPoints,
      championCount: champCount,
      vipLevel: mergedProfile.vipLevel,
      rankedWins: mergedProfile.rankedWins,
      rankedMatches: mergedProfile.rankedMatches,
      lastDelta: 0,
      lastUpdatedAt: mergedProfile.updatedAt ?? now,
      realProfile: mergedProfile,
    });
    realNicks.add(mergedProfile.nick.trim().toLowerCase());
  };

  // 1) Firestore real players
  for (const fp of firestoreRealPlayers) {
    if (fp.isPublic === false) continue;
    const isSelf = Boolean((myUid && fp.uid === myUid) || fp.nick.trim().toLowerCase() === myNickLower);
    const liveOp = onlineByUid.get(fp.uid) ?? onlineByNick.get(fp.nick.trim().toLowerCase());
    upsertRealPlayer(fp, {
      isSelf,
      isOnline: isSelf || Boolean(liveOp),
      inMatch: liveOp?.status === 'in_match',
    });
  }

  // 2) Live WebSocket connected real players
  for (const op of onlinePlayers) {
    if (op.loadout.hiddenFromOnline) continue;
    if (!isGlobalTop100Eligible(op.loadout.rankPoints)) continue;
    const isSelf = Boolean(
      (myUid && op.loadout.uid === myUid) ||
        op.loadout.nick.trim().toLowerCase() === myNickLower
    );
    const prof = buildPublicProfileFromOnline(op);
    upsertRealPlayer(prof, {
      isSelf,
      isOnline: true,
      inMatch: op.status === 'in_match',
    });
  }

  // 3) Local player (if qualified and not stealth admin)
  const myPts = Math.max(0, Math.floor(localPlayer.progress.rankPoints || 0));
  const myChampCount = Math.max(
    0,
    Math.floor(
      localPlayer.progress.championCount ??
        (localPlayer.progress.peakRankPoints >= CHAMPION_MIN_POINTS ? 1 : 0)
    )
  );
  if (!localPlayer.isStealthAdmin && isGlobalTop100Eligible(myPts)) {
    upsertRealPlayer(buildPublicProfileFromLocal(localPlayer), {
      isSelf: true,
      isOnline: true,
      inMatch: false,
    });
  }

  // 4) Live ranked bots (excluding any nick colliding with a real player)
  const combined: GlobalLeaderboardEntry[] = Array.from(realMap.values());
  for (const bot of liveBots) {
    if (!isGlobalTop100Eligible(bot.rankPoints)) continue;
    if (realNicks.has(bot.nick.trim().toLowerCase())) continue;
    combined.push({
      rank: 0,
      uid: bot.uid,
      nick: bot.nick,
      isBot: true,
      isSelf: false,
      isOnline: Boolean(bot.inMatch) || now - bot.lastUpdatedAt < 90_000,
      inMatch: Boolean(bot.inMatch),
      characterId: bot.characterId,
      level: bot.level,
      rankPoints: bot.rankPoints,
      peakRankPoints: Math.max(bot.peakRankPoints, bot.rankPoints),
      championCount: Math.max(1, bot.championCount),
      vipLevel: bot.vipLevel,
      rankedWins: bot.rankedWins,
      rankedMatches: bot.rankedMatches,
      lastDelta: now - bot.lastUpdatedAt <= 35_000 ? bot.lastDelta : 0,
      lastUpdatedAt: bot.lastUpdatedAt,
    });
  }

  combined.sort(
    (a, b) =>
      b.rankPoints - a.rankPoints ||
      b.championCount - a.championCount ||
      b.rankedWins - a.rankedWins ||
      a.nick.localeCompare(b.nick)
  );

  const top100 = combined.slice(0, 100).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const myEntry = top100.find((e) => e.isSelf) ?? null;
  const realPlayerCount = top100.reduce((acc, e) => acc + (e.isBot ? 0 : 1), 0);
  const cutoffPoints =
    top100.length >= 100
      ? Math.max(GLOBAL_TOP100_MIN_POINTS, top100[99]!.rankPoints)
      : GLOBAL_TOP100_MIN_POINTS;

  const isChampion = isChampionRank(myPts);
  const isQualified = isGlobalTop100Eligible(myPts);
  const pointsNeeded = Math.max(0, GLOBAL_TOP100_MIN_POINTS - myPts);

  return {
    entries: top100,
    realPlayerCount,
    myEntry,
    myRankPoints: myPts,
    myChampionCount: myChampCount,
    isChampion,
    isQualified,
    pointsNeeded,
    cutoffPoints,
  };
}

/**
 * Resolves a full inspectable PublicPlayerProfile for any Top 100 row (real player OR weekly-rotating bot).
 */
export function resolveLeaderboardEntryProfile(
  entry: GlobalLeaderboardEntry,
  now = Date.now()
): PublicPlayerProfile {
  if (!entry.isBot && entry.realProfile) {
    return entry.realProfile;
  }
  const baseProfile = buildVirtualBotPublicProfile(entry.nick, now, {
    selectedCharacter: entry.characterId,
    level: entry.level,
    rankPoints: entry.rankPoints,
    peakRankPoints: entry.peakRankPoints,
    championCount: entry.championCount,
    rankedWins: entry.rankedWins,
    rankedMatches: entry.rankedMatches,
    vipLevel: entry.vipLevel,
  });
  if (entry.rank === 1) {
    return {
      ...baseProfile,
      selectedFrame: 'cf_top1_global',
      selectedTitle: 'ct_top1_global',
    };
  }
  if (entry.rank === 2) {
    return {
      ...baseProfile,
      selectedFrame: 'cf_top2_global',
      selectedTitle: 'ct_top2_global',
    };
  }
  if (entry.rank === 3) {
    return {
      ...baseProfile,
      selectedFrame: 'cf_top3_global',
      selectedTitle: 'ct_top3_global',
    };
  }
  return baseProfile;
}
