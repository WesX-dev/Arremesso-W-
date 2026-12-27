import type { PlayerProgress } from './types';

// Escalating ranked abandonment penalties in minutes:
// 1st leave = 2 min, 2nd = 5 min, 3rd = 10 min, 4th = 20 min, 5th = 30 min, 6th+ = 60 min
export const RANKED_ABANDON_BAN_MINUTES: readonly number[] = [2, 5, 10, 20, 30, 60];

const ACTIVE_RANKED_SESSION_KEY = 'arremesso_active_ranked_session_v1';

interface ActiveRankedSessionRecord {
  matchId: string;
  startedAt: number;
}

export function getNextRankedBanMinutes(currentAbandonCount: number): number {
  const safeCount = Math.max(0, Math.floor(currentAbandonCount || 0));
  const idx = Math.min(RANKED_ABANDON_BAN_MINUTES.length - 1, safeCount);
  return RANKED_ABANDON_BAN_MINUTES[idx] ?? 2;
}

export function getRemainingRankedBanMs(
  progress: Pick<PlayerProgress, 'rankedBanUntilMs'>,
  now = Date.now()
): number {
  const until = typeof progress.rankedBanUntilMs === 'number' ? progress.rankedBanUntilMs : 0;
  return Math.max(0, until - now);
}

export function applyRankedAbandonPenalty(
  progress: PlayerProgress,
  now = Date.now()
): {
  nextProgress: PlayerProgress;
  banMinutes: number;
  banUntilMs: number;
  abandonCount: number;
} {
  const prevCount = Math.max(0, Math.floor(progress.rankedAbandonCount ?? 0));
  const banMinutes = getNextRankedBanMinutes(prevCount);
  const abandonCount = Math.min(RANKED_ABANDON_BAN_MINUTES.length, prevCount + 1);
  const banUntilMs = Math.max(now + banMinutes * 60_000, progress.rankedBanUntilMs ?? 0);

  return {
    nextProgress: {
      ...progress,
      rankedAbandonCount: abandonCount,
      rankedBanUntilMs: banUntilMs,
      lastRankedAbandonAt: now,
    },
    banMinutes,
    banUntilMs,
    abandonCount,
  };
}

export function recordCleanRankedFinish(progress: PlayerProgress): PlayerProgress {
  const prevCount = Math.max(0, Math.floor(progress.rankedAbandonCount ?? 0));
  if (prevCount <= 0) return progress;
  return {
    ...progress,
    rankedAbandonCount: Math.max(0, prevCount - 1),
  };
}

export function formatBanCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function markActiveRankedSession(matchId: string): void {
  try {
    const rec: ActiveRankedSessionRecord = {
      matchId,
      startedAt: Date.now(),
    };
    localStorage.setItem(ACTIVE_RANKED_SESSION_KEY, JSON.stringify(rec));
  } catch {
    // ignore storage errors
  }
}

export function clearActiveRankedSession(): void {
  try {
    localStorage.removeItem(ACTIVE_RANKED_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function consumeAbandonedRankedSession(): boolean {
  try {
    const raw = localStorage.getItem(ACTIVE_RANKED_SESSION_KEY);
    if (!raw) return false;
    localStorage.removeItem(ACTIVE_RANKED_SESSION_KEY);
    const parsed = JSON.parse(raw) as Partial<ActiveRankedSessionRecord>;
    if (!parsed || typeof parsed.startedAt !== 'number') return false;
    // Ignore stale tokens older than 3 hours
    if (Date.now() - parsed.startedAt > 3 * 60 * 60 * 1000) return false;
    return true;
  } catch {
    return false;
  }
}
