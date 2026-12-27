import {
  DIAMOND_SKIN_KILL_REQUIREMENT,
  MAX_ATTRIBUTE_LEVEL,
  ZERO_ATTRIBUTE_PEARLS,
} from './attributes';
import {
  EARRINGS,
  EYE_STYLES,
  HAIRS,
  HAIR_COLORS,
  HATS,
  MOUTH_ACCESSORIES,
  OUTFITS,
  OUTFIT_PAINTS,
  PROFILE_EFFECTS,
  PROFILE_FRAMES,
  TITLES,
  WINGS,
} from './cosmetics';
import {
  DEATH_EFFECTS,
  PETS,
  WEAPONS,
} from './data';
import { OwnedPetId, PlayerProgress, WeaponKind } from './types';

/**
 * Ensures the authorized Admin test account (wesleisdtlhps7@gmail.com) has every
 * weapon, golden skin, death effect, pet, title, frame, VIP 16, max attributes,
 * and ample test currencies unlocked without overwriting equipped preferences.
 */
export function applyAdminFullUnlocks(progress: PlayerProgress): PlayerProgress {
  const allWeaponIds = WEAPONS.map((w) => w.id);
  const allDeathEffectIds = DEATH_EFFECTS.map((d) => d.id);
  const allFrameIds = PROFILE_FRAMES.map((f) => f.id);
  const allProfileEffectIds = PROFILE_EFFECTS.map((e) => e.id);
  const allPetIds = PETS.map((p) => p.id);
  const allOutfitIds = OUTFITS.map((o) => o.id);
  const allOutfitColorIds = OUTFIT_PAINTS.map((c) => c.id);
  const allEyeIds = EYE_STYLES.map((e) => e.id);
  const allMouthIds = MOUTH_ACCESSORIES.map((m) => m.id);
  const allHairIds = HAIRS.map((h) => h.id);
  const allHairColorIds = HAIR_COLORS.map((c) => c.id);
  const allWingIds = WINGS.map((w) => w.id);
  const allEarringIds = EARRINGS.map((e) => e.id);
  const allHatIds = HATS.map((h) => h.id);
  const allTitleIds = TITLES.map((t) => t.id);

  const curWeaponKills: Partial<Record<WeaponKind, number>> = {
    ...(progress.weaponKills ?? { knife: 0 }),
  };
  for (const w of allWeaponIds) {
    curWeaponKills[w] = Math.max(DIAMOND_SKIN_KILL_REQUIREMENT, curWeaponKills[w] ?? 0);
  }

  const curPetMatches: Partial<Record<OwnedPetId, number>> = {
    ...(progress.petMatches ?? {}),
  };
  for (const p of allPetIds) {
    curPetMatches[p] = Math.max(500, curPetMatches[p] ?? 0);
  }

  const curPearls = progress.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;

  return {
    ...progress,
    vipLevel: 16,
    coins: Math.max(progress.coins, 999999),
    wDiamonds: Math.max(progress.wDiamonds, 99999),
    gachaKeys: Math.max(progress.gachaKeys ?? 0, 500),
    unlockedWeapons: allWeaponIds,
    unlockedGoldenWeapons: allWeaponIds,
    unlockedDiamondWeapons: allWeaponIds,
    weaponKills: curWeaponKills,
    characterAttributes: {
      attack: MAX_ATTRIBUTE_LEVEL,
      defense: MAX_ATTRIBUTE_LEVEL,
      damage: MAX_ATTRIBUTE_LEVEL,
      aim: MAX_ATTRIBUTE_LEVEL,
    },
    attributePearls: {
      attack: Math.max(100, curPearls.attack),
      defense: Math.max(100, curPearls.defense),
      damage: Math.max(100, curPearls.damage),
      aim: Math.max(100, curPearls.aim),
    },
    unlockedDeathEffects: allDeathEffectIds,
    unlockedFrames: allFrameIds,
    unlockedProfileEffects: allProfileEffectIds,
    unlockedPets: allPetIds,
    petMatches: curPetMatches,
    unlockedOutfits: allOutfitIds,
    unlockedOutfitColors: allOutfitColorIds,
    unlockedEyes: allEyeIds,
    unlockedMouths: allMouthIds,
    unlockedHairs: allHairIds,
    unlockedHairColors: allHairColorIds,
    unlockedWings: allWingIds,
    unlockedEarrings: allEarringIds,
    unlockedHats: allHatIds,
    claimedTitles: allTitleIds,
  };
}

const ADMIN_UNLOCK_ALL_STORAGE_KEY = 'arremesso_w_admin_unlock_all';

/**
 * Returns whether the authorized Admin currently has "Desbloquear Tudo" enabled.
 * Defaults to true so the admin test account starts fully unlocked, and can be
 * toggled OFF in the Admin Panel to inspect real in-game item prices.
 */
export function isAdminUnlockAllEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(ADMIN_UNLOCK_ALL_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function setAdminUnlockAllEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(ADMIN_UNLOCK_ALL_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

/**
 * Produces a read-only Shop view of the admin's progress where non-starter
 * unlocks are masked out so the admin can inspect real Coins/W/Baú prices for
 * every weapon, cosmetic, armor, wing, hair, hat, earring, pet, and frame
 * without modifying or wiping their actual cloud save.
 */
export function buildAdminPricePreviewProgress(base: PlayerProgress): PlayerProgress {
  return {
    ...base,
    unlockedWeapons: ['knife'],
    unlockedGoldenWeapons: [],
    unlockedDiamondWeapons: [],
    weaponKills: { knife: 0 },
    unlockedDeathEffects: ['tombstone'],
    unlockedFrames: ['default'],
    unlockedProfileEffects: ['none'],
    unlockedPets: [],
    petMatches: {},
    equippedPetPendants: {},
    petPendantLetters: {},
    unlockedOutfits: ['default'],
    unlockedOutfitColors: ['original'],
    unlockedEyes: ['default'],
    unlockedMouths: ['none'],
    unlockedHairs: ['default'],
    unlockedHairColors: ['original'],
    unlockedWings: ['none'],
    unlockedEarrings: ['none'],
    unlockedHats: ['none'],
    claimedTitles: [],
  };
}

