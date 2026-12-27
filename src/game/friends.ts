import type { OnlinePlayerInfo } from './multiplayerTypes';
import type { BlockedUserEntry, FriendEntry, PublicPlayerProfile } from './types';

export function normalizeNickKey(raw: string | undefined | null): string {
  if (typeof raw !== 'string') return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function isSameAsSelf(
  player: OnlinePlayerInfo,
  myClientId: string,
  myUid?: string
): boolean {
  if (!player) return false;
  if (player.clientId === myClientId) return true;
  if (myUid && player.loadout?.uid && player.loadout.uid === myUid) return true;
  return false;
}

/**
 * Resiliently matches a saved friend against the live WebSocket online roster.
 * Priority: Firebase UID -> active clientId -> exact nick -> normalized nick.
 */
export function findOnlinePlayerForFriend(
  friend: FriendEntry,
  onlinePlayers: OnlinePlayerInfo[],
  myClientId: string,
  myUid?: string
): OnlinePlayerInfo | undefined {
  if (!friend || !Array.isArray(onlinePlayers)) return undefined;
  const candidates = onlinePlayers.filter((p) => p && p.loadout && !isSameAsSelf(p, myClientId, myUid));

  if (typeof friend.uid === 'string' && friend.uid && !friend.uid.startsWith('online_')) {
    const byUid = candidates.find((p) => p.loadout.uid === friend.uid);
    if (byUid) return byUid;
  }

  if (friend.clientId) {
    const byClientId = candidates.find((p) => p.clientId === friend.clientId);
    if (byClientId) return byClientId;
  }

  const lower = typeof friend.nick === 'string' ? friend.nick.trim().toLowerCase() : '';
  if (lower) {
    const byExactNick = candidates.find(
      (p) => typeof p.loadout.nick === 'string' && p.loadout.nick.trim().toLowerCase() === lower
    );
    if (byExactNick) return byExactNick;
  }

  const norm = normalizeNickKey(friend.nick);
  if (norm.length >= 2) {
    const byNorm = candidates.find((p) => normalizeNickKey(p.loadout.nick) === norm);
    if (byNorm) return byNorm;
  }

  return undefined;
}

export function findOnlinePlayerForProfile(
  profile: PublicPlayerProfile,
  onlinePlayers: OnlinePlayerInfo[],
  myClientId: string,
  myUid?: string
): OnlinePlayerInfo | undefined {
  if (!profile || !Array.isArray(onlinePlayers)) return undefined;
  const candidates = onlinePlayers.filter((p) => p && p.loadout && !isSameAsSelf(p, myClientId, myUid));
  const safeUid = typeof profile.uid === 'string' ? profile.uid : '';

  if (safeUid.startsWith('online_')) {
    const cid = safeUid.slice('online_'.length);
    const byCid = candidates.find((p) => p.clientId === cid);
    if (byCid) return byCid;
  } else if (safeUid) {
    const byUid = candidates.find((p) => p.loadout.uid === safeUid);
    if (byUid) return byUid;
  }

  const lower = typeof profile.nick === 'string' ? profile.nick.trim().toLowerCase() : '';
  if (lower) {
    const byExact = candidates.find(
      (p) => typeof p.loadout.nick === 'string' && p.loadout.nick.trim().toLowerCase() === lower
    );
    if (byExact) return byExact;
  }

  const norm = normalizeNickKey(profile.nick);
  if (norm.length >= 2) {
    return candidates.find((p) => normalizeNickKey(p.loadout.nick) === norm);
  }
  return undefined;
}

export function isFriendEntryMatching(
  friend: FriendEntry,
  target: { uid?: string; clientId?: string; nick?: string }
): boolean {
  if (!friend || !target) return false;
  const cleanTargetUid =
    typeof target.uid === 'string' && target.uid && !target.uid.startsWith('online_')
      ? target.uid
      : undefined;
  if (cleanTargetUid && friend.uid && friend.uid === cleanTargetUid) return true;
  if (target.clientId && friend.clientId && friend.clientId === target.clientId) return true;
  if (typeof target.nick === 'string' && target.nick && typeof friend.nick === 'string') {
    const lower = target.nick.trim().toLowerCase();
    if (friend.nick.trim().toLowerCase() === lower) return true;
    const normA = normalizeNickKey(friend.nick);
    const normB = normalizeNickKey(target.nick);
    if (normA.length >= 2 && normA === normB) return true;
  }
  return false;
}

export function isBlockedEntryMatching(
  blocked: BlockedUserEntry,
  target: { uid?: string; clientId?: string; nick?: string }
): boolean {
  if (!blocked || !target) return false;
  const cleanTargetUid =
    typeof target.uid === 'string' && target.uid && !target.uid.startsWith('online_')
      ? target.uid
      : undefined;
  if (cleanTargetUid && blocked.uid && blocked.uid === cleanTargetUid) return true;
  if (target.clientId && blocked.clientId && blocked.clientId === target.clientId) return true;
  if (typeof target.nick === 'string' && target.nick && typeof blocked.nick === 'string') {
    const lower = target.nick.trim().toLowerCase();
    if (blocked.nick.trim().toLowerCase() === lower) return true;
    const normA = normalizeNickKey(blocked.nick);
    const normB = normalizeNickKey(target.nick);
    if (normA.length >= 2 && normA === normB) return true;
  }
  return false;
}

export function isPlayerBlocked(
  blockedUsers: BlockedUserEntry[] | undefined,
  target: { uid?: string; clientId?: string; nick?: string }
): boolean {
  if (!Array.isArray(blockedUsers) || blockedUsers.length === 0) return false;
  return blockedUsers.some((b) => isBlockedEntryMatching(b, target));
}
