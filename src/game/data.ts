import type {
  ArenaId,
  ArenaSelection,
  ArenaTheme,
  BotProfile,
  CharacterDef,
  CharacterId,
  CraterEffectStyle,
  DeathEffectDef,
  DeathEffectId,
  GameMode,
  MasteryPetPendantId,
  OwnedPetId,
  PetAttributes,
  PetDef,
  PetId,
  PetPendantDef,
  PetPendantId,
  PlayerProgress,
  WeaponDef,
  WeaponKind,
} from './types.ts';
import { buildBotRosterProfiles } from './botProfiles.ts';
import {
  ANKH_CROSS_SPRITE_URL,
  ANVIL_SPRITE_URL,
  AXE_SPRITE_URL,
  BAMBOO_SPRITE_URL,
  BOOMERANG_SPRITE_URL,
  BRICK_SPRITE_URL,
  BROOM_SPRITE_URL,
  CANDY_CANE_SPRITE_URL,
  CELESTIAL_BOOMERANG_SPRITE_URL,
  CEMENT_BAG_SPRITE_URL,
  CHAMPAGNE_BOTTLE_SPRITE_URL,
  CHRISTMAS_TREE_SPRITE_URL,
  COCONUT_SPRITE_URL,
  CORN_COB_SPRITE_URL,
  CUTLERY_SPRITE_URL,
  DYNAMITE_SPRITE_URL,
  EGG_SPRITE_URL,
  EXPLOSIVE_BARREL_SPRITE_URL,
  FLIP_FLOP_SPRITE_URL,
  FLOWER_BOUQUET_SPRITE_URL,
  FRIDGE_SPRITE_URL,
  FRUIT_BASKET_SPRITE_URL,
  FRYING_PAN_SPRITE_URL,
  GAS_CYLINDER_SPRITE_URL,
  GIFT_BOX_SPRITE_URL,
  GIFT_SACK_SPRITE_URL,
  GRENADE_SPRITE_URL,
  HAMMER_SPRITE_URL,
  HORSESHOE_SPRITE_URL,
  JAPANESE_AMULET_SPRITE_URL,
  JAPANESE_DOLL_SPRITE_URL,
  JAPANESE_LANTERN_SPRITE_URL,
  KATANA_SPRITE_URL,
  KUNAI_SPRITE_URL,
  LIPSTICK_SPRITE_URL,
  LOTUS_FLOWER_SPRITE_URL,
  MAGIC_LAMP_SPRITE_URL,
  MEDICAL_BAG_SPRITE_URL,
  MEDIEVAL_MACE_SPRITE_URL,
  MONEY_BRIEFCASE_SPRITE_URL,
  NINJA_KATANA_SPRITE_URL,
  PASSION_ARROW_SPRITE_URL,
  PASSION_BOOMERANG_SPRITE_URL,
  PASSION_SHURIKEN_SPRITE_URL,
  PEN_SPRITE_URL,
  PLUNGER_SPRITE_URL,
  RAPIER_SPRITE_URL,
  REAPER_SCYTHE_SPRITE_URL,
  ROYAL_CROWN_SPRITE_URL,
  SAI_SPRITE_URL,
  SCISSORS_SPRITE_URL,
  SHADOW_AXE_SPRITE_URL,
  SHIP_WHEEL_SPRITE_URL,
  SNOWBALL_SPRITE_URL,
  SOCCER_BALL_SPRITE_URL,
  SPEAKER_BOX_SPRITE_URL,
  STARTER_KNIFE_SPRITE_URL,
  SURFBOARD_SPRITE_URL,
  SWORD_SPRITE_URL,
  TIRE_SPRITE_URL,
  TOXIC_POTION_SPRITE_URL,
  TRIBAL_SPEAR_SPRITE_URL,
  TRIDENT_SPRITE_URL,
  TURTLE_SHELL_SPRITE_URL,
  UMBRELLA_SPRITE_URL,
  WAR_FAN_SPRITE_URL,
  WATER_JUG_SPRITE_URL,
  WOOD_LOG_SPRITE_URL,
  WOOD_PLANK_SPRITE_URL,
  WOODEN_GETA_SPRITE_URL,
} from './weaponSprites.ts';

export const ASSETS = {
  heroArena: '/src/assets/images/backdrop_hero_hills_1797771828269.webp',
  modeRanked: '/src/assets/images/backdrop_ranked_colosseum_1797771831684.webp',
  modeOnline: '/src/assets/images/backdrop_online_sky_islands_1797771830758.webp',
  modeLocal2p: '/src/assets/images/backdrop_local_canyon_1797771830372.webp',
  modeTraining: '/src/assets/images/mode_treino_1797270399651.webp',
} as const;

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'masculino',
    name: 'Masculino',
    genderLabel: 'Guerreiro Encapuzado',
    description: 'Estilo RPG pintado com capuz de couro costurado, braceiras com rebites metálicos e olhar destemido.',
    palette: {
      skin: '#f6c79c',
      skinShadow: '#cc8658',
      blush: 'rgba(224, 114, 72, 0.45)',
      primary: '#7c4524',
      primaryLight: '#b36b3b',
      primaryDark: '#472410',
      secondary: '#4b3f6b',
      accent: '#f5e6cc',
      hair: '#693618',
      hairShine: '#c27b44',
      pants: '#3a455e',
      shoes: '#6e3a1c',
    },
  },
  {
    id: 'feminino',
    name: 'Feminino',
    genderLabel: 'Caçadora Encapuzada',
    description: 'Estilo RPG pintado com capuz carmesim de couro, colete trançado, braceiras com rebites e postura ágil.',
    palette: {
      skin: '#f8cba4',
      skinShadow: '#cf885e',
      blush: 'rgba(228, 108, 86, 0.46)',
      primary: '#9e2638',
      primaryLight: '#d44c5e',
      primaryDark: '#59121e',
      secondary: '#7a4424',
      accent: '#f7ead6',
      hair: '#6e321a',
      hairShine: '#c97c4a',
      pants: '#363b4f',
      shoes: '#6b371b',
    },
  },
];

export const CHARACTER_MAP: Record<CharacterId, CharacterDef> = CHARACTERS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CharacterId, CharacterDef>
);

// Arsenal of Weapons: Starter Free Knife + 9 Gacha Chest Weapons (Comum to Lendária)
export const WEAPONS: WeaponDef[] = [
  {
    id: 'knife',
    name: 'Faca de Combate',
    rarity: 'common',
    spriteUrl: STARTER_KNIFE_SPRITE_URL,
    damage: 24,
    weight: 0.9,
    speed: 1.05,
    weightLabel: 'Equilibrada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    accentColor: '#38bdf8',
  },
  {
    id: 'brick',
    name: 'Tijolo',
    rarity: 'common',
    spriteUrl: BRICK_SPRITE_URL,
    damage: 26,
    weight: 1.18,
    speed: 0.94,
    weightLabel: 'Pesado',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ea580c',
  },
  {
    id: 'scissors',
    name: 'Tesoura',
    rarity: 'common',
    spriteUrl: SCISSORS_SPRITE_URL,
    damage: 25,
    weight: 0.82,
    speed: 1.08,
    weightLabel: 'Leve',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#94a3b8',
  },
  {
    id: 'flip_flop',
    name: 'Chinelo',
    rarity: 'common',
    spriteUrl: FLIP_FLOP_SPRITE_URL,
    damage: 25,
    weight: 0.78,
    speed: 1.1,
    weightLabel: 'Ultra Leve',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#d97706',
  },
  {
    id: 'axe',
    name: 'Machado',
    rarity: 'uncommon',
    spriteUrl: AXE_SPRITE_URL,
    damage: 29,
    weight: 1.08,
    speed: 0.98,
    weightLabel: 'Firme',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#34d399',
  },
  {
    id: 'explosive_barrel',
    name: 'Barril Explosivo',
    rarity: 'uncommon',
    spriteUrl: EXPLOSIVE_BARREL_SPRITE_URL,
    damage: 31,
    weight: 1.24,
    speed: 0.91,
    weightLabel: 'Explosivo',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f97316',
  },
  {
    id: 'boomerang',
    name: 'Bumerangue',
    rarity: 'rare',
    spriteUrl: BOOMERANG_SPRITE_URL,
    damage: 30,
    weight: 0.76,
    speed: 1.14,
    weightLabel: 'Aerodinâmico',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#38bdf8',
  },
  {
    id: 'dynamite',
    name: 'Dinamite',
    rarity: 'rare',
    spriteUrl: DYNAMITE_SPRITE_URL,
    damage: 33,
    weight: 1.04,
    speed: 0.97,
    weightLabel: 'Explosiva',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'katana',
    name: 'Katana',
    rarity: 'epic',
    spriteUrl: KATANA_SPRITE_URL,
    damage: 36,
    weight: 0.88,
    speed: 1.12,
    weightLabel: 'Precisa',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#a855f7',
  },
  {
    id: 'tribal_spear',
    name: 'Lança da Tribo',
    rarity: 'legendary',
    spriteUrl: TRIBAL_SPEAR_SPRITE_URL,
    damage: 40,
    weight: 0.86,
    speed: 1.18,
    weightLabel: 'Lendária',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  // --- 10 NOVAS ARMAS (Comum a Mítica · Lança / Girando) ---
  {
    id: 'hammer',
    name: 'Martelo',
    rarity: 'common',
    spriteUrl: HAMMER_SPRITE_URL,
    damage: 27,
    weight: 1.14,
    speed: 0.96,
    weightLabel: 'Pesado',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#94a3b8',
  },
  {
    id: 'broom',
    name: 'Vassoura',
    rarity: 'common',
    spriteUrl: BROOM_SPRITE_URL,
    damage: 25,
    weight: 0.8,
    speed: 1.09,
    weightLabel: 'Leve',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#eab308',
  },
  {
    id: 'frying_pan',
    name: 'Frigideira',
    rarity: 'common',
    spriteUrl: FRYING_PAN_SPRITE_URL,
    damage: 26,
    weight: 1.06,
    speed: 1.0,
    weightLabel: 'Firme',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'rapier',
    name: 'Esgrima',
    rarity: 'rare',
    spriteUrl: RAPIER_SPRITE_URL,
    damage: 31,
    weight: 0.78,
    speed: 1.16,
    weightLabel: 'Veloz',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#38bdf8',
  },
  {
    id: 'sword',
    name: 'Espada',
    rarity: 'rare',
    spriteUrl: SWORD_SPRITE_URL,
    damage: 33,
    weight: 0.96,
    speed: 1.06,
    weightLabel: 'Equilibrada',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#60a5fa',
  },
  {
    id: 'kunai',
    name: 'Kunai',
    rarity: 'epic',
    spriteUrl: KUNAI_SPRITE_URL,
    damage: 35,
    weight: 0.72,
    speed: 1.2,
    weightLabel: 'Ultra Veloz',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#a855f7',
  },
  {
    id: 'snowball',
    name: 'Bola de Neve',
    rarity: 'epic',
    spriteUrl: SNOWBALL_SPRITE_URL,
    damage: 34,
    weight: 0.76,
    speed: 1.15,
    weightLabel: 'Gélida',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#7dd3fc',
  },
  {
    id: 'christmas_tree',
    name: 'Árvore de Natal',
    rarity: 'legendary',
    spriteUrl: CHRISTMAS_TREE_SPRITE_URL,
    damage: 41,
    weight: 1.12,
    speed: 1.02,
    weightLabel: 'Festiva',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#22c55e',
  },
  {
    id: 'flower_bouquet',
    name: 'Buquê de Flores',
    rarity: 'legendary',
    spriteUrl: FLOWER_BOUQUET_SPRITE_URL,
    damage: 39,
    weight: 0.84,
    speed: 1.14,
    weightLabel: 'Elegante',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f472b6',
  },
  {
    id: 'trident',
    name: 'Tridente',
    rarity: 'mythic',
    spriteUrl: TRIDENT_SPRITE_URL,
    damage: 46,
    weight: 0.82,
    speed: 1.22,
    weightLabel: 'Mítico',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#fb7185',
  },
  // --- 9 NOVAS ARMAS (Comum a Mítica · Lança / Girando) ---
  {
    id: 'soccer_ball',
    name: 'Bola de Futebol',
    rarity: 'common',
    spriteUrl: SOCCER_BALL_SPRITE_URL,
    damage: 24,
    weight: 0.76,
    speed: 1.12,
    weightLabel: 'Leve',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#e2e8f0',
  },
  {
    id: 'wood_plank',
    name: 'Ripa de Madeira',
    rarity: 'common',
    spriteUrl: WOOD_PLANK_SPRITE_URL,
    damage: 25,
    weight: 0.94,
    speed: 1.04,
    weightLabel: 'Rústica',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#b45309',
  },
  {
    id: 'wood_log',
    name: 'Tronco de Madeira',
    rarity: 'common',
    spriteUrl: WOOD_LOG_SPRITE_URL,
    damage: 27,
    weight: 1.2,
    speed: 0.93,
    weightLabel: 'Pesado',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#92400e',
  },
  {
    id: 'medical_bag',
    name: 'Bolsa Médica',
    rarity: 'uncommon',
    spriteUrl: MEDICAL_BAG_SPRITE_URL,
    damage: 29,
    weight: 0.98,
    speed: 1.01,
    weightLabel: 'Equilibrada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'war_fan',
    name: 'Leque',
    rarity: 'epic',
    spriteUrl: WAR_FAN_SPRITE_URL,
    damage: 35,
    weight: 0.74,
    speed: 1.18,
    weightLabel: 'Aerodinâmico',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f43f5e',
  },
  {
    id: 'medieval_mace',
    name: 'Maça Medieval',
    rarity: 'epic',
    spriteUrl: MEDIEVAL_MACE_SPRITE_URL,
    damage: 37,
    weight: 1.16,
    speed: 0.96,
    weightLabel: 'Brutal',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#a855f7',
  },
  {
    id: 'ankh_cross',
    name: 'Cruz de Ankh',
    rarity: 'legendary',
    spriteUrl: ANKH_CROSS_SPRITE_URL,
    damage: 41,
    weight: 0.86,
    speed: 1.16,
    weightLabel: 'Relíquia',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'lotus_flower',
    name: 'Flor de Lótus',
    rarity: 'legendary',
    spriteUrl: LOTUS_FLOWER_SPRITE_URL,
    damage: 40,
    weight: 0.78,
    speed: 1.18,
    weightLabel: 'Mística',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f472b6',
  },
  {
    id: 'reaper_scythe',
    name: 'Foice Ceifador',
    rarity: 'mythic',
    spriteUrl: REAPER_SCYTHE_SPRITE_URL,
    damage: 45,
    weight: 0.88,
    speed: 1.19,
    weightLabel: 'Mítica',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#fb7185',
  },
  // --- 10 NOVAS ARMAS (Incomum a Mítica · Lança / Girando) ---
  {
    id: 'umbrella',
    name: 'Guarda-chuva',
    rarity: 'uncommon',
    spriteUrl: UMBRELLA_SPRITE_URL,
    damage: 29,
    weight: 0.82,
    speed: 1.1,
    weightLabel: 'Aerodinâmico',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'wooden_geta',
    name: 'Chinelo de Madeira',
    rarity: 'rare',
    spriteUrl: WOODEN_GETA_SPRITE_URL,
    damage: 32,
    weight: 0.92,
    speed: 1.09,
    weightLabel: 'Firme',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#dc2626',
  },
  {
    id: 'fridge',
    name: 'Geladeira',
    rarity: 'rare',
    spriteUrl: FRIDGE_SPRITE_URL,
    damage: 34,
    weight: 1.22,
    speed: 0.93,
    weightLabel: 'Pesada',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#2dd4bf',
  },
  {
    id: 'toxic_potion',
    name: 'Poção Tóxica',
    rarity: 'rare',
    spriteUrl: TOXIC_POTION_SPRITE_URL,
    damage: 32,
    weight: 0.96,
    speed: 1.04,
    weightLabel: 'Corrosiva',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#22c55e',
  },
  {
    id: 'grenade',
    name: 'Granada',
    rarity: 'rare',
    spriteUrl: GRENADE_SPRITE_URL,
    damage: 33,
    weight: 1.06,
    speed: 0.98,
    weightLabel: 'Explosiva',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#84cc16',
  },
  {
    id: 'ship_wheel',
    name: 'Leme do Navio',
    rarity: 'rare',
    spriteUrl: SHIP_WHEEL_SPRITE_URL,
    damage: 32,
    weight: 1.08,
    speed: 0.99,
    weightLabel: 'Náutico',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#d97706',
  },
  {
    id: 'cement_bag',
    name: 'Saco de Cimento',
    rarity: 'rare',
    spriteUrl: CEMENT_BAG_SPRITE_URL,
    damage: 34,
    weight: 1.24,
    speed: 0.91,
    weightLabel: 'Pesado',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#a8a29e',
  },
  {
    id: 'candy_cane',
    name: 'Bengala de Natal',
    rarity: 'epic',
    spriteUrl: CANDY_CANE_SPRITE_URL,
    damage: 36,
    weight: 0.84,
    speed: 1.14,
    weightLabel: 'Festiva',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'surfboard',
    name: 'Prancha de Surf',
    rarity: 'epic',
    spriteUrl: SURFBOARD_SPRITE_URL,
    damage: 37,
    weight: 0.86,
    speed: 1.15,
    weightLabel: 'Veloz',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#06b6d4',
  },
  {
    id: 'ninja_katana',
    name: 'Katana Ninja',
    rarity: 'mythic',
    spriteUrl: NINJA_KATANA_SPRITE_URL,
    damage: 46,
    weight: 0.8,
    speed: 1.23,
    weightLabel: 'Mítica',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#fbbf24',
  },
  // --- 20 NOVAS ARMAS (Comum a Mítica · Lança / Girando) ---
  {
    id: 'pen',
    name: 'Caneta',
    rarity: 'common',
    spriteUrl: PEN_SPRITE_URL,
    damage: 24,
    weight: 0.74,
    speed: 1.13,
    weightLabel: 'Ultra Leve',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#3b82f6',
  },
  {
    id: 'egg',
    name: 'Ovo',
    rarity: 'common',
    spriteUrl: EGG_SPRITE_URL,
    damage: 24,
    weight: 0.76,
    speed: 1.11,
    weightLabel: 'Leve',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#fde68a',
  },
  {
    id: 'fruit_basket',
    name: 'Cesta de Frutas',
    rarity: 'common',
    spriteUrl: FRUIT_BASKET_SPRITE_URL,
    damage: 26,
    weight: 1.0,
    speed: 1.02,
    weightLabel: 'Equilibrada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'anvil',
    name: 'Bigorna',
    rarity: 'uncommon',
    spriteUrl: ANVIL_SPRITE_URL,
    damage: 31,
    weight: 1.26,
    speed: 0.9,
    weightLabel: 'Muito Pesada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#64748b',
  },
  {
    id: 'horseshoe',
    name: 'Ferradura',
    rarity: 'uncommon',
    spriteUrl: HORSESHOE_SPRITE_URL,
    damage: 29,
    weight: 0.94,
    speed: 1.05,
    weightLabel: 'Firme',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#94a3b8',
  },
  {
    id: 'gas_cylinder',
    name: 'Botijão',
    rarity: 'uncommon',
    spriteUrl: GAS_CYLINDER_SPRITE_URL,
    damage: 31,
    weight: 1.22,
    speed: 0.92,
    weightLabel: 'Explosivo',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#38bdf8',
  },
  {
    id: 'sai',
    name: 'Sai',
    rarity: 'rare',
    spriteUrl: SAI_SPRITE_URL,
    damage: 33,
    weight: 0.8,
    speed: 1.15,
    weightLabel: 'Precisa',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#cbd5e1',
  },
  {
    id: 'plunger',
    name: 'Desentupidor',
    rarity: 'rare',
    spriteUrl: PLUNGER_SPRITE_URL,
    damage: 31,
    weight: 0.9,
    speed: 1.08,
    weightLabel: 'Ventosa',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'turtle_shell',
    name: 'Casco de Tartaruga',
    rarity: 'rare',
    spriteUrl: TURTLE_SHELL_SPRITE_URL,
    damage: 33,
    weight: 1.08,
    speed: 1.0,
    weightLabel: 'Blindado',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#22c55e',
  },
  {
    id: 'water_jug',
    name: 'Galão de Água',
    rarity: 'rare',
    spriteUrl: WATER_JUG_SPRITE_URL,
    damage: 34,
    weight: 1.18,
    speed: 0.95,
    weightLabel: '20L Pesado',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#38bdf8',
  },
  {
    id: 'corn_cob',
    name: 'Espiga de Milho',
    rarity: 'rare',
    spriteUrl: CORN_COB_SPRITE_URL,
    damage: 33,
    weight: 0.92,
    speed: 1.08,
    weightLabel: 'Colheita',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#facc15',
  },
  {
    id: 'magic_lamp',
    name: 'Lâmpada Mágica',
    rarity: 'epic',
    spriteUrl: MAGIC_LAMP_SPRITE_URL,
    damage: 36,
    weight: 0.92,
    speed: 1.09,
    weightLabel: 'Encantada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'champagne_bottle',
    name: 'Garrafa de Champanhe',
    rarity: 'epic',
    spriteUrl: CHAMPAGNE_BOTTLE_SPRITE_URL,
    damage: 38,
    weight: 0.94,
    speed: 1.09,
    weightLabel: 'Giratório',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#eab308',
  },
  {
    id: 'bamboo',
    name: 'Bambu',
    rarity: 'epic',
    spriteUrl: BAMBOO_SPRITE_URL,
    damage: 35,
    weight: 0.84,
    speed: 1.15,
    weightLabel: 'Natural',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#4ade80',
  },
  {
    id: 'japanese_lantern',
    name: 'Lâmpada Japonesa',
    rarity: 'epic',
    spriteUrl: JAPANESE_LANTERN_SPRITE_URL,
    damage: 36,
    weight: 0.78,
    speed: 1.16,
    weightLabel: 'Luminosa',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f97316',
  },
  {
    id: 'japanese_amulet',
    name: 'Amuleto Japonês',
    rarity: 'epic',
    spriteUrl: JAPANESE_AMULET_SPRITE_URL,
    damage: 37,
    weight: 0.98,
    speed: 1.06,
    weightLabel: 'Da Sorte',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#dc2626',
  },
  {
    id: 'passion_boomerang',
    name: 'Bumerangue da Paixão',
    rarity: 'legendary',
    spriteUrl: PASSION_BOOMERANG_SPRITE_URL,
    damage: 40,
    weight: 0.76,
    speed: 1.2,
    weightLabel: 'Lendário',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f43f5e',
  },
  {
    id: 'passion_arrow',
    name: 'Flecha da Paixão',
    rarity: 'legendary',
    spriteUrl: PASSION_ARROW_SPRITE_URL,
    damage: 41,
    weight: 0.74,
    speed: 1.22,
    weightLabel: 'Veloz',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ec4899',
  },
  {
    id: 'shadow_axe',
    name: 'Machado Sombrio',
    rarity: 'legendary',
    spriteUrl: SHADOW_AXE_SPRITE_URL,
    damage: 42,
    weight: 1.08,
    speed: 1.05,
    weightLabel: 'Espectral',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#22d3ee',
  },
  {
    id: 'passion_shuriken',
    name: 'Shuriken da Paixão',
    rarity: 'legendary',
    spriteUrl: PASSION_SHURIKEN_SPRITE_URL,
    damage: 40,
    weight: 0.72,
    speed: 1.21,
    weightLabel: 'Afiada',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#fb7185',
  },
  {
    id: 'japanese_doll',
    name: 'Boneca Japonesa',
    rarity: 'legendary',
    spriteUrl: JAPANESE_DOLL_SPRITE_URL,
    damage: 40,
    weight: 0.88,
    speed: 1.14,
    weightLabel: 'Relíquia',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f43f5e',
  },
  {
    id: 'gift_box',
    name: 'Presente',
    rarity: 'legendary',
    spriteUrl: GIFT_BOX_SPRITE_URL,
    damage: 41,
    weight: 0.88,
    speed: 1.15,
    weightLabel: 'Surpresa',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'celestial_boomerang',
    name: 'Bumerangue Celeste',
    rarity: 'mythic',
    spriteUrl: CELESTIAL_BOOMERANG_SPRITE_URL,
    damage: 47,
    weight: 0.74,
    speed: 1.24,
    weightLabel: 'Mítico',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#38bdf8',
  },
  // --- 8 NOVAS ARMAS (Comum a Lendário · Lança / Girando) ---
  {
    id: 'coconut',
    name: 'Côco',
    rarity: 'common',
    spriteUrl: COCONUT_SPRITE_URL,
    damage: 25,
    weight: 0.96,
    speed: 1.04,
    weightLabel: 'Tropical',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#92400e',
  },
  {
    id: 'cutlery',
    name: 'Talheres',
    rarity: 'uncommon',
    spriteUrl: CUTLERY_SPRITE_URL,
    damage: 29,
    weight: 0.84,
    speed: 1.12,
    weightLabel: 'Afiados',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#cbd5e1',
  },
  {
    id: 'tire',
    name: 'Pneu',
    rarity: 'uncommon',
    spriteUrl: TIRE_SPRITE_URL,
    damage: 30,
    weight: 1.18,
    speed: 0.94,
    weightLabel: 'Pesado',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#64748b',
  },
  {
    id: 'lipstick',
    name: 'Batom',
    rarity: 'rare',
    spriteUrl: LIPSTICK_SPRITE_URL,
    damage: 33,
    weight: 0.78,
    speed: 1.16,
    weightLabel: 'Estiloso',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#ef4444',
  },
  {
    id: 'royal_crown',
    name: 'Coroa Real',
    rarity: 'epic',
    spriteUrl: ROYAL_CROWN_SPRITE_URL,
    damage: 38,
    weight: 1.0,
    speed: 1.07,
    weightLabel: 'Real',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#facc15',
  },
  {
    id: 'money_briefcase',
    name: 'Mala de Dinheiro',
    rarity: 'epic',
    spriteUrl: MONEY_BRIEFCASE_SPRITE_URL,
    damage: 37,
    weight: 1.1,
    speed: 1.01,
    weightLabel: 'Fortuna',
    alignToVelocity: false,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#22c55e',
  },
  {
    id: 'speaker_box',
    name: 'Caixa de Som',
    rarity: 'epic',
    spriteUrl: SPEAKER_BOX_SPRITE_URL,
    damage: 37,
    weight: 1.08,
    speed: 1.04,
    weightLabel: 'Sônica',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'gift_sack',
    name: 'Saco de Presente',
    rarity: 'legendary',
    spriteUrl: GIFT_SACK_SPRITE_URL,
    damage: 42,
    weight: 0.96,
    speed: 1.12,
    weightLabel: 'Lendário',
    alignToVelocity: true,
    cost: 0,
    currency: 'coins',
    inShop: false,
    isNew: true,
    accentColor: '#dc2626',
  },
];

export const SHOP_WEAPONS: WeaponDef[] = WEAPONS.filter((w) => w.inShop);

export const WEAPON_MAP: Record<WeaponKind, WeaponDef> = WEAPONS.reduce(
  (acc, w) => {
    acc[w.id] = w;
    return acc;
  },
  {} as Record<WeaponKind, WeaponDef>
);

export const TERRAIN_ABYSS_LIMIT = 185;
export const MAX_TERRAIN_EXCAVATION = 210;

export type CraterRimMotif =
  | 'none'
  | 'hearts'
  | 'feathers'
  | 'embers'
  | 'frost'
  | 'petals'
  | 'lotus_petals'
  | 'bouquet_petals'
  | 'crosses'
  | 'sparkles'
  | 'stars'
  | 'slashes'
  | 'bubbles';

export interface WeaponCraterSpec {
  radius: number;
  depth: number;
  effectStyle: CraterEffectStyle;
  accentColor: string;
  /** Dark outer scorched border hugging the carved terrain (DDTank style) */
  outerRim: string;
  /** Main burnt color band along the crater lip */
  innerRim: string;
  /** Crisp top highlight lining the scorched crust */
  edgeHighlight: string;
  /** Lightweight static DDTank motif stamped along the scorched border alongside cropped weapon sprite pieces */
  rimMotif: CraterRimMotif;
}

const WEAPON_CRATER_TABLE: Record<WeaponKind, WeaponCraterSpec> = {
  // Light / Sharp Blades
  knife: {
    radius: 34, depth: 24, effectStyle: 'blade', accentColor: '#38bdf8',
    outerRim: '#1e1b18', innerRim: '#475569', edgeHighlight: '#bae6fd', rimMotif: 'slashes',
  },
  scissors: {
    radius: 34, depth: 23, effectStyle: 'blade', accentColor: '#cbd5e1',
    outerRim: '#1e293b', innerRim: '#64748b', edgeHighlight: '#e2e8f0', rimMotif: 'slashes',
  },
  flip_flop: {
    radius: 36, depth: 22, effectStyle: 'heavy', accentColor: '#f59e0b',
    outerRim: '#3b1d0a', innerRim: '#b45309', edgeHighlight: '#fcd34d', rimMotif: 'none',
  },
  kunai: {
    radius: 36, depth: 26, effectStyle: 'blade', accentColor: '#c084fc',
    outerRim: '#241033', innerRim: '#6b21a8', edgeHighlight: '#e9d5ff', rimMotif: 'slashes',
  },
  rapier: {
    radius: 38, depth: 28, effectStyle: 'blade', accentColor: '#38bdf8',
    outerRim: '#0f2942', innerRim: '#0284c7', edgeHighlight: '#bae6fd', rimMotif: 'sparkles',
  },
  sword: {
    radius: 44, depth: 31, effectStyle: 'blade', accentColor: '#60a5fa',
    outerRim: '#172554', innerRim: '#2563eb', edgeHighlight: '#bfdbfe', rimMotif: 'slashes',
  },
  katana: {
    radius: 46, depth: 32, effectStyle: 'blade', accentColor: '#a855f7',
    outerRim: '#2e1065', innerRim: '#991b1b', edgeHighlight: '#fde047', rimMotif: 'slashes',
  },
  // Aerodynamic / Wind
  boomerang: {
    radius: 40, depth: 25, effectStyle: 'wind', accentColor: '#f97316',
    outerRim: '#3f180b', innerRim: '#c2410c', edgeHighlight: '#fdba74', rimMotif: 'none',
  },
  broom: {
    radius: 38, depth: 23, effectStyle: 'wind', accentColor: '#facc15',
    outerRim: '#422006', innerRim: '#a16207', edgeHighlight: '#fde047', rimMotif: 'sparkles',
  },
  war_fan: {
    radius: 44, depth: 28, effectStyle: 'floral', accentColor: '#fb7185',
    outerRim: '#881337', innerRim: '#e11d48', edgeHighlight: '#fbcfe8', rimMotif: 'petals',
  },
  // Sport / Medical / Wood
  soccer_ball: {
    radius: 44, depth: 28, effectStyle: 'sport', accentColor: '#e2e8f0',
    outerRim: '#1a2e05', innerRim: '#4d7c0f', edgeHighlight: '#f8fafc', rimMotif: 'none',
  },
  medical_bag: {
    radius: 46, depth: 30, effectStyle: 'medical', accentColor: '#ef4444',
    outerRim: '#7f1d1d', innerRim: '#dc2626', edgeHighlight: '#ffffff', rimMotif: 'crosses',
  },
  wood_plank: {
    radius: 40, depth: 27, effectStyle: 'wood', accentColor: '#d97706',
    outerRim: '#3b1c0a', innerRim: '#92400e', edgeHighlight: '#fbbf24', rimMotif: 'none',
  },
  wood_log: {
    radius: 60, depth: 41, effectStyle: 'wood', accentColor: '#b45309',
    outerRim: '#2c1507', innerRim: '#78350f', edgeHighlight: '#d97706', rimMotif: 'none',
  },
  // Heavy / Brutal Slam
  brick: {
    radius: 50, depth: 34, effectStyle: 'heavy', accentColor: '#ea580c',
    outerRim: '#3d1308', innerRim: '#b91c1c', edgeHighlight: '#fb923c', rimMotif: 'none',
  },
  frying_pan: {
    radius: 48, depth: 32, effectStyle: 'heavy', accentColor: '#f59e0b',
    outerRim: '#18181b', innerRim: '#3f3f46', edgeHighlight: '#fbbf24', rimMotif: 'sparkles',
  },
  axe: {
    radius: 54, depth: 36, effectStyle: 'heavy', accentColor: '#34d399',
    outerRim: '#1f1914', innerRim: '#57534e', edgeHighlight: '#cbd5e1', rimMotif: 'slashes',
  },
  hammer: {
    radius: 58, depth: 39, effectStyle: 'heavy', accentColor: '#94a3b8',
    outerRim: '#1e1b18', innerRim: '#475569', edgeHighlight: '#e2e8f0', rimMotif: 'none',
  },
  medieval_mace: {
    radius: 64, depth: 44, effectStyle: 'heavy', accentColor: '#a855f7',
    outerRim: '#1e1b24', innerRim: '#52525b', edgeHighlight: '#d8b4fe', rimMotif: 'sparkles',
  },
  // Explosives (Charred Black + Ember Red/Orange Scorched Craters!)
  explosive_barrel: {
    radius: 74, depth: 50, effectStyle: 'explosive', accentColor: '#f97316',
    outerRim: '#140c08', innerRim: '#9a3412', edgeHighlight: '#fb923c', rimMotif: 'embers',
  },
  dynamite: {
    radius: 78, depth: 54, effectStyle: 'explosive', accentColor: '#ef4444',
    outerRim: '#140a08', innerRim: '#b91c1c', edgeHighlight: '#facc15', rimMotif: 'embers',
  },
  // Frost / Nature / Floral (DDTank Weapon-Authentic Petals!)
  snowball: {
    radius: 46, depth: 28, effectStyle: 'frost', accentColor: '#7dd3fc',
    outerRim: '#0c4a6e', innerRim: '#38bdf8', edgeHighlight: '#f0f9ff', rimMotif: 'frost',
  },
  christmas_tree: {
    radius: 58, depth: 37, effectStyle: 'nature', accentColor: '#22c55e',
    outerRim: '#14532d', innerRim: '#dc2626', edgeHighlight: '#fde047', rimMotif: 'stars',
  },
  flower_bouquet: {
    radius: 50, depth: 31, effectStyle: 'floral', accentColor: '#f43f5e',
    outerRim: '#881337', innerRim: '#e11d48', edgeHighlight: '#f9a8d4', rimMotif: 'bouquet_petals',
  },
  lotus_flower: {
    radius: 56, depth: 36, effectStyle: 'floral', accentColor: '#f472b6',
    outerRim: '#831843', innerRim: '#ec4899', edgeHighlight: '#fbcfe8', rimMotif: 'lotus_petals',
  },
  // Golden Relics & Tribal Spear (Feathers + Spearhead!)
  tribal_spear: {
    radius: 50, depth: 36, effectStyle: 'golden', accentColor: '#f59e0b',
    outerRim: '#3b1506', innerRim: '#b91c1c', edgeHighlight: '#2dd4bf', rimMotif: 'feathers',
  },
  ankh_cross: {
    radius: 60, depth: 40, effectStyle: 'golden', accentColor: '#facc15',
    outerRim: '#451a03', innerRim: '#ca8a04', edgeHighlight: '#fef08a', rimMotif: 'sparkles',
  },
  // Mythic Titans
  trident: {
    radius: 64, depth: 44, effectStyle: 'mythic_sea', accentColor: '#38bdf8',
    outerRim: '#082f49', innerRim: '#0e7490', edgeHighlight: '#67e8f9', rimMotif: 'bubbles',
  },
  reaper_scythe: {
    radius: 68, depth: 46, effectStyle: 'mythic_dark', accentColor: '#fb7185',
    outerRim: '#1e0826', innerRim: '#881337', edgeHighlight: '#fda4af', rimMotif: 'slashes',
  },
  ninja_katana: {
    radius: 66, depth: 45, effectStyle: 'mythic_dark', accentColor: '#fbbf24',
    outerRim: '#111827', innerRim: '#78350f', edgeHighlight: '#fde047', rimMotif: 'slashes',
  },
  umbrella: {
    radius: 42, depth: 27, effectStyle: 'wind', accentColor: '#ef4444',
    outerRim: '#450a0a', innerRim: '#b91c1c', edgeHighlight: '#bae6fd', rimMotif: 'bubbles',
  },
  wooden_geta: {
    radius: 46, depth: 30, effectStyle: 'wood', accentColor: '#dc2626',
    outerRim: '#3b1c0a', innerRim: '#92400e', edgeHighlight: '#fda4af', rimMotif: 'petals',
  },
  fridge: {
    radius: 62, depth: 42, effectStyle: 'frost', accentColor: '#2dd4bf',
    outerRim: '#134e4a', innerRim: '#0d9488', edgeHighlight: '#ccfbf1', rimMotif: 'frost',
  },
  toxic_potion: {
    radius: 56, depth: 36, effectStyle: 'nature', accentColor: '#22c55e',
    outerRim: '#052e16', innerRim: '#15803d', edgeHighlight: '#86efac', rimMotif: 'bubbles',
  },
  candy_cane: {
    radius: 52, depth: 34, effectStyle: 'nature', accentColor: '#ef4444',
    outerRim: '#7f1d1d', innerRim: '#dc2626', edgeHighlight: '#fef08a', rimMotif: 'stars',
  },
  grenade: {
    radius: 76, depth: 52, effectStyle: 'explosive', accentColor: '#84cc16',
    outerRim: '#140c08', innerRim: '#9a3412', edgeHighlight: '#facc15', rimMotif: 'embers',
  },
  ship_wheel: {
    radius: 56, depth: 38, effectStyle: 'wood', accentColor: '#d97706',
    outerRim: '#2c1507', innerRim: '#92400e', edgeHighlight: '#fbbf24', rimMotif: 'bubbles',
  },
  cement_bag: {
    radius: 64, depth: 43, effectStyle: 'heavy', accentColor: '#a8a29e',
    outerRim: '#1c1917', innerRim: '#57534e', edgeHighlight: '#e7e5e4', rimMotif: 'none',
  },
  surfboard: {
    radius: 54, depth: 36, effectStyle: 'mythic_sea', accentColor: '#06b6d4',
    outerRim: '#083344', innerRim: '#0891b2', edgeHighlight: '#fde047', rimMotif: 'bubbles',
  },
  anvil: {
    radius: 68, depth: 47, effectStyle: 'heavy', accentColor: '#64748b',
    outerRim: '#0f172a', innerRim: '#475569', edgeHighlight: '#cbd5e1', rimMotif: 'sparkles',
  },
  pen: {
    radius: 34, depth: 23, effectStyle: 'blade', accentColor: '#3b82f6',
    outerRim: '#172554', innerRim: '#1d4ed8', edgeHighlight: '#93c5fd', rimMotif: 'sparkles',
  },
  sai: {
    radius: 42, depth: 30, effectStyle: 'blade', accentColor: '#cbd5e1',
    outerRim: '#1e293b', innerRim: '#64748b', edgeHighlight: '#f8fafc', rimMotif: 'slashes',
  },
  egg: {
    radius: 38, depth: 24, effectStyle: 'nature', accentColor: '#fde68a',
    outerRim: '#78350f', innerRim: '#f59e0b', edgeHighlight: '#fef9c3', rimMotif: 'none',
  },
  celestial_boomerang: {
    radius: 66, depth: 45, effectStyle: 'golden', accentColor: '#38bdf8',
    outerRim: '#0c4a6e', innerRim: '#0284c7', edgeHighlight: '#fef08a', rimMotif: 'feathers',
  },
  plunger: {
    radius: 46, depth: 30, effectStyle: 'heavy', accentColor: '#ef4444',
    outerRim: '#450a0a', innerRim: '#dc2626', edgeHighlight: '#fca5a5', rimMotif: 'bubbles',
  },
  passion_boomerang: {
    radius: 58, depth: 38, effectStyle: 'floral', accentColor: '#f43f5e',
    outerRim: '#881337', innerRim: '#e11d48', edgeHighlight: '#fbcfe8', rimMotif: 'hearts',
  },
  horseshoe: {
    radius: 48, depth: 32, effectStyle: 'heavy', accentColor: '#94a3b8',
    outerRim: '#1c1917', innerRim: '#57534e', edgeHighlight: '#fde68a', rimMotif: 'sparkles',
  },
  passion_arrow: {
    radius: 56, depth: 38, effectStyle: 'floral', accentColor: '#ec4899',
    outerRim: '#831843', innerRim: '#db2777', edgeHighlight: '#fbcfe8', rimMotif: 'hearts',
  },
  magic_lamp: {
    radius: 56, depth: 36, effectStyle: 'golden', accentColor: '#f59e0b',
    outerRim: '#451a03', innerRim: '#d97706', edgeHighlight: '#67e8f9', rimMotif: 'stars',
  },
  bamboo: {
    radius: 48, depth: 32, effectStyle: 'nature', accentColor: '#4ade80',
    outerRim: '#14532d', innerRim: '#16a34a', edgeHighlight: '#bbf7d0', rimMotif: 'none',
  },
  gas_cylinder: {
    radius: 76, depth: 52, effectStyle: 'explosive', accentColor: '#38bdf8',
    outerRim: '#0c233c', innerRim: '#ea580c', edgeHighlight: '#facc15', rimMotif: 'embers',
  },
  turtle_shell: {
    radius: 54, depth: 36, effectStyle: 'nature', accentColor: '#22c55e',
    outerRim: '#14532d', innerRim: '#15803d', edgeHighlight: '#fde047', rimMotif: 'none',
  },
  water_jug: {
    radius: 60, depth: 40, effectStyle: 'mythic_sea', accentColor: '#38bdf8',
    outerRim: '#0c4a6e', innerRim: '#0284c7', edgeHighlight: '#e0f2fe', rimMotif: 'bubbles',
  },
  japanese_lantern: {
    radius: 54, depth: 35, effectStyle: 'explosive', accentColor: '#f97316',
    outerRim: '#450a0a', innerRim: '#dc2626', edgeHighlight: '#fde047', rimMotif: 'embers',
  },
  fruit_basket: {
    radius: 48, depth: 30, effectStyle: 'nature', accentColor: '#f59e0b',
    outerRim: '#451a03', innerRim: '#d97706', edgeHighlight: '#fef08a', rimMotif: 'none',
  },
  shadow_axe: {
    radius: 66, depth: 45, effectStyle: 'mythic_dark', accentColor: '#22d3ee',
    outerRim: '#0f172a', innerRim: '#1e293b', edgeHighlight: '#67e8f9', rimMotif: 'slashes',
  },
  passion_shuriken: {
    radius: 58, depth: 38, effectStyle: 'floral', accentColor: '#fb7185',
    outerRim: '#881337', innerRim: '#e11d48', edgeHighlight: '#fef08a', rimMotif: 'hearts',
  },
  japanese_amulet: {
    radius: 54, depth: 36, effectStyle: 'golden', accentColor: '#dc2626',
    outerRim: '#450a0a', innerRim: '#b91c1c', edgeHighlight: '#facc15', rimMotif: 'sparkles',
  },
  japanese_doll: {
    radius: 56, depth: 36, effectStyle: 'floral', accentColor: '#f43f5e',
    outerRim: '#881337', innerRim: '#dc2626', edgeHighlight: '#fbcfe8', rimMotif: 'petals',
  },
  corn_cob: {
    radius: 52, depth: 34, effectStyle: 'nature', accentColor: '#facc15',
    outerRim: '#3f6212', innerRim: '#ca8a04', edgeHighlight: '#fef08a', rimMotif: 'none',
  },
  gift_box: {
    radius: 58, depth: 38, effectStyle: 'golden', accentColor: '#ef4444',
    outerRim: '#7f1d1d', innerRim: '#dc2626', edgeHighlight: '#fde047', rimMotif: 'sparkles',
  },
  champagne_bottle: {
    radius: 54, depth: 35, effectStyle: 'golden', accentColor: '#eab308',
    outerRim: '#14532d', innerRim: '#ca8a04', edgeHighlight: '#fef9c3', rimMotif: 'sparkles',
  },
  coconut: {
    radius: 44, depth: 28, effectStyle: 'nature', accentColor: '#92400e',
    outerRim: '#451a03', innerRim: '#78350f', edgeHighlight: '#84cc16', rimMotif: 'none',
  },
  cutlery: {
    radius: 44, depth: 30, effectStyle: 'blade', accentColor: '#cbd5e1',
    outerRim: '#1e293b', innerRim: '#64748b', edgeHighlight: '#fde68a', rimMotif: 'slashes',
  },
  tire: {
    radius: 52, depth: 34, effectStyle: 'heavy', accentColor: '#64748b',
    outerRim: '#0f172a', innerRim: '#334155', edgeHighlight: '#cbd5e1', rimMotif: 'none',
  },
  lipstick: {
    radius: 48, depth: 32, effectStyle: 'floral', accentColor: '#ef4444',
    outerRim: '#7f1d1d', innerRim: '#dc2626', edgeHighlight: '#fde047', rimMotif: 'hearts',
  },
  royal_crown: {
    radius: 56, depth: 36, effectStyle: 'golden', accentColor: '#facc15',
    outerRim: '#713f12', innerRim: '#ca8a04', edgeHighlight: '#fef08a', rimMotif: 'sparkles',
  },
  money_briefcase: {
    radius: 56, depth: 36, effectStyle: 'golden', accentColor: '#22c55e',
    outerRim: '#14532d', innerRim: '#15803d', edgeHighlight: '#fde047', rimMotif: 'sparkles',
  },
  speaker_box: {
    radius: 58, depth: 37, effectStyle: 'explosive', accentColor: '#f59e0b',
    outerRim: '#451a03', innerRim: '#b45309', edgeHighlight: '#fde047', rimMotif: 'stars',
  },
  gift_sack: {
    radius: 62, depth: 40, effectStyle: 'golden', accentColor: '#dc2626',
    outerRim: '#7f1d1d', innerRim: '#dc2626', edgeHighlight: '#fde047', rimMotif: 'stars',
  },
};

export function getWeaponCraterSpec(
  kind: WeaponKind,
  specialKind?: 'normal' | 'freeze' | 'paper_plane'
): WeaponCraterSpec {
  if (specialKind === 'freeze') {
    return {
      radius: 48,
      depth: 26,
      effectStyle: 'frost',
      accentColor: '#38bdf8',
      outerRim: '#0c4a6e',
      innerRim: '#0284c7',
      edgeHighlight: '#e0f2fe',
      rimMotif: 'frost',
    };
  }
  return WEAPON_CRATER_TABLE[kind] ?? {
    radius: 40,
    depth: 26,
    effectStyle: 'heavy',
    accentColor: '#94a3b8',
    outerRim: '#1c1410',
    innerRim: '#475569',
    edgeHighlight: '#cbd5e1',
    rimMotif: 'none',
  };
}

// Passive Pet System: pets never attack; they patrol behind the player and grant permanent passive account attributes while equipped.
export const PETS: PetDef[] = [
  {
    id: 'pig',
    name: 'Porco',
    rarity: 'common',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Companheiro terrestre leal que caminha de um lado para o outro atrás do jogador, garantindo vida extra e mais moedas.',
    cost: 280,
    currency: 'coins',
    accentColor: '#f472b6',
    attributes: {
      bonusHp: 20,
      bonusDamagePct: 0,
      bonusCoinsPct: 12,
      bonusXpPct: 0,
    },
    summaryBadges: ['+20 HP Máx', '+12% Moedas'],
  },
  {
    id: 'spider',
    name: 'Aranha',
    rarity: 'rare',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Tarântula peluda de patas articuladas que patrulha ágil atrás do jogador, amplificando o dano e o ganho de XP.',
    cost: 420,
    currency: 'coins',
    accentColor: '#dc2626',
    attributes: {
      bonusHp: 8,
      bonusDamagePct: 10,
      bonusCoinsPct: 0,
      bonusXpPct: 8,
    },
    summaryBadges: ['+10% Dano', '+8 HP Máx', '+8% XP'],
  },
  {
    id: 'bat',
    name: 'Morcego',
    rarity: 'epic',
    movementType: 'flying',
    movementLabel: 'Voador',
    description:
      'Morcego noturno de asas membranosas que plana com leveza atrás do jogador, trazendo bônus completos.',
    cost: 560,
    currency: 'coins',
    accentColor: '#78716c',
    attributes: {
      bonusHp: 14,
      bonusDamagePct: 7,
      bonusCoinsPct: 6,
      bonusXpPct: 15,
    },
    summaryBadges: ['+14 HP Máx', '+7% Dano', '+15% XP', '+6% Moedas'],
  },
  {
    id: 'scorpion',
    name: 'Escorpião',
    rarity: 'rare',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Escorpião do deserto de carapaça marrom-âmbar e ferrão sempre em alerta, amplificando dano e experiência.',
    cost: 480,
    currency: 'coins',
    accentColor: '#d97706',
    attributes: {
      bonusHp: 12,
      bonusDamagePct: 12,
      bonusCoinsPct: 4,
      bonusXpPct: 10,
    },
    summaryBadges: ['+12% Dano', '+12 HP Máx', '+10% XP'],
  },
  {
    id: 'boar',
    name: 'Javali',
    rarity: 'epic',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Javali selvagem de pelagem marrom escura e presas afiadas que trota com vigor, fortalecendo resistência e ouro.',
    cost: 640,
    currency: 'coins',
    accentColor: '#92400e',
    attributes: {
      bonusHp: 28,
      bonusDamagePct: 10,
      bonusCoinsPct: 14,
      bonusXpPct: 10,
    },
    summaryBadges: ['+28 HP Máx', '+10% Dano', '+14% Moedas'],
  },
  {
    id: 'bear',
    name: 'Urso',
    rarity: 'legendary',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Urso pardo imponente de pelagem espessa e patas fortes, elevando massivamente sua vida e poder ofensivo.',
    cost: 85,
    currency: 'wDiamonds',
    accentColor: '#b45309',
    attributes: {
      bonusHp: 40,
      bonusDamagePct: 15,
      bonusCoinsPct: 15,
      bonusXpPct: 16,
    },
    summaryBadges: ['+40 HP Máx', '+15% Dano', '+15% Moedas', '+16% XP'],
  },
  {
    id: 'owl',
    name: 'Coruja',
    rarity: 'epic',
    movementType: 'flying',
    movementLabel: 'Voador',
    description:
      'Coruja-real majestosa de voo silencioso e olhar dourado penetrante que sobrevoa o campo, impulsionando dano e experiência.',
    cost: 680,
    currency: 'coins',
    accentColor: '#d97706',
    attributes: {
      bonusHp: 18,
      bonusDamagePct: 13,
      bonusCoinsPct: 12,
      bonusXpPct: 18,
    },
    summaryBadges: ['+18 HP Máx', '+13% Dano', '+18% XP', '+12% Moedas'],
  },
  {
    id: 'bull',
    name: 'Touro',
    rarity: 'legendary',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Touro de combate imponente de musculatura densa e chifres largos que impõe respeito ao lado do jogador.',
    cost: 90,
    currency: 'wDiamonds',
    accentColor: '#dc2626',
    attributes: {
      bonusHp: 44,
      bonusDamagePct: 17,
      bonusCoinsPct: 14,
      bonusXpPct: 16,
    },
    summaryBadges: ['+44 HP Máx', '+17% Dano', '+14% Moedas', '+16% XP'],
  },
  {
    id: 'moose',
    name: 'Alce',
    rarity: 'legendary',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Alce gigante das florestas do norte com galhada monumental mais alta que o próprio combatente, trazendo vigor e fortuna.',
    cost: 95,
    currency: 'wDiamonds',
    accentColor: '#a16207',
    attributes: {
      bonusHp: 42,
      bonusDamagePct: 16,
      bonusCoinsPct: 18,
      bonusXpPct: 20,
    },
    summaryBadges: ['+42 HP Máx', '+16% Dano', '+20% XP', '+18% Moedas'],
  },
  {
    id: 'rhino',
    name: 'Rinoceronte',
    rarity: 'mythic',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Rinoceronte colosso de couraça natural impenetrável e chifres maciços, garantindo a maior reserva de vida da arena.',
    cost: 145,
    currency: 'wDiamonds',
    accentColor: '#64748b',
    attributes: {
      bonusHp: 56,
      bonusDamagePct: 18,
      bonusCoinsPct: 18,
      bonusXpPct: 22,
    },
    summaryBadges: ['+56 HP Máx', '+18% Dano', '+22% XP', '+18% Moedas'],
  },
  {
    id: 'frog',
    name: 'Sapo',
    rarity: 'uncommon',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Sapo esmeralda ágil que acompanha o jogador com saltos animados e coaxos divertidos, trazendo mais vida e ouro.',
    cost: 350,
    currency: 'coins',
    accentColor: '#22c55e',
    attributes: {
      bonusHp: 14,
      bonusDamagePct: 6,
      bonusCoinsPct: 10,
      bonusXpPct: 8,
    },
    summaryBadges: ['+14 HP Máx', '+6% Dano', '+10% Moedas', '+8% XP'],
  },
  {
    id: 'siamese_cat',
    name: 'Gato Siamês',
    rarity: 'rare',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Gato siamês elegante de olhos azul-safira e pelagem creme com pontas chocolate que caminha com leveza felina, elevando dano e ganhos.',
    cost: 460,
    currency: 'coins',
    accentColor: '#c8a882',
    attributes: {
      bonusHp: 16,
      bonusDamagePct: 11,
      bonusCoinsPct: 12,
      bonusXpPct: 12,
    },
    summaryBadges: ['+16 HP Máx', '+11% Dano', '+12% Moedas', '+12% XP'],
  },
  {
    id: 'pitbull',
    name: 'Cachorro Pit Bull',
    rarity: 'epic',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Cachorro Pit Bull musculoso, leal e destemido com coleira reforçada que protege a retaguarda, reforçando resistência e ataque.',
    cost: 660,
    currency: 'coins',
    accentColor: '#94a3b8',
    attributes: {
      bonusHp: 32,
      bonusDamagePct: 14,
      bonusCoinsPct: 12,
      bonusXpPct: 12,
    },
    summaryBadges: ['+32 HP Máx', '+14% Dano', '+12% Moedas', '+12% XP'],
  },
  {
    id: 'gorilla',
    name: 'Gorila',
    rarity: 'legendary',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Gorila dorso-prateado colossal de força bruta e postura imponente que domina a arena ao lado do jogador.',
    cost: 105,
    currency: 'wDiamonds',
    accentColor: '#475569',
    attributes: {
      bonusHp: 48,
      bonusDamagePct: 18,
      bonusCoinsPct: 16,
      bonusXpPct: 18,
    },
    summaryBadges: ['+48 HP Máx', '+18% Dano', '+18% XP', '+16% Moedas'],
  },
  {
    id: 'tiger',
    name: 'Tigre',
    rarity: 'mythic',
    movementType: 'ground',
    movementLabel: 'Terrestre',
    description:
      'Tigre-de-bengala majestoso de listras marcantes e olhar predador dourado, entregando o maior bônus ofensivo e de experiência.',
    cost: 155,
    currency: 'wDiamonds',
    accentColor: '#f97316',
    attributes: {
      bonusHp: 52,
      bonusDamagePct: 21,
      bonusCoinsPct: 20,
      bonusXpPct: 24,
    },
    summaryBadges: ['+52 HP Máx', '+21% Dano', '+24% XP', '+20% Moedas'],
  },
];

export const PET_MAP: Record<OwnedPetId, PetDef> = PETS.reduce(
  (acc, pet) => {
    acc[pet.id] = pet;
    return acc;
  },
  {} as Record<OwnedPetId, PetDef>
);

export const VALID_PET_PENDANTS: readonly PetPendantId[] = [
  'none',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'vip_letter',
];

export const PET_PENDANTS: PetPendantDef[] = [
  {
    id: 'bronze',
    name: 'Pingente Bronze',
    shortName: 'Bronze',
    requiredMatches: 100,
    accentColor: '#cd7f32',
    description: 'Medalhão de bronze forjado ao completar 100 partidas com este pet.',
  },
  {
    id: 'silver',
    name: 'Pingente Prata',
    shortName: 'Prata',
    requiredMatches: 200,
    accentColor: '#e2e8f0',
    description: 'Estrela de prata polida ao completar 200 partidas com este pet.',
  },
  {
    id: 'gold',
    name: 'Pingente Ouro',
    shortName: 'Ouro',
    requiredMatches: 300,
    accentColor: '#facc15',
    description: 'Coroa de ouro maciço ao completar 300 partidas com este pet.',
  },
  {
    id: 'platinum',
    name: 'Pingente Platina',
    shortName: 'Platina',
    requiredMatches: 400,
    accentColor: '#93c5fd',
    description: 'Brasão de platina reluzente ao completar 400 partidas com este pet.',
  },
  {
    id: 'diamond',
    name: 'Cravejado de Diamantes',
    shortName: 'Diamante',
    requiredMatches: 500,
    accentColor: '#38bdf8',
    description: 'Pingente supremo cravejado de diamantes ao completar 500 partidas com este pet.',
  },
  {
    id: 'vip_letter',
    name: 'Pingente VIP Personalizado',
    shortName: 'Letra VIP',
    requiredMatches: 0,
    vipOnly: true,
    accentColor: '#fbbf24',
    description: 'Exclusivo VIP: escolha qualquer letra de A a Z para gravar na coleira do pet.',
  },
];

export const PET_MASTERY_PENDANTS: PetPendantDef[] = PET_PENDANTS.filter((p) => !p.vipOnly);

export const PET_PENDANT_MAP: Record<Exclude<PetPendantId, 'none'>, PetPendantDef> = PET_PENDANTS.reduce(
  (acc, pendant) => {
    acc[pendant.id] = pendant;
    return acc;
  },
  {} as Record<Exclude<PetPendantId, 'none'>, PetPendantDef>
);

export const VIP_PENDANT_LETTERS: readonly string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function sanitizePetPendant(value: unknown): PetPendantId {
  if (typeof value === 'string' && VALID_PET_PENDANTS.includes(value as PetPendantId)) {
    return value as PetPendantId;
  }
  return 'none';
}

export function sanitizePetPendantLetter(value: unknown, fallback = 'W'): string {
  if (typeof value === 'string') {
    const clean = value.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (clean.length > 0) return clean[0]!;
  }
  const fb = fallback.trim().toUpperCase().replace(/[^A-Z]/g, '');
  return fb[0] ?? 'W';
}

export function getHighestUnlockedMasteryPendant(matches: number): MasteryPetPendantId | 'none' {
  const safe = Math.max(0, Math.floor(matches || 0));
  if (safe >= 500) return 'diamond';
  if (safe >= 400) return 'platinum';
  if (safe >= 300) return 'gold';
  if (safe >= 200) return 'silver';
  if (safe >= 100) return 'bronze';
  return 'none';
}

export function isPetPendantUnlocked(
  pendantId: PetPendantId,
  matches: number,
  vipLevel: number
): boolean {
  if (pendantId === 'none') return true;
  if (pendantId === 'vip_letter') return vipLevel >= 1;
  const def = PET_PENDANT_MAP[pendantId];
  return def ? Math.max(0, Math.floor(matches || 0)) >= def.requiredMatches : false;
}

export function getNextPetPendantMilestone(
  matches: number
): { pendant: PetPendantDef; remaining: number } | null {
  const safe = Math.max(0, Math.floor(matches || 0));
  for (const p of PET_MASTERY_PENDANTS) {
    if (safe < p.requiredMatches) {
      return { pendant: p, remaining: p.requiredMatches - safe };
    }
  }
  return null;
}

export function getEquippedPetPendantInfo(
  progress:
    | Pick<PlayerProgress, 'petMatches' | 'equippedPetPendants' | 'petPendantLetters' | 'vipLevel' | 'playerNick'>
    | undefined
    | null,
  petId?: PetId | null
): { pendant: PetPendantId; letter: string; matches: number } {
  if (!petId) return { pendant: 'none', letter: 'W', matches: 0 };
  const ownedId = petId as OwnedPetId;
  const matches = Math.max(0, Math.floor(progress?.petMatches?.[ownedId] ?? 0));
  const vipLevel = Math.max(0, Math.floor(progress?.vipLevel ?? 0));
  const preferred = sanitizePetPendant(progress?.equippedPetPendants?.[ownedId]);
  const fallbackLetter = sanitizePetPendantLetter(progress?.playerNick ?? 'W');
  const letter = sanitizePetPendantLetter(progress?.petPendantLetters?.[ownedId], fallbackLetter);

  if (preferred !== 'none' && isPetPendantUnlocked(preferred, matches, vipLevel)) {
    return { pendant: preferred, letter, matches };
  }
  // If user never explicitly chose a pendant (undefined), auto-show highest unlocked mastery pendant
  if (progress?.equippedPetPendants?.[ownedId] === undefined) {
    return { pendant: getHighestUnlockedMasteryPendant(matches), letter, matches };
  }
  return { pendant: 'none', letter, matches };
}

export const ZERO_PET_ATTRIBUTES: PetAttributes = {
  bonusHp: 0,
  bonusDamagePct: 0,
  bonusCoinsPct: 0,
  bonusXpPct: 0,
};

export function getPetAttributes(petId?: PetId | null): PetAttributes {
  if (!petId) return ZERO_PET_ATTRIBUTES;
  const def = PET_MAP[petId as OwnedPetId];
  return def ? def.attributes : ZERO_PET_ATTRIBUTES;
}

export function isFlyingPet(petId?: PetId | null): boolean {
  return petId === 'bat' || petId === 'owl';
}

/**
 * Authentic real-world stature scaling for battle & diorama rendering.
 * Reference fighter height in battle is ~108px:
 * - Giant mammals (moose, bear, bull, rhino) stand around player height or slightly taller (moose antlers).
 * - Mid-sized wildlife (boar, pig) scale proportionally below shoulder height.
 * - Smaller/aerial pets (owl, bat, scorpion, spider) stay crisp and readable.
 */
export function getPetWorldScale(petId?: PetId | null): number {
  switch (petId) {
    case 'moose':
      return 2.04;
    case 'bear':
      return 2.38;
    case 'gorilla':
      return 2.36;
    case 'bull':
      return 2.34;
    case 'rhino':
      return 2.42;
    case 'tiger':
      return 2.28;
    case 'boar':
      return 1.88;
    case 'pitbull':
      return 1.82;
    case 'pig':
      return 1.66;
    case 'owl':
      return 1.56;
    case 'siamese_cat':
      return 1.54;
    case 'scorpion':
      return 1.42;
    case 'bat':
      return 1.38;
    case 'spider':
      return 1.38;
    case 'frog':
      return 1.36;
    default:
      return 1.5;
  }
}

/**
 * Horizontal distance behind the fighter anchor in battle so large pets
 * stand proudly beside/behind the player without clipping into them.
 */
export function getPetBattleAnchorOffset(petId?: PetId | null): number {
  switch (petId) {
    case 'moose':
      return 116;
    case 'rhino':
      return 114;
    case 'gorilla':
      return 112;
    case 'tiger':
      return 112;
    case 'bear':
      return 110;
    case 'bull':
      return 110;
    case 'boar':
      return 84;
    case 'pitbull':
      return 84;
    case 'owl':
      return 82;
    case 'pig':
      return 78;
    case 'siamese_cat':
      return 76;
    case 'bat':
      return 74;
    case 'scorpion':
      return 74;
    case 'spider':
      return 72;
    case 'frog':
      return 72;
    default:
      return 78;
  }
}

/**
 * Proportional canvas size next to the 160–174px hero avatar in TitleMenu.
 */
export function getPetMenuPreviewSize(petId?: PetId | null): number {
  switch (petId) {
    case 'moose':
      return 154;
    case 'bear':
      return 142;
    case 'gorilla':
      return 142;
    case 'bull':
      return 140;
    case 'rhino':
      return 138;
    case 'tiger':
      return 138;
    case 'owl':
      return 104;
    case 'pitbull':
      return 96;
    case 'boar':
      return 94;
    case 'pig':
      return 84;
    case 'siamese_cat':
      return 82;
    case 'bat':
      return 82;
    case 'scorpion':
      return 72;
    case 'frog':
      return 72;
    case 'spider':
      return 68;
    default:
      return 84;
  }
}

export const DEATH_EFFECTS: DeathEffectDef[] = [
  {
    id: 'tombstone',
    name: 'Lápide!',
    description:
      'Efeito padrão gratuito do jogo: uma lápide de granito despenca do céu com impacto sísmico, poeira e a inscrição R.I.P.!',
    cost: 0,
    currency: 'wDiamonds',
    previewColor: '#94a3b8',
  },
  {
    id: 'christmas_gift',
    name: 'Virou Presente!',
    description:
      'Um redemoinho dourado embrulha o rival em um presente natalino 3D que quica, abre a tampa com brilho, confetes e flocos de neve!',
    cost: 65,
    currency: 'wDiamonds',
    previewColor: '#ef4444',
  },
  {
    id: 'money_burst',
    name: 'Virou Dinheiro e Moedas!',
    description:
      'O rival gira em brilho dourado e explode em uma pilha reluzente de notas de dinheiro e moedas de ouro voando pela arena!',
    cost: 60,
    currency: 'wDiamonds',
    previewColor: '#22c55e',
    isNew: true,
  },
  {
    id: 'snowman_turn',
    name: 'Virou Boneco de Neve!',
    description:
      'Uma rajada glacial congela o rival e o transforma em um boneco de neve 3D com cachecol vermelho, cenoura, cartola e nevasca!',
    cost: 65,
    currency: 'wDiamonds',
    previewColor: '#38bdf8',
    isNew: true,
  },
  {
    id: 'cherry_blossom',
    name: 'Virou Folhas de Cerejeira!',
    description:
      'Um redemoinho sakura dissolve o rival em uma tempestade poética de pétalas e folhas de cerejeira brilhantes flutuando ao vento!',
    cost: 70,
    currency: 'wDiamonds',
    previewColor: '#f472b6',
    isNew: true,
  },
  {
    id: 'trash_can',
    name: 'Virou Lata de Lixo!',
    description:
      'Uma lata de lixo metálica cai sobre o rival com tampa batendo, casca de banana, moscas zonzas e fumaça cômica!',
    cost: 60,
    currency: 'wDiamonds',
    previewColor: '#64748b',
    isNew: true,
  },
  {
    id: 'shark_bite',
    name: 'Engolido por Tubarão!',
    description:
      'Uma poça oceânica se abre sob o rival e um tubarão gigante salta das profundezas, fecha a mandíbula e o engole com respingos!',
    cost: 85,
    currency: 'wDiamonds',
    previewColor: '#0284c7',
    isNew: true,
  },
];

export const DEATH_EFFECT_MAP: Record<DeathEffectId, DeathEffectDef> = DEATH_EFFECTS.reduce(
  (acc, d) => {
    acc[d.id] = d;
    return acc;
  },
  {} as Record<DeathEffectId, DeathEffectDef>
);

// Realistic Brazilian & gamer player profiles with weekly rotating loadouts (weapons, pets & cosmetics)
export const BOT_ROSTER: BotProfile[] = buildBotRosterProfiles();

export function pickRealisticBot(difficulty: 'easy' | 'medium' | 'hard'): BotProfile {
  const roster = buildBotRosterProfiles(Date.now());
  const filtered = roster.filter((b) => {
    if (difficulty === 'easy') return b.level <= 14;
    if (difficulty === 'medium') return b.level >= 12 && b.level <= 26;
    return b.level >= 22;
  });
  const pool = filtered.length > 0 ? filtered : roster;
  const picked = pool[Math.floor(Math.random() * pool.length)] ?? roster[0];
  return { ...picked };
}

export const MAX_PLAYER_LEVEL = 100;

export function getLevelInfo(xp: number): {
  level: number;
  rankTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  isMaxLevel: boolean;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpPerLevel = 150;
  const rawLevel = Math.floor(safeXp / xpPerLevel) + 1;
  const level = Math.min(MAX_PLAYER_LEVEL, rawLevel);
  const isMaxLevel = level >= MAX_PLAYER_LEVEL;
  const currentLevelXp = isMaxLevel ? xpPerLevel : safeXp % xpPerLevel;
  const progressPct = isMaxLevel ? 100 : Math.round((currentLevelXp / xpPerLevel) * 100);

  let rankTitle = 'Novato';
  if (level >= 90) rankTitle = 'Soberano -W';
  else if (level >= 70) rankTitle = 'Imortal';
  else if (level >= 50) rankTitle = 'Grão-Mestre';
  else if (level >= 30) rankTitle = 'Lenda -W';
  else if (level >= 15) rankTitle = 'Mestre do Arremesso';
  else if (level >= 6) rankTitle = 'Atirador de Elite';
  else if (level >= 3) rankTitle = 'Competidor';

  return {
    level,
    rankTitle,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPct,
    isMaxLevel,
  };
}

export const ARENAS: ArenaTheme[] = [
  {
    id: 'vale_verde',
    name: 'Vale Verde',
    tone: 'light',
    skyTop: '#2ea8ff',
    skyBottom: '#c5efff',
    sunColor: '#fffbeb',
    sunGlow: 'rgba(254, 240, 138, 0.55)',
    cloudColor: '#ffffff',
    farMountain: '#7bb0d4',
    nearMountain: '#4ea377',
    grassTop: '#71d63e',
    grassShadow: '#4aa628',
    dirtColor: '#9c6238',
    dirtDark: '#744524',
    propType: 'pine',
    accentParticle: '#86efac',
  },
  {
    id: 'deserto_dourado',
    name: 'Cânion Solar',
    tone: 'light',
    skyTop: '#f97316',
    skyBottom: '#fef08a',
    sunColor: '#fffbeb',
    sunGlow: 'rgba(251, 146, 60, 0.45)',
    cloudColor: '#fff7ed',
    farMountain: '#d9774e',
    nearMountain: '#b85432',
    grassTop: '#f2b24e',
    grassShadow: '#d48d30',
    dirtColor: '#a6502a',
    dirtDark: '#7d391c',
    propType: 'cactus',
    accentParticle: '#fed7aa',
  },
  {
    id: 'pico_nevado',
    name: 'Pico Nevado',
    tone: 'light',
    skyTop: '#2563eb',
    skyBottom: '#dbeafe',
    sunColor: '#ffffff',
    sunGlow: 'rgba(191, 219, 254, 0.55)',
    cloudColor: '#f8fafc',
    farMountain: '#94a3b8',
    nearMountain: '#64748b',
    grassTop: '#f8fafc',
    grassShadow: '#cbd5e1',
    dirtColor: '#627285',
    dirtDark: '#475569',
    propType: 'snowpine',
    accentParticle: '#ffffff',
  },
  {
    id: 'costa_tropical',
    name: 'Costa Tropical',
    tone: 'light',
    skyTop: '#06b6d4',
    skyBottom: '#cffafe',
    sunColor: '#fffde7',
    sunGlow: 'rgba(254, 240, 138, 0.62)',
    cloudColor: '#ffffff',
    farMountain: '#22d3ee',
    nearMountain: '#0ea5e9',
    grassTop: '#fde68a',
    grassShadow: '#eab308',
    dirtColor: '#d99b4e',
    dirtDark: '#a16207',
    propType: 'palm',
    accentParticle: '#fef9c3',
  },
  {
    id: 'jardim_sakura',
    name: 'Jardim Sakura',
    tone: 'light',
    skyTop: '#38bdf8',
    skyBottom: '#fce7f3',
    sunColor: '#fff5f7',
    sunGlow: 'rgba(251, 207, 232, 0.65)',
    cloudColor: '#fff1f2',
    farMountain: '#a5b4fc',
    nearMountain: '#86efac',
    grassTop: '#6ee7b7',
    grassShadow: '#34d399',
    dirtColor: '#9a6b52',
    dirtDark: '#6b422d',
    propType: 'sakura',
    accentParticle: '#fbcfe8',
  },
  {
    id: 'arena_urbana',
    name: 'Cobertura Pôr do Sol',
    tone: 'dark',
    skyTop: '#4c3575',
    skyBottom: '#fb923c',
    sunColor: '#fde047',
    sunGlow: 'rgba(249, 115, 22, 0.45)',
    cloudColor: '#fed7aa',
    farMountain: '#3b2d59',
    nearMountain: '#292040',
    grassTop: '#64748b',
    grassShadow: '#475569',
    dirtColor: '#334155',
    dirtDark: '#1e293b',
    propType: 'rooftop',
    accentParticle: '#fde047',
  },
  {
    id: 'vulcao_abissal',
    name: 'Cratera Vulcânica',
    tone: 'dark',
    skyTop: '#16080b',
    skyBottom: '#7f1d1d',
    sunColor: '#fb923c',
    sunGlow: 'rgba(239, 68, 68, 0.55)',
    cloudColor: '#57282b',
    farMountain: '#2c1116',
    nearMountain: '#1c0b0f',
    grassTop: '#44403c',
    grassShadow: '#292524',
    dirtColor: '#271a18',
    dirtDark: '#140c0a',
    propType: 'volcano',
    accentParticle: '#fb923c',
  },
  {
    id: 'bosque_lunar',
    name: 'Bosque Lunar',
    tone: 'dark',
    skyTop: '#050819',
    skyBottom: '#1e1b4b',
    sunColor: '#e0f2fe',
    sunGlow: 'rgba(125, 211, 252, 0.48)',
    cloudColor: '#312e81',
    farMountain: '#1e1b4b',
    nearMountain: '#0f172a',
    grassTop: '#1e3a5f',
    grassShadow: '#0f2440',
    dirtColor: '#161b2e',
    dirtDark: '#0b0f1c',
    propType: 'moonpine',
    accentParticle: '#67e8f9',
  },
];

export const ARENA_MAP: Record<ArenaId, ArenaTheme> = ARENAS.reduce(
  (acc, a) => {
    acc[a.id] = a;
    return acc;
  },
  {} as Record<ArenaId, ArenaTheme>
);

export function pickRandomArenaId(exclude?: ArenaId): ArenaId {
  const pool =
    exclude && ARENAS.length > 1 ? ARENAS.filter((a) => a.id !== exclude) : ARENAS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx]?.id ?? 'vale_verde';
}

export function resolveArenaSelection(
  _selection?: ArenaSelection,
  exclude?: ArenaId
): ArenaId {
  return pickRandomArenaId(exclude);
}

export interface ModeCardDef {
  id: GameMode;
  title: string;
  subtitle: string;
  rewardHint: string;
  image: string;
}

export const MODE_CARDS: ModeCardDef[] = [
  {
    id: 'ranked',
    title: 'Modo Ranqueada',
    subtitle: 'Suba do Bronze V até Campeão I em duelos competitivos valendo PDL.',
    rewardHint: 'Valendo Elo',
    image: ASSETS.modeRanked,
  },
  {
    id: 'duel_online',
    title: 'Multiplayer Online',
    subtitle: 'Desafie outros jogadores em tempo real por sala com código ou duelo rápido.',
    rewardHint: 'Tempo real',
    image: ASSETS.modeOnline,
  },
  {
    id: 'duel_local',
    title: '2 Jogadores Local',
    subtitle: 'Desafie um amigo no mesmo aparelho em turnos alternados.',
    rewardHint: 'Passe e jogue',
    image: ASSETS.modeLocal2p,
  },
  {
    id: 'training',
    title: 'Modo Treino',
    subtitle: 'Pratique mira, distância, vento e teste o dano das armas da loja.',
    rewardHint: 'Tiros livres',
    image: ASSETS.modeTraining,
  },
];
