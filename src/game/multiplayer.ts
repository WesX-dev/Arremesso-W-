import {
  ActiveRoomInfo,
  BotFillMatchConfig,
  ClientWsMessage,
  EmoteBroadcastPayload,
  EmoteId,
  GlobalChatMessage,
  LiveRankedBotEntry,
  MatchChatMessage,
  MatchReadyState,
  MatchSeedConfig,
  OnlinePlayerInfo,
  OutgoingInviteInfo,
  PendingInviteInfo,
  PlayerLoadout,
  PublicRoomInfo,
  RankedBanInfo,
  RemoteAimPayload,
  ServerWsMessage,
  ShotBroadcastPayload,
  TurnSyncPayload,
} from './multiplayerTypes';
import { getWebSocketUrl } from './backendUrl';
import { recordBotRareDrop, syncLiveRankedBotsRegistry } from './botProfiles';
import { createInitialLiveRankedBots } from './globalLeaderboard';
import { formatRareDropChatBody } from './rareDrops';
import {
  ActiveBattlePowers,
  ArenaSelection,
  TeamSize,
} from './types';

export type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export interface MultiplayerSnapshot {
  clientId: string;
  connectionState: ConnectionState;
  onlineCount: number;
  queueCount: number;
  inQueue: boolean;
  isRankedQueue: boolean;
  queueTeamSize: TeamSize;
  botFillCountdown: number;
  publicRooms: PublicRoomInfo[];
  onlinePlayers: OnlinePlayerInfo[];
  activeRoom: ActiveRoomInfo | null;
  incomingInvite: PendingInviteInfo | null;
  outgoingInvites: OutgoingInviteInfo[];
  inviteNotice: string | null;
  activeMatch: MatchSeedConfig | null;
  matchReadyState: MatchReadyState | null;
  botFillMatch: BotFillMatchConfig | null;
  serverRankedBan: RankedBanInfo | null;
  rematchStatus: {
    votes: number;
    needed: number;
    opponentVoted: boolean;
    localVoted: boolean;
  };
  errorMessage: string | null;
  opponentLeftReason: string | null;
  chatMessages: GlobalChatMessage[];
}

type StateListener = (state: MultiplayerSnapshot) => void;
type AimListener = (aim: RemoteAimPayload) => void;
type ShotListener = (shot: ShotBroadcastPayload) => void;
type TurnSyncListener = (sync: TurnSyncPayload) => void;
type EmoteListener = (payload: EmoteBroadcastPayload) => void;
type MatchChatListener = (message: MatchChatMessage) => void;
type LeaderboardListener = (bots: LiveRankedBotEntry[], updatedAt: number) => void;

function getOrCreateClientId(): string {
  try {
    const existing = sessionStorage.getItem('arremesso_w_client_id');
    if (existing) return existing;
    const id = `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem('arremesso_w_client_id', id);
    return id;
  } catch {
    return `pl_${Math.random().toString(36).slice(2, 11)}`;
  }
}

class MultiplayerClient {
  private ws: WebSocket | null = null;
  private clientId: string = getOrCreateClientId();
  private lastLoadout: PlayerLoadout | null = null;
  private pendingQueue: ClientWsMessage[] = [];
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private countdownTimer: number | null = null;
  private noticeTimer: number | null = null;
  private reconnectAttempts = 0;
  private shouldStayConnected = false;
  private lastAimEmitMs = 0;
  private lifecycleBound = false;

  private stateListeners = new Set<StateListener>();
  private aimListeners = new Set<AimListener>();
  private shotListeners = new Set<ShotListener>();
  private turnSyncListeners = new Set<TurnSyncListener>();
  private emoteListeners = new Set<EmoteListener>();
  private matchChatListeners = new Set<MatchChatListener>();
  private leaderboardListeners = new Set<LeaderboardListener>();
  private globalLeaderboardBots: LiveRankedBotEntry[] = createInitialLiveRankedBots(Date.now());
  private globalLeaderboardUpdatedAt = Date.now();

  private state: MultiplayerSnapshot = {
    clientId: this.clientId,
    connectionState: 'disconnected',
    onlineCount: 1,
    queueCount: 0,
    inQueue: false,
    isRankedQueue: false,
    queueTeamSize: 1,
    botFillCountdown: 0,
    publicRooms: [],
    onlinePlayers: [],
    activeRoom: null,
    incomingInvite: null,
    outgoingInvites: [],
    inviteNotice: null,
    activeMatch: null,
    matchReadyState: null,
    botFillMatch: null,
    serverRankedBan: null,
    rematchStatus: { votes: 0, needed: 2, opponentVoted: false, localVoted: false },
    errorMessage: null,
    opponentLeftReason: null,
    chatMessages: [],
  };

  public getState(): MultiplayerSnapshot {
    return this.state;
  }

  public getClientId(): string {
    return this.clientId;
  }

  public subscribe(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public onRemoteAim(listener: AimListener): () => void {
    this.aimListeners.add(listener);
    return () => this.aimListeners.delete(listener);
  }

  public onShotBroadcast(listener: ShotListener): () => void {
    this.shotListeners.add(listener);
    return () => this.shotListeners.delete(listener);
  }

  public onTurnSync(listener: TurnSyncListener): () => void {
    this.turnSyncListeners.add(listener);
    return () => this.turnSyncListeners.delete(listener);
  }

  public onEmote(listener: EmoteListener): () => void {
    this.emoteListeners.add(listener);
    return () => this.emoteListeners.delete(listener);
  }

  public onMatchChat(listener: MatchChatListener): () => void {
    this.matchChatListeners.add(listener);
    return () => this.matchChatListeners.delete(listener);
  }

  public getGlobalLeaderboardBots(): { bots: LiveRankedBotEntry[]; updatedAt: number } {
    return {
      bots: this.globalLeaderboardBots,
      updatedAt: this.globalLeaderboardUpdatedAt,
    };
  }

  public subscribeLeaderboard(listener: LeaderboardListener): () => void {
    this.leaderboardListeners.add(listener);
    if (this.globalLeaderboardBots.length > 0) {
      listener(this.globalLeaderboardBots, this.globalLeaderboardUpdatedAt);
    }
    return () => this.leaderboardListeners.delete(listener);
  }

  private setState(patch: Partial<MultiplayerSnapshot>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of this.stateListeners) {
      listener(this.state);
    }
  }

  private showInviteNotice(message: string): void {
    if (this.noticeTimer !== null) {
      window.clearTimeout(this.noticeTimer);
    }
    this.setState({ inviteNotice: message });
    this.noticeTimer = window.setTimeout(() => {
      this.setState({ inviteNotice: null });
      this.noticeTimer = null;
    }, 3200);
  }

  private stopCountdown(): void {
    if (this.countdownTimer !== null) {
      window.clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  private startCountdown(seconds: number): void {
    this.stopCountdown();
    this.setState({ botFillCountdown: seconds });
    this.countdownTimer = window.setInterval(() => {
      const next = Math.max(0, this.state.botFillCountdown - 1);
      this.setState({ botFillCountdown: next });
      if (next <= 0) {
        this.stopCountdown();
      }
    }, 1000);
  }

  public clearError(): void {
    if (this.state.errorMessage) {
      this.setState({ errorMessage: null });
    }
  }

  public connect(loadout: PlayerLoadout): void {
    this.lastLoadout = loadout;
    this.shouldStayConnected = true;
    this.bindLifecycleListeners();

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({ type: 'hello', clientId: this.clientId, loadout });
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      return;
    }

    this.openSocket();
  }

  private bindLifecycleListeners(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const ensureAlive = () => {
      if (!this.shouldStayConnected) return;
      if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
        this.reconnectAttempts = 0;
        this.openSocket();
      } else if (this.ws.readyState === WebSocket.OPEN) {
        this.sendRaw({ type: 'ping' });
        this.sendRaw({ type: 'lobby:refresh' });
      }
    };

    window.addEventListener('online', ensureAlive);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        ensureAlive();
      }
    });
  }

  private openSocket(): void {
    if (typeof window === 'undefined') return;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    const url = getWebSocketUrl('/ws');
    this.setState({ connectionState: 'connecting', errorMessage: null });

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.setState({ connectionState: 'connected', errorMessage: null });

        if (this.lastLoadout) {
          this.sendRaw({
            type: 'hello',
            clientId: this.clientId,
            loadout: this.lastLoadout,
          });
        }

        const activeCode = this.state.activeMatch?.roomCode ?? this.state.activeRoom?.code;
        if (activeCode) {
          this.sendRaw({ type: 'room:rejoin', code: activeCode, clientId: this.clientId });
        }

        while (this.pendingQueue.length > 0) {
          const queued = this.pendingQueue.shift()!;
          this.sendRaw(queued);
        }

        if (this.pingTimer !== null) window.clearInterval(this.pingTimer);
        this.pingTimer = window.setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            this.sendRaw({ type: 'ping' });
          }
        }, 15000);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as ServerWsMessage;
          this.handleServerMessage(msg);
        } catch {
          // Ignore malformed payload
        }
      };

      ws.onclose = () => {
        if (this.pingTimer !== null) {
          window.clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        this.stopCountdown();
        this.ws = null;
        this.setState({
          connectionState: 'disconnected',
          inQueue: false,
          isRankedQueue: false,
          botFillCountdown: 0,
          incomingInvite: null,
          outgoingInvites: [],
        });

        if (this.shouldStayConnected) {
          this.reconnectAttempts += 1;
          const baseDelay = Math.min(25000, Math.round(1200 * Math.pow(1.7, this.reconnectAttempts)));
          const jitter = Math.floor(Math.random() * 600);
          this.reconnectTimer = window.setTimeout(() => {
            if (this.shouldStayConnected) this.openSocket();
          }, baseDelay + jitter);
        }
      };

      ws.onerror = () => {
        // onclose handles reconnection
      };
    } catch {
      this.setState({
        connectionState: 'disconnected',
        errorMessage: 'Não foi possível conectar ao servidor multiplayer.',
      });
    }
  }

  private handleServerMessage(msg: ServerWsMessage): void {
    switch (msg.type) {
      case 'welcome':
        if (Array.isArray(msg.globalLeaderboardBots) && msg.globalLeaderboardBots.length > 0) {
          this.globalLeaderboardBots = msg.globalLeaderboardBots;
          this.globalLeaderboardUpdatedAt = Date.now();
          syncLiveRankedBotsRegistry(this.globalLeaderboardBots);
          for (const fn of this.leaderboardListeners) {
            fn(this.globalLeaderboardBots, this.globalLeaderboardUpdatedAt);
          }
        }
        if (Array.isArray(msg.chatHistory)) {
          for (const hm of msg.chatHistory) {
            if (hm.isBotAnnouncement && hm.announcementKind && hm.announcementItemName) {
              recordBotRareDrop(hm.nick, {
                announcementKind: hm.announcementKind,
                announcementItemType: hm.announcementItemType === 'pet' ? 'pet' : 'weapon',
                announcementItemName: hm.announcementItemName,
                selectedWeapon: hm.selectedWeapon,
                timestamp: hm.timestamp || Date.now(),
              });
            }
          }
        }
        this.setState({
          clientId: msg.clientId || this.clientId,
          onlineCount: msg.onlineCount,
          queueCount: msg.queueCount,
          publicRooms: msg.publicRooms,
          onlinePlayers: msg.onlinePlayers ?? [],
          chatMessages: Array.isArray(msg.chatHistory)
            ? msg.chatHistory.slice(-60)
            : this.state.chatMessages,
        });
        return;

      case 'lobby:update':
        this.setState({
          onlineCount: msg.onlineCount,
          queueCount: msg.queueCount,
          publicRooms: msg.publicRooms,
          onlinePlayers: msg.onlinePlayers ?? [],
        });
        return;

      case 'room:updated':
        if (!msg.room) {
          this.stopCountdown();
          this.setState({
            activeRoom: null,
            inQueue: false,
            isRankedQueue: false,
            botFillCountdown: 0,
            outgoingInvites: [],
          });
        } else {
          this.setState({
            activeRoom: msg.room,
            inQueue: msg.room.inQueue,
            isRankedQueue: msg.room.inQueue && msg.room.isRanked,
            queueTeamSize: msg.room.teamSize,
            errorMessage: null,
            opponentLeftReason: null,
          });
          if (msg.room.inQueue && msg.room.botFillSeconds) {
            this.startCountdown(msg.room.botFillSeconds);
          } else if (!msg.room.inQueue) {
            this.stopCountdown();
            this.setState({ botFillCountdown: 0 });
          }
        }
        return;

      case 'invite:received':
        this.setState({ incomingInvite: msg.invite });
        return;

      case 'invite:sent':
        this.setState({
          outgoingInvites: [
            ...this.state.outgoingInvites.filter(
              (i) => i.targetClientId !== msg.invite.targetClientId
            ),
            msg.invite,
          ],
          errorMessage: null,
        });
        return;

      case 'invite:cleared': {
        const nextIncoming =
          this.state.incomingInvite?.inviteId === msg.inviteId
            ? null
            : this.state.incomingInvite;
        const nextOutgoing = this.state.outgoingInvites.filter(
          (i) => i.inviteId !== msg.inviteId
        );
        this.setState({
          incomingInvite: nextIncoming,
          outgoingInvites: nextOutgoing,
        });
        if (msg.message) {
          this.showInviteNotice(msg.message);
        }
        return;
      }

      case 'queue:status':
        this.setState({
          inQueue: msg.inQueue,
          isRankedQueue: Boolean(msg.inQueue && msg.isRanked),
          queueTeamSize: msg.teamSize ?? this.state.queueTeamSize,
          queueCount: msg.queueCount,
          errorMessage: null,
        });
        if (msg.inQueue && msg.botFillSeconds) {
          this.startCountdown(msg.botFillSeconds);
        } else if (!msg.inQueue) {
          this.stopCountdown();
          this.setState({ botFillCountdown: 0, isRankedQueue: false });
        }
        return;

      case 'match:start':
        this.stopCountdown();
        this.setState({
          activeRoom: null,
          incomingInvite: null,
          outgoingInvites: [],
          inQueue: false,
          isRankedQueue: false,
          botFillCountdown: 0,
          botFillMatch: null,
          activeMatch: msg.seed,
          matchReadyState: {
            roomCode: msg.seed.roomCode,
            readyClientIds: [],
            disconnectedClientIds: [],
            deadlineMs: Date.now() + 30_000,
            started: false,
          },
          opponentLeftReason: null,
          errorMessage: null,
          rematchStatus: { votes: 0, needed: 2, opponentVoted: false, localVoted: false },
        });
        return;

      case 'match:ready_state':
        this.setState({
          matchReadyState: msg.state,
          ...(msg.state.abortedReason
            ? {
                activeMatch: null,
                errorMessage: msg.state.abortedReason,
              }
            : {}),
        });
        return;

      case 'match:bot_fill':
        this.stopCountdown();
        this.setState({
          activeRoom: null,
          incomingInvite: null,
          outgoingInvites: [],
          inQueue: false,
          isRankedQueue: false,
          botFillCountdown: 0,
          activeMatch: null,
          matchReadyState: null,
          botFillMatch: msg.match,
          opponentLeftReason: null,
          errorMessage: null,
        });
        return;

      case 'ranked:ban_status':
        this.setState({
          serverRankedBan: msg.ban,
        });
        return;

      case 'aim:remote':
        for (const fn of this.aimListeners) fn(msg.aim);
        return;

      case 'shot:broadcast':
        for (const fn of this.shotListeners) fn(msg.shot);
        return;

      case 'turn:sync':
        for (const fn of this.turnSyncListeners) fn(msg.sync);
        return;

      case 'emote:broadcast':
        for (const fn of this.emoteListeners) fn(msg.payload);
        return;

      case 'match_chat:message':
        for (const fn of this.matchChatListeners) fn(msg.message);
        return;

      case 'chat:message': {
        const exists = this.state.chatMessages.some((m) => m.id === msg.message.id);
        if (exists) return;
        const incoming = msg.message;
        if (incoming.isBotAnnouncement && incoming.announcementKind && incoming.announcementItemName) {
          recordBotRareDrop(incoming.nick, {
            announcementKind: incoming.announcementKind,
            announcementItemType: incoming.announcementItemType === 'pet' ? 'pet' : 'weapon',
            announcementItemName: incoming.announcementItemName,
            selectedWeapon: incoming.selectedWeapon,
            timestamp: incoming.timestamp || Date.now(),
          });
        }
        this.setState({
          chatMessages: [...this.state.chatMessages, incoming].slice(-60),
        });
        return;
      }

      case 'rematch:status':
        this.setState({
          rematchStatus: {
            ...this.state.rematchStatus,
            votes: msg.votes,
            needed: msg.needed,
            opponentVoted: msg.opponentVoted,
          },
        });
        return;

      case 'opponent:left':
        this.setState({
          opponentLeftReason: msg.reason,
          activeRoom: null,
        });
        return;

      case 'leaderboard:update':
        if (Array.isArray(msg.bots)) {
          this.globalLeaderboardBots = msg.bots;
          this.globalLeaderboardUpdatedAt = msg.updatedAt || Date.now();
          syncLiveRankedBotsRegistry(this.globalLeaderboardBots);
          for (const fn of this.leaderboardListeners) {
            fn(this.globalLeaderboardBots, this.globalLeaderboardUpdatedAt);
          }
        }
        return;

      case 'error':
        this.setState({ errorMessage: msg.message });
        return;

      case 'pong':
        return;
    }
  }

  private sendRaw(msg: ClientWsMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private send(msg: ClientWsMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendRaw(msg);
    } else {
      this.pendingQueue.push(msg);
    }
  }

  public createRoom(
    arenaId: ArenaSelection,
    isPublic: boolean,
    loadout: PlayerLoadout,
    options?: {
      isRanked?: boolean;
      roomKind?: 'squad' | 'custom';
      teamSize?: TeamSize;
    }
  ): void {
    this.connect(loadout);
    this.setState({ errorMessage: null, opponentLeftReason: null, botFillMatch: null });
    this.send({
      type: 'room:create',
      arenaId,
      isPublic,
      isRanked: options?.isRanked ?? false,
      roomKind: options?.roomKind ?? 'squad',
      teamSize: options?.teamSize ?? 1,
      loadout,
    });
  }

  public updateRoomConfig(patch: {
    arenaId?: ArenaSelection;
    isPublic?: boolean;
    isRanked?: boolean;
    teamSize?: TeamSize;
  }): void {
    this.send({ type: 'room:update_config', ...patch });
  }

  public joinRoom(
    code: string,
    loadout: PlayerLoadout,
    preferredSide?: 'left' | 'right'
  ): void {
    this.connect(loadout);
    this.setState({ errorMessage: null, opponentLeftReason: null, botFillMatch: null });
    this.send({
      type: 'room:join',
      code: code.trim().toUpperCase(),
      loadout,
      preferredSide,
    });
  }

  public switchSide(side: 'left' | 'right'): void {
    this.send({ type: 'room:switch_side', side });
  }

  public kickMember(targetClientId: string): void {
    this.send({ type: 'room:kick', targetClientId });
  }

  public startRoomMatch(fillBots = true): void {
    this.send({ type: 'room:start_match', fillBots });
  }

  public requestLobbyRefresh(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendRaw({ type: 'lobby:refresh' });
    } else if (this.lastLoadout) {
      this.connect(this.lastLoadout);
    }
  }

  public sendInvite(
    target:
      | string
      | {
          targetClientId?: string;
          targetUid?: string;
          targetNick?: string;
          targetSide?: 'left' | 'right';
          preferredRoomKind?: 'squad' | 'custom';
        },
    targetSide?: 'left' | 'right'
  ): void {
    if (typeof target === 'string') {
      this.send({ type: 'invite:send', targetClientId: target, targetSide });
    } else {
      this.send({
        type: 'invite:send',
        targetClientId: target.targetClientId,
        targetUid: target.targetUid,
        targetNick: target.targetNick,
        targetSide: target.targetSide ?? targetSide,
        preferredRoomKind: target.preferredRoomKind,
      });
    }
  }

  public respondInvite(inviteId: string, accept: boolean, loadout?: PlayerLoadout): void {
    this.send({ type: 'invite:respond', inviteId, accept, loadout });
    this.setState({ incomingInvite: null });
  }

  public joinQueue(
    arenaId: ArenaSelection,
    loadout: PlayerLoadout,
    isRanked = false,
    teamSize: TeamSize = 1
  ): void {
    this.connect(loadout);
    this.setState({
      errorMessage: null,
      opponentLeftReason: null,
      botFillMatch: null,
      isRankedQueue: isRanked,
      queueTeamSize: teamSize,
    });
    this.send({ type: 'queue:join', arenaId, loadout, isRanked, teamSize });
  }

  public leaveQueue(): void {
    this.stopCountdown();
    this.send({ type: 'queue:leave' });
    this.setState({ inQueue: false, isRankedQueue: false, botFillCountdown: 0 });
  }

  public requestBotFill(): void {
    this.stopCountdown();
    this.send({ type: 'room:fill_bot' });
  }

  public leaveRoom(): void {
    this.stopCountdown();
    this.send({ type: 'room:leave' });
    this.setState({
      activeRoom: null,
      outgoingInvites: [],
      inQueue: false,
      isRankedQueue: false,
      botFillCountdown: 0,
      activeMatch: null,
      botFillMatch: null,
      opponentLeftReason: null,
      rematchStatus: { votes: 0, needed: 2, opponentVoted: false, localVoted: false },
    });
  }

  public emitAimUpdate(
    active: boolean,
    angleDeg: number,
    powerPct: number,
    slotId?: string,
    extra?: {
      posX?: number;
      energy?: number;
      powers?: ActiveBattlePowers;
      instantPower?: 'shield' | 'invisible';
    }
  ): void {
    const now = performance.now();
    const isContinuous = active || extra?.posX !== undefined;
    if (isContinuous && !extra?.powers && !extra?.instantPower && now - this.lastAimEmitMs < 65) return;
    this.lastAimEmitMs = now;
    this.sendRaw({
      type: 'aim:update',
      slotId,
      active,
      angleDeg,
      powerPct,
      posX: extra?.posX,
      energy: extra?.energy,
      powers: extra?.powers,
      instantPower: extra?.instantPower,
    });
  }

  public fireShot(
    angleDeg: number,
    powerPct: number,
    slotId?: string,
    powers?: ActiveBattlePowers
  ): void {
    this.sendRaw({ type: 'shot:fire', slotId, angleDeg, powerPct, powers });
  }

  public reportTurnResolved(payload: {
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
  }): void {
    this.sendRaw({ type: 'turn:resolved', ...payload });
  }

  public sendEmote(emote?: EmoteId, emojiId?: string, bubbleId?: string): void {
    this.sendRaw({ type: 'emote:send', emote, emojiId, bubbleId });
  }

  public sendMatchChat(text: string, emojiId?: string, bubbleId?: string): void {
    const cleaned = text.trim().slice(0, 80);
    if (!cleaned && !emojiId) return;
    this.sendRaw({ type: 'match_chat:send', text: cleaned, emojiId, bubbleId });
  }

  public sendGlobalChat(text: string): void {
    const cleaned = text.trim().slice(0, 140);
    if (!cleaned) return;
    this.send({ type: 'chat:send', text: cleaned });
  }

  public announceGachaDrop(
    rarity: 'legendary' | 'mythic' | 'gold' | 'diamond',
    itemType: 'weapon' | 'pet',
    itemName: string,
    fallbackLoadout?: PlayerLoadout
  ): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendRaw({
        type: 'chat:gacha_drop',
        rarity,
        itemType,
        itemName,
      });
    } else if (fallbackLoadout) {
      // Local fallback so the announcement still appears in chat & top ticker while offline/reconnecting
      const now = Date.now();
      const localMsg: GlobalChatMessage = {
        id: `drop_local_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        clientId: this.clientId,
        uid: fallbackLoadout.uid,
        nick: fallbackLoadout.nick,
        level: fallbackLoadout.level,
        rankPoints: fallbackLoadout.rankPoints,
        vipLevel: fallbackLoadout.vipLevel ?? 0,
        selectedCharacter: fallbackLoadout.characterId,
        selectedWeapon: fallbackLoadout.weaponKind,
        selectedWeaponSkin:
          rarity === 'diamond'
            ? 'diamond'
            : rarity === 'gold'
            ? 'gold'
            : fallbackLoadout.weaponSkin ?? 'default',
        selectedPet: fallbackLoadout.selectedPet ?? '',
        selectedFrame: fallbackLoadout.selectedFrame,
        selectedTitle: fallbackLoadout.selectedTitle,
        text: formatRareDropChatBody(rarity, itemType, itemName),
        timestamp: now,
        announcementKind:
          rarity === 'diamond'
            ? 'weapon_diamond'
            : rarity === 'gold'
            ? 'weapon_gold'
            : rarity === 'mythic'
            ? 'gacha_mythic'
            : 'gacha_legendary',
        announcementItemName: itemName,
        announcementItemType: itemType,
      };
      this.injectLocalChatMessage(localMsg);
    }
  }

  public injectLocalChatMessage(msg: GlobalChatMessage): void {
    const exists = this.state.chatMessages.some((m) => m.id === msg.id);
    if (exists) return;
    if (msg.isBotAnnouncement && msg.announcementKind && msg.announcementItemName) {
      recordBotRareDrop(msg.nick, {
        announcementKind: msg.announcementKind,
        announcementItemType: msg.announcementItemType === 'pet' ? 'pet' : 'weapon',
        announcementItemName: msg.announcementItemName,
        selectedWeapon: msg.selectedWeapon,
        timestamp: msg.timestamp || Date.now(),
      });
    }
    this.setState({
      chatMessages: [...this.state.chatMessages, msg].slice(-60),
    });
  }

  public sendMatchReady(roomCode: string): void {
    this.send({ type: 'match:ready', roomCode });
  }

  public clearMatchReadyState(): void {
    this.setState({ matchReadyState: null });
  }

  public voteRematch(): void {
    this.setState({
      rematchStatus: {
        ...this.state.rematchStatus,
        localVoted: true,
      },
    });
    this.sendRaw({ type: 'match:rematch' });
  }
}

export const multiplayer = new MultiplayerClient();
