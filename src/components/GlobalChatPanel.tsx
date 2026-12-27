import { ChevronDown, ChevronUp, Crown, Eye, Flag, Gem, MessageSquare, Send, Sparkles, Trophy } from './Icons';
import { FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildVirtualBotPublicProfile,
  getLiveRankedBotByNick,
  isKnownVirtualBotNick,
} from '../game/botProfiles';
import { isPlayerBlocked } from '../game/friends';
import { ConnectionState } from '../game/multiplayer';
import { GlobalChatMessage } from '../game/multiplayerTypes';
import { sound } from '../game/sound';
import { BlockedUserEntry, PublicPlayerProfile } from '../game/types';
import { VipBadge } from './CurrencyBadges';
import { LevelBadge } from './LevelBadge';
import { RankBadge } from './RankBadge';

interface GlobalChatPanelProps {
  messages: GlobalChatMessage[];
  onlineCount: number;
  connectionState: ConnectionState;
  myClientId: string;
  blockedUsers?: BlockedUserEntry[];
  fullHeight?: boolean;
  onSendMessage: (text: string) => void;
  onInspectPlayer?: (profile: PublicPlayerProfile) => void;
  onReportChatAuthor?: (msg: GlobalChatMessage) => void;
}

function formatChatTime(ts: number): string {
  try {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

interface ChatMessageRowProps {
  msg: GlobalChatMessage;
  isMine: boolean;
  onInspect: (msg: GlobalChatMessage) => void;
  onReport?: (msg: GlobalChatMessage) => void;
}

const ChatMessageRow = memo(function ChatMessageRow({
  msg,
  isMine,
  onInspect,
  onReport,
}: ChatMessageRowProps) {
  const isDiamondDrop = msg.announcementKind === 'weapon_diamond';
  const isGoldDrop = msg.announcementKind === 'weapon_gold';
  const isMythicDrop = msg.announcementKind === 'gacha_mythic';
  const isLegendaryDrop = msg.announcementKind === 'gacha_legendary';
  const isRareDrop = isDiamondDrop || isGoldDrop || isMythicDrop || isLegendaryDrop;
  const formattedTime = useMemo(() => formatChatTime(msg.timestamp), [msg.timestamp]);
  const liveBot =
    msg.isBotAnnouncement || msg.clientId.startsWith('bot_feed_') || msg.uid?.startsWith('bot_')
      ? getLiveRankedBotByNick(msg.nick)
      : null;
  const displayRankPoints = liveBot ? liveBot.rankPoints : msg.rankPoints;
  const displayLevel = liveBot ? liveBot.level : msg.level;
  const displayVipLevel = liveBot ? liveBot.vipLevel : msg.vipLevel;

  if (isRareDrop) {
    return (
      <button
        type="button"
        onClick={() => onInspect(msg)}
        title={`Ver perfil completo de ${msg.nick}`}
        className={`chat-msg-row w-full text-left rounded-xl px-3 py-2 text-xs border shadow-sm cursor-pointer transition-colors hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-sky-300 ${
          isDiamondDrop
            ? 'bg-gradient-to-r from-cyan-500/24 via-sky-400/20 to-indigo-500/24 border-cyan-300/65'
            : isGoldDrop
            ? 'bg-gradient-to-r from-yellow-500/24 via-amber-400/18 to-yellow-600/20 border-yellow-300/60'
            : isMythicDrop
            ? 'bg-gradient-to-r from-rose-500/20 via-fuchsia-500/20 to-amber-500/18 border-rose-400/55'
            : 'bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-orange-500/15 border-amber-400/55'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0 ${
                isDiamondDrop
                  ? 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 text-slate-950'
                  : isGoldDrop
                  ? 'bg-gradient-to-r from-yellow-300 via-amber-200 to-amber-400 text-slate-950'
                  : isMythicDrop
                  ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white'
                  : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950'
              }`}
            >
              {isDiamondDrop ? (
                <Gem className="w-3 h-3" />
              ) : isGoldDrop ? (
                <Trophy className="w-3 h-3" />
              ) : isMythicDrop ? (
                <Crown className="w-3 h-3" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              {isDiamondDrop
                ? 'Diamante'
                : isGoldDrop
                ? 'Ouro 24k'
                : isMythicDrop
                ? 'Mítico'
                : 'Lendário'}
            </span>
            <span className="inline-flex items-center gap-1 min-w-0">
              <span className="font-extrabold text-white truncate max-w-[120px] sm:max-w-[165px]">
                {msg.nick}
              </span>
              {displayVipLevel > 0 && <VipBadge vipLevel={displayVipLevel} size="xs" />}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-white/75">
              <Eye className="w-3 h-3" />
              <span className="hidden sm:inline">Perfil</span>
            </span>
            <span className="text-[10px] font-mono-num text-slate-300/80">{formattedTime}</span>
          </div>
        </div>
        <p
          className={`font-bold leading-snug break-words ${
            isDiamondDrop
              ? 'text-cyan-100'
              : isGoldDrop
              ? 'text-yellow-100'
              : isMythicDrop
              ? 'text-rose-100'
              : 'text-amber-100'
          }`}
        >
          {msg.text}
        </p>
      </button>
    );
  }

  return (
    <div
      className={`chat-msg-row rounded-xl px-3 py-2 text-xs border ${
        isMine ? 'bg-sky-500/12 border-sky-400/28' : 'bg-[#0b1831]/90 border-sky-400/12'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-0.5">
        <button
          type="button"
          onClick={() => onInspect(msg)}
          className="inline-flex items-center gap-1.5 min-w-0 hover:opacity-85 text-left"
          title={`Ver perfil de ${msg.nick}`}
        >
          <RankBadge rankPoints={displayRankPoints} size={18} showTitle={false} />
          <LevelBadge level={displayLevel} size={18} />
          <span
            className={`font-bold truncate max-w-[130px] sm:max-w-[180px] ${
              isMine ? 'text-sky-300' : 'text-white'
            }`}
          >
            {msg.nick}
          </span>
          {displayVipLevel > 0 && <VipBadge vipLevel={displayVipLevel} size="xs" />}
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          {!isMine && onReport && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onReport(msg);
              }}
              className="p-1 rounded-md text-slate-500 hover:text-amber-300 hover:bg-amber-500/15 transition-colors"
              title={`Reportar ${msg.nick}`}
              aria-label={`Reportar ${msg.nick}`}
            >
              <Flag className="w-3 h-3" />
            </button>
          )}
          <span className="text-[10px] font-mono-num text-slate-500">{formattedTime}</span>
        </div>
      </div>
      <p className="text-slate-200 leading-snug break-words pl-0.5">{msg.text}</p>
    </div>
  );
});

export const GlobalChatPanel = memo(function GlobalChatPanel({
  messages,
  onlineCount,
  connectionState,
  myClientId,
  blockedUsers = [],
  fullHeight = false,
  onSendMessage,
  onInspectPlayer,
  onReportChatAuthor,
}: GlobalChatPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const [draft, setDraft] = useState('');
  const [unread, setUnread] = useState(0);
  const [cooldownHint, setCooldownHint] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const visibleMessages = useMemo(() => {
    const filtered =
      blockedUsers.length === 0
        ? messages
        : messages.filter(
            (m) =>
              m.clientId === myClientId ||
              !isPlayerBlocked(blockedUsers, {
                uid: m.uid,
                clientId: m.clientId,
                nick: m.nick,
              })
          );
    return filtered.length > 50 ? filtered.slice(-50) : filtered;
  }, [messages, myClientId, blockedUsers]);

  const lastSeenCountRef = useRef(visibleMessages.length);
  const lastSendTsRef = useRef(0);

  useEffect(() => {
    if (expanded || fullHeight) {
      setUnread(0);
      lastSeenCountRef.current = visibleMessages.length;
      const el = listRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    } else if (visibleMessages.length > lastSeenCountRef.current) {
      setUnread((prev) => prev + (visibleMessages.length - lastSeenCountRef.current));
      lastSeenCountRef.current = visibleMessages.length;
    }
  }, [visibleMessages.length, expanded, fullHeight]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim().slice(0, 140);
    if (!cleaned) return;
    const now = Date.now();
    if (now - lastSendTsRef.current < 1200) {
      setCooldownHint(true);
      window.setTimeout(() => setCooldownHint(false), 1200);
      return;
    }
    lastSendTsRef.current = now;
    sound.playClick();
    onSendMessage(cleaned);
    setDraft('');
  };

  const handleInspectMsgAuthor = useCallback(
    (msg: GlobalChatMessage) => {
      if (!onInspectPlayer) return;
      sound.playClick();

      const isVirtualBot =
        Boolean(msg.isBotAnnouncement) ||
        msg.clientId.startsWith('bot_feed_') ||
        Boolean(msg.uid?.startsWith('bot_')) ||
        isKnownVirtualBotNick(msg.nick);

      if (isVirtualBot) {
        const liveBot = getLiveRankedBotByNick(msg.nick);
        const botProfile = buildVirtualBotPublicProfile(msg.nick, Date.now(), {
          announcementKind: msg.announcementKind,
          announcementItemType: msg.announcementItemType,
          announcementItemName: msg.announcementItemName,
          selectedWeapon: msg.selectedWeapon,
          dropTimestamp: msg.timestamp,
          level: liveBot?.level ?? msg.level,
          rankPoints: liveBot?.rankPoints ?? msg.rankPoints,
          peakRankPoints: liveBot?.peakRankPoints ?? msg.peakRankPoints,
          championCount: liveBot?.championCount ?? msg.championCount,
          rankedWins: liveBot?.rankedWins ?? msg.rankedWins,
          rankedMatches: liveBot?.rankedMatches ?? msg.rankedMatches,
          vipLevel: liveBot?.vipLevel ?? msg.vipLevel,
          selectedCharacter: liveBot?.characterId ?? msg.selectedCharacter,
        });
        onInspectPlayer(botProfile);
        return;
      }

      onInspectPlayer({
        uid: msg.uid || `online_${msg.clientId}`,
        nick: msg.nick || 'Jogador',
        photoUrl: '',
        avatarId: 'avatar_01',
        level: Number.isFinite(msg.level) ? Math.max(1, Math.floor(msg.level)) : 1,
        xp: 0,
        rankPoints: Number.isFinite(msg.rankPoints) ? Math.max(0, Math.floor(msg.rankPoints)) : 0,
        peakRankPoints: Number.isFinite(msg.rankPoints) ? Math.max(0, Math.floor(msg.rankPoints)) : 0,
        vipLevel: Number.isFinite(msg.vipLevel) ? Math.max(0, Math.floor(msg.vipLevel)) : 0,
        selectedCharacter: msg.selectedCharacter ?? 'masculino',
        selectedWeapon: msg.selectedWeapon ?? 'knife',
        selectedWeaponSkin:
          msg.selectedWeaponSkin ??
          (msg.announcementKind === 'weapon_diamond'
            ? 'diamond'
            : msg.announcementKind === 'weapon_gold'
            ? 'gold'
            : 'default'),
        selectedDeathEffect: 'tombstone',
        selectedFrame: msg.selectedFrame ?? 'default',
        selectedProfileEffect: 'none',
        selectedTitle: msg.selectedTitle ?? '',
        selectedPet: msg.selectedPet ?? '',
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
      });
    },
    [onInspectPlayer]
  );

  const isExpanded = fullHeight || expanded;

  return (
    <section
      className={`rpg-panel rounded-2xl overflow-hidden ${
        fullHeight ? 'h-full flex flex-col min-h-0' : ''
      }`}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => {
          if (fullHeight) return;
          sound.playClick();
          setExpanded((v) => !v);
        }}
        className={`w-full px-3.5 py-2 flex items-center justify-between gap-2.5 bg-[#09162e]/90 transition-colors text-left shrink-0 ${
          fullHeight ? 'cursor-default' : 'hover:bg-[#0d1e3d]/90'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
            <MessageSquare className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-extrabold text-white truncate">
                Chat Global
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono-num text-emerald-300 shrink-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    connectionState === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {onlineCount} online
              </span>
              {!isExpanded && unread > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-sky-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                  +{unread}
                </span>
              )}
            </div>
          </div>
        </div>
        {!fullHeight && (
          <span className="text-slate-400 shrink-0">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-sky-400/14 flex flex-col flex-1 min-h-0">
          {/* Messages feed */}
          <div
            ref={listRef}
            className={`${
              fullHeight ? 'flex-1 min-h-0' : 'h-44 sm:h-48'
            } overflow-y-auto px-3 py-2 space-y-1.5 bg-[#060f21]/85`}
            style={{ contain: 'strict' }}
          >
            {visibleMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 px-4">
                <MessageSquare className="w-5 h-5 text-sky-400/40 mb-1.5" />
                Nenhuma mensagem ainda. Diga oi para a galera do Arremesso -W!
              </div>
            ) : (
              visibleMessages.map((msg) => (
                <ChatMessageRow
                  key={msg.id}
                  msg={msg}
                  isMine={msg.clientId === myClientId}
                  onInspect={handleInspectMsgAuthor}
                  onReport={onReportChatAuthor}
                />
              ))
            )}
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-[#081327] border-t border-sky-400/14 flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              maxLength={140}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                connectionState === 'connected'
                  ? 'Digite uma mensagem no chat global...'
                  : 'Conectando ao chat global...'
              }
              disabled={connectionState !== 'connected'}
              className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-[#050c1b] border border-sky-400/20 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-2 focus:outline-sky-400 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={connectionState !== 'connected' || !draft.trim()}
              className="tab-btn-interactive min-h-[38px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-45 disabled:pointer-events-none text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shrink-0"
              aria-label="Enviar mensagem"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </form>
          {cooldownHint && (
            <div className="px-3 pb-2 text-[11px] text-amber-300 bg-[#081327]">
              Aguarde 1 segundo para enviar outra mensagem.
            </div>
          )}
        </div>
      )}
    </section>
  );
});
