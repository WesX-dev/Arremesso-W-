import { Check, X } from './Icons';
import { CHARACTERS, WEAPONS } from '../game/data';
import { sound } from '../game/sound';
import { CharacterId, WeaponKind } from '../game/types';
import { CharacterAvatar, WeaponPreview } from './CharacterAvatar';

interface RosterSheetProps {
  open: boolean;
  onClose: () => void;
  selectedCharacterId: CharacterId;
  selectedWeaponKind: WeaponKind;
  unlockedWeapons: WeaponKind[];
  onSelectCharacter: (id: CharacterId) => void;
  onSelectWeapon: (weapon: WeaponKind) => void;
}

export function RosterSheet({
  open,
  onClose,
  selectedCharacterId,
  selectedWeaponKind,
  unlockedWeapons,
  onSelectCharacter,
  onSelectWeapon,
}: RosterSheetProps) {
  if (!open) return null;

  const availableWeapons = WEAPONS.filter((w) => unlockedWeapons.includes(w.id));

  return (
    <div
      className="rpg-modal-backdrop z-50 flex items-end sm:items-center justify-center bg-[#030712]/78 backdrop-blur-md p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Configurar Jogador 2"
      onClick={onClose}
    >
      <div
        className="tab-panel-enter w-full sm:max-w-xl rpg-modal-shell text-slate-100 rounded-t-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rpg-handle-bar sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-sky-400/30" />
        </div>

        <div className="rpg-modal-header flex items-center justify-between gap-4 px-5 sm:px-6 py-4">
          <h2 className="font-display text-xl font-bold text-white">Configurar Jogador 2</h2>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="rpg-header-close tab-btn-interactive min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white border border-sky-400/15"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rpg-modal-body p-5 sm:p-6 space-y-5 pb-safe">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-300 mb-2.5">Personagem</h3>
            <div className="grid grid-cols-2 gap-3">
              {CHARACTERS.map((char) => {
                const active = selectedCharacterId === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onSelectCharacter(char.id);
                    }}
                    className={`tab-btn-interactive p-3 rounded-2xl border flex items-center gap-3 ${
                      active
                        ? 'border-sky-400 bg-sky-500/15'
                        : 'border-sky-400/15 bg-[#0f1d36] hover:bg-[#142646]'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl bg-[#071022] border border-sky-400/20 flex items-center justify-center shrink-0">
                      <CharacterAvatar
                        characterId={char.id}
                        weaponKind={selectedWeaponKind}
                        size={62}
                      />
                    </div>
                    <div className="text-left">
                      <div className="font-display font-bold text-white">{char.name}</div>
                      <div className="text-xs text-sky-300 font-semibold">
                        {active ? 'Ativo' : 'Escolher'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-sky-400/15">
            <h3 className="font-display text-sm font-bold text-slate-300 mb-2.5">
              Armas disponíveis ({availableWeapons.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availableWeapons.map((w) => {
                const active = selectedWeaponKind === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onSelectWeapon(w.id);
                    }}
                    className={`tab-btn-interactive min-h-[56px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                      active
                        ? 'border-sky-400 bg-sky-500/15'
                        : 'border-sky-400/15 bg-[#0f1d36] hover:bg-[#142646]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <WeaponPreview weaponKind={w.id} size={42} />
                      <div className="text-left min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{w.name}</div>
                        <div className="text-xs text-slate-400 font-mono-num">
                          Dano {w.damage} · {w.weightLabel}
                        </div>
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-sky-300 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
