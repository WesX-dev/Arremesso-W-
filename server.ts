import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { WebSocket, WebSocketServer } from 'ws';
import { registerPaymentRoutes } from './src/server/payments.ts';
import {
  VIRTUAL_BOT_ROSTER,
  buildVirtualBotPublicProfile,
} from './src/game/botProfiles.ts';
import {
  formatRareDropChatBody,
  generateBotRareDropChatMessage,
} from './src/game/rareDrops.ts';
import {
  createInitialLiveRankedBots,
  stepLiveRankedBots,
} from './src/game/globalLeaderboard.ts';
import type {
  ActiveRoomInfo,
  BotFillMatchConfig,
  ClientWsMessage,
  EmoteId,
  GlobalChatMessage,
  LiveRankedBotEntry,
  MatchChatMessage,
  MatchParticipant,
  MatchSeedConfig,
  OnlinePlayerInfo,
  PendingInviteInfo,
  PlayerLoadout,
  PublicRoomInfo,
  RoomMemberInfo,
  ServerWsMessage,
} from './src/game/multiplayerTypes.ts';
import type {
  ArenaId,
  CharacterId,
  DeathEffectId,
  Difficulty,
  EarringId,
  EyeStyleId,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  PetId,
  PetPendantId,
  ProfileAvatarId,
  TeamSize,
  TitleId,
  WeaponKind,
  WingId,
} from './src/game/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_BACKFILL_DELAY_SEC = 8;
const INVITE_DURATION_SEC = 25;

let liveGlobalRankedBots: LiveRankedBotEntry[] = createInitialLiveRankedBots(Date.now());
let liveGlobalRankedUpdatedAt = Date.now();

const ALL_ARENAS: ArenaId[] = [
  'vale_verde',
  'deserto_dourado',
  'pico_nevado',
  'costa_tropical',
  'jardim_sakura',
  'arena_urbana',
  'vulcao_abissal',
  'bosque_lunar',
];
const VALID_ARENAS = new Set<ArenaId>(ALL_ARENAS);
function pickRandomArenaServer(exclude?: ArenaId): ArenaId {
  const pool =
    exclude && ALL_ARENAS.length > 1 ? ALL_ARENAS.filter((a) => a !== exclude) : ALL_ARENAS;
  return pool[Math.floor(Math.random() * pool.length)] ?? 'vale_verde';
}
const VALID_CHARACTERS = new Set<CharacterId>(['masculino', 'feminino']);
const VALID_WEAPONS = new Set<WeaponKind>([
  'knife',
  'axe',
  'brick',
  'boomerang',
  'scissors',
  'katana',
  'dynamite',
  'tribal_spear',
  'explosive_barrel',
  'flip_flop',
  'rapier',
  'kunai',
  'snowball',
  'hammer',
  'christmas_tree',
  'trident',
  'broom',
  'frying_pan',
  'sword',
  'flower_bouquet',
  'medical_bag',
  'soccer_ball',
  'reaper_scythe',
  'wood_plank',
  'ankh_cross',
  'war_fan',
  'medieval_mace',
  'lotus_flower',
  'wood_log',
  'ninja_katana',
  'umbrella',
  'wooden_geta',
  'fridge',
  'toxic_potion',
  'candy_cane',
  'grenade',
  'ship_wheel',
  'cement_bag',
  'surfboard',
  'anvil',
  'pen',
  'sai',
  'egg',
  'celestial_boomerang',
  'plunger',
  'passion_boomerang',
  'horseshoe',
  'passion_arrow',
  'magic_lamp',
  'bamboo',
  'gas_cylinder',
  'turtle_shell',
  'water_jug',
  'japanese_lantern',
  'fruit_basket',
  'shadow_axe',
  'passion_shuriken',
  'japanese_amulet',
  'japanese_doll',
  'corn_cob',
  'gift_box',
  'champagne_bottle',
  'lipstick',
  'cutlery',
  'coconut',
  'royal_crown',
  'money_briefcase',
  'gift_sack',
  'speaker_box',
  'tire',
]);
const VALID_PETS = new Set<PetId>([
  '',
  'pig',
  'frog',
  'siamese_cat',
  'spider',
  'bat',
  'scorpion',
  'boar',
  'pitbull',
  'bear',
  'owl',
  'bull',
  'moose',
  'gorilla',
  'rhino',
  'tiger',
]);
const VALID_PET_PENDANTS = new Set<PetPendantId>([
  'none',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'vip_letter',
]);
const VALID_DEATH_EFFECTS = new Set<DeathEffectId>(['tombstone', 'christmas_gift']);
const VALID_OUTFITS = new Set<OutfitId>([
  'default',
  'spartan',
  'samurai',
  'pajama',
  'summer',
  'elegant',
  'ninja',
  'kimono',
  'cool',
  'reaper',
  'witch',
]);
const VALID_OUTFIT_COLORS = new Set<OutfitColorId>([
  'original',
  'crimson',
  'royal_gold',
  'obsidian',
  'amethyst',
  'sapphire',
  'emerald',
  'arctic_white',
  'sakura_rose',
  'neon_cyan',
  'inferno_orange',
  'toxic_lime',
]);
const VALID_WINGS = new Set<WingId>([
  'none',
  'shadow_raven',
  'angry_dragon',
  'seraphim_light',
  'frost_phoenix',
  'cyber_plasma',
]);
const VALID_HAIRS = new Set<HairId>([
  'default',
  'm_spiky',
  'm_undercut',
  'm_samurai_bun',
  'm_dreads',
  'm_long_wolf',
  'f_twin_tails',
  'f_long_wavy',
  'f_high_ponytail',
  'f_chanel_bob',
  'f_braided_crown',
]);
const VALID_HAIR_COLORS = new Set<HairColorId>([
  'original',
  'jet_black',
  'platinum_white',
  'crimson_red',
  'golden_blonde',
  'royal_purple',
  'sakura_pink',
  'electric_blue',
  'emerald_green',
  'fiery_orange',
  'silver_ash',
  'chestnut_brown',
]);
const VALID_EYES = new Set<EyeStyleId>([
  'default',
  'white_round',
  'fire',
  'sparkling',
  'slanted',
  'in_love',
  'sleepy',
  'star',
  'black',
  'pretty',
  'wink',
]);
const VALID_MOUTHS = new Set<MouthAccessoryId>([
  'none',
  'pacifier',
  'bubblegum',
  'ninja_mask',
  'toothpick',
  'lollipop',
]);
const VALID_EARRINGS = new Set<EarringId>([
  'none',
  'gold_hoop',
  'silver_cross',
  'crystal_drop',
  'ruby_flame',
  'moon_star',
  'dragon_fang',
  'cyber_neon',
  'pearl_chain',
  'lightning_bolt',
  'shadow_feather',
]);
const VALID_HATS = new Set<HatId>([
  'none',
  'street_cap',
  'cowboy_hat',
  'royal_crown',
  'wizard_hat',
  'straw_hat',
  'samurai_kasa',
  'pirate_tricorn',
  'beanie',
  'top_hat',
  'viking_helm',
]);
const EMOTE_TEXT: Record<EmoteId, string> = {
  boa: 'Boa!',
  quase: 'Quase!',
  alvo: 'Na mosca!',
  gg: 'GG!',
};
const VALID_CHAT_BUBBLES = new Set([
  'classic',
  'neon_cyber',
  'inferno_magma',
  'ice_crystal',
  'royal_gold',
  'galaxy_prism',
]);
const VALID_MATCH_EMOJIS = new Set([
  'love',
  'cry',
  'wink',
  'smirk',
  'pleading',
  'meh_sweat',
  'neutral',
  'angry',
  'unamused',
  'cold',
  'sleep',
  'ghost',
  'clown',
  'cool',
  'boom',
  'heart',
  'eyes',
  'thumbs_up',
  'thumbs_down',
  'clap',
  'shaka',
  'ok',
  'pinch',
  'point_down',
  'point_up_back',
  'point_right',
  'point_left',
  'one_up',
]);
const sanitizeBubbleId = (raw: unknown): string =>
  typeof raw === 'string' && VALID_CHAT_BUBBLES.has(raw) ? raw : 'classic';
const sanitizeEmojiId = (raw: unknown): string | undefined =>
  typeof raw === 'string' && VALID_MATCH_EMOJIS.has(raw) ? raw : undefined;

// Bots now use the unified VIRTUAL_BOT_ROSTER + weekly rotating profiles from src/game/botProfiles.ts

interface ConnectedClient {
  ws: WebSocket;
  clientId: string;
  loadout: PlayerLoadout;
  roomCode: string | null;
  preferredArena: ArenaId;
  alive: boolean;
  greeted: boolean;
}

interface RoomMemberSlot {
  clientId: string;
  ws: WebSocket | null;
  side: 'left' | 'right';
  slotIndex: number;
  slotId: string;
  loadout: PlayerLoadout;
  disconnectedAt: number | null;
}

interface MultiplayerRoom {
  code: string;
  arenaId: ArenaId;
  isPublic: boolean;
  isRanked: boolean;
  roomKind: 'squad' | 'custom';
  teamSize: TeamSize;
  hostClientId: string;
  createdAt: number;
  status: 'waiting' | 'playing' | 'finished';
  matchNumber: number;
  members: RoomMemberSlot[];
  participants: MatchParticipant[];
  botControllerClientId: string;
  inQueue: boolean;
  queueTimer: ReturnType<typeof setTimeout> | null;
  activeTurn: 'left' | 'right';
  activeSlotId: string;
  wind: number;
  shotSeq: number;
  lastResolvedSeq: number;
  rematchVotes: Set<string>;
  matchReadyStarted: boolean;
  readyDeadlineMs: number;
  readyClientIds: Set<string>;
  disconnectedClientIds: Set<string>;
  readyTimer: ReturnType<typeof setTimeout> | null;
}

interface ServerInvite {
  inviteId: string;
  roomCode: string;
  roomKind: 'squad' | 'custom';
  isRanked: boolean;
  teamSize: TeamSize;
  arenaId: ArenaId;
  targetSide: 'left' | 'right';
  fromClientId: string;
  toClientId: string;
  expiresAt: number;
  timer: ReturnType<typeof setTimeout>;
}

const clients = new Map<WebSocket, ConnectedClient>();
const rooms = new Map<string, MultiplayerRoom>();
const pendingInvites = new Map<string, ServerInvite>();
const globalChatHistory: GlobalChatMessage[] = [];
const lastChatSentAt = new Map<string, number>();
const lastMatchChatSentAt = new Map<string, number>();
const lastEmoteSentAt = new Map<string, number>();
const rankedBans = new Map<string, { banUntilMs: number; abandonCount: number; banMinutes: number }>();
const MAX_GLOBAL_CHAT_HISTORY = 60;
const GLOBAL_CHAT_COOLDOWN_MS = 1200;
const MATCH_CHAT_COOLDOWN_MS = 700;
const MATCH_EMOTE_COOLDOWN_MS = 450;
const MATCH_READY_WINDOW_MS = 30_000;
const RANKED_BAN_MINUTES = [2, 5, 10, 20, 30, 60] as const;

function getRankedBanKey(clientId: string, uid?: string): string {
  return uid ? `uid:${uid}` : `cid:${clientId}`;
}

function getActiveRankedBan(clientId: string, uid?: string) {
  const key = getRankedBanKey(clientId, uid);
  const rec = rankedBans.get(key);
  if (!rec) return null;
  if (rec.banUntilMs <= Date.now()) return null;
  return rec;
}

function applyServerRankedAbandon(clientId: string, uid?: string) {
  const key = getRankedBanKey(clientId, uid);
  const prev = rankedBans.get(key);
  const prevCount = prev ? prev.abandonCount : 0;
  const banMinutes = RANKED_BAN_MINUTES[Math.min(RANKED_BAN_MINUTES.length - 1, prevCount)] ?? 2;
  const abandonCount = Math.min(RANKED_BAN_MINUTES.length, prevCount + 1);
  const banUntilMs = Date.now() + banMinutes * 60_000;
  const next = { banUntilMs, abandonCount, banMinutes };
  rankedBans.set(key, next);
  return next;
}

function decayServerRankedAbandon(clientId: string, uid?: string): void {
  const key = getRankedBanKey(clientId, uid);
  const prev = rankedBans.get(key);
  if (!prev || prev.abandonCount <= 0) return;
  prev.abandonCount = Math.max(0, prev.abandonCount - 1);
}

function clearRoomReadyTimer(room: MultiplayerRoom): void {
  if (room.readyTimer) {
    clearTimeout(room.readyTimer);
    room.readyTimer = null;
  }
}

function broadcastMatchReadyState(room: MultiplayerRoom, abortedReason?: string): void {
  const payload: ServerWsMessage = {
    type: 'match:ready_state',
    state: {
      roomCode: room.code,
      readyClientIds: Array.from(room.readyClientIds),
      disconnectedClientIds: Array.from(room.disconnectedClientIds),
      deadlineMs: room.readyDeadlineMs,
      started: room.matchReadyStarted,
      abortedReason,
    },
  };
  for (const m of room.members) {
    if (m.ws && m.ws.readyState === WebSocket.OPEN) {
      sendMsg(m.ws, payload);
    }
  }
}

function sanitizeTeamSize(size: unknown): TeamSize {
  if (size === 2 || size === 3) return 2;
  return 1;
}

function normalizeNickKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function sanitizeLoadout(raw: Partial<PlayerLoadout> | undefined): PlayerLoadout {
  const rawNick = typeof raw?.nick === 'string' ? raw.nick.trim() : '';
  const nick = rawNick.replace(/[^\p{L}\p{N}_.\- ]/gu, '').slice(0, 24) || 'Jogador';
  const level =
    typeof raw?.level === 'number' && Number.isFinite(raw.level)
      ? Math.max(1, Math.min(100, Math.floor(raw.level)))
      : 1;
  const rankPoints =
    typeof raw?.rankPoints === 'number' && Number.isFinite(raw.rankPoints)
      ? Math.max(0, Math.min(99999, Math.floor(raw.rankPoints)))
      : 0;
  const characterId: CharacterId = VALID_CHARACTERS.has(raw?.characterId as CharacterId)
    ? (raw!.characterId as CharacterId)
    : 'masculino';
  const weaponKind: WeaponKind = VALID_WEAPONS.has(raw?.weaponKind as WeaponKind)
    ? (raw!.weaponKind as WeaponKind)
    : 'knife';
  const deathEffectId: DeathEffectId = VALID_DEATH_EFFECTS.has(
    raw?.deathEffectId as DeathEffectId
  )
    ? (raw!.deathEffectId as DeathEffectId)
    : 'tombstone';
  const uid =
    typeof raw?.uid === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(raw.uid)
      ? raw.uid
      : undefined;
  const photoUrl =
    typeof raw?.photoUrl === 'string' &&
    raw.photoUrl.startsWith('https://') &&
    raw.photoUrl.length <= 512
      ? raw.photoUrl
      : '';
  const vipLevel =
    typeof raw?.vipLevel === 'number' && Number.isFinite(raw.vipLevel)
      ? Math.max(0, Math.min(16, Math.floor(raw.vipLevel)))
      : 0;
  const safeInt = (val: unknown, max = 1000000) =>
    typeof val === 'number' && Number.isFinite(val)
      ? Math.max(0, Math.min(max, Math.floor(val)))
      : 0;
  const avatarId: ProfileAvatarId =
    typeof raw?.avatarId === 'string' &&
    (/^(avatar_(0[1-9]|1[0-9]|20)|character)$/.test(raw.avatarId))
      ? (raw.avatarId as ProfileAvatarId)
      : 'avatar_01';
  const selectedPet: PetId = VALID_PETS.has(raw?.selectedPet as PetId)
    ? (raw!.selectedPet as PetId)
    : '';
  const selectedPetPendant: PetPendantId = VALID_PET_PENDANTS.has(
    raw?.selectedPetPendant as PetPendantId
  )
    ? (raw!.selectedPetPendant as PetPendantId)
    : 'none';
  const rawPendantLetter =
    typeof raw?.selectedPetPendantLetter === 'string'
      ? raw.selectedPetPendantLetter.trim().toUpperCase().replace(/[^A-Z]/g, '')
      : '';
  const selectedPetPendantLetter = rawPendantLetter[0] ?? 'W';
  const selectedOutfit: OutfitId = VALID_OUTFITS.has(raw?.selectedOutfit as OutfitId)
    ? (raw!.selectedOutfit as OutfitId)
    : 'default';
  const selectedOutfitColor: OutfitColorId = VALID_OUTFIT_COLORS.has(
    raw?.selectedOutfitColor as OutfitColorId
  )
    ? (raw!.selectedOutfitColor as OutfitColorId)
    : 'original';
  const selectedWings: WingId = VALID_WINGS.has(raw?.selectedWings as WingId)
    ? (raw!.selectedWings as WingId)
    : 'none';
  const selectedHair: HairId = VALID_HAIRS.has(raw?.selectedHair as HairId)
    ? (raw!.selectedHair as HairId)
    : 'default';
  const selectedHairColor: HairColorId = VALID_HAIR_COLORS.has(
    raw?.selectedHairColor as HairColorId
  )
    ? (raw!.selectedHairColor as HairColorId)
    : 'original';
  const selectedEyes: EyeStyleId = VALID_EYES.has(raw?.selectedEyes as EyeStyleId)
    ? (raw!.selectedEyes as EyeStyleId)
    : 'default';
  const selectedMouth: MouthAccessoryId = VALID_MOUTHS.has(raw?.selectedMouth as MouthAccessoryId)
    ? (raw!.selectedMouth as MouthAccessoryId)
    : 'none';
  const selectedEarring: EarringId = VALID_EARRINGS.has(raw?.selectedEarring as EarringId)
    ? (raw!.selectedEarring as EarringId)
    : 'none';
  const selectedHat: HatId = VALID_HATS.has(raw?.selectedHat as HatId)
    ? (raw!.selectedHat as HatId)
    : 'none';
  const weaponSkin =
    raw?.weaponSkin === 'diamond' ? 'diamond' : raw?.weaponSkin === 'gold' ? 'gold' : 'default';
  const rawAttrs = raw?.characterAttributes;
  const clampAttr = (val: unknown) =>
    typeof val === 'number' && Number.isFinite(val)
      ? Math.max(0, Math.min(50, Math.floor(val)))
      : 0;
  const characterAttributes = {
    attack: clampAttr(rawAttrs?.attack),
    defense: clampAttr(rawAttrs?.defense),
    damage: clampAttr(rawAttrs?.damage),
    aim: clampAttr(rawAttrs?.aim),
  };
  return {
    nick,
    level,
    rankPoints,
    characterId,
    weaponKind,
    weaponSkin,
    characterAttributes,
    deathEffectId,
    uid,
    photoUrl,
    avatarId,
    championCount: safeInt(raw?.championCount, 999),
    vipLevel,
    selectedFrame: raw?.selectedFrame,
    selectedProfileEffect: raw?.selectedProfileEffect,
    selectedTitle: raw?.selectedTitle,
    selectedPet,
    selectedPetPendant,
    selectedPetPendantLetter,
    selectedOutfit,
    selectedOutfitColor,
    selectedWings,
    selectedHair,
    selectedHairColor,
    selectedEyes,
    selectedMouth,
    selectedEarring,
    selectedHat,
    wins: safeInt(raw?.wins),
    losses: safeInt(raw?.losses),
    kills: safeInt(raw?.kills),
    deaths: safeInt(raw?.deaths),
    headshots: safeInt(raw?.headshots),
    longestHitMeters: safeInt(raw?.longestHitMeters, 5000),
    hiddenFromOnline: Boolean(raw?.hiddenFromOnline),
  };
}

function sanitizeArena(arena: unknown): ArenaId {
  if (arena === 'random') {
    return ALL_ARENAS[Math.floor(Math.random() * ALL_ARENAS.length)] ?? 'vale_verde';
  }
  return VALID_ARENAS.has(arena as ArenaId) ? (arena as ArenaId) : 'vale_verde';
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `W${Math.floor(100 + Math.random() * 899)}`;
}

function rollWind(): number {
  return Math.round((Math.random() * 2 - 1) * 5);
}

function sendMsg(ws: WebSocket | null, msg: ServerWsMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(msg));
  } catch {
    // Ignore transient closed-socket write errors
  }
}

function findClientById(clientId: string): ConnectedClient | null {
  let matched: ConnectedClient | null = null;
  for (const c of clients.values()) {
    if (c.clientId === clientId && c.ws.readyState === WebSocket.OPEN) {
      matched = c;
    }
  }
  return matched;
}

function findClientByInviteTarget(
  target: { targetClientId?: string; targetUid?: string; targetNick?: string },
  excludeClientId: string
): ConnectedClient | null {
  const openGreeted: ConnectedClient[] = [];
  for (const c of clients.values()) {
    if (c.ws.readyState !== WebSocket.OPEN || !c.greeted) continue;
    if (c.clientId === excludeClientId) continue;
    if (c.loadout.hiddenFromOnline) continue;
    openGreeted.push(c);
  }

  // 1. Exact clientId match
  if (target.targetClientId) {
    const byId = openGreeted.find((c) => c.clientId === target.targetClientId);
    if (byId) return byId;
  }

  // 2. Exact Firebase UID match (survives reconnects, reloads, nick changes, and devices)
  if (target.targetUid) {
    const byUid = openGreeted.find((c) => c.loadout.uid && c.loadout.uid === target.targetUid);
    if (byUid) return byUid;
  }

  // 3. Exact case-insensitive nick match, then normalized alphanumeric match
  if (target.targetNick) {
    const lower = target.targetNick.trim().toLowerCase();
    const byExactNick = openGreeted.find((c) => c.loadout.nick.trim().toLowerCase() === lower);
    if (byExactNick) return byExactNick;

    const norm = normalizeNickKey(target.targetNick);
    if (norm.length >= 2) {
      const byNormNick = openGreeted.find((c) => normalizeNickKey(c.loadout.nick) === norm);
      if (byNormNick) return byNormNick;
    }
  }

  return null;
}

function createBotParticipant(
  side: 'left' | 'right',
  slotIndex: number,
  refLoadout: PlayerLoadout,
  isRanked: boolean,
  usedNicks: Set<string>
): MatchParticipant {
  const candidates = VIRTUAL_BOT_ROSTER.filter(
    (b) => !usedNicks.has(b.nick.toLowerCase())
  );
  const picked =
    candidates[Math.floor(Math.random() * candidates.length)] ?? VIRTUAL_BOT_ROSTER[0];
  usedNicks.add(picked.nick.toLowerCase());

  // Weekly rotating authentic bot profile (weapon, gold/default skin, pet, outfits, cosmetics & attributes)
  const weeklyProfile = buildVirtualBotPublicProfile(picked.nick, Date.now());

  const eloSpread = isRanked ? 160 : 480;
  const eloOffset = Math.floor((Math.random() * 2 - 1) * eloSpread);
  const botRankPoints = isRanked
    ? Math.max(0, Math.min(5400, refLoadout.rankPoints + eloOffset))
    : weeklyProfile.rankPoints;
  const tierIndex = Math.floor(Math.min(49, Math.floor(botRankPoints / 100)) / 5);

  const botLevel = isRanked
    ? Math.max(1, Math.min(90, refLoadout.level + Math.floor(Math.random() * 7) - 3))
    : weeklyProfile.level;

  const difficulty: Difficulty = isRanked
    ? tierIndex <= 1
      ? 'easy'
      : tierIndex <= 4
      ? 'medium'
      : 'hard'
    : botLevel <= 11
    ? 'easy'
    : botLevel <= 24
    ? 'medium'
    : 'hard';

  return {
    slotId: `${side}_${slotIndex}`,
    side,
    slotIndex,
    clientId: null,
    isBot: true,
    difficulty,
    loadout: {
      uid: weeklyProfile.uid,
      nick: weeklyProfile.nick,
      level: botLevel,
      rankPoints: botRankPoints,
      characterId: weeklyProfile.selectedCharacter,
      weaponKind: weeklyProfile.selectedWeapon,
      weaponSkin: weeklyProfile.selectedWeaponSkin ?? 'default',
      deathEffectId: weeklyProfile.selectedDeathEffect,
      vipLevel: weeklyProfile.vipLevel,
      selectedFrame: weeklyProfile.selectedFrame,
      selectedTitle: weeklyProfile.selectedTitle,
      selectedPet: weeklyProfile.selectedPet ?? '',
      selectedPetPendant: weeklyProfile.selectedPetPendant ?? 'none',
      selectedPetPendantLetter: weeklyProfile.selectedPetPendantLetter ?? 'W',
      selectedOutfit: weeklyProfile.selectedOutfit ?? 'default',
      selectedOutfitColor: weeklyProfile.selectedOutfitColor ?? 'original',
      selectedWings: weeklyProfile.selectedWings ?? 'none',
      selectedHair: weeklyProfile.selectedHair ?? 'default',
      selectedHairColor: weeklyProfile.selectedHairColor ?? 'original',
      selectedEyes: weeklyProfile.selectedEyes ?? 'default',
      selectedMouth: weeklyProfile.selectedMouth ?? 'none',
      selectedEarring: weeklyProfile.selectedEarring ?? 'none',
      selectedHat: weeklyProfile.selectedHat ?? 'none',
      characterAttributes: weeklyProfile.characterAttributes,
    },
  };
}

function buildParticipantsForRoom(room: MultiplayerRoom): MatchParticipant[] {
  const usedNicks = new Set<string>(
    room.members.map((m) => m.loadout.nick.toLowerCase())
  );
  const refLoadout = room.members[0]?.loadout ?? sanitizeLoadout(undefined);
  const participants: MatchParticipant[] = [];

  for (const side of ['left', 'right'] as const) {
    const sideMembers = room.members
      .filter((m) => m.side === side)
      .sort((a, b) => a.slotIndex - b.slotIndex);

    for (let slotIndex = 0; slotIndex < room.teamSize; slotIndex++) {
      const existing = sideMembers[slotIndex];
      if (existing) {
        existing.slotIndex = slotIndex;
        existing.slotId = `${side}_${slotIndex}`;
        participants.push({
          slotId: existing.slotId,
          side,
          slotIndex,
          clientId: existing.clientId,
          isBot: false,
          loadout: existing.loadout,
        });
      } else {
        participants.push(
          createBotParticipant(side, slotIndex, refLoadout, room.isRanked, usedNicks)
        );
      }
    }
  }

  return participants;
}

function toRoomInfo(room: MultiplayerRoom, botFillSeconds?: number): ActiveRoomInfo {
  const members: RoomMemberInfo[] = room.members
    .slice()
    .sort((a, b) => {
      if (a.side !== b.side) return a.side === 'left' ? -1 : 1;
      return a.slotIndex - b.slotIndex;
    })
    .map((m) => ({
      clientId: m.clientId,
      slotId: m.slotId,
      side: m.side,
      slotIndex: m.slotIndex,
      isHost: m.clientId === room.hostClientId,
      loadout: m.loadout,
    }));

  return {
    code: room.code,
    arenaId: room.arenaId,
    isPublic: room.isPublic,
    isRanked: room.isRanked,
    roomKind: room.roomKind,
    teamSize: room.teamSize,
    hostClientId: room.hostClientId,
    members,
    inQueue: room.inQueue,
    botFillSeconds,
  };
}

function broadcastRoomUpdate(room: MultiplayerRoom, botFillSeconds?: number): void {
  const info = toRoomInfo(room, botFillSeconds);
  for (const m of room.members) {
    sendMsg(m.ws, { type: 'room:updated', room: info });
  }
}

function getOnlinePlayers(): OnlinePlayerInfo[] {
  const byClientId = new Map<string, OnlinePlayerInfo>();
  const seenUids = new Set<string>();

  const activeList = Array.from(clients.values()).filter(
    (c) => c.ws.readyState === WebSocket.OPEN && c.greeted && !c.loadout.hiddenFromOnline
  );

  // Iterate newest-first so any reconnected socket wins over a closing stale socket
  for (let i = activeList.length - 1; i >= 0; i--) {
    const c = activeList[i]!;
    if (byClientId.has(c.clientId)) continue;
    if (c.loadout.uid) {
      if (seenUids.has(c.loadout.uid)) continue;
      seenUids.add(c.loadout.uid);
    }

    let status: OnlinePlayerInfo['status'] = 'available';
    if (c.roomCode) {
      const room = rooms.get(c.roomCode);
      if (room) {
        if (room.status === 'playing') status = 'in_match';
        else if (room.inQueue) status = 'in_queue';
        else if (room.members.length > 1 || room.roomKind === 'custom') status = 'in_room';
      }
    }

    byClientId.set(c.clientId, {
      clientId: c.clientId,
      loadout: c.loadout,
      status,
    });
  }

  return Array.from(byClientId.values()).slice(0, 200);
}

function getPublicRooms(): PublicRoomInfo[] {
  const list: PublicRoomInfo[] = [];
  for (const room of rooms.values()) {
    const maxMembers = room.roomKind === 'custom' ? room.teamSize * 2 : room.teamSize;
    if (
      room.isPublic &&
      !room.isRanked &&
      room.roomKind === 'custom' &&
      room.status === 'waiting' &&
      room.members.length < maxMembers
    ) {
      const host = room.members.find((m) => m.clientId === room.hostClientId) ?? room.members[0];
      if (!host || host.loadout.hiddenFromOnline) continue;
      list.push({
        code: room.code,
        arenaId: room.arenaId,
        teamSize: room.teamSize,
        roomKind: room.roomKind,
        memberCount: room.members.length,
        maxMembers,
        hostNick: host.loadout.nick,
        hostLevel: host.loadout.level,
        hostRankPoints: host.loadout.rankPoints,
        hostCharacterId: host.loadout.characterId,
        hostOutfitId: host.loadout.selectedOutfit ?? 'default',
        hostOutfitColor: host.loadout.selectedOutfitColor ?? 'original',
        hostWingsId: host.loadout.selectedWings ?? 'none',
        hostHairId: host.loadout.selectedHair ?? 'default',
        hostHairColor: host.loadout.selectedHairColor ?? 'original',
        hostEyesId: host.loadout.selectedEyes ?? 'default',
        hostMouthId: host.loadout.selectedMouth ?? 'none',
        hostEarringId: host.loadout.selectedEarring ?? 'none',
        hostHatId: host.loadout.selectedHat ?? 'none',
        createdAt: room.createdAt,
      });
    }
  }
  list.sort((a, b) => b.createdAt - a.createdAt);
  return list.slice(0, 12);
}

function totalQueueCount(): number {
  let count = 0;
  for (const room of rooms.values()) {
    if (room.status === 'waiting' && room.inQueue) {
      count += room.members.length;
    }
  }
  return count;
}

function broadcastLobbyUpdate(): void {
  const onlinePlayers = getOnlinePlayers();
  const payload: ServerWsMessage = {
    type: 'lobby:update',
    onlineCount: onlinePlayers.length,
    queueCount: totalQueueCount(),
    publicRooms: getPublicRooms(),
    onlinePlayers,
  };
  for (const client of clients.values()) {
    if (!client.greeted) continue;
    const room = client.roomCode ? rooms.get(client.roomCode) : null;
    if (!room || room.status !== 'playing') {
      sendMsg(client.ws, payload);
    }
  }
}

function clearRoomQueueTimer(room: MultiplayerRoom): void {
  if (room.queueTimer) {
    clearTimeout(room.queueTimer);
    room.queueTimer = null;
  }
}

function stopRoomQueue(room: MultiplayerRoom, notify = true): void {
  clearRoomQueueTimer(room);
  if (!room.inQueue) return;
  room.inQueue = false;
  if (notify) {
    for (const m of room.members) {
      sendMsg(m.ws, {
        type: 'queue:status',
        inQueue: false,
        isRanked: false,
        teamSize: room.teamSize,
        queueCount: totalQueueCount(),
      });
    }
    broadcastRoomUpdate(room);
  }
  broadcastLobbyUpdate();
}

function clearInvitesForRoom(roomCode: string, reason: 'cancelled' | 'expired' = 'cancelled'): void {
  for (const [id, inv] of pendingInvites.entries()) {
    if (inv.roomCode === roomCode) {
      clearTimeout(inv.timer);
      pendingInvites.delete(id);
      const fromClient = findClientById(inv.fromClientId);
      const toClient = findClientById(inv.toClientId);
      sendMsg(fromClient?.ws ?? null, { type: 'invite:cleared', inviteId: id, reason });
      sendMsg(toClient?.ws ?? null, { type: 'invite:cleared', inviteId: id, reason });
    }
  }
}

function findNextFreeSlotIndex(room: MultiplayerRoom, side: 'left' | 'right'): number {
  const taken = new Set(room.members.filter((m) => m.side === side).map((m) => m.slotIndex));
  for (let i = 0; i < room.teamSize; i++) {
    if (!taken.has(i)) return i;
  }
  return -1;
}

function createRoomForClient(
  client: ConnectedClient,
  options: {
    arenaId: ArenaId;
    isPublic: boolean;
    isRanked: boolean;
    roomKind: 'squad' | 'custom';
    teamSize: TeamSize;
  }
): MultiplayerRoom {
  leaveCurrentRoom(client);
  const code = generateRoomCode();
  const room: MultiplayerRoom = {
    code,
    arenaId: options.arenaId,
    isPublic: options.isPublic,
    isRanked: options.isRanked,
    roomKind: options.roomKind,
    teamSize: options.teamSize,
    hostClientId: client.clientId,
    createdAt: Date.now(),
    status: 'waiting',
    matchNumber: 0,
    members: [
      {
        clientId: client.clientId,
        ws: client.ws,
        side: 'left',
        slotIndex: 0,
        slotId: 'left_0',
        loadout: client.loadout,
        disconnectedAt: null,
      },
    ],
    participants: [],
    botControllerClientId: client.clientId,
    inQueue: false,
    queueTimer: null,
    activeTurn: 'left',
    activeSlotId: 'left_0',
    wind: 0,
    shotSeq: 0,
    lastResolvedSeq: 0,
    rematchVotes: new Set(),
    matchReadyStarted: false,
    readyDeadlineMs: 0,
    readyClientIds: new Set(),
    disconnectedClientIds: new Set(),
    readyTimer: null,
  };

  rooms.set(code, room);
  client.roomCode = code;
  broadcastRoomUpdate(room);
  broadcastLobbyUpdate();
  return room;
}

function startMatchForRoom(room: MultiplayerRoom): void {
  clearRoomQueueTimer(room);
  room.inQueue = false;
  clearInvitesForRoom(room.code, 'cancelled');

  const participants = buildParticipantsForRoom(room);
  const humanParticipants = participants.filter((p) => !p.isBot && p.clientId);

  // If only 1 real human is in the room, send zero-latency bot_fill match config
  if (humanParticipants.length === 1) {
    const soloHuman = humanParticipants[0]!;
    const soloClient = findClientById(soloHuman.clientId!);
    const firstEnemy =
      participants.find((p) => p.side !== soloHuman.side) ?? participants[participants.length - 1]!;
    const match: BotFillMatchConfig = {
      matchId: `bot_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      roomCode: room.code,
      arenaId: room.arenaId,
      isRanked: room.isRanked,
      teamSize: room.teamSize,
      difficulty: firstEnemy.difficulty ?? 'medium',
      botPlayer: firstEnemy.loadout,
      participants,
    };

    rooms.delete(room.code);
    if (soloClient) {
      soloClient.roomCode = null;
      sendMsg(soloClient.ws, { type: 'room:updated', room: null });
      sendMsg(soloClient.ws, { type: 'match:bot_fill', match });
    }
    broadcastLobbyUpdate();
    return;
  }

  // 2+ real humans: full real-time WebSocket synchronized match with 30s loading & connection-check window!
  clearRoomReadyTimer(room);
  // Always roll a fresh random arena per match / rematch (avoiding immediate repeat)
  room.arenaId = pickRandomArenaServer(room.matchNumber > 0 ? room.arenaId : undefined);
  room.status = 'playing';
  room.matchNumber += 1;
  room.shotSeq = 0;
  room.lastResolvedSeq = 0;
  room.rematchVotes.clear();
  room.participants = participants;
  room.botControllerClientId = humanParticipants[0]?.clientId ?? room.hostClientId;
  room.matchReadyStarted = false;
  room.readyClientIds = new Set();
  room.disconnectedClientIds = new Set();
  room.readyDeadlineMs = Date.now() + MATCH_READY_WINDOW_MS;

  const startingTurn: 'left' | 'right' = room.matchNumber % 2 === 1 ? 'left' : 'right';
  const startingSlotId = `${startingTurn}_0`;
  const initialWind = rollWind();
  const terrainSeeds: [number, number, number] = [
    Number((Math.random() * Math.PI * 2).toFixed(4)),
    Number((Math.random() * Math.PI * 2).toFixed(4)),
    Number((0.72 + Math.random() * 0.45).toFixed(4)),
  ];
  const baseRightX = room.teamSize === 1 ? 1580 : room.teamSize === 2 ? 1720 : 1860;
  const rightX = baseRightX + Math.floor(Math.random() * 340);

  room.activeTurn = startingTurn;
  room.activeSlotId = startingSlotId;
  room.wind = initialWind;

  const leftLeader = participants.find((p) => p.side === 'left')?.loadout ?? sanitizeLoadout(undefined);
  const rightLeader =
    participants.find((p) => p.side === 'right')?.loadout ?? sanitizeLoadout(undefined);

  for (const m of room.members) {
    const seed: MatchSeedConfig = {
      roomCode: room.code,
      matchNumber: room.matchNumber,
      arenaId: room.arenaId,
      isRanked: room.isRanked,
      teamSize: room.teamSize,
      terrainSeeds,
      rightX,
      initialWind,
      startingTurn,
      startingSlotId,
      localSide: m.side,
      localSlotId: m.slotId,
      botControllerClientId: room.botControllerClientId,
      leftPlayer: leftLeader,
      rightPlayer: rightLeader,
      participants,
    };
    sendMsg(m.ws, { type: 'match:start', seed });
  }
  broadcastMatchReadyState(room);

  const targetCode = room.code;
  room.readyTimer = setTimeout(() => {
    const current = rooms.get(targetCode);
    if (!current || current.status !== 'playing' || current.matchReadyStarted) return;
    current.readyTimer = null;

    // Check if any player is still disconnected after the 30s protection window
    if (current.disconnectedClientIds.size > 0) {
      broadcastMatchReadyState(
        current,
        'Um jogador perdeu a conexão durante o carregamento de 30s. Partida cancelada sem punição.'
      );
      for (const m of current.members) {
        const c = m.ws ? clients.get(m.ws) : null;
        if (c) c.roomCode = null;
      }
      rooms.delete(targetCode);
      broadcastLobbyUpdate();
      return;
    }

    current.matchReadyStarted = true;
    broadcastMatchReadyState(current);
  }, MATCH_READY_WINDOW_MS);

  broadcastLobbyUpdate();
}

function tryMatchmaking(isRanked: boolean, teamSize: TeamSize): boolean {
  const waitingSquads = Array.from(rooms.values()).filter(
    (r) =>
      r.status === 'waiting' &&
      r.inQueue &&
      r.roomKind === 'squad' &&
      r.isRanked === isRanked &&
      r.teamSize === teamSize &&
      r.members.length > 0
  );

  if (waitingSquads.length < 2) return false;

  // Greedily pack waiting squads into Team Left (capacity teamSize) and Team Right (capacity teamSize)
  let matchedAny = false;
  const pool = [...waitingSquads];

  while (pool.length >= 2) {
    const leftSquads: MultiplayerRoom[] = [];
    const rightSquads: MultiplayerRoom[] = [];
    let leftCount = 0;
    let rightCount = 0;

    // Seed Team Left with the oldest waiting squad
    const first = pool.shift()!;
    leftSquads.push(first);
    leftCount += first.members.length;

    // For Ranked, sort remaining candidates by average Elo closeness to first squad
    if (isRanked) {
      const avgElo = (r: MultiplayerRoom) =>
        r.members.reduce((sum, m) => sum + m.loadout.rankPoints, 0) / Math.max(1, r.members.length);
      const firstElo = avgElo(first);
      pool.sort((a, b) => Math.abs(avgElo(a) - firstElo) - Math.abs(avgElo(b) - firstElo));
    }

    // Try to fill both sides with real human squads
    for (let i = 0; i < pool.length; ) {
      const cand = pool[i]!;
      const sz = cand.members.length;
      if (rightCount + sz <= teamSize) {
        rightSquads.push(cand);
        rightCount += sz;
        pool.splice(i, 1);
      } else if (leftCount + sz <= teamSize) {
        leftSquads.push(cand);
        leftCount += sz;
        pool.splice(i, 1);
      } else {
        i++;
      }
      if (leftCount === teamSize && rightCount === teamSize) break;
    }

    // Start immediately only if both sides are full of real players!
    if (leftCount === teamSize && rightCount === teamSize) {
      const mergedCode = generateRoomCode();
      const chosenArena = pickRandomArenaServer();

      const mergedMembers: RoomMemberSlot[] = [];
      let li = 0;
      for (const sq of leftSquads) {
        clearRoomQueueTimer(sq);
        clearInvitesForRoom(sq.code, 'cancelled');
        rooms.delete(sq.code);
        for (const m of sq.members) {
          m.side = 'left';
          m.slotIndex = li++;
          m.slotId = `left_${m.slotIndex}`;
          mergedMembers.push(m);
        }
      }
      let ri = 0;
      for (const sq of rightSquads) {
        clearRoomQueueTimer(sq);
        clearInvitesForRoom(sq.code, 'cancelled');
        rooms.delete(sq.code);
        for (const m of sq.members) {
          m.side = 'right';
          m.slotIndex = ri++;
          m.slotId = `right_${m.slotIndex}`;
          mergedMembers.push(m);
        }
      }

      const matchRoom: MultiplayerRoom = {
        code: mergedCode,
        arenaId: chosenArena,
        isPublic: false,
        isRanked,
        roomKind: 'squad',
        teamSize,
        hostClientId: mergedMembers[0]?.clientId ?? '',
        createdAt: Date.now(),
        status: 'waiting',
        matchNumber: 0,
        members: mergedMembers,
        participants: [],
        botControllerClientId: mergedMembers[0]?.clientId ?? '',
        inQueue: false,
        queueTimer: null,
        activeTurn: 'left',
        activeSlotId: 'left_0',
        wind: 0,
        shotSeq: 0,
        lastResolvedSeq: 0,
        rematchVotes: new Set(),
        matchReadyStarted: false,
        readyDeadlineMs: 0,
        readyClientIds: new Set(),
        disconnectedClientIds: new Set(),
        readyTimer: null,
      };

      rooms.set(mergedCode, matchRoom);
      for (const m of mergedMembers) {
        const c = m.ws ? clients.get(m.ws) : null;
        if (c) c.roomCode = mergedCode;
      }

      startMatchForRoom(matchRoom);
      matchedAny = true;
    } else {
      // Not enough real players to fill both sides yet; keep waiting until backfill timer fires
      break;
    }
  }

  return matchedAny;
}

function launchQueueBackfillForRoom(room: MultiplayerRoom): void {
  if (!rooms.has(room.code) || room.status !== 'waiting' || !room.inQueue) return;

  // Before filling with AI, merge any OTHER waiting squads in the exact same (isRanked, teamSize) queue!
  const otherWaiting = Array.from(rooms.values()).filter(
    (r) =>
      r.code !== room.code &&
      r.status === 'waiting' &&
      r.inQueue &&
      r.roomKind === 'squad' &&
      r.isRanked === room.isRanked &&
      r.teamSize === room.teamSize
  );

  let leftCount = room.members.length;
  let rightCount = 0;
  // Ensure original room members are on left
  room.members.forEach((m, idx) => {
    m.side = 'left';
    m.slotIndex = idx;
    m.slotId = `left_${idx}`;
  });

  for (const other of otherWaiting) {
    const sz = other.members.length;
    if (rightCount + sz <= room.teamSize) {
      clearRoomQueueTimer(other);
      clearInvitesForRoom(other.code, 'cancelled');
      rooms.delete(other.code);
      for (const m of other.members) {
        m.side = 'right';
        m.slotIndex = rightCount++;
        m.slotId = `right_${m.slotIndex}`;
        room.members.push(m);
        const c = m.ws ? clients.get(m.ws) : null;
        if (c) c.roomCode = room.code;
      }
    } else if (leftCount + sz <= room.teamSize) {
      clearRoomQueueTimer(other);
      clearInvitesForRoom(other.code, 'cancelled');
      rooms.delete(other.code);
      for (const m of other.members) {
        m.side = 'left';
        m.slotIndex = leftCount++;
        m.slotId = `left_${m.slotIndex}`;
        room.members.push(m);
        const c = m.ws ? clients.get(m.ws) : null;
        if (c) c.roomCode = room.code;
      }
    }
  }

  startMatchForRoom(room);
}

function leaveCurrentRoom(
  client: ConnectedClient,
  notifyReason?: string,
  options?: { isDisconnect?: boolean }
): void {
  if (!client.roomCode) return;
  const code = client.roomCode;
  const room = rooms.get(code);
  if (!room) {
    client.roomCode = null;
    return;
  }

  const memberIdx = room.members.findIndex((m) => m.clientId === client.clientId);
  if (memberIdx < 0) {
    client.roomCode = null;
    return;
  }

  // During the 30s Battle Loading / Connection Check window, if internet drops briefly, hold their seat so they can reconnect!
  if (room.status === 'playing' && !room.matchReadyStarted && options?.isDisconnect) {
    room.disconnectedClientIds.add(client.clientId);
    room.readyClientIds.delete(client.clientId);
    broadcastMatchReadyState(room);
    return;
  }

  client.roomCode = null;
  room.members.splice(memberIdx, 1);

  if (room.status === 'playing' || room.status === 'finished') {
    const wasLoadingWindow = room.status === 'playing' && !room.matchReadyStarted;
    clearRoomReadyTimer(room);

    if (wasLoadingWindow) {
      broadcastMatchReadyState(
        room,
        notifyReason ?? `${client.loadout.nick} cancelou antes da partida começar.`
      );
      for (const m of room.members) {
        const otherClient = m.ws ? clients.get(m.ws) : null;
        if (otherClient) otherClient.roomCode = null;
      }
      clearRoomQueueTimer(room);
      clearInvitesForRoom(code, 'cancelled');
      rooms.delete(code);
      broadcastLobbyUpdate();
      return;
    }

    // Active Ranked match abandoned in progress -> apply escalating ranked ban!
    if (room.status === 'playing' && room.matchReadyStarted && room.isRanked) {
      const ban = applyServerRankedAbandon(client.clientId, client.loadout.uid);
      sendMsg(client.ws, { type: 'ranked:ban_status', ban });
    }

    // Active match: notify remaining connected humans
    for (const m of room.members) {
      const otherClient = m.ws ? clients.get(m.ws) : null;
      if (otherClient) otherClient.roomCode = null;
      sendMsg(m.ws, {
        type: 'opponent:left',
        reason: notifyReason ?? `${client.loadout.nick} saiu da partida.`,
      });
    }
    clearRoomQueueTimer(room);
    clearInvitesForRoom(code, 'cancelled');
    rooms.delete(code);
    broadcastLobbyUpdate();
    return;
  }

  // Waiting room: if empty, delete room; otherwise promote new host & stop queue if active
  if (room.members.length === 0) {
    clearRoomQueueTimer(room);
    clearRoomReadyTimer(room);
    clearInvitesForRoom(code, 'cancelled');
    rooms.delete(code);
  } else {
    if (room.inQueue) {
      stopRoomQueue(room, true);
    }
    if (room.hostClientId === client.clientId) {
      room.hostClientId = room.members[0]!.clientId;
    }
    // Re-index slots cleanly per side
    for (const side of ['left', 'right'] as const) {
      const sideMembers = room.members
        .filter((m) => m.side === side)
        .sort((a, b) => a.slotIndex - b.slotIndex);
      sideMembers.forEach((m, idx) => {
        m.slotIndex = idx;
        m.slotId = `${side}_${idx}`;
      });
    }
    broadcastRoomUpdate(room);
  }

  sendMsg(client.ws, { type: 'room:updated', room: null });
  broadcastLobbyUpdate();
}

function handleMessage(client: ConnectedClient, rawData: string): void {
  let msg: ClientWsMessage;
  try {
    msg = JSON.parse(rawData) as ClientWsMessage;
  } catch {
    return;
  }
  if (!msg || typeof msg.type !== 'string') return;

  switch (msg.type) {
    case 'ping': {
      client.alive = true;
      sendMsg(client.ws, { type: 'pong' });
      return;
    }

    case 'lobby:refresh': {
      const onlinePlayers = getOnlinePlayers();
      sendMsg(client.ws, {
        type: 'lobby:update',
        onlineCount: onlinePlayers.length,
        queueCount: totalQueueCount(),
        publicRooms: getPublicRooms(),
        onlinePlayers,
      });
      return;
    }

    case 'hello': {
      if (typeof msg.clientId === 'string' && msg.clientId.length >= 6 && msg.clientId.length <= 64) {
        client.clientId = msg.clientId;
      }
      client.loadout = sanitizeLoadout(msg.loadout);
      client.greeted = true;
      client.alive = true;

      // Keep active waiting room seat loadout in sync when player equips outfits/weapons
      if (client.roomCode) {
        const activeRoom = rooms.get(client.roomCode);
        if (activeRoom && activeRoom.status === 'waiting') {
          const activeSeat = activeRoom.members.find((m) => m.clientId === client.clientId);
          if (activeSeat) {
            activeSeat.loadout = client.loadout;
            broadcastRoomUpdate(activeRoom);
          }
        }
      }

      // Supersede any stale/zombie socket belonging to the exact same clientId (reconnect race)
      for (const [otherWs, otherClient] of Array.from(clients.entries())) {
        if (otherWs === client.ws) continue;
        if (otherClient.clientId === client.clientId) {
          if (otherClient.roomCode && !client.roomCode) {
            client.roomCode = otherClient.roomCode;
            const existingRoom = rooms.get(otherClient.roomCode);
            if (existingRoom) {
              const seat = existingRoom.members.find((m) => m.clientId === client.clientId);
              if (seat) {
                seat.ws = client.ws;
                seat.disconnectedAt = null;
              }
            }
          }
          clients.delete(otherWs);
          try {
            otherWs.terminate();
          } catch {
            // Ignore already-closed stale socket
          }
        }
      }

      // Reconnect gracefully if this player dropped during a 30s battle loading window!
      for (const room of rooms.values()) {
        if (room.status === 'playing' && !room.matchReadyStarted) {
          const seat = room.members.find((m) => m.clientId === client.clientId);
          if (seat) {
            seat.ws = client.ws;
            client.roomCode = room.code;
            room.disconnectedClientIds.delete(client.clientId);
            broadcastMatchReadyState(room);
            break;
          }
        }
      }

      // Update loadout inside current waiting room if any
      if (client.roomCode) {
        const room = rooms.get(client.roomCode);
        if (room && room.status === 'waiting') {
          const member = room.members.find((m) => m.clientId === client.clientId);
          if (member) {
            member.loadout = client.loadout;
            broadcastRoomUpdate(room);
          }
        }
      }

      const onlinePlayers = getOnlinePlayers();
      sendMsg(client.ws, {
        type: 'welcome',
        clientId: client.clientId,
        onlineCount: onlinePlayers.length,
        queueCount: totalQueueCount(),
        publicRooms: getPublicRooms(),
        onlinePlayers,
        chatHistory: globalChatHistory,
        globalLeaderboardBots: liveGlobalRankedBots,
      });

      const activeBan = getActiveRankedBan(client.clientId, client.loadout.uid);
      if (activeBan) {
        sendMsg(client.ws, { type: 'ranked:ban_status', ban: activeBan });
      }
      broadcastLobbyUpdate();
      return;
    }

    case 'match:ready': {
      const targetCode = typeof msg.roomCode === 'string' ? msg.roomCode.toUpperCase() : client.roomCode;
      if (!targetCode) return;
      const room = rooms.get(targetCode);
      if (!room || room.status !== 'playing') return;
      const member = room.members.find((m) => m.clientId === client.clientId);
      if (!member) return;

      member.ws = client.ws;
      client.roomCode = room.code;
      room.disconnectedClientIds.delete(client.clientId);
      room.readyClientIds.add(client.clientId);

      const allReady =
        room.disconnectedClientIds.size === 0 &&
        room.members.every((m) => room.readyClientIds.has(m.clientId));

      if (allReady && !room.matchReadyStarted) {
        clearRoomReadyTimer(room);
        room.matchReadyStarted = true;
      }
      broadcastMatchReadyState(room);
      return;
    }

    case 'room:create': {
      client.loadout = sanitizeLoadout(msg.loadout);
      const arenaId = pickRandomArenaServer();
      const isPublic = Boolean(msg.isPublic);
      const isRanked = Boolean(msg.isRanked);
      const roomKind: 'squad' | 'custom' = msg.roomKind === 'custom' ? 'custom' : 'squad';
      const teamSize = sanitizeTeamSize(msg.teamSize);

      createRoomForClient(client, {
        arenaId,
        isPublic: roomKind === 'custom' ? isPublic : false,
        isRanked: roomKind === 'squad' ? isRanked : false,
        roomKind,
        teamSize,
      });
      return;
    }

    case 'room:update_config': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'waiting' || room.hostClientId !== client.clientId) return;
      if (room.inQueue) stopRoomQueue(room, true);

      if (msg.teamSize !== undefined) {
        const nextSize = sanitizeTeamSize(msg.teamSize);
        const leftCount = room.members.filter((m) => m.side === 'left').length;
        const rightCount = room.members.filter((m) => m.side === 'right').length;
        if (leftCount > nextSize || rightCount > nextSize) {
          sendMsg(client.ws, {
            type: 'error',
            message: `Remova jogadores extras antes de mudar para ${nextSize}x${nextSize}.`,
          });
          return;
        }
        room.teamSize = nextSize;
      }
      if (msg.isPublic !== undefined && room.roomKind === 'custom') {
        room.isPublic = Boolean(msg.isPublic);
      }
      if (msg.isRanked !== undefined && room.roomKind === 'squad') {
        room.isRanked = Boolean(msg.isRanked);
      }

      broadcastRoomUpdate(room);
      broadcastLobbyUpdate();
      return;
    }

    case 'room:join': {
      client.loadout = sanitizeLoadout(msg.loadout);
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase().slice(0, 6) : '';
      const room = rooms.get(code);
      if (!room) {
        sendMsg(client.ws, { type: 'error', message: `Sala "${code}" não encontrada.` });
        return;
      }
      if (room.status !== 'waiting') {
        sendMsg(client.ws, { type: 'error', message: 'Esta partida já começou.' });
        return;
      }
      if (room.members.some((m) => m.clientId === client.clientId)) {
        broadcastRoomUpdate(room);
        return;
      }

      // Determine target side & open slot
      let targetSide: 'left' | 'right' =
        room.roomKind === 'squad'
          ? 'left'
          : msg.preferredSide === 'left' || msg.preferredSide === 'right'
          ? msg.preferredSide
          : room.members.filter((m) => m.side === 'right').length < room.teamSize
          ? 'right'
          : 'left';

      let slotIndex = findNextFreeSlotIndex(room, targetSide);
      if (slotIndex < 0 && room.roomKind === 'custom') {
        targetSide = targetSide === 'left' ? 'right' : 'left';
        slotIndex = findNextFreeSlotIndex(room, targetSide);
      }
      if (slotIndex < 0) {
        sendMsg(client.ws, { type: 'error', message: 'Esta sala já está cheia.' });
        return;
      }

      leaveCurrentRoom(client);
      if (room.inQueue) stopRoomQueue(room, true);

      room.members.push({
        clientId: client.clientId,
        ws: client.ws,
        side: targetSide,
        slotIndex,
        slotId: `${targetSide}_${slotIndex}`,
        loadout: client.loadout,
        disconnectedAt: null,
      });
      client.roomCode = code;

      broadcastRoomUpdate(room);
      broadcastLobbyUpdate();

      // Auto-start 1x1 custom room immediately once opponent joins (preserving fast 1v1 room feel)
      if (room.roomKind === 'custom' && room.teamSize === 1 && room.members.length === 2) {
        startMatchForRoom(room);
      }
      return;
    }

    case 'room:switch_side': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'waiting' || room.roomKind !== 'custom') return;
      const member = room.members.find((m) => m.clientId === client.clientId);
      if (!member) return;
      const desiredSide: 'left' | 'right' = msg.side === 'right' ? 'right' : 'left';
      if (member.side === desiredSide) return;

      const slotIndex = findNextFreeSlotIndex(room, desiredSide);
      if (slotIndex < 0) {
        sendMsg(client.ws, { type: 'error', message: 'Esse time já está completo.' });
        return;
      }

      const oldSide = member.side;
      member.side = desiredSide;
      member.slotIndex = slotIndex;
      member.slotId = `${desiredSide}_${slotIndex}`;

      // Re-index old side
      room.members
        .filter((m) => m.side === oldSide)
        .sort((a, b) => a.slotIndex - b.slotIndex)
        .forEach((m, idx) => {
          m.slotIndex = idx;
          m.slotId = `${oldSide}_${idx}`;
        });

      broadcastRoomUpdate(room);
      broadcastLobbyUpdate();
      return;
    }

    case 'room:kick': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'waiting' || room.hostClientId !== client.clientId) return;
      if (msg.targetClientId === client.clientId) return;

      const targetClient = findClientById(msg.targetClientId);
      if (targetClient && targetClient.roomCode === room.code) {
        leaveCurrentRoom(targetClient);
        sendMsg(targetClient.ws, {
          type: 'error',
          message: 'Você foi removido da sala pelo líder.',
        });
      } else {
        const idx = room.members.findIndex((m) => m.clientId === msg.targetClientId);
        if (idx >= 0) {
          room.members.splice(idx, 1);
          broadcastRoomUpdate(room);
          broadcastLobbyUpdate();
        }
      }
      return;
    }

    case 'room:start_match':
    case 'room:fill_bot': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'waiting') return;
      if (room.hostClientId !== client.clientId) return;

      if (room.inQueue) {
        launchQueueBackfillForRoom(room);
      } else {
        startMatchForRoom(room);
      }
      return;
    }

    case 'room:rejoin': {
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
      const room = rooms.get(code);
      if (!room) return;
      const member = room.members.find((m) => m.clientId === msg.clientId);
      if (member) {
        member.ws = client.ws;
        member.disconnectedAt = null;
        client.clientId = msg.clientId;
        client.roomCode = code;
        if (room.status === 'waiting') {
          broadcastRoomUpdate(room);
        }
      }
      return;
    }

    case 'room:leave': {
      leaveCurrentRoom(client);
      return;
    }

    case 'invite:send': {
      const targetClientId = typeof msg.targetClientId === 'string' ? msg.targetClientId.trim() : '';
      const targetUid = typeof msg.targetUid === 'string' ? msg.targetUid.trim() : '';
      const targetNick = typeof msg.targetNick === 'string' ? msg.targetNick.trim() : '';
      if (!targetClientId && !targetUid && !targetNick) return;
      if (targetClientId && targetClientId === client.clientId) return;

      const targetClient = findClientByInviteTarget(
        { targetClientId, targetUid, targetNick },
        client.clientId
      );
      if (!targetClient) {
        sendMsg(client.ws, {
          type: 'error',
          message: 'Este jogador não está conectado no servidor no momento.',
        });
        return;
      }

      if (targetClient.roomCode) {
        const targetRoom = rooms.get(targetClient.roomCode);
        if (targetRoom && targetRoom.status === 'playing') {
          sendMsg(client.ws, {
            type: 'error',
            message: `${targetClient.loadout.nick} já está em partida.`,
          });
          return;
        }
      }

      let room = client.roomCode ? rooms.get(client.roomCode) : null;
      if (!room || room.status !== 'waiting') {
        const wantCustom = msg.preferredRoomKind === 'custom' || msg.targetSide === 'right';
        room = createRoomForClient(client, {
          arenaId: client.preferredArena,
          isPublic: false,
          isRanked: false,
          roomKind: wantCustom ? 'custom' : 'squad',
          teamSize: wantCustom ? 1 : 2,
        });
      }

      // If host is in a 1x1 squad room and invites a friend, auto-expand to 2x2 squad so there's a free slot
      if (room.roomKind === 'squad' && room.teamSize === 1 && room.hostClientId === client.clientId) {
        room.teamSize = 2;
        broadcastRoomUpdate(room);
      }

      if (room.members.some((m) => m.clientId === targetClient.clientId)) {
        sendMsg(client.ws, {
          type: 'error',
          message: `${targetClient.loadout.nick} já está na sua sala.`,
        });
        return;
      }

      let targetSide: 'left' | 'right' =
        room.roomKind === 'squad'
          ? 'left'
          : msg.targetSide === 'left'
          ? 'left'
          : 'right';

      if (findNextFreeSlotIndex(room, targetSide) < 0 && room.roomKind === 'custom') {
        const altSide: 'left' | 'right' = targetSide === 'left' ? 'right' : 'left';
        if (findNextFreeSlotIndex(room, altSide) >= 0) {
          targetSide = altSide;
        }
      }

      if (findNextFreeSlotIndex(room, targetSide) < 0) {
        sendMsg(client.ws, { type: 'error', message: 'A sala já está cheia. Aumente o formato (2x2) para convidar mais amigos.' });
        return;
      }

      // Avoid duplicate active invite from same room to same target
      for (const existing of pendingInvites.values()) {
        if (existing.roomCode === room.code && existing.toClientId === targetClient.clientId) {
          sendMsg(client.ws, {
            type: 'error',
            message: `Convite já enviado para ${targetClient.loadout.nick}. Aguarde a resposta.`,
          });
          return;
        }
      }

      const inviteId = `inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const expiresAt = Date.now() + INVITE_DURATION_SEC * 1000;

      const timer = setTimeout(() => {
        const inv = pendingInvites.get(inviteId);
        if (!inv) return;
        pendingInvites.delete(inviteId);
        const sender = findClientById(inv.fromClientId);
        const receiver = findClientById(inv.toClientId);
        sendMsg(sender?.ws ?? null, {
          type: 'invite:cleared',
          inviteId,
          reason: 'expired',
          message: `Convite para ${receiver?.loadout.nick ?? 'jogador'} expirou (${INVITE_DURATION_SEC}s).`,
        });
        sendMsg(receiver?.ws ?? null, {
          type: 'invite:cleared',
          inviteId,
          reason: 'expired',
        });
      }, INVITE_DURATION_SEC * 1000);

      const serverInvite: ServerInvite = {
        inviteId,
        roomCode: room.code,
        roomKind: room.roomKind,
        isRanked: room.isRanked,
        teamSize: room.teamSize,
        arenaId: room.arenaId,
        targetSide,
        fromClientId: client.clientId,
        toClientId: targetClient.clientId,
        expiresAt,
        timer,
      };
      pendingInvites.set(inviteId, serverInvite);

      const pendingPayload: PendingInviteInfo = {
        inviteId,
        roomCode: room.code,
        roomKind: room.roomKind,
        isRanked: room.isRanked,
        teamSize: room.teamSize,
        arenaId: room.arenaId,
        targetSide,
        fromClientId: client.clientId,
        fromLoadout: client.loadout,
        expiresAt,
        durationSec: INVITE_DURATION_SEC,
      };

      sendMsg(targetClient.ws, { type: 'invite:received', invite: pendingPayload });
      sendMsg(client.ws, {
        type: 'invite:sent',
        invite: {
          inviteId,
          targetClientId: targetClient.clientId,
          targetNick: targetClient.loadout.nick,
          expiresAt,
          durationSec: INVITE_DURATION_SEC,
        },
      });
      return;
    }

    case 'invite:respond': {
      const inv = pendingInvites.get(msg.inviteId);
      if (!inv || inv.toClientId !== client.clientId) return;

      clearTimeout(inv.timer);
      pendingInvites.delete(inv.inviteId);

      const sender = findClientById(inv.fromClientId);
      if (msg.loadout) {
        client.loadout = sanitizeLoadout(msg.loadout);
      }

      if (!msg.accept) {
        sendMsg(client.ws, {
          type: 'invite:cleared',
          inviteId: inv.inviteId,
          reason: 'declined',
        });
        sendMsg(sender?.ws ?? null, {
          type: 'invite:cleared',
          inviteId: inv.inviteId,
          reason: 'declined',
          message: `${client.loadout.nick} recusou o convite.`,
        });
        return;
      }

      const room = rooms.get(inv.roomCode);
      if (!room || room.status !== 'waiting') {
        sendMsg(client.ws, {
          type: 'invite:cleared',
          inviteId: inv.inviteId,
          reason: 'expired',
        });
        sendMsg(client.ws, {
          type: 'error',
          message: 'A sala não está mais disponível.',
        });
        return;
      }

      let side = inv.targetSide;
      let slotIndex = findNextFreeSlotIndex(room, side);
      if (slotIndex < 0 && room.roomKind === 'custom') {
        side = side === 'left' ? 'right' : 'left';
        slotIndex = findNextFreeSlotIndex(room, side);
      }
      if (slotIndex < 0) {
        sendMsg(client.ws, {
          type: 'invite:cleared',
          inviteId: inv.inviteId,
          reason: 'cancelled',
        });
        sendMsg(client.ws, {
          type: 'error',
          message: 'A sala já ficou cheia.',
        });
        return;
      }

      leaveCurrentRoom(client);
      if (room.inQueue) stopRoomQueue(room, true);

      room.members.push({
        clientId: client.clientId,
        ws: client.ws,
        side,
        slotIndex,
        slotId: `${side}_${slotIndex}`,
        loadout: client.loadout,
        disconnectedAt: null,
      });
      client.roomCode = room.code;

      sendMsg(client.ws, {
        type: 'invite:cleared',
        inviteId: inv.inviteId,
        reason: 'accepted',
      });
      sendMsg(sender?.ws ?? null, {
        type: 'invite:cleared',
        inviteId: inv.inviteId,
        reason: 'accepted',
        message: `${client.loadout.nick} entrou na sua sala!`,
      });

      broadcastRoomUpdate(room);
      broadcastLobbyUpdate();
      return;
    }

    case 'queue:join': {
      client.loadout = sanitizeLoadout(msg.loadout);
      const arenaId = pickRandomArenaServer();
      const isRanked = Boolean(msg.isRanked);
      const teamSize = sanitizeTeamSize(msg.teamSize);
      client.preferredArena = arenaId;

      if (isRanked) {
        const selfBan = getActiveRankedBan(client.clientId, client.loadout.uid);
        if (selfBan) {
          const remainSec = Math.max(1, Math.ceil((selfBan.banUntilMs - Date.now()) / 1000));
          const mins = Math.floor(remainSec / 60);
          const secs = remainSec % 60;
          sendMsg(client.ws, { type: 'ranked:ban_status', ban: selfBan });
          sendMsg(client.ws, {
            type: 'error',
            message: `Você está punido por abandono na Ranqueada. Aguarde ${mins}m ${String(secs).padStart(2, '0')}s.`,
          });
          return;
        }
      }

      let room = client.roomCode ? rooms.get(client.roomCode) : null;
      if (room && room.status === 'waiting' && room.roomKind === 'squad') {
        if (room.hostClientId !== client.clientId) {
          sendMsg(client.ws, {
            type: 'error',
            message: 'Apenas o líder do grupo pode iniciar a busca.',
          });
          return;
        }
        if (room.members.length > teamSize) {
          sendMsg(client.ws, {
            type: 'error',
            message: `Seu grupo tem ${room.members.length} jogadores. Selecione ${room.members.length}x${room.members.length} ou maior.`,
          });
          return;
        }
        room.arenaId = arenaId;
        room.isRanked = isRanked;
        room.teamSize = teamSize;
        const selfMember = room.members.find((m) => m.clientId === client.clientId);
        if (selfMember) selfMember.loadout = client.loadout;
      } else {
        room = createRoomForClient(client, {
          arenaId,
          isPublic: false,
          isRanked,
          roomKind: 'squad',
          teamSize,
        });
      }

      clearRoomQueueTimer(room);
      room.inQueue = true;

      // Try pairing with real waiting players first!
      const matchedReal = tryMatchmaking(isRanked, teamSize);
      if (matchedReal || !rooms.has(room.code) || !room.inQueue) {
        return;
      }

      // Broadcast queue countdown to all squad members
      for (const m of room.members) {
        sendMsg(m.ws, {
          type: 'queue:status',
          inQueue: true,
          isRanked,
          teamSize,
          queueCount: totalQueueCount(),
          botFillSeconds: BOT_BACKFILL_DELAY_SEC,
        });
      }
      broadcastRoomUpdate(room, BOT_BACKFILL_DELAY_SEC);
      broadcastLobbyUpdate();

      const targetRoomCode = room.code;
      room.queueTimer = setTimeout(() => {
        const current = rooms.get(targetRoomCode);
        if (!current || !current.inQueue || current.status !== 'waiting') return;
        launchQueueBackfillForRoom(current);
      }, BOT_BACKFILL_DELAY_SEC * 1000);
      return;
    }

    case 'queue:leave': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'waiting') return;
      stopRoomQueue(room, true);
      return;
    }

    case 'aim:update': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'playing') return;
      const activeParticipant = room.participants.find((p) => p.slotId === room.activeSlotId);
      if (!activeParticipant) return;
      if (activeParticipant.clientId !== client.clientId) return;

      const angleDeg = Math.max(-15, Math.min(195, Math.round(Number(msg.angleDeg) || 35)));
      const powerPct = Math.max(0, Math.min(100, Math.round(Number(msg.powerPct) || 0)));
      const posX =
        typeof msg.posX === 'number' && Number.isFinite(msg.posX)
          ? Math.max(110, Math.min(2800, Math.round(msg.posX)))
          : undefined;
      const energy =
        typeof msg.energy === 'number' && Number.isFinite(msg.energy)
          ? Math.max(0, Math.min(100, Math.round(msg.energy)))
          : undefined;
      const powers = msg.powers
        ? {
            freeze: Boolean(msg.powers.freeze),
            doubleShot: Boolean(msg.powers.doubleShot),
            tripleShot: Boolean(msg.powers.tripleShot),
            paperPlane: Boolean(msg.powers.paperPlane),
          }
        : undefined;
      const instantPower =
        msg.instantPower === 'shield' || msg.instantPower === 'invisible'
          ? msg.instantPower
          : undefined;

      for (const m of room.members) {
        if (m.clientId === client.clientId) continue;
        sendMsg(m.ws, {
          type: 'aim:remote',
          aim: {
            side: activeParticipant.side,
            slotId: activeParticipant.slotId,
            active: Boolean(msg.active),
            angleDeg,
            powerPct,
            posX,
            energy,
            powers,
            instantPower,
          },
        });
      }
      return;
    }

    case 'shot:fire': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'playing') return;
      if (room.shotSeq > room.lastResolvedSeq) return;

      const activeParticipant = room.participants.find((p) => p.slotId === room.activeSlotId);
      if (!activeParticipant) return;

      const isAuthorized =
        activeParticipant.clientId === client.clientId ||
        (activeParticipant.isBot && room.botControllerClientId === client.clientId);
      if (!isAuthorized) return;

      const angleDeg = Math.max(-15, Math.min(195, Math.round(Number(msg.angleDeg) || 40)));
      const powerPct = Math.max(10, Math.min(100, Math.round(Number(msg.powerPct) || 50)));
      const powers = msg.powers
        ? {
            freeze: Boolean(msg.powers.freeze),
            doubleShot: Boolean(msg.powers.doubleShot),
            tripleShot: Boolean(msg.powers.tripleShot),
            paperPlane: Boolean(msg.powers.paperPlane),
          }
        : undefined;
      room.shotSeq += 1;
      const nextWind = rollWind();
      room.wind = nextWind;

      const payload: ServerWsMessage = {
        type: 'shot:broadcast',
        shot: {
          roomCode: room.code,
          shotSeq: room.shotSeq,
          side: activeParticipant.side,
          slotId: activeParticipant.slotId,
          angleDeg,
          powerPct,
          nextWind,
          powers,
        },
      };
      for (const m of room.members) {
        sendMsg(m.ws, payload);
      }
      return;
    }

    case 'turn:resolved': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status !== 'playing') return;

      const isTimeoutPass = Boolean(msg.timedOut);
      if (isTimeoutPass) {
        if (room.shotSeq > room.lastResolvedSeq) return;
      } else if (msg.shotSeq !== room.shotSeq || room.lastResolvedSeq >= msg.shotSeq) {
        return;
      }

      const activeParticipant = room.participants.find((p) => p.slotId === room.activeSlotId);
      if (!activeParticipant) return;
      const isAuthorized =
        activeParticipant.clientId === client.clientId ||
        (activeParticipant.isBot && room.botControllerClientId === client.clientId);
      if (!isAuthorized) return;

      if (isTimeoutPass) {
        room.shotSeq += 1;
        room.lastResolvedSeq = room.shotSeq;
        room.wind = rollWind();
      } else {
        room.lastResolvedSeq = msg.shotSeq;
      }

      const leftHp = Math.max(0, Math.min(999, Math.round(Number(msg.leftHp) || 0)));
      const rightHp = Math.max(0, Math.min(999, Math.round(Number(msg.rightHp) || 0)));
      const isFinishHim = Boolean(msg.isFinishHim);
      const matchWinner =
        msg.matchWinner === 'left' || msg.matchWinner === 'right' ? msg.matchWinner : null;
      const nextTurn: 'left' | 'right' =
        msg.nextTurn === 'left' || msg.nextTurn === 'right'
          ? msg.nextTurn
          : room.activeTurn === 'left'
          ? 'right'
          : 'left';
      const nextSlotId =
        typeof msg.nextSlotId === 'string' &&
        room.participants.some((p) => p.slotId === msg.nextSlotId)
          ? msg.nextSlotId
          : `${nextTurn}_0`;

      const hpBySlot: Record<string, number> = {};
      if (msg.hpBySlot && typeof msg.hpBySlot === 'object') {
        for (const p of room.participants) {
          const val = Number(msg.hpBySlot[p.slotId]);
          hpBySlot[p.slotId] = Number.isFinite(val) ? Math.max(0, Math.min(999, Math.round(val))) : 100;
        }
      } else {
        hpBySlot['left_0'] = leftHp;
        hpBySlot['right_0'] = rightHp;
      }

      const energyBySlot: Record<string, number> | undefined =
        msg.energyBySlot && typeof msg.energyBySlot === 'object' ? {} : undefined;
      if (energyBySlot && msg.energyBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.energyBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            energyBySlot[p.slotId] = Math.max(0, Math.min(100, Math.round(val)));
          }
        }
      }

      const frozenBySlot: Record<string, number> | undefined =
        msg.frozenBySlot && typeof msg.frozenBySlot === 'object' ? {} : undefined;
      if (frozenBySlot && msg.frozenBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.frozenBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            frozenBySlot[p.slotId] = Math.max(0, Math.min(5, Math.round(val)));
          }
        }
      }

      const shieldHpBySlot: Record<string, number> | undefined =
        msg.shieldHpBySlot && typeof msg.shieldHpBySlot === 'object' ? {} : undefined;
      if (shieldHpBySlot && msg.shieldHpBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.shieldHpBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            shieldHpBySlot[p.slotId] = Math.max(0, Math.min(500, Math.round(val)));
          }
        }
      }

      const shieldTurnsBySlot: Record<string, number> | undefined =
        msg.shieldTurnsBySlot && typeof msg.shieldTurnsBySlot === 'object' ? {} : undefined;
      if (shieldTurnsBySlot && msg.shieldTurnsBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.shieldTurnsBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            shieldTurnsBySlot[p.slotId] = Math.max(0, Math.min(4, Math.round(val)));
          }
        }
      }

      const shieldCooldownBySlot: Record<string, number> | undefined =
        msg.shieldCooldownBySlot && typeof msg.shieldCooldownBySlot === 'object' ? {} : undefined;
      if (shieldCooldownBySlot && msg.shieldCooldownBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.shieldCooldownBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            shieldCooldownBySlot[p.slotId] = Math.max(0, Math.min(4, Math.round(val)));
          }
        }
      }

      const invisibleTurnsBySlot: Record<string, number> | undefined =
        msg.invisibleTurnsBySlot && typeof msg.invisibleTurnsBySlot === 'object' ? {} : undefined;
      if (invisibleTurnsBySlot && msg.invisibleTurnsBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.invisibleTurnsBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            invisibleTurnsBySlot[p.slotId] = Math.max(0, Math.min(4, Math.round(val)));
          }
        }
      }

      const posXBySlot: Record<string, number> | undefined =
        msg.posXBySlot && typeof msg.posXBySlot === 'object' ? {} : undefined;
      if (posXBySlot && msg.posXBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.posXBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            posXBySlot[p.slotId] = Math.max(110, Math.min(2800, Math.round(val)));
          }
        }
      }

      const delayBySlot: Record<string, number> | undefined =
        msg.delayBySlot && typeof msg.delayBySlot === 'object' ? {} : undefined;
      if (delayBySlot && msg.delayBySlot) {
        for (const p of room.participants) {
          const val = Number(msg.delayBySlot[p.slotId]);
          if (Number.isFinite(val)) {
            delayBySlot[p.slotId] = Math.max(0, Math.min(2000, Math.round(val)));
          }
        }
      }

      const turnStolen = Boolean(msg.turnStolen);

      const deadSlots = Array.isArray(msg.deadSlots)
        ? msg.deadSlots.filter((s): s is string => typeof s === 'string')
        : [];
      const dizzySlotId = typeof msg.dizzySlotId === 'string' ? msg.dizzySlotId : null;

      room.activeTurn = nextTurn;
      room.activeSlotId = nextSlotId;
      if (matchWinner) {
        room.status = 'finished';
        if (room.isRanked) {
          for (const m of room.members) {
            decayServerRankedAbandon(m.clientId, m.loadout.uid);
          }
        }
      }

      const syncPayload: ServerWsMessage = {
        type: 'turn:sync',
        sync: {
          roomCode: room.code,
          shotSeq: room.lastResolvedSeq,
          leftHp,
          rightHp,
          hpBySlot,
          deadSlots,
          dizzySlotId,
          isFinishHim,
          activeTurn: room.activeTurn,
          activeSlotId: room.activeSlotId,
          wind: room.wind,
          matchWinner,
          energyBySlot,
          frozenBySlot,
          shieldHpBySlot,
          shieldTurnsBySlot,
          shieldCooldownBySlot,
          invisibleTurnsBySlot,
          posXBySlot,
          delayBySlot,
          turnStolen,
          timedOut: isTimeoutPass,
        },
      };
      for (const m of room.members) {
        sendMsg(m.ws, syncPayload);
      }
      return;
    }

    case 'emote:send': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room) return;
      const member = room.members.find((m) => m.clientId === client.clientId);
      if (!member) return;
      const now = Date.now();
      const prevTs = lastEmoteSentAt.get(client.clientId) ?? 0;
      if (now - prevTs < MATCH_EMOTE_COOLDOWN_MS) return;

      const text = msg.emote ? EMOTE_TEXT[msg.emote] : undefined;
      const emojiId = sanitizeEmojiId(msg.emojiId);
      if (!text && !emojiId) return;
      const bubbleId = sanitizeBubbleId(msg.bubbleId);

      lastEmoteSentAt.set(client.clientId, now);
      const payload: ServerWsMessage = {
        type: 'emote:broadcast',
        payload: {
          side: member.side,
          slotId: member.slotId,
          emote: msg.emote,
          text,
          emojiId,
          bubbleId,
        },
      };
      for (const m of room.members) {
        sendMsg(m.ws, payload);
      }
      return;
    }

    case 'match_chat:send': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room) return;
      const member = room.members.find((m) => m.clientId === client.clientId);
      if (!member) return;
      const now = Date.now();
      const prevTs = lastMatchChatSentAt.get(client.clientId) ?? 0;
      if (now - prevTs < MATCH_CHAT_COOLDOWN_MS) return;

      const rawText = typeof msg.text === 'string' ? msg.text : '';
      const cleaned = rawText
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);
      const emojiId = sanitizeEmojiId(msg.emojiId);
      if (!cleaned && !emojiId) return;
      const bubbleId = sanitizeBubbleId(msg.bubbleId);

      lastMatchChatSentAt.set(client.clientId, now);
      const chatMsg: MatchChatMessage = {
        id: `mchat_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        clientId: client.clientId,
        side: member.side,
        slotId: member.slotId,
        nick: client.loadout.nick,
        text: cleaned,
        emojiId,
        bubbleId,
        timestamp: now,
      };
      const out: ServerWsMessage = {
        type: 'match_chat:message',
        message: chatMsg,
      };
      for (const m of room.members) {
        sendMsg(m.ws, out);
      }
      return;
    }

    case 'chat:send': {
      const now = Date.now();
      const prevTs = lastChatSentAt.get(client.clientId) ?? 0;
      if (now - prevTs < GLOBAL_CHAT_COOLDOWN_MS) {
        sendMsg(client.ws, {
          type: 'error',
          message: 'Aguarde um instante antes de enviar outra mensagem.',
        });
        return;
      }
      const rawText = typeof msg.text === 'string' ? msg.text : '';
      const cleaned = rawText
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 140);
      if (!cleaned) return;

      lastChatSentAt.set(client.clientId, now);
      const chatMsg: GlobalChatMessage = {
        id: `chat_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        clientId: client.clientId,
        uid: client.loadout.uid,
        nick: client.loadout.nick,
        level: client.loadout.level,
        rankPoints: client.loadout.rankPoints,
        vipLevel: client.loadout.vipLevel ?? 0,
        selectedCharacter: client.loadout.characterId,
        selectedWeapon: client.loadout.weaponKind,
        selectedWeaponSkin: client.loadout.weaponSkin,
        selectedPet: client.loadout.selectedPet,
        selectedFrame: client.loadout.selectedFrame,
        selectedTitle: client.loadout.selectedTitle,
        text: cleaned,
        timestamp: now,
      };
      globalChatHistory.push(chatMsg);
      if (globalChatHistory.length > MAX_GLOBAL_CHAT_HISTORY) {
        globalChatHistory.splice(0, globalChatHistory.length - MAX_GLOBAL_CHAT_HISTORY);
      }
      const broadcastPayload: ServerWsMessage = {
        type: 'chat:message',
        message: chatMsg,
      };
      for (const c of clients.values()) {
        sendMsg(c.ws, broadcastPayload);
      }
      return;
    }

    case 'chat:gacha_drop': {
      const rarity =
        msg.rarity === 'diamond'
          ? 'diamond'
          : msg.rarity === 'gold'
          ? 'gold'
          : msg.rarity === 'mythic'
          ? 'mythic'
          : msg.rarity === 'legendary'
          ? 'legendary'
          : null;
      if (!rarity) return;
      const itemType = msg.itemType === 'pet' ? 'pet' : 'weapon';
      const itemName = String(msg.itemName ?? '')
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .trim()
        .slice(0, 60);
      if (!itemName) return;

      const now = Date.now();
      const chatMsg: GlobalChatMessage = {
        id: `drop_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        clientId: client.clientId,
        uid: client.loadout.uid,
        nick: client.loadout.nick,
        level: client.loadout.level,
        rankPoints: client.loadout.rankPoints,
        vipLevel: client.loadout.vipLevel ?? 0,
        selectedCharacter: client.loadout.characterId,
        selectedWeapon: client.loadout.weaponKind,
        selectedWeaponSkin:
          rarity === 'diamond'
            ? 'diamond'
            : rarity === 'gold'
            ? 'gold'
            : itemType === 'weapon'
            ? 'default'
            : client.loadout.weaponSkin,
        selectedPet: client.loadout.selectedPet,
        selectedFrame: client.loadout.selectedFrame,
        selectedTitle: client.loadout.selectedTitle,
        text: formatRareDropChatBody(rarity, itemType, itemName),
        timestamp: now,
        announcementKind:
          rarity === 'diamond'
            ? 'weapon_diamond'
            : rarity === 'gold'
            ? 'weapon_gold'
            : rarity === 'mythic'
            ? 'gacha_mythic'
            : 'gacha_legendary',
        announcementItemName: itemName,
        announcementItemType: itemType,
      };
      globalChatHistory.push(chatMsg);
      if (globalChatHistory.length > MAX_GLOBAL_CHAT_HISTORY) {
        globalChatHistory.splice(0, globalChatHistory.length - MAX_GLOBAL_CHAT_HISTORY);
      }
      const broadcastPayload: ServerWsMessage = {
        type: 'chat:message',
        message: chatMsg,
      };
      for (const c of clients.values()) {
        sendMsg(c.ws, broadcastPayload);
      }
      return;
    }

    case 'match:rematch': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room) return;
      const member = room.members.find((m) => m.clientId === client.clientId);
      if (!member) return;

      room.rematchVotes.add(client.clientId);
      const needed = Math.max(2, room.members.length);
      if (room.rematchVotes.size >= needed) {
        startMatchForRoom(room);
      } else {
        for (const m of room.members) {
          sendMsg(m.ws, {
            type: 'rematch:status',
            votes: room.rematchVotes.size,
            needed,
            opponentVoted: room.rematchVotes.size > (room.rematchVotes.has(m.clientId) ? 1 : 0),
          });
        }
      }
      return;
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  const ALLOWED_APK_ORIGINS = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
  ]);
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_APK_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      online: clients.size,
      rooms: rooms.size,
      queue: totalQueueCount(),
    });
  });

  registerPaymentRoutes(app);

  wss.on('connection', (ws) => {
    const client: ConnectedClient = {
      ws,
      clientId: `anon_${Math.random().toString(36).slice(2, 10)}`,
      loadout: sanitizeLoadout(undefined),
      roomCode: null,
      preferredArena: 'vale_verde',
      alive: true,
      greeted: false,
    };
    clients.set(ws, client);

    ws.on('pong', () => {
      client.alive = true;
    });

    ws.on('message', (data) => {
      client.alive = true;
      const str = typeof data === 'string' ? data : data.toString('utf8');
      if (str.length > 8192) return;
      handleMessage(client, str);
    });

    ws.on('close', () => {
      const wasTracked = clients.delete(ws);
      if (!wasTracked) return;

      // If the same clientId already reconnected on a fresh socket, do not tear down their room or invites
      const hasReplacement = Array.from(clients.values()).some(
        (c) => c.clientId === client.clientId && c.ws.readyState === WebSocket.OPEN
      );
      if (hasReplacement) {
        broadcastLobbyUpdate();
        return;
      }

      lastChatSentAt.delete(client.clientId);
      lastMatchChatSentAt.delete(client.clientId);
      lastEmoteSentAt.delete(client.clientId);

      // Clear any pending invites involving this client
      for (const [id, inv] of pendingInvites.entries()) {
        if (inv.fromClientId === client.clientId || inv.toClientId === client.clientId) {
          clearTimeout(inv.timer);
          pendingInvites.delete(id);
          const otherId =
            inv.fromClientId === client.clientId ? inv.toClientId : inv.fromClientId;
          const other = findClientById(otherId);
          sendMsg(other?.ws ?? null, {
            type: 'invite:cleared',
            inviteId: id,
            reason: 'cancelled',
          });
        }
      }

      leaveCurrentRoom(client, `${client.loadout.nick} desconectou.`, { isDisconnect: true });
      broadcastLobbyUpdate();
    });

    ws.on('error', () => {
      // Handled by close event
    });
  });

  const heartbeat = setInterval(() => {
    for (const [ws, client] of clients.entries()) {
      if (!client.alive) {
        ws.terminate();
        continue;
      }
      client.alive = false;
      ws.ping();
    }
  }, 25000);

  const leaderboardTicker = setInterval(() => {
    const now = Date.now();
    liveGlobalRankedBots = stepLiveRankedBots(liveGlobalRankedBots, now);
    liveGlobalRankedUpdatedAt = now;
    if (clients.size === 0) return;
    const payload: ServerWsMessage = {
      type: 'leaderboard:update',
      bots: liveGlobalRankedBots,
      updatedAt: liveGlobalRankedUpdatedAt,
    };
    const serialized = JSON.stringify(payload);
    for (const c of clients.values()) {
      if (c.ws.readyState === WebSocket.OPEN) {
        try {
          c.ws.send(serialized);
        } catch {
          // Ignore transient write errors
        }
      }
    }
  }, 9000);

  server.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(leaderboardTicker);
  });

  // Serve static assets with immutable caching so reloads never re-burst the proxy
  app.use(
    '/assets',
    express.static(path.resolve(__dirname, 'public/assets'), {
      maxAge: '7d',
      immutable: true,
    })
  );
  const srcAssetsStatic = express.static(path.resolve(__dirname, 'src/assets'), {
    maxAge: '7d',
    immutable: true,
  });
  app.use('/src/assets', (req, res, next) => {
    if (Object.keys(req.query).length > 0) {
      next();
      return;
    }
    srcAssetsStatic(req, res, next);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    // Lightweight on-the-fly gzip for compressible text bundles in production (cuts transfer ~70%)
    const compressibleExt = /\.(?:js|mjs|css|html|json|svg|webmanifest)$/i;
    app.use((req, res, next) => {
      if (
        (req.method !== 'GET' && req.method !== 'HEAD') ||
        !compressibleExt.test(req.path) ||
        !(req.headers['accept-encoding'] || '').includes('gzip')
      ) {
        next();
        return;
      }
      const rel = path.normalize(req.path).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.resolve(distPath, rel.replace(/^[/\\]+/, ''));
      if (!fullPath.startsWith(distPath + path.sep)) {
        next();
        return;
      }
      fs.stat(fullPath, (err, stat) => {
        if (err || !stat.isFile() || stat.size < 1024) {
          next();
          return;
        }
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        const isNoCacheShell =
          req.path === '/' ||
          req.path === '/sw.js' ||
          req.path === '/manifest.webmanifest' ||
          req.path.endsWith('.html');
        if (req.path.startsWith('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (isNoCacheShell) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
        const ext = path.extname(fullPath).toLowerCase();
        const mime =
          ext === '.js' || ext === '.mjs'
            ? 'application/javascript; charset=utf-8'
            : ext === '.css'
            ? 'text/css; charset=utf-8'
            : ext === '.html'
            ? 'text/html; charset=utf-8'
            : ext === '.svg'
            ? 'image/svg+xml'
            : 'application/json; charset=utf-8';
        res.setHeader('Content-Type', mime);
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        fs.createReadStream(fullPath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
      });
    });
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), { maxAge: '1y', immutable: true })
    );
    app.use(
      express.static(distPath, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (base === 'index.html' || base === 'sw.js' || base === 'manifest.webmanifest' || base.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Randomized fake bot rare-drop announcements (Gold weapons, Legendary/Mythic weapons & pets)
  const scheduleNextBotDrop = (initial = false) => {
    const delayMs = initial
      ? 18_000 + Math.floor(Math.random() * 14_000)
      : 38_000 + Math.floor(Math.random() * 52_000);
    setTimeout(() => {
      if (clients.size > 0) {
        const botMsg = generateBotRareDropChatMessage(Date.now(), liveGlobalRankedBots);
        globalChatHistory.push(botMsg);
        if (globalChatHistory.length > MAX_GLOBAL_CHAT_HISTORY) {
          globalChatHistory.splice(0, globalChatHistory.length - MAX_GLOBAL_CHAT_HISTORY);
        }
        const broadcastPayload: ServerWsMessage = {
          type: 'chat:message',
          message: botMsg,
        };
        for (const c of clients.values()) {
          sendMsg(c.ws, broadcastPayload);
        }
      }
      scheduleNextBotDrop(false);
    }, delayMs);
  };
  scheduleNextBotDrop(true);

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Arremesso -W server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
