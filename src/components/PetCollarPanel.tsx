import { Check, Crown, Lock, Sparkles } from './Icons';
import { memo, useEffect, useState } from 'react';
import {
  PET_MAP,
  PET_MASTERY_PENDANTS,
  PET_PENDANT_MAP,
  VIP_PENDANT_LETTERS,
  getEquippedPetPendantInfo,
  getNextPetPendantMilestone,
  isPetPendantUnlocked,
  sanitizePetPendantLetter,
} from '../game/data';
import { sound } from '../game/sound';
import { OwnedPetId, PetPendantId, PlayerProgress } from '../game/types';
import { PetPreview } from './CharacterAvatar';

interface PetCollarPanelProps {
  petId: OwnedPetId;
  progress?: PlayerProgress;
  owned: boolean;
  onSelectPetPendant?: (petId: OwnedPetId, pendant: PetPendantId) => void;
  onSelectPetPendantLetter?: (petId: OwnedPetId, letter: string) => void;
  onOpenVip?: () => void;
  compact?: boolean;
}

const PENDANT_SWATCH: Record<
  PetPendantId,
  { ring: string; dot: string; activeBg: string; badgeText: string }
> = {
  none: {
    ring: 'border-slate-500/45',
    dot: 'bg-slate-400',
    activeBg: 'bg-slate-700/45 border-slate-300/65 text-white',
    badgeText: 'text-slate-300',
  },
  bronze: {
    ring: 'border-amber-700/60',
    dot: 'bg-gradient-to-br from-amber-300 via-amber-600 to-amber-900',
    activeBg: 'bg-amber-900/35 border-amber-500/80 text-amber-100',
    badgeText: 'text-amber-300',
  },
  silver: {
    ring: 'border-slate-300/50',
    dot: 'bg-gradient-to-br from-white via-slate-300 to-slate-500',
    activeBg: 'bg-slate-400/20 border-slate-200/80 text-slate-100',
    badgeText: 'text-slate-200',
  },
  gold: {
    ring: 'border-yellow-400/60',
    dot: 'bg-gradient-to-br from-yellow-100 via-amber-400 to-amber-700',
    activeBg: 'bg-amber-500/22 border-yellow-300/85 text-amber-100',
    badgeText: 'text-yellow-300',
  },
  platinum: {
    ring: 'border-sky-300/60',
    dot: 'bg-gradient-to-br from-white via-sky-200 to-indigo-400',
    activeBg: 'bg-sky-400/20 border-sky-300/85 text-sky-100',
    badgeText: 'text-sky-200',
  },
  diamond: {
    ring: 'border-cyan-300/70',
    dot: 'bg-gradient-to-br from-white via-cyan-300 to-blue-500 shadow-[0_0_8px_rgba(103,232,249,0.85)]',
    activeBg: 'bg-cyan-500/22 border-cyan-300/90 text-cyan-50 shadow-[0_0_16px_rgba(34,211,238,0.2)]',
    badgeText: 'text-cyan-200',
  },
  vip_letter: {
    ring: 'border-fuchsia-400/65',
    dot: 'bg-gradient-to-br from-amber-200 via-fuchsia-400 to-purple-700',
    activeBg: 'bg-gradient-to-r from-amber-500/24 via-fuchsia-500/22 to-purple-500/24 border-amber-300/85 text-amber-100',
    badgeText: 'text-amber-200',
  },
};

export const PetCollarPanel = memo(function PetCollarPanel({
  petId,
  progress,
  owned,
  onSelectPetPendant,
  onSelectPetPendantLetter,
  onOpenVip,
  compact = false,
}: PetCollarPanelProps) {
  const petDef = PET_MAP[petId];
  const equippedInfo = getEquippedPetPendantInfo(progress, petId);
  const petMatches = progress?.petMatches?.[petId] ?? 0;
  const vipLevel = progress?.vipLevel ?? 0;
  const isVip = vipLevel >= 1;
  const nextMilestone = getNextPetPendantMilestone(petMatches);

  const [previewPendant, setPreviewPendant] = useState<PetPendantId>(equippedInfo.pendant);
  const [previewLetter, setPreviewLetter] = useState<string>(equippedInfo.letter);
  const [showVipLetters, setShowVipLetters] = useState<boolean>(
    equippedInfo.pendant === 'vip_letter'
  );

  useEffect(() => {
    setPreviewPendant(equippedInfo.pendant);
    setPreviewLetter(equippedInfo.letter);
    setShowVipLetters(equippedInfo.pendant === 'vip_letter');
  }, [petId, equippedInfo.pendant, equippedInfo.letter]);

  if (!petDef) return null;

  const progressPct = Math.min(100, Math.round((petMatches / 500) * 100));
  const previewDef = previewPendant !== 'none' ? PET_PENDANT_MAP[previewPendant] : null;
  const previewUnlocked = owned && isPetPendantUnlocked(previewPendant, petMatches, vipLevel);

  const handleSelectPendant = (id: PetPendantId) => {
    sound.playClick();
    setPreviewPendant(id);
    if (id === 'vip_letter') {
      setShowVipLetters(true);
    } else {
      setShowVipLetters(false);
    }
    if (owned && isPetPendantUnlocked(id, petMatches, vipLevel)) {
      onSelectPetPendant?.(petId, id);
    }
  };

  const handlePickLetter = (letter: string) => {
    const clean = sanitizePetPendantLetter(letter);
    sound.playClick();
    setPreviewLetter(clean);
    setPreviewPendant('vip_letter');
    if (owned && isVip) {
      onSelectPetPendantLetter?.(petId, clean);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#0d1c38] via-[#091429] to-[#071022] p-3 sm:p-3.5 shadow-[0_10px_28px_rgba(2,6,23,0.42)]">
      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-[170px_1fr]' : 'md:grid-cols-[205px_1fr]'} gap-3 items-start`}>
        {/* Left: Live Pet + Collar Preview & Match Milestone Bar */}
        <div className="flex flex-col gap-2">
          <div
            className="relative w-full h-28 sm:h-32 rounded-xl border border-sky-400/25 flex items-center justify-center overflow-hidden px-2"
            style={{
              background:
                petDef.movementType === 'flying'
                  ? 'radial-gradient(circle at 50% 45%, #312566 0%, #091326 80%)'
                  : 'radial-gradient(circle at 50% 45%, #164050 0%, #091326 80%)',
            }}
          >
            <PetPreview
              petId={petDef.id}
              pendant={previewPendant}
              pendantLetter={previewLetter}
              size={compact ? 94 : 108}
              wide
              animated
            />
            <div className="absolute top-1.5 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none">
              <span className="font-display text-[11px] font-extrabold text-white drop-shadow truncate">
                {petDef.name}
              </span>
              {previewPendant !== 'none' && (
                <span
                  className={`text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-slate-950/75 border ${
                    PENDANT_SWATCH[previewPendant].ring
                  } ${PENDANT_SWATCH[previewPendant].badgeText} shrink-0`}
                >
                  {previewPendant === 'vip_letter'
                    ? `VIP · ${previewLetter}`
                    : previewDef?.shortName ?? previewPendant}
                </span>
              )}
            </div>
          </div>

          {/* Match Progress towards 100 / 200 / 300 / 400 / 500 */}
          <div className="px-2.5 py-2 rounded-xl bg-[#071022]/90 border border-sky-400/18 space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[10.5px]">
              <span className="font-bold text-slate-300">Partidas com Pet</span>
              <span className="font-mono-num font-extrabold text-amber-300">
                {petMatches}
                <span className="text-slate-500">/500</span>
              </span>
            </div>
            <div className="relative h-2 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-cyan-300 transition-all duration-300"
                style={{ width: `${Math.max(petMatches > 0 ? 4 : 0, progressPct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono-num text-slate-400">
              <span>100</span>
              <span>200</span>
              <span>300</span>
              <span>400</span>
              <span>500</span>
            </div>
            <div className="text-[10px] text-slate-300 leading-snug">
              {nextMilestone ? (
                <>
                  Faltam{' '}
                  <strong className="text-amber-200 font-mono-num">
                    {nextMilestone.remaining}
                  </strong>{' '}
                  partidas para{' '}
                  <strong className="text-white">{nextMilestone.pendant.name}</strong>
                </>
              ) : (
                <span className="text-cyan-200 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  Todos os pingentes de maestria liberados!
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Collar Pendant Selector + VIP Custom Letter Grid */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div>
              <h4 className="font-display text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                Coleira &amp; Pingentes de Maestria
              </h4>
              <p className="text-[10.5px] text-slate-400 leading-tight mt-0.5">
                Todos os pets usam coleira. Jogue partidas com este pet para desbloquear pingentes exclusivos.
              </p>
            </div>
            {!owned && (
              <span className="text-[10px] font-bold text-amber-200 bg-amber-500/12 border border-amber-400/30 px-2 py-0.5 rounded-lg">
                Prévia · Adquira o pet para equipar
              </span>
            )}
          </div>

          {/* Pendant Options Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
            {/* Base Collar Only */}
            {(() => {
              const isSelected = previewPendant === 'none';
              const isEquipped = owned && equippedInfo.pendant === 'none';
              return (
                <button
                  type="button"
                  onClick={() => handleSelectPendant('none')}
                  className={`tab-btn-interactive p-2 rounded-xl border text-left transition flex flex-col justify-between gap-1 ${
                    isSelected
                      ? PENDANT_SWATCH.none.activeBg
                      : 'bg-[#071124]/85 border-sky-400/18 hover:border-sky-400/40 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`w-3 h-3 rounded-full shrink-0 ${PENDANT_SWATCH.none.dot}`} />
                    {isEquipped && <Check className="w-3 h-3 text-emerald-300 shrink-0" />}
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold leading-tight truncate">
                      Só Coleira
                    </div>
                    <div className="text-[9.5px] text-slate-400 leading-tight">Padrão</div>
                  </div>
                </button>
              );
            })()}

            {/* 5 Mastery Pendants (100 / 200 / 300 / 400 / 500 matches) */}
            {PET_MASTERY_PENDANTS.map((p) => {
              const unlocked = isPetPendantUnlocked(p.id, petMatches, vipLevel);
              const isSelected = previewPendant === p.id;
              const isEquipped = owned && equippedInfo.pendant === p.id;
              const sw = PENDANT_SWATCH[p.id];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPendant(p.id)}
                  className={`tab-btn-interactive p-2 rounded-xl border text-left transition flex flex-col justify-between gap-1 ${
                    isSelected
                      ? sw.activeBg
                      : unlocked
                      ? 'bg-[#071124]/90 border-sky-400/22 hover:border-amber-300/50 text-slate-100'
                      : 'bg-[#071020]/70 border-slate-700/60 hover:border-slate-500/70 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${sw.dot}`} />
                    {isEquipped ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold leading-tight truncate">
                      {p.id === 'diamond' ? 'Crav. Diamantes' : p.shortName}
                    </div>
                    <div
                      className={`text-[9.5px] font-mono-num leading-tight ${
                        unlocked ? sw.badgeText : 'text-slate-500'
                      }`}
                    >
                      {p.requiredMatches} partidas
                    </div>
                  </div>
                </button>
              );
            })}

            {/* VIP Custom Letter Pendant */}
            {(() => {
              const isSelected = previewPendant === 'vip_letter';
              const isEquipped = owned && equippedInfo.pendant === 'vip_letter';
              const sw = PENDANT_SWATCH.vip_letter;
              return (
                <button
                  type="button"
                  onClick={() => handleSelectPendant('vip_letter')}
                  className={`tab-btn-interactive p-2 rounded-xl border text-left transition flex flex-col justify-between gap-1 ${
                    isSelected
                      ? sw.activeBg
                      : isVip
                      ? 'bg-gradient-to-br from-amber-500/12 to-fuchsia-500/12 border-amber-400/40 hover:border-amber-300/75 text-amber-100'
                      : 'bg-[#0b1024]/85 border-fuchsia-400/28 hover:border-fuchsia-300/55 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950">
                      <Crown className="w-2.5 h-2.5" />
                      VIP
                    </span>
                    {isEquipped ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    ) : !isVip ? (
                      <Lock className="w-3 h-3 text-amber-300/80 shrink-0" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold leading-tight truncate">
                      Letra VIP ({previewLetter})
                    </div>
                    <div className="text-[9.5px] text-amber-200/85 leading-tight truncate">
                      Personalizado A–Z
                    </div>
                  </div>
                </button>
              );
            })()}
          </div>

          {/* Status Hint for Locked Mastery Preview */}
          {previewDef && previewPendant !== 'vip_letter' && !previewUnlocked && (
            <div className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-100 flex items-center justify-between gap-2">
              <span>
                <strong>{previewDef.name}:</strong>{' '}
                {owned
                  ? `jogue ${Math.max(
                      0,
                      previewDef.requiredMatches - petMatches
                    )} partidas a mais com ${petDef.name} (${petMatches}/${
                      previewDef.requiredMatches
                    }).`
                  : `libera com ${previewDef.requiredMatches} partidas jogadas com este pet.`}
              </span>
            </div>
          )}

          {/* VIP Custom Letter A–Z Picker */}
          {showVipLetters && (
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/12 via-fuchsia-500/10 to-purple-500/12 border border-amber-400/35 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-extrabold text-amber-200 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Pingente VIP Personalizado — Escolha a Letra</span>
                </div>
                {!isVip && onOpenVip && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenVip();
                    }}
                    className="tab-btn-interactive px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[10px] font-black uppercase"
                  >
                    Tornar-se VIP
                  </button>
                )}
              </div>

              {!isVip && (
                <p className="text-[10.5px] text-amber-100/85 leading-snug">
                  Recurso exclusivo para jogadores VIP 1+. Toque nas letras abaixo para pré-visualizar na coleira do pet!
                </p>
              )}

              <div className="grid grid-cols-9 sm:grid-cols-13 gap-1">
                {VIP_PENDANT_LETTERS.map((letter) => {
                  const active = previewLetter === letter && previewPendant === 'vip_letter';
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handlePickLetter(letter)}
                      className={`h-7 rounded-lg font-display text-xs font-black transition flex items-center justify-center border ${
                        active
                          ? 'bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-500 text-slate-950 border-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                          : 'bg-[#071124]/90 border-sky-400/20 hover:border-amber-300/60 text-slate-200 hover:text-white'
                      }`}
                      aria-label={`Escolher letra ${letter}`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
