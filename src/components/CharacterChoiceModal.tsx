import { Check, Lock, X } from './Icons';
import { useState } from 'react';
import { CHARACTERS, CHARACTER_MAP } from '../game/data';
import { sound } from '../game/sound';
import { CHARACTER_CHANGE_COST_W } from '../game/storage';
import { CharacterId, WeaponKind } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { WDiamondIcon } from './CurrencyBadges';
import { ProfileHeroIcon } from './GameIcons';

interface InitialCharacterModalProps {
  open: boolean;
  currentCharacter: CharacterId;
  weaponKind: WeaponKind;
  onConfirmInitial: (id: CharacterId) => void;
}

export function InitialCharacterModal({
  open,
  currentCharacter,
  weaponKind,
  onConfirmInitial,
}: InitialCharacterModalProps) {
  const [picked, setPicked] = useState<CharacterId>(currentCharacter);

  if (!open) return null;

  return (
    <div
      className="rpg-modal-backdrop z-[80] flex items-center justify-center bg-[#030712]/88 backdrop-blur-md p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Escolha seu Personagem Inicial"
    >
      <div className="rpg-modal-shell tab-panel-enter w-full max-w-lg text-slate-100 rounded-2xl">
        <div className="rpg-modal-header px-5 py-4 flex items-center gap-3">
          <div className="rpg-header-icon w-10 h-10 rounded-xl bg-sky-500/18 border border-sky-400/35 flex items-center justify-center shrink-0">
            <ProfileHeroIcon size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight">
              Escolha seu Personagem
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              1ª escolha gratuita · trocas futuras custam {CHARACTER_CHANGE_COST_W} Moedas W
            </p>
          </div>
        </div>

        <div className="rpg-modal-body p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {CHARACTERS.map((char) => {
              const selected = picked === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setPicked(char.id);
                  }}
                  className={`tab-btn-interactive rpg-tile rounded-2xl p-3.5 flex flex-col items-center text-center gap-2.5 relative ${
                    selected
                      ? '!border-sky-400 !bg-sky-500/18 ring-2 ring-sky-400/30 shadow-[0_10px_28px_rgba(56,189,248,0.2)]'
                      : 'hover:!border-sky-400/40'
                  }`}
                >
                  {selected && (
                    <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                  <div className="w-24 h-24 rounded-2xl bg-[#071124] border border-sky-400/20 flex items-center justify-center overflow-hidden">
                    <CharacterAvatar
                      characterId={char.id}
                      weaponKind={weaponKind}
                      size={90}
                      animated
                    />
                  </div>
                  <div>
                    <div className="font-display text-base font-extrabold text-white">
                      {char.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                      {char.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playCoin();
              onConfirmInitial(picked);
            }}
            className="tab-btn-interactive w-full min-h-[46px] rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Confirmar {CHARACTER_MAP[picked].name} (Grátis)
          </button>
        </div>
      </div>
    </div>
  );
}

interface PaidCharacterChangeModalProps {
  targetCharacter: CharacterId | null;
  wDiamonds: number;
  weaponKind: WeaponKind;
  onCancel: () => void;
  onConfirmPaid: (id: CharacterId) => void;
  onOpenShopW: () => void;
}

export function PaidCharacterChangeModal({
  targetCharacter,
  wDiamonds,
  weaponKind,
  onCancel,
  onConfirmPaid,
  onOpenShopW,
}: PaidCharacterChangeModalProps) {
  if (!targetCharacter) return null;
  const charDef = CHARACTER_MAP[targetCharacter];
  const canAfford = wDiamonds >= CHARACTER_CHANGE_COST_W;

  return (
    <div
      className="rpg-modal-backdrop z-[80] flex items-center justify-center bg-[#030712]/82 backdrop-blur-md p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Alterar Personagem com Moeda W"
      onClick={onCancel}
    >
      <div
        className="rpg-modal-shell tab-panel-enter w-full max-w-md text-slate-100 rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rpg-modal-header px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/18 border border-sky-400/35 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white truncate">
                Alterar Personagem
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                A troca gratuita inicial já foi utilizada
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="rpg-header-close tab-btn-interactive min-h-[36px] min-w-[36px] rounded-xl bg-[#0e1c36] hover:bg-[#172b4f] border border-sky-400/20 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Cancelar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rpg-modal-body p-4 sm:p-5 space-y-4">
          <div className="rpg-tile p-3.5 rounded-2xl flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-xl bg-[#071124] border border-sky-400/25 flex items-center justify-center shrink-0 overflow-hidden">
              <CharacterAvatar
                characterId={charDef.id}
                weaponKind={weaponKind}
                size={60}
                animated
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-base font-extrabold text-white">
                Trocar para {charDef.name}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Custo da troca:{' '}
                <span className="inline-flex items-center gap-1 font-mono-num font-bold text-sky-300">
                  <WDiamondIcon size={14} /> {CHARACTER_CHANGE_COST_W} W
                </span>
              </div>
              <div className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                Seu saldo atual:{' '}
                <strong className={canAfford ? 'text-emerald-300' : 'text-rose-300'}>
                  {wDiamonds} W
                </strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onCancel();
              }}
              className="tab-btn-interactive flex-1 min-h-[42px] px-3 rounded-xl bg-[#0e1c36] hover:bg-[#162a4f] border border-sky-400/20 text-slate-300 text-xs sm:text-sm font-bold"
            >
              Cancelar
            </button>

            {canAfford ? (
              <button
                type="button"
                onClick={() => {
                  sound.playCoin();
                  onConfirmPaid(charDef.id);
                }}
                className="tab-btn-interactive flex-1 min-h-[42px] px-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <WDiamondIcon size={15} />
                Trocar ({CHARACTER_CHANGE_COST_W} W)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onCancel();
                  onOpenShopW();
                }}
                className="tab-btn-interactive flex-1 min-h-[42px] px-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <WDiamondIcon size={15} />
                Recarregar W
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
