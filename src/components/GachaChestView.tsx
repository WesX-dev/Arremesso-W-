import { Check, Info, Plus, Sparkles, X } from './Icons';
import { useState } from 'react';
import { formatBrl, KEY_RECHARGE_PACKAGES } from '../game/cosmetics';
import { PETS, WEAPONS } from '../game/data';
import {
  GACHA_CHESTS,
  GACHA_RARITIES,
  GachaChestId,
  GachaRollResult,
} from '../game/gacha';
import { sound } from '../game/sound';
import { OwnedPetId, PetId, WeaponKind } from '../game/types';
import { PetPreview, WeaponPreview } from './CharacterAvatar';
import { GoldCoinIcon, WDiamondIcon } from './CurrencyBadges';
import {
  BattleSwordsIcon,
  BoletoBarcodeIcon,
  CardPaymentIcon,
  DebitCardIcon,
  GachaChestTabIcon,
  GachaKeyIcon,
  PetCompanionIcon,
  PixPaymentIcon,
  WalletPayIcon,
} from './GameIcons';
import type { RealMoneyRechargeRequest } from './PaymentCheckoutModal';

interface GachaChestViewProps {
  gachaKeys: number;
  coins: number;
  wDiamonds: number;
  unlockedWeapons: WeaponKind[];
  selectedWeapon: WeaponKind;
  unlockedPets: OwnedPetId[];
  selectedPet: PetId;
  onOpenChest: (chestId: GachaChestId) => GachaRollResult | null;
  onEquipWeapon: (weapon: WeaponKind) => void;
  onEquipPet: (pet: PetId) => void;
  onBuyKeyPackage: (req: RealMoneyRechargeRequest) => void;
}

function ChestIllustration({
  chestId,
  shaking,
}: {
  chestId: GachaChestId;
  shaking: boolean;
}) {
  const isWeapons = chestId === 'weapons';
  const primary = isWeapons ? '#38bdf8' : '#34d399';
  const secondary = isWeapons ? '#6366f1' : '#0d9488';
  const lidTop = isWeapons ? '#1e3a8a' : '#065f46';
  const bodyColor = isWeapons ? '#0f2557' : '#064e3b';

  return (
    <div
      className={`relative w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border ${
        isWeapons
          ? 'bg-[radial-gradient(circle_at_50%_35%,_rgba(56,189,248,0.28),_#071022_78%)] border-sky-400/35'
          : 'bg-[radial-gradient(circle_at_50%_35%,_rgba(52,211,153,0.28),_#071022_78%)] border-emerald-400/35'
      } ${shaking ? 'animate-bounce' : ''}`}
    >
      <svg viewBox="0 0 64 64" width={48} height={48} aria-hidden="true">
        <defs>
          <linearGradient id={`chestGold_${chestId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={`chestGem_${chestId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="55" rx="22" ry="4.5" fill="rgba(2,6,23,0.65)" />
        <rect
          x="10"
          y="27"
          width="44"
          height="25"
          rx="5"
          fill={bodyColor}
          stroke={`url(#chestGold_${chestId})`}
          strokeWidth="3"
        />
        <path
          d="M9 28 C9 15 16 11 32 11 C48 11 55 15 55 28 Z"
          fill={lidTop}
          stroke={`url(#chestGold_${chestId})`}
          strokeWidth="3"
        />
        <rect x="17" y="13" width="5" height="39" rx="1.5" fill={`url(#chestGold_${chestId})`} />
        <rect x="42" y="13" width="5" height="39" rx="1.5" fill={`url(#chestGold_${chestId})`} />
        <rect
          x="25"
          y="24"
          width="14"
          height="14"
          rx="3.5"
          fill={`url(#chestGold_${chestId})`}
          stroke="#78350f"
          strokeWidth="1.5"
        />
        <polygon
          points="32,26.5 36.2,31 32,35.5 27.8,31"
          fill={`url(#chestGem_${chestId})`}
          stroke="#0f172a"
          strokeWidth="1.1"
        />
        <path
          d="M16 17 Q24 13.5 32 14"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-[#071022] border border-sky-400/35 flex items-center justify-center shadow-md">
        {isWeapons ? <BattleSwordsIcon size={13} /> : <PetCompanionIcon size={13} />}
      </span>
    </div>
  );
}

export function GachaChestView({
  gachaKeys,
  coins,
  wDiamonds,
  unlockedWeapons,
  selectedWeapon,
  unlockedPets,
  selectedPet,
  onOpenChest,
  onEquipWeapon,
  onEquipPet,
  onBuyKeyPackage,
}: GachaChestViewProps) {
  const [subTab, setSubTab] = useState<'chests' | 'keys'>('chests');
  const [openingChest, setOpeningChest] = useState<GachaChestId | null>(null);
  const [lastResult, setLastResult] = useState<GachaRollResult | null>(null);
  const [oddsModalChest, setOddsModalChest] = useState<GachaChestId | null>(null);

  const triggerOpen = (chestId: GachaChestId) => {
    if (openingChest) return;
    sound.playClick();
    setOpeningChest(chestId);
    setLastResult(null);

    window.setTimeout(() => {
      const res = onOpenChest(chestId);
      setOpeningChest(null);
      if (res) {
        if (
          res.isNewUnlock ||
          res.rarity === 'epic' ||
          res.rarity === 'legendary' ||
          res.rarity === 'mythic'
        ) {
          sound.playVictory();
        } else {
          sound.playCoin();
        }
        setLastResult(res);
      }
    }, 460);
  };

  const activeOddsChest = oddsModalChest
    ? GACHA_CHESTS.find((c) => c.id === oddsModalChest) ?? null
    : null;

  return (
    <div key="gacha" className="tab-panel-enter relative flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {/* Compact Top Gacha Wallet + 2-Tab Switcher */}
      <div className="shrink-0 px-3 py-2 rounded-2xl bg-[#0c1a34] border border-amber-400/28 flex flex-wrap items-center justify-between gap-2">
        <div className="rpg-tab-rail grid grid-cols-2 gap-1 p-0.5 rounded-xl">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSubTab('chests');
            }}
            className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'chests'
                ? 'bg-amber-400/25 text-amber-100 border border-amber-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <GachaChestTabIcon size={15} />
            Abrir Baús
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSubTab('keys');
            }}
            className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'keys'
                ? 'bg-amber-400 text-slate-950 border border-amber-300'
                : 'text-amber-300/90 hover:text-amber-100 border border-transparent'
            }`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Chaves
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
          <div className="px-2.5 py-1 rounded-xl bg-[#071022] border border-amber-400/40 flex items-center gap-1.5">
            <GachaKeyIcon size={15} />
            <span className="text-xs font-extrabold text-amber-300">{gachaKeys}</span>
          </div>
          <div className="hidden xs:flex px-2.5 py-1 rounded-xl bg-[#071022] border border-amber-400/20 items-center gap-1">
            <GoldCoinIcon size={13} />
            <span className="text-xs font-extrabold text-amber-200">
              {coins.toLocaleString('pt-BR')}
            </span>
          </div>
          <div className="hidden sm:flex px-2.5 py-1 rounded-xl bg-[#071022] border border-sky-400/25 items-center gap-1">
            <WDiamondIcon size={13} />
            <span className="text-xs font-extrabold text-sky-300">
              {wDiamonds.toLocaleString('pt-BR')} W
            </span>
          </div>
        </div>
      </div>

      {/* Reward Reveal Overlay */}
      {lastResult && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-2 bg-[#030712]/88 backdrop-blur-sm rounded-2xl">
          <div
            className={`w-full max-w-lg p-4 rounded-2xl border-2 bg-[#081328] flex flex-col sm:flex-row items-center gap-3.5 ${lastResult.rarityDef.borderColor}`}
            style={{
              boxShadow: `0 0 32px ${lastResult.rarityDef.glowColor}`,
            }}
          >
            <div
              className={`w-20 h-20 rounded-2xl bg-[#050c1a] border flex items-center justify-center shrink-0 relative ${lastResult.rarityDef.borderColor}`}
            >
              {lastResult.itemType === 'weapon' && lastResult.weaponId ? (
                <WeaponPreview weaponKind={lastResult.weaponId} size={66} />
              ) : lastResult.itemType === 'pet' && lastResult.petId ? (
                <PetPreview petId={lastResult.petId} size={66} animated />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1">
                  <Sparkles className={`w-8 h-8 ${lastResult.rarityDef.textColor}`} />
                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-wider ${lastResult.rarityDef.textColor}`}
                  >
                    {lastResult.rarityDef.label}
                  </span>
                </div>
              )}
              {lastResult.isNewUnlock && (
                <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[9px] font-extrabold shadow">
                  NOVO
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[11px]">
                <span className={`font-extrabold ${lastResult.rarityDef.textColor}`}>
                  {lastResult.rarityDef.label} ({lastResult.rarityDef.chancePct.toLocaleString('pt-BR')}%)
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-400 font-semibold">
                  {lastResult.chestId === 'weapons' ? 'Baú de Armas' : 'Baú de Pets'}
                </span>
              </div>

              <h4 className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                {lastResult.itemName}
              </h4>
              <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                {lastResult.statusNote}
              </p>

              {(lastResult.bonusGoldDropped ||
                lastResult.bonusWDropped ||
                lastResult.conversionCoins > 0 ||
                lastResult.conversionW > 0) && (
                <div className="pt-0.5 flex flex-wrap items-center justify-center sm:justify-start gap-2 font-mono-num text-[11px]">
                  {lastResult.conversionCoins > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-200 font-bold">
                      <GoldCoinIcon size={12} />+{lastResult.conversionCoins}
                    </span>
                  )}
                  {lastResult.conversionW > 0 && (
                    <span className="inline-flex items-center gap-1 text-sky-200 font-bold">
                      <WDiamondIcon size={12} />+{lastResult.conversionW} W
                    </span>
                  )}
                  {lastResult.bonusGoldDropped && (
                    <span className="inline-flex items-center gap-1 text-amber-300 font-extrabold">
                      <GoldCoinIcon size={12} />+{lastResult.bonusGoldAmount} Bônus
                    </span>
                  )}
                  {lastResult.bonusWDropped && (
                    <span className="inline-flex items-center gap-1 text-sky-300 font-extrabold">
                      <WDiamondIcon size={12} />+{lastResult.bonusWAmount} W Bônus
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex sm:flex-col items-center gap-1.5 shrink-0 w-full sm:w-auto">
              {lastResult.isNewUnlock && lastResult.weaponId && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onEquipWeapon(lastResult.weaponId!);
                  }}
                  className={`tab-btn-interactive flex-1 sm:flex-none min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 whitespace-nowrap ${
                    selectedWeapon === lastResult.weaponId
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                  }`}
                >
                  {selectedWeapon === lastResult.weaponId && <Check className="w-3.5 h-3.5" />}
                  {selectedWeapon === lastResult.weaponId ? 'Equipada' : 'Equipar'}
                </button>
              )}
              {lastResult.isNewUnlock && lastResult.petId && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onEquipPet(lastResult.petId!);
                  }}
                  className={`tab-btn-interactive flex-1 sm:flex-none min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 whitespace-nowrap ${
                    selectedPet === lastResult.petId
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                  }`}
                >
                  {selectedPet === lastResult.petId && <Check className="w-3.5 h-3.5" />}
                  {selectedPet === lastResult.petId ? 'Equipado' : 'Equipar'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setLastResult(null);
                }}
                className="tab-btn-interactive flex-1 sm:flex-none min-h-[38px] px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 text-slate-200 text-xs font-semibold whitespace-nowrap"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drop Rates Overlay (Clean Scrollable Grid) */}
      {activeOddsChest && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-2 bg-[#030712]/90 backdrop-blur-sm rounded-2xl">
          <div className="w-full max-w-2xl p-3.5 rounded-2xl bg-[#081328] border border-sky-400/35 flex flex-col gap-2.5 max-h-full overflow-hidden">
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="text-sm font-display font-extrabold text-white">
                Taxas de Drop · {activeOddsChest.name}
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setOddsModalChest(null);
                }}
                className="min-h-[32px] min-w-[32px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
                aria-label="Fechar taxas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 font-mono-num shrink-0">
              <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/30 flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-amber-200 font-semibold">
                  <GoldCoinIcon size={13} />
                  Bônus Ouro
                </span>
                <span className="font-extrabold text-amber-300">
                  {activeOddsChest.goldDropChancePct}%
                </span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-sky-500/10 border border-sky-400/30 flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-sky-200 font-semibold">
                  <WDiamondIcon size={13} />
                  Bônus W
                </span>
                <span className="font-extrabold text-sky-300">
                  {activeOddsChest.wDropChancePct}%
                </span>
              </div>
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                {GACHA_RARITIES.map((tier) => {
                  const isWeapons = activeOddsChest.id === 'weapons';
                  const tierItems = isWeapons
                    ? WEAPONS.filter((w) => w.rarity === tier.id).map((w) => ({
                        id: w.id,
                        name: w.name,
                        owned: unlockedWeapons.includes(w.id),
                      }))
                    : PETS.filter((p) => p.rarity === tier.id).map((p) => ({
                        id: p.id,
                        name: p.name,
                        owned: unlockedPets.includes(p.id),
                      }));
                  return (
                    <div
                      key={tier.id}
                      className={`p-2.5 rounded-xl border ${tier.badgeBg} ${tier.borderColor}`}
                    >
                      <div className={`text-[11px] font-extrabold mb-1 ${tier.textColor}`}>
                        {tier.label} · {tier.chancePct.toLocaleString('pt-BR')}%
                      </div>
                      <div className="text-[10px] leading-snug text-slate-200">
                        {tierItems.length === 0
                          ? 'Em breve'
                          : tierItems.map((i) => (i.owned ? `✓ ${i.name}` : i.name)).join(', ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: OPEN CHESTS */}
      {subTab === 'chests' ? (
        <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 apk-2col-landscape gap-3 content-start">
            {GACHA_CHESTS.map((chest) => {
              const isWeapons = chest.id === 'weapons';
              const hasKeys = gachaKeys >= chest.keyCost;
              const hasCoins = coins >= chest.coinCost;
              const canOpen = hasKeys && hasCoins && openingChest === null;
              const isShaking = openingChest === chest.id;

              const poolCountLabel = isWeapons
                ? `${unlockedWeapons.length}/${WEAPONS.length} armas`
                : `${unlockedPets.length}/${PETS.length} pets`;

              return (
                <div
                  key={chest.id}
                  className={`p-3.5 rounded-2xl border bg-gradient-to-b flex flex-col justify-between gap-3 ${chest.accentGradient} ${chest.borderClass}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <ChestIllustration chestId={chest.id} shaking={isShaking} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-mono-num font-bold text-sky-300">
                          {poolCountLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setOddsModalChest(chest.id);
                          }}
                          className="px-2 py-1 rounded-lg bg-[#071022]/85 hover:bg-sky-500/20 border border-sky-400/25 text-[10px] font-bold text-sky-200 flex items-center gap-1 shrink-0"
                        >
                          <Info className="w-3 h-3" />
                          Taxas
                        </button>
                      </div>
                      <h4 className="font-display text-base sm:text-lg font-extrabold text-white leading-tight truncate mt-0.5">
                        {chest.name}
                      </h4>
                      <p className="text-xs text-slate-300 leading-snug mt-0.5">
                        {chest.description}
                      </p>
                    </div>
                  </div>

                  {/* Cost Row */}
                  <div className="px-3 py-2 rounded-xl bg-[#071022]/90 border border-sky-400/18 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">
                      +1 Chave por partida
                    </span>
                    <div className="flex items-center gap-2 font-mono-num text-xs font-extrabold shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          hasKeys ? 'text-amber-300' : 'text-rose-400'
                        }`}
                      >
                        <GachaKeyIcon size={14} />
                        {chest.keyCost}
                      </span>
                      <span className="text-slate-600">+</span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          hasCoins ? 'text-amber-200' : 'text-rose-400'
                        }`}
                      >
                        <GoldCoinIcon size={13} />
                        {chest.coinCost}
                      </span>
                    </div>
                  </div>

                  {/* Open CTA */}
                  {!hasKeys && !isShaking ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSubTab('keys');
                      }}
                      className="tab-btn-interactive w-full min-h-[42px] px-3 rounded-xl bg-amber-400/16 hover:bg-amber-400/24 border border-amber-400/45 text-amber-200 font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <GachaKeyIcon size={16} />
                      Sem chaves · Comprar Chaves
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canOpen}
                      onClick={() => triggerOpen(chest.id)}
                      className={`tab-btn-interactive w-full min-h-[42px] px-3 rounded-xl font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shadow-md ${
                        isShaking
                          ? 'bg-amber-300 text-slate-950'
                          : canOpen
                          ? isWeapons
                            ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 hover:from-sky-300 hover:to-cyan-200 text-slate-950'
                            : 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:from-emerald-300 hover:to-teal-200 text-slate-950'
                          : 'bg-slate-800/85 text-slate-400 border border-slate-700/70 cursor-not-allowed'
                      }`}
                    >
                      <GachaKeyIcon size={16} />
                      {isShaking
                        ? 'Abrindo baú...'
                        : !hasCoins
                        ? `Faltam ${chest.coinCost - coins} Ouro`
                        : `Abrir ${chest.name}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* SUB-TAB 2: KEY PACKAGES GRID */
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
          <div className="shrink-0 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-200 truncate">
              Pacotes de Chaves (R$) · Acumula VIP
            </span>
            <div className="flex items-center gap-1 shrink-0" title="Formas de pagamento aceitas">
              <PixPaymentIcon size={16} />
              <CardPaymentIcon size={16} />
              <DebitCardIcon size={16} />
              <BoletoBarcodeIcon size={16} />
              <WalletPayIcon size={16} />
            </div>
          </div>

          <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
              {KEY_RECHARGE_PACKAGES.map((pack) => {
                const totalKeys = pack.keys + pack.bonusKeys;
                return (
                  <div
                    key={pack.id}
                    className={`p-3 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                      pack.popular
                        ? 'border-amber-400/65 bg-amber-500/10 ring-1 ring-amber-400/25'
                        : 'rpg-tile'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-[#071022] border border-amber-400/30 flex items-center justify-center shrink-0">
                        <GachaKeyIcon size={24} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-xs text-white truncate">
                          {pack.label}
                        </div>
                        <div className="font-mono-num text-sm sm:text-base font-extrabold text-amber-300">
                          {totalKeys} {totalKeys === 1 ? 'Chave' : 'Chaves'}
                        </div>
                        <div className="text-[10px] font-medium text-slate-400 truncate">
                          {pack.bonusKeys > 0 ? (
                            <span className="text-emerald-300 font-semibold">
                              {pack.keys} + {pack.bonusKeys} bônus
                            </span>
                          ) : (
                            <span>Instantâneo</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onBuyKeyPackage({
                          packageId: pack.id,
                          label: pack.label,
                          amountBrl: pack.priceBrl,
                          wDiamondsGranted: 0,
                          keysGranted: totalKeys,
                        });
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold font-mono-num flex items-center justify-center ${
                        pack.popular
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950'
                          : 'bg-amber-400/90 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {formatBrl(pack.priceBrl)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
