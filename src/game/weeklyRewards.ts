import { WEAPONS, WEAPON_MAP } from './data';
import {
  AttributePearls,
  PlayerProgress,
  WeaponDef,
  WeaponKind,
  WeeklyRewardDayIndex,
  WeeklyRewardsState,
} from './types';

export type WeeklyRewardKind = 'coins' | 'xp' | 'pearls' | 'wDiamonds' | 'weapon';

export interface WeeklyRewardDayDef {
  dayIndex: WeeklyRewardDayIndex;
  shortLabel: string;
  fullLabel: string;
  kind: WeeklyRewardKind;
  title: string;
  subtitle: string;
  coins?: number;
  xp?: number;
  wDiamonds?: number;
  pearls?: Partial<AttributePearls>;
  weaponId?: WeaponKind;
}

export interface WeeklyRewardDayStatus extends WeeklyRewardDayDef {
  claimed: boolean;
  unlocked: boolean;
  canClaim: boolean;
  isToday: boolean;
  alreadyOwnedWeapon: boolean;
}

export interface WeeklyRewardsSnapshot {
  weekKey: string;
  weekNumber: number;
  remainingMs: number;
  isWeekendCatchup: boolean;
  currentWeekdayIndex: WeeklyRewardDayIndex | null;
  featuredWeapon: WeaponDef;
  nextWeekWeapon: WeaponDef;
  days: WeeklyRewardDayStatus[];
  claimedCount: number;
  claimableCount: number;
}

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

// Anchor Monday for the launch week (containing 2026-12-26) so Garrafa de Champanhe is Week 1's featured weapon
const ANCHOR_YEAR = 2026;
const ANCHOR_MONTH_ZERO = 11; // December (0-indexed)
const ANCHOR_DAY = 21; // Monday, 2026-12-21

/**
 * Builds a deterministic, alternating Epic/Rare weapon rotation pool starting with
 * Garrafa de Champanhe (`champagne_bottle`) so every Monday brings a fresh Epic or Rare weapon.
 */
function buildWeeklyWeaponPool(): WeaponKind[] {
  const epics = WEAPONS.filter((w) => w.rarity === 'epic' && w.id !== 'champagne_bottle').map(
    (w) => w.id
  );
  const rares = WEAPONS.filter((w) => w.rarity === 'rare').map((w) => w.id);

  const pool: WeaponKind[] = ['champagne_bottle'];
  const maxLen = Math.max(epics.length, rares.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < rares.length) pool.push(rares[i]!);
    if (i < epics.length) pool.push(epics[i]!);
  }
  return pool;
}

export const WEEKLY_WEAPON_ROTATION_POOL: readonly WeaponKind[] = buildWeeklyWeaponPool();

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getLocalMondayStart(now = Date.now()): Date {
  const d = new Date(now);
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysSinceMonday);
  return d;
}

export function formatWeekKey(monday: Date): string {
  return `${monday.getFullYear()}-${pad2(monday.getMonth() + 1)}-${pad2(monday.getDate())}`;
}

export function getWeeklyRotationIndex(now = Date.now()): number {
  const monday = getLocalMondayStart(now);
  const anchor = new Date(ANCHOR_YEAR, ANCHOR_MONTH_ZERO, ANCHOR_DAY, 0, 0, 0, 0);
  return Math.round((monday.getTime() - anchor.getTime()) / WEEK_MS);
}

export function getWeeklyWeaponForIndex(rotationIdx: number): WeaponDef {
  const len = WEEKLY_WEAPON_ROTATION_POOL.length;
  const normalized = ((rotationIdx % len) + len) % len;
  const id = WEEKLY_WEAPON_ROTATION_POOL[normalized] ?? 'champagne_bottle';
  return WEAPON_MAP[id] ?? WEAPON_MAP.champagne_bottle;
}

export function formatWeeklyCountdown(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

export const WEEKLY_DUPLICATE_WEAPON_FALLBACK = {
  coins: 1500,
  wDiamonds: 2,
  pearls: { attack: 1, defense: 1, damage: 1, aim: 1 } as const,
};

export function getWeeklyRewardsSnapshot(
  progress: Pick<PlayerProgress, 'weeklyRewards' | 'unlockedWeapons'>,
  now = Date.now()
): WeeklyRewardsSnapshot {
  const monday = getLocalMondayStart(now);
  const weekKey = formatWeekKey(monday);
  const nextMonday = new Date(monday.getTime() + WEEK_MS);
  const remainingMs = Math.max(0, nextMonday.getTime() - now);

  const rotationIdx = getWeeklyRotationIndex(now);
  const featuredWeapon = getWeeklyWeaponForIndex(rotationIdx);
  const nextWeekWeapon = getWeeklyWeaponForIndex(rotationIdx + 1);

  const jsDay = new Date(now).getDay(); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat
  const isWeekendCatchup = jsDay === 0 || jsDay === 6;
  const currentWeekdayIndex: WeeklyRewardDayIndex | null =
    jsDay >= 1 && jsDay <= 5 ? ((jsDay - 1) as WeeklyRewardDayIndex) : null;
  const maxUnlockedIndex: number = isWeekendCatchup ? 4 : currentWeekdayIndex ?? 4;

  const saved: WeeklyRewardsState =
    progress.weeklyRewards && progress.weeklyRewards.weekKey === weekKey
      ? progress.weeklyRewards
      : { weekKey, claimedDays: [] };
  const claimedSet = new Set<WeeklyRewardDayIndex>(saved.claimedDays);

  const defs: WeeklyRewardDayDef[] = [
    {
      dayIndex: 0,
      shortLabel: 'SEG',
      fullLabel: 'Segunda-feira',
      kind: 'coins',
      title: '1.200 Ouro',
      subtitle: 'Tesouro de início de semana',
      coins: 1200,
    },
    {
      dayIndex: 1,
      shortLabel: 'TER',
      fullLabel: 'Terça-feira',
      kind: 'xp',
      title: '450 XP',
      subtitle: 'Impulso de nível',
      xp: 450,
    },
    {
      dayIndex: 2,
      shortLabel: 'QUA',
      fullLabel: 'Quarta-feira',
      kind: 'pearls',
      title: '4 Pérolas',
      subtitle: '+1 de cada atributo',
      pearls: { attack: 1, defense: 1, damage: 1, aim: 1 },
    },
    {
      dayIndex: 3,
      shortLabel: 'QUI',
      fullLabel: 'Quinta-feira',
      kind: 'wDiamonds',
      title: '2 Moedas W',
      subtitle: 'Moeda premium',
      wDiamonds: 2,
    },
    {
      dayIndex: 4,
      shortLabel: 'SEX',
      fullLabel: 'Sexta-feira',
      kind: 'weapon',
      title: featuredWeapon.name,
      subtitle: featuredWeapon.rarity === 'epic' ? 'Arma Épica da Semana' : 'Arma Rara da Semana',
      weaponId: featuredWeapon.id,
    },
  ];

  const alreadyOwnedFeatured = progress.unlockedWeapons.includes(featuredWeapon.id);

  const days: WeeklyRewardDayStatus[] = defs.map((def) => {
    const claimed = claimedSet.has(def.dayIndex);
    const unlocked = def.dayIndex <= maxUnlockedIndex;
    return {
      ...def,
      claimed,
      unlocked,
      canClaim: unlocked && !claimed,
      isToday: currentWeekdayIndex === def.dayIndex,
      alreadyOwnedWeapon: def.kind === 'weapon' && alreadyOwnedFeatured,
    };
  });

  const claimedCount = days.filter((d) => d.claimed).length;
  const claimableCount = days.filter((d) => d.canClaim).length;

  return {
    weekKey,
    weekNumber: Math.max(1, rotationIdx + 1),
    remainingMs,
    isWeekendCatchup,
    currentWeekdayIndex,
    featuredWeapon,
    nextWeekWeapon,
    days,
    claimedCount,
    claimableCount,
  };
}
