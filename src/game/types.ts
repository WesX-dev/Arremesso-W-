export type GameMode = 'ranked' | 'duel_online' | 'duel_ai' | 'duel_local' | 'training';
export type TeamSize = 1 | 2;
export type Difficulty = 'easy' | 'medium' | 'hard';
export type ArenaId =
  | 'vale_verde'
  | 'deserto_dourado'
  | 'pico_nevado'
  | 'arena_urbana'
  | 'costa_tropical'
  | 'jardim_sakura'
  | 'vulcao_abissal'
  | 'bosque_lunar';
export type ArenaSelection = ArenaId | 'random';
export type ArenaThemeTone = 'light' | 'dark';

import type { ChatBubbleId } from './chatBubbles';

export type CharacterId = 'masculino' | 'feminino';

export type OutfitId =
  | 'default'
  | 'spartan'
  | 'samurai'
  | 'paladin'
  | 'dark_knight'
  | 'frost_titan'
  | 'dragon_plate'
  | 'mecha_exo'
  | 'pajama'
  | 'summer'
  | 'elegant'
  | 'ninja'
  | 'kimono'
  | 'cool'
  | 'reaper'
  | 'witch'
  | 'pirate'
  | 'astronaut'
  | 'cyberpunk'
  | 'royal_noble'
  | 'pharaoh';

export type OutfitColorId =
  | 'original'
  | 'crimson'
  | 'royal_gold'
  | 'obsidian'
  | 'amethyst'
  | 'sapphire'
  | 'emerald'
  | 'arctic_white'
  | 'sakura_rose'
  | 'neon_cyan'
  | 'inferno_orange'
  | 'toxic_lime';

export type WingId =
  | 'none'
  | 'shadow_raven'
  | 'angry_dragon'
  | 'seraphim_light'
  | 'frost_phoenix'
  | 'cyber_plasma'
  | 'golden_valkyrie'
  | 'monarch_fairy'
  | 'emerald_viper'
  | 'blood_bat'
  | 'cosmic_nebula';

export type EyeStyleId =
  | 'default'
  | 'white_round'
  | 'fire'
  | 'sparkling'
  | 'slanted'
  | 'in_love'
  | 'sleepy'
  | 'star'
  | 'black'
  | 'pretty'
  | 'wink'
  | 'cyber_visor'
  | 'cat_slit'
  | 'galaxy'
  | 'money_eyes'
  | 'spiral_hypno'
  | 'ice_crystal'
  | 'crimson_sharingan'
  | 'rainbow'
  | 'angry_fierce'
  | 'happy_arc';

export type MouthAccessoryId =
  | 'none'
  | 'pacifier'
  | 'bubblegum'
  | 'ninja_mask'
  | 'toothpick'
  | 'lollipop'
  | 'rose_stem'
  | 'vampire_fangs'
  | 'cat_smile'
  | 'gold_grillz'
  | 'wheat_straw'
  | 'whistle'
  | 'cigarette_candy'
  | 'surgical_mask'
  | 'fire_breath'
  | 'mustache';

export type HairId =
  | 'default'
  | 'm_spiky'
  | 'm_undercut'
  | 'm_samurai_bun'
  | 'm_dreads'
  | 'm_long_wolf'
  | 'm_mohawk'
  | 'm_curly_afro'
  | 'm_curtain_kpop'
  | 'm_pompadour'
  | 'm_wild_flame'
  | 'f_twin_tails'
  | 'f_long_wavy'
  | 'f_high_ponytail'
  | 'f_chanel_bob'
  | 'f_braided_crown'
  | 'f_space_buns'
  | 'f_hime_cut'
  | 'f_curly_volume'
  | 'f_pixie_short'
  | 'f_drill_twins';

export type HairColorId =
  | 'original'
  | 'jet_black'
  | 'platinum_white'
  | 'crimson_red'
  | 'golden_blonde'
  | 'royal_purple'
  | 'sakura_pink'
  | 'electric_blue'
  | 'emerald_green'
  | 'fiery_orange'
  | 'silver_ash'
  | 'chestnut_brown';

export type EarringId =
  | 'none'
  | 'gold_hoop'
  | 'silver_cross'
  | 'crystal_drop'
  | 'ruby_flame'
  | 'moon_star'
  | 'dragon_fang'
  | 'cyber_neon'
  | 'pearl_chain'
  | 'lightning_bolt'
  | 'shadow_feather'
  | 'emerald_gem'
  | 'heart_ruby'
  | 'skull_silver'
  | 'sakura_blossom'
  | 'mini_sword'
  | 'golden_crown_ear'
  | 'sun_emblem'
  | 'ice_snowflake'
  | 'diamond_stud'
  | 'angel_wing_ear';

export type HatId =
  | 'none'
  | 'street_cap'
  | 'cowboy_hat'
  | 'royal_crown'
  | 'wizard_hat'
  | 'straw_hat'
  | 'samurai_kasa'
  | 'pirate_tricorn'
  | 'beanie'
  | 'top_hat'
  | 'viking_helm';

export type GachaRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

/**
 * Active weapon IDs. New Gacha weapons simply append to this union and to WEAPONS / WEAPON_SPRITE_SPECS.
 */
export type WeaponKind =
  | 'knife'
  | 'axe'
  | 'brick'
  | 'boomerang'
  | 'scissors'
  | 'katana'
  | 'dynamite'
  | 'tribal_spear'
  | 'explosive_barrel'
  | 'flip_flop'
  | 'rapier'
  | 'kunai'
  | 'snowball'
  | 'hammer'
  | 'christmas_tree'
  | 'trident'
  | 'broom'
  | 'frying_pan'
  | 'sword'
  | 'flower_bouquet'
  | 'medical_bag'
  | 'soccer_ball'
  | 'reaper_scythe'
  | 'wood_plank'
  | 'ankh_cross'
  | 'war_fan'
  | 'medieval_mace'
  | 'lotus_flower'
  | 'wood_log'
  | 'ninja_katana'
  | 'umbrella'
  | 'wooden_geta'
  | 'fridge'
  | 'toxic_potion'
  | 'candy_cane'
  | 'grenade'
  | 'ship_wheel'
  | 'cement_bag'
  | 'surfboard'
  | 'anvil'
  | 'pen'
  | 'sai'
  | 'egg'
  | 'celestial_boomerang'
  | 'plunger'
  | 'passion_boomerang'
  | 'horseshoe'
  | 'passion_arrow'
  | 'magic_lamp'
  | 'bamboo'
  | 'gas_cylinder'
  | 'turtle_shell'
  | 'water_jug'
  | 'japanese_lantern'
  | 'fruit_basket'
  | 'shadow_axe'
  | 'passion_shuriken'
  | 'japanese_amulet'
  | 'japanese_doll'
  | 'corn_cob'
  | 'gift_box'
  | 'champagne_bottle'
  | 'lipstick'
  | 'cutlery'
  | 'coconut'
  | 'royal_crown'
  | 'money_briefcase'
  | 'gift_sack'
  | 'speaker_box'
  | 'tire';

export type WeaponSkinId = 'default' | 'gold' | 'diamond';

export type CharacterAttributeId = 'attack' | 'defense' | 'damage' | 'aim';

export interface CharacterAttributes {
  attack: number;
  defense: number;
  damage: number;
  aim: number;
}

export interface AttributePearls {
  attack: number;
  defense: number;
  damage: number;
  aim: number;
}

export type OwnedPetId =
  | 'pig'
  | 'frog'
  | 'siamese_cat'
  | 'spider'
  | 'bat'
  | 'scorpion'
  | 'boar'
  | 'pitbull'
  | 'bear'
  | 'owl'
  | 'bull'
  | 'moose'
  | 'gorilla'
  | 'rhino'
  | 'tiger';
export type PetId = '' | OwnedPetId;
export type PetMovementType = 'ground' | 'flying';
export type MasteryPetPendantId = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
export type PetPendantId = 'none' | MasteryPetPendantId | 'vip_letter';

export interface PetPendantDef {
  id: Exclude<PetPendantId, 'none'>;
  name: string;
  shortName: string;
  requiredMatches: number;
  vipOnly?: boolean;
  accentColor: string;
  description: string;
}

export type BattlePowerId =
  | 'freeze'
  | 'double_shot'
  | 'triple_shot'
  | 'shield'
  | 'invisible'
  | 'paper_plane';

export interface ActiveBattlePowers {
  freeze: boolean;
  doubleShot: boolean;
  tripleShot: boolean;
  paperPlane: boolean;
}

export interface PetAttributes {
  bonusHp: number;
  bonusDamagePct: number;
  bonusCoinsPct: number;
  bonusXpPct: number;
}

export interface PetDef {
  id: OwnedPetId;
  name: string;
  rarity: GachaRarity;
  movementType: PetMovementType;
  movementLabel: string;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  attributes: PetAttributes;
  summaryBadges: string[];
}

export interface OutfitDef {
  id: OutfitId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  hasHelmet?: boolean;
  helmetLabel?: string;
  isArmor?: boolean;
  bonusAttributes?: Partial<CharacterAttributes>;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
  isAnimated?: boolean;
}

export interface EyeStyleDef {
  id: EyeStyleId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
}

export interface MouthAccessoryDef {
  id: MouthAccessoryId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
}

export interface WingDef {
  id: WingId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
  isExclusive?: boolean;
  isAnimated?: boolean;
}

export interface OutfitColorDef {
  id: OutfitColorId;
  name: string;
  shortName: string;
  swatchHex: string;
  trimHex: string;
  cost: number;
  currency: CurrencyType;
}

export interface HairDef {
  id: HairId;
  name: string;
  shortName: string;
  gender: 'unisex' | CharacterId;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
}

export interface HairColorDef {
  id: HairColorId;
  name: string;
  shortName: string;
  baseHex: string;
  shineHex: string;
  darkHex: string;
  cost: number;
  currency: CurrencyType;
}

export interface EarringDef {
  id: EarringId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
  isAnimated?: boolean;
}

export interface HatDef {
  id: HatId;
  name: string;
  shortName: string;
  rarity: GachaRarity;
  description: string;
  cost: number;
  currency: CurrencyType;
  accentColor: string;
  badgeLabel?: string;
}

export type DeathEffectId =
  | 'tombstone'
  | 'christmas_gift'
  | 'money_burst'
  | 'snowman_turn'
  | 'cherry_blossom'
  | 'trash_can'
  | 'shark_bite';

export type CustomFrameId =
  | 'cf_dragao_fogo'
  | 'cf_gelo_cristal'
  | 'cf_relogio_vapor'
  | 'cf_noite_estelar'
  | 'cf_raiz_floresta'
  | 'cf_abismo_kraken'
  | 'cf_ciber_neon'
  | 'cf_anjo_divino'
  | 'cf_morcego_rubi'
  | 'cf_farao_escaravelho'
  | 'cf_ferro_rebitado'
  | 'cf_prisma_alado'
  | 'cf_couro_escudo'
  | 'cf_fenix_solar'
  | 'cf_aco_safira'
  | 'cf_guardiao_elfico'
  | 'cf_cobre_real'
  | 'cf_cometa_galaxia'
  | 'cf_galhos_vivos'
  | 'cf_dragao_imperador'
  | 'cf_ossos_tribais'
  | 'cf_raposa_outono'
  | 'cf_basalto_magma'
  | 'cf_cristal_ametista'
  | 'cf_jade_sereno'
  | 'cf_ampulheta_ouro'
  | 'cf_pedra_areia'
  | 'cf_dragao_sombrio'
  | 'cf_correntes_ferro'
  | 'cf_lua_perolas'
  | 'cf_ferro_bronze'
  | 'cf_constelacao_ouro'
  | 'cf_bambu_zen'
  | 'cf_onda_perola'
  | 'cf_platina_gelo'
  | 'cf_meca_cristal'
  | 'cf_madeira_nobre'
  | 'cf_rosa_espinhos'
  | 'cf_corda_ancora'
  | 'cf_valquiria_ouro'
  | 'cf_tempestade_trovao'
  | 'cf_eclipse_astral'
  | 'cf_ceifador_espectral'
  | 'cf_coroa_imperial'
  | 'cf_sakura_katana'
  | 'cf_pioneiro_2026'
  | 'cf_top1_global'
  | 'cf_top2_global'
  | 'cf_top3_global';

export type ProfileFrameId =
  | 'default'
  | 'rank_bronze'
  | 'rank_prata'
  | 'rank_ouro'
  | 'rank_platina'
  | 'rank_esmeralda'
  | 'rank_diamante'
  | 'rank_rubi'
  | 'rank_mestre'
  | 'rank_grande_mestre'
  | 'rank_campeao'
  | CustomFrameId;

export type ProfileEffectId =
  | 'none'
  | 'golden_sparks'
  | 'starlight_glow'
  | 'electric_aura'
  | 'neon_petals'
  | 'shadow_flame'
  | 'cosmic_mist';

export type CustomTitleId =
  | 'ct_ambar'
  | 'ct_vazio'
  | 'ct_demonio'
  | 'ct_runico'
  | 'ct_trovao'
  | 'ct_solar'
  | 'ct_espectral'
  | 'ct_nevoa'
  | 'ct_tempo'
  | 'ct_vento'
  | 'ct_ferro'
  | 'ct_prisma'
  | 'ct_explorador'
  | 'ct_jade'
  | 'ct_cobre'
  | 'ct_serafim'
  | 'ct_dunas'
  | 'ct_estrelas'
  | 'ct_aco'
  | 'ct_cinzas'
  | 'ct_farao'
  | 'ct_sakura'
  | 'ct_tempestade'
  | 'ct_corais'
  | 'ct_celta'
  | 'ct_monarca'
  | 'ct_alquimista'
  | 'ct_magma'
  | 'ct_ceus'
  | 'ct_astronomo'
  | 'ct_druida'
  | 'ct_lunar'
  | 'ct_chama'
  | 'ct_glacial'
  | 'ct_paladino'
  | 'ct_sombras'
  | 'ct_mares'
  | 'ct_engenheiro'
  | 'ct_ciber'
  | 'ct_rosa'
  | 'ct_artico'
  | 'ct_eclipse'
  | 'ct_fenix'
  | 'ct_atlantida'
  | 'ct_selvagem'
  | 'ct_leao'
  | 'ct_fantasma'
  | 'ct_vampiro'
  | 'ct_horas'
  | 'ct_cristal'
  | 'ct_kraken'
  | 'ct_sol_lua'
  | 'ct_sultao'
  | 'ct_shogun'
  | 'ct_quantico'
  | 'ct_cogumelos'
  | 'ct_espinho'
  | 'ct_corsario'
  | 'ct_lorde'
  | 'ct_tita_cristal'
  | 'ct_relampago'
  | 'ct_supernova'
  | 'ct_ceifador'
  | 'ct_imperador'
  | 'ct_ronin'
  | 'ct_pioneiro_2026'
  | 'ct_fundador_2026'
  | 'ct_lenda_2026'
  | 'ct_top1_global'
  | 'ct_top2_global'
  | 'ct_top3_global';

export type TitleId =
  | ''
  | 'rank_bronze'
  | 'rank_prata'
  | 'rank_ouro'
  | 'rank_platina'
  | 'rank_esmeralda'
  | 'rank_diamante'
  | 'rank_rubi'
  | 'rank_mestre'
  | 'rank_grande_mestre'
  | 'rank_campeao'
  | CustomTitleId;

export type CurrencyType = 'coins' | 'wDiamonds';

export interface FriendEntry {
  nick: string;
  uid?: string;
  clientId?: string;
  characterId?: CharacterId;
  weaponKind?: WeaponKind;
  rankPoints?: number;
  vipLevel?: number;
  selectedFrame?: ProfileFrameId;
  selectedTitle?: TitleId;
  photoUrl?: string;
  addedAt: number;
}

export interface CharacterPalette {
  skin: string;
  skinShadow: string;
  blush: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  hair: string;
  hairShine: string;
  pants: string;
  shoes: string;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  genderLabel: string;
  description: string;
  palette: CharacterPalette;
}

export interface WeaponDef {
  id: WeaponKind;
  name: string;
  rarity: GachaRarity;
  spriteUrl?: string;
  damage: number;
  weight: number;
  speed: number;
  weightLabel: string;
  alignToVelocity: boolean;
  cost: number;
  currency: CurrencyType;
  inShop: boolean;
  accentColor: string;
  isNew?: boolean;
}

export interface DeathEffectDef {
  id: DeathEffectId;
  name: string;
  description: string;
  cost: number;
  currency: CurrencyType;
  previewColor: string;
  isNew?: boolean;
}

export interface ProfileFrameDef {
  id: ProfileFrameId;
  name: string;
  description: string;
  cost: number;
  currency: CurrencyType;
  vipUnlock?: number;
  rankTierUnlock?: string;
  rankTierLabel?: string;
  minRankPoints?: number;
  borderClass: string;
  ringGradient: string;
  animClass: string;
  accentColor: string;
  isCustomFrame?: boolean;
  customEffectLabel?: string;
  customCategory?: 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura';
  rarity?: TitleRarity;
  missionLabel?: string;
  rewardCoins?: number;
  getProgress?: (progress: PlayerProgress) => {
    current: number;
    target: number;
    completed: boolean;
  };
}

export interface ProfileEffectDef {
  id: ProfileEffectId;
  name: string;
  description: string;
  cost: number;
  currency: CurrencyType;
  vipUnlock?: number;
  previewGradient: string;
  animClass: string;
  accentColor: string;
}

export type TitleCrestType =
  | 'sword'
  | 'trophy'
  | 'skull'
  | 'crosshair'
  | 'crown'
  | 'comet'
  | 'scythe'
  | 'star'
  | 'shield'
  | 'spark'
  | 'silver_crest'
  | 'gold_crest'
  | 'diamond'
  | 'phoenix'
  | 'champion'
  | 'laurel'
  | 'flame'
  | 'gem'
  | 'dragon'
  | 'supreme_w';

export type ProfileAvatarId =
  | 'avatar_01'
  | 'avatar_02'
  | 'avatar_03'
  | 'avatar_04'
  | 'avatar_05'
  | 'avatar_06'
  | 'avatar_07'
  | 'avatar_08'
  | 'avatar_09'
  | 'avatar_10'
  | 'avatar_11'
  | 'avatar_12'
  | 'avatar_13'
  | 'avatar_14'
  | 'avatar_15'
  | 'avatar_16'
  | 'avatar_17'
  | 'avatar_18'
  | 'avatar_19'
  | 'avatar_20'
  | 'avatar_21'
  | 'avatar_22'
  | 'avatar_23'
  | 'avatar_24'
  | 'avatar_25'
  | 'avatar_26'
  | 'avatar_27'
  | 'avatar_28'
  | 'avatar_29'
  | 'avatar_30'
  | 'avatar_31'
  | 'avatar_32'
  | 'avatar_33'
  | 'avatar_34'
  | 'avatar_35'
  | 'avatar_36'
  | 'avatar_37'
  | 'avatar_38'
  | 'avatar_39'
  | 'avatar_40'
  | 'character';

export type TitleRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface TitleDef {
  id: Exclude<TitleId, ''>;
  name: string;
  missionLabel: string;
  crest: TitleCrestType;
  rarity: TitleRarity;
  hasGrandCrest?: boolean;
  rankTierReward?: string;
  isCustomBanner?: boolean;
  customEffectLabel?: string;
  customFontLabel?: string;
  customCategory?: 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura';
  coinPrice?: number;
  gradient: string;
  borderColor: string;
  textColor: string;
  glowColor: string;
  animClass: string;
  rewardCoins: number;
  getProgress: (progress: PlayerProgress) => {
    current: number;
    target: number;
    completed: boolean;
  };
}

export interface VipTierDef {
  level: number;
  name: string;
  minSpentBrl: number;
  bonusPercent: number;
  bonusWOnReach: number;
  badgeGradient: string;
  textColor: string;
  borderColor: string;
  perks: string[];
  unlockEffect?: ProfileEffectId;
}

export type PaymentMethodId = 'pix' | 'credit_card' | 'debit_card' | 'boleto' | 'wallet';

export interface RechargePackageDef {
  id: string;
  label: string;
  priceBrl: number;
  wDiamonds: number;
  bonusW: number;
  popular?: boolean;
  tag?: string;
}

export interface KeyRechargePackageDef {
  id: string;
  label: string;
  priceBrl: number;
  keys: number;
  bonusKeys: number;
  popular?: boolean;
  tag?: string;
}

export interface PublicPlayerProfile {
  uid: string;
  nick: string;
  photoUrl: string;
  avatarId?: ProfileAvatarId;
  level: number;
  xp: number;
  rankPoints: number;
  peakRankPoints: number;
  championCount?: number;
  vipLevel: number;
  selectedCharacter: CharacterId;
  selectedWeapon: WeaponKind;
  selectedWeaponSkin?: WeaponSkinId;
  selectedDeathEffect: DeathEffectId;
  selectedFrame: ProfileFrameId;
  selectedProfileEffect: ProfileEffectId;
  selectedTitle: TitleId;
  selectedPet?: PetId;
  selectedPetPendant?: PetPendantId;
  selectedPetPendantLetter?: string;
  selectedPetMatches?: number;
  selectedOutfit?: OutfitId;
  selectedOutfitColor?: OutfitColorId;
  selectedEyes?: EyeStyleId;
  selectedMouth?: MouthAccessoryId;
  selectedHair?: HairId;
  selectedHairColor?: HairColorId;
  selectedWings?: WingId;
  selectedEarring?: EarringId;
  selectedHat?: HatId;
  characterAttributes?: CharacterAttributes;
  wins: number;
  losses: number;
  kills: number;
  deaths: number;
  matchesPlayed: number;
  rankedWins: number;
  rankedMatches: number;
  headshots: number;
  longestHitMeters: number;
  isPublic?: boolean;
  updatedAt?: number;
}

export interface PurchaseLogEntry {
  id: string;
  uid: string;
  nick: string;
  packageId: string;
  label: string;
  amountBrl: number;
  wDiamondsGranted: number;
  keysGranted?: number;
  paymentMethod?: PaymentMethodId;
  vipLevelBefore: number;
  vipLevelAfter: number;
  createdAtMs: number;
}

export interface BotProfile {
  nick: string;
  characterId: CharacterId;
  level: number;
  rankPoints: number;
  vipLevel?: number;
  selectedFrame?: ProfileFrameId;
  selectedTitle?: TitleId;
  selectedPet?: PetId;
  selectedPetPendant?: PetPendantId;
  selectedPetPendantLetter?: string;
  selectedOutfit?: OutfitId;
  selectedOutfitColor?: OutfitColorId;
  selectedEyes?: EyeStyleId;
  selectedMouth?: MouthAccessoryId;
  selectedHair?: HairId;
  selectedHairColor?: HairColorId;
  selectedWings?: WingId;
  selectedEarring?: EarringId;
  selectedHat?: HatId;
}

export interface ArenaTheme {
  id: ArenaId;
  name: string;
  tone: ArenaThemeTone;
  skyTop: string;
  skyBottom: string;
  sunColor: string;
  sunGlow: string;
  cloudColor: string;
  farMountain: string;
  nearMountain: string;
  grassTop: string;
  grassShadow: string;
  dirtColor: string;
  dirtDark: string;
  propType: 'pine' | 'cactus' | 'snowpine' | 'rooftop' | 'palm' | 'sakura' | 'volcano' | 'moonpine';
  accentParticle: string;
}

export interface AimSnapshot {
  angleDeg: number;
  powerPct: number;
}

export interface FighterState {
  slotId: string;
  slotIndex: number;
  side: 'left' | 'right';
  clientId?: string;
  isBot?: boolean;
  label: string;
  level: number;
  rankPoints: number;
  vipLevel: number;
  selectedTitle: TitleId;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin: WeaponSkinId;
  characterAttributes: CharacterAttributes;
  deathEffectId: DeathEffectId;
  petId?: PetId;
  petPendant?: PetPendantId;
  petPendantLetter?: string;
  outfitId?: OutfitId;
  outfitColor?: OutfitColorId;
  eyesId?: EyeStyleId;
  mouthId?: MouthAccessoryId;
  hairId?: HairId;
  hairColor?: HairColorId;
  wingsId?: WingId;
  earringId?: EarringId;
  hatId?: HatId;
  x: number;
  y: number;
  fallVy: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  displayEnergy: number;
  freezeUsesLeft: number;
  paperPlaneUsesLeft: number;
  shieldUsesLeft: number;
  invisibleUsesLeft: number;
  shieldHp: number;
  shieldMaxHp: number;
  shieldTurns: number;
  shieldCooldownTurns: number;
  invisibleTurns: number;
  frozenTurns: number;
  facing: 1 | -1;
  hurtTimer: number;
  throwAnimTimer: number;
  dizzy: boolean;
  lastAim: AimSnapshot | null;
  hitCount: number;
  headshotCount: number;
  killCount: number;
  // Fluid continuous animation & 2nd-order spring physics state
  smoothAimPower: number;
  smoothAimAngle: number;
  squashX: number;
  squashY: number;
  squashVelX: number;
  squashVelY: number;
  bodyOffsetX: number;
  bodyVelX: number;
  bodyOffsetY: number;
  bodyVelY: number;
  torsoTilt: number;
  torsoTiltVel: number;
  headTilt: number;
  headTiltVel: number;
  hairSwing: number;
  hairSwingVel: number;
  readyBlend: number;
  stridePhase: number;
  lastLaunchAngle: number;
  terrainSlope: number;
  throwArmAngle: number;
  throwArmVel: number;
  frontArmAngle: number;
  frontArmVel: number;
  displayHp: number;
  damageTrailHp: number;
  blinkTimer: number;
  isBlinking: boolean;
  lookAngle: number;
  lookTargetX: number;
  lookTargetY: number;
  // Comic speech bubble emote
  emoteText: string | null;
  emoteEmojiId?: string | null;
  emoteBubbleId?: ChatBubbleId;
  emoteTimer: number;
  emoteMaxDuration?: number;
  // Death sequence animation state
  isDead: boolean;
  deathEffectUsed?: DeathEffectId;
  deathTimer: number;
  deathOffsetX: number;
  deathOffsetY: number;
  deathVx: number;
  deathVy: number;
  deathRot: number;
  deathScale: number;
  deathHidden: boolean;
  skyGlintSpawned?: boolean;
  skyTrailAccum?: number;
  victoryJumpTimer: number;
  // DDTank Turn Delay, walking & expressive pet reaction state
  delay: number;
  walkDir: -1 | 0 | 1;
  walkBlend: number;
  petReactTimer: number;
  petReactType: '' | 'owner_hit' | 'owner_headshot' | 'owner_victory' | 'owner_freeze';
  selfHitSurviving?: boolean;
  fallingIntoAbyss?: boolean;
}

export type TrainingDummyMode = 'target' | 'bot';

export interface TrainingTargetState {
  x: number;
  y: number;
  distanceMeters: number;
  shots: number;
  hits: number;
  headshots: number;
  streak: number;
  bestStreak: number;
  lastDamage: number;
  flinchTimer: number;
  recoilAngle: number;
  recoilVel: number;
  squashX: number;
  squashY: number;
  squashVelX: number;
  squashVelY: number;
}

export interface Projectile {
  id: number;
  owner: 'left' | 'right';
  ownerSlotId: string;
  kind: WeaponKind;
  skin: WeaponSkinId;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  angle: number;
  prevAngle: number;
  spinSpeed: number;
  alignToVelocity: boolean;
  gravityScale: number;
  windResistance: number;
  headshotMultBonus: number;
  damage: number;
  radius: number;
  active: boolean;
  specialKind?: 'normal' | 'freeze' | 'paper_plane';
  trail: Array<{ x: number; y: number }>;
  age: number;
}

export interface StuckWeapon {
  x: number;
  y: number;
  angle: number;
  kind: WeaponKind;
  skin?: WeaponSkinId;
  attachedTo?: string;
  offsetX?: number;
  offsetY?: number;
  ttl: number;
  wobbleTimer: number;
  wobbleAmp: number;
}

export interface SceneCloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface SceneProp {
  x: number;
  scale: number;
  seed: number;
}

export interface TerrainImpactMark {
  id: number;
  x: number;
  y: number;
  slope: number;
  radius: number;
  life: number;
  maxLife: number;
  ringLife: number;
  maxRingLife: number;
  seed: number;
}

export type CraterEffectStyle =
  | 'explosive'
  | 'frost'
  | 'blade'
  | 'heavy'
  | 'nature'
  | 'floral'
  | 'golden'
  | 'mythic_dark'
  | 'mythic_sea'
  | 'medical'
  | 'sport'
  | 'wood'
  | 'wind';

export interface TerrainCrater {
  id: number;
  x: number;
  radius: number;
  depth: number;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  effectStyle: CraterEffectStyle;
  accentColor: string;
  createdAt: number;
  seed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape:
    | 'circle'
    | 'rect'
    | 'star'
    | 'ring'
    | 'groundring'
    | 'clod'
    | 'blade'
    | 'puff'
    | 'ribbon'
    | 'streamer'
    | 'glint'
    | 'spark'
    | 'slash'
    | 'comicburst'
    | 'bolt'
    | 'ghost'
    | 'shard'
    | 'iceblock'
    | 'meteor'
    | 'ember'
    | 'shockwave'
    | 'vortex'
    | 'tombstone'
    | 'giftbox'
    | 'fish'
    | 'puddle'
    | 'feather'
    | 'snowflake'
    | 'droplet'
    | 'sprite_frag'
    | 'heart'
    | 'petal'
    | 'ko_emblem'
    | 'cartoon_cloud'
    | 'smoke_ring'
    | 'speed_burst'
    | 'impact_flash'
    | 'cash_bill'
    | 'gold_coin'
    | 'money_pile'
    | 'snowman_prop'
    | 'trash_can_prop'
    | 'shark_jaw';
  rotation: number;
  vRot: number;
  secondaryColor?: string;
  weaponKind?: WeaponKind;
  weaponSkin?: WeaponSkinId;
  fragIndex?: number;
}

export interface PowerFloatAlert {
  id: number;
  kind:
    | 'freeze'
    | 'double_shot'
    | 'triple_shot'
    | 'double_triple'
    | 'freeze_double'
    | 'freeze_triple'
    | 'shield'
    | 'invisible'
    | 'paper_plane';
  fighterLabel: string;
  side: 'left' | 'right';
  worldX: number;
  worldY: number;
  age: number;
  maxAge: number;
  stage: 'equip' | 'launch';
}

export interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
  comicBurst?: boolean;
}

export type TurnPhase =
  | 'AIMING'
  | 'AI_THINKING'
  | 'REMOTE_WAITING'
  | 'FLYING'
  | 'IMPACT_PAUSE'
  | 'FINISH_HIM'
  | 'DEATH_ANIM'
  | 'KILLCAM'
  | 'MATCH_END';

export interface KillCamHudState {
  active: boolean;
  progress: number;
  impactProgress: number;
  isSlowMo: boolean;
  speedMultiplier: number;
  killerLabel: string;
  killerCharacterId: CharacterId;
  killerWeaponKind: WeaponKind;
  killerSide: 'left' | 'right';
  victimLabel: string;
  victimCharacterId: CharacterId;
  victimSide: 'left' | 'right';
  wasHeadshot: boolean;
  lethalDamage: number;
  distanceMeters: number;
  deathEffectLabel: string;
}

export interface MatchParticipantSummary {
  slotId: string;
  side: 'left' | 'right';
  label: string;
  level: number;
  rankPoints: number;
  vipLevel?: number;
  selectedTitle?: TitleId;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  petId?: PetId;
  petPendant?: PetPendantId;
  petPendantLetter?: string;
  outfitId?: OutfitId;
  outfitColor?: OutfitColorId;
  eyesId?: EyeStyleId;
  mouthId?: MouthAccessoryId;
  hairId?: HairId;
  hairColor?: HairColorId;
  wingsId?: WingId;
  earringId?: EarringId;
  hatId?: HatId;
  isDead: boolean;
  isLocal: boolean;
  kills: number;
  headshots: number;
  hits: number;
}

export interface MatchSummary {
  mode: GameMode;
  teamSize?: TeamSize;
  arenaId?: ArenaId;
  isRanked?: boolean;
  winner: 'left' | 'right' | 'training_complete';
  localSide?: 'left' | 'right';
  roomCode?: string;
  winnerLabel: string;
  opponentNick: string;
  opponentLevel: number;
  opponentRankPoints?: number;
  rankPointsBefore?: number;
  rankPointsAfter?: number;
  rankDelta?: number;
  rankPromoted?: boolean;
  rankDemoted?: boolean;
  coinsEarned: number;
  wDiamondsEarned?: number;
  keysEarned?: number;
  pearlsEarned?: AttributePearls;
  localWeaponUsed?: WeaponKind;
  goldenSkinJustUnlocked?: WeaponKind;
  diamondSkinJustUnlocked?: WeaponKind;
  petPendantJustUnlocked?: { petId: OwnedPetId; pendantId: MasteryPetPendantId; matches: number };
  xpEarned: number;
  xpBefore?: number;
  xpAfter?: number;
  kills: number;
  deaths: number;
  headshots: number;
  hits: number;
  totalShots: number;
  longestHitMeters: number;
  bestStreak: number;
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
  leftEyesId?: EyeStyleId;
  rightEyesId?: EyeStyleId;
  leftMouthId?: MouthAccessoryId;
  rightMouthId?: MouthAccessoryId;
  leftHairId?: HairId;
  rightHairId?: HairId;
  leftHairColor?: HairColorId;
  rightHairColor?: HairColorId;
  leftWingsId?: WingId;
  rightWingsId?: WingId;
  leftEarringId?: EarringId;
  rightEarringId?: EarringId;
  leftHatId?: HatId;
  rightHatId?: HatId;
  participants?: MatchParticipantSummary[];
  hasKillCam?: boolean;
  isNewBestStreak?: boolean;
}

export interface HudFighterItem {
  slotId: string;
  side: 'left' | 'right';
  label: string;
  level: number;
  rankPoints: number;
  vipLevel?: number;
  selectedTitle?: TitleId;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  petId?: PetId;
  petPendant?: PetPendantId;
  petPendantLetter?: string;
  outfitId?: OutfitId;
  outfitColor?: OutfitColorId;
  eyesId?: EyeStyleId;
  mouthId?: MouthAccessoryId;
  hairId?: HairId;
  hairColor?: HairColorId;
  wingsId?: WingId;
  earringId?: EarringId;
  hatId?: HatId;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  freezeUsesLeft: number;
  paperPlaneUsesLeft: number;
  shieldUsesLeft: number;
  invisibleUsesLeft: number;
  shieldHp: number;
  shieldMaxHp: number;
  shieldTurns: number;
  shieldCooldownTurns: number;
  invisibleTurns: number;
  delay: number;
  frozenTurns: number;
  dizzy: boolean;
  isDead: boolean;
  isBot?: boolean;
  lastAim: AimSnapshot | null;
}

export interface TurnOrderEntry {
  slotId: string;
  side: 'left' | 'right';
  label: string;
  delay: number;
  isActive: boolean;
  frozenTurns: number;
  isLocal: boolean;
}

export type CameraZoomMode = 'normal' | 'medium' | 'overview';

export interface HudSnapshot {
  phase: TurnPhase;
  teamSize: TeamSize;
  activeTurn: 'left' | 'right';
  activeSlotId: string;
  localSide: 'left' | 'right';
  localSlotId: string;
  leftFighter: HudFighterItem;
  rightFighter: HudFighterItem;
  leftTeam: HudFighterItem[];
  rightTeam: HudFighterItem[];
  turnOrder: TurnOrderEntry[];
  wind: number;
  distanceMeters: number;
  isDragging: boolean;
  isWalking: boolean;
  estimatedShotDelay: number;
  canStealNextTurn: boolean;
  currentAim: AimSnapshot | null;
  turnBanner: string | null;
  turnTimeLeft: number;
  turnTimeLimit: number;
  selectedPowers: ActiveBattlePowers;
  trainingTarget: TrainingTargetState | null;
  trainingDummyMode?: TrainingDummyMode;
  trainingDeathEffectId?: DeathEffectId;
  isFinishHim: boolean;
  zoomMode: CameraZoomMode;
  zoomPercent: number;
  killCam?: KillCamHudState | null;
}

export type AimDotStyle = 'circle' | 'diamond' | 'cross' | 'dashed';
export type AimDotSize = 'small' | 'medium' | 'large';
export type AimLength = 'short' | 'medium' | 'long';
export type FpsCap = 30 | 60 | 90 | 120 | 'unlimited';
export type ResolutionMode = 'native' | 'balanced' | 'performance';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GameSettings {
  aimColor: string;
  aimStyle: AimDotStyle;
  aimDotSize: AimDotSize;
  aimLength: AimLength;
  aimOpacity: number;
  showGhostArc: boolean;
  showSlingshot: boolean;
  fpsCap: FpsCap;
  showFpsCounter: boolean;
  screenShake: boolean;
  resolutionMode: ResolutionMode;
  graphicsQuality: GraphicsQuality;
}

export interface PlayerProgress {
  playerNick: string;
  photoUrl: string;
  selectedAvatarId: ProfileAvatarId;
  xp: number;
  coins: number;
  wDiamonds: number;
  gachaKeys: number;
  vipLevel: number;
  totalSpentBrl: number;
  rankPoints: number;
  peakRankPoints: number;
  championCount: number;
  lastChampionSeason?: number;
  rankedWins: number;
  rankedMatches: number;
  rankedSeasonNumber: number;
  rankedBanUntilMs?: number;
  rankedAbandonCount?: number;
  lastRankedAbandonAt?: number;
  selectedCharacter: CharacterId;
  selectedP2Character: CharacterId;
  selectedWeapon: WeaponKind;
  selectedP2Weapon: WeaponKind;
  unlockedWeapons: WeaponKind[];
  weaponKills: Partial<Record<WeaponKind, number>>;
  unlockedGoldenWeapons: WeaponKind[];
  unlockedDiamondWeapons?: WeaponKind[];
  equippedWeaponSkins: Partial<Record<WeaponKind, WeaponSkinId>>;
  characterAttributes: CharacterAttributes;
  attributePearls: AttributePearls;
  selectedDeathEffect: DeathEffectId;
  unlockedDeathEffects: DeathEffectId[];
  selectedFrame: ProfileFrameId;
  unlockedFrames: ProfileFrameId[];
  selectedProfileEffect: ProfileEffectId;
  unlockedProfileEffects: ProfileEffectId[];
  selectedTitle: TitleId;
  claimedTitles: Exclude<TitleId, ''>[];
  selectedPet: PetId;
  unlockedPets: OwnedPetId[];
  petMatches: Partial<Record<OwnedPetId, number>>;
  equippedPetPendants: Partial<Record<OwnedPetId, PetPendantId>>;
  petPendantLetters: Partial<Record<OwnedPetId, string>>;
  selectedOutfit: OutfitId;
  unlockedOutfits: OutfitId[];
  selectedOutfitColor: OutfitColorId;
  unlockedOutfitColors: OutfitColorId[];
  selectedEyes: EyeStyleId;
  unlockedEyes: EyeStyleId[];
  selectedMouth: MouthAccessoryId;
  unlockedMouths: MouthAccessoryId[];
  selectedHair: HairId;
  unlockedHairs: HairId[];
  selectedHairColor: HairColorId;
  unlockedHairColors: HairColorId[];
  selectedWings: WingId;
  unlockedWings: WingId[];
  selectedEarring: EarringId;
  unlockedEarrings: EarringId[];
  selectedHat: HatId;
  unlockedHats: HatId[];
  selectedChatBubble?: ChatBubbleId;
  unlockedChatBubbles?: ChatBubbleId[];
  selectedArena: ArenaSelection;
  difficulty: Difficulty;
  matchesPlayed: number;
  wins: number;
  losses: number;
  kills: number;
  deaths: number;
  headshots: number;
  longestHitMeters: number;
  bestTrainingStreak: number;
  nickChangesUsed: number;
  characterChangesUsed: number;
  soundEnabled: boolean;
  friends: FriendEntry[];
  blockedUsers: BlockedUserEntry[];
  weeklyRewards?: WeeklyRewardsState;
  pioneer2026Granted?: boolean;
  settings: GameSettings;
}

export type WeeklyRewardDayIndex = 0 | 1 | 2 | 3 | 4;

export interface WeeklyRewardsState {
  /** Monotonically increasing Monday-anchored week identifier (e.g. "2026-W52") */
  weekKey: string;
  /** Claimed weekday slots for this week: 0=Seg, 1=Ter, 2=Qua, 3=Qui, 4=Sex */
  claimedDays: WeeklyRewardDayIndex[];
}

export interface BlockedUserEntry {
  nick: string;
  uid?: string;
  clientId?: string;
  blockedAt: number;
}

export type ReportReasonId =
  | 'cheating'
  | 'offensive_language'
  | 'harassment'
  | 'inappropriate_nick'
  | 'match_sabotage'
  | 'spam';

export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export type ReportContext = 'profile' | 'chat' | 'room' | 'match';

export interface PlayerReportRecord {
  id: string;
  reporterUid: string;
  reporterNick: string;
  reportedUid: string;
  reportedNick: string;
  reason: ReportReasonId;
  details: string;
  context: ReportContext;
  status: ReportStatus;
  adminNote?: string;
  createdAtMs: number;
  updatedAtMs?: number;
}
