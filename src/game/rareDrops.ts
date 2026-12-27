import {
  VIRTUAL_BOT_ROSTER,
  buildVirtualBotPublicProfile,
  canBotNaturallyEarnDiamondWeapon,
  canBotNaturallyEarnGoldWeapon,
  getAllLiveRankedBots,
  getBotRecentRareDrop,
  recordBotRareDrop,
  syncLiveRankedBotsRegistry,
} from './botProfiles.ts';
import type { GlobalChatMessage, LiveRankedBotEntry } from './multiplayerTypes.ts';
import type { WeaponKind } from './types.ts';

export type RareDropTier = 'diamond' | 'gold' | 'legendary' | 'mythic';

export interface RareDropAlert {
  id: string;
  nick: string;
  tier: RareDropTier;
  itemType: 'weapon' | 'pet';
  itemName: string;
  bannerText: string;
  timestamp: number;
  isBot?: boolean;
}

const LEGENDARY_WEAPONS: readonly { id: WeaponKind; name: string }[] = [
  { id: 'tribal_spear', name: 'Lança da Tribo' },
  { id: 'christmas_tree', name: 'Árvore de Natal' },
  { id: 'flower_bouquet', name: 'Buquê de Flores' },
  { id: 'ankh_cross', name: 'Cruz de Ankh' },
  { id: 'lotus_flower', name: 'Flor de Lótus' },
  { id: 'passion_boomerang', name: 'Bumerangue da Paixão' },
  { id: 'passion_arrow', name: 'Flecha da Paixão' },
  { id: 'shadow_axe', name: 'Machado Sombrio' },
  { id: 'passion_shuriken', name: 'Shuriken da Paixão' },
  { id: 'japanese_doll', name: 'Boneca Japonesa' },
  { id: 'gift_box', name: 'Presente' },
  { id: 'gift_sack', name: 'Saco de Presente' },
];

const MYTHIC_WEAPONS: readonly { id: WeaponKind; name: string }[] = [
  { id: 'trident', name: 'Tridente' },
  { id: 'reaper_scythe', name: 'Foice Ceifador' },
  { id: 'celestial_boomerang', name: 'Bumerangue Celeste' },
];

const GOLD_ELIGIBLE_WEAPONS: readonly { id: WeaponKind; name: string }[] = [
  { id: 'knife', name: 'Faca de Combate' },
  { id: 'axe', name: 'Machado' },
  { id: 'boomerang', name: 'Bumerangue' },
  { id: 'dynamite', name: 'Dinamite' },
  { id: 'katana', name: 'Katana' },
  { id: 'ninja_katana', name: 'Katana Ninja' },
  { id: 'kunai', name: 'Kunai' },
  { id: 'sword', name: 'Espada' },
  { id: 'rapier', name: 'Esgrima' },
  { id: 'grenade', name: 'Granada' },
  { id: 'war_fan', name: 'Leque' },
  { id: 'medieval_mace', name: 'Maça Medieval' },
  { id: 'surfboard', name: 'Prancha de Surf' },
  { id: 'corn_cob', name: 'Espiga de Milho' },
  { id: 'champagne_bottle', name: 'Garrafa de Champanhe' },
  { id: 'lipstick', name: 'Batom' },
  { id: 'royal_crown', name: 'Coroa Real' },
  { id: 'money_briefcase', name: 'Mala de Dinheiro' },
  { id: 'speaker_box', name: 'Caixa de Som' },
  { id: 'tribal_spear', name: 'Lança da Tribo' },
  { id: 'passion_boomerang', name: 'Bumerangue da Paixão' },
  { id: 'shadow_axe', name: 'Machado Sombrio' },
  { id: 'gift_box', name: 'Presente' },
  { id: 'gift_sack', name: 'Saco de Presente' },
  { id: 'trident', name: 'Tridente' },
  { id: 'reaper_scythe', name: 'Foice Ceifador' },
  { id: 'celestial_boomerang', name: 'Bumerangue Celeste' },
];

const LEGENDARY_PETS: readonly string[] = ['Urso', 'Touro', 'Alce', 'Gorila'];
const MYTHIC_PETS: readonly string[] = ['Rinoceronte', 'Tigre'];

function pickRandom<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function formatRareDropChatBody(
  tier: RareDropTier,
  itemType: 'weapon' | 'pet',
  itemName: string
): string {
  if (tier === 'diamond') {
    return `Pegou Diamante na arma ${itemName}!`;
  }
  if (tier === 'gold') {
    return `Pegou Ouro na arma ${itemName}!`;
  }
  if (itemType === 'pet') {
    return tier === 'mythic'
      ? `Conseguiu o pet MÍTICO ${itemName}!`
      : `Conseguiu o pet LENDÁRIO ${itemName}!`;
  }
  return tier === 'mythic'
    ? `Conseguiu a arma MÍTICA ${itemName}!`
    : `Conseguiu a arma LENDÁRIA ${itemName}!`;
}

export function formatRareDropBannerText(
  nick: string,
  tier: RareDropTier,
  itemType: 'weapon' | 'pet',
  itemName: string
): string {
  if (tier === 'diamond') {
    return `${nick} pegou Diamante na arma ${itemName}!`;
  }
  if (tier === 'gold') {
    return `${nick} pegou Ouro na arma ${itemName}!`;
  }
  if (itemType === 'pet') {
    return tier === 'mythic'
      ? `${nick} conseguiu o pet Mítico ${itemName}!`
      : `${nick} conseguiu o pet Lendário ${itemName}!`;
  }
  return tier === 'mythic'
    ? `${nick} conseguiu a arma Mítica ${itemName}!`
    : `${nick} conseguiu a arma Lendária ${itemName}!`;
}

export function rareDropFromChatMessage(msg: GlobalChatMessage): RareDropAlert | null {
  if (!msg.announcementKind) return null;
  const tier: RareDropTier =
    msg.announcementKind === 'weapon_diamond'
      ? 'diamond'
      : msg.announcementKind === 'weapon_gold'
      ? 'gold'
      : msg.announcementKind === 'gacha_mythic'
      ? 'mythic'
      : 'legendary';
  const itemType: 'weapon' | 'pet' = msg.announcementItemType === 'pet' ? 'pet' : 'weapon';
  const itemName = msg.announcementItemName?.trim() || 'Item Raro';
  const nick = msg.nick?.trim() || 'Jogador';
  return {
    id: msg.id,
    nick,
    tier,
    itemType,
    itemName,
    bannerText: formatRareDropBannerText(nick, tier, itemType, itemName),
    timestamp: msg.timestamp,
    isBot: msg.isBotAnnouncement,
  };
}

export function generateBotRareDropChatMessage(
  now = Date.now(),
  liveRankedBots?: readonly LiveRankedBotEntry[]
): GlobalChatMessage {
  if (liveRankedBots && liveRankedBots.length > 0) {
    syncLiveRankedBotsRegistry(liveRankedBots);
  }

  const roll = Math.random();

  let tier: RareDropTier;
  let itemType: 'weapon' | 'pet' = 'weapon';
  let itemName: string;
  let droppedWeapon: WeaponKind | undefined;

  if (roll < 0.11) {
    // Cravejada de Diamantes (apenas bots lendários com >= 1.150 kills de maestria!)
    const w = pickRandom(GOLD_ELIGIBLE_WEAPONS);
    tier = 'diamond';
    itemType = 'weapon';
    itemName = w.name;
    droppedWeapon = w.id;
  } else if (roll < 0.38) {
    // Ouro em uma arma (apenas bots experientes com >= 500 kills de maestria!)
    const w = pickRandom(GOLD_ELIGIBLE_WEAPONS);
    tier = 'gold';
    itemType = 'weapon';
    itemName = w.name;
    droppedWeapon = w.id;
  } else if (roll < 0.78) {
    // Lendário (arma ou pet)
    tier = 'legendary';
    if (Math.random() < 0.34) {
      itemType = 'pet';
      itemName = pickRandom(LEGENDARY_PETS);
    } else {
      const w = pickRandom(LEGENDARY_WEAPONS);
      itemType = 'weapon';
      itemName = w.name;
      droppedWeapon = w.id;
    }
  } else {
    // Mítico (arma ou pet)
    tier = 'mythic';
    if (Math.random() < 0.34) {
      itemType = 'pet';
      itemName = pickRandom(MYTHIC_PETS);
    } else {
      const w = pickRandom(MYTHIC_WEAPONS);
      itemType = 'weapon';
      itemName = w.name;
      droppedWeapon = w.id;
    }
  }

  // Unified deduplicated bot pool (VIRTUAL_BOT_ROSTER + live Global Top 100 bots)
  const seen = new Set<string>();
  const allBotNicks: string[] = [];
  for (const b of VIRTUAL_BOT_ROSTER) {
    const key = b.nick.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      allBotNicks.push(b.nick);
    }
  }
  for (const lb of getAllLiveRankedBots()) {
    const key = lb.nick.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      allBotNicks.push(lb.nick);
    }
  }

  // Diamond (>= 1,150 career kills) and Gold (>= 560 career kills) mastery eligibility
  // Also exclude any bot who just pulled a brand-new roulette weapon within the last 6 hours
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const hasRecentFreshWeaponDrop = (nick: string): boolean => {
    const rec = getBotRecentRareDrop(nick);
    if (!rec) return false;
    const isFreshGachaWeapon =
      rec.announcementItemType === 'weapon' &&
      (rec.announcementKind === 'gacha_legendary' || rec.announcementKind === 'gacha_mythic');
    if (!isFreshGachaWeapon) return false;
    return now - rec.timestamp < SIX_HOURS_MS;
  };
  let candidateNicks = allBotNicks;
  if (tier === 'diamond') {
    const diamondEligible = allBotNicks.filter(
      (nick) => canBotNaturallyEarnDiamondWeapon(nick, now) && !hasRecentFreshWeaponDrop(nick)
    );
    if (diamondEligible.length > 0) {
      candidateNicks = diamondEligible;
    } else {
      tier = 'gold';
      const goldEligible = allBotNicks.filter(
        (nick) => canBotNaturallyEarnGoldWeapon(nick, now) && !hasRecentFreshWeaponDrop(nick)
      );
      if (goldEligible.length > 0) {
        candidateNicks = goldEligible;
      }
    }
  } else if (tier === 'gold') {
    const goldEligible = allBotNicks.filter(
      (nick) => canBotNaturallyEarnGoldWeapon(nick, now) && !hasRecentFreshWeaponDrop(nick)
    );
    if (goldEligible.length > 0) {
      candidateNicks = goldEligible;
    }
  }
  const pickedNick = pickRandom(candidateNicks) || VIRTUAL_BOT_ROSTER[0].nick;

  const announcementKind =
    tier === 'diamond'
      ? 'weapon_diamond'
      : tier === 'gold'
      ? 'weapon_gold'
      : tier === 'mythic'
      ? 'gacha_mythic'
      : 'gacha_legendary';

  // Record this drop in the shared registry so inspecting the bot from Global Rank OR Global Chat matches 100%
  recordBotRareDrop(pickedNick, {
    announcementKind,
    announcementItemType: itemType,
    announcementItemName: itemName,
    selectedWeapon: droppedWeapon,
    timestamp: now,
  });

  // Hydrate the bot's synced profile (live Global Rank stats + 500-kill gold rule + weekly cosmetics)
  const weeklyProfile = buildVirtualBotPublicProfile(pickedNick, now, {
    announcementKind,
    announcementItemType: itemType,
    announcementItemName: itemName,
    selectedWeapon: droppedWeapon,
  });

  return {
    id: `bot_drop_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    clientId: `bot_feed_${weeklyProfile.nick.toLowerCase()}`,
    uid: weeklyProfile.uid,
    nick: weeklyProfile.nick,
    level: weeklyProfile.level,
    rankPoints: weeklyProfile.rankPoints,
    peakRankPoints: weeklyProfile.peakRankPoints,
    championCount: weeklyProfile.championCount,
    rankedWins: weeklyProfile.rankedWins,
    rankedMatches: weeklyProfile.rankedMatches,
    vipLevel: weeklyProfile.vipLevel,
    selectedCharacter: weeklyProfile.selectedCharacter,
    selectedWeapon: weeklyProfile.selectedWeapon,
    selectedWeaponSkin: weeklyProfile.selectedWeaponSkin,
    selectedPet: weeklyProfile.selectedPet,
    selectedFrame: weeklyProfile.selectedFrame,
    selectedTitle: weeklyProfile.selectedTitle,
    text: formatRareDropChatBody(tier, itemType, itemName),
    timestamp: now,
    announcementKind,
    announcementItemName: itemName,
    announcementItemType: itemType,
    isBotAnnouncement: true,
  };
}
