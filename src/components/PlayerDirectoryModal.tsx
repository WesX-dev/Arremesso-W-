import {
  Ban,
  Flag,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserMinus,
} from './Icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { WEAPON_MAP } from '../game/data';
import { findOnlinePlayerForFriend, isPlayerBlocked } from '../game/friends';
import { OnlinePlayerInfo } from '../game/multiplayerTypes';
import { getRankFromPoints } from '../game/ranks';
import { sound } from '../game/sound';
import { BlockedUserEntry, FriendEntry, PublicPlayerProfile } from '../game/types';
import { fetchPublicProfiles } from '../services/playerCloud';
import { FramedAvatar, TitleCrestBadge, VipBadge } from './CurrencyBadges';
import {
  GlobeServerIcon,
  InspectEyeIcon,
  MobileBackArrowIcon,
  PlayersGuildIcon,
  RankedTrophyIcon,
} from './GameIcons';
import { LevelBadge } from './LevelBadge';
import { RankBadge } from './RankBadge';

interface PlayerDirectoryModalProps {
  open: boolean;
  onClose: () => void;
  onlinePlayers: OnlinePlayerInfo[];
  myClientId: string;
  myUid?: string;
  friends: FriendEntry[];
  blockedUsers: BlockedUserEntry[];
  onInspectPlayer: (profile: PublicPlayerProfile) => void;
  onRemoveFriend: (target: { uid?: string; clientId?: string; nick: string }) => void;
  onBlockPlayer: (target: { uid?: string; clientId?: string; nick: string }) => void;
  onUnblockPlayer: (target: { uid?: string; clientId?: string; nick: string }) => void;
  onReportPlayer: (target: { uid?: string; clientId?: string; nick: string }) => void;
}

export function buildPublicProfileFromOnline(p: OnlinePlayerInfo): PublicPlayerProfile {
  return {
    uid: p.loadout.uid || `online_${p.clientId}`,
    nick: p.loadout.nick || 'JogadorW',
    photoUrl: p.loadout.photoUrl ?? '',
    avatarId: p.loadout.avatarId ?? 'avatar_01',
    level: Number.isFinite(p.loadout.level) ? Math.max(1, Math.floor(p.loadout.level)) : 1,
    xp: 0,
    rankPoints: Number.isFinite(p.loadout.rankPoints) ? Math.max(0, Math.floor(p.loadout.rankPoints)) : 0,
    peakRankPoints: Number.isFinite(p.loadout.rankPoints) ? Math.max(0, Math.floor(p.loadout.rankPoints)) : 0,
    championCount: Number.isFinite(p.loadout.championCount)
      ? Math.max(0, Math.floor(p.loadout.championCount ?? 0))
      : (p.loadout.rankPoints ?? 0) >= 4500
      ? 1
      : 0,
    vipLevel: Number.isFinite(p.loadout.vipLevel) ? Math.max(0, Math.floor(p.loadout.vipLevel ?? 0)) : 0,
    selectedCharacter: p.loadout.characterId ?? 'masculino',
    selectedWeapon: p.loadout.weaponKind ?? 'knife',
    selectedWeaponSkin: p.loadout.weaponSkin ?? 'default',
    selectedDeathEffect: p.loadout.deathEffectId ?? 'tombstone',
    selectedFrame: p.loadout.selectedFrame ?? 'default',
    selectedProfileEffect: p.loadout.selectedProfileEffect ?? 'none',
    selectedTitle: p.loadout.selectedTitle ?? '',
    selectedPet: p.loadout.selectedPet ?? '',
    selectedOutfit: p.loadout.selectedOutfit ?? 'default',
    selectedOutfitColor: p.loadout.selectedOutfitColor ?? 'original',
    selectedWings: p.loadout.selectedWings ?? 'none',
    selectedHair: p.loadout.selectedHair ?? 'default',
    selectedHairColor: p.loadout.selectedHairColor ?? 'original',
    selectedEyes: p.loadout.selectedEyes ?? 'default',
    selectedMouth: p.loadout.selectedMouth ?? 'none',
    selectedEarring: p.loadout.selectedEarring ?? 'none',
    selectedHat: p.loadout.selectedHat ?? 'none',
    characterAttributes: p.loadout.characterAttributes,
    wins: p.loadout.wins ?? 0,
    losses: p.loadout.losses ?? 0,
    kills: p.loadout.kills ?? 0,
    deaths: p.loadout.deaths ?? 0,
    matchesPlayed: (p.loadout.wins ?? 0) + (p.loadout.losses ?? 0),
    rankedWins: 0,
    rankedMatches: 0,
    headshots: p.loadout.headshots ?? 0,
    longestHitMeters: p.loadout.longestHitMeters ?? 0,
    isPublic: true,
  };
}

function buildPublicProfileFromFriend(f: FriendEntry): PublicPlayerProfile {
  return {
    uid: f.uid || (f.clientId ? `online_${f.clientId}` : `friend_${(f.nick || 'jogador').toLowerCase()}`),
    nick: f.nick || 'JogadorW',
    photoUrl: f.photoUrl ?? '',
    avatarId: 'avatar_01',
    level: 1,
    xp: 0,
    rankPoints: f.rankPoints ?? 0,
    peakRankPoints: f.rankPoints ?? 0,
    vipLevel: f.vipLevel ?? 0,
    selectedCharacter: f.characterId ?? 'masculino',
    selectedWeapon: f.weaponKind ?? 'knife',
    selectedWeaponSkin: 'default',
    selectedDeathEffect: 'tombstone',
    selectedFrame: f.selectedFrame ?? 'default',
    selectedProfileEffect: 'none',
    selectedTitle: f.selectedTitle ?? '',
    selectedPet: '',
    selectedOutfit: 'default',
    selectedOutfitColor: 'original',
    selectedWings: 'none',
    selectedHair: 'default',
    selectedHairColor: 'original',
    selectedEyes: 'default',
    selectedMouth: 'none',
    selectedEarring: 'none',
    selectedHat: 'none',
    wins: 0,
    losses: 0,
    kills: 0,
    deaths: 0,
    matchesPlayed: 0,
    rankedWins: 0,
    rankedMatches: 0,
    headshots: 0,
    longestHitMeters: 0,
    isPublic: true,
  };
}

export function PlayerDirectoryModal({
  open,
  onClose,
  onlinePlayers,
  myClientId,
  myUid,
  friends,
  blockedUsers,
  onInspectPlayer,
  onRemoveFriend,
  onBlockPlayer,
  onUnblockPlayer,
  onReportPlayer,
}: PlayerDirectoryModalProps) {
  const [cloudProfiles, setCloudProfiles] = useState<PublicPlayerProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'all' | 'online' | 'friends' | 'blocked'>('all');

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchPublicProfiles(50);
      setCloudProfiles(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadProfiles();
    }
  }, [open, loadProfiles]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const visibleOnlinePlayers = useMemo(() => {
    return onlinePlayers.filter(
      (p) =>
        !p.loadout.hiddenFromOnline &&
        !isPlayerBlocked(blockedUsers, {
          uid: p.loadout.uid,
          clientId: p.clientId,
          nick: p.loadout.nick,
        })
    );
  }, [onlinePlayers, blockedUsers]);

  const onlineUidSet = useMemo(() => {
    const s = new Set<string>();
    for (const p of visibleOnlinePlayers) {
      if (p.loadout.uid) s.add(p.loadout.uid);
    }
    return s;
  }, [visibleOnlinePlayers]);

  const mergedProfiles = useMemo(() => {
    const map = new Map<string, { profile: PublicPlayerProfile; isOnline: boolean }>();

    for (const cp of cloudProfiles) {
      if (cp.isPublic === false) continue;
      if (isPlayerBlocked(blockedUsers, { uid: cp.uid, nick: cp.nick })) continue;
      map.set(cp.uid, {
        profile: cp,
        isOnline: onlineUidSet.has(cp.uid),
      });
    }

    for (const op of visibleOnlinePlayers) {
      const key = op.loadout.uid || `online_${op.clientId}`;
      const existing = map.get(key);
      if (existing) {
        existing.isOnline = true;
      } else {
        map.set(key, {
          profile: buildPublicProfileFromOnline(op),
          isOnline: true,
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    return Array.from(map.values())
      .filter((entry) => {
        if (viewMode === 'online' && !entry.isOnline) return false;
        if (!q) return true;
        return entry.profile.nick.toLowerCase().includes(q);
      })
      .sort(
        (a, b) =>
          b.profile.rankPoints - a.profile.rankPoints ||
          b.profile.vipLevel - a.profile.vipLevel ||
          b.profile.level - a.profile.level
      );
  }, [cloudProfiles, visibleOnlinePlayers, onlineUidSet, blockedUsers, searchQuery, viewMode]);

  const filteredFriends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return friends
      .filter((f) => !isPlayerBlocked(blockedUsers, f))
      .map((friend) => {
        const online = findOnlinePlayerForFriend(friend, visibleOnlinePlayers, myClientId, myUid);
        const cloudMatch = friend.uid
          ? cloudProfiles.find((cp) => cp.uid === friend.uid && cp.isPublic !== false)
          : undefined;
        return { friend, online, cloudMatch };
      })
      .filter(({ friend, online }) => {
        if (!q) return true;
        const name = (online?.loadout.nick ?? friend.nick).toLowerCase();
        return name.includes(q);
      })
      .sort(
        (a, b) =>
          Number(Boolean(b.online)) - Number(Boolean(a.online)) ||
          a.friend.nick.localeCompare(b.friend.nick)
      );
  }, [friends, blockedUsers, visibleOnlinePlayers, cloudProfiles, myClientId, myUid, searchQuery]);

  const filteredBlocked = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blockedUsers.filter((b) => !q || b.nick.toLowerCase().includes(q));
  }, [blockedUsers, searchQuery]);

  if (!open) return null;

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Jogadores, Amigos e Ranking"
    >
      {/* Unified Slim Top Bar */}
      <header className="shrink-0 border-b border-sky-400/16 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-xs font-bold text-slate-100 flex items-center gap-1.5 shrink-0"
          >
            <MobileBackArrowIcon size={16} />
            <span>Voltar</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <PlayersGuildIcon size={18} />
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Ranking &amp; Social
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              loadProfiles();
            }}
            className="tab-btn-interactive h-8 w-8 rounded-lg bg-[#0e1b35] hover:bg-[#162a50] border border-sky-400/20 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Atualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Search + 4-Tab Bar */}
      <div className="shrink-0 border-b border-sky-400/12 bg-[#060f22]/90 px-safe py-1.5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nick..."
              className="w-full min-h-[34px] pl-8 pr-3 rounded-xl border border-sky-400/22 bg-[#071022] text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex-1 grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setViewMode('all');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border whitespace-nowrap ${
                viewMode === 'all'
                  ? 'bg-amber-500/22 text-amber-100 border-amber-400/50'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <RankedTrophyIcon size={13} />
              <span className="truncate">Ranking</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setViewMode('online');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border whitespace-nowrap ${
                viewMode === 'online'
                  ? 'bg-emerald-500/22 text-emerald-100 border-emerald-400/50'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <GlobeServerIcon size={13} />
              <span className="truncate">On ({visibleOnlinePlayers.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setViewMode('friends');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border whitespace-nowrap ${
                viewMode === 'friends'
                  ? 'bg-sky-500/22 text-sky-100 border-sky-400/50'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Amigos ({friends.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setViewMode('blocked');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border whitespace-nowrap ${
                viewMode === 'blocked'
                  ? 'bg-rose-500/22 text-rose-100 border-rose-400/50'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <Ban className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Bloq. ({blockedUsers.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Scrollable Responsive Grid */}
      <div key={viewMode} className="tab-panel-enter flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-2.5 flex flex-col overflow-hidden pb-safe">
        <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
          {viewMode === 'friends' ? (
            filteredFriends.length === 0 ? (
              <div className="rpg-tile p-6 rounded-2xl text-center text-xs sm:text-sm text-slate-400">
                {friends.length === 0
                  ? 'Você ainda não adicionou nenhum amigo. Toque em um jogador no Ranking ou Online para adicionar!'
                  : 'Nenhum amigo corresponde à sua busca.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                {filteredFriends.map(({ friend, online, cloudMatch }) => {
                  const profile = online
                    ? buildPublicProfileFromOnline(online)
                    : cloudMatch ?? buildPublicProfileFromFriend(friend);
                  const rankInfo = getRankFromPoints(profile.rankPoints);
                  const weapon = WEAPON_MAP[profile.selectedWeapon] ?? WEAPON_MAP.knife;

                  return (
                    <div
                      key={`${friend.uid ?? friend.nick.toLowerCase()}_${friend.addedAt}`}
                      className={`rpg-tile p-3 rounded-2xl flex flex-col justify-between gap-2.5 ${
                        online ? '!border-emerald-400/35' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onInspectPlayer(profile);
                        }}
                        className="flex items-center gap-2.5 min-w-0 text-left"
                      >
                        <div className="relative shrink-0">
                          <FramedAvatar
                            avatarId={profile.avatarId ?? 'avatar_01'}
                            characterId={profile.selectedCharacter}
                            weaponKind={profile.selectedWeapon}
                            outfitId={profile.selectedOutfit}
                            outfitColor={profile.selectedOutfitColor}
                            wingsId={profile.selectedWings}
                            hairId={profile.selectedHair}
                            hairColor={profile.selectedHairColor}
                            eyesId={profile.selectedEyes}
                            mouthId={profile.selectedMouth}
                            earringId={profile.selectedEarring}
                            hatId={profile.selectedHat}
                            frameId={profile.selectedFrame}
                            size={46}
                            animated={false}
                          />
                          {online && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0d1a33]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <RankBadge rankPoints={profile.rankPoints} size={17} />
                            <span className="font-display font-extrabold text-sm text-white truncate">
                              {profile.nick}
                            </span>
                            <VipBadge vipLevel={profile.vipLevel} size="xs" />
                          </div>
                          <div className="text-[11px] font-mono-num text-slate-400 mt-0.5 truncate">
                            <span className={online ? 'text-emerald-300 font-bold' : 'text-slate-500'}>
                              {online ? 'Online' : 'Offline'}
                            </span>{' '}
                            · <span className={rankInfo.tier.textColor}>{rankInfo.fullName}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{weapon.name}</div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onInspectPlayer(profile);
                          }}
                          className="tab-btn-interactive flex-1 min-h-[34px] px-2 rounded-xl bg-[#071124] border border-sky-400/25 text-sky-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <InspectEyeIcon size={14} />
                          Ver Perfil
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onRemoveFriend({
                              uid: friend.uid ?? online?.loadout.uid,
                              clientId: friend.clientId ?? online?.clientId,
                              nick: online?.loadout.nick ?? friend.nick,
                            });
                          }}
                          className="min-h-[34px] min-w-[34px] rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 flex items-center justify-center"
                          title="Remover amigo"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onBlockPlayer({
                              uid: friend.uid ?? online?.loadout.uid,
                              clientId: friend.clientId ?? online?.clientId,
                              nick: online?.loadout.nick ?? friend.nick,
                            });
                          }}
                          className="min-h-[34px] min-w-[34px] rounded-xl bg-[#071124] border border-rose-400/25 text-rose-300 flex items-center justify-center"
                          title="Bloquear"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onReportPlayer({
                              uid: friend.uid ?? online?.loadout.uid,
                              clientId: friend.clientId ?? online?.clientId,
                              nick: online?.loadout.nick ?? friend.nick,
                            });
                          }}
                          className="min-h-[34px] min-w-[34px] rounded-xl bg-[#071124] border border-amber-400/25 text-amber-300 flex items-center justify-center"
                          title="Reportar"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : viewMode === 'blocked' ? (
            filteredBlocked.length === 0 ? (
              <div className="rpg-tile p-6 rounded-2xl text-center text-xs sm:text-sm text-slate-400">
                {blockedUsers.length === 0
                  ? 'Nenhum usuário bloqueado.'
                  : 'Nenhum usuário bloqueado corresponde à sua busca.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                {filteredBlocked.map((entry) => (
                  <div
                    key={`${entry.uid ?? entry.nick.toLowerCase()}_${entry.blockedAt}`}
                    className="rpg-tile p-3 rounded-2xl flex flex-col justify-between gap-2.5 !border-rose-400/25"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-300 flex items-center justify-center shrink-0">
                        <Ban className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-sm text-white truncate">
                          {entry.nick}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono-num">
                          {new Date(entry.blockedAt).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onReportPlayer({
                            uid: entry.uid,
                            clientId: entry.clientId,
                            nick: entry.nick,
                          });
                        }}
                        className="min-h-[34px] min-w-[34px] rounded-xl bg-[#071124] border border-amber-400/25 text-amber-300 flex items-center justify-center"
                        title="Reportar"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onUnblockPlayer({
                            uid: entry.uid,
                            clientId: entry.clientId,
                            nick: entry.nick,
                          });
                        }}
                        className="tab-btn-interactive flex-1 min-h-[34px] px-3 rounded-xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold flex items-center justify-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Desbloquear
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : loading && mergedProfiles.length === 0 ? (
            <div className="rpg-tile p-6 rounded-2xl text-center text-xs sm:text-sm text-slate-400">
              Carregando perfis dos jogadores...
            </div>
          ) : mergedProfiles.length === 0 ? (
            <div className="rpg-tile p-6 rounded-2xl text-center text-xs sm:text-sm text-slate-400">
              Nenhum jogador encontrado no momento.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
              {mergedProfiles.map(({ profile, isOnline }, idx) => {
                const rankInfo = getRankFromPoints(profile.rankPoints);
                const weapon = WEAPON_MAP[profile.selectedWeapon] ?? WEAPON_MAP.knife;
                const isMe =
                  (myUid && profile.uid === myUid) ||
                  profile.uid === `online_${myClientId}`;

                const podiumClass =
                  idx === 0
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 border-amber-200/80'
                    : idx === 1
                    ? 'bg-gradient-to-b from-slate-200 to-slate-400 text-slate-950 border-white/60'
                    : idx === 2
                    ? 'bg-gradient-to-b from-orange-300 to-amber-700 text-white border-orange-300/60'
                    : 'bg-[#071124] text-slate-400 border-sky-400/15';

                return (
                  <button
                    key={profile.uid}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onInspectPlayer(profile);
                    }}
                    className={`tab-btn-interactive rpg-tile text-left p-3 rounded-2xl flex flex-col justify-between gap-2.5 transition-colors ${
                      isMe
                        ? '!border-sky-400/60 !bg-sky-500/14'
                        : idx === 0
                        ? '!border-amber-400/40'
                        : 'hover:!border-sky-400/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-lg border font-mono-num text-[11px] font-extrabold ${podiumClass}`}>
                        #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <LevelBadge level={profile.level} size={16} animated={false} />
                        <VipBadge vipLevel={profile.vipLevel} size="xs" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <FramedAvatar
                          avatarId={profile.avatarId ?? 'avatar_01'}
                          characterId={profile.selectedCharacter}
                          weaponKind={profile.selectedWeapon}
                          outfitId={profile.selectedOutfit}
                          outfitColor={profile.selectedOutfitColor}
                          wingsId={profile.selectedWings}
                          hairId={profile.selectedHair}
                          hairColor={profile.selectedHairColor}
                          eyesId={profile.selectedEyes}
                          mouthId={profile.selectedMouth}
                          earringId={profile.selectedEarring}
                          hatId={profile.selectedHat}
                          frameId={profile.selectedFrame}
                          size={48}
                          animated
                        />
                        {isOnline && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0d1a33]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <RankBadge rankPoints={profile.rankPoints} size={17} />
                          <span className="font-display font-extrabold text-sm text-white truncate">
                            {profile.nick}
                          </span>
                        </div>
                        {profile.selectedTitle && (
                          <div className="mt-0.5">
                            <TitleCrestBadge titleId={profile.selectedTitle} size="xs" />
                          </div>
                        )}
                        <div className="text-[11px] font-mono-num text-slate-400 mt-0.5 truncate">
                          <span className={rankInfo.tier.textColor}>{rankInfo.fullName}</span> ·{' '}
                          {profile.rankPoints} PDL
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400 truncate">
                          {weapon.name} · {profile.wins}V/{profile.losses}D
                        </div>
                      </div>
                    </div>

                    <span className="w-full min-h-[34px] px-3 rounded-xl bg-[#071124] border border-sky-400/25 text-sky-200 text-xs font-bold flex items-center justify-center gap-1.5">
                      <InspectEyeIcon size={14} />
                      Ver Perfil {isMe ? '(Você)' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
