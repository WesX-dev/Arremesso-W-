import {
  ActiveBattlePowers,
  ArenaId,
  ArenaSelection,
  CharacterAttributes,
  CharacterId,
  DeathEffectId,
  Difficulty,
  EarringId,
  EyeStyleId,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  PetId,
  PetPendantId,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  TeamSize,
  TitleId,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from './types';

export type EmoteId = 'boa' | 'quase' | 'alvo' | 'gg';

export interface PlayerLoadout {
  uid?: string;
  nick: string;
  photoUrl?: string;
  avatarId?: ProfileAvatarId;
  level: number;
  rankPoints: number;
  championCount?: number;
  vipLevel?: number;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  weaponSkin?: WeaponSkinId;
  characterAttributes?: CharacterAttributes;
  deathEffectId: DeathEffectId;
  selectedFrame?: ProfileFrameId;
  selectedProfileEffect?: ProfileEffectId;
  selectedTitle?: TitleId;
  selectedPet?: PetId;
  selectedPetPendant?: PetPendantId;
  selectedPetPendantLetter?: string;
  selectedOutfit?: OutfitId;
  selectedOutfitColor?: OutfitColorId;
  selectedEyes?: EyeStyleId;
  selectedMouth?: MouthAccessoryId;
  selectedHair?: HairId;
  selectedHairColor?: HairColorId;
  selectedWings?: WingId;
  selectedEarring?: EarringId;
  selectedHat?: HatId;
  wins?: number;
  losses?: number;
  kills?: number;
  deaths?: number;
  headshots?: number;
  longestHitMeters?: number;
  hiddenFromOnline?: boolean;
}

export interface OnlinePlayerInfo {
  clientId: string;
  loadout: PlayerLoadout;
  status: 'available' | 'in_room' | 'in_queue' | 'in_match';
}

export interface RoomMemberInfo {
  clientId: string;
  slotId: string;
  side: 'left' | 'right';
  slotIndex: number;
  isHost: boolean;
  loadout: PlayerLoadout;
}

export interface ActiveRoomInfo {
  code: string;
  arenaId: ArenaId;
  isPublic: boolean;
  isRanked: boolean;
  roomKind: 'squad' | 'custom';
  teamSize: TeamSize;
  hostClientId: string;
  members: RoomMemberInfo[];
  inQueue: boolean;
  botFillSeconds?: number;
}

export interface PublicRoomInfo {
  code: string;
  arenaId: ArenaId;
  teamSize: TeamSize;
  roomKind: 'squad' | 'custom';
  memberCount: number;
  maxMembers: number;
  hostNick: string;
  hostLevel: number;
  hostRankPoints: number;
  hostCharacterId: CharacterId;
  hostOutfitId?: OutfitId;
  hostOutfitColor?: OutfitColorId;
  hostEyesId?: EyeStyleId;
  hostMouthId?: MouthAccessoryId;
  hostHairId?: HairId;
  hostHairColor?: HairColorId;
  hostWingsId?: WingId;
  hostEarringId?: EarringId;
  hostHatId?: HatId;
  createdAt: number;
}

export interface PendingInviteInfo {
  inviteId: string;
  roomCode: string;
  roomKind: 'squad' | 'custom';
  isRanked: boolean;
  teamSize: TeamSize;
  arenaId: ArenaId;
  targetSide: 'left' | 'right';
  fromClientId: string;
  fromLoadout: PlayerLoadout;
  expiresAt: number;
  durationSec: number;
}

export interface OutgoingInviteInfo {
  inviteId: string;
  targetClientId: string;
  targetNick: string;
  expiresAt: number;
  durationSec: number;
}

export interface MatchParticipant {
  slotId: string;
  side: 'left' | 'right';
  slotIndex: number;
  clientId: string | null;
  isBot: boolean;
  loadout: PlayerLoadout;
  difficulty?: Difficulty;
}

export interface MatchSeedConfig {
  roomCode: string;
  matchNumber: number;
  arenaId: ArenaId;
  isRanked?: boolean;
  teamSize: TeamSize;
  terrainSeeds: [number, number, number];
  rightX: number;
  initialWind: number;
  startingTurn: 'left' | 'right';
  startingSlotId: string;
  localSide: 'left' | 'right';
  localSlotId: string;
  botControllerClientId: string;
  leftPlayer: PlayerLoadout;
  rightPlayer: PlayerLoadout;
  participants: MatchParticipant[];
}

export interface BotFillMatchConfig {
  matchId: string;
  roomCode: string;
  arenaId: ArenaId;
  isRanked?: boolean;
  teamSize: TeamSize;
  difficulty: Difficulty;
  botPlayer: PlayerLoadout;
  participants: MatchParticipant[];
}

export interface ShotBroadcastPayload {
  roomCode: string;
  shotSeq: number;
  side: 'left' | 'right';
  slotId: string;
  angleDeg: number;
  powerPct: number;
  nextWind: number;
  powers?: ActiveBattlePowers;
}

export interface TurnSyncPayload {
  roomCode: string;
  shotSeq: number;
  leftHp: number;
  rightHp: number;
  hpBySlot: Record<string, number>;
  deadSlots: string[];
  dizzySlotId: string | null;
  isFinishHim: boolean;
  activeTurn: 'left' | 'right';
  activeSlotId: string;
  wind: number;
  matchWinner: 'left' | 'right' | null;
  energyBySlot?: Record<string, number>;
  frozenBySlot?: Record<string, number>;
  shieldHpBySlot?: Record<string, number>;
  shieldTurnsBySlot?: Record<string, number>;
  shieldCooldownBySlot?: Record<string, number>;
  invisibleTurnsBySlot?: Record<string, number>;
  posXBySlot?: Record<string, number>;
  delayBySlot?: Record<string, number>;
  turnStolen?: boolean;
  timedOut?: boolean;
}

export interface RemoteAimPayload {
  side: 'left' | 'right';
  slotId: string;
  active: boolean;
  angleDeg: number;
  powerPct: number;
  posX?: number;
  energy?: number;
  powers?: ActiveBattlePowers;
  instantPower?: 'shield' | 'invisible';
}

export interface EmoteBroadcastPayload {
  side: 'left' | 'right';
  slotId: string;
  emote?: EmoteId;
  text?: string;
  emojiId?: string;
  bubbleId?: string;
}

export interface MatchChatMessage {
  id: string;
  clientId: string;
  side: 'left' | 'right';
  slotId: string;
  nick: string;
  text: string;
  emojiId?: string;
  bubbleId: string;
  timestamp: number;
}

export interface GlobalChatMessage {
  id: string;
  clientId: string;
  uid?: string;
  nick: string;
  level: number;
  rankPoints: number;
  peakRankPoints?: number;
  championCount?: number;
  rankedWins?: number;
  rankedMatches?: number;
  vipLevel: number;
  selectedCharacter: CharacterId;
  selectedWeapon: WeaponKind;
  selectedWeaponSkin?: WeaponSkinId;
  selectedPet?: PetId;
  selectedFrame?: ProfileFrameId;
  selectedTitle?: TitleId;
  text: string;
  timestamp: number;
  announcementKind?: 'gacha_legendary' | 'gacha_mythic' | 'weapon_gold' | 'weapon_diamond';
  announcementItemName?: string;
  announcementItemType?: 'weapon' | 'pet';
  isBotAnnouncement?: boolean;
}

export interface LiveRankedBotEntry {
  uid: string;
  nick: string;
  characterId: CharacterId;
  level: number;
  rankPoints: number;
  peakRankPoints: number;
  championCount: number;
  vipLevel: number;
  rankedWins: number;
  rankedMatches: number;
  lastDelta: number;
  lastUpdatedAt: number;
  inMatch?: boolean;
}

// Client -> Server messages
export type ClientWsMessage =
  | { type: 'hello'; clientId: string; loadout: PlayerLoadout }
  | {
      type: 'room:create';
      arenaId: ArenaSelection;
      isPublic: boolean;
      isRanked?: boolean;
      roomKind?: 'squad' | 'custom';
      teamSize?: TeamSize;
      loadout: PlayerLoadout;
    }
  | {
      type: 'room:update_config';
      arenaId?: ArenaSelection;
      isPublic?: boolean;
      isRanked?: boolean;
      teamSize?: TeamSize;
    }
  | { type: 'room:join'; code: string; loadout: PlayerLoadout; preferredSide?: 'left' | 'right' }
  | { type: 'room:rejoin'; code: string; clientId: string }
  | { type: 'room:switch_side'; side: 'left' | 'right' }
  | { type: 'room:kick'; targetClientId: string }
  | { type: 'room:start_match'; fillBots?: boolean }
  | { type: 'room:leave' }
  | { type: 'room:fill_bot' }
  | { type: 'match:ready'; roomCode: string }
  | {
      type: 'invite:send';
      targetClientId?: string;
      targetUid?: string;
      targetNick?: string;
      targetSide?: 'left' | 'right';
      preferredRoomKind?: 'squad' | 'custom';
    }
  | {
      type: 'invite:respond';
      inviteId: string;
      accept: boolean;
      loadout?: PlayerLoadout;
    }
  | { type: 'lobby:refresh' }
  | {
      type: 'queue:join';
      arenaId: ArenaSelection;
      loadout: PlayerLoadout;
      isRanked?: boolean;
      teamSize?: TeamSize;
    }
  | { type: 'queue:leave' }
  | {
      type: 'aim:update';
      slotId?: string;
      active: boolean;
      angleDeg: number;
      powerPct: number;
      posX?: number;
      energy?: number;
      powers?: ActiveBattlePowers;
      instantPower?: 'shield' | 'invisible';
    }
  | {
      type: 'shot:fire';
      slotId?: string;
      angleDeg: number;
      powerPct: number;
      powers?: ActiveBattlePowers;
    }
  | {
      type: 'turn:resolved';
      shotSeq: number;
      leftHp: number;
      rightHp: number;
      hpBySlot?: Record<string, number>;
      deadSlots?: string[];
      dizzySlotId?: string | null;
      isFinishHim: boolean;
      nextTurn: 'left' | 'right';
      nextSlotId?: string;
      matchWinner: 'left' | 'right' | null;
      energyBySlot?: Record<string, number>;
      frozenBySlot?: Record<string, number>;
      shieldHpBySlot?: Record<string, number>;
      shieldTurnsBySlot?: Record<string, number>;
      shieldCooldownBySlot?: Record<string, number>;
      invisibleTurnsBySlot?: Record<string, number>;
      posXBySlot?: Record<string, number>;
      delayBySlot?: Record<string, number>;
      turnStolen?: boolean;
      timedOut?: boolean;
    }
  | { type: 'emote:send'; emote?: EmoteId; emojiId?: string; bubbleId?: string }
  | { type: 'match_chat:send'; text?: string; emojiId?: string; bubbleId?: string }
  | { type: 'chat:send'; text: string }
  | {
      type: 'chat:gacha_drop';
      rarity: 'legendary' | 'mythic' | 'gold' | 'diamond';
      itemType: 'weapon' | 'pet';
      itemName: string;
    }
  | { type: 'match:rematch' }
  | { type: 'ping' };

// Server -> Client messages
export type ServerWsMessage =
  | {
      type: 'welcome';
      clientId: string;
      onlineCount: number;
      queueCount: number;
      publicRooms: PublicRoomInfo[];
      onlinePlayers: OnlinePlayerInfo[];
      chatHistory?: GlobalChatMessage[];
      globalLeaderboardBots?: LiveRankedBotEntry[];
    }
  | {
      type: 'lobby:update';
      onlineCount: number;
      queueCount: number;
      publicRooms: PublicRoomInfo[];
      onlinePlayers: OnlinePlayerInfo[];
    }
  | {
      type: 'room:updated';
      room: ActiveRoomInfo | null;
    }
  | {
      type: 'invite:received';
      invite: PendingInviteInfo;
    }
  | {
      type: 'invite:sent';
      invite: OutgoingInviteInfo;
    }
  | {
      type: 'invite:cleared';
      inviteId: string;
      reason: 'accepted' | 'declined' | 'expired' | 'cancelled';
      message?: string;
    }
  | {
      type: 'queue:status';
      inQueue: boolean;
      isRanked?: boolean;
      teamSize?: TeamSize;
      queueCount: number;
      botFillSeconds?: number;
    }
  | {
      type: 'match:start';
      seed: MatchSeedConfig;
    }
  | {
      type: 'match:ready_state';
      state: MatchReadyState;
    }
  | {
      type: 'match:bot_fill';
      match: BotFillMatchConfig;
    }
  | {
      type: 'ranked:ban_status';
      ban: RankedBanInfo;
    }
  | {
      type: 'aim:remote';
      aim: RemoteAimPayload;
    }
  | {
      type: 'shot:broadcast';
      shot: ShotBroadcastPayload;
    }
  | {
      type: 'turn:sync';
      sync: TurnSyncPayload;
    }
  | {
      type: 'emote:broadcast';
      payload: EmoteBroadcastPayload;
    }
  | {
      type: 'match_chat:message';
      message: MatchChatMessage;
    }
  | {
      type: 'chat:message';
      message: GlobalChatMessage;
    }
  | {
      type: 'rematch:status';
      votes: number;
      needed: number;
      opponentVoted: boolean;
    }
  | {
      type: 'opponent:left';
      reason: string;
    }
  | {
      type: 'leaderboard:update';
      bots: LiveRankedBotEntry[];
      updatedAt: number;
    }
  | {
      type: 'error';
      message: string;
    }
  | { type: 'pong' };

export interface MatchReadyState {
  roomCode: string;
  readyClientIds: string[];
  disconnectedClientIds: string[];
  deadlineMs: number;
  started: boolean;
  abortedReason?: string;
}

export interface RankedBanInfo {
  banUntilMs: number;
  abandonCount: number;
  banMinutes: number;
}

export const EMOTE_LIST: Array<{ id: EmoteId; text: string }> = [
  { id: 'boa', text: 'Boa!' },
  { id: 'quase', text: 'Quase!' },
  { id: 'alvo', text: 'Na mosca!' },
  { id: 'gg', text: 'GG!' },
];
