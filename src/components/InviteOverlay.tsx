import { Check, Clock, Swords, Trophy, X } from './Icons';
import { useEffect, useRef, useState } from 'react';
import { ARENA_MAP, WEAPON_MAP } from '../game/data';
import { PendingInviteInfo } from '../game/multiplayerTypes';
import { sound } from '../game/sound';
import { CharacterAvatar } from './CharacterAvatar';
import { RankBadge } from './RankBadge';

interface InviteOverlayProps {
  invite: PendingInviteInfo | null;
  onAccept: (invite: PendingInviteInfo) => void;
  onDecline: (invite: PendingInviteInfo) => void;
}

export function InviteOverlay({ invite, onAccept, onDecline }: InviteOverlayProps) {
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const lastSoundInviteIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!invite) {
      setRemainingMs(0);
      return;
    }

    if (lastSoundInviteIdRef.current !== invite.inviteId) {
      lastSoundInviteIdRef.current = invite.inviteId;
      sound.playCoin();
    }

    const update = () => {
      const left = Math.max(0, invite.expiresAt - Date.now());
      setRemainingMs(left);
    };
    update();
    const id = window.setInterval(update, 100);
    return () => window.clearInterval(id);
  }, [invite]);

  if (!invite) return null;

  const totalMs = Math.max(1000, (invite.durationSec || 25) * 1000);
  const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));
  const progressRatio = Math.max(0, Math.min(1, remainingMs / totalMs));
  const weapon = WEAPON_MAP[invite.fromLoadout.weaponKind];
  const arena = ARENA_MAP[invite.arenaId];

  const modeLabel = invite.isRanked
    ? `Ranqueada ${invite.teamSize}x${invite.teamSize}`
    : invite.roomKind === 'custom'
    ? `Sala ${invite.teamSize}x${invite.teamSize}`
    : `Online ${invite.teamSize}x${invite.teamSize}`;

  return (
    <div
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-[370px] z-[60] pointer-events-auto"
      role="alertdialog"
      aria-live="assertive"
      aria-label={`Convite de ${invite.fromLoadout.nick}`}
    >
      <div className="bg-slate-950/95 text-white rounded-2xl border border-amber-400/50 shadow-2xl backdrop-blur-md overflow-hidden">
        {/* Ticking invite progress bar */}
        <div className="h-1.5 w-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-400 origin-left transition-transform duration-100 ease-linear"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              {invite.isRanked ? (
                <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : (
                <Swords className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
              Convite · {modeLabel}
            </span>
            <span className="font-mono-num font-extrabold text-amber-300 flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {secondsLeft}s
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-sky-100/10 border border-white/15 flex items-center justify-center shrink-0">
              <CharacterAvatar
                characterId={invite.fromLoadout.characterId}
                weaponKind={invite.fromLoadout.weaponKind}
                weaponSkin={invite.fromLoadout.weaponSkin}
                outfitId={invite.fromLoadout.selectedOutfit}
                outfitColor={invite.fromLoadout.selectedOutfitColor}
                wingsId={invite.fromLoadout.selectedWings}
                hairId={invite.fromLoadout.selectedHair}
                hairColor={invite.fromLoadout.selectedHairColor}
                eyesId={invite.fromLoadout.selectedEyes}
                mouthId={invite.fromLoadout.selectedMouth}
                earringId={invite.fromLoadout.selectedEarring}
                hatId={invite.fromLoadout.selectedHat}
                size={52}
                animated
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-bold text-white truncate">
                <RankBadge rankPoints={invite.fromLoadout.rankPoints} size={22} />
                <span className="truncate">{invite.fromLoadout.nick}</span>
              </div>
              <div className="text-xs text-slate-300 mt-0.5 truncate">
                {weapon.name} · {arena.name}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {invite.roomKind === 'custom'
                  ? invite.targetSide === 'right'
                    ? 'Chamou você para o Time B'
                    : 'Chamou você para o Time A'
                  : 'Chamou você para formar equipe'}
              </div>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onDecline(invite);
              }}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <X className="w-4 h-4" />
              Recusar
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playCoin();
                onAccept(invite);
              }}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Check className="w-4 h-4 stroke-[2.7]" />
              Aceitar ({secondsLeft}s)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
