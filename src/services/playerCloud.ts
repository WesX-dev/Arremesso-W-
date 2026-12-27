import { signInWithPopup, signOut, User } from '@firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from '@firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  getEquippedWeaponSkin,
  sanitizeAttributePearls,
  sanitizeCharacterAttributes,
} from '../game/attributes';
import {
  PETS,
  getEquippedPetPendantInfo,
  getLevelInfo,
  sanitizePetPendant,
  sanitizePetPendantLetter,
} from '../game/data';
import {
  VALID_WEAPONS,
  sanitizeChar,
  sanitizeChatBubble,
  sanitizeDeathEffect,
  sanitizeEarring,
  sanitizeEyes,
  sanitizeFrame,
  sanitizeHair,
  sanitizeHairColor,
  sanitizeHat,
  sanitizeMouth,
  sanitizeOutfit,
  sanitizeOutfitColor,
  sanitizePet,
  sanitizePhotoUrl,
  sanitizeProfileEffect,
  sanitizeProgress,
  sanitizeTitle,
  sanitizeWeapon,
  sanitizeWeaponSkin,
  sanitizeWeeklyRewards,
  sanitizeWings,
} from '../game/storage';
import {
  BlockedUserEntry,
  FriendEntry,
  PlayerProgress,
  PlayerReportRecord,
  PublicPlayerProfile,
  PurchaseLogEntry,
  ReportContext,
  ReportReasonId,
  ReportStatus,
} from '../game/types';

export interface AdminPlayerRecord {
  uid: string;
  email: string;
  progress: PlayerProgress;
  updatedAtMs: number;
}

export async function signInWithGoogleAccount(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function safeInt(value: unknown, min: number, max: number, fallback = min): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function safeNum(value: unknown, min: number, max: number, fallback = min): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value * 100) / 100));
}

function safeStrArray(value: unknown, maxLen: number, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return fallback.slice(0, maxLen);
  return value.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(0, maxLen);
}

function isStealthAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

function buildPublicProfilePayload(
  uid: string,
  progress: PlayerProgress,
  isStealthAdmin = false
) {
  const safeXp = safeInt(progress.xp, 0, 100000000, 0);
  const levelInfo = getLevelInfo(safeXp);
  const safeRankPoints = safeInt(progress.rankPoints, 0, 100000, 0);
  const safePeakRankPoints = Math.max(
    safeRankPoints,
    safeInt(progress.peakRankPoints, 0, 100000, safeRankPoints)
  );
  const safeCharacter = sanitizeChar(progress.selectedCharacter, 'masculino');
  const safeWeapon = sanitizeWeapon(progress.selectedWeapon, 'knife');
  const safePet = sanitizePet(progress.selectedPet);
  const petPendantInfo = getEquippedPetPendantInfo(progress, safePet);

  return {
    uid,
    nick: (progress.playerNick || 'JogadorW').trim().slice(0, 24) || 'JogadorW',
    photoUrl: sanitizePhotoUrl(progress.photoUrl),
    level: safeInt(levelInfo.level, 1, 100, 1),
    xp: safeXp,
    rankPoints: safeRankPoints,
    peakRankPoints: safePeakRankPoints,
    championCount: safeInt(progress.championCount, 0, 999, 0),
    vipLevel: safeInt(progress.vipLevel, 0, 16, 0),
    selectedCharacter: safeCharacter,
    selectedWeapon: safeWeapon,
    selectedWeaponSkin: getEquippedWeaponSkin(progress, safeWeapon),
    selectedDeathEffect: sanitizeDeathEffect(progress.selectedDeathEffect, 'tombstone'),
    selectedFrame: sanitizeFrame(progress.selectedFrame, 'default'),
    selectedProfileEffect: sanitizeProfileEffect(progress.selectedProfileEffect, 'none'),
    selectedTitle: sanitizeTitle(progress.selectedTitle),
    selectedPet: safePet,
    selectedPetPendant: petPendantInfo.pendant,
    selectedPetPendantLetter: petPendantInfo.letter,
    selectedPetMatches: safePet ? safeInt(progress.petMatches?.[safePet], 0, 1000000, 0) : 0,
    selectedOutfit: sanitizeOutfit(progress.selectedOutfit, 'default'),
    selectedOutfitColor: sanitizeOutfitColor(progress.selectedOutfitColor, 'original'),
    selectedEyes: sanitizeEyes(progress.selectedEyes, 'default'),
    selectedMouth: sanitizeMouth(progress.selectedMouth, 'none'),
    selectedEarring: sanitizeEarring(progress.selectedEarring, 'none'),
    selectedHat: sanitizeHat(progress.selectedHat, 'none'),
    selectedHair: sanitizeHair(progress.selectedHair, 'default'),
    selectedHairColor: sanitizeHairColor(progress.selectedHairColor, 'original'),
    selectedWings: sanitizeWings(progress.selectedWings, 'none'),
    characterAttributes: sanitizeCharacterAttributes(progress.characterAttributes),
    wins: safeInt(progress.wins, 0, 1000000, 0),
    losses: safeInt(progress.losses, 0, 1000000, 0),
    kills: safeInt(progress.kills, 0, 1000000, 0),
    deaths: safeInt(progress.deaths, 0, 1000000, 0),
    matchesPlayed: safeInt(progress.matchesPlayed, 0, 2000000, 0),
    rankedWins: safeInt(progress.rankedWins, 0, 1000000, 0),
    rankedMatches: safeInt(progress.rankedMatches, 0, 2000000, 0),
    headshots: safeInt(progress.headshots, 0, 1000000, 0),
    longestHitMeters: safeInt(progress.longestHitMeters, 0, 5000, 0),
    isPublic: !isStealthAdmin,
    updatedAt: serverTimestamp(),
  };
}

function serializeFriendsForCloud(friends: FriendEntry[] | undefined): FriendEntry[] {
  if (!Array.isArray(friends)) return [];
  const out: FriendEntry[] = [];
  for (const f of friends) {
    if (!f || typeof f.nick !== 'string' || !f.nick.trim()) continue;
    const item: FriendEntry = {
      nick: f.nick.trim().slice(0, 24),
      addedAt: safeInt(f.addedAt, 0, 9999999999999, Date.now()),
    };
    if (typeof f.uid === 'string' && f.uid.trim()) item.uid = f.uid.trim().slice(0, 128);
    if (typeof f.clientId === 'string' && f.clientId.trim()) {
      item.clientId = f.clientId.trim().slice(0, 128);
    }
    if (f.characterId) item.characterId = sanitizeChar(f.characterId, 'masculino');
    if (f.weaponKind) item.weaponKind = sanitizeWeapon(f.weaponKind, 'knife');
    if (typeof f.rankPoints === 'number') item.rankPoints = safeInt(f.rankPoints, 0, 100000, 0);
    if (typeof f.vipLevel === 'number') item.vipLevel = safeInt(f.vipLevel, 0, 16, 0);
    if (f.selectedFrame) item.selectedFrame = sanitizeFrame(f.selectedFrame, 'default');
    if (f.selectedTitle) item.selectedTitle = sanitizeTitle(f.selectedTitle);
    const photo = sanitizePhotoUrl(f.photoUrl);
    if (photo) item.photoUrl = photo;
    out.push(item);
    if (out.length >= 40) break;
  }
  return out;
}

function serializeBlockedForCloud(blocked: BlockedUserEntry[] | undefined): BlockedUserEntry[] {
  if (!Array.isArray(blocked)) return [];
  const out: BlockedUserEntry[] = [];
  for (const b of blocked) {
    if (!b || typeof b.nick !== 'string' || !b.nick.trim()) continue;
    const item: BlockedUserEntry = {
      nick: b.nick.trim().slice(0, 24),
      blockedAt: safeInt(b.blockedAt, 0, 9999999999999, Date.now()),
    };
    if (typeof b.uid === 'string' && b.uid.trim()) item.uid = b.uid.trim().slice(0, 128);
    if (typeof b.clientId === 'string' && b.clientId.trim()) {
      item.clientId = b.clientId.trim().slice(0, 128);
    }
    out.push(item);
    if (out.length >= 100) break;
  }
  return out;
}

function buildPlayerSavePayload(uid: string, email: string, progress: PlayerProgress) {
  const safeRankPoints = safeInt(progress.rankPoints, 0, 100000, 0);
  const safePeakRankPoints = Math.max(
    safeRankPoints,
    safeInt(progress.peakRankPoints, 0, 100000, safeRankPoints)
  );
  const safeCharacter = sanitizeChar(progress.selectedCharacter, 'masculino');
  const safeWeapon = sanitizeWeapon(progress.selectedWeapon, 'knife');

  return {
    uid,
    email: (email || '').slice(0, 160),
    nick: (progress.playerNick || 'JogadorW').trim().slice(0, 24) || 'JogadorW',
    photoUrl: sanitizePhotoUrl(progress.photoUrl),
    coins: safeInt(progress.coins, 0, 100000000, 0),
    wDiamonds: safeInt(progress.wDiamonds, 0, 100000000, 0),
    gachaKeys: safeInt(progress.gachaKeys, 0, 100000, 0),
    vipLevel: safeInt(progress.vipLevel, 0, 16, 0),
    totalSpentBrl: safeNum(progress.totalSpentBrl, 0, 10000000, 0),
    xp: safeInt(progress.xp, 0, 100000000, 0),
    rankPoints: safeRankPoints,
    peakRankPoints: safePeakRankPoints,
    championCount: safeInt(progress.championCount, 0, 999, 0),
    lastChampionSeason: safeInt(progress.lastChampionSeason, 0, 9999, 0),
    selectedCharacter: safeCharacter,
    selectedWeapon: safeWeapon,
    selectedDeathEffect: sanitizeDeathEffect(progress.selectedDeathEffect, 'tombstone'),
    selectedFrame: sanitizeFrame(progress.selectedFrame, 'default'),
    selectedProfileEffect: sanitizeProfileEffect(progress.selectedProfileEffect, 'none'),
    selectedTitle: sanitizeTitle(progress.selectedTitle),
    selectedPet: sanitizePet(progress.selectedPet),
    selectedMaleOutfit: sanitizeOutfit(progress.selectedOutfit, 'default'),
    selectedFemaleOutfit: sanitizeOutfit(progress.selectedOutfit, 'default'),
    selectedOutfitColor: sanitizeOutfitColor(progress.selectedOutfitColor, 'original'),
    selectedEyes: sanitizeEyes(progress.selectedEyes, 'default'),
    selectedMouth: sanitizeMouth(progress.selectedMouth, 'none'),
    selectedEarring: sanitizeEarring(progress.selectedEarring, 'none'),
    selectedHat: sanitizeHat(progress.selectedHat, 'none'),
    selectedHair: sanitizeHair(progress.selectedHair, 'default'),
    selectedHairColor: sanitizeHairColor(progress.selectedHairColor, 'original'),
    selectedWings: sanitizeWings(progress.selectedWings, 'none'),
    selectedChatBubble: sanitizeChatBubble(progress.selectedChatBubble, 'classic'),
    unlockedWeapons: safeStrArray(progress.unlockedWeapons, 100, ['knife']),
    weaponKills: (() => {
      const out: Record<string, number> = {
        knife: safeInt(progress.weaponKills?.knife, 0, 1000000, 0),
      };
      for (const w of VALID_WEAPONS) {
        if (w === 'knife') continue;
        const count = safeInt(progress.weaponKills?.[w], 0, 1000000, 0);
        if (count > 0) out[w] = count;
      }
      return out;
    })(),
    unlockedGoldenWeapons: safeStrArray(progress.unlockedGoldenWeapons, 100, []),
    unlockedDiamondWeapons: safeStrArray(progress.unlockedDiamondWeapons, 100, []),
    equippedWeaponSkins: (() => {
      const out: Record<string, 'gold' | 'diamond'> = {};
      for (const w of VALID_WEAPONS) {
        const s = progress.equippedWeaponSkins?.[w];
        if (s === 'diamond' || s === 'gold') {
          out[w] = s;
        }
      }
      return out;
    })(),
    characterAttributes: sanitizeCharacterAttributes(progress.characterAttributes),
    attributePearls: sanitizeAttributePearls(progress.attributePearls),
    unlockedDeathEffects: safeStrArray(progress.unlockedDeathEffects, 30, ['tombstone']),
    unlockedFrames: safeStrArray(progress.unlockedFrames, 80, ['default']),
    unlockedProfileEffects: safeStrArray(progress.unlockedProfileEffects, 30, ['none']),
    claimedTitles: safeStrArray(progress.claimedTitles, 100, []),
    unlockedPets: safeStrArray(progress.unlockedPets, 25, []),
    petMatches: (() => {
      const out: Record<string, number> = {};
      for (const pet of PETS) {
        const count = safeInt(progress.petMatches?.[pet.id], 0, 1000000, 0);
        if (count > 0) out[pet.id] = count;
      }
      return out;
    })(),
    equippedPetPendants: (() => {
      const out: Record<string, string> = {};
      for (const pet of PETS) {
        const p = sanitizePetPendant(progress.equippedPetPendants?.[pet.id]);
        if (p !== 'none') out[pet.id] = p;
      }
      return out;
    })(),
    petPendantLetters: (() => {
      const out: Record<string, string> = {};
      for (const pet of PETS) {
        const raw = progress.petPendantLetters?.[pet.id];
        if (typeof raw === 'string' && raw.trim()) {
          out[pet.id] = sanitizePetPendantLetter(raw);
        }
      }
      return out;
    })(),
    unlockedOutfits: safeStrArray(progress.unlockedOutfits, 50, ['default']),
    unlockedOutfitColors: safeStrArray(progress.unlockedOutfitColors, 30, ['original']),
    unlockedEyes: safeStrArray(progress.unlockedEyes, 30, ['default']),
    unlockedMouths: safeStrArray(progress.unlockedMouths, 30, ['none']),
    unlockedEarrings: safeStrArray(progress.unlockedEarrings, 30, ['none']),
    unlockedHats: safeStrArray(progress.unlockedHats, 30, ['none']),
    unlockedHairs: safeStrArray(progress.unlockedHairs, 40, ['default']),
    unlockedHairColors: safeStrArray(progress.unlockedHairColors, 30, ['original']),
    unlockedWings: safeStrArray(progress.unlockedWings, 30, ['none']),
    unlockedChatBubbles: safeStrArray(progress.unlockedChatBubbles, 20, ['classic']),
    wins: safeInt(progress.wins, 0, 1000000, 0),
    losses: safeInt(progress.losses, 0, 1000000, 0),
    kills: safeInt(progress.kills, 0, 1000000, 0),
    deaths: safeInt(progress.deaths, 0, 1000000, 0),
    matchesPlayed: safeInt(progress.matchesPlayed, 0, 2000000, 0),
    rankedWins: safeInt(progress.rankedWins, 0, 1000000, 0),
    rankedMatches: safeInt(progress.rankedMatches, 0, 2000000, 0),
    headshots: safeInt(progress.headshots, 0, 1000000, 0),
    longestHitMeters: safeInt(progress.longestHitMeters, 0, 5000, 0),
    bestTrainingStreak: safeInt(progress.bestTrainingStreak, 0, 100000, 0),
    nickChangesUsed: safeInt(progress.nickChangesUsed, 0, 100000, 0),
    characterChangesUsed: safeInt(progress.characterChangesUsed, 0, 100000, 0),
    soundEnabled: Boolean(progress.soundEnabled),
    friends: serializeFriendsForCloud(progress.friends),
    blockedUsers: serializeBlockedForCloud(progress.blockedUsers),
    weeklyRewards: sanitizeWeeklyRewards(progress.weeklyRewards),
    pioneer2026Granted: Boolean(progress.pioneer2026Granted),
    updatedAt: serverTimestamp(),
  };
}

export function mapDocToPublicProfile(
  uid: string,
  data: Record<string, unknown>
): PublicPlayerProfile {
  const xp = typeof data.xp === 'number' ? Math.max(0, Math.floor(data.xp)) : 0;
  const level = Math.min(
    100,
    typeof data.level === 'number' && data.level >= 1
      ? Math.floor(data.level)
      : getLevelInfo(xp).level
  );
  const rankPoints =
    typeof data.rankPoints === 'number' ? Math.max(0, Math.floor(data.rankPoints)) : 0;
  const peakRankPoints =
    typeof data.peakRankPoints === 'number'
      ? Math.max(rankPoints, Math.floor(data.peakRankPoints))
      : rankPoints;
  const ts = data.updatedAt as { toMillis?: () => number } | undefined;

  return {
    uid: typeof data.uid === 'string' && data.uid ? data.uid : uid,
    nick: typeof data.nick === 'string' && data.nick.trim() ? data.nick.trim() : 'JogadorW',
    photoUrl: sanitizePhotoUrl(data.photoUrl),
    level,
    xp,
    rankPoints,
    peakRankPoints,
    championCount:
      typeof data.championCount === 'number' && Number.isFinite(data.championCount)
        ? Math.max(0, Math.min(999, Math.floor(data.championCount)))
        : peakRankPoints >= 4500
        ? 1
        : 0,
    vipLevel:
      typeof data.vipLevel === 'number'
        ? Math.max(0, Math.min(16, Math.floor(data.vipLevel)))
        : 0,
    selectedCharacter: sanitizeChar(data.selectedCharacter, 'masculino'),
    selectedWeapon: sanitizeWeapon(data.selectedWeapon, 'knife'),
    selectedWeaponSkin: sanitizeWeaponSkin(data.selectedWeaponSkin),
    selectedDeathEffect: sanitizeDeathEffect(data.selectedDeathEffect, 'tombstone'),
    selectedFrame: sanitizeFrame(data.selectedFrame, 'default'),
    selectedProfileEffect: sanitizeProfileEffect(data.selectedProfileEffect, 'none'),
    selectedTitle: sanitizeTitle(data.selectedTitle),
    selectedPet: sanitizePet(data.selectedPet),
    selectedPetPendant: sanitizePetPendant(data.selectedPetPendant),
    selectedPetPendantLetter: sanitizePetPendantLetter(data.selectedPetPendantLetter),
    selectedPetMatches:
      typeof data.selectedPetMatches === 'number' && Number.isFinite(data.selectedPetMatches)
        ? Math.max(0, Math.floor(data.selectedPetMatches))
        : 0,
    selectedOutfit: sanitizeOutfit(data.selectedOutfit, 'default'),
    selectedOutfitColor: sanitizeOutfitColor(data.selectedOutfitColor, 'original'),
    selectedEyes: sanitizeEyes(data.selectedEyes, 'default'),
    selectedMouth: sanitizeMouth(data.selectedMouth, 'none'),
    selectedEarring: sanitizeEarring(data.selectedEarring, 'none'),
    selectedHat: sanitizeHat(data.selectedHat, 'none'),
    selectedHair: sanitizeHair(data.selectedHair, 'default'),
    selectedHairColor: sanitizeHairColor(data.selectedHairColor, 'original'),
    selectedWings: sanitizeWings(data.selectedWings, 'none'),
    characterAttributes: sanitizeCharacterAttributes(data.characterAttributes),
    wins: typeof data.wins === 'number' ? Math.max(0, Math.floor(data.wins)) : 0,
    losses: typeof data.losses === 'number' ? Math.max(0, Math.floor(data.losses)) : 0,
    kills: typeof data.kills === 'number' ? Math.max(0, Math.floor(data.kills)) : 0,
    deaths: typeof data.deaths === 'number' ? Math.max(0, Math.floor(data.deaths)) : 0,
    matchesPlayed:
      typeof data.matchesPlayed === 'number' ? Math.max(0, Math.floor(data.matchesPlayed)) : 0,
    rankedWins: typeof data.rankedWins === 'number' ? Math.max(0, Math.floor(data.rankedWins)) : 0,
    rankedMatches:
      typeof data.rankedMatches === 'number' ? Math.max(0, Math.floor(data.rankedMatches)) : 0,
    headshots: typeof data.headshots === 'number' ? Math.max(0, Math.floor(data.headshots)) : 0,
    longestHitMeters:
      typeof data.longestHitMeters === 'number'
        ? Math.max(0, Math.floor(data.longestHitMeters))
        : 0,
    isPublic: data.isPublic !== false,
    updatedAt: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : undefined,
  };
}

function mapSaveDocToProgress(
  data: Record<string, unknown>,
  fallbackLocal: PlayerProgress
): PlayerProgress {
  return sanitizeProgress({
    ...fallbackLocal,
    playerNick: typeof data.nick === 'string' ? data.nick : fallbackLocal.playerNick,
    photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : fallbackLocal.photoUrl,
    coins: typeof data.coins === 'number' ? data.coins : fallbackLocal.coins,
    wDiamonds: typeof data.wDiamonds === 'number' ? data.wDiamonds : fallbackLocal.wDiamonds,
    gachaKeys: typeof data.gachaKeys === 'number' ? data.gachaKeys : fallbackLocal.gachaKeys,
    vipLevel: typeof data.vipLevel === 'number' ? data.vipLevel : fallbackLocal.vipLevel,
    totalSpentBrl:
      typeof data.totalSpentBrl === 'number' ? data.totalSpentBrl : fallbackLocal.totalSpentBrl,
    xp: typeof data.xp === 'number' ? data.xp : fallbackLocal.xp,
    rankPoints: typeof data.rankPoints === 'number' ? data.rankPoints : fallbackLocal.rankPoints,
    peakRankPoints:
      typeof data.peakRankPoints === 'number'
        ? data.peakRankPoints
        : fallbackLocal.peakRankPoints,
    championCount:
      typeof data.championCount === 'number'
        ? data.championCount
        : fallbackLocal.championCount,
    lastChampionSeason:
      typeof data.lastChampionSeason === 'number'
        ? data.lastChampionSeason
        : fallbackLocal.lastChampionSeason,
    selectedCharacter: data.selectedCharacter as PlayerProgress['selectedCharacter'],
    selectedWeapon: data.selectedWeapon as PlayerProgress['selectedWeapon'],
    selectedDeathEffect: data.selectedDeathEffect as PlayerProgress['selectedDeathEffect'],
    selectedFrame: data.selectedFrame as PlayerProgress['selectedFrame'],
    selectedProfileEffect: data.selectedProfileEffect as PlayerProgress['selectedProfileEffect'],
    selectedTitle: data.selectedTitle as PlayerProgress['selectedTitle'],
    selectedPet: sanitizePet(data.selectedPet),
    selectedOutfit: sanitizeOutfit(
      data.selectedOutfit ?? data.selectedMaleOutfit ?? data.selectedFemaleOutfit,
      fallbackLocal.selectedOutfit
    ),
    selectedOutfitColor: sanitizeOutfitColor(
      data.selectedOutfitColor,
      fallbackLocal.selectedOutfitColor
    ),
    selectedEyes: sanitizeEyes(data.selectedEyes, fallbackLocal.selectedEyes),
    selectedMouth: sanitizeMouth(data.selectedMouth, fallbackLocal.selectedMouth),
    selectedEarring: sanitizeEarring(data.selectedEarring, fallbackLocal.selectedEarring),
    selectedHat: sanitizeHat(data.selectedHat, fallbackLocal.selectedHat),
    selectedHair: sanitizeHair(data.selectedHair, fallbackLocal.selectedHair),
    selectedHairColor: sanitizeHairColor(
      data.selectedHairColor,
      fallbackLocal.selectedHairColor
    ),
    selectedWings: sanitizeWings(data.selectedWings, fallbackLocal.selectedWings),
    selectedChatBubble: sanitizeChatBubble(
      data.selectedChatBubble,
      fallbackLocal.selectedChatBubble ?? 'classic'
    ),
    unlockedWeapons: Array.isArray(data.unlockedWeapons)
      ? (data.unlockedWeapons as PlayerProgress['unlockedWeapons'])
      : fallbackLocal.unlockedWeapons,
    weaponKills:
      data.weaponKills && typeof data.weaponKills === 'object'
        ? (data.weaponKills as PlayerProgress['weaponKills'])
        : fallbackLocal.weaponKills,
    unlockedGoldenWeapons: Array.isArray(data.unlockedGoldenWeapons)
      ? (data.unlockedGoldenWeapons as PlayerProgress['unlockedGoldenWeapons'])
      : fallbackLocal.unlockedGoldenWeapons,
    unlockedDiamondWeapons: Array.isArray(data.unlockedDiamondWeapons)
      ? (data.unlockedDiamondWeapons as PlayerProgress['unlockedDiamondWeapons'])
      : fallbackLocal.unlockedDiamondWeapons,
    equippedWeaponSkins:
      data.equippedWeaponSkins && typeof data.equippedWeaponSkins === 'object'
        ? (data.equippedWeaponSkins as PlayerProgress['equippedWeaponSkins'])
        : fallbackLocal.equippedWeaponSkins,
    characterAttributes:
      data.characterAttributes && typeof data.characterAttributes === 'object'
        ? sanitizeCharacterAttributes(data.characterAttributes)
        : fallbackLocal.characterAttributes,
    attributePearls:
      data.attributePearls && typeof data.attributePearls === 'object'
        ? sanitizeAttributePearls(data.attributePearls)
        : fallbackLocal.attributePearls,
    unlockedDeathEffects: Array.isArray(data.unlockedDeathEffects)
      ? (data.unlockedDeathEffects as PlayerProgress['unlockedDeathEffects'])
      : fallbackLocal.unlockedDeathEffects,
    unlockedFrames: Array.isArray(data.unlockedFrames)
      ? (data.unlockedFrames as PlayerProgress['unlockedFrames'])
      : fallbackLocal.unlockedFrames,
    unlockedProfileEffects: Array.isArray(data.unlockedProfileEffects)
      ? (data.unlockedProfileEffects as PlayerProgress['unlockedProfileEffects'])
      : fallbackLocal.unlockedProfileEffects,
    claimedTitles: Array.isArray(data.claimedTitles)
      ? (data.claimedTitles as PlayerProgress['claimedTitles'])
      : fallbackLocal.claimedTitles,
    unlockedPets: Array.isArray(data.unlockedPets)
      ? (data.unlockedPets as PlayerProgress['unlockedPets'])
      : fallbackLocal.unlockedPets,
    petMatches:
      data.petMatches && typeof data.petMatches === 'object'
        ? (data.petMatches as PlayerProgress['petMatches'])
        : fallbackLocal.petMatches,
    equippedPetPendants:
      data.equippedPetPendants && typeof data.equippedPetPendants === 'object'
        ? (data.equippedPetPendants as PlayerProgress['equippedPetPendants'])
        : fallbackLocal.equippedPetPendants,
    petPendantLetters:
      data.petPendantLetters && typeof data.petPendantLetters === 'object'
        ? (data.petPendantLetters as PlayerProgress['petPendantLetters'])
        : fallbackLocal.petPendantLetters,
    unlockedOutfits: Array.isArray(data.unlockedOutfits)
      ? (data.unlockedOutfits as PlayerProgress['unlockedOutfits'])
      : fallbackLocal.unlockedOutfits,
    unlockedOutfitColors: Array.isArray(data.unlockedOutfitColors)
      ? (data.unlockedOutfitColors as PlayerProgress['unlockedOutfitColors'])
      : fallbackLocal.unlockedOutfitColors,
    unlockedEyes: Array.isArray(data.unlockedEyes)
      ? (data.unlockedEyes as PlayerProgress['unlockedEyes'])
      : fallbackLocal.unlockedEyes,
    unlockedMouths: Array.isArray(data.unlockedMouths)
      ? (data.unlockedMouths as PlayerProgress['unlockedMouths'])
      : fallbackLocal.unlockedMouths,
    unlockedEarrings: Array.isArray(data.unlockedEarrings)
      ? (data.unlockedEarrings as PlayerProgress['unlockedEarrings'])
      : fallbackLocal.unlockedEarrings,
    unlockedHats: Array.isArray(data.unlockedHats)
      ? (data.unlockedHats as PlayerProgress['unlockedHats'])
      : fallbackLocal.unlockedHats,
    unlockedHairs: Array.isArray(data.unlockedHairs)
      ? (data.unlockedHairs as PlayerProgress['unlockedHairs'])
      : fallbackLocal.unlockedHairs,
    unlockedHairColors: Array.isArray(data.unlockedHairColors)
      ? (data.unlockedHairColors as PlayerProgress['unlockedHairColors'])
      : fallbackLocal.unlockedHairColors,
    unlockedWings: Array.isArray(data.unlockedWings)
      ? (data.unlockedWings as PlayerProgress['unlockedWings'])
      : fallbackLocal.unlockedWings,
    unlockedChatBubbles: Array.isArray(data.unlockedChatBubbles)
      ? (data.unlockedChatBubbles as PlayerProgress['unlockedChatBubbles'])
      : fallbackLocal.unlockedChatBubbles,
    wins: typeof data.wins === 'number' ? data.wins : fallbackLocal.wins,
    losses: typeof data.losses === 'number' ? data.losses : fallbackLocal.losses,
    kills: typeof data.kills === 'number' ? data.kills : fallbackLocal.kills,
    deaths: typeof data.deaths === 'number' ? data.deaths : fallbackLocal.deaths,
    matchesPlayed:
      typeof data.matchesPlayed === 'number' ? data.matchesPlayed : fallbackLocal.matchesPlayed,
    rankedWins: typeof data.rankedWins === 'number' ? data.rankedWins : fallbackLocal.rankedWins,
    rankedMatches:
      typeof data.rankedMatches === 'number' ? data.rankedMatches : fallbackLocal.rankedMatches,
    headshots: typeof data.headshots === 'number' ? data.headshots : fallbackLocal.headshots,
    longestHitMeters:
      typeof data.longestHitMeters === 'number'
        ? data.longestHitMeters
        : fallbackLocal.longestHitMeters,
    bestTrainingStreak:
      typeof data.bestTrainingStreak === 'number'
        ? data.bestTrainingStreak
        : fallbackLocal.bestTrainingStreak,
    nickChangesUsed:
      typeof data.nickChangesUsed === 'number'
        ? data.nickChangesUsed
        : fallbackLocal.nickChangesUsed,
    characterChangesUsed:
      typeof data.characterChangesUsed === 'number'
        ? data.characterChangesUsed
        : fallbackLocal.characterChangesUsed,
    soundEnabled:
      typeof data.soundEnabled === 'boolean' ? data.soundEnabled : fallbackLocal.soundEnabled,
    friends: Array.isArray(data.friends)
      ? (data.friends as PlayerProgress['friends'])
      : fallbackLocal.friends,
    blockedUsers: Array.isArray(data.blockedUsers)
      ? (data.blockedUsers as PlayerProgress['blockedUsers'])
      : fallbackLocal.blockedUsers,
    weeklyRewards: data.weeklyRewards
      ? sanitizeWeeklyRewards(data.weeklyRewards)
      : fallbackLocal.weeklyRewards,
    pioneer2026Granted:
      typeof data.pioneer2026Granted === 'boolean'
        ? data.pioneer2026Granted
        : fallbackLocal.pioneer2026Granted,
  });
}

const lastSyncedSaveFingerprint = new Map<string, string>();
const lastSyncedPublicFingerprint = new Map<string, string>();
let cloudRateLimitStrikes = 0;
let cloudWriteBlockedUntil = 0;

function isRateOrQuotaError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const hay = `${code} ${msg}`.toLowerCase();
  return (
    hay.includes('resource-exhausted') ||
    hay.includes('rate exceeded') ||
    hay.includes('quota exceeded') ||
    hay.includes('too many requests') ||
    hay.includes('429')
  );
}

function stablePayloadFingerprint(payload: Record<string, unknown>): string {
  const clone: Record<string, unknown> = { ...payload };
  delete clone.updatedAt;
  return JSON.stringify(clone);
}

function noteCloudRateLimit(): void {
  cloudRateLimitStrikes = Math.min(4, cloudRateLimitStrikes + 1);
  const backoffMs = Math.min(60000, 15000 * Math.pow(2, cloudRateLimitStrikes - 1));
  cloudWriteBlockedUntil = Date.now() + backoffMs;
}

export function clearCloudSyncState(uid?: string): void {
  if (uid) {
    lastSyncedSaveFingerprint.delete(uid);
    lastSyncedPublicFingerprint.delete(uid);
  } else {
    lastSyncedSaveFingerprint.clear();
    lastSyncedPublicFingerprint.clear();
  }
}

export async function loadPlayerFromCloud(
  user: User,
  localFallback: PlayerProgress
): Promise<PlayerProgress | null> {
  const path = `player_saves/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'player_saves', user.uid));
    if (!snap.exists()) return null;
    const hydrated = mapSaveDocToProgress(snap.data() as Record<string, unknown>, localFallback);
    const stealthAdmin = isStealthAdminEmail(user.email);
    // Seed fingerprints so initial hydration doesn't immediately trigger redundant no-op writes.
    // For the stealth admin account, skip seeding public profile fingerprint so any legacy isPublic: true doc is immediately set to false.
    lastSyncedSaveFingerprint.set(
      user.uid,
      stablePayloadFingerprint(buildPlayerSavePayload(user.uid, user.email ?? '', hydrated))
    );
    if (!stealthAdmin) {
      lastSyncedPublicFingerprint.set(
        user.uid,
        stablePayloadFingerprint(buildPublicProfilePayload(user.uid, hydrated, false))
      );
    }
    return hydrated;
  } catch (err) {
    if (isRateOrQuotaError(err)) {
      noteCloudRateLimit();
      console.warn('Limite temporário do Firestore ao carregar perfil; usando dados locais.');
      return null;
    }
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function savePlayerToCloud(
  user: User,
  progress: PlayerProgress
): Promise<void> {
  if (Date.now() < cloudWriteBlockedUntil) {
    return;
  }

  const savePath = `player_saves/${user.uid}`;
  const publicPath = `public_profiles/${user.uid}`;
  const stealthAdmin = isStealthAdminEmail(user.email);
  const savePayload = buildPlayerSavePayload(user.uid, user.email ?? '', progress);
  const publicPayload = buildPublicProfilePayload(user.uid, progress, stealthAdmin);
  const saveFp = stablePayloadFingerprint(savePayload);
  const publicFp = stablePayloadFingerprint(publicPayload);

  const needsSaveWrite = lastSyncedSaveFingerprint.get(user.uid) !== saveFp;
  const needsPublicWrite = lastSyncedPublicFingerprint.get(user.uid) !== publicFp;

  if (!needsSaveWrite && !needsPublicWrite) {
    return;
  }

  const tasks: Promise<void>[] = [];

  if (needsSaveWrite) {
    tasks.push(
      setDoc(doc(db, 'player_saves', user.uid), savePayload)
        .then(() => {
          lastSyncedSaveFingerprint.set(user.uid, saveFp);
          cloudRateLimitStrikes = 0;
        })
        .catch((err) => {
          if (isRateOrQuotaError(err)) {
            noteCloudRateLimit();
            console.warn('Sincronização pausada temporariamente por limite de taxa do Firestore.');
            return;
          }
          handleFirestoreError(err, OperationType.WRITE, savePath);
        })
    );
  }

  if (needsPublicWrite) {
    tasks.push(
      setDoc(doc(db, 'public_profiles', user.uid), publicPayload)
        .then(() => {
          lastSyncedPublicFingerprint.set(user.uid, publicFp);
          cloudRateLimitStrikes = 0;
        })
        .catch((err) => {
          if (isRateOrQuotaError(err)) {
            noteCloudRateLimit();
            console.warn('Sincronização pública pausada temporariamente por limite de taxa.');
            return;
          }
          handleFirestoreError(err, OperationType.WRITE, publicPath);
        })
    );
  }

  await Promise.all(tasks);
}

export async function recordRealMoneyPurchase(
  user: User,
  entry: {
    nick: string;
    packageId: string;
    label: string;
    amountBrl: number;
    wDiamondsGranted: number;
    keysGranted?: number;
    paymentMethod?: string;
    vipLevelBefore: number;
    vipLevelAfter: number;
  }
): Promise<void> {
  const purchaseId = `pur_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `purchases/${purchaseId}`;
  const safeMethod =
    entry.paymentMethod &&
    ['pix', 'credit_card', 'debit_card', 'boleto', 'wallet'].includes(entry.paymentMethod)
      ? entry.paymentMethod
      : 'pix';
  try {
    await setDoc(doc(db, 'purchases', purchaseId), {
      uid: user.uid,
      nick: (entry.nick || 'JogadorW').trim().slice(0, 24) || 'JogadorW',
      packageId: entry.packageId.slice(0, 48),
      label: entry.label.slice(0, 80),
      amountBrl: Math.max(0.01, Math.round(entry.amountBrl * 100) / 100),
      wDiamondsGranted: Math.max(0, Math.floor(entry.wDiamondsGranted)),
      keysGranted: Math.max(0, Math.min(10000, Math.floor(entry.keysGranted ?? 0))),
      paymentMethod: safeMethod,
      vipLevelBefore: Math.max(0, Math.min(16, Math.floor(entry.vipLevelBefore))),
      vipLevelAfter: Math.max(0, Math.min(16, Math.floor(entry.vipLevelAfter))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchPublicProfiles(maxCount = 40): Promise<PublicPlayerProfile[]> {
  const safeLimit = Math.max(1, Math.min(100, maxCount));
  try {
    const q = query(
      collection(db, 'public_profiles'),
      where('isPublic', '==', true),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) =>
      mapDocToPublicProfile(d.id, d.data() as Record<string, unknown>)
    );
    return list.sort((a, b) => b.rankPoints - a.rankPoints || b.level - a.level);
  } catch (err) {
    console.warn('Erro ao buscar perfis públicos:', err);
    return [];
  }
}

/**
 * Subscribes in real time to public real-player profiles for the Top 100 Global leaderboard.
 * Always keeps query strictly bounded (limit <= 100) and automatically falls back if a composite index is unavailable.
 */
export function subscribeGlobalTopRealPlayers(
  onUpdate: (players: PublicPlayerProfile[]) => void,
  minPoints = 5000
): () => void {
  let active = true;
  let unsub: (() => void) | null = null;

  const emitFiltered = (docs: Array<{ id: string; data: () => Record<string, unknown> }>) => {
    if (!active) return;
    const mapped = docs
      .map((d) => mapDocToPublicProfile(d.id, d.data()))
      .filter((p) => p.isPublic !== false && p.rankPoints >= minPoints)
      .sort(
        (a, b) =>
          b.rankPoints - a.rankPoints ||
          (b.championCount ?? 0) - (a.championCount ?? 0) ||
          b.rankedWins - a.rankedWins
      );
    onUpdate(mapped);
  };

  const startFallbackSubscription = () => {
    if (!active) return;
    try {
      const fallbackQ = query(
        collection(db, 'public_profiles'),
        where('isPublic', '==', true),
        limit(100)
      );
      unsub = onSnapshot(
        fallbackQ,
        (snap) => {
          emitFiltered(
            snap.docs.map((d) => ({
              id: d.id,
              data: () => d.data() as Record<string, unknown>,
            }))
          );
        },
        (err) => {
          console.warn('Erro ao assinar Top 100 Global (fallback):', err);
        }
      );
    } catch (err) {
      console.warn('Falha ao iniciar listener fallback do Top 100 Global:', err);
    }
  };

  try {
    const primaryQ = query(
      collection(db, 'public_profiles'),
      where('isPublic', '==', true),
      where('rankPoints', '>=', minPoints),
      orderBy('rankPoints', 'desc'),
      limit(100)
    );
    unsub = onSnapshot(
      primaryQ,
      (snap) => {
        emitFiltered(
          snap.docs.map((d) => ({
            id: d.id,
            data: () => d.data() as Record<string, unknown>,
          }))
        );
      },
      (err) => {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        if (code === 'failed-precondition' || String(err).toLowerCase().includes('index')) {
          if (unsub) {
            unsub();
            unsub = null;
          }
          startFallbackSubscription();
          return;
        }
        console.warn('Erro ao assinar Top 100 Global:', err);
      }
    );
  } catch {
    startFallbackSubscription();
  }

  return () => {
    active = false;
    if (unsub) {
      unsub();
      unsub = null;
    }
  };
}

export async function fetchSinglePublicProfile(
  uid: string
): Promise<PublicPlayerProfile | null> {
  if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return null;
  try {
    const snap = await getDoc(doc(db, 'public_profiles', uid));
    if (!snap.exists()) return null;
    return mapDocToPublicProfile(snap.id, snap.data() as Record<string, unknown>);
  } catch (err) {
    console.warn('Erro ao buscar perfil público:', err);
    return null;
  }
}

// --- ADMIN-ONLY OPERATIONS (enforced by Firestore Security Rules for wesleisdtlhps7@gmail.com) ---

export async function adminFetchAllPlayers(
  fallbackTemplate: PlayerProgress
): Promise<AdminPlayerRecord[]> {
  const path = 'player_saves';
  try {
    const q = query(collection(db, 'player_saves'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.updatedAt as { toMillis?: () => number } | undefined;
        return {
          uid: d.id,
          email: typeof data.email === 'string' ? data.email : '',
          progress: mapSaveDocToProgress(data, fallbackTemplate),
          updatedAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
        };
      })
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminUpdatePlayerAccount(
  targetUid: string,
  targetEmail: string,
  updatedProgress: PlayerProgress
): Promise<void> {
  const savePath = `player_saves/${targetUid}`;
  const publicPath = `public_profiles/${targetUid}`;
  const stealthAdmin = isStealthAdminEmail(targetEmail);
  await Promise.all([
    setDoc(
      doc(db, 'player_saves', targetUid),
      buildPlayerSavePayload(targetUid, targetEmail, updatedProgress)
    ).catch((err) => {
      handleFirestoreError(err, OperationType.UPDATE, savePath);
    }),
    setDoc(
      doc(db, 'public_profiles', targetUid),
      buildPublicProfilePayload(targetUid, updatedProgress, stealthAdmin)
    ).catch((err) => {
      handleFirestoreError(err, OperationType.UPDATE, publicPath);
    }),
  ]);
}

export async function adminFetchRecentPurchases(): Promise<PurchaseLogEntry[]> {
  const path = 'purchases';
  try {
    const q = query(collection(db, 'purchases'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: d.id,
        uid: typeof data.uid === 'string' ? data.uid : '',
        nick: typeof data.nick === 'string' ? data.nick : 'Jogador',
        packageId: typeof data.packageId === 'string' ? data.packageId : '',
        label: typeof data.label === 'string' ? data.label : '',
        amountBrl: typeof data.amountBrl === 'number' ? data.amountBrl : 0,
        wDiamondsGranted: typeof data.wDiamondsGranted === 'number' ? data.wDiamondsGranted : 0,
        keysGranted: typeof data.keysGranted === 'number' ? data.keysGranted : 0,
        paymentMethod:
          typeof data.paymentMethod === 'string'
            ? (data.paymentMethod as PurchaseLogEntry['paymentMethod'])
            : undefined,
        vipLevelBefore: typeof data.vipLevelBefore === 'number' ? data.vipLevelBefore : 0,
        vipLevelAfter: typeof data.vipLevelAfter === 'number' ? data.vipLevelAfter : 0,
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
      };
    });
  } catch (err) {
    console.warn('Erro ao listar compras no painel ADM:', err);
    return [];
  }
}

// --- PLAYER REPORTS SYSTEM ---

const VALID_REPORT_REASONS: ReportReasonId[] = [
  'cheating',
  'offensive_language',
  'harassment',
  'inappropriate_nick',
  'match_sabotage',
  'spam',
];

const VALID_REPORT_CONTEXTS: ReportContext[] = ['profile', 'chat', 'room', 'match'];
const VALID_REPORT_STATUSES: ReportStatus[] = ['pending', 'reviewed', 'resolved', 'dismissed'];

export async function submitPlayerReport(
  user: User,
  payload: {
    reporterNick: string;
    reportedUid?: string;
    reportedNick: string;
    reason: ReportReasonId;
    details: string;
    context: ReportContext;
  }
): Promise<string> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `reports/${reportId}`;
  const safeReason: ReportReasonId = VALID_REPORT_REASONS.includes(payload.reason)
    ? payload.reason
    : 'offensive_language';
  const safeContext: ReportContext = VALID_REPORT_CONTEXTS.includes(payload.context)
    ? payload.context
    : 'profile';
  const safeReportedUid = (payload.reportedUid ?? '').trim().slice(0, 128);
  if (safeReportedUid && safeReportedUid === user.uid) {
    throw new Error('Você não pode reportar a si mesmo.');
  }
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reporterUid: user.uid,
      reporterNick: (payload.reporterNick || 'JogadorW').trim().slice(0, 24) || 'JogadorW',
      reportedUid: safeReportedUid,
      reportedNick: (payload.reportedNick || 'Jogador').trim().slice(0, 24) || 'Jogador',
      reason: safeReason,
      details: (payload.details || '').trim().slice(0, 400),
      context: safeContext,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return reportId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminFetchReports(maxCount = 50): Promise<PlayerReportRecord[]> {
  const path = 'reports';
  const safeLimit = Math.max(1, Math.min(50, maxCount));
  try {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(safeLimit));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const createdTs = data.createdAt as { toMillis?: () => number } | undefined;
      const updatedTs = data.updatedAt as { toMillis?: () => number } | undefined;
      const rawReason = String(data.reason ?? '');
      const rawContext = String(data.context ?? '');
      const rawStatus = String(data.status ?? '');
      return {
        id: d.id,
        reporterUid: typeof data.reporterUid === 'string' ? data.reporterUid : '',
        reporterNick: typeof data.reporterNick === 'string' ? data.reporterNick : 'Jogador',
        reportedUid: typeof data.reportedUid === 'string' ? data.reportedUid : '',
        reportedNick: typeof data.reportedNick === 'string' ? data.reportedNick : 'Jogador',
        reason: VALID_REPORT_REASONS.includes(rawReason as ReportReasonId)
          ? (rawReason as ReportReasonId)
          : 'offensive_language',
        details: typeof data.details === 'string' ? data.details : '',
        context: VALID_REPORT_CONTEXTS.includes(rawContext as ReportContext)
          ? (rawContext as ReportContext)
          : 'profile',
        status: VALID_REPORT_STATUSES.includes(rawStatus as ReportStatus)
          ? (rawStatus as ReportStatus)
          : 'pending',
        adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
        createdAtMs: createdTs && typeof createdTs.toMillis === 'function' ? createdTs.toMillis() : 0,
        updatedAtMs:
          updatedTs && typeof updatedTs.toMillis === 'function' ? updatedTs.toMillis() : undefined,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminUpdateReportStatus(
  reportId: string,
  status: ReportStatus,
  adminNote?: string
): Promise<void> {
  if (!reportId || !/^[a-zA-Z0-9_-]{1,128}$/.test(reportId)) return;
  const path = `reports/${reportId}`;
  const safeStatus: ReportStatus = VALID_REPORT_STATUSES.includes(status) ? status : 'reviewed';
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status: safeStatus,
      adminNote: (adminNote ?? '').trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminDeleteReport(reportId: string): Promise<void> {
  if (!reportId || !/^[a-zA-Z0-9_-]{1,128}$/.test(reportId)) return;
  const path = `reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
