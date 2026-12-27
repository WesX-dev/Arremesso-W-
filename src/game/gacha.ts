import { PETS, WEAPONS } from './data';
import { GachaRarity, OwnedPetId, WeaponKind } from './types';

export type GachaChestId = 'weapons' | 'pets';

export interface GachaRarityDef {
  id: GachaRarity;
  label: string;
  /** Exact displayed drop chance percentage */
  chancePct: number;
  /** Weight used in the normalized quality roll */
  weight: number;
  textColor: string;
  badgeBg: string;
  borderColor: string;
  glowColor: string;
  barGradient: string;
  /** Conversion gold awarded when rolling a duplicate or a rarity tier whose future items aren't released yet */
  conversionCoins: number;
  /** Bonus W awarded on high-tier conversion */
  conversionW: number;
}

export const GACHA_RARITIES: GachaRarityDef[] = [
  {
    id: 'common',
    label: 'Comum',
    chancePct: 54,
    weight: 54,
    textColor: 'text-slate-200',
    badgeBg: 'bg-slate-700/70',
    borderColor: 'border-slate-400/45',
    glowColor: 'rgba(148, 163, 184, 0.25)',
    barGradient: 'from-slate-400 to-slate-300',
    conversionCoins: 45,
    conversionW: 0,
  },
  {
    id: 'uncommon',
    label: 'Incomum',
    chancePct: 25,
    weight: 25,
    textColor: 'text-emerald-300',
    badgeBg: 'bg-emerald-500/20',
    borderColor: 'border-emerald-400/50',
    glowColor: 'rgba(52, 211, 153, 0.28)',
    barGradient: 'from-emerald-500 to-teal-300',
    conversionCoins: 80,
    conversionW: 0,
  },
  {
    id: 'rare',
    label: 'Rara',
    chancePct: 12.5,
    weight: 12.5,
    textColor: 'text-sky-300',
    badgeBg: 'bg-sky-500/20',
    borderColor: 'border-sky-400/55',
    glowColor: 'rgba(56, 189, 248, 0.34)',
    barGradient: 'from-sky-500 to-cyan-300',
    conversionCoins: 140,
    conversionW: 0,
  },
  {
    id: 'epic',
    label: 'Épica',
    chancePct: 5.5,
    weight: 5.5,
    textColor: 'text-violet-300',
    badgeBg: 'bg-violet-500/22',
    borderColor: 'border-violet-400/60',
    glowColor: 'rgba(167, 139, 250, 0.38)',
    barGradient: 'from-violet-500 to-fuchsia-400',
    conversionCoins: 240,
    conversionW: 1,
  },
  {
    id: 'legendary',
    label: 'Lendária',
    chancePct: 2.4,
    weight: 2.4,
    textColor: 'text-amber-300',
    badgeBg: 'bg-amber-500/22',
    borderColor: 'border-amber-400/70',
    glowColor: 'rgba(251, 191, 36, 0.44)',
    barGradient: 'from-amber-400 to-yellow-200',
    conversionCoins: 420,
    conversionW: 3,
  },
  {
    id: 'mythic',
    label: 'Mítica',
    chancePct: 0.6,
    weight: 0.6,
    textColor: 'text-rose-300',
    badgeBg: 'bg-rose-500/25',
    borderColor: 'border-rose-400/75',
    glowColor: 'rgba(251, 113, 133, 0.5)',
    barGradient: 'from-rose-500 via-pink-400 to-amber-300',
    conversionCoins: 750,
    conversionW: 8,
  },
];

export const GACHA_RARITY_MAP: Record<GachaRarity, GachaRarityDef> = GACHA_RARITIES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<GachaRarity, GachaRarityDef>
);

export interface GachaChestDef {
  id: GachaChestId;
  name: string;
  subtitle: string;
  description: string;
  keyCost: number;
  coinCost: number;
  goldDropChancePct: number;
  wDropChancePct: number;
  bonusGoldRange: [number, number];
  bonusWRange: [number, number];
  accentGradient: string;
  borderClass: string;
}

export const GACHA_CHESTS: GachaChestDef[] = [
  {
    id: 'weapons',
    name: 'Baú de Armas',
    subtitle: 'Arsenal Gacha · Comum a Mítica',
    description:
      'Use 1 Chave + Moedas de Ouro para sortear armas de qualidade Comum até Mítica, além de chances extras de Ouro e Moeda W.',
    keyCost: 1,
    coinCost: 120,
    goldDropChancePct: 30,
    wDropChancePct: 2,
    bonusGoldRange: [65, 185],
    bonusWRange: [2, 5],
    accentGradient: 'from-sky-500/20 via-indigo-500/12 to-slate-900/90',
    borderClass: 'border-sky-400/45',
  },
  {
    id: 'pets',
    name: 'Baú de Pets',
    subtitle: 'Companheiros Gacha · Comum a Mítica',
    description:
      'Use 1 Chave + Moedas de Ouro para sortear pets passivos de qualidade Comum até Mítica, além de chances extras de Ouro e Moeda W.',
    keyCost: 1,
    coinCost: 150,
    goldDropChancePct: 30,
    wDropChancePct: 2,
    bonusGoldRange: [75, 210],
    bonusWRange: [2, 5],
    accentGradient: 'from-emerald-500/20 via-teal-500/12 to-slate-900/90',
    borderClass: 'border-emerald-400/45',
  },
];

export const GACHA_CHEST_MAP: Record<GachaChestId, GachaChestDef> = GACHA_CHESTS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<GachaChestId, GachaChestDef>
);

export interface GachaRollResult {
  rollId: number;
  chestId: GachaChestId;
  rarity: GachaRarity;
  rarityDef: GachaRarityDef;
  itemType: 'weapon' | 'pet';
  weaponId?: WeaponKind;
  petId?: OwnedPetId;
  itemName: string;
  isNewUnlock: boolean;
  isDuplicate: boolean;
  isComingSoonTier: boolean;
  statusNote: string;
  conversionCoins: number;
  conversionW: number;
  bonusGoldDropped: boolean;
  bonusGoldAmount: number;
  bonusWDropped: boolean;
  bonusWAmount: number;
  totalCoinsGained: number;
  totalWGained: number;
}

const TOTAL_RARITY_WEIGHT = GACHA_RARITIES.reduce((sum, r) => sum + r.weight, 0);

function randomIntInclusive(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rollWeightedRarity(): GachaRarityDef {
  let r = Math.random() * TOTAL_RARITY_WEIGHT;
  for (const tier of GACHA_RARITIES) {
    r -= tier.weight;
    if (r <= 0) return tier;
  }
  return GACHA_RARITIES[0]!;
}

/**
 * Executes a full Gacha chest roll with the exact configured rarity table
 * (Comum 54%, Incomum 25%, Rara 12,5%, Épica 5,5%, Lendária 2,4%, Mítica 0,6%)
 * plus independent bonus currency drops (Moeda de Ouro 30%, Moeda W 2%).
 */
export function rollGachaChest(
  chestId: GachaChestId,
  ownedWeapons: WeaponKind[],
  ownedPets: OwnedPetId[]
): GachaRollResult {
  const chest = GACHA_CHEST_MAP[chestId];
  const rarityDef = rollWeightedRarity();
  const rarity = rarityDef.id;

  // Independent bonus currency drops inside both chests (30% Gold, 2% W)
  const bonusGoldDropped = Math.random() < chest.goldDropChancePct / 100;
  const bonusGoldAmount = bonusGoldDropped
    ? randomIntInclusive(chest.bonusGoldRange[0], chest.bonusGoldRange[1])
    : 0;
  const bonusWDropped = Math.random() < chest.wDropChancePct / 100;
  const bonusWAmount = bonusWDropped
    ? randomIntInclusive(chest.bonusWRange[0], chest.bonusWRange[1])
    : 0;

  if (chestId === 'weapons') {
    const tierWeapons = WEAPONS.filter((w) => w.rarity === rarity);
    const unowned = tierWeapons.filter((w) => !ownedWeapons.includes(w.id));

    if (unowned.length > 0) {
      const picked = unowned[Math.floor(Math.random() * unowned.length)]!;
      return {
        rollId: Date.now() + Math.floor(Math.random() * 10000),
        chestId,
        rarity,
        rarityDef,
        itemType: 'weapon',
        weaponId: picked.id,
        itemName: picked.name,
        isNewUnlock: true,
        isDuplicate: false,
        isComingSoonTier: false,
        statusNote: 'Nova arma desbloqueada e pronta para equipar!',
        conversionCoins: 0,
        conversionW: 0,
        bonusGoldDropped,
        bonusGoldAmount,
        bonusWDropped,
        bonusWAmount,
        totalCoinsGained: bonusGoldAmount,
        totalWGained: bonusWAmount,
      };
    }

    if (tierWeapons.length > 0) {
      const picked = tierWeapons[Math.floor(Math.random() * tierWeapons.length)]!;
      return {
        rollId: Date.now() + Math.floor(Math.random() * 10000),
        chestId,
        rarity,
        rarityDef,
        itemType: 'weapon',
        weaponId: picked.id,
        itemName: picked.name,
        isNewUnlock: false,
        isDuplicate: true,
        isComingSoonTier: false,
        statusNote: `Arma já possuída — convertida em +${rarityDef.conversionCoins} Ouro${
          rarityDef.conversionW > 0 ? ` e +${rarityDef.conversionW} W` : ''
        }.`,
        conversionCoins: rarityDef.conversionCoins,
        conversionW: rarityDef.conversionW,
        bonusGoldDropped,
        bonusGoldAmount,
        bonusWDropped,
        bonusWAmount,
        totalCoinsGained: rarityDef.conversionCoins + bonusGoldAmount,
        totalWGained: rarityDef.conversionW + bonusWAmount,
      };
    }

    // Future weapon tier ready for upcoming Gacha weapons — convert into generous tier treasure
    return {
      rollId: Date.now() + Math.floor(Math.random() * 10000),
      chestId,
      rarity,
      rarityDef,
      itemType: 'weapon',
      itemName: `Relíquia de Arma ${rarityDef.label}`,
      isNewUnlock: false,
      isDuplicate: false,
      isComingSoonTier: true,
      statusNote: `Novas armas ${rarityDef.label}s chegam em breve! Convertido em tesouro de +${rarityDef.conversionCoins} Ouro${
        rarityDef.conversionW > 0 ? ` e +${rarityDef.conversionW} W` : ''
      }.`,
      conversionCoins: rarityDef.conversionCoins,
      conversionW: rarityDef.conversionW,
      bonusGoldDropped,
      bonusGoldAmount,
      bonusWDropped,
      bonusWAmount,
      totalCoinsGained: rarityDef.conversionCoins + bonusGoldAmount,
      totalWGained: rarityDef.conversionW + bonusWAmount,
    };
  }

  // Pet Chest
  const tierPets = PETS.filter((p) => p.rarity === rarity);
  const unownedPets = tierPets.filter((p) => !ownedPets.includes(p.id));

  if (unownedPets.length > 0) {
    const picked = unownedPets[Math.floor(Math.random() * unownedPets.length)]!;
    return {
      rollId: Date.now() + Math.floor(Math.random() * 10000),
      chestId,
      rarity,
      rarityDef,
      itemType: 'pet',
      petId: picked.id,
      itemName: picked.name,
      isNewUnlock: true,
      isDuplicate: false,
      isComingSoonTier: false,
      statusNote: 'Novo Pet desbloqueado para acompanhar você nas partidas!',
      conversionCoins: 0,
      conversionW: 0,
      bonusGoldDropped,
      bonusGoldAmount,
      bonusWDropped,
      bonusWAmount,
      totalCoinsGained: bonusGoldAmount,
      totalWGained: bonusWAmount,
    };
  }

  if (tierPets.length > 0) {
    const picked = tierPets[Math.floor(Math.random() * tierPets.length)]!;
    return {
      rollId: Date.now() + Math.floor(Math.random() * 10000),
      chestId,
      rarity,
      rarityDef,
      itemType: 'pet',
      petId: picked.id,
      itemName: picked.name,
      isNewUnlock: false,
      isDuplicate: true,
      isComingSoonTier: false,
      statusNote: `Pet já possuído — convertido em +${rarityDef.conversionCoins} Ouro${
        rarityDef.conversionW > 0 ? ` e +${rarityDef.conversionW} W` : ''
      }.`,
      conversionCoins: rarityDef.conversionCoins,
      conversionW: rarityDef.conversionW,
      bonusGoldDropped,
      bonusGoldAmount,
      bonusWDropped,
      bonusWAmount,
      totalCoinsGained: rarityDef.conversionCoins + bonusGoldAmount,
      totalWGained: rarityDef.conversionW + bonusWAmount,
    };
  }

  return {
    rollId: Date.now() + Math.floor(Math.random() * 10000),
    chestId,
    rarity,
    rarityDef,
    itemType: 'pet',
    itemName: `Ovo de Pet ${rarityDef.label}`,
    isNewUnlock: false,
    isDuplicate: false,
    isComingSoonTier: true,
    statusNote: `Novos pets ${rarityDef.label}s chegam em breve! Convertido em tesouro de +${rarityDef.conversionCoins} Ouro${
      rarityDef.conversionW > 0 ? ` e +${rarityDef.conversionW} W` : ''
    }.`,
    conversionCoins: rarityDef.conversionCoins,
    conversionW: rarityDef.conversionW,
    bonusGoldDropped,
    bonusGoldAmount,
    bonusWDropped,
    bonusWAmount,
    totalCoinsGained: rarityDef.conversionCoins + bonusGoldAmount,
    totalWGained: rarityDef.conversionW + bonusWAmount,
  };
}
