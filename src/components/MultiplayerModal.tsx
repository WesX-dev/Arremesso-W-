import {
  ArrowLeftRight,
  Check,
  Clock,
  Copy,
  Link2,
  Lock,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Send,
  Shuffle,
  Sun,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from './Icons';
import { useEffect, useMemo, useState } from 'react';
import {
  formatBanCountdown,
  getRemainingRankedBanMs,
} from '../game/abandonPenalty';
import {
  ARENAS,
  ARENA_MAP,
  WEAPON_MAP,
  getEquippedPetPendantInfo,
  getLevelInfo,
} from '../game/data';
import {
  findOnlinePlayerForFriend,
  isFriendEntryMatching,
  isPlayerBlocked,
  isSameAsSelf,
} from '../game/friends';
import { MultiplayerSnapshot, multiplayer } from '../game/multiplayer';
import {
  OnlinePlayerInfo,
  PlayerLoadout,
  RoomMemberInfo,
} from '../game/multiplayerTypes';
import {
  formatSeasonCountdown,
  getCurrentRankedSeason,
  getRankFromPoints,
} from '../game/ranks';
import { sound } from '../game/sound';
import {
  ArenaSelection,
  CharacterId,
  FriendEntry,
  OwnedPetId,
  PlayerProgress,
  PublicPlayerProfile,
  TeamSize,
  WeaponKind,
} from '../game/types';
import { ArenaBannerCanvas } from './ArenaBannerCanvas';
import { CharacterAvatar, PetPreview } from './CharacterAvatar';
import { VipBadge } from './CurrencyBadges';
import {
  ArenaMapIcon,
  BanShieldIcon,
  GlobeServerIcon,
  InspectEyeIcon,
  MobileBackArrowIcon,
  PlayBattleIcon,
  PlayersGuildIcon,
  PrivateRoomKeyIcon,
  QuickDuelBoltIcon,
  RankedTrophyIcon,
  VipCrownIcon,
} from './GameIcons';
import { buildPublicProfileFromOnline } from './PlayerDirectoryModal';
import { RankBadge } from './RankBadge';

interface MultiplayerModalProps {
  open: boolean;
  rankedMode?: boolean;
  initialRoomCode?: string;
  teamSize: TeamSize;
  onSelectTeamSize: (size: TeamSize) => void;
  onClose: () => void;
  progress: PlayerProgress;
  myLoadout?: PlayerLoadout;
  myUid?: string;
  mpState: MultiplayerSnapshot;
  onSelectArena: (arena: ArenaSelection) => void;
  onAddFriend: (friend: {
    nick: string;
    uid?: string;
    clientId?: string;
    characterId?: CharacterId;
    weaponKind?: WeaponKind;
    rankPoints?: number;
    vipLevel?: number;
  }) => void;
  onRemoveFriend: (target: string | { uid?: string; clientId?: string; nick: string }) => void;
  onInspectPlayer?: (profile: PublicPlayerProfile) => void;
  onOpenGlobalLeaderboard?: () => void;
}

type LobbyTab = 'quick' | 'custom' | 'join';
type InviteTab = 'friends' | 'online';

const TEAM_SIZES: Array<{ size: TeamSize; label: string; hint: string }> = [
  { size: 1, label: '1x1', hint: 'Solo' },
  { size: 2, label: '2x2', hint: 'Duplas' },
];

export function MultiplayerModal({
  open,
  rankedMode = false,
  initialRoomCode = '',
  teamSize,
  onSelectTeamSize,
  onClose,
  progress,
  myLoadout,
  myUid,
  mpState,
  onSelectArena,
  onAddFriend,
  onRemoveFriend,
  onInspectPlayer,
  onOpenGlobalLeaderboard,
}: MultiplayerModalProps) {
  const [tab, setTab] = useState<LobbyTab>(initialRoomCode ? 'join' : 'quick');
  const [codeInput, setCodeInput] = useState(initialRoomCode.toUpperCase());
  const [isPublic, setIsPublic] = useState(false);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const [invitePickerSide, setInvitePickerSide] = useState<'left' | 'right' | null>(null);
  const [inviteTab, setInviteTab] = useState<InviteTab>('friends');
  const [friendNickInput, setFriendNickInput] = useState('');
  const [refreshSpin, setRefreshSpin] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const levelInfo = getLevelInfo(progress.xp);
  const rankInfo = getRankFromPoints(progress.rankPoints);

  const loadout: PlayerLoadout = myLoadout ?? {
    nick: progress.playerNick,
    level: levelInfo.level,
    rankPoints: progress.rankPoints,
    characterId: progress.selectedCharacter,
    weaponKind: progress.selectedWeapon,
    deathEffectId: progress.selectedDeathEffect,
    uid: myUid,
    photoUrl: progress.photoUrl,
    avatarId: progress.selectedAvatarId,
    vipLevel: progress.vipLevel,
    selectedFrame: progress.selectedFrame,
    selectedProfileEffect: progress.selectedProfileEffect,
    selectedTitle: progress.selectedTitle,
    selectedPet: progress.selectedPet,
    selectedPetPendant: getEquippedPetPendantInfo(progress, progress.selectedPet).pendant,
    selectedPetPendantLetter: getEquippedPetPendantInfo(progress, progress.selectedPet).letter,
    selectedOutfit: progress.selectedOutfit,
    selectedOutfitColor: progress.selectedOutfitColor,
    selectedWings: progress.selectedWings,
    selectedHair: progress.selectedHair,
    selectedHairColor: progress.selectedHairColor,
    selectedEyes: progress.selectedEyes,
    selectedMouth: progress.selectedMouth,
    selectedEarring: progress.selectedEarring,
    selectedHat: progress.selectedHat,
    wins: progress.wins,
    losses: progress.losses,
    kills: progress.kills,
    deaths: progress.deaths,
    headshots: progress.headshots,
    longestHitMeters: progress.longestHitMeters,
  };

  useEffect(() => {
    if (open) {
      multiplayer.connect(loadout);
      multiplayer.requestLobbyRefresh();
      if (initialRoomCode) {
        setCodeInput(initialRoomCode.toUpperCase());
        setTab('join');
      } else if (mpState.activeRoom?.roomKind === 'custom') {
        setTab('custom');
      } else if (rankedMode) {
        setTab('quick');
      }
    } else {
      setInvitePickerSide(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialRoomCode, rankedMode]);

  useEffect(() => {
    if (mpState.activeRoom) {
      if (mpState.activeRoom.teamSize !== teamSize) {
        onSelectTeamSize(mpState.activeRoom.teamSize);
      }
      if (mpState.activeRoom.roomKind === 'custom' && !rankedMode) {
        setTab('custom');
      }
    }
  }, [mpState.activeRoom, teamSize, onSelectTeamSize, rankedMode]);

  const rankedBanRemainingMs = getRemainingRankedBanMs(progress, nowMs);
  const isRankedBanned = rankedBanRemainingMs > 0;

  useEffect(() => {
    if (!open) return;
    const needsTick =
      mpState.outgoingInvites.length > 0 || (progress.rankedBanUntilMs ?? 0) > Date.now();
    if (!needsTick) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [open, mpState.outgoingInvites.length, progress.rankedBanUntilMs]);

  const activeRoom = mpState.activeRoom;
  const isConnected = mpState.connectionState === 'connected';
  const myClientId = mpState.clientId;
  const isRoomHost = !activeRoom || activeRoom.hostClientId === myClientId;
  const effectiveTeamSize: TeamSize = activeRoom ? activeRoom.teamSize : teamSize;

  const isInCustomRoom = Boolean(activeRoom && activeRoom.roomKind === 'custom');
  const isInSquadRoom = Boolean(activeRoom && activeRoom.roomKind === 'squad');

  const roomMemberIds = useMemo(() => {
    return new Set(activeRoom?.members.map((m) => m.clientId) ?? []);
  }, [activeRoom]);

  const otherOnlinePlayers = useMemo(() => {
    return mpState.onlinePlayers.filter(
      (p) =>
        !p.loadout.hiddenFromOnline &&
        !isSameAsSelf(p, myClientId, myUid) &&
        !roomMemberIds.has(p.clientId) &&
        !isPlayerBlocked(progress.blockedUsers, {
          uid: p.loadout.uid,
          clientId: p.clientId,
          nick: p.loadout.nick,
        })
    );
  }, [mpState.onlinePlayers, myClientId, myUid, roomMemberIds, progress.blockedUsers]);

  const resolvedFriends = useMemo(() => {
    const entries = progress.friends
      .filter((friend) => !isPlayerBlocked(progress.blockedUsers, friend))
      .map((friend) => {
        const online = findOnlinePlayerForFriend(
          friend,
          mpState.onlinePlayers,
          myClientId,
          myUid
        );
        const inMyRoom = online ? roomMemberIds.has(online.clientId) : false;
        return { friend, online, inMyRoom };
      });

    entries.sort((a, b) => {
      const rank = (e: typeof a) => {
        if (e.inMyRoom) return 0;
        if (e.online && e.online.status !== 'in_match') return 1;
        if (e.online) return 2;
        return 3;
      };
      return rank(a) - rank(b) || a.friend.nick.localeCompare(b.friend.nick);
    });
    return entries;
  }, [progress.friends, progress.blockedUsers, mpState.onlinePlayers, myClientId, myUid, roomMemberIds]);

  const onlineFriends = useMemo(
    () => resolvedFriends.filter((e) => Boolean(e.online)),
    [resolvedFriends]
  );

  const invitableOnlineFriends = useMemo(
    () =>
      resolvedFriends.filter(
        (e) => e.online && !e.inMyRoom && e.online.status !== 'in_match'
      ),
    [resolvedFriends]
  );

  if (!open) return null;

  const season = getCurrentRankedSeason(nowMs);

  const isAlreadyFriend = (player: OnlinePlayerInfo): boolean => {
    return progress.friends.some((f) =>
      isFriendEntryMatching(f, {
        uid: player.loadout.uid,
        clientId: player.clientId,
        nick: player.loadout.nick,
      })
    );
  };

  const getOutgoingInviteFor = (clientId: string) =>
    mpState.outgoingInvites.find((inv) => inv.targetClientId === clientId);

  const handleManualRefresh = () => {
    sound.playClick();
    setRefreshSpin(true);
    multiplayer.requestLobbyRefresh();
    window.setTimeout(() => setRefreshSpin(false), 650);
  };

  const ensureRoomBeforeInvite = (
    targetSide: 'left' | 'right',
    forceKind?: 'squad' | 'custom'
  ) => {
    const desiredKind = forceKind ?? (tab === 'custom' && !rankedMode ? 'custom' : 'squad');
    const desiredSize: TeamSize =
      desiredKind === 'squad' && effectiveTeamSize === 1 ? 2 : effectiveTeamSize;

    if (!activeRoom || activeRoom.roomKind !== desiredKind) {
      multiplayer.createRoom(
        'random',
        desiredKind === 'custom' ? isPublic : false,
        loadout,
        {
          isRanked: desiredKind === 'squad' ? rankedMode : false,
          roomKind: desiredKind,
          teamSize: desiredSize,
        }
      );
      if (desiredSize !== teamSize) {
        onSelectTeamSize(desiredSize);
      }
    }
    multiplayer.requestLobbyRefresh();
    setInviteTab(
      progress.friends.length > 0 || otherOnlinePlayers.length === 0 ? 'friends' : 'online'
    );
    setInvitePickerSide(targetSide);
  };

  const handleChangeTeamSize = (nextSize: TeamSize) => {
    sound.playClick();
    onSelectTeamSize(nextSize);
    if (activeRoom && isRoomHost) {
      multiplayer.updateRoomConfig({ teamSize: nextSize });
    }
  };

  const handleSendInvite = (
    online: OnlinePlayerInfo,
    friendFallback?: FriendEntry,
    overrideOptions?: {
      targetSide?: 'left' | 'right';
      preferredRoomKind?: 'squad' | 'custom';
      autoCreateCustom?: boolean;
    }
  ) => {
    sound.playCoin();
    const preferredRoomKind =
      overrideOptions?.preferredRoomKind ??
      (activeRoom?.roomKind ?? (tab === 'custom' && !rankedMode ? 'custom' : 'squad'));

    const targetSide =
      overrideOptions?.targetSide ??
      invitePickerSide ??
      (preferredRoomKind === 'custom' ? 'right' : 'left');

    if (overrideOptions?.autoCreateCustom && (!activeRoom || activeRoom.roomKind !== 'custom')) {
      multiplayer.createRoom('random', isPublic, loadout, {
        isRanked: false,
        roomKind: 'custom',
        teamSize: effectiveTeamSize,
      });
    }

    multiplayer.sendInvite({
      targetClientId: online.clientId,
      targetUid: online.loadout.uid ?? friendFallback?.uid,
      targetNick: online.loadout.nick,
      targetSide,
      preferredRoomKind,
    });
  };

  const handleCopy = async (kind: 'code' | 'link') => {
    if (!activeRoom) return;
    const text =
      kind === 'code'
        ? activeRoom.code
        : `${window.location.origin}${window.location.pathname}?sala=${activeRoom.code}`;
    try {
      await navigator.clipboard.writeText(text);
      sound.playCoin();
      setCopiedType(kind);
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      sound.playClick();
    }
  };

  const handleClose = () => {
    sound.playClick();
    if (mpState.inQueue) multiplayer.leaveQueue();
    if (activeRoom) multiplayer.leaveRoom();
    multiplayer.clearError();
    setInvitePickerSide(null);
    onClose();
  };

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = friendNickInput.trim().slice(0, 24);
    if (!cleaned) return;
    sound.playCoin();
    const matchedOnline = findOnlinePlayerForFriend(
      { nick: cleaned, addedAt: 0 },
      mpState.onlinePlayers,
      myClientId,
      myUid
    );
    onAddFriend({
      nick: matchedOnline?.loadout.nick ?? cleaned,
      uid: matchedOnline?.loadout.uid,
      clientId: matchedOnline?.clientId,
      characterId: matchedOnline?.loadout.characterId,
      weaponKind: matchedOnline?.loadout.weaponKind,
      rankPoints: matchedOnline?.loadout.rankPoints,
      vipLevel: matchedOnline?.loadout.vipLevel,
    });
    setFriendNickInput('');
  };

  const statusText = (s: OnlinePlayerInfo['status']) => {
    if (s === 'in_match') return 'Em partida';
    if (s === 'in_room') return 'Na sala';
    if (s === 'in_queue') return 'Na fila';
    return 'Livre';
  };

  const buildSideSlots = (side: 'left' | 'right', count: TeamSize) => {
    const membersOnSide: RoomMemberInfo[] = activeRoom
      ? activeRoom.members
          .filter((m) => m.side === side)
          .sort((a, b) => a.slotIndex - b.slotIndex)
      : side === 'left'
      ? [
          {
            clientId: myClientId,
            slotId: 'left_0',
            side: 'left',
            slotIndex: 0,
            isHost: true,
            loadout,
          },
        ]
      : [];

    const slots: Array<{ index: number; member: RoomMemberInfo | null }> = [];
    for (let i = 0; i < count; i++) {
      slots.push({ index: i, member: membersOnSide[i] ?? null });
    }
    return slots;
  };

  const squadSlots = buildSideSlots('left', effectiveTeamSize);
  const customLeftSlots = buildSideSlots('left', effectiveTeamSize);
  const customRightSlots = buildSideSlots('right', effectiveTeamSize);
  const myRoomMember = activeRoom?.members.find((m) => m.clientId === myClientId) ?? null;
  const customHasOpenSlot =
    Boolean(activeRoom) && activeRoom!.members.length < activeRoom!.teamSize * 2;

  const renderHeroPedestal = (
    slot: { index: number; member: RoomMemberInfo | null },
    side: 'left' | 'right',
    kind: 'squad' | 'custom',
    isDuo: boolean
  ) => {
    const isLeft = side === 'left';
    const isCustom = kind === 'custom';

    if (slot.member) {
      const m = slot.member;
      const isMe = m.clientId === myClientId;
      const petCandidate = isMe ? progress.selectedPet : m.loadout.selectedPet;
      const ownedPet: OwnedPetId | null = petCandidate ? petCandidate : null;
      const myPetPendantInfo = isMe
        ? getEquippedPetPendantInfo(progress, progress.selectedPet)
        : null;
      const petPendant = isMe
        ? myPetPendantInfo?.pendant ?? 'none'
        : m.loadout.selectedPetPendant ?? 'none';
      const petPendantLetter = isMe
        ? myPetPendantInfo?.letter ?? 'W'
        : m.loadout.selectedPetPendantLetter ?? 'W';

      const avatarWrapClass = isCustom
        ? isDuo
          ? 'mp-custom-avatar-2v2 w-[82px] h-[82px] sm:w-[104px] sm:h-[104px]'
          : 'mp-custom-avatar-1v1 w-[112px] h-[112px] sm:w-[138px] sm:h-[138px]'
        : isDuo
        ? 'mp-stage-avatar-2v2 w-[118px] h-[118px] sm:w-[144px] sm:h-[144px] md:w-[154px] md:h-[154px]'
        : 'mp-stage-avatar-1v1 w-[156px] h-[156px] sm:w-[186px] sm:h-[186px] md:w-[200px] md:h-[200px]';

      const canvasResolution = isCustom ? (isDuo ? 108 : 140) : isDuo ? 156 : 200;

      return (
        <div
          key={`${side}_${slot.index}_${m.clientId}`}
          className="relative flex flex-col items-center justify-end min-w-0 flex-1"
        >
          {/* Host kick action (floating clean icon button) */}
          {activeRoom && isRoomHost && !isMe && !mpState.inQueue && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                multiplayer.kickMember(m.clientId);
              }}
              className="absolute top-0 right-1 z-20 w-7 h-7 rounded-full bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/40 text-rose-200 flex items-center justify-center transition"
              title="Remover da sala"
              aria-label={`Remover ${m.loadout.nick}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Open Character Pedestal Stage */}
          <div className="relative flex items-end justify-center">
            {/* Soft Team/Hero Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-5 -top-6 bottom-2 rounded-full blur-2xl opacity-55"
              style={{
                background:
                  isMe && rankedMode && !isCustom
                    ? 'radial-gradient(ellipse at 50% 62%, rgba(251,191,36,0.36), rgba(56,189,248,0.18) 55%, transparent 76%)'
                    : isLeft
                    ? 'radial-gradient(ellipse at 50% 62%, rgba(56,189,248,0.42), rgba(37,99,235,0.14) 58%, transparent 76%)'
                    : 'radial-gradient(ellipse at 50% 62%, rgba(251,113,133,0.42), rgba(225,29,72,0.16) 58%, transparent 76%)',
              }}
            />

            {/* Glowing Stage Floor Pedestal */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full ${
                isCustom
                  ? isDuo
                    ? 'w-20 sm:w-24 h-4'
                    : 'w-28 sm:w-36 h-5'
                  : isDuo
                  ? 'w-28 sm:w-36 h-5'
                  : 'w-36 sm:w-48 h-6'
              }`}
              style={{
                background:
                  isMe && rankedMode && !isCustom
                    ? 'radial-gradient(ellipse at center, rgba(251,191,36,0.58) 0%, rgba(56,189,248,0.22) 55%, transparent 76%)'
                    : isLeft
                    ? 'radial-gradient(ellipse at center, rgba(56,189,248,0.55) 0%, rgba(14,165,233,0.18) 55%, transparent 76%)'
                    : 'radial-gradient(ellipse at center, rgba(251,113,133,0.55) 0%, rgba(225,29,72,0.18) 55%, transparent 76%)',
              }}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border ${
                isCustom
                  ? isDuo
                    ? 'w-16 sm:w-20 h-2.5'
                    : 'w-24 sm:w-28 h-3'
                  : isDuo
                  ? 'w-24 sm:w-28 h-3'
                  : 'w-32 sm:w-40 h-3.5'
              } ${
                isMe && rankedMode && !isCustom
                  ? 'border-amber-300/60'
                  : isLeft
                  ? 'border-sky-300/50'
                  : 'border-rose-300/50'
              }`}
            />

            {/* Character + Pet Side-by-Side */}
            <div
              className={`relative z-10 flex items-end justify-center ${
                isLeft ? 'flex-row' : 'flex-row-reverse'
              }`}
            >
              <div className={`relative flex items-end justify-center shrink-0 ${avatarWrapClass}`}>
                <CharacterAvatar
                  characterId={m.loadout.characterId}
                  weaponKind={m.loadout.weaponKind}
                  weaponSkin={m.loadout.weaponSkin}
                  outfitId={isMe ? progress.selectedOutfit : m.loadout.selectedOutfit}
                  outfitColor={isMe ? progress.selectedOutfitColor : m.loadout.selectedOutfitColor}
                  wingsId={isMe ? progress.selectedWings : m.loadout.selectedWings}
                  hairId={isMe ? progress.selectedHair : m.loadout.selectedHair}
                  hairColor={isMe ? progress.selectedHairColor : m.loadout.selectedHairColor}
                  eyesId={isMe ? progress.selectedEyes : m.loadout.selectedEyes}
                  mouthId={isMe ? progress.selectedMouth : m.loadout.selectedMouth}
                  earringId={isMe ? progress.selectedEarring : m.loadout.selectedEarring}
                  hatId={isMe ? progress.selectedHat : m.loadout.selectedHat}
                  facing={isLeft ? 1 : -1}
                  showWeapon={true}
                  animated={true}
                  size={canvasResolution}
                  className="!w-full !h-full drop-shadow-[0_12px_18px_rgba(2,6,23,0.75)]"
                />
              </div>

              {ownedPet && (!isCustom || !isDuo) && (
                <div
                  className={`ddtank-pet-wrap relative z-10 shrink-0 pb-1 ${
                    isLeft ? '-ml-4 sm:-ml-5' : '-mr-4 sm:-mr-5'
                  } ${
                    isDuo
                      ? 'hidden min-[560px]:block w-12 h-11'
                      : 'w-14 h-12 sm:w-16 sm:h-14'
                  }`}
                >
                  <PetPreview
                    petId={ownedPet}
                    pendant={petPendant}
                    pendantLetter={petPendantLetter}
                    size={isDuo ? 44 : 58}
                    facing={isLeft ? 1 : -1}
                    animated={true}
                    className="drop-shadow-[0_6px_10px_rgba(2,6,23,0.7)]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Minimal Unboxed Nameplate */}
          <div className="relative z-10 mt-1.5 flex flex-col items-center text-center max-w-full px-1">
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              {m.isHost && activeRoom && (
                <span className="shrink-0" title="Líder da sala">
                  <VipCrownIcon size={13} />
                </span>
              )}
              <RankBadge rankPoints={m.loadout.rankPoints} size={isCustom && isDuo ? 15 : 19} />
              <span
                className={`font-display font-black truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
                  isCustom && isDuo
                    ? 'text-xs max-w-[92px] sm:max-w-[120px]'
                    : isDuo
                    ? 'text-xs sm:text-sm max-w-[120px] sm:max-w-[155px]'
                    : 'text-sm sm:text-base max-w-[175px] sm:max-w-[230px]'
                } ${isMe ? 'text-amber-100' : 'text-white'}`}
              >
                {m.loadout.nick}
              </span>
              {(m.loadout.vipLevel ?? 0) > 0 && !isCustom && (
                <VipBadge vipLevel={m.loadout.vipLevel ?? 0} size="xs" />
              )}
            </div>
            <span className="text-[10.5px] font-bold text-slate-300/80 leading-tight mt-0.5">
              Nv.{m.loadout.level}
            </span>
          </div>
        </div>
      );
    }

    // Open Invite Pedestal Slot (sleek glowing pad, zero cramped card boxes)
    const emptyHeightClass = isCustom
      ? isDuo
        ? 'min-h-[112px] sm:min-h-[132px]'
        : 'min-h-[136px] sm:min-h-[164px]'
      : 'min-h-[146px] sm:min-h-[178px]';

    return (
      <button
        key={`${side}_${slot.index}_empty`}
        type="button"
        disabled={!isConnected || !isRoomHost || mpState.inQueue}
        onClick={() => {
          sound.playClick();
          ensureRoomBeforeInvite(side, kind);
        }}
        className={`group tab-btn-interactive relative flex-1 ${emptyHeightClass} flex flex-col items-center justify-end pb-2 text-center disabled:opacity-45`}
      >
        <div className="relative flex flex-col items-center justify-center mb-2">
          <div
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed flex items-center justify-center transition-transform group-hover:scale-105 ${
              isLeft
                ? 'border-sky-400/55 bg-sky-500/12 text-sky-300 group-hover:bg-sky-500/22 group-hover:border-sky-300'
                : 'border-rose-400/55 bg-rose-500/12 text-rose-300 group-hover:bg-rose-500/22 group-hover:border-rose-300'
            }`}
          >
            <Plus className="w-6 h-6" />
          </div>
          {/* Soft empty pedestal disk underneath */}
          <div
            aria-hidden="true"
            className="mt-3 w-24 sm:w-28 h-3 rounded-full border border-dashed opacity-55"
            style={{
              borderColor: isLeft ? 'rgba(56,189,248,0.45)' : 'rgba(251,113,133,0.45)',
              background: isLeft
                ? 'radial-gradient(ellipse at center, rgba(56,189,248,0.22), transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(251,113,133,0.22), transparent 72%)',
            }}
          />
        </div>
        <span
          className={`text-xs font-extrabold tracking-wide ${
            isLeft ? 'text-sky-200/90 group-hover:text-white' : 'text-rose-200/90 group-hover:text-white'
          }`}
        >
          {isRoomHost ? (isCustom ? 'Convidar' : 'Chamar Aliado') : 'Vaga aberta'}
        </span>
      </button>
    );
  };

  const renderTeamSizeSelector = () => (
    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#071124]/90 border border-sky-400/18">
      {TEAM_SIZES.map((opt) => {
        const active = effectiveTeamSize === opt.size;
        return (
          <button
            key={opt.size}
            type="button"
            disabled={mpState.inQueue || !isRoomHost}
            onClick={() => handleChangeTeamSize(opt.size)}
            className={`tab-btn-interactive min-h-[38px] px-2.5 py-1.5 rounded-lg text-center flex items-center justify-center gap-1.5 transition ${
              active
                ? rankedMode
                  ? 'bg-amber-400/22 border border-amber-300/60 text-amber-100 shadow-sm'
                  : 'bg-sky-500/26 border border-sky-400/60 text-white shadow-sm'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
            } disabled:opacity-55`}
          >
            <span className="font-mono-num text-sm font-black leading-none">{opt.label}</span>
            <span className="text-[11px] font-bold opacity-85">{opt.hint}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label={rankedMode ? 'Partida Ranqueada' : 'Multijogador Online'}
    >
      {/* Unified Slim Top Bar (matches SettingsScreen) */}
      <header className="shrink-0 border-b border-sky-400/16 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (invitePickerSide !== null) {
                sound.playClick();
                setInvitePickerSide(null);
              } else {
                handleClose();
              }
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-xs font-bold text-slate-100 flex items-center gap-1.5 shrink-0"
          >
            <MobileBackArrowIcon size={16} />
            <span>Voltar</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            {rankedMode ? <RankedTrophyIcon size={18} /> : <GlobeServerIcon size={18} />}
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              {invitePickerSide !== null
                ? 'Convidar Jogador'
                : rankedMode
                ? 'Ranqueada'
                : 'Multijogador'}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {rankedMode && onOpenGlobalLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenGlobalLeaderboard();
                }}
                className="tab-btn-interactive h-8 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/32 border border-amber-400/50 text-amber-100 text-[11px] font-extrabold flex items-center gap-1"
              >
                <RankedTrophyIcon size={14} />
                <span>Top 100</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleManualRefresh}
              className="tab-btn-interactive h-8 w-8 rounded-lg bg-[#0e1b35] hover:bg-[#162a50] border border-sky-400/20 text-slate-300 hover:text-white flex items-center justify-center"
              aria-label="Atualizar"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshSpin ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Sub-Tabs for Casual Multiplayer */}
      {!rankedMode && !isInCustomRoom && invitePickerSide === null && (
        <div className="shrink-0 border-b border-sky-400/12 bg-[#060f22]/90 px-safe py-1.5">
          <div className="max-w-6xl mx-auto grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setTab('quick');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                tab === 'quick'
                  ? 'bg-sky-500/25 text-white border-sky-400/55'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <QuickDuelBoltIcon size={14} />
              <span className="truncate">Rápida</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setTab('custom');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                tab === 'custom'
                  ? 'bg-emerald-500/24 text-emerald-100 border-emerald-400/55'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <PrivateRoomKeyIcon size={14} />
              <span className="truncate">Criar Sala</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setTab('join');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                tab === 'join'
                  ? 'bg-indigo-500/25 text-indigo-100 border-indigo-400/55'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="truncate">Salas ({mpState.publicRooms.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Body */}
      <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-2.5 flex flex-col gap-2 overflow-hidden pb-safe">
        {mpState.errorMessage && (
          <div className="shrink-0 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-semibold flex items-center justify-between gap-2">
            <span className="truncate">{mpState.errorMessage}</span>
            <button
              type="button"
              onClick={() => multiplayer.clearError()}
              className="text-rose-300 hover:text-white font-bold shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* VIEW A: INVITE PICKER */}
        {invitePickerSide !== null ? (
          <div key="invite" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="rpg-tab-rail grid grid-cols-2 gap-1 p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setInviteTab('friends');
                  }}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                    inviteTab === 'friends'
                      ? 'bg-sky-500/25 text-white border border-sky-400/50'
                      : 'text-slate-400'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Amigos ({resolvedFriends.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setInviteTab('online');
                  }}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                    inviteTab === 'online'
                      ? 'bg-emerald-500/24 text-emerald-100 border border-emerald-400/50'
                      : 'text-slate-400'
                  }`}
                >
                  <PlayersGuildIcon size={14} />
                  Online ({otherOnlinePlayers.length})
                </button>
              </div>

              {inviteTab === 'friends' && (
                <form onSubmit={handleAddFriendSubmit} className="flex items-center gap-1.5 flex-1 max-w-xs">
                  <input
                    type="text"
                    value={friendNickInput}
                    onChange={(e) => setFriendNickInput(e.target.value)}
                    placeholder="Adicionar nick..."
                    className="flex-1 min-h-[34px] px-2.5 rounded-xl border border-sky-400/25 bg-[#071022] text-xs text-white placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    className="tab-btn-interactive min-h-[34px] px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold"
                  >
                    + Add
                  </button>
                </form>
              )}
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              {inviteTab === 'friends' ? (
                resolvedFriends.length === 0 ? (
                  <div className="p-6 rounded-2xl rpg-tile text-center text-xs text-slate-400">
                    Nenhum amigo salvo ainda. Digite um nick acima ou adicione na aba Online.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                    {resolvedFriends.map(({ friend, online, inMyRoom }) => {
                      const pendingInv = online ? getOutgoingInviteFor(online.clientId) : undefined;
                      const pendingSecs = pendingInv
                        ? Math.max(1, Math.ceil((pendingInv.expiresAt - nowMs) / 1000))
                        : 0;
                      const canInvite = Boolean(online && !inMyRoom && online.status !== 'in_match');

                      return (
                        <div
                          key={`${friend.uid ?? friend.nick}_${friend.addedAt}`}
                          className="p-3 rounded-2xl rpg-tile flex flex-col justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CharacterAvatar
                              characterId={online?.loadout.characterId ?? friend.characterId ?? 'masculino'}
                              weaponKind={online?.loadout.weaponKind ?? friend.weaponKind ?? 'knife'}
                              weaponSkin={online?.loadout.weaponSkin}
                              outfitId={online?.loadout.selectedOutfit}
                              outfitColor={online?.loadout.selectedOutfitColor}
                              wingsId={online?.loadout.selectedWings}
                              hairId={online?.loadout.selectedHair}
                              hairColor={online?.loadout.selectedHairColor}
                              eyesId={online?.loadout.selectedEyes}
                              mouthId={online?.loadout.selectedMouth}
                              earringId={online?.loadout.selectedEarring}
                              hatId={online?.loadout.selectedHat}
                              size={42}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs sm:text-sm font-bold text-white truncate">
                                {online?.loadout.nick ?? friend.nick}
                              </div>
                              <div className="text-[11px] font-semibold">
                                {inMyRoom ? (
                                  <span className="text-sky-300">Na sua sala</span>
                                ) : online ? (
                                  <span className="text-emerald-300">{statusText(online.status)}</span>
                                ) : (
                                  <span className="text-slate-500">Offline</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {canInvite && online ? (
                              <button
                                type="button"
                                disabled={Boolean(pendingInv)}
                                onClick={() => handleSendInvite(online, friend)}
                                className="tab-btn-interactive flex-1 min-h-[34px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-amber-500/20 disabled:text-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1"
                              >
                                {pendingInv ? (
                                  <>
                                    <Clock className="w-3.5 h-3.5" />
                                    {pendingSecs}s
                                  </>
                                ) : (
                                  <>
                                    <Send className="w-3.5 h-3.5" />
                                    Convidar
                                  </>
                                )}
                              </button>
                            ) : (
                              <span className="flex-1 text-center text-[11px] text-slate-500">
                                {inMyRoom ? 'Já está na sala' : online ? 'Em partida' : 'Offline'}
                              </span>
                            )}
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
                              className="min-h-[34px] min-w-[34px] rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 flex items-center justify-center"
                              aria-label="Remover amigo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : otherOnlinePlayers.length === 0 ? (
                <div className="p-6 rounded-2xl rpg-tile text-center text-xs text-slate-400">
                  Nenhum outro jogador online no momento.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {otherOnlinePlayers.map((player) => {
                    const alreadyFriend = isAlreadyFriend(player);
                    const pendingInv = getOutgoingInviteFor(player.clientId);
                    const pendingSecs = pendingInv
                      ? Math.max(1, Math.ceil((pendingInv.expiresAt - nowMs) / 1000))
                      : 0;
                    const busy = player.status === 'in_match';

                    return (
                      <div
                        key={player.clientId}
                        className="p-3 rounded-2xl rpg-tile flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CharacterAvatar
                            characterId={player.loadout.characterId}
                            weaponKind={player.loadout.weaponKind}
                            weaponSkin={player.loadout.weaponSkin}
                            outfitId={player.loadout.selectedOutfit}
                            outfitColor={player.loadout.selectedOutfitColor}
                            wingsId={player.loadout.selectedWings}
                            hairId={player.loadout.selectedHair}
                            hairColor={player.loadout.selectedHairColor}
                            eyesId={player.loadout.selectedEyes}
                            mouthId={player.loadout.selectedMouth}
                            earringId={player.loadout.selectedEarring}
                            hatId={player.loadout.selectedHat}
                            size={42}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-white truncate">
                              <RankBadge rankPoints={player.loadout.rankPoints} size={15} />
                              <span className="truncate">{player.loadout.nick}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {(WEAPON_MAP[player.loadout.weaponKind] ?? WEAPON_MAP.knife).name} ·{' '}
                              <span className={busy ? 'text-amber-300' : 'text-emerald-300'}>
                                {statusText(player.status)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {onInspectPlayer && (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onInspectPlayer(buildPublicProfileFromOnline(player));
                              }}
                              className="min-h-[34px] min-w-[34px] rounded-xl bg-[#081226] border border-sky-400/25 text-sky-300 flex items-center justify-center"
                              aria-label="Ver perfil"
                            >
                              <InspectEyeIcon size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (alreadyFriend) {
                                sound.playClick();
                                onRemoveFriend({
                                  uid: player.loadout.uid,
                                  clientId: player.clientId,
                                  nick: player.loadout.nick,
                                });
                              } else {
                                sound.playCoin();
                                onAddFriend({
                                  nick: player.loadout.nick,
                                  uid: player.loadout.uid,
                                  clientId: player.clientId,
                                  characterId: player.loadout.characterId,
                                  weaponKind: player.loadout.weaponKind,
                                  rankPoints: player.loadout.rankPoints,
                                  vipLevel: player.loadout.vipLevel,
                                });
                              }
                            }}
                            className={`min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center ${
                              alreadyFriend
                                ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                                : 'bg-[#081226] border-sky-400/25 text-slate-200'
                            }`}
                          >
                            {alreadyFriend ? (
                              <UserMinus className="w-3.5 h-3.5" />
                            ) : (
                              <UserPlus className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={busy || Boolean(pendingInv)}
                            onClick={() => handleSendInvite(player)}
                            className="tab-btn-interactive flex-1 min-h-[34px] px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-amber-500/20 disabled:text-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1"
                          >
                            {busy ? 'Ocupado' : pendingInv ? `${pendingSecs}s` : 'Convidar'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : isInCustomRoom && activeRoom ? (
          /* VIEW B: ACTIVE CUSTOM ROOM (DDTank-Style Open Character Stage) */
          <div
            key="custom-active"
            className="tab-panel-enter flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden"
          >
            {/* Slim Room Code & Share Strip */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono-num text-base sm:text-lg font-black tracking-[0.16em] text-white">
                  {activeRoom.code}
                </span>
                <span className="text-white/25">·</span>
                <span className="text-xs font-bold text-sky-300 truncate flex items-center gap-1">
                  <Shuffle className="w-3 h-3 shrink-0" />
                  Arena aleatória
                </span>
                {isRoomHost && (
                  <div className="hidden sm:flex items-center gap-1 ml-1">
                    {TEAM_SIZES.map((opt) => (
                      <button
                        key={opt.size}
                        type="button"
                        onClick={() => handleChangeTeamSize(opt.size)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black transition ${
                          effectiveTeamSize === opt.size
                            ? 'bg-sky-500/30 text-white border border-sky-400/55'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleCopy('code')}
                  className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-[#081226] border border-sky-400/25 text-white text-xs font-bold flex items-center gap-1"
                >
                  {copiedType === 'code' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-sky-300" />
                  )}
                  {copiedType === 'code' ? 'Copiado' : 'Código'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('link')}
                  className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                >
                  {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  {copiedType === 'link' ? 'Copiado' : 'Link'}
                </button>
                {isRoomHost && customHasOpenSlot && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      multiplayer.requestLobbyRefresh();
                      setInviteTab(onlineFriends.length > 0 ? 'friends' : 'online');
                      setInvitePickerSide('right');
                    }}
                    className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Convidar
                  </button>
                )}
              </div>
            </div>

            {isRoomHost && <div className="sm:hidden shrink-0">{renderTeamSizeSelector()}</div>}

            {/* Open Blue vs Red Character Clash Stage */}
            <div
              className="relative flex-1 min-h-0 rounded-2xl overflow-y-auto min-[480px]:overflow-hidden flex items-center justify-center px-2 sm:px-4 py-2 border border-white/10"
              style={{
                background:
                  'radial-gradient(ellipse at 22% 52%, rgba(14,116,228,0.28) 0%, transparent 52%), radial-gradient(ellipse at 78% 52%, rgba(225,29,72,0.28) 0%, transparent 52%), linear-gradient(180deg, rgba(7,15,34,0.92), rgba(5,10,22,0.96))',
              }}
            >
              <div className="ddtank-vs-grid grid w-full grid-cols-1 min-[480px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
                {/* Time A (Blue Left) */}
                <div className="flex flex-col items-center gap-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-sky-300">
                      Time A
                    </span>
                    {myRoomMember?.side !== 'left' && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          multiplayer.switchSide('left');
                        }}
                        className="text-[11px] font-bold text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        Trocar
                      </button>
                    )}
                  </div>
                  <div className="flex items-end justify-center gap-2 sm:gap-4 w-full">
                    {customLeftSlots.map((slot) =>
                      renderHeroPedestal(slot, 'left', 'custom', effectiveTeamSize > 1)
                    )}
                  </div>
                </div>

                {/* Center VS Emblem */}
                <div className="flex items-center justify-center px-1 shrink-0">
                  <span
                    className="font-display italic font-black text-2xl sm:text-4xl leading-none bg-gradient-to-b from-yellow-100 via-amber-300 to-orange-500 bg-clip-text text-transparent pr-1"
                    style={{
                      filter: 'drop-shadow(0 3px 0 rgba(124,45,18,0.9))',
                    }}
                  >
                    VS
                  </span>
                </div>

                {/* Time B (Red Right) */}
                <div className="flex flex-col items-center gap-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-rose-300">
                      Time B
                    </span>
                    {myRoomMember?.side !== 'right' && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          multiplayer.switchSide('right');
                        }}
                        className="text-[11px] font-bold text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        Trocar
                      </button>
                    )}
                  </div>
                  <div className="flex items-end justify-center gap-2 sm:gap-4 w-full">
                    {customRightSlots.map((slot) =>
                      renderHeroPedestal(slot, 'right', 'custom', effectiveTeamSize > 1)
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Start / Leave Bar */}
            <div className="shrink-0 flex items-center gap-2">
              {isRoomHost ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    multiplayer.startRoomMatch(true);
                  }}
                  className="tab-btn-interactive flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  <PlayBattleIcon size={18} />
                  Iniciar {activeRoom.teamSize}x{activeRoom.teamSize}
                </button>
              ) : (
                <div className="flex-1 min-h-[44px] px-3 rounded-xl rpg-tile text-slate-300 text-xs font-semibold flex items-center justify-center">
                  Aguardando o líder iniciar...
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  multiplayer.leaveRoom();
                }}
                className="tab-btn-interactive min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/18 text-slate-200 font-bold text-xs"
              >
                Sair
              </button>
            </div>
          </div>
        ) : rankedMode || tab === 'quick' ? (
          /* VIEW C: CHARACTER-FOCUSED RANKED & QUICK ONLINE LOBBY */
          <div
            key={rankedMode ? 'ranked' : 'quick'}
            className="tab-panel-enter flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            <div className="mp-hero-split flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)] items-stretch md:items-center gap-3">
              {/* HERO CHARACTER STAGE (Primary Focal Point — Open Pedestal, Zero Nested Boxes) */}
              <div
                className="relative flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl overflow-hidden px-3 py-2"
                style={{
                  background: rankedMode
                    ? 'radial-gradient(ellipse at 50% 48%, rgba(251,191,36,0.16) 0%, rgba(14,116,228,0.16) 42%, rgba(6,13,28,0.45) 78%)'
                    : 'radial-gradient(ellipse at 50% 48%, rgba(56,189,248,0.22) 0%, rgba(14,116,228,0.14) 44%, rgba(6,13,28,0.45) 78%)',
                }}
              >
                {/* Floating Subtle Top Status (ONLY when searching or in multi-member squad) */}
                {(mpState.inQueue || (isInSquadRoom && activeRoom && activeRoom.members.length > 1)) && (
                  <div className="absolute top-2.5 inset-x-3 z-20 flex items-center justify-between gap-2">
                    {mpState.inQueue ? (
                      <span className="font-display text-xs sm:text-sm font-black text-amber-200 drop-shadow">
                        {mpState.botFillCountdown > 0
                          ? `Procurando partida... ${mpState.botFillCountdown}s`
                          : 'Partida encontrada!'}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-sky-200/85">
                        Equipe {effectiveTeamSize}x{effectiveTeamSize}
                      </span>
                    )}

                    {isInSquadRoom && activeRoom && activeRoom.members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          multiplayer.leaveRoom();
                        }}
                        className="text-xs font-bold text-rose-300 hover:text-rose-200"
                      >
                        Sair da equipe
                      </button>
                    )}
                  </div>
                )}

                {/* Live Animated Characters on Open Glowing Pedestals (1x1 or 2x2) */}
                <div
                  className={`relative z-10 flex items-end justify-center w-full ${
                    effectiveTeamSize > 1 ? 'gap-4 sm:gap-8 max-w-lg' : 'max-w-xs'
                  }`}
                >
                  {squadSlots.map((slot) =>
                    renderHeroPedestal(slot, 'left', 'squad', effectiveTeamSize > 1)
                  )}
                </div>
              </div>

              {/* STREAMLINED CONTROL DOCK (Clean, Zero Clutter) */}
              <div className="shrink-0 flex flex-col justify-center gap-3 md:px-2">
                {rankedMode ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <div className="shrink-0 drop-shadow-[0_4px_14px_rgba(251,191,36,0.28)]">
                        <RankBadge rankPoints={progress.rankPoints} size={54} />
                      </div>
                      <div className="min-w-0">
                        <h2
                          className={`font-display text-xl sm:text-2xl font-black leading-tight truncate ${rankInfo.tier.textColor}`}
                        >
                          {rankInfo.fullName}
                        </h2>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-300">
                          <span className="font-mono-num text-white">{progress.rankPoints} PDL</span>
                          <span className="text-slate-600">·</span>
                          <span className="text-amber-300/90 truncate">
                            Temp. {season.seasonNumber} ({formatSeasonCountdown(season.remainingMs)})
                          </span>
                        </div>
                      </div>
                    </div>

                    {isRankedBanned && (
                      <div className="px-3 py-2 rounded-xl bg-rose-500/16 border border-rose-400/45 text-rose-100 text-xs font-semibold flex items-center gap-2">
                        <BanShieldIcon size={17} />
                        <span>
                          Bloqueada · Libera em{' '}
                          <strong className="font-mono-num">
                            {formatBanCountdown(rankedBanRemainingMs)}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-black text-white leading-tight">
                      Partida Online
                    </h2>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">
                      Duelo em tempo real · 1x1 ou 2x2
                    </p>
                  </div>
                )}

                {renderTeamSizeSelector()}

                {/* Primary Matchmaking CTA */}
                {mpState.inQueue ? (
                  isRoomHost ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        multiplayer.leaveQueue();
                      }}
                      className="tab-btn-interactive w-full min-h-[48px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/28 text-white font-display font-extrabold text-sm flex items-center justify-center gap-2"
                    >
                      Cancelar Busca
                      {mpState.botFillCountdown > 0 && (
                        <span className="font-mono-num text-amber-300">
                          ({mpState.botFillCountdown}s)
                        </span>
                      )}
                    </button>
                  ) : (
                    <div className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 font-bold text-sm flex items-center justify-center">
                      Líder buscando partida...
                    </div>
                  )
                ) : isRoomHost ? (
                  <button
                    type="button"
                    disabled={!isConnected || (rankedMode && isRankedBanned)}
                    onClick={() => {
                      sound.playClick();
                      multiplayer.joinQueue(
                        'random',
                        loadout,
                        rankedMode,
                        effectiveTeamSize
                      );
                    }}
                    className={`tab-btn-interactive w-full min-h-[50px] px-4 rounded-xl font-display font-black text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-45 ${
                      rankedMode
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 shadow-amber-500/20'
                        : 'bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 shadow-sky-500/20'
                    }`}
                  >
                    <PlayBattleIcon size={20} />
                    Jogar {rankedMode ? 'Ranqueada' : 'Online'} {effectiveTeamSize}x{effectiveTeamSize}
                  </button>
                ) : (
                  <div className="w-full min-h-[48px] px-4 rounded-xl rpg-tile text-slate-300 font-semibold text-sm flex items-center justify-center">
                    Aguardando o líder iniciar...
                  </div>
                )}

                {/* Secondary Quick Invite for 2x2 or Solo-to-Duo */}
                {isConnected && !mpState.inQueue && isRoomHost && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      ensureRoomBeforeInvite('left', 'squad');
                    }}
                    className="tab-btn-interactive w-full min-h-[38px] px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-emerald-300" />
                    Chamar Amigo para Dupla
                  </button>
                )}

                {!isConnected && (
                  <p className="text-center text-xs font-semibold text-amber-300">
                    Conectando ao servidor...
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : tab === 'custom' ? (
          /* VIEW D: CREATE CUSTOM ROOM */
          <div key="custom" className="tab-panel-enter apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 apk-2col-landscape gap-3 items-start">
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-[#071124] border border-emerald-400/25 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4" />
                      Chamar Amigo ({onlineFriends.length} online)
                    </span>
                    <button
                      type="button"
                      disabled={!isConnected}
                      onClick={() => {
                        sound.playClick();
                        ensureRoomBeforeInvite('right', 'custom');
                      }}
                      className="tab-btn-interactive min-h-[30px] px-2.5 rounded-lg bg-sky-500/20 border border-sky-400/35 text-sky-200 text-[11px] font-bold"
                    >
                      + Ver Lista
                    </button>
                  </div>
                  {invitableOnlineFriends.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {invitableOnlineFriends.slice(0, 4).map(({ friend, online }) => {
                        const pendingInv = getOutgoingInviteFor(online!.clientId);
                        return (
                          <button
                            key={online!.clientId}
                            type="button"
                            disabled={!isConnected || Boolean(pendingInv)}
                            onClick={() =>
                              handleSendInvite(online!, friend, {
                                targetSide: 'right',
                                preferredRoomKind: 'custom',
                                autoCreateCustom: true,
                              })
                            }
                            className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-[#0c1a34] border border-emerald-400/30 text-xs font-bold text-white flex items-center gap-1.5"
                          >
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span className="max-w-[95px] truncate">{online!.loadout.nick}</span>
                            <span className="text-emerald-300">{pendingInv ? '...' : '+'}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Crie a sala e envie o código ou link para seu amigo entrar na hora.
                    </p>
                  )}
                </div>

                {renderTeamSizeSelector()}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setIsPublic(false);
                    }}
                    className={`tab-btn-interactive min-h-[40px] px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      !isPublic
                        ? 'bg-sky-500/24 text-white border-sky-400/55'
                        : 'rpg-tile text-slate-300'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-sky-400" />
                    Privada
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setIsPublic(true);
                    }}
                    className={`tab-btn-interactive min-h-[40px] px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      isPublic
                        ? 'bg-emerald-500/22 text-emerald-100 border-emerald-400/55'
                        : 'rpg-tile text-slate-300'
                    }`}
                  >
                    <GlobeServerIcon size={15} />
                    Pública
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!isConnected}
                  onClick={() => {
                    sound.playClick();
                    multiplayer.createRoom('random', isPublic, loadout, {
                      isRanked: false,
                      roomKind: 'custom',
                      teamSize: effectiveTeamSize,
                    });
                  }}
                  className="tab-btn-interactive w-full min-h-[48px] px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-45 text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  <PrivateRoomKeyIcon size={18} />
                  Criar Sala {effectiveTeamSize}x{effectiveTeamSize}
                </button>
              </div>

              {/* Automatic Random Arena Info */}
              <div className="rounded-2xl border border-sky-400/22 bg-[#0b162d]/85 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/25 to-indigo-500/25 border border-sky-400/35 flex items-center justify-center shrink-0">
                  <Shuffle className="w-4 h-4 text-amber-300" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-display font-extrabold text-white">
                    Arena Aleatória Automática
                  </div>
                  <p className="text-[11px] leading-snug text-slate-300">
                    Não é mais possível escolher mapas. Todas as {ARENAS.length} arenas entram em rotação automática e são sorteadas a cada partida.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* VIEW E: JOIN BY CODE + PUBLIC ROOMS GRID */
          <div key="join" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!codeInput.trim() || !isConnected) return;
                sound.playClick();
                multiplayer.joinRoom(codeInput.trim().toUpperCase(), loadout);
              }}
              className="shrink-0 flex gap-2"
            >
              <input
                type="text"
                value={codeInput}
                onChange={(e) =>
                  setCodeInput(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
                  )
                }
                placeholder="Código da sala (ex: K7M2)"
                className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-sky-400/25 bg-[#071022] text-white placeholder:text-slate-500 font-mono-num text-sm font-bold uppercase tracking-widest"
              />
              <button
                type="submit"
                disabled={!isConnected || codeInput.trim().length < 3}
                className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-sm whitespace-nowrap shrink-0"
              >
                Entrar
              </button>
            </form>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              {mpState.publicRooms.length === 0 ? (
                <div className="p-6 rounded-2xl rpg-tile text-center text-xs sm:text-sm text-slate-400">
                  Nenhuma sala pública aberta agora. Crie uma sala na aba{' '}
                  <strong className="text-white">Criar Sala</strong> ou entre com um código!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {mpState.publicRooms.map((room) => (
                    <div
                      key={room.code}
                      className="p-3 rounded-2xl rpg-tile flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#071022] border border-sky-400/20 flex items-center justify-center shrink-0">
                          <CharacterAvatar
                            characterId={room.hostCharacterId}
                            weaponKind="knife"
                            outfitId={room.hostOutfitId}
                            outfitColor={room.hostOutfitColor}
                            wingsId={room.hostWingsId}
                            hairId={room.hostHairId}
                            hairColor={room.hostHairColor}
                            eyesId={room.hostEyesId}
                            mouthId={room.hostMouthId}
                            earringId={room.hostEarringId}
                            hatId={room.hostHatId}
                            size={40}
                            showWeapon={false}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-white truncate flex items-center gap-1">
                            <RankBadge rankPoints={room.hostRankPoints ?? 0} size={16} />
                            <span className="truncate">{room.hostNick}</span>
                          </div>
                          <div className="text-xs text-slate-400 font-mono-num">
                            {room.teamSize}x{room.teamSize} · {room.memberCount}/{room.maxMembers} ·{' '}
                            {room.code}
                          </div>
                          <div className="text-[11px] text-sky-300 font-semibold truncate flex items-center gap-1">
                            <Shuffle className="w-3 h-3 shrink-0" />
                            Arena aleatória
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          multiplayer.joinRoom(room.code, loadout);
                        }}
                        className="tab-btn-interactive w-full min-h-[38px] px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold"
                      >
                        Entrar na Sala
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
