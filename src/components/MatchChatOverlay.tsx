import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Send, Smile, X } from './Icons';
import type { ChatBubbleId } from '../game/chatBubbles';
import {
  MATCH_EMOJI_LIST,
  type MatchEmojiCategory,
  QUICK_MATCH_PHRASES,
  ensureEmojiSpriteLoaded,
} from '../game/matchEmojis';
import type { MatchChatMessage } from '../game/multiplayerTypes';
import { ChatBubblePreview } from './ChatBubblePreview';
import { MatchEmojiSprite } from './MatchEmojiSprite';

interface MatchChatOverlayProps {
  messages: MatchChatMessage[];
  selectedBubbleId: ChatBubbleId;
  localSide: 'left' | 'right';
  onSendChat: (text: string, emojiId?: string) => void;
  onSendEmoji: (emojiId: string, text?: string) => void;
  disabled?: boolean;
}

const CATEGORY_TABS: Array<{ id: MatchEmojiCategory; label: string }> = [
  { id: 'faces', label: 'Rostos' },
  { id: 'reactions', label: 'Reações' },
  { id: 'hands', label: 'Gestos' },
];

export const MatchChatOverlay: React.FC<MatchChatOverlayProps> = ({
  messages,
  selectedBubbleId,
  localSide,
  onSendChat,
  onSendEmoji,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'emojis' | 'chat'>('emojis');
  const [emojiCategory, setEmojiCategory] = useState<MatchEmojiCategory>('faces');
  const [draft, setDraft] = useState('');
  const [attachedEmoji, setAttachedEmoji] = useState<string | null>(null);
  const [showInlinePicker, setShowInlinePicker] = useState(false);
  const [unread, setUnread] = useState(0);
  const prevCountRef = useRef(messages.length);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    ensureEmojiSpriteLoaded();
  }, []);

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      if (!open || tab !== 'chat') {
        setUnread((u) => Math.min(99, u + (messages.length - prevCountRef.current)));
      }
    }
    prevCountRef.current = messages.length;
  }, [messages.length, open, tab]);

  useEffect(() => {
    if (open && tab === 'chat') {
      setUnread(0);
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [open, tab, messages.length]);

  const filteredEmojis = useMemo(
    () => MATCH_EMOJI_LIST.filter((e) => e.category === emojiCategory),
    [emojiCategory]
  );

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && tab === 'chat') setUnread(0);
      return next;
    });
  };

  const handleSubmitChat = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (disabled) return;
    const cleaned = draft.trim().slice(0, 80);
    if (!cleaned && !attachedEmoji) return;
    onSendChat(cleaned, attachedEmoji ?? undefined);
    setDraft('');
    setAttachedEmoji(null);
    setShowInlinePicker(false);
  };

  const handleQuickEmoji = (emojiId: string) => {
    if (disabled) return;
    onSendEmoji(emojiId);
    setOpen(false);
  };

  const handleQuickPhrase = (text: string, emojiId?: string) => {
    if (disabled) return;
    onSendChat(text, emojiId);
    setOpen(false);
  };

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      {/* Transparent click-outside backdrop so tapping arena closes panel */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-transparent"
          onPointerDown={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
        />
      )}

      {/* Popover Panel pinned safely inside viewport on both mobile landscape & portrait */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat e Emojis da Partida"
          className="fixed right-2 sm:right-4 bottom-[126px] sm:bottom-[136px] z-40 flex flex-col w-[min(350px,calc(100vw-16px))] max-h-[calc(100dvh-136px)] sm:max-h-[min(420px,calc(100dvh-152px))] min-h-[210px] rounded-2xl border border-white/22 bg-slate-950/94 backdrop-blur-md shadow-[0_18px_48px_rgba(0,0,0,0.65)] overflow-hidden text-white select-auto"
          onPointerDown={stopBubble}
          onPointerMove={stopBubble}
          onMouseDown={stopBubble}
          onTouchStart={stopBubble}
          onTouchMove={stopBubble}
          onWheel={stopBubble}
          onKeyDown={stopBubble}
        >
          {/* Fixed Header: Tabs + Close button (ALWAYS visible, never clipped) */}
          <div className="shrink-0 flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-white/12 bg-white/6">
            <div className="flex items-center gap-1 rounded-xl bg-slate-900/90 p-0.5">
              <button
                type="button"
                onClick={() => setTab('emojis')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-wide transition cursor-pointer ${
                  tab === 'emojis'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                Emojis
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('chat');
                  setUnread(0);
                }}
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-wide transition cursor-pointer ${
                  tab === 'chat'
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Chat
                {unread > 0 && tab !== 'chat' && (
                  <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                    {unread}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar chat e emojis"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/15 hover:text-white active:scale-90 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {tab === 'emojis' ? (
            <div className="flex-1 min-h-0 flex flex-col">
              {/* Fixed category selector */}
              <div className="shrink-0 flex items-center gap-1 px-2.5 pt-2 pb-1.5 bg-slate-950/60 border-b border-white/8">
                {CATEGORY_TABS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setEmojiCategory(c.id)}
                    className={`flex-1 rounded-lg py-1 text-[10px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                      emojiCategory === c.id
                        ? 'bg-white/18 text-amber-300 border border-amber-300/45'
                        : 'bg-white/5 text-slate-400 border border-transparent hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Scrollable body (emojis + quick phrases) with touch-pan-y for Android Chrome */}
              <div
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y apk-thin-scroll p-2.5 space-y-2.5"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                <div className="grid grid-cols-6 gap-1.5">
                  {filteredEmojis.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleQuickEmoji(em.id)}
                      title={em.label}
                      className="group flex aspect-square items-center justify-center rounded-xl bg-white/7 hover:bg-white/18 border border-white/10 hover:border-amber-300/55 active:scale-90 transition cursor-pointer disabled:opacity-40"
                    >
                      <MatchEmojiSprite
                        emojiId={em.id}
                        size={30}
                        className="transition-transform group-hover:scale-110"
                      />
                    </button>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-2">
                  <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                    Frases Rápidas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_MATCH_PHRASES.map((phrase) => (
                      <button
                        key={phrase.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleQuickPhrase(phrase.text, phrase.emojiId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-amber-400/20 border border-white/14 hover:border-amber-300/50 px-2 py-1 text-[11px] font-extrabold text-white transition active:scale-95 cursor-pointer disabled:opacity-40"
                      >
                        {phrase.emojiId && <MatchEmojiSprite emojiId={phrase.emojiId} size={15} />}
                        <span>{phrase.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col">
              {/* Scrollable Messages feed */}
              <div
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y apk-thin-scroll px-2.5 py-2 space-y-2"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                {messages.length === 0 ? (
                  <div className="h-full min-h-[72px] flex flex-col items-center justify-center text-center px-3 text-slate-400">
                    <MessageCircle className="w-6 h-6 opacity-40 mb-1" />
                    <p className="text-[11px] font-bold">
                      Envie uma mensagem ou emoji no seu balão flutuante!
                    </p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = m.side === localSide;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[9px] font-extrabold uppercase tracking-wide text-slate-400 mb-0.5 px-1">
                          {m.nick}
                        </span>
                        <ChatBubblePreview
                          bubbleId={m.bubbleId}
                          text={m.text}
                          emojiId={m.emojiId}
                          compact
                          animated={false}
                        />
                      </div>
                    );
                  })
                )}
                <div ref={feedEndRef} />
              </div>

              {/* Optional inline emoji picker (scrollable) */}
              {showInlinePicker && (
                <div
                  className="shrink-0 border-t border-white/10 bg-slate-900/95 px-2 py-1.5 grid grid-cols-7 gap-1 max-h-[82px] overflow-y-auto overscroll-contain touch-pan-y apk-thin-scroll"
                  style={{ WebkitOverflowScrolling: 'touch' }}
                >
                  {MATCH_EMOJI_LIST.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setAttachedEmoji(em.id);
                        setShowInlinePicker(false);
                        inputRef.current?.focus();
                      }}
                      title={em.label}
                      className={`flex aspect-square items-center justify-center rounded-lg transition cursor-pointer ${
                        attachedEmoji === em.id
                          ? 'bg-amber-400/25 ring-1 ring-amber-300'
                          : 'hover:bg-white/12'
                      }`}
                    >
                      <MatchEmojiSprite emojiId={em.id} size={22} />
                    </button>
                  ))}
                </div>
              )}

              {/* Fixed Input bar */}
              <form
                onSubmit={handleSubmitChat}
                className="shrink-0 border-t border-white/10 bg-slate-900/85 px-2 py-1.5 flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setShowInlinePicker((p) => !p)}
                  title="Anexar emoji"
                  className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                    attachedEmoji || showInlinePicker
                      ? 'bg-amber-400/20 border-amber-300/60 text-amber-300'
                      : 'bg-white/8 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {attachedEmoji ? (
                    <MatchEmojiSprite emojiId={attachedEmoji} size={20} />
                  ) : (
                    <Smile className="w-4 h-4" />
                  )}
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  maxLength={80}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  className="h-8 min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-950/90 px-2.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={disabled || (!draft.trim() && !attachedEmoji)}
                  aria-label="Enviar mensagem"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-400 text-slate-950 hover:bg-sky-300 active:scale-90 transition cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* Compact active bubble hint */}
              <div className="shrink-0 px-2.5 pb-1.5 pt-0.5 flex items-center justify-between text-[9px] text-slate-400 bg-slate-900/85">
                <span className="font-bold">Balão equipado</span>
                <ChatBubblePreview
                  bubbleId={selectedBubbleId}
                  text="Prévia"
                  compact
                  animated={false}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Compact toggle button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleToggle();
        }}
        className="relative z-40 inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-slate-950/84 hover:bg-slate-900/95 px-2.5 py-2 text-[11px] font-black uppercase tracking-wide text-white shadow-[0_6px_18px_rgba(0,0,0,0.4)] backdrop-blur-md active:scale-95 transition cursor-pointer"
        title="Chat e Emojis da Partida"
      >
        <Smile className="w-4 h-4 text-amber-300" />
        <MessageCircle className="w-4 h-4 text-sky-300" />
        <span className="hidden sm:inline">Chat</span>
        {unread > 0 && !open && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white shadow-sm">
            {unread}
          </span>
        )}
      </button>
    </>
  );
};
