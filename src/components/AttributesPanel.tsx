import { ArrowUp, Check, Gem, Sparkles } from './Icons';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  DIAMOND_SKIN_BONUS_ATTRIBUTES,
  GOLD_SKIN_BONUS_ATTRIBUTES,
  MAX_ATTRIBUTE_LEVEL,
  PEARL_ALL4_W_PRICE,
  PEARL_PACK5_W_PRICE,
  PEARL_SINGLE_W_PRICE,
  formatAttributeBonusText,
  getPearlUpgradeCost,
  getTotalAttributePower,
  getWeaponSkinBonusAttributes,
} from '../game/attributes';
import { sound } from '../game/sound';
import {
  AttributePearls,
  CharacterAttributeId,
  CharacterAttributes,
  WeaponSkinId,
} from '../game/types';
import { WDiamondIcon } from './CurrencyBadges';
import { AttributePearlIcon, AttributesGemTabIcon } from './GameIcons';

interface AttributesPanelProps {
  attributes: CharacterAttributes;
  pearls: AttributePearls;
  wDiamonds: number;
  activeWeaponSkin?: WeaponSkinId;
  onUpgradeAttribute: (attrId: CharacterAttributeId) => void;
  onBuyPearl: (attrId: CharacterAttributeId | 'all4', qty: number, wCost: number) => void;
}

export function AttributesPanel({
  attributes,
  pearls,
  wDiamonds,
  activeWeaponSkin = 'default',
  onUpgradeAttribute,
  onBuyPearl,
}: AttributesPanelProps) {
  const totalPower = getTotalAttributePower(attributes);
  const maxPower = MAX_ATTRIBUTE_LEVEL * 4;
  const hasDiamondSkin = activeWeaponSkin === 'diamond';
  const hasGoldSkin = activeWeaponSkin === 'gold';
  const skinBonusAttrs = getWeaponSkinBonusAttributes(activeWeaponSkin);
  const canAffordAll4 = wDiamonds >= PEARL_ALL4_W_PRICE;

  return (
    <div key="attributes" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {/* Compact Header & All-4 Pearl Bundle */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#081328] border border-sky-400/20">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#071124] border border-amber-400/30 flex items-center justify-center shrink-0">
            <AttributesGemTabIcon size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                Atributos (Nv. 0–{MAX_ATTRIBUTE_LEVEL})
              </h3>
              <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                {totalPower}/{maxPower}
              </span>
            </div>
            {hasDiamondSkin ? (
              <div className="flex items-center gap-1 text-[10px] font-bold text-cyan-200 truncate">
                <Gem className="w-3 h-3 text-cyan-300 shrink-0" />
                <span>
                  Skin Diamante: +{DIAMOND_SKIN_BONUS_ATTRIBUTES.attack} Atq · +{DIAMOND_SKIN_BONUS_ATTRIBUTES.damage} Dano · +{DIAMOND_SKIN_BONUS_ATTRIBUTES.aim} Ener
                </span>
              </div>
            ) : hasGoldSkin ? (
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-200 truncate">
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                <span>
                  Skin Ouro: +{GOLD_SKIN_BONUS_ATTRIBUTES.attack} Atq · +{GOLD_SKIN_BONUS_ATTRIBUTES.damage} Dano · +{GOLD_SKIN_BONUS_ATTRIBUTES.aim} Ener
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 truncate">
                Ganhe pérolas em partidas Online/Ranqueadas ou compre com W.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={!canAffordAll4}
          onClick={() => {
            if (!canAffordAll4) return;
            sound.playCoin();
            onBuyPearl('all4', 1, PEARL_ALL4_W_PRICE);
          }}
          className={`tab-btn-interactive shrink-0 min-h-[36px] px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
            canAffordAll4
              ? 'bg-gradient-to-r from-sky-400 to-cyan-300 hover:from-sky-300 hover:to-cyan-200 text-slate-950 shadow-sm'
              : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed'
          }`}
          title="Recebe 1 Pérola Rubi, 1 Safira, 1 Âmbar e 1 Esmeralda"
        >
          <WDiamondIcon size={14} />
          <span>Kit 4 Pérolas · {PEARL_ALL4_W_PRICE} W</span>
        </button>
      </div>

      {/* Naturally Proportioned 2x2 / 4-Col Grid (Never Clips or Stretches!) */}
      <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 content-start">
          {CHARACTER_ATTRIBUTE_DEFS.map((def) => {
            const level = attributes[def.id] ?? 0;
            const ownedPearls = pearls[def.id] ?? 0;
            const isMax = level >= MAX_ATTRIBUTE_LEVEL;
            const pearlCost = getPearlUpgradeCost(level);
            const canUpgrade = !isMax && ownedPearls >= pearlCost;
            const skinBonus =
              def.id !== 'defense' ? skinBonusAttrs[def.id] : 0;
            const progressPct = Math.round((level / MAX_ATTRIBUTE_LEVEL) * 100);
            const canBuy1 = wDiamonds >= PEARL_SINGLE_W_PRICE;
            const canBuy5 = wDiamonds >= PEARL_PACK5_W_PRICE;

            return (
              <div
                key={def.id}
                className="rpg-tile p-3 rounded-2xl border flex flex-col justify-between gap-2.5"
                style={{
                  borderColor: isMax ? 'rgba(251, 191, 36, 0.55)' : undefined,
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl border ${def.borderClass} bg-[#071022] flex items-center justify-center shrink-0`}
                        style={{ boxShadow: `0 0 14px -6px ${def.glowHex}` }}
                      >
                        <AttributePearlIcon attributeId={def.id} size={22} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight truncate">
                          {def.name}
                        </h4>
                        <div className="font-mono-num text-[11px] font-bold text-slate-300">
                          Nv.{level}/{MAX_ATTRIBUTE_LEVEL}
                          {skinBonus > 0 && (
                            <span
                              className={`${hasDiamondSkin ? 'text-cyan-300' : 'text-amber-300'} ml-1`}
                            >
                              +{skinBonus}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`px-2 py-0.5 rounded-lg border ${def.borderClass} bg-[#071022] font-mono-num text-xs font-extrabold text-white shrink-0`}
                      title={`Você possui ${ownedPearls} ${def.pearlName}`}
                    >
                      {ownedPearls}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-[#060d1c] border border-white/10 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${def.barGradient} transition-transform origin-left duration-300`}
                        style={{
                          transform: `scaleX(${Math.max(level > 0 ? 0.04 : 0.015, progressPct / 100)})`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className={`font-mono-num font-bold truncate ${def.textClass}`}>
                        {formatAttributeBonusText(def.id, level, skinBonus)}
                      </span>
                      <span className="font-mono-num text-slate-400 shrink-0">
                        {isMax ? 'MAX' : `${ownedPearls}/${pearlCost}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Upgrade + Buy Pearl Controls */}
                <div className="space-y-1.5 pt-2 border-t border-sky-400/12">
                  {isMax ? (
                    <div className="w-full min-h-[36px] px-2 rounded-xl bg-amber-400/15 border border-amber-400/45 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      Máximo
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => {
                        if (!canUpgrade) return;
                        sound.playCoin();
                        onUpgradeAttribute(def.id);
                      }}
                      className={`tab-btn-interactive w-full min-h-[36px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 whitespace-nowrap ${
                        canUpgrade
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-sm'
                          : 'bg-slate-800/80 text-slate-400 border border-slate-700/60 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUp className="w-3.5 h-3.5 stroke-[2.6]" />
                      <span>Nv.{level + 1}</span>
                      <span className="inline-flex items-center gap-0.5 font-mono-num">
                        · {pearlCost}
                        <AttributePearlIcon attributeId={def.id} size={13} />
                      </span>
                    </button>
                  )}

                  {!isMax && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={!canBuy1}
                        onClick={() => {
                          if (!canBuy1) return;
                          sound.playCoin();
                          onBuyPearl(def.id, 1, PEARL_SINGLE_W_PRICE);
                        }}
                        className={`tab-btn-interactive min-h-[32px] px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center whitespace-nowrap font-mono-num ${
                          canBuy1
                            ? 'bg-[#0e1d38] hover:bg-[#172e57] border border-sky-400/35 text-sky-200'
                            : 'bg-slate-900/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                        }`}
                      >
                        +1 · {PEARL_SINGLE_W_PRICE}W
                      </button>

                      <button
                        type="button"
                        disabled={!canBuy5}
                        onClick={() => {
                          if (!canBuy5) return;
                          sound.playCoin();
                          onBuyPearl(def.id, 5, PEARL_PACK5_W_PRICE);
                        }}
                        className={`tab-btn-interactive min-h-[32px] px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center whitespace-nowrap font-mono-num ${
                          canBuy5
                            ? 'bg-[#0e1d38] hover:bg-[#172e57] border border-sky-400/35 text-sky-200'
                            : 'bg-slate-900/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                        }`}
                      >
                        +5 · {PEARL_PACK5_W_PRICE}W
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
