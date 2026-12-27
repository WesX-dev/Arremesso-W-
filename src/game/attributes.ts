import {
  AttributePearls,
  CharacterAttributeId,
  CharacterAttributes,
  OutfitId,
  PetAttributes,
  PlayerProgress,
  WeaponKind,
  WeaponSkinId,
} from './types';
import { OUTFIT_MAP } from './cosmetics';

export const MAX_ATTRIBUTE_LEVEL = 50;
export const GOLD_SKIN_KILL_REQUIREMENT = 500;
export const DIAMOND_SKIN_KILL_REQUIREMENT = 1000;
export const PEARL_SINGLE_W_PRICE = 3;
export const PEARL_PACK5_W_PRICE = 12;
export const PEARL_ALL4_W_PRICE = 10;

export const ZERO_CHARACTER_ATTRIBUTES: CharacterAttributes = {
  attack: 0,
  defense: 0,
  damage: 0,
  aim: 0,
};

export const ZERO_ATTRIBUTE_PEARLS: AttributePearls = {
  attack: 0,
  defense: 0,
  damage: 0,
  aim: 0,
};

export const ATTRIBUTE_IDS: CharacterAttributeId[] = ['attack', 'defense', 'damage', 'aim'];

export interface CharacterAttributeDef {
  id: CharacterAttributeId;
  name: string;
  shortLabel: string;
  pearlName: string;
  pearlColorName: string;
  primaryHex: string;
  glowHex: string;
  lightHex: string;
  darkHex: string;
  textClass: string;
  borderClass: string;
  bgClass: string;
  barGradient: string;
  description: string;
  perLevelHint: string;
}

export const CHARACTER_ATTRIBUTE_DEFS: CharacterAttributeDef[] = [
  {
    id: 'attack',
    name: 'Ataque',
    shortLabel: 'ATQ',
    pearlName: 'Pérola Rubi',
    pearlColorName: 'Vermelha',
    primaryHex: '#ef4444',
    glowHex: 'rgba(239, 68, 68, 0.45)',
    lightHex: '#fecaca',
    darkHex: '#991b1b',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-400/40',
    bgClass: 'bg-rose-500/12',
    barGradient: 'from-rose-500 via-red-400 to-amber-300',
    description: 'Amplia a força do arremesso e o multiplicador crítico em acertos na cabeça.',
    perLevelHint: '+0,5% Crítico/Cabeça · +0,3% Potência por nível',
  },
  {
    id: 'defense',
    name: 'Defesa',
    shortLabel: 'DEF',
    pearlName: 'Pérola Safira',
    pearlColorName: 'Azul',
    primaryHex: '#38bdf8',
    glowHex: 'rgba(56, 189, 248, 0.45)',
    lightHex: '#e0f2fe',
    darkHex: '#1d4ed8',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-400/40',
    bgClass: 'bg-sky-500/12',
    barGradient: 'from-blue-500 via-sky-400 to-cyan-300',
    description: 'Aumenta a vida máxima na partida e reduz o dano sofrido pelos impactos inimigos.',
    perLevelHint: '+2 HP Máx · -0,4% Dano Recebido por nível',
  },
  {
    id: 'damage',
    name: 'Dano',
    shortLabel: 'DAN',
    pearlName: 'Pérola Âmbar',
    pearlColorName: 'Laranja',
    primaryHex: '#f97316',
    glowHex: 'rgba(249, 115, 22, 0.45)',
    lightHex: '#ffedd5',
    darkHex: '#9a3412',
    textClass: 'text-orange-300',
    borderClass: 'border-orange-400/40',
    bgClass: 'bg-orange-500/12',
    barGradient: 'from-orange-500 via-amber-400 to-yellow-300',
    description: 'Eleva diretamente o dano base da sua arma em todos os acertos da partida.',
    perLevelHint: '+0,8% Dano Base · +1 Dano Fixo a cada 5 níveis',
  },
  {
    id: 'aim',
    name: 'Energia',
    shortLabel: 'ENE',
    pearlName: 'Pérola Esmeralda',
    pearlColorName: 'Verde',
    primaryHex: '#10b981',
    glowHex: 'rgba(16, 185, 129, 0.45)',
    lightHex: '#d1fae5',
    darkHex: '#065f46',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-400/40',
    bgClass: 'bg-emerald-500/12',
    barGradient: 'from-emerald-500 via-teal-400 to-lime-300',
    description:
      'Aumenta a energia máxima na batalha e acelera a recuperação por turno para andar e lançar mais poderes.',
    perLevelHint: '+2 Energia Máx · +0,5 Regen/Turno por nível',
  },
];

export const CHARACTER_ATTRIBUTE_MAP: Record<CharacterAttributeId, CharacterAttributeDef> =
  CHARACTER_ATTRIBUTE_DEFS.reduce(
    (acc, def) => {
      acc[def.id] = def;
      return acc;
    },
    {} as Record<CharacterAttributeId, CharacterAttributeDef>
  );

/**
 * Bonus attribute points granted when wielding a weapon's unlocked Golden Skin (500 kills mastery).
 * Golden skins grant Ataque, Dano, and Energia.
 */
export const GOLD_SKIN_BONUS_ATTRIBUTES = {
  attack: 12,
  damage: 15,
  aim: 10,
} as const;

/**
 * Bonus attribute points granted when wielding a weapon's unlocked Diamond-encrusted camo (1,000 kills mastery).
 */
export const DIAMOND_SKIN_BONUS_ATTRIBUTES = {
  attack: 18,
  damage: 22,
  aim: 15,
} as const;

export function getWeaponSkinBonusAttributes(skin: WeaponSkinId = 'default'): {
  attack: number;
  damage: number;
  aim: number;
} {
  if (skin === 'diamond') return DIAMOND_SKIN_BONUS_ATTRIBUTES;
  if (skin === 'gold') return GOLD_SKIN_BONUS_ATTRIBUTES;
  return { attack: 0, damage: 0, aim: 0 };
}

export function sanitizeCharacterAttributes(raw: unknown): CharacterAttributes {
  if (!raw || typeof raw !== 'object') return { ...ZERO_CHARACTER_ATTRIBUTES };
  const obj = raw as Partial<Record<CharacterAttributeId, unknown>>;
  const clampLvl = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.max(0, Math.min(MAX_ATTRIBUTE_LEVEL, Math.floor(v)))
      : 0;
  return {
    attack: clampLvl(obj.attack),
    defense: clampLvl(obj.defense),
    damage: clampLvl(obj.damage),
    aim: clampLvl(obj.aim),
  };
}

export function sanitizeAttributePearls(raw: unknown): AttributePearls {
  if (!raw || typeof raw !== 'object') return { ...ZERO_ATTRIBUTE_PEARLS };
  const obj = raw as Partial<Record<CharacterAttributeId, unknown>>;
  const clampQty = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.max(0, Math.min(99999, Math.floor(v)))
      : 0;
  return {
    attack: clampQty(obj.attack),
    defense: clampQty(obj.defense),
    damage: clampQty(obj.damage),
    aim: clampQty(obj.aim),
  };
}

/**
 * Number of matching colored attribute pearls required to upgrade from currentLevel to currentLevel + 1.
 * Smooth 5-tier progression up to level 50:
 * Lv 0–9: 1 pearl | Lv 10–19: 2 | Lv 20–29: 3 | Lv 30–39: 4 | Lv 40–49: 5.
 */
export function getPearlUpgradeCost(currentLevel: number): number {
  const safe = Math.max(0, Math.floor(currentLevel));
  if (safe >= MAX_ATTRIBUTE_LEVEL) return 0;
  return 1 + Math.floor(safe / 10);
}

export function getTotalAttributePower(attrs?: CharacterAttributes | null): number {
  if (!attrs) return 0;
  return (
    Math.max(0, Math.floor(attrs.attack)) +
    Math.max(0, Math.floor(attrs.defense)) +
    Math.max(0, Math.floor(attrs.damage)) +
    Math.max(0, Math.floor(attrs.aim))
  );
}

export function getTotalPearlsCount(pearls?: AttributePearls | null): number {
  if (!pearls) return 0;
  return (
    Math.max(0, Math.floor(pearls.attack)) +
    Math.max(0, Math.floor(pearls.defense)) +
    Math.max(0, Math.floor(pearls.damage)) +
    Math.max(0, Math.floor(pearls.aim))
  );
}

export interface EffectiveCombatStats {
  effectiveAttack: number;
  effectiveDefense: number;
  effectiveDamage: number;
  /** Effective Energia attribute level (stored under legacy `aim` key for save compatibility) */
  effectiveEnergy: number;
  /** Legacy alias for effectiveEnergy */
  effectiveAim: number;
  /** Extra Max HP from Defense attribute */
  bonusHp: number;
  /** Fraction (0..0.25) of incoming damage mitigated by Defense */
  damageReductionFraction: number;
  /** Base weapon damage multiplier (e.g. 1.40 = +40%) */
  damageMultiplier: number;
  /** Flat bonus damage added before zone multipliers */
  flatDamageBonus: number;
  /** Additional headshot multiplier bonus (added on top of 1.6x, e.g. +0.25 -> 1.85x) */
  headshotMultBonus: number;
  /** Slight launch speed/power boost from Ataque */
  throwSpeedMultiplier: number;
  /** Extra Max Energy in battle from Energia attribute (+2 per level) */
  bonusMaxEnergy: number;
  /** Extra Energy recovered at the start of each turn from Energia attribute (+0.5 per level) */
  bonusEnergyRegen: number;
  /** Kept at 0 after Mira -> Energia replacement */
  extraAimDots: number;
  /** Kept at 0 after Mira -> Energia replacement */
  windResistanceFraction: number;
}

export function getOutfitArmorAttributes(outfitId?: OutfitId | null): CharacterAttributes {
  if (!outfitId) return { ...ZERO_CHARACTER_ATTRIBUTES };
  const def = OUTFIT_MAP[outfitId];
  if (!def || !def.isArmor || !def.bonusAttributes) {
    return { ...ZERO_CHARACTER_ATTRIBUTES };
  }
  return {
    attack: Math.max(0, Math.floor(def.bonusAttributes.attack ?? 0)),
    defense: Math.max(0, Math.floor(def.bonusAttributes.defense ?? 0)),
    damage: Math.max(0, Math.floor(def.bonusAttributes.damage ?? 0)),
    aim: Math.max(0, Math.floor(def.bonusAttributes.aim ?? 0)),
  };
}

export function computeEffectiveCombatStats(
  attrs?: CharacterAttributes | null,
  weaponSkin: WeaponSkinId = 'default',
  petAttrs?: Pick<PetAttributes, 'bonusHp' | 'bonusDamagePct'> | null,
  outfitId?: OutfitId | null
): EffectiveCombatStats {
  const safe = sanitizeCharacterAttributes(attrs);
  const skinBonus = getWeaponSkinBonusAttributes(weaponSkin);
  const armorBonus = getOutfitArmorAttributes(outfitId);

  const effectiveAttack = safe.attack + skinBonus.attack + armorBonus.attack;
  const effectiveDefense = safe.defense + armorBonus.defense;
  const effectiveDamage = safe.damage + skinBonus.damage + armorBonus.damage;
  const effectiveEnergy = safe.aim + skinBonus.aim + armorBonus.aim;

  const bonusHp = effectiveDefense * 2 + (petAttrs?.bonusHp ?? 0);
  const damageReductionFraction = Math.min(0.28, effectiveDefense * 0.004);
  const petDmgFrac = (petAttrs?.bonusDamagePct ?? 0) / 100;
  const damageMultiplier = 1 + effectiveDamage * 0.008 + petDmgFrac;
  const flatDamageBonus = Math.floor(effectiveDamage * 0.2);
  const headshotMultBonus = effectiveAttack * 0.005;
  const throwSpeedMultiplier = 1 + effectiveAttack * 0.003;
  const bonusMaxEnergy = effectiveEnergy * 2;
  const bonusEnergyRegen = Math.floor(effectiveEnergy * 0.5);

  return {
    effectiveAttack,
    effectiveDefense,
    effectiveDamage,
    effectiveEnergy,
    effectiveAim: effectiveEnergy,
    bonusHp,
    damageReductionFraction,
    damageMultiplier,
    flatDamageBonus,
    headshotMultBonus,
    throwSpeedMultiplier,
    bonusMaxEnergy,
    bonusEnergyRegen,
    extraAimDots: 0,
    windResistanceFraction: 0,
  };
}

export function formatAttributeBonusText(
  id: CharacterAttributeId,
  level: number,
  extraFromGold = 0
): string {
  const total = Math.max(0, Math.floor(level) + Math.floor(extraFromGold));
  if (id === 'attack') {
    const crit = (total * 0.5).toFixed(1).replace('.', ',');
    const pwr = (total * 0.3).toFixed(1).replace('.', ',');
    return `+${crit}% Crítico · +${pwr}% Potência`;
  }
  if (id === 'defense') {
    const hp = total * 2;
    const red = Math.min(25, total * 0.4)
      .toFixed(1)
      .replace('.', ',');
    return `+${hp} HP Máx · -${red}% Dano Rec.`;
  }
  if (id === 'damage') {
    const pct = (total * 0.8).toFixed(1).replace('.', ',');
    const flat = Math.floor(total * 0.2);
    return `+${pct}% Dano${flat > 0 ? ` · +${flat} Fixo` : ''}`;
  }
  const maxE = total * 2;
  const regen = Math.floor(total * 0.5);
  return `+${maxE} Energia Máx · +${regen} Regen/Turno`;
}

export function getWeaponKillCount(
  progress: Pick<PlayerProgress, 'weaponKills'> | undefined | null,
  weaponKind: WeaponKind
): number {
  const val = progress?.weaponKills?.[weaponKind];
  return typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.floor(val)) : 0;
}

export function isWeaponGoldUnlocked(
  progress:
    | Pick<PlayerProgress, 'weaponKills' | 'unlockedGoldenWeapons' | 'unlockedDiamondWeapons'>
    | undefined
    | null,
  weaponKind: WeaponKind
): boolean {
  if (!progress) return false;
  if (
    (Array.isArray(progress.unlockedGoldenWeapons) &&
      progress.unlockedGoldenWeapons.includes(weaponKind)) ||
    (Array.isArray(progress.unlockedDiamondWeapons) &&
      progress.unlockedDiamondWeapons.includes(weaponKind))
  ) {
    return true;
  }
  return getWeaponKillCount(progress, weaponKind) >= GOLD_SKIN_KILL_REQUIREMENT;
}

export function isWeaponDiamondUnlocked(
  progress: Pick<PlayerProgress, 'weaponKills' | 'unlockedDiamondWeapons'> | undefined | null,
  weaponKind: WeaponKind
): boolean {
  if (!progress) return false;
  if (
    Array.isArray(progress.unlockedDiamondWeapons) &&
    progress.unlockedDiamondWeapons.includes(weaponKind)
  ) {
    return true;
  }
  return getWeaponKillCount(progress, weaponKind) >= DIAMOND_SKIN_KILL_REQUIREMENT;
}

export function getEquippedWeaponSkin(
  progress:
    | Pick<
        PlayerProgress,
        'weaponKills' | 'unlockedGoldenWeapons' | 'unlockedDiamondWeapons' | 'equippedWeaponSkins'
      >
    | undefined
    | null,
  weaponKind: WeaponKind
): WeaponSkinId {
  if (!progress) return 'default';
  const equipped = progress.equippedWeaponSkins?.[weaponKind];
  if (equipped === 'diamond' && isWeaponDiamondUnlocked(progress, weaponKind)) {
    return 'diamond';
  }
  if (equipped === 'gold' && isWeaponGoldUnlocked(progress, weaponKind)) {
    return 'gold';
  }
  return 'default';
}

/**
 * Generates colored attribute pearl drops earned after a competitive match.
 */
export function rollMatchPearlRewards(params: {
  didWin: boolean;
  isRanked: boolean;
  headshots: number;
}): AttributePearls {
  const rewards: AttributePearls = { ...ZERO_ATTRIBUTE_PEARLS };
  let totalCount = params.didWin ? 3 : 1;
  if (params.isRanked) totalCount += 1;
  if (params.headshots >= 1) totalCount += 1;

  for (let i = 0; i < totalCount; i++) {
    const picked = ATTRIBUTE_IDS[Math.floor(Math.random() * ATTRIBUTE_IDS.length)]!;
    rewards[picked] += 1;
  }
  return rewards;
}
