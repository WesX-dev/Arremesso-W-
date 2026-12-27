import {
  AimDotSize,
  AimDotStyle,
  AimLength,
  ArenaSelection,
  BlockedUserEntry,
  CharacterId,
  DeathEffectId,
  EarringId,
  EyeStyleId,
  FpsCap,
  FriendEntry,
  GameSettings,
  GraphicsQuality,
  HairColorId,
  HairId,
  HatId,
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
  ResolutionMode,
  TitleId,
  WeaponKind,
  WeaponSkinId,
  WeeklyRewardDayIndex,
  WeeklyRewardsState,
  WingId,
} from './types';
import {
  DIAMOND_SKIN_KILL_REQUIREMENT,
  GOLD_SKIN_KILL_REQUIREMENT,
  ZERO_ATTRIBUTE_PEARLS,
  ZERO_CHARACTER_ATTRIBUTES,
  sanitizeAttributePearls,
  sanitizeCharacterAttributes,
} from './attributes';
import { CUSTOM_FRAME_LIST } from './customFrames';
import { CUSTOM_TITLE_LIST } from './customTitles';
import { getRecommendedGraphicsQuality, isLowEndDevice } from './display';
import { CHAMPION_MIN_POINTS, getCurrentRankedSeason } from './ranks';
import { CHAT_BUBBLE_IDS, type ChatBubbleId, sanitizeChatBubbleId } from './chatBubbles';
import { getUnlockedRankRewards } from './rankRewards';

const STORAGE_KEY = 'arremesso_w_progress_v4';
const LEGACY_KEYS = ['arremesso_w_progress_v3', 'arremesso_w_progress_v2', 'arremesso_w_progress_v1'];

export const NICK_CHANGE_COST_W = 5;
export const CHARACTER_CHANGE_COST_W = 10;

export const VALID_CHAT_BUBBLES: ChatBubbleId[] = [...CHAT_BUBBLE_IDS];
export const VALID_CHARACTERS: CharacterId[] = ['masculino', 'feminino'];
export const VALID_WEAPONS: WeaponKind[] = [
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
];

export const PIONEER_2026_FRAME_ID: ProfileFrameId = 'cf_pioneiro_2026';
export const PIONEER_2026_TITLE_IDS: readonly Exclude<TitleId, ''>[] = [
  'ct_pioneiro_2026',
  'ct_fundador_2026',
  'ct_lenda_2026',
];

export function isPioneer2026Window(now = Date.now()): boolean {
  return new Date(now).getFullYear() === 2026;
}

export function sanitizeWeeklyRewards(raw: unknown): WeeklyRewardsState {
  if (!raw || typeof raw !== 'object') {
    return { weekKey: '', claimedDays: [] };
  }
  const obj = raw as { weekKey?: unknown; claimedDays?: unknown };
  const weekKey =
    typeof obj.weekKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.weekKey.trim())
      ? obj.weekKey.trim()
      : '';
  const daysSet = new Set<WeeklyRewardDayIndex>();
  if (Array.isArray(obj.claimedDays)) {
    for (const d of obj.claimedDays) {
      if (typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 4) {
        daysSet.add(d as WeeklyRewardDayIndex);
      }
    }
  }
  return {
    weekKey,
    claimedDays: Array.from(daysSet).sort((a, b) => a - b),
  };
}
export const VALID_PETS: OwnedPetId[] = [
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
export const VALID_PET_PENDANTS: PetPendantId[] = [
  'none',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'vip_letter',
];

export function sanitizePetPendant(val: unknown): PetPendantId {
  return typeof val === 'string' && VALID_PET_PENDANTS.includes(val as PetPendantId)
    ? (val as PetPendantId)
    : 'none';
}

export function sanitizePetPendantLetter(val: unknown, fallback = 'W'): string {
  if (typeof val === 'string') {
    const clean = val.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (clean.length > 0) return clean[0]!;
  }
  const fb = fallback.trim().toUpperCase().replace(/[^A-Z]/g, '');
  return fb[0] ?? 'W';
}
export const VALID_OUTFITS: OutfitId[] = [
  'default',
  'spartan',
  'samurai',
  'paladin',
  'dark_knight',
  'frost_titan',
  'dragon_plate',
  'mecha_exo',
  'pajama',
  'summer',
  'elegant',
  'ninja',
  'kimono',
  'cool',
  'reaper',
  'witch',
  'pirate',
  'astronaut',
  'cyberpunk',
  'royal_noble',
  'pharaoh',
];
export const VALID_OUTFIT_COLORS: OutfitColorId[] = [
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
export const VALID_EYES: EyeStyleId[] = [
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
  'cyber_visor',
  'cat_slit',
  'galaxy',
  'money_eyes',
  'spiral_hypno',
  'ice_crystal',
  'crimson_sharingan',
  'rainbow',
  'angry_fierce',
  'happy_arc',
];
export const VALID_MOUTHS: MouthAccessoryId[] = [
  'none',
  'pacifier',
  'bubblegum',
  'ninja_mask',
  'toothpick',
  'lollipop',
  'rose_stem',
  'vampire_fangs',
  'cat_smile',
  'gold_grillz',
  'wheat_straw',
  'whistle',
  'cigarette_candy',
  'surgical_mask',
  'fire_breath',
  'mustache',
];
export const VALID_WINGS: WingId[] = [
  'none',
  'shadow_raven',
  'angry_dragon',
  'seraphim_light',
  'frost_phoenix',
  'cyber_plasma',
  'golden_valkyrie',
  'monarch_fairy',
  'emerald_viper',
  'blood_bat',
  'cosmic_nebula',
];
export const VALID_HAIRS: HairId[] = [
  'default',
  'm_spiky',
  'm_undercut',
  'm_samurai_bun',
  'm_dreads',
  'm_long_wolf',
  'm_mohawk',
  'm_curly_afro',
  'm_curtain_kpop',
  'm_pompadour',
  'm_wild_flame',
  'f_twin_tails',
  'f_long_wavy',
  'f_high_ponytail',
  'f_chanel_bob',
  'f_braided_crown',
  'f_space_buns',
  'f_hime_cut',
  'f_curly_volume',
  'f_pixie_short',
  'f_drill_twins',
];
export const VALID_HAIR_COLORS: HairColorId[] = [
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
export const VALID_EARRINGS: EarringId[] = [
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
  'emerald_gem',
  'heart_ruby',
  'skull_silver',
  'sakura_blossom',
  'mini_sword',
  'golden_crown_ear',
  'sun_emblem',
  'ice_snowflake',
  'diamond_stud',
  'angel_wing_ear',
];
export const VALID_HATS: HatId[] = [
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
];
export const VALID_DEATH_EFFECTS: DeathEffectId[] = [
  'tombstone',
  'christmas_gift',
  'money_burst',
  'snowman_turn',
  'cherry_blossom',
  'trash_can',
  'shark_bite',
];
export const VALID_FRAMES: ProfileFrameId[] = [
  'default',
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
  ...CUSTOM_FRAME_LIST.map((f) => f.id),
];
export const VALID_PROFILE_EFFECTS: ProfileEffectId[] = [
  'none',
  'golden_sparks',
  'starlight_glow',
  'electric_aura',
  'neon_petals',
  'shadow_flame',
  'cosmic_mist',
];
export const VALID_TITLES: Exclude<TitleId, ''>[] = [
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
  ...CUSTOM_TITLE_LIST.map((t) => t.id),
];

export const VALID_AVATARS: ProfileAvatarId[] = [
  'avatar_01',
  'avatar_02',
  'avatar_03',
  'avatar_04',
  'avatar_05',
  'avatar_06',
  'avatar_07',
  'avatar_08',
  'avatar_09',
  'avatar_10',
  'avatar_11',
  'avatar_12',
  'avatar_13',
  'avatar_14',
  'avatar_15',
  'avatar_16',
  'avatar_17',
  'avatar_18',
  'avatar_19',
  'avatar_20',
  'avatar_21',
  'avatar_22',
  'avatar_23',
  'avatar_24',
  'avatar_25',
  'avatar_26',
  'avatar_27',
  'avatar_28',
  'avatar_29',
  'avatar_30',
  'avatar_31',
  'avatar_32',
  'avatar_33',
  'avatar_34',
  'avatar_35',
  'avatar_36',
  'avatar_37',
  'avatar_38',
  'avatar_39',
  'avatar_40',
  'character',
];

const VALID_AIM_STYLES: AimDotStyle[] = ['circle', 'diamond', 'cross', 'dashed'];
const VALID_AIM_SIZES: AimDotSize[] = ['small', 'medium', 'large'];
const VALID_AIM_LENGTHS: AimLength[] = ['short', 'medium', 'long'];
const VALID_FPS_CAPS: FpsCap[] = [30, 60, 90, 120, 'unlimited'];
const VALID_RESOLUTION_MODES: ResolutionMode[] = ['native', 'balanced', 'performance'];
const VALID_GRAPHICS_QUALITIES: GraphicsQuality[] = ['low', 'medium', 'high'];
export const VALID_ARENA_SELECTIONS: ArenaSelection[] = [
  'random',
  'vale_verde',
  'deserto_dourado',
  'pico_nevado',
  'costa_tropical',
  'jardim_sakura',
  'arena_urbana',
  'vulcao_abissal',
  'bosque_lunar',
];

const DEFAULT_GRAPHICS_QUALITY: GraphicsQuality = getRecommendedGraphicsQuality();
const DEFAULT_RESOLUTION_MODE: ResolutionMode = isLowEndDevice() ? 'performance' : 'balanced';

export const AIM_COLOR_PRESETS: Array<{ name: string; hex: string }> = [
  { name: 'Branco', hex: '#ffffff' },
  { name: 'Amarelo', hex: '#facc15' },
  { name: 'Ciano', hex: '#22d3ee' },
  { name: 'Verde Lima', hex: '#4ade80' },
  { name: 'Vermelho', hex: '#f87171' },
  { name: 'Laranja', hex: '#fb923c' },
  { name: 'Rosa', hex: '#f472b6' },
  { name: 'Roxo', hex: '#c084fc' },
];

export const DEFAULT_SETTINGS: GameSettings = {
  aimColor: '#ffffff',
  aimStyle: 'circle',
  aimDotSize: 'medium',
  aimLength: 'medium',
  aimOpacity: 0.95,
  showGhostArc: true,
  showSlingshot: true,
  fpsCap: 60,
  showFpsCounter: true,
  screenShake: true,
  resolutionMode: DEFAULT_RESOLUTION_MODE,
  graphicsQuality: DEFAULT_GRAPHICS_QUALITY,
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  playerNick: 'JogadorW',
  photoUrl: '',
  selectedAvatarId: 'avatar_01',
  xp: 0,
  coins: 100,
  wDiamonds: 0,
  gachaKeys: 0,
  vipLevel: 0,
  totalSpentBrl: 0,
  rankPoints: 0,
  peakRankPoints: 0,
  championCount: 0,
  lastChampionSeason: 0,
  rankedWins: 0,
  rankedMatches: 0,
  rankedSeasonNumber: getCurrentRankedSeason().seasonNumber,
  selectedCharacter: 'masculino',
  selectedP2Character: 'feminino',
  selectedWeapon: 'knife',
  selectedP2Weapon: 'knife',
  unlockedWeapons: ['knife'],
  weaponKills: { knife: 0 },
  unlockedGoldenWeapons: [],
  unlockedDiamondWeapons: [],
  equippedWeaponSkins: {},
  characterAttributes: { ...ZERO_CHARACTER_ATTRIBUTES },
  attributePearls: { ...ZERO_ATTRIBUTE_PEARLS },
  selectedDeathEffect: 'tombstone',
  unlockedDeathEffects: ['tombstone'],
  selectedFrame: 'default',
  unlockedFrames: ['default'],
  selectedProfileEffect: 'none',
  unlockedProfileEffects: ['none'],
  selectedTitle: '',
  claimedTitles: [],
  selectedPet: '',
  unlockedPets: [],
  petMatches: {},
  equippedPetPendants: {},
  petPendantLetters: {},
  selectedOutfit: 'default',
  unlockedOutfits: ['default'],
  selectedOutfitColor: 'original',
  unlockedOutfitColors: ['original'],
  selectedEyes: 'default',
  unlockedEyes: ['default'],
  selectedMouth: 'none',
  unlockedMouths: ['none'],
  selectedHair: 'default',
  unlockedHairs: ['default'],
  selectedHairColor: 'original',
  unlockedHairColors: ['original'],
  selectedWings: 'none',
  unlockedWings: ['none'],
  selectedEarring: 'none',
  unlockedEarrings: ['none'],
  selectedHat: 'none',
  unlockedHats: ['none'],
  selectedChatBubble: 'classic',
  unlockedChatBubbles: ['classic'],
  selectedArena: 'random',
  difficulty: 'medium',
  matchesPlayed: 0,
  wins: 0,
  losses: 0,
  kills: 0,
  deaths: 0,
  headshots: 0,
  longestHitMeters: 0,
  bestTrainingStreak: 0,
  nickChangesUsed: 0,
  characterChangesUsed: 0,
  soundEnabled: true,
  friends: [],
  blockedUsers: [],
  weeklyRewards: { weekKey: '', claimedDays: [] },
  pioneer2026Granted: false,
  settings: { ...DEFAULT_SETTINGS },
};

export function sanitizePhotoUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.replace(/[\r\n]/g, '').trim().slice(0, 512);
  if (trimmed === '') return '';
  if (trimmed.startsWith('https://')) return trimmed;
  return '';
}

export function sanitizeAvatarId(value: unknown, fallback: ProfileAvatarId = 'avatar_01'): ProfileAvatarId {
  return typeof value === 'string' && VALID_AVATARS.includes(value as ProfileAvatarId)
    ? (value as ProfileAvatarId)
    : fallback;
}

export function sanitizeChar(value: unknown, fallback: CharacterId): CharacterId {
  return typeof value === 'string' && VALID_CHARACTERS.includes(value as CharacterId)
    ? (value as CharacterId)
    : fallback;
}

export function sanitizeWeapon(value: unknown, fallback: WeaponKind): WeaponKind {
  return typeof value === 'string' && VALID_WEAPONS.includes(value as WeaponKind)
    ? (value as WeaponKind)
    : fallback;
}

export function sanitizeWeaponSkin(value: unknown): WeaponSkinId {
  return value === 'diamond' ? 'diamond' : value === 'gold' ? 'gold' : 'default';
}

export function sanitizeDeathEffect(value: unknown, fallback: DeathEffectId): DeathEffectId {
  return typeof value === 'string' && VALID_DEATH_EFFECTS.includes(value as DeathEffectId)
    ? (value as DeathEffectId)
    : fallback;
}

export function sanitizeFrame(value: unknown, fallback: ProfileFrameId): ProfileFrameId {
  return typeof value === 'string' && VALID_FRAMES.includes(value as ProfileFrameId)
    ? (value as ProfileFrameId)
    : fallback;
}

export function sanitizeProfileEffect(value: unknown, fallback: ProfileEffectId): ProfileEffectId {
  return typeof value === 'string' && VALID_PROFILE_EFFECTS.includes(value as ProfileEffectId)
    ? (value as ProfileEffectId)
    : fallback;
}

export function sanitizeTitle(value: unknown): TitleId {
  if (value === '') return '';
  return typeof value === 'string' && VALID_TITLES.includes(value as Exclude<TitleId, ''>)
    ? (value as Exclude<TitleId, ''>)
    : '';
}

export function sanitizePet(value: unknown): PetId {
  if (value === '' || value === null || value === undefined) return '';
  return typeof value === 'string' && VALID_PETS.includes(value as OwnedPetId)
    ? (value as OwnedPetId)
    : '';
}

export function sanitizeOutfit(value: unknown, fallback: OutfitId = 'default'): OutfitId {
  return typeof value === 'string' && VALID_OUTFITS.includes(value as OutfitId)
    ? (value as OutfitId)
    : fallback;
}

export function sanitizeOutfitColor(
  value: unknown,
  fallback: OutfitColorId = 'original'
): OutfitColorId {
  return typeof value === 'string' && VALID_OUTFIT_COLORS.includes(value as OutfitColorId)
    ? (value as OutfitColorId)
    : fallback;
}

export function sanitizeEyes(value: unknown, fallback: EyeStyleId = 'default'): EyeStyleId {
  return typeof value === 'string' && VALID_EYES.includes(value as EyeStyleId)
    ? (value as EyeStyleId)
    : fallback;
}

export function sanitizeMouth(
  value: unknown,
  fallback: MouthAccessoryId = 'none'
): MouthAccessoryId {
  return typeof value === 'string' && VALID_MOUTHS.includes(value as MouthAccessoryId)
    ? (value as MouthAccessoryId)
    : fallback;
}

export function sanitizeWings(value: unknown, fallback: WingId = 'none'): WingId {
  return typeof value === 'string' && VALID_WINGS.includes(value as WingId)
    ? (value as WingId)
    : fallback;
}

export function sanitizeHair(value: unknown, fallback: HairId = 'default'): HairId {
  return typeof value === 'string' && VALID_HAIRS.includes(value as HairId)
    ? (value as HairId)
    : fallback;
}

export function sanitizeHairColor(
  value: unknown,
  fallback: HairColorId = 'original'
): HairColorId {
  return typeof value === 'string' && VALID_HAIR_COLORS.includes(value as HairColorId)
    ? (value as HairColorId)
    : fallback;
}

export function sanitizeEarring(value: unknown, fallback: EarringId = 'none'): EarringId {
  return typeof value === 'string' && VALID_EARRINGS.includes(value as EarringId)
    ? (value as EarringId)
    : fallback;
}

export function sanitizeHat(value: unknown, fallback: HatId = 'none'): HatId {
  return typeof value === 'string' && VALID_HATS.includes(value as HatId)
    ? (value as HatId)
    : fallback;
}

export function sanitizeChatBubble(
  value: unknown,
  fallback: ChatBubbleId = 'classic'
): ChatBubbleId {
  return sanitizeChatBubbleId(value) || fallback;
}

function sanitizeSettings(raw: Partial<GameSettings> | undefined): GameSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };

  const aimColor =
    typeof raw.aimColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.aimColor)
      ? raw.aimColor
      : DEFAULT_SETTINGS.aimColor;

  const aimStyle = VALID_AIM_STYLES.includes(raw.aimStyle as AimDotStyle)
    ? (raw.aimStyle as AimDotStyle)
    : DEFAULT_SETTINGS.aimStyle;

  const aimDotSize = VALID_AIM_SIZES.includes(raw.aimDotSize as AimDotSize)
    ? (raw.aimDotSize as AimDotSize)
    : DEFAULT_SETTINGS.aimDotSize;

  const aimLength = VALID_AIM_LENGTHS.includes(raw.aimLength as AimLength)
    ? (raw.aimLength as AimLength)
    : DEFAULT_SETTINGS.aimLength;

  const aimOpacity =
    typeof raw.aimOpacity === 'number' && Number.isFinite(raw.aimOpacity)
      ? Math.max(0.4, Math.min(1, raw.aimOpacity))
      : DEFAULT_SETTINGS.aimOpacity;

  const fpsCap = VALID_FPS_CAPS.includes(raw.fpsCap as FpsCap)
    ? (raw.fpsCap as FpsCap)
    : DEFAULT_SETTINGS.fpsCap;

  const resolutionMode = VALID_RESOLUTION_MODES.includes(raw.resolutionMode as ResolutionMode)
    ? (raw.resolutionMode as ResolutionMode)
    : DEFAULT_SETTINGS.resolutionMode;

  const graphicsQuality = VALID_GRAPHICS_QUALITIES.includes(
    raw.graphicsQuality as GraphicsQuality
  )
    ? (raw.graphicsQuality as GraphicsQuality)
    : DEFAULT_SETTINGS.graphicsQuality;

  return {
    aimColor,
    aimStyle,
    aimDotSize,
    aimLength,
    aimOpacity,
    showGhostArc:
      typeof raw.showGhostArc === 'boolean' ? raw.showGhostArc : DEFAULT_SETTINGS.showGhostArc,
    showSlingshot:
      typeof raw.showSlingshot === 'boolean'
        ? raw.showSlingshot
        : DEFAULT_SETTINGS.showSlingshot,
    fpsCap,
    showFpsCounter:
      typeof raw.showFpsCounter === 'boolean'
        ? raw.showFpsCounter
        : DEFAULT_SETTINGS.showFpsCounter,
    screenShake:
      typeof raw.screenShake === 'boolean' ? raw.screenShake : DEFAULT_SETTINGS.screenShake,
    resolutionMode,
    graphicsQuality,
  };
}

export function sanitizeProgress(parsed: Partial<PlayerProgress>): PlayerProgress {
  const unlockedWeapons = Array.isArray(parsed.unlockedWeapons)
    ? parsed.unlockedWeapons.filter((w): w is WeaponKind => VALID_WEAPONS.includes(w as WeaponKind))
    : [];
  const mergedWeapons = Array.from(new Set<WeaponKind>(['knife', ...unlockedWeapons]));

  const unlockedDeathEffects = Array.isArray(parsed.unlockedDeathEffects)
    ? parsed.unlockedDeathEffects.filter((d): d is DeathEffectId =>
        VALID_DEATH_EFFECTS.includes(d as DeathEffectId)
      )
    : [];
  const mergedEffects = Array.from(new Set<DeathEffectId>(['tombstone', ...unlockedDeathEffects]));

  const rankPoints =
    typeof parsed.rankPoints === 'number' && Number.isFinite(parsed.rankPoints)
      ? Math.max(0, Math.min(100000, Math.floor(parsed.rankPoints)))
      : 0;
  const peakRankPoints =
    typeof parsed.peakRankPoints === 'number' && Number.isFinite(parsed.peakRankPoints)
      ? Math.max(rankPoints, Math.min(100000, Math.floor(parsed.peakRankPoints)))
      : rankPoints;
  const rankedSeasonNumber =
    typeof parsed.rankedSeasonNumber === 'number' &&
    Number.isFinite(parsed.rankedSeasonNumber) &&
    parsed.rankedSeasonNumber >= 1
      ? Math.floor(parsed.rankedSeasonNumber)
      : getCurrentRankedSeason().seasonNumber;
  const rawChampionCount =
    typeof parsed.championCount === 'number' && Number.isFinite(parsed.championCount)
      ? Math.max(0, Math.min(999, Math.floor(parsed.championCount)))
      : 0;
  const rawLastChampionSeason =
    typeof parsed.lastChampionSeason === 'number' && Number.isFinite(parsed.lastChampionSeason)
      ? Math.max(0, Math.min(9999, Math.floor(parsed.lastChampionSeason)))
      : 0;
  // Backwards-compatible migration: if player already hit Champion (>= 4500) before tracking existed, credit 1x
  const championCount =
    rawChampionCount === 0 && peakRankPoints >= CHAMPION_MIN_POINTS ? 1 : rawChampionCount;
  const lastChampionSeason =
    rawLastChampionSeason === 0 && rankPoints >= CHAMPION_MIN_POINTS
      ? rankedSeasonNumber
      : rawLastChampionSeason;
  const rankedMatches =
    typeof parsed.rankedMatches === 'number' ? Math.max(0, Math.floor(parsed.rankedMatches)) : 0;

  const earnedRankRewards = getUnlockedRankRewards(peakRankPoints, rankedMatches);

  const pioneer2026Granted = Boolean(parsed.pioneer2026Granted) || isPioneer2026Window();

  const unlockedFrames = Array.isArray(parsed.unlockedFrames)
    ? parsed.unlockedFrames.filter((f): f is ProfileFrameId =>
        VALID_FRAMES.includes(f as ProfileFrameId)
      )
    : [];
  const mergedFrames = Array.from(
    new Set<ProfileFrameId>([
      'default',
      ...unlockedFrames,
      ...earnedRankRewards.frames,
      ...(pioneer2026Granted ? [PIONEER_2026_FRAME_ID] : []),
    ])
  );

  const unlockedProfileEffects = Array.isArray(parsed.unlockedProfileEffects)
    ? parsed.unlockedProfileEffects.filter((e): e is ProfileEffectId =>
        VALID_PROFILE_EFFECTS.includes(e as ProfileEffectId)
      )
    : [];
  const mergedProfileEffects = Array.from(
    new Set<ProfileEffectId>(['none', ...unlockedProfileEffects])
  );

  const rawClaimedTitles = Array.isArray(parsed.claimedTitles)
    ? parsed.claimedTitles.filter((t): t is Exclude<TitleId, ''> =>
        VALID_TITLES.includes(t as Exclude<TitleId, ''>)
      )
    : [];
  const claimedTitles = Array.from(
    new Set<Exclude<TitleId, ''>>([
      ...rawClaimedTitles,
      ...earnedRankRewards.titles,
      ...(pioneer2026Granted ? PIONEER_2026_TITLE_IDS : []),
    ])
  );

  const selectedWeapon = sanitizeWeapon(parsed.selectedWeapon, 'knife');
  const selectedP2Weapon = sanitizeWeapon(parsed.selectedP2Weapon, 'knife');
  const selectedDeathEffect = sanitizeDeathEffect(parsed.selectedDeathEffect, 'tombstone');
  const selectedFrame = sanitizeFrame(parsed.selectedFrame, 'default');
  const selectedProfileEffect = sanitizeProfileEffect(parsed.selectedProfileEffect, 'none');
  const rawTitle = sanitizeTitle(parsed.selectedTitle);
  const selectedTitle = rawTitle && claimedTitles.includes(rawTitle) ? rawTitle : '';

  const rawPets = Array.isArray(parsed.unlockedPets)
    ? parsed.unlockedPets.filter((p): p is OwnedPetId => VALID_PETS.includes(p as OwnedPetId))
    : [];
  const unlockedPets = Array.from(new Set<OwnedPetId>(rawPets));
  const rawSelectedPet = sanitizePet(parsed.selectedPet);
  const selectedPet: PetId = rawSelectedPet && unlockedPets.includes(rawSelectedPet) ? rawSelectedPet : '';

  const rawOutfits = Array.isArray(parsed.unlockedOutfits)
    ? parsed.unlockedOutfits.filter((o): o is OutfitId => VALID_OUTFITS.includes(o as OutfitId))
    : [];
  const unlockedOutfits = Array.from(new Set<OutfitId>(['default', ...rawOutfits]));
  const rawSelectedOutfit = sanitizeOutfit(parsed.selectedOutfit, 'default');
  const selectedOutfit: OutfitId = unlockedOutfits.includes(rawSelectedOutfit)
    ? rawSelectedOutfit
    : 'default';

  const rawEyes = Array.isArray(parsed.unlockedEyes)
    ? parsed.unlockedEyes.filter((e): e is EyeStyleId => VALID_EYES.includes(e as EyeStyleId))
    : [];
  const unlockedEyes = Array.from(new Set<EyeStyleId>(['default', ...rawEyes]));
  const rawSelectedEyes = sanitizeEyes(parsed.selectedEyes, 'default');
  const selectedEyes: EyeStyleId = unlockedEyes.includes(rawSelectedEyes)
    ? rawSelectedEyes
    : 'default';

  const rawOutfitColors = Array.isArray(parsed.unlockedOutfitColors)
    ? parsed.unlockedOutfitColors.filter((c): c is OutfitColorId =>
        VALID_OUTFIT_COLORS.includes(c as OutfitColorId)
      )
    : [];
  const unlockedOutfitColors = Array.from(new Set<OutfitColorId>(['original', ...rawOutfitColors]));
  const rawSelectedOutfitColor = sanitizeOutfitColor(parsed.selectedOutfitColor, 'original');
  const selectedOutfitColor: OutfitColorId = unlockedOutfitColors.includes(rawSelectedOutfitColor)
    ? rawSelectedOutfitColor
    : 'original';

  const rawMouths = Array.isArray(parsed.unlockedMouths)
    ? parsed.unlockedMouths.filter((m): m is MouthAccessoryId =>
        VALID_MOUTHS.includes(m as MouthAccessoryId)
      )
    : [];
  const unlockedMouths = Array.from(new Set<MouthAccessoryId>(['none', ...rawMouths]));
  const rawSelectedMouth = sanitizeMouth(parsed.selectedMouth, 'none');
  const selectedMouth: MouthAccessoryId = unlockedMouths.includes(rawSelectedMouth)
    ? rawSelectedMouth
    : 'none';

  const rawWings = Array.isArray(parsed.unlockedWings)
    ? parsed.unlockedWings.filter((w): w is WingId => VALID_WINGS.includes(w as WingId))
    : [];
  const unlockedWings = Array.from(new Set<WingId>(['none', ...rawWings]));
  const rawSelectedWings = sanitizeWings(parsed.selectedWings, 'none');
  const selectedWings: WingId = unlockedWings.includes(rawSelectedWings)
    ? rawSelectedWings
    : 'none';

  const rawHairs = Array.isArray(parsed.unlockedHairs)
    ? parsed.unlockedHairs.filter((h): h is HairId => VALID_HAIRS.includes(h as HairId))
    : [];
  const unlockedHairs = Array.from(new Set<HairId>(['default', ...rawHairs]));
  const rawSelectedHair = sanitizeHair(parsed.selectedHair, 'default');
  const selectedHair: HairId = unlockedHairs.includes(rawSelectedHair)
    ? rawSelectedHair
    : 'default';

  const rawHairColors = Array.isArray(parsed.unlockedHairColors)
    ? parsed.unlockedHairColors.filter((c): c is HairColorId =>
        VALID_HAIR_COLORS.includes(c as HairColorId)
      )
    : [];
  const unlockedHairColors = Array.from(new Set<HairColorId>(['original', ...rawHairColors]));
  const rawSelectedHairColor = sanitizeHairColor(parsed.selectedHairColor, 'original');
  const selectedHairColor: HairColorId = unlockedHairColors.includes(rawSelectedHairColor)
    ? rawSelectedHairColor
    : 'original';

  const rawEarrings = Array.isArray(parsed.unlockedEarrings)
    ? parsed.unlockedEarrings.filter((e): e is EarringId =>
        VALID_EARRINGS.includes(e as EarringId)
      )
    : [];
  const unlockedEarrings = Array.from(new Set<EarringId>(['none', ...rawEarrings]));
  const rawSelectedEarring = sanitizeEarring(parsed.selectedEarring, 'none');
  const selectedEarring: EarringId = unlockedEarrings.includes(rawSelectedEarring)
    ? rawSelectedEarring
    : 'none';

  const rawHats = Array.isArray(parsed.unlockedHats)
    ? parsed.unlockedHats.filter((h): h is HatId => VALID_HATS.includes(h as HatId))
    : [];
  const unlockedHats = Array.from(new Set<HatId>(['none', ...rawHats]));
  const rawSelectedHat = sanitizeHat(parsed.selectedHat, 'none');
  const selectedHat: HatId = unlockedHats.includes(rawSelectedHat) ? rawSelectedHat : 'none';

  const rawChatBubbles = Array.isArray(parsed.unlockedChatBubbles)
    ? parsed.unlockedChatBubbles.filter((b): b is ChatBubbleId =>
        VALID_CHAT_BUBBLES.includes(b as ChatBubbleId)
      )
    : [];
  const unlockedChatBubbles = Array.from(new Set<ChatBubbleId>(['classic', ...rawChatBubbles]));
  const rawSelectedChatBubble = sanitizeChatBubble(parsed.selectedChatBubble, 'classic');
  const selectedChatBubble: ChatBubbleId = unlockedChatBubbles.includes(rawSelectedChatBubble)
    ? rawSelectedChatBubble
    : 'classic';

  const nick =
    typeof parsed.playerNick === 'string' && parsed.playerNick.trim().length > 0
      ? parsed.playerNick.trim().slice(0, 16)
      : DEFAULT_PROGRESS.playerNick;

  const wins = typeof parsed.wins === 'number' ? Math.max(0, Math.floor(parsed.wins)) : 0;
  const matchesPlayed =
    typeof parsed.matchesPlayed === 'number'
      ? Math.max(wins, Math.floor(parsed.matchesPlayed))
      : wins;
  const losses =
    typeof parsed.losses === 'number'
      ? Math.max(0, Math.floor(parsed.losses))
      : Math.max(0, matchesPlayed - wins);

  return {
    ...DEFAULT_PROGRESS,
    playerNick: nick,
    photoUrl: sanitizePhotoUrl(parsed.photoUrl),
    selectedAvatarId: sanitizeAvatarId(parsed.selectedAvatarId, 'avatar_01'),
    xp: typeof parsed.xp === 'number' ? Math.max(0, Math.floor(parsed.xp)) : 0,
    coins:
      typeof parsed.coins === 'number'
        ? Math.max(0, Math.floor(parsed.coins))
        : DEFAULT_PROGRESS.coins,
    wDiamonds:
      typeof parsed.wDiamonds === 'number'
        ? Math.max(0, Math.floor(parsed.wDiamonds))
        : DEFAULT_PROGRESS.wDiamonds,
    gachaKeys:
      typeof parsed.gachaKeys === 'number' && Number.isFinite(parsed.gachaKeys)
        ? Math.max(0, Math.min(100000, Math.floor(parsed.gachaKeys)))
        : DEFAULT_PROGRESS.gachaKeys,
    vipLevel:
      typeof parsed.vipLevel === 'number'
        ? Math.max(0, Math.min(16, Math.floor(parsed.vipLevel)))
        : 0,
    totalSpentBrl:
      typeof parsed.totalSpentBrl === 'number' && Number.isFinite(parsed.totalSpentBrl)
        ? Math.max(0, Math.round(parsed.totalSpentBrl * 100) / 100)
        : 0,
    rankPoints,
    peakRankPoints,
    championCount,
    lastChampionSeason,
    rankedWins: typeof parsed.rankedWins === 'number' ? Math.max(0, Math.floor(parsed.rankedWins)) : 0,
    rankedMatches,
    rankedSeasonNumber,
    rankedBanUntilMs:
      typeof parsed.rankedBanUntilMs === 'number' && Number.isFinite(parsed.rankedBanUntilMs)
        ? Math.max(0, parsed.rankedBanUntilMs)
        : 0,
    rankedAbandonCount:
      typeof parsed.rankedAbandonCount === 'number' && Number.isFinite(parsed.rankedAbandonCount)
        ? Math.max(0, Math.min(20, Math.floor(parsed.rankedAbandonCount)))
        : 0,
    lastRankedAbandonAt:
      typeof parsed.lastRankedAbandonAt === 'number' && Number.isFinite(parsed.lastRankedAbandonAt)
        ? Math.max(0, parsed.lastRankedAbandonAt)
        : 0,
    matchesPlayed,
    wins,
    losses,
    kills:
      typeof parsed.kills === 'number' ? Math.max(0, Math.floor(parsed.kills)) : wins,
    deaths:
      typeof parsed.deaths === 'number' ? Math.max(0, Math.floor(parsed.deaths)) : losses,
    headshots: typeof parsed.headshots === 'number' ? Math.max(0, Math.floor(parsed.headshots)) : 0,
    longestHitMeters:
      typeof parsed.longestHitMeters === 'number'
        ? Math.max(0, Math.floor(parsed.longestHitMeters))
        : 0,
    bestTrainingStreak:
      typeof parsed.bestTrainingStreak === 'number'
        ? Math.max(0, Math.floor(parsed.bestTrainingStreak))
        : 0,
    nickChangesUsed:
      typeof parsed.nickChangesUsed === 'number' && Number.isFinite(parsed.nickChangesUsed)
        ? Math.max(0, Math.min(100000, Math.floor(parsed.nickChangesUsed)))
        : 0,
    characterChangesUsed:
      typeof parsed.characterChangesUsed === 'number' &&
      Number.isFinite(parsed.characterChangesUsed)
        ? Math.max(0, Math.min(100000, Math.floor(parsed.characterChangesUsed)))
        : 0,
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    selectedArena: 'random',
    difficulty: parsed.difficulty ?? DEFAULT_PROGRESS.difficulty,
    selectedCharacter: sanitizeChar(parsed.selectedCharacter, 'masculino'),
    selectedP2Character: sanitizeChar(parsed.selectedP2Character, 'feminino'),
    selectedWeapon: mergedWeapons.includes(selectedWeapon) ? selectedWeapon : 'knife',
    selectedP2Weapon: mergedWeapons.includes(selectedP2Weapon) ? selectedP2Weapon : 'knife',
    unlockedWeapons: mergedWeapons,
    weaponKills: (() => {
      const out: Partial<Record<WeaponKind, number>> = { knife: 0 };
      const raw = parsed.weaponKills;
      if (raw && typeof raw === 'object') {
        for (const w of VALID_WEAPONS) {
          const v = (raw as Partial<Record<WeaponKind, unknown>>)[w];
          if (typeof v === 'number' && Number.isFinite(v)) {
            out[w] = Math.max(0, Math.min(1000000, Math.floor(v)));
          }
        }
      }
      return out;
    })(),
    unlockedGoldenWeapons: (() => {
      const set = new Set<WeaponKind>();
      if (Array.isArray(parsed.unlockedGoldenWeapons)) {
        for (const w of parsed.unlockedGoldenWeapons) {
          if (VALID_WEAPONS.includes(w as WeaponKind)) set.add(w as WeaponKind);
        }
      }
      if (Array.isArray(parsed.unlockedDiamondWeapons)) {
        for (const w of parsed.unlockedDiamondWeapons) {
          if (VALID_WEAPONS.includes(w as WeaponKind)) set.add(w as WeaponKind);
        }
      }
      const rawKills = parsed.weaponKills;
      if (rawKills && typeof rawKills === 'object') {
        for (const w of VALID_WEAPONS) {
          const v = (rawKills as Partial<Record<WeaponKind, unknown>>)[w];
          if (typeof v === 'number' && v >= GOLD_SKIN_KILL_REQUIREMENT) {
            set.add(w);
          }
        }
      }
      return Array.from(set);
    })(),
    unlockedDiamondWeapons: (() => {
      const set = new Set<WeaponKind>();
      if (Array.isArray(parsed.unlockedDiamondWeapons)) {
        for (const w of parsed.unlockedDiamondWeapons) {
          if (VALID_WEAPONS.includes(w as WeaponKind)) set.add(w as WeaponKind);
        }
      }
      const rawKills = parsed.weaponKills;
      if (rawKills && typeof rawKills === 'object') {
        for (const w of VALID_WEAPONS) {
          const v = (rawKills as Partial<Record<WeaponKind, unknown>>)[w];
          if (typeof v === 'number' && v >= DIAMOND_SKIN_KILL_REQUIREMENT) {
            set.add(w);
          }
        }
      }
      return Array.from(set);
    })(),
    equippedWeaponSkins: (() => {
      const out: Partial<Record<WeaponKind, WeaponSkinId>> = {};
      const raw = parsed.equippedWeaponSkins;
      const unlockedGold = new Set<WeaponKind>();
      const unlockedDiamond = new Set<WeaponKind>();
      if (Array.isArray(parsed.unlockedGoldenWeapons)) {
        for (const w of parsed.unlockedGoldenWeapons) {
          if (VALID_WEAPONS.includes(w as WeaponKind)) unlockedGold.add(w as WeaponKind);
        }
      }
      if (Array.isArray(parsed.unlockedDiamondWeapons)) {
        for (const w of parsed.unlockedDiamondWeapons) {
          if (VALID_WEAPONS.includes(w as WeaponKind)) {
            unlockedDiamond.add(w as WeaponKind);
            unlockedGold.add(w as WeaponKind);
          }
        }
      }
      const rawKills = parsed.weaponKills;
      if (rawKills && typeof rawKills === 'object') {
        for (const w of VALID_WEAPONS) {
          const v = (rawKills as Partial<Record<WeaponKind, unknown>>)[w];
          if (typeof v === 'number' && v >= GOLD_SKIN_KILL_REQUIREMENT) {
            unlockedGold.add(w);
          }
          if (typeof v === 'number' && v >= DIAMOND_SKIN_KILL_REQUIREMENT) {
            unlockedDiamond.add(w);
          }
        }
      }
      if (raw && typeof raw === 'object') {
        for (const w of VALID_WEAPONS) {
          const val = (raw as Partial<Record<WeaponKind, unknown>>)[w];
          if (val === 'diamond' && unlockedDiamond.has(w)) {
            out[w] = 'diamond';
          } else if (val === 'gold' && unlockedGold.has(w)) {
            out[w] = 'gold';
          }
        }
      }
      return out;
    })(),
    characterAttributes: sanitizeCharacterAttributes(parsed.characterAttributes),
    attributePearls: sanitizeAttributePearls(parsed.attributePearls),
    selectedDeathEffect: mergedEffects.includes(selectedDeathEffect)
      ? selectedDeathEffect
      : 'tombstone',
    unlockedDeathEffects: mergedEffects,
    selectedFrame: mergedFrames.includes(selectedFrame) ? selectedFrame : 'default',
    unlockedFrames: mergedFrames,
    selectedProfileEffect: mergedProfileEffects.includes(selectedProfileEffect)
      ? selectedProfileEffect
      : 'none',
    unlockedProfileEffects: mergedProfileEffects,
    selectedTitle,
    claimedTitles,
    selectedPet,
    unlockedPets,
    petMatches: (() => {
      const out: Partial<Record<OwnedPetId, number>> = {};
      const raw = parsed.petMatches;
      if (raw && typeof raw === 'object') {
        for (const p of VALID_PETS) {
          const val = (raw as Partial<Record<OwnedPetId, unknown>>)[p];
          if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
            out[p] = Math.max(0, Math.min(1000000, Math.floor(val)));
          }
        }
      }
      return out;
    })(),
    equippedPetPendants: (() => {
      const out: Partial<Record<OwnedPetId, PetPendantId>> = {};
      const raw = parsed.equippedPetPendants;
      if (raw && typeof raw === 'object') {
        for (const p of VALID_PETS) {
          const val = (raw as Partial<Record<OwnedPetId, unknown>>)[p];
          if (typeof val === 'string' && VALID_PET_PENDANTS.includes(val as PetPendantId)) {
            out[p] = val as PetPendantId;
          }
        }
      }
      return out;
    })(),
    petPendantLetters: (() => {
      const out: Partial<Record<OwnedPetId, string>> = {};
      const raw = parsed.petPendantLetters;
      if (raw && typeof raw === 'object') {
        for (const p of VALID_PETS) {
          const val = (raw as Partial<Record<OwnedPetId, unknown>>)[p];
          if (typeof val === 'string') {
            const clean = val.trim().toUpperCase().replace(/[^A-Z]/g, '');
            if (clean.length > 0) out[p] = clean[0]!;
          }
        }
      }
      return out;
    })(),
    selectedOutfit,
    unlockedOutfits,
    selectedOutfitColor,
    unlockedOutfitColors,
    selectedEyes,
    unlockedEyes,
    selectedMouth,
    unlockedMouths,
    selectedHair,
    unlockedHairs,
    selectedHairColor,
    unlockedHairColors,
    selectedWings,
    unlockedWings,
    selectedEarring,
    unlockedEarrings,
    selectedHat,
    unlockedHats,
    selectedChatBubble,
    unlockedChatBubbles,
    friends: Array.isArray(parsed.friends)
      ? parsed.friends
          .filter(
            (f): f is FriendEntry =>
              Boolean(f && typeof f.nick === 'string' && f.nick.trim().length > 0)
          )
          .slice(0, 40)
          .map((f) => ({
            nick: f.nick.trim().slice(0, 24),
            uid: typeof f.uid === 'string' && f.uid.trim() ? f.uid.trim() : undefined,
            clientId: typeof f.clientId === 'string' && f.clientId.trim() ? f.clientId.trim() : undefined,
            characterId: sanitizeChar(f.characterId, 'masculino'),
            weaponKind: sanitizeWeapon(f.weaponKind, 'knife'),
            rankPoints:
              typeof f.rankPoints === 'number' && Number.isFinite(f.rankPoints)
                ? Math.max(0, Math.floor(f.rankPoints))
                : 0,
            vipLevel:
              typeof f.vipLevel === 'number'
                ? Math.max(0, Math.min(16, Math.floor(f.vipLevel)))
                : 0,
            selectedFrame: sanitizeFrame(f.selectedFrame, 'default'),
            selectedTitle: sanitizeTitle(f.selectedTitle),
            photoUrl: sanitizePhotoUrl(f.photoUrl),
            addedAt: typeof f.addedAt === 'number' ? f.addedAt : Date.now(),
          }))
      : [],
    blockedUsers: Array.isArray(parsed.blockedUsers)
      ? parsed.blockedUsers
          .filter(
            (b): b is BlockedUserEntry =>
              Boolean(b && typeof b.nick === 'string' && b.nick.trim().length > 0)
          )
          .slice(0, 100)
          .map((b) => ({
            nick: b.nick.trim().slice(0, 24),
            uid: typeof b.uid === 'string' && b.uid.trim() ? b.uid.trim().slice(0, 128) : undefined,
            clientId:
              typeof b.clientId === 'string' && b.clientId.trim()
                ? b.clientId.trim().slice(0, 64)
                : undefined,
            blockedAt: typeof b.blockedAt === 'number' ? b.blockedAt : Date.now(),
          }))
      : [],
    weeklyRewards: sanitizeWeeklyRewards(parsed.weeklyRewards),
    pioneer2026Granted,
    settings: sanitizeSettings(parsed.settings),
  };
}

export function loadProgress(): PlayerProgress {
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const k of LEGACY_KEYS) {
        const legacy = window.localStorage.getItem(k);
        if (legacy) {
          raw = legacy;
          break;
        }
      }
    }
    if (!raw) return sanitizeProgress({});
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return sanitizeProgress(parsed);
  } catch {
    return sanitizeProgress({});
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
