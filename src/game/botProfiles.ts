import type {
  BotProfile,
  CharacterAttributes,
  CharacterId,
  DeathEffectId,
  EarringId,
  EyeStyleId,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  PetId,
  PetPendantId,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  PublicPlayerProfile,
  TitleId,
  WeaponKind,
  WeaponSkinId,
} from './types';

export interface VirtualBotIdentity {
  nick: string;
  characterId: CharacterId;
  baseLevel: number;
  baseRankPoints: number;
  vipChance: number;
  baseVip: number;
  archetype: 'casual' | 'competitive' | 'veteran' | 'legend';
}

// 44 natural, mixed Brazilian & international English player handles (varied casing, styles, zero repetitive suffix templates)
export const VIRTUAL_BOT_ROSTER: readonly VirtualBotIdentity[] = [
  // Feminino (22)
  { nick: 'Becca', characterId: 'feminino', baseLevel: 14, baseRankPoints: 1240, vipChance: 0.45, baseVip: 2, archetype: 'competitive' },
  { nick: 'Dudaa', characterId: 'feminino', baseLevel: 9, baseRankPoints: 720, vipChance: 0.25, baseVip: 1, archetype: 'casual' },
  { nick: 'Skyline', characterId: 'feminino', baseLevel: 26, baseRankPoints: 2380, vipChance: 0.65, baseVip: 4, archetype: 'veteran' },
  { nick: 'GabiOliveira', characterId: 'feminino', baseLevel: 18, baseRankPoints: 1580, vipChance: 0.4, baseVip: 2, archetype: 'competitive' },
  { nick: 'MistyRain', characterId: 'feminino', baseLevel: 12, baseRankPoints: 980, vipChance: 0.3, baseVip: 1, archetype: 'casual' },
  { nick: 'TatiNha', characterId: 'feminino', baseLevel: 22, baseRankPoints: 1960, vipChance: 0.55, baseVip: 3, archetype: 'competitive' },
  { nick: 'VelvetVex', characterId: 'feminino', baseLevel: 31, baseRankPoints: 2890, vipChance: 0.72, baseVip: 6, archetype: 'veteran' },
  { nick: 'LeticiaS', characterId: 'feminino', baseLevel: 16, baseRankPoints: 1390, vipChance: 0.4, baseVip: 2, archetype: 'competitive' },
  { nick: 'Juh_', characterId: 'feminino', baseLevel: 11, baseRankPoints: 860, vipChance: 0.25, baseVip: 1, archetype: 'casual' },
  { nick: 'AmberFox', characterId: 'feminino', baseLevel: 28, baseRankPoints: 2640, vipChance: 0.68, baseVip: 5, archetype: 'veteran' },
  { nick: 'IsaCosta', characterId: 'feminino', baseLevel: 15, baseRankPoints: 1310, vipChance: 0.38, baseVip: 2, archetype: 'competitive' },
  { nick: 'NovaBloom', characterId: 'feminino', baseLevel: 36, baseRankPoints: 3320, vipChance: 0.85, baseVip: 8, archetype: 'legend' },
  { nick: 'CamiM', characterId: 'feminino', baseLevel: 8, baseRankPoints: 540, vipChance: 0.18, baseVip: 0, archetype: 'casual' },
  { nick: 'YasRocha', characterId: 'feminino', baseLevel: 24, baseRankPoints: 2150, vipChance: 0.58, baseVip: 4, archetype: 'veteran' },
  { nick: 'clairebear', characterId: 'feminino', baseLevel: 19, baseRankPoints: 1680, vipChance: 0.44, baseVip: 3, archetype: 'competitive' },
  { nick: 'Mandinha23', characterId: 'feminino', baseLevel: 10, baseRankPoints: 790, vipChance: 0.22, baseVip: 1, archetype: 'casual' },
  { nick: 'PixelPeony', characterId: 'feminino', baseLevel: 21, baseRankPoints: 1840, vipChance: 0.5, baseVip: 3, archetype: 'competitive' },
  { nick: 'HelenaR', characterId: 'feminino', baseLevel: 34, baseRankPoints: 3180, vipChance: 0.8, baseVip: 7, archetype: 'legend' },
  { nick: 'LuluB', characterId: 'feminino', baseLevel: 13, baseRankPoints: 1120, vipChance: 0.32, baseVip: 1, archetype: 'casual' },
  { nick: 'BabiReis', characterId: 'feminino', baseLevel: 29, baseRankPoints: 2740, vipChance: 0.7, baseVip: 5, archetype: 'veteran' },
  { nick: 'HannahK', characterId: 'feminino', baseLevel: 7, baseRankPoints: 460, vipChance: 0.15, baseVip: 0, archetype: 'casual' },
  { nick: 'Feh_2004', characterId: 'feminino', baseLevel: 17, baseRankPoints: 1490, vipChance: 0.42, baseVip: 2, archetype: 'competitive' },

  // Masculino (22)
  { nick: 'LucaoZ', characterId: 'masculino', baseLevel: 30, baseRankPoints: 2940, vipChance: 0.74, baseVip: 6, archetype: 'veteran' },
  { nick: 'DriftKing', characterId: 'masculino', baseLevel: 27, baseRankPoints: 2560, vipChance: 0.66, baseVip: 5, archetype: 'veteran' },
  { nick: 'Vitinho', characterId: 'masculino', baseLevel: 20, baseRankPoints: 1790, vipChance: 0.48, baseVip: 3, archetype: 'competitive' },
  { nick: 'KauanLima', characterId: 'masculino', baseLevel: 14, baseRankPoints: 1160, vipChance: 0.35, baseVip: 1, archetype: 'casual' },
  { nick: 'ColdBrew', characterId: 'masculino', baseLevel: 12, baseRankPoints: 940, vipChance: 0.28, baseVip: 1, archetype: 'casual' },
  { nick: 'ThiagoMelo', characterId: 'masculino', baseLevel: 39, baseRankPoints: 3720, vipChance: 0.88, baseVip: 9, archetype: 'legend' },
  { nick: 'BrenoSouza', characterId: 'masculino', baseLevel: 23, baseRankPoints: 2040, vipChance: 0.56, baseVip: 4, archetype: 'competitive' },
  { nick: 'JakeR', characterId: 'masculino', baseLevel: 16, baseRankPoints: 1380, vipChance: 0.38, baseVip: 2, archetype: 'competitive' },
  { nick: 'EnzoFarias', characterId: 'masculino', baseLevel: 25, baseRankPoints: 2290, vipChance: 0.62, baseVip: 4, archetype: 'veteran' },
  { nick: 'PedroHenr', characterId: 'masculino', baseLevel: 8, baseRankPoints: 520, vipChance: 0.2, baseVip: 0, archetype: 'casual' },
  { nick: 'NightOwl', characterId: 'masculino', baseLevel: 44, baseRankPoints: 4180, vipChance: 0.92, baseVip: 11, archetype: 'legend' },
  { nick: 'RafaGomes', characterId: 'masculino', baseLevel: 19, baseRankPoints: 1690, vipChance: 0.45, baseVip: 2, archetype: 'competitive' },
  { nick: 'ViniJr9', characterId: 'masculino', baseLevel: 22, baseRankPoints: 1920, vipChance: 0.52, baseVip: 3, archetype: 'competitive' },
  { nick: 'TylerW', characterId: 'masculino', baseLevel: 15, baseRankPoints: 1270, vipChance: 0.36, baseVip: 2, archetype: 'competitive' },
  { nick: 'Diegao', characterId: 'masculino', baseLevel: 11, baseRankPoints: 840, vipChance: 0.24, baseVip: 1, archetype: 'casual' },
  { nick: 'brunin88', characterId: 'masculino', baseLevel: 9, baseRankPoints: 650, vipChance: 0.22, baseVip: 0, archetype: 'casual' },
  { nick: 'GhostByte', characterId: 'masculino', baseLevel: 33, baseRankPoints: 3090, vipChance: 0.78, baseVip: 7, archetype: 'legend' },
  { nick: 'RenanDias', characterId: 'masculino', baseLevel: 28, baseRankPoints: 2680, vipChance: 0.7, baseVip: 5, archetype: 'veteran' },
  { nick: 'IronPeak', characterId: 'masculino', baseLevel: 35, baseRankPoints: 3440, vipChance: 0.84, baseVip: 8, archetype: 'legend' },
  { nick: 'LeoAlves', characterId: 'masculino', baseLevel: 13, baseRankPoints: 1050, vipChance: 0.3, baseVip: 1, archetype: 'casual' },
  { nick: 'DaniloR', characterId: 'masculino', baseLevel: 21, baseRankPoints: 1860, vipChance: 0.5, baseVip: 3, archetype: 'competitive' },
  { nick: 'Maverick7', characterId: 'masculino', baseLevel: 41, baseRankPoints: 3910, vipChance: 0.9, baseVip: 10, archetype: 'legend' },
];

const ALL_BOT_WEAPONS: readonly WeaponKind[] = [
  'knife',
  'axe',
  'boomerang',
  'dynamite',
  'katana',
  'ninja_katana',
  'kunai',
  'sword',
  'rapier',
  'grenade',
  'war_fan',
  'medieval_mace',
  'surfboard',
  'corn_cob',
  'champagne_bottle',
  'lipstick',
  'royal_crown',
  'money_briefcase',
  'speaker_box',
  'tribal_spear',
  'christmas_tree',
  'flower_bouquet',
  'ankh_cross',
  'lotus_flower',
  'passion_boomerang',
  'passion_arrow',
  'shadow_axe',
  'passion_shuriken',
  'japanese_doll',
  'gift_box',
  'gift_sack',
  'trident',
  'reaper_scythe',
  'celestial_boomerang',
];

const HIGH_TIER_WEAPONS: readonly WeaponKind[] = [
  'katana',
  'ninja_katana',
  'rapier',
  'war_fan',
  'medieval_mace',
  'corn_cob',
  'champagne_bottle',
  'royal_crown',
  'money_briefcase',
  'speaker_box',
  'tribal_spear',
  'ankh_cross',
  'lotus_flower',
  'passion_boomerang',
  'passion_arrow',
  'shadow_axe',
  'passion_shuriken',
  'japanese_doll',
  'gift_box',
  'gift_sack',
  'trident',
  'reaper_scythe',
  'celestial_boomerang',
];

const ALL_BOT_PETS: readonly OwnedPetId[] = [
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
];

const BOT_OUTFITS: readonly OutfitId[] = [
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
];

const BOT_OUTFIT_COLORS: readonly OutfitColorId[] = [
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
];

const BOT_WINGS: readonly ('angry_dragon' | 'seraphim_light' | 'frost_phoenix' | 'cyber_plasma' | 'shadow_raven')[] = [
  'angry_dragon',
  'seraphim_light',
  'frost_phoenix',
  'cyber_plasma',
  'shadow_raven',
];

const BOT_FEMALE_HAIRS: readonly HairId[] = [
  'default',
  'f_twin_tails',
  'f_long_wavy',
  'f_high_ponytail',
  'f_chanel_bob',
  'f_braided_crown',
];

const BOT_MALE_HAIRS: readonly HairId[] = [
  'default',
  'm_spiky',
  'm_undercut',
  'm_samurai_bun',
  'm_dreads',
  'm_long_wolf',
];

const BOT_HAIR_COLORS: readonly HairColorId[] = [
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
];

const BOT_EYES: readonly EyeStyleId[] = [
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
];

const BOT_MOUTHS: readonly MouthAccessoryId[] = [
  'pacifier',
  'bubblegum',
  'ninja_mask',
  'toothpick',
  'lollipop',
];

const BOT_EARRINGS: readonly EarringId[] = [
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
];

const BOT_HATS: readonly HatId[] = [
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
];

const BOT_PROFILE_EFFECTS: readonly ProfileEffectId[] = [
  'none',
  'golden_sparks',
  'starlight_glow',
  'electric_aura',
  'neon_petals',
  'shadow_flame',
  'cosmic_mist',
];

const BOT_RANK_FRAMES: readonly ProfileFrameId[] = [
  'rank_bronze',
  'rank_prata',
  'rank_ouro',
  'rank_platina',
  'rank_esmeralda',
  'rank_diamante',
  'rank_rubi',
  'rank_mestre',
  'rank_grande_mestre',
  'rank_campeao',
];

const BOT_CUSTOM_TITLES: readonly TitleId[] = [
  'ct_trovao',
  'ct_solar',
  'ct_sombras',
  'ct_fenix',
  'ct_glacial',
  'ct_sakura',
  'ct_shogun',
  'ct_paladino',
  'ct_eclipse',
  'ct_corsario',
  'ct_monarca',
  'ct_estrelas',
  'ct_magma',
  'ct_cristal',
  'ct_tempestade',
  'ct_vazio',
  'ct_lunar',
  'ct_runico',
  'ct_jade',
  'ct_serafim',
  'ct_kraken',
  'ct_leao',
  'ct_ciber',
  'ct_chama',
  'ct_artico',
  'ct_druida',
  'ct_alquimista',
  'ct_celta',
  'ct_relampago',
  'ct_supernova',
  'ct_ceifador',
  'ct_imperador',
  'ct_ronin',
];

const BOT_RANK_TITLES: readonly TitleId[] = [
  'rank_bronze',
  'rank_prata',
  'rank_ouro',
  'rank_platina',
  'rank_esmeralda',
  'rank_diamante',
  'rank_rubi',
  'rank_mestre',
  'rank_grande_mestre',
  'rank_campeao',
];

const BOT_AVATARS_FEMALE: readonly ProfileAvatarId[] = [
  'avatar_02',
  'avatar_06',
  'avatar_09',
  'avatar_15',
  'avatar_16',
  'avatar_17',
  'avatar_19',
  'avatar_21',
  'avatar_23',
  'avatar_28',
  'avatar_30',
  'avatar_31',
  'avatar_32',
  'avatar_35',
  'avatar_37',
];

const BOT_AVATARS_MALE: readonly ProfileAvatarId[] = [
  'avatar_01',
  'avatar_03',
  'avatar_04',
  'avatar_05',
  'avatar_07',
  'avatar_08',
  'avatar_10',
  'avatar_11',
  'avatar_12',
  'avatar_13',
  'avatar_14',
  'avatar_18',
  'avatar_20',
  'avatar_22',
  'avatar_24',
  'avatar_25',
  'avatar_26',
  'avatar_27',
  'avatar_29',
  'avatar_33',
  'avatar_34',
  'avatar_36',
  'avatar_38',
  'avatar_39',
  'avatar_40',
];

const PET_NAME_TO_ID: Record<string, OwnedPetId> = {
  porco: 'pig',
  sapo: 'frog',
  'gato siamês': 'siamese_cat',
  'gato siames': 'siamese_cat',
  aranha: 'spider',
  morcego: 'bat',
  escorpião: 'scorpion',
  escorpiao: 'scorpion',
  javali: 'boar',
  'cachorro pit bull': 'pitbull',
  'pit bull': 'pitbull',
  pitbull: 'pitbull',
  urso: 'bear',
  coruja: 'owl',
  touro: 'bull',
  alce: 'moose',
  gorila: 'gorilla',
  rinoceronte: 'rhino',
  tigre: 'tiger',
};

const WEAPON_NAME_TO_ID: Record<string, WeaponKind> = {
  'faca de combate': 'knife',
  machado: 'axe',
  bumerangue: 'boomerang',
  dinamite: 'dynamite',
  katana: 'katana',
  'katana ninja': 'ninja_katana',
  kunai: 'kunai',
  espada: 'sword',
  esgrima: 'rapier',
  granada: 'grenade',
  leque: 'war_fan',
  'maça medieval': 'medieval_mace',
  'prancha de surf': 'surfboard',
  'espiga de milho': 'corn_cob',
  'garrafa de champanhe': 'champagne_bottle',
  batom: 'lipstick',
  talheres: 'cutlery',
  côco: 'coconut',
  coco: 'coconut',
  'coroa real': 'royal_crown',
  'mala de dinheiro': 'money_briefcase',
  'caixa de som': 'speaker_box',
  pneu: 'tire',
  'lança da tribo': 'tribal_spear',
  'árvore de natal': 'christmas_tree',
  'buquê de flores': 'flower_bouquet',
  'cruz de ankh': 'ankh_cross',
  'flor de lótus': 'lotus_flower',
  'bumerangue da paixão': 'passion_boomerang',
  'flecha da paixão': 'passion_arrow',
  'machado sombrio': 'shadow_axe',
  'shuriken da paixão': 'passion_shuriken',
  'boneca japonesa': 'japanese_doll',
  presente: 'gift_box',
  'saco de presente': 'gift_sack',
  tridente: 'trident',
  'foice ceifador': 'reaper_scythe',
  'bumerangue celeste': 'celestial_boomerang',
};

/**
 * Returns a monotonically increasing week index that flips every Monday 00:00 UTC.
 * Every bot automatically rotates weapons, pets, gold skins & cosmetics on each new week.
 */
export function getBotWeeklyRotationIndex(now = Date.now()): number {
  const THREE_DAYS_MS = 3 * 86_400_000;
  const SEVEN_DAYS_MS = 7 * 86_400_000;
  return Math.floor((now + THREE_DAYS_MS) / SEVEN_DAYS_MS);
}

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

function pickRng<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)] ?? list[0];
}

export function findVirtualBotByNick(nick: string): VirtualBotIdentity | null {
  const lower = nick.trim().toLowerCase();
  if (!lower) return null;
  return VIRTUAL_BOT_ROSTER.find((b) => b.nick.toLowerCase() === lower) ?? null;
}

export interface LiveRankedBotSnapshot {
  uid?: string;
  nick: string;
  characterId: CharacterId;
  level: number;
  rankPoints: number;
  peakRankPoints: number;
  championCount: number;
  vipLevel: number;
  rankedWins: number;
  rankedMatches: number;
}

export interface BotRecentDropRecord {
  announcementKind: 'gacha_legendary' | 'gacha_mythic' | 'weapon_gold' | 'weapon_diamond';
  announcementItemType: 'weapon' | 'pet';
  announcementItemName: string;
  selectedWeapon?: WeaponKind;
  timestamp: number;
}

export interface BotDropOverride {
  announcementKind?: 'gacha_legendary' | 'gacha_mythic' | 'weapon_gold' | 'weapon_diamond';
  announcementItemType?: 'weapon' | 'pet';
  announcementItemName?: string;
  selectedWeapon?: WeaponKind;
  dropTimestamp?: number;
  level?: number;
  rankPoints?: number;
  peakRankPoints?: number;
  championCount?: number;
  rankedWins?: number;
  rankedMatches?: number;
  vipLevel?: number;
  selectedCharacter?: CharacterId;
}

const GOLD_WEAPON_MIN_KILLS = 500;
const GOLD_NATURAL_TOTAL_KILLS_MIN = 560;
const DIAMOND_WEAPON_MIN_KILLS = 1000;
const DIAMOND_NATURAL_TOTAL_KILLS_MIN = 1150;

const MAX_BOT_PROFILE_CACHE = 256;
const botProfileCache = new Map<string, PublicPlayerProfile>();
const liveRankedBotsByNick = new Map<string, LiveRankedBotSnapshot>();
const recentBotDropsByNick = new Map<string, BotRecentDropRecord>();
let liveRegistryVersion = 0;
let cachedRosterWeekIdx = -1;
let cachedRosterRegistryVersion = -1;
let cachedRosterProfiles: BotProfile[] | null = null;

/**
 * Syncs live Global Top 100 bot stats into the shared virtual-bot registry so
 * Global Leaderboard, Global Chat, rare-drop alerts, and profile inspection stay 100% consistent.
 */
export function syncLiveRankedBotsRegistry(bots: readonly LiveRankedBotSnapshot[]): void {
  if (!Array.isArray(bots) || bots.length === 0) return;
  liveRankedBotsByNick.clear();
  for (const bot of bots) {
    const key = bot.nick?.trim().toLowerCase();
    if (!key) continue;
    liveRankedBotsByNick.set(key, {
      uid: bot.uid,
      nick: bot.nick,
      characterId: bot.characterId,
      level: bot.level,
      rankPoints: bot.rankPoints,
      peakRankPoints: Math.max(bot.peakRankPoints, bot.rankPoints),
      championCount: Math.max(1, Math.floor(bot.championCount || 1)),
      vipLevel: bot.vipLevel,
      rankedWins: bot.rankedWins,
      rankedMatches: bot.rankedMatches,
    });
  }
  liveRegistryVersion += 1;
  botProfileCache.clear();
}

export function getLiveRankedBotByNick(nick: string): LiveRankedBotSnapshot | null {
  const key = nick.trim().toLowerCase();
  if (!key) return null;
  return liveRankedBotsByNick.get(key) ?? null;
}

export function getAllLiveRankedBots(): LiveRankedBotSnapshot[] {
  return Array.from(liveRankedBotsByNick.values());
}

export function isKnownVirtualBotNick(nick: string): boolean {
  const key = nick.trim().toLowerCase();
  if (!key) return false;
  return Boolean(findVirtualBotByNick(key) || liveRankedBotsByNick.has(key));
}

/**
 * Records a bot's latest rare-drop / Gold-weapon announcement so inspecting that bot
 * from either Global Chat or Global Top 100 shows the exact same equipped drop & stats.
 */
export function recordBotRareDrop(nick: string, drop: BotRecentDropRecord): void {
  const key = nick.trim().toLowerCase();
  if (!key || !drop.announcementItemName) return;
  const existing = recentBotDropsByNick.get(key);
  if (existing && existing.timestamp > drop.timestamp) return;
  recentBotDropsByNick.set(key, drop);
  liveRegistryVersion += 1;
  botProfileCache.clear();
}

export function getBotRecentRareDrop(nick: string): BotRecentDropRecord | null {
  const key = nick.trim().toLowerCase();
  if (!key) return null;
  return recentBotDropsByNick.get(key) ?? null;
}

/**
 * Builds a complete, authentic PublicPlayerProfile for any virtual bot.
 * Synchronizes automatically with live Global Top 100 bot stats & recent rare drops,
 * and enforces the 500-kill mastery rule so no bot can equip a Gold weapon without >= 500+ total kills.
 */
export function buildVirtualBotPublicProfile(
  nick: string,
  now = Date.now(),
  override?: BotDropOverride
): PublicPlayerProfile {
  const cleanNick = nick.trim() || VIRTUAL_BOT_ROSTER[0].nick;
  const lowerNick = cleanNick.toLowerCase();
  const weekIdx = getBotWeeklyRotationIndex(now);
  const liveBot = liveRankedBotsByNick.get(lowerNick) ?? null;
  const recentDrop = recentBotDropsByNick.get(lowerNick) ?? null;

  const overrideDropBucket = override?.dropTimestamp
    ? Math.floor(override.dropTimestamp / 600_000)
    : '';
  const overrideKey = override
    ? `${override.announcementKind ?? ''}|${override.announcementItemType ?? ''}|${override.announcementItemName ?? ''}|${override.selectedWeapon ?? ''}|${overrideDropBucket}|${override.level ?? ''}|${override.rankPoints ?? ''}|${override.peakRankPoints ?? ''}|${override.championCount ?? ''}|${override.rankedWins ?? ''}|${override.rankedMatches ?? ''}|${override.vipLevel ?? ''}|${override.selectedCharacter ?? ''}`
    : '';
  const cacheKey = `${weekIdx}::v${liveRegistryVersion}::${lowerNick}::${overrideKey}`;
  const cached = botProfileCache.get(cacheKey);
  if (cached) return cached;

  const rosterEntry = findVirtualBotByNick(cleanNick);

  const idRng = createRng(hashSeed(`bot_id::${lowerNick}`));
  const weekRng = createRng(hashSeed(`bot_wk::${lowerNick}::w${weekIdx}`));

  const characterId: CharacterId =
    liveBot?.characterId ??
    override?.selectedCharacter ??
    rosterEntry?.characterId ??
    (idRng() < 0.5 ? 'feminino' : 'masculino');

  const archetype: VirtualBotIdentity['archetype'] = liveBot
    ? liveBot.rankPoints >= 6200 || liveBot.championCount >= 5
      ? 'legend'
      : 'veteran'
    : rosterEntry?.archetype ??
      (['casual', 'competitive', 'veteran', 'legend'][Math.floor(idRng() * 4)] as VirtualBotIdentity['archetype']);

  // Gentle organic weekly progression so bots appear to keep playing over time
  const baseWeekEpoch = 2960;
  const elapsedWeeks = Math.max(0, Math.min(24, weekIdx - baseWeekEpoch));

  // Authoritative sync: live Global Top 100 stats ALWAYS win over stale roster/chat defaults
  const level =
    liveBot !== null
      ? Math.min(99, Math.max(1, Math.floor(liveBot.level)))
      : override?.level && override.level > 0
      ? Math.min(99, Math.floor(override.level))
      : Math.min(
          92,
          (rosterEntry?.baseLevel ?? 10 + Math.floor(idRng() * 28)) +
            Math.floor(elapsedWeeks * (archetype === 'legend' ? 0.8 : 0.4))
        );

  const rankPoints =
    liveBot !== null
      ? Math.max(0, Math.floor(liveBot.rankPoints))
      : override?.rankPoints !== undefined && override.rankPoints >= 0
      ? Math.floor(override.rankPoints)
      : Math.max(
          80,
          (rosterEntry?.baseRankPoints ?? 400 + Math.floor(idRng() * 2400)) +
            Math.floor((weekRng() - 0.35) * 180)
        );

  const peakRankPoints =
    liveBot !== null
      ? Math.max(rankPoints, Math.floor(liveBot.peakRankPoints))
      : override?.peakRankPoints !== undefined && override.peakRankPoints >= rankPoints
      ? Math.floor(override.peakRankPoints)
      : Math.max(rankPoints, rankPoints + Math.floor(idRng() * 260));

  const computedChampionCount =
    liveBot !== null
      ? Math.min(999, Math.max(1, Math.floor(liveBot.championCount)))
      : override?.championCount !== undefined && override.championCount >= 0
      ? Math.min(999, Math.floor(override.championCount))
      : peakRankPoints >= 4500
      ? Math.max(1, 1 + Math.floor((peakRankPoints - 4500) / 480) + Math.floor(idRng() * 3))
      : archetype === 'legend' && idRng() < 0.45
      ? 1 + Math.floor(idRng() * 2)
      : 0;

  const tierIdx = Math.min(
    BOT_RANK_FRAMES.length - 1,
    Math.max(0, Math.floor(Math.min(49, Math.floor(rankPoints / 100)) / 5))
  );

  const vipLevel =
    liveBot !== null
      ? Math.min(16, Math.max(0, Math.floor(liveBot.vipLevel)))
      : override?.vipLevel !== undefined && override.vipLevel >= 0
      ? Math.min(16, Math.floor(override.vipLevel))
      : rosterEntry
      ? weekRng() < rosterEntry.vipChance
        ? Math.min(14, Math.max(1, rosterEntry.baseVip))
        : 0
      : idRng() < 0.42
      ? 1 + Math.floor(idRng() * 6)
      : 0;

  // Weekly rotating weapon + cosmetics (consume RNG in deterministic order)
  let selectedWeapon: WeaponKind =
    override?.selectedWeapon ??
    (archetype === 'legend' || archetype === 'veteran'
      ? pickRng(weekRng, HIGH_TIER_WEAPONS)
      : pickRng(weekRng, ALL_BOT_WEAPONS));

  const goldRoll = weekRng();
  const goldChance =
    archetype === 'legend'
      ? 0.58
      : archetype === 'veteran'
      ? 0.42
      : archetype === 'competitive'
      ? 0.24
      : 0.1;

  // Weekly rotating pet
  const petChance =
    archetype === 'legend'
      ? 0.96
      : archetype === 'veteran'
      ? 0.88
      : archetype === 'competitive'
      ? 0.78
      : 0.6;
  let selectedPet: PetId = weekRng() < petChance ? pickRng(weekRng, ALL_BOT_PETS) : '';

  // Weekly rotating cosmetics & skins
  const outfitChance = archetype === 'casual' ? 0.68 : 0.92;
  const selectedOutfit: OutfitId =
    weekRng() < outfitChance ? pickRng(weekRng, BOT_OUTFITS) : 'default';
  const selectedOutfitColor: OutfitColorId =
    selectedOutfit !== 'default' && weekRng() < 0.55
      ? pickRng(weekRng, BOT_OUTFIT_COLORS)
      : 'original';

  const wingsChance =
    archetype === 'legend'
      ? 0.78
      : archetype === 'veteran'
      ? 0.58
      : archetype === 'competitive'
      ? 0.36
      : 0.14;
  const selectedWings = weekRng() < wingsChance ? pickRng(weekRng, BOT_WINGS) : 'none';

  const hairPool = characterId === 'feminino' ? BOT_FEMALE_HAIRS : BOT_MALE_HAIRS;
  const selectedHair: HairId = pickRng(weekRng, hairPool);
  const selectedHairColor: HairColorId =
    weekRng() < 0.62 ? pickRng(weekRng, BOT_HAIR_COLORS) : 'original';
  const selectedEyes: EyeStyleId =
    weekRng() < 0.55 ? pickRng(weekRng, BOT_EYES) : 'default';
  const selectedMouth: MouthAccessoryId =
    weekRng() < 0.38 ? pickRng(weekRng, BOT_MOUTHS) : 'none';
  const selectedEarring: EarringId =
    weekRng() < (characterId === 'feminino' ? 0.62 : 0.35)
      ? pickRng(weekRng, BOT_EARRINGS)
      : 'none';
  const selectedHat: HatId = weekRng() < 0.42 ? pickRng(weekRng, BOT_HATS) : 'none';

  const selectedFrame: ProfileFrameId =
    weekRng() < 0.78 ? BOT_RANK_FRAMES[tierIdx] ?? 'default' : 'default';
  const selectedProfileEffect: ProfileEffectId =
    vipLevel >= 2 || archetype === 'legend' || archetype === 'veteran'
      ? pickRng(weekRng, BOT_PROFILE_EFFECTS.slice(1))
      : weekRng() < 0.35
      ? pickRng(weekRng, BOT_PROFILE_EFFECTS)
      : 'none';

  const titleRoll = weekRng();
  const selectedTitle: TitleId =
    titleRoll < 0.62
      ? pickRng(weekRng, BOT_CUSTOM_TITLES)
      : titleRoll < 0.9
      ? BOT_RANK_TITLES[tierIdx] ?? 'rank_bronze'
      : '';

  const selectedDeathEffect: DeathEffectId =
    weekRng() < 0.42 ? 'christmas_gift' : 'tombstone';

  const avatarPool = characterId === 'feminino' ? BOT_AVATARS_FEMALE : BOT_AVATARS_MALE;
  const avatarId: ProfileAvatarId = pickRng(idRng, avatarPool);

  // Authentic player stats scaled naturally by level, archetype & synced ranked history
  const matchesBase =
    Math.max(18, level * (archetype === 'legend' ? 14 : archetype === 'veteran' ? 11 : 8)) +
    Math.floor(idRng() * 55) +
    elapsedWeeks * (4 + Math.floor(idRng() * 8));
  const winRateTarget =
    archetype === 'legend'
      ? 0.6 + idRng() * 0.14
      : archetype === 'veteran'
      ? 0.54 + idRng() * 0.12
      : archetype === 'competitive'
      ? 0.48 + idRng() * 0.12
      : 0.42 + idRng() * 0.12;

  const syncedRankedMatches =
    liveBot !== null
      ? Math.max(1, Math.floor(liveBot.rankedMatches))
      : override?.rankedMatches !== undefined && override.rankedMatches >= 0
      ? Math.floor(override.rankedMatches)
      : null;
  const syncedRankedWins =
    liveBot !== null
      ? Math.min(syncedRankedMatches ?? 0, Math.max(0, Math.floor(liveBot.rankedWins)))
      : override?.rankedWins !== undefined && override.rankedWins >= 0
      ? Math.min(syncedRankedMatches ?? Math.floor(override.rankedWins), Math.floor(override.rankedWins))
      : null;

  const rankedMatches =
    syncedRankedMatches !== null
      ? syncedRankedMatches
      : Math.max(5, Math.round(matchesBase * (0.45 + idRng() * 0.35)));
  const rankedWins =
    syncedRankedWins !== null
      ? Math.min(rankedMatches, syncedRankedWins)
      : Math.min(rankedMatches, Math.round(rankedMatches * winRateTarget));
  const rankedLosses = Math.max(0, rankedMatches - rankedWins);

  const extraCasualMatches = Math.max(
    0,
    Math.round(matchesBase - rankedMatches) + (liveBot !== null ? 35 + Math.floor(idRng() * 90) : 0)
  );
  const extraCasualWins = Math.round(extraCasualMatches * winRateTarget);
  const extraCasualLosses = Math.max(0, extraCasualMatches - extraCasualWins);

  let wins = Math.max(6, rankedWins + extraCasualWins);
  let losses = Math.max(4, rankedLosses + extraCasualLosses);
  let matchesPlayed = wins + losses;

  const kdFactor =
    archetype === 'legend'
      ? 1.75 + idRng() * 0.85
      : archetype === 'veteran'
      ? 1.35 + idRng() * 0.65
      : archetype === 'competitive'
      ? 1.05 + idRng() * 0.5
      : 0.82 + idRng() * 0.42;
  let deaths = Math.max(8, Math.round(losses * 1.15 + wins * 0.42));
  let kills = Math.max(10, Math.round(deaths * kdFactor));

  // Enforce 500-kill (Gold) and 1,000-kill (Diamond) mastery rules coherently with career kills
  const diamondChance =
    archetype === 'legend' ? 0.24 : archetype === 'veteran' ? 0.12 : 0;
  let selectedWeaponSkin: WeaponSkinId =
    kills >= DIAMOND_NATURAL_TOTAL_KILLS_MIN && goldRoll < diamondChance
      ? 'diamond'
      : kills >= GOLD_NATURAL_TOTAL_KILLS_MIN && goldRoll < goldChance
      ? 'gold'
      : 'default';

  // Reflect either the explicit alert drop OR the bot's latest recorded Global Chat drop
  const effectiveDrop = override?.announcementItemName
    ? {
        announcementKind: override.announcementKind,
        announcementItemType: override.announcementItemType,
        announcementItemName: override.announcementItemName,
        selectedWeapon: override.selectedWeapon,
        timestamp: override.dropTimestamp ?? now,
      }
    : recentDrop;

  let isFreshRoulettePet = false;
  if (effectiveDrop?.announcementItemName) {
    const key = effectiveDrop.announcementItemName.trim().toLowerCase();
    const isGachaDrop =
      effectiveDrop.announcementKind === 'gacha_legendary' ||
      effectiveDrop.announcementKind === 'gacha_mythic';
    if (effectiveDrop.announcementItemType === 'pet') {
      const matchedPet = PET_NAME_TO_ID[key];
      if (matchedPet) {
        selectedPet = matchedPet;
        if (isGachaDrop) isFreshRoulettePet = true;
      }
    } else {
      const matchedWeapon = effectiveDrop.selectedWeapon ?? WEAPON_NAME_TO_ID[key];
      if (matchedWeapon) selectedWeapon = matchedWeapon;
      if (effectiveDrop.announcementKind === 'weapon_diamond') {
        selectedWeaponSkin = 'diamond';
      } else if (effectiveDrop.announcementKind === 'weapon_gold') {
        selectedWeaponSkin = 'gold';
      } else if (isGachaDrop) {
        // Hard realism rule: a weapon just pulled from the roulette starts on default skin (0 kills on it)
        selectedWeaponSkin = 'default';
      } else if (kills < GOLD_NATURAL_TOTAL_KILLS_MIN) {
        selectedWeaponSkin = 'default';
      }
    }
  }

  // Hard invariant: ANY bot wielding a Gold (>= 500) or Diamond (>= 1,000) weapon MUST have coherent career stats!
  const goldKillFloor = GOLD_WEAPON_MIN_KILLS + 45 + Math.floor(idRng() * 195);
  const diamondKillFloor = DIAMOND_WEAPON_MIN_KILLS + 65 + Math.floor(idRng() * 240);
  const requiredKillFloor =
    selectedWeaponSkin === 'diamond'
      ? diamondKillFloor
      : selectedWeaponSkin === 'gold'
      ? goldKillFloor
      : 0;
  if (requiredKillFloor > 0 && kills < requiredKillFloor) {
    kills = requiredKillFloor;
    deaths = Math.max(deaths, Math.round(kills / Math.max(1.15, kdFactor)));
    const minMatchesForMastery = Math.ceil(kills / (1.3 + kdFactor * 0.32));
    if (matchesPlayed < minMatchesForMastery) {
      const extraNeeded = minMatchesForMastery - matchesPlayed;
      const addedWins = Math.round(extraNeeded * winRateTarget);
      wins += addedWins;
      losses += Math.max(0, extraNeeded - addedWins);
      matchesPlayed = wins + losses;
    }
  }

  const headshots = Math.max(2, Math.min(kills, Math.round(kills * (0.16 + idRng() * 0.18))));
  const longestHitMeters = Math.round(
    42 + (archetype === 'legend' ? 28 : archetype === 'veteran' ? 20 : 12) + idRng() * 24
  );

  // Realistic character attribute investments proportional to level
  const attrCap = Math.min(10, Math.max(1, Math.floor(level / 4.2)));
  const characterAttributes: CharacterAttributes = {
    attack: Math.min(10, Math.max(1, Math.round(attrCap * (0.72 + weekRng() * 0.32)))),
    defense: Math.min(10, Math.max(1, Math.round(attrCap * (0.65 + weekRng() * 0.35)))),
    damage: Math.min(10, Math.max(1, Math.round(attrCap * (0.75 + weekRng() * 0.3)))),
    aim: Math.min(10, Math.max(1, Math.round(attrCap * (0.68 + weekRng() * 0.34)))),
  };

  // Coherent pet match count & collar pendant (fresh roulette pets start at 0–few matches with no prestige collar)
  const selectedPetMatches = !selectedPet
    ? 0
    : isFreshRoulettePet
    ? (() => {
        const elapsedMs = Math.max(0, now - (effectiveDrop?.timestamp ?? now));
        const elapsedMins = Math.floor(elapsedMs / 60_000);
        return Math.min(18, Math.max(0, Math.floor(elapsedMins / 8)));
      })()
    : Math.max(
        1,
        Math.min(
          matchesPlayed,
          Math.round(matchesPlayed * (0.28 + idRng() * 0.56))
        )
      );
  let selectedPetPendant: PetPendantId = 'none';
  let selectedPetPendantLetter = (liveBot?.nick ?? cleanNick)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '')[0] ?? 'W';
  if (selectedPet && !isFreshRoulettePet) {
    if (vipLevel >= 2 && weekRng() < 0.24) {
      selectedPetPendant = 'vip_letter';
    } else if (selectedPetMatches >= 500) {
      selectedPetPendant = 'diamond';
    } else if (selectedPetMatches >= 400) {
      selectedPetPendant = 'platinum';
    } else if (selectedPetMatches >= 300) {
      selectedPetPendant = 'gold';
    } else if (selectedPetMatches >= 200) {
      selectedPetPendant = 'silver';
    } else if (selectedPetMatches >= 100) {
      selectedPetPendant = 'bronze';
    }
  } else if (!selectedPet) {
    selectedPetPendantLetter = 'W';
  }

  const profile: PublicPlayerProfile = {
    uid: `bot_${lowerNick.replace(/[^a-z0-9_.-]/g, '')}`,
    nick: liveBot?.nick ?? cleanNick,
    photoUrl: '',
    avatarId,
    level,
    xp: level * 150,
    rankPoints,
    peakRankPoints,
    championCount: computedChampionCount,
    vipLevel,
    selectedCharacter: characterId,
    selectedWeapon,
    selectedWeaponSkin,
    selectedDeathEffect,
    selectedFrame,
    selectedProfileEffect,
    selectedTitle,
    selectedPet,
    selectedPetPendant,
    selectedPetPendantLetter,
    selectedPetMatches,
    selectedOutfit,
    selectedOutfitColor,
    selectedWings,
    selectedHair,
    selectedHairColor,
    selectedEyes,
    selectedMouth,
    selectedEarring,
    selectedHat,
    characterAttributes,
    wins,
    losses,
    kills,
    deaths,
    matchesPlayed,
    rankedWins,
    rankedMatches,
    headshots,
    longestHitMeters,
    isPublic: true,
    updatedAt: now,
  };

  if (botProfileCache.size >= MAX_BOT_PROFILE_CACHE) {
    const oldest = botProfileCache.keys().next().value;
    if (oldest !== undefined) botProfileCache.delete(oldest);
  }
  botProfileCache.set(cacheKey, profile);
  return profile;
}

export function canBotNaturallyEarnGoldWeapon(nick: string, now = Date.now()): boolean {
  const profile = buildVirtualBotPublicProfile(nick, now);
  return profile.kills >= GOLD_NATURAL_TOTAL_KILLS_MIN;
}

export function canBotNaturallyEarnDiamondWeapon(nick: string, now = Date.now()): boolean {
  const profile = buildVirtualBotPublicProfile(nick, now);
  return profile.kills >= DIAMOND_NATURAL_TOTAL_KILLS_MIN;
}

export function buildBotRosterProfiles(now = Date.now()): BotProfile[] {
  const weekIdx = getBotWeeklyRotationIndex(now);
  if (
    cachedRosterWeekIdx === weekIdx &&
    cachedRosterRegistryVersion === liveRegistryVersion &&
    cachedRosterProfiles
  ) {
    return cachedRosterProfiles;
  }
  const built = VIRTUAL_BOT_ROSTER.map((entry) => {
    const pub = buildVirtualBotPublicProfile(entry.nick, now);
    return {
      nick: pub.nick,
      characterId: pub.selectedCharacter,
      level: pub.level,
      rankPoints: pub.rankPoints,
      vipLevel: pub.vipLevel,
      selectedFrame: pub.selectedFrame,
      selectedTitle: pub.selectedTitle,
      selectedPet: pub.selectedPet,
      selectedPetPendant: pub.selectedPetPendant,
      selectedPetPendantLetter: pub.selectedPetPendantLetter,
      selectedOutfit: pub.selectedOutfit,
      selectedOutfitColor: pub.selectedOutfitColor,
      selectedEyes: pub.selectedEyes,
      selectedMouth: pub.selectedMouth,
      selectedHair: pub.selectedHair,
      selectedHairColor: pub.selectedHairColor,
      selectedWings: pub.selectedWings,
      selectedEarring: pub.selectedEarring,
      selectedHat: pub.selectedHat,
    };
  });
  cachedRosterWeekIdx = weekIdx;
  cachedRosterRegistryVersion = liveRegistryVersion;
  cachedRosterProfiles = built;
  return built;
}
