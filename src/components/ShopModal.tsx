import {
  Banknote,
  Check,
  Crown,
  Feather,
  Flower2,
  Gem,
  Gift,
  Lock,
  MessageCircle,
  Palette,
  Shield,
  Skull,
  Smile,
  Snowflake,
  Sparkles,
  Swords,
  Trash2,
  Waves,
} from './Icons';
import { lazy, Suspense, useEffect, useState } from 'react';
import {
  EARRING_MAP,
  EARRINGS,
  EYE_STYLE_MAP,
  EYE_STYLES,
  formatBrl,
  getVipTier,
  HAIR_COLOR_MAP,
  HAIR_COLORS,
  HAIR_MAP,
  HAIRS,
  HAT_MAP,
  HATS,
  KEY_RECHARGE_PACKAGES,
  MOUTH_ACCESSORIES,
  MOUTH_ACCESSORY_MAP,
  OUTFIT_MAP,
  OUTFIT_PAINT_MAP,
  OUTFIT_PAINTS,
  OUTFITS,
  PAYMENT_METHOD_LABELS,
  PROFILE_EFFECTS,
  PROFILE_FRAMES,
  RECHARGE_PACKAGES,
  VIP_TIERS,
  WING_MAP,
  WINGS,
} from '../game/cosmetics';
import {
  DEATH_EFFECTS,
  PETS,
  PET_PENDANT_MAP,
  WEAPONS,
  WEAPON_MAP,
  getEquippedPetPendantInfo,
} from '../game/data';
import { sound } from '../game/sound';
import {
  DIAMOND_SKIN_BONUS_ATTRIBUTES,
  DIAMOND_SKIN_KILL_REQUIREMENT,
  GOLD_SKIN_BONUS_ATTRIBUTES,
  GOLD_SKIN_KILL_REQUIREMENT,
  ZERO_ATTRIBUTE_PEARLS,
  ZERO_CHARACTER_ATTRIBUTES,
  getEquippedWeaponSkin,
  getTotalPearlsCount,
  getWeaponKillCount,
  isWeaponDiamondUnlocked,
  isWeaponGoldUnlocked,
} from '../game/attributes';
import {
  CharacterAttributeId,
  CharacterId,
  DeathEffectId,
  EarringId,
  EyeStyleId,
  HairColorId,
  HairId,
  HatId,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  PetId,
  PetPendantId,
  PlayerProgress,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from '../game/types';
import { AttributesPanel } from './AttributesPanel';
import { CharacterAvatar, PetPreview, WeaponPreview } from './CharacterAvatar';
import { PetCollarPanel } from './PetCollarPanel';
import {
  CurrencyCounter,
  FramedAvatar,
  GoldCoinIcon,
  ProfileEffectBackdrop,
  VipBadge,
  WDiamondIcon,
} from './CurrencyBadges';
import {
  AttributesGemTabIcon,
  BoletoBarcodeIcon,
  CardPaymentIcon,
  DebitCardIcon,
  EarringCosmeticIcon,
  FaceEyesIcon,
  FrameGemIcon,
  GachaChestTabIcon,
  GachaKeyIcon,
  HairCosmeticIcon,
  HatCosmeticIcon,
  KoFlameIcon,
  MobileArsenalIcon,
  MobileBackArrowIcon,
  MouthCosmeticIcon,
  OutfitCloakIcon,
  PetCompanionIcon,
  PixPaymentIcon,
  ShopChestIcon,
  VipCrownIcon,
  WalletPayIcon,
  WardrobeHubIcon,
  WingsCosmeticIcon,
} from './GameIcons';
import { CHAT_BUBBLES, type ChatBubbleId } from '../game/chatBubbles';
import { ChatBubblePreview } from './ChatBubblePreview';
import { GACHA_RARITY_MAP, GachaChestId, GachaRollResult } from '../game/gacha';
import { GachaChestView } from './GachaChestView';
import type { RealMoneyRechargeRequest } from './PaymentCheckoutModal';

const PaymentCheckoutModal = lazy(() =>
  import('./PaymentCheckoutModal').then((m) => ({ default: m.PaymentCheckoutModal }))
);

export type { RealMoneyRechargeRequest };
export type ShopTab =
  | 'gacha'
  | 'attributes'
  | 'weapons'
  | 'outfits'
  | 'wings'
  | 'hairs'
  | 'hats'
  | 'earrings'
  | 'eyes'
  | 'mouth'
  | 'pets'
  | 'death_effects'
  | 'cosmetics'
  | 'vip';

interface ShopModalProps {
  open: boolean;
  initialTab?: ShopTab;
  isAdminPricePreview?: boolean;
  onClose: () => void;
  progress?: PlayerProgress;
  playerEmail?: string;
  coins: number;
  wDiamonds: number;
  gachaKeys: number;
  vipLevel: number;
  totalSpentBrl: number;
  selectedAvatarId: ProfileAvatarId;
  selectedCharacter: CharacterId;
  selectedWeapon: WeaponKind;
  unlockedWeapons: WeaponKind[];
  selectedDeathEffect: DeathEffectId;
  unlockedDeathEffects: DeathEffectId[];
  selectedFrame: ProfileFrameId;
  unlockedFrames: ProfileFrameId[];
  selectedProfileEffect: ProfileEffectId;
  unlockedProfileEffects: ProfileEffectId[];
  selectedPet: PetId;
  unlockedPets: OwnedPetId[];
  selectedOutfit?: OutfitId;
  unlockedOutfits?: OutfitId[];
  selectedOutfitColor?: OutfitColorId;
  unlockedOutfitColors?: OutfitColorId[];
  selectedWings?: WingId;
  unlockedWings?: WingId[];
  selectedHair?: HairId;
  unlockedHairs?: HairId[];
  selectedHairColor?: HairColorId;
  unlockedHairColors?: HairColorId[];
  selectedEyes?: EyeStyleId;
  unlockedEyes?: EyeStyleId[];
  selectedMouth?: MouthAccessoryId;
  unlockedMouths?: MouthAccessoryId[];
  selectedEarring?: EarringId;
  unlockedEarrings?: EarringId[];
  selectedHat?: HatId;
  unlockedHats?: HatId[];
  selectedChatBubble?: ChatBubbleId;
  unlockedChatBubbles?: ChatBubbleId[];
  onOpenGachaChest: (chestId: GachaChestId) => GachaRollResult | null;
  onBuyWeapon: (weapon: WeaponKind, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipWeapon: (weapon: WeaponKind) => void;
  onBuyOutfit?: (outfitId: OutfitId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipOutfit?: (outfitId: OutfitId) => void;
  onBuyOutfitColor?: (
    colorId: OutfitColorId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => void;
  onEquipOutfitColor?: (colorId: OutfitColorId) => void;
  onBuyWings?: (wingsId: WingId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipWings?: (wingsId: WingId) => void;
  onBuyHair?: (hairId: HairId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipHair?: (hairId: HairId) => void;
  onBuyHairColor?: (
    colorId: HairColorId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => void;
  onEquipHairColor?: (colorId: HairColorId) => void;
  onBuyEyes?: (eyesId: EyeStyleId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipEyes?: (eyesId: EyeStyleId) => void;
  onBuyMouth?: (mouthId: MouthAccessoryId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipMouth?: (mouthId: MouthAccessoryId) => void;
  onBuyEarring?: (earringId: EarringId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipEarring?: (earringId: EarringId) => void;
  onBuyHat?: (hatId: HatId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipHat?: (hatId: HatId) => void;
  onBuyDeathEffect: (effect: DeathEffectId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipDeathEffect: (effect: DeathEffectId) => void;
  onClaimFrame?: (frame: ProfileFrameId, rewardCoins: number) => void;
  onBuyFrame?: (frame: ProfileFrameId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipFrame?: (frame: ProfileFrameId) => void;
  onBuyProfileEffect: (
    effect: ProfileEffectId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => void;
  onEquipProfileEffect: (effect: ProfileEffectId) => void;
  onBuyChatBubble?: (bubbleId: ChatBubbleId, costW: number) => void;
  onEquipChatBubble?: (bubbleId: ChatBubbleId) => void;
  onBuyPet: (pet: OwnedPetId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onEquipPet: (pet: PetId) => void;
  onSelectPetPendant?: (petId: OwnedPetId, pendant: PetPendantId) => void;
  onSelectPetPendantLetter?: (petId: OwnedPetId, letter: string) => void;
  onUpgradeAttribute?: (attrId: CharacterAttributeId) => void;
  onBuyAttributePearl?: (
    attrId: CharacterAttributeId | 'all4',
    qty: number,
    wCost: number
  ) => void;
  onSelectWeaponSkin?: (weaponKind: WeaponKind, skin: WeaponSkinId) => void;
  onRealMoneyRecharge: (payload: RealMoneyRechargeRequest) => void;
}

export function ShopModal({
  open,
  initialTab = 'gacha',
  isAdminPricePreview = false,
  onClose,
  progress,
  playerEmail,
  coins,
  wDiamonds,
  gachaKeys,
  vipLevel,
  totalSpentBrl,
  selectedAvatarId,
  selectedCharacter,
  selectedWeapon,
  unlockedWeapons,
  selectedDeathEffect,
  unlockedDeathEffects,
  selectedFrame,
  unlockedFrames,
  selectedProfileEffect,
  unlockedProfileEffects,
  selectedPet,
  unlockedPets,
  selectedOutfit = 'default',
  unlockedOutfits = ['default'],
  selectedOutfitColor = 'original',
  unlockedOutfitColors = ['original'],
  selectedWings = 'none',
  unlockedWings = ['none'],
  selectedHair = 'default',
  unlockedHairs = ['default'],
  selectedHairColor = 'original',
  unlockedHairColors = ['original'],
  selectedEyes = 'default',
  unlockedEyes = ['default'],
  selectedMouth = 'none',
  unlockedMouths = ['none'],
  selectedEarring = 'none',
  unlockedEarrings = ['none'],
  selectedHat = 'none',
  unlockedHats = ['none'],
  onOpenGachaChest,
  onBuyWeapon: _onBuyWeapon,
  onEquipWeapon,
  onBuyOutfit,
  onEquipOutfit,
  onBuyOutfitColor,
  onEquipOutfitColor,
  onBuyWings,
  onEquipWings,
  onBuyHair,
  onEquipHair,
  onBuyHairColor,
  onEquipHairColor,
  onBuyEyes,
  onEquipEyes,
  onBuyMouth,
  onEquipMouth,
  onBuyEarring,
  onEquipEarring,
  onBuyHat,
  onEquipHat,
  onBuyDeathEffect,
  onEquipDeathEffect,
  onClaimFrame,
  onEquipFrame,
  onBuyProfileEffect,
  onEquipProfileEffect,
  selectedChatBubble = 'classic',
  unlockedChatBubbles = ['classic'],
  onBuyChatBubble,
  onEquipChatBubble,
  onBuyPet,
  onEquipPet,
  onSelectPetPendant,
  onSelectPetPendantLetter,
  onUpgradeAttribute,
  onBuyAttributePearl,
  onSelectWeaponSkin,
  onRealMoneyRecharge,
}: ShopModalProps) {
  const [tab, setTab] = useState<ShopTab>(initialTab);
  const [inspectedPetId, setInspectedPetId] = useState<OwnedPetId>(
    selectedPet || unlockedPets[0] || 'pig'
  );
  const [weaponFilter, setWeaponFilter] = useState<'all' | 'owned' | 'locked'>('all');
  const [vipSection, setVipSection] = useState<'w' | 'keys' | 'tiers'>('w');
  const [cosmeticsSubTab, setCosmeticsSubTab] = useState<'backgrounds' | 'frames' | 'bubbles'>('backgrounds');
  const [frameTheme, setFrameTheme] = useState<
    'all' | 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura'
  >('all');
  const [inspectedWeaponId, setInspectedWeaponId] = useState<WeaponKind>(selectedWeapon);
  const [weaponSkinPreview, setWeaponSkinPreview] = useState<WeaponSkinId>('default');
  const [inspectedOutfitId, setInspectedOutfitId] = useState<OutfitId>(selectedOutfit);
  const [inspectedOutfitColorId, setInspectedOutfitColorId] =
    useState<OutfitColorId>(selectedOutfitColor);
  const [outfitPreviewChar, setOutfitPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedWingId, setInspectedWingId] = useState<WingId>(selectedWings);
  const [wingsPreviewChar, setWingsPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedHairId, setInspectedHairId] = useState<HairId>(selectedHair);
  const [inspectedHairColorId, setInspectedHairColorId] =
    useState<HairColorId>(selectedHairColor);
  const [hairGenderFilter, setHairGenderFilter] = useState<'all' | 'masculino' | 'feminino'>(
    selectedCharacter
  );
  const [hairPreviewChar, setHairPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedEyesId, setInspectedEyesId] = useState<EyeStyleId>(selectedEyes);
  const [eyesPreviewChar, setEyesPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedMouthId, setInspectedMouthId] = useState<MouthAccessoryId>(selectedMouth);
  const [mouthPreviewChar, setMouthPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedEarringId, setInspectedEarringId] = useState<EarringId>(selectedEarring);
  const [earringPreviewChar, setEarringPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [inspectedHatId, setInspectedHatId] = useState<HatId>(selectedHat);
  const [hatPreviewChar, setHatPreviewChar] = useState<CharacterId>(selectedCharacter);
  const [pendingCheckout, setPendingCheckout] = useState<RealMoneyRechargeRequest | null>(null);
  const [receiptBanner, setReceiptBanner] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setInspectedWeaponId(selectedWeapon);
      setWeaponSkinPreview(getEquippedWeaponSkin(progress, selectedWeapon));
      setInspectedOutfitId(selectedOutfit);
      setInspectedOutfitColorId(selectedOutfitColor);
      setOutfitPreviewChar(selectedCharacter);
      setInspectedWingId(selectedWings);
      setWingsPreviewChar(selectedCharacter);
      setInspectedHairId(selectedHair);
      setInspectedHairColorId(selectedHairColor);
      setHairGenderFilter(selectedCharacter);
      setHairPreviewChar(selectedCharacter);
      setInspectedEyesId(selectedEyes);
      setEyesPreviewChar(selectedCharacter);
      setInspectedMouthId(selectedMouth);
      setMouthPreviewChar(selectedCharacter);
      setInspectedEarringId(selectedEarring);
      setEarringPreviewChar(selectedCharacter);
      setInspectedHatId(selectedHat);
      setHatPreviewChar(selectedCharacter);
      setPendingCheckout(null);
      setReceiptBanner(null);
    }
  }, [
    open,
    initialTab,
    selectedCharacter,
    selectedWeapon,
    selectedOutfit,
    selectedOutfitColor,
    selectedWings,
    selectedHair,
    selectedHairColor,
    selectedEyes,
    selectedMouth,
    selectedEarring,
    selectedHat,
    progress,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pendingCheckout) {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, pendingCheckout]);

  if (!open) return null;

  const filteredWeapons = WEAPONS.filter((w) => {
    const owned = unlockedWeapons.includes(w.id);
    if (weaponFilter === 'owned') return owned;
    if (weaponFilter === 'locked') return !owned;
    return true;
  });

  const customShopFrames = PROFILE_FRAMES.filter(
    (f) =>
      Boolean(f.isCustomFrame) &&
      (frameTheme === 'all' ? true : f.customCategory === frameTheme)
  );
  const totalCustomFrames = PROFILE_FRAMES.filter((f) => Boolean(f.isCustomFrame)).length;

  const inspectedWeapon = WEAPON_MAP[inspectedWeaponId] ?? WEAPON_MAP.knife;
  const inspectedWeaponRarity = GACHA_RARITY_MAP[inspectedWeapon.rarity];
  const inspectedWeaponOwned = unlockedWeapons.includes(inspectedWeapon.id);
  const inspectedWeaponEquipped = selectedWeapon === inspectedWeapon.id;
  const inspectedWeaponKills = getWeaponKillCount(progress, inspectedWeapon.id);
  const inspectedGoldUnlocked = isWeaponGoldUnlocked(progress, inspectedWeapon.id);
  const inspectedDiamondUnlocked = isWeaponDiamondUnlocked(progress, inspectedWeapon.id);
  const inspectedEquippedSkin = getEquippedWeaponSkin(progress, inspectedWeapon.id);
  const inspectedGoldProgressPct = Math.min(
    100,
    Math.round((inspectedWeaponKills / GOLD_SKIN_KILL_REQUIREMENT) * 100)
  );
  const inspectedDiamondProgressPct = Math.min(
    100,
    Math.round((inspectedWeaponKills / DIAMOND_SKIN_KILL_REQUIREMENT) * 100)
  );
  const activeWeaponSkin = getEquippedWeaponSkin(progress, selectedWeapon);
  const characterAttributes = progress?.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES;
  const attributePearls = progress?.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;
  const totalPearls = getTotalPearlsCount(attributePearls);
  const currentVipTier = getVipTier(vipLevel);
  const nextVipTier = vipLevel < VIP_TIERS.length ? VIP_TIERS[vipLevel] : null;
  const vipProgressPct = nextVipTier
    ? Math.min(100, Math.round((totalSpentBrl / nextVipTier.minSpentBrl) * 100))
    : 100;

  const renderEffectIcon = (id: DeathEffectId) => {
    switch (id) {
      case 'tombstone':
        return <Skull className="w-6 h-6 text-slate-300" />;
      case 'christmas_gift':
        return <Gift className="w-6 h-6 text-rose-400" />;
      case 'money_burst':
        return <Banknote className="w-6 h-6 text-emerald-400" />;
      case 'snowman_turn':
        return <Snowflake className="w-6 h-6 text-sky-300" />;
      case 'cherry_blossom':
        return <Flower2 className="w-6 h-6 text-pink-300" />;
      case 'trash_can':
        return <Trash2 className="w-6 h-6 text-lime-400" />;
      case 'shark_bite':
        return <Waves className="w-6 h-6 text-cyan-400" />;
    }
  };

  const handlePaymentConfirmed = (completed: RealMoneyRechargeRequest) => {
    onRealMoneyRecharge(completed);
    const methodLabel = completed.paymentMethod
      ? PAYMENT_METHOD_LABELS[completed.paymentMethod]
      : 'Pagamento';
    const rewardParts: string[] = [];
    if ((completed.keysGranted ?? 0) > 0) {
      rewardParts.push(`+${completed.keysGranted} Chaves`);
    }
    if (completed.wDiamondsGranted > 0) {
      rewardParts.push(`+${completed.wDiamondsGranted.toLocaleString('pt-BR')} Moedas W`);
    }
    if (completed.targetVipLevel) {
      rewardParts.push(`VIP ${completed.targetVipLevel}`);
    }
    setReceiptBanner(
      `Confirmado (${methodLabel}): ${completed.label} · ${rewardParts.join(' + ')}`
    );
  };

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Loja do Arremesso -W"
    >
      {/* Unified Slim Full-Screen Top Bar (matches SettingsScreen) */}
      <header className="shrink-0 border-b border-sky-400/16 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-xs font-bold text-slate-100 flex items-center gap-1.5 shrink-0"
          >
            <MobileBackArrowIcon size={16} />
            <span>Voltar</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <ShopChestIcon size={21} />
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Loja
            </h1>
            <VipBadge vipLevel={vipLevel} size="xs" />
            {isAdminPricePreview && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/45 text-[9.5px] font-extrabold text-amber-200 uppercase tracking-wide shrink-0">
                Preços ADM
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="h-8 px-2 rounded-lg bg-[#0b1830] border border-sky-400/20 flex items-center gap-1.5">
              <CurrencyCounter type="coins" value={coins} compact />
              <span className="text-sky-400/25 text-[10px]">|</span>
              <CurrencyCounter type="wDiamonds" value={wDiamonds} compact />
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTab('gacha');
              }}
              className="hidden sm:flex h-8 px-2 rounded-lg bg-[#0b1830] border border-amber-400/30 items-center gap-1 font-mono-num text-xs font-extrabold text-amber-300"
              title="Chaves de Baú"
            >
              <GachaKeyIcon size={14} />
              <span>{gachaKeys}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-First 6-Tab Primary Navigation Rail */}
      {(() => {
        const COSMETIC_SUB_TABS: ShopTab[] = [
          'outfits',
          'wings',
          'hairs',
          'hats',
          'earrings',
          'eyes',
          'mouth',
          'death_effects',
          'cosmetics',
        ];
        const isVisualTab = COSMETIC_SUB_TABS.includes(tab);
        const totalCosmeticsOwned =
          unlockedOutfits.length +
          unlockedWings.length +
          unlockedHairs.length +
          unlockedHats.length +
          unlockedEarrings.length +
          unlockedEyes.length +
          unlockedMouths.length;
        return (
          <div className="shrink-0 border-b border-sky-400/14 bg-[#060f22]/95 px-safe pt-1.5 pb-1.5 space-y-1.5">
            <div className="max-w-6xl mx-auto grid grid-cols-6 gap-1">
              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setTab('gacha');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  tab === 'gacha'
                    ? 'bg-amber-400/24 text-amber-100 border-amber-400/60 shadow-sm'
                    : 'bg-[#0b162d] text-amber-200/85 border-sky-400/14 hover:text-amber-100'
                }`}
              >
                <GachaChestTabIcon size={18} />
                <span className="truncate leading-none">Baús</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setTab('weapons');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  tab === 'weapons'
                    ? 'bg-sky-500/26 text-white border-sky-400/60 shadow-sm'
                    : 'bg-[#0b162d] text-slate-300 border-sky-400/14 hover:text-white'
                }`}
              >
                <MobileArsenalIcon size={18} />
                <span className="truncate leading-none">
                  Armas
                  <span className="hidden md:inline font-mono-num opacity-75 ml-1">
                    ({unlockedWeapons.length}/{WEAPONS.length})
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  if (!isVisualTab) setTab('outfits');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  isVisualTab
                    ? 'bg-purple-500/28 text-purple-50 border-purple-400/65 shadow-sm'
                    : 'bg-[#0b162d] text-purple-200/90 border-sky-400/14 hover:text-white'
                }`}
              >
                <WardrobeHubIcon size={18} />
                <span className="truncate leading-none">
                  Visual
                  <span className="hidden md:inline font-mono-num opacity-75 ml-1">
                    ({totalCosmeticsOwned})
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setTab('pets');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  tab === 'pets'
                    ? 'bg-emerald-500/26 text-emerald-100 border-emerald-400/60 shadow-sm'
                    : 'bg-[#0b162d] text-slate-300 border-sky-400/14 hover:text-white'
                }`}
              >
                <PetCompanionIcon size={18} />
                <span className="truncate leading-none">
                  Pets
                  <span className="hidden md:inline font-mono-num opacity-75 ml-1">
                    ({PETS.length})
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setTab('attributes');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  tab === 'attributes'
                    ? 'bg-rose-500/26 text-rose-100 border-rose-400/60 shadow-sm'
                    : 'bg-[#0b162d] text-rose-200/85 border-sky-400/14 hover:text-white'
                }`}
              >
                <AttributesGemTabIcon size={18} />
                <span className="truncate leading-none">
                  Status{totalPearls > 0 ? ` (${totalPearls})` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTabSwitch();
                  setTab('vip');
                }}
                className={`tab-btn-interactive min-h-[40px] sm:min-h-[36px] px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border ${
                  tab === 'vip'
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 border-amber-300 shadow-sm'
                    : 'bg-[#0b162d] text-amber-300 border-amber-400/22 hover:text-amber-200'
                }`}
              >
                <VipCrownIcon size={18} />
                <span className="truncate leading-none">VIP / W</span>
              </button>
            </div>

            {/* Organized Cosmetic Wardrobe Sub-Bar (only shown when Visual / Cosméticos is active) */}
            {isVisualTab && (
              <div className="max-w-6xl mx-auto flex overflow-x-auto no-scrollbar gap-1 pt-0.5">
                {(
                  [
                    {
                      id: 'outfits' as ShopTab,
                      label: 'Roupas',
                      count: `${unlockedOutfits.length}/${OUTFITS.length}`,
                      icon: <OutfitCloakIcon size={15} />,
                      activeCls: 'bg-amber-500/25 text-amber-100 border-amber-400/60',
                    },
                    {
                      id: 'wings' as ShopTab,
                      label: 'Asas',
                      count: `${unlockedWings.length}/${WINGS.length}`,
                      icon: <WingsCosmeticIcon size={15} />,
                      activeCls: 'bg-purple-500/25 text-purple-100 border-purple-400/60',
                    },
                    {
                      id: 'hairs' as ShopTab,
                      label: 'Cabelos',
                      count: `${unlockedHairs.length}/${HAIRS.length}`,
                      icon: <HairCosmeticIcon size={15} />,
                      activeCls: 'bg-rose-500/25 text-rose-100 border-rose-400/60',
                    },
                    {
                      id: 'hats' as ShopTab,
                      label: 'Chapéus',
                      count: `${unlockedHats.length}/${HATS.length}`,
                      icon: <HatCosmeticIcon size={15} />,
                      activeCls: 'bg-indigo-500/25 text-indigo-100 border-indigo-400/60',
                    },
                    {
                      id: 'earrings' as ShopTab,
                      label: 'Brincos',
                      count: `${unlockedEarrings.length}/${EARRINGS.length}`,
                      icon: <EarringCosmeticIcon size={15} />,
                      activeCls: 'bg-amber-500/25 text-amber-100 border-amber-400/60',
                    },
                    {
                      id: 'eyes' as ShopTab,
                      label: 'Olhos',
                      count: `${unlockedEyes.length}/${EYE_STYLES.length}`,
                      icon: <FaceEyesIcon size={15} />,
                      activeCls: 'bg-cyan-500/25 text-cyan-100 border-cyan-400/60',
                    },
                    {
                      id: 'mouth' as ShopTab,
                      label: 'Boca',
                      count: `${unlockedMouths.length}/${MOUTH_ACCESSORIES.length}`,
                      icon: <MouthCosmeticIcon size={15} />,
                      activeCls: 'bg-pink-500/25 text-pink-100 border-pink-400/60',
                    },
                    {
                      id: 'death_effects' as ShopTab,
                      label: 'Efeito de Morte',
                      count: `${unlockedDeathEffects.length}/${DEATH_EFFECTS.length}`,
                      icon: <KoFlameIcon size={15} />,
                      activeCls: 'bg-orange-500/25 text-orange-100 border-orange-400/60',
                    },
                    {
                      id: 'cosmetics' as ShopTab,
                      label: 'Molduras',
                      count: '',
                      icon: <FrameGemIcon size={15} />,
                      activeCls: 'bg-sky-500/25 text-white border-sky-400/60',
                    },
                  ] as const
                ).map((sub) => {
                  const active = tab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        sound.playTabSwitch();
                        setTab(sub.id);
                      }}
                      className={`tab-btn-interactive shrink-0 min-h-[31px] px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap flex items-center gap-1 border ${
                        active
                          ? `${sub.activeCls} shadow-sm`
                          : 'bg-[#0a152b] text-slate-300 border-sky-400/12 hover:text-white'
                      }`}
                    >
                      {sub.icon}
                      <span>{sub.label}</span>
                      {sub.count && (
                        <span className="font-mono-num text-[9.5px] opacity-75">{sub.count}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* Main Content Stage */}
      <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-2.5 flex flex-col gap-2 overflow-hidden pb-safe">
        {receiptBanner && (
          <div className="shrink-0 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-semibold flex items-center justify-between gap-2">
            <span className="truncate">{receiptBanner}</span>
            <button
              type="button"
              onClick={() => setReceiptBanner(null)}
              className="text-emerald-300 hover:text-white font-bold text-xs shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* TAB: GACHA CHESTS */}
        {tab === 'gacha' && (
          <GachaChestView
            gachaKeys={gachaKeys}
            coins={coins}
            wDiamonds={wDiamonds}
            unlockedWeapons={unlockedWeapons}
            selectedWeapon={selectedWeapon}
            unlockedPets={unlockedPets}
            selectedPet={selectedPet}
            onOpenChest={onOpenGachaChest}
            onEquipWeapon={onEquipWeapon}
            onEquipPet={onEquipPet}
            onBuyKeyPackage={(req) => setPendingCheckout(req)}
          />
        )}

        {/* TAB: ATTRIBUTES */}
        {tab === 'attributes' && (
          <AttributesPanel
            attributes={characterAttributes}
            pearls={attributePearls}
            wDiamonds={wDiamonds}
            activeWeaponSkin={activeWeaponSkin}
            onUpgradeAttribute={(attrId) => onUpgradeAttribute?.(attrId)}
            onBuyPearl={(attrId, qty, wCost) =>
              onBuyAttributePearl?.(attrId, qty, wCost)
            }
          />
        )}

        {/* TAB: WEAPONS ARSENAL (Master-Detail Responsive Grid — ALL Weapons Immediately Visible & Tappable!) */}
        {tab === 'weapons' && (
          <div
            key="weapons"
            className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] apk-arsenal-split gap-2.5 overflow-hidden"
          >
            {/* INSPECTOR PANEL (Compact on portrait, Right column on landscape — fits 100% above the fold!) */}
            <section
              className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2 sm:p-2.5 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-1.5 sm:gap-2 ${
                weaponSkinPreview === 'diamond'
                  ? 'border-cyan-300/65'
                  : weaponSkinPreview === 'gold'
                  ? 'border-amber-400/55'
                  : inspectedWeaponRarity.borderColor
              }`}
            >
              <div className="flex sm:flex-col items-stretch gap-2">
                {/* Large Weapon Stage + 3-Way Skin Selector directly underneath */}
                <div className="shrink-0 w-[124px] sm:w-full flex flex-col gap-1.5">
                  <div
                    className={`relative w-full h-[88px] sm:h-[104px] rounded-xl border flex items-center justify-center overflow-hidden ${
                      weaponSkinPreview === 'diamond'
                        ? 'bg-[radial-gradient(circle_at_50%_45%,_rgba(125,211,252,0.34),_rgba(167,139,250,0.14)_46%,_#071022_78%)] border-cyan-300/65'
                        : weaponSkinPreview === 'gold'
                        ? 'bg-[radial-gradient(circle_at_50%_45%,_rgba(251,191,36,0.32),_#071022_78%)] border-amber-400/60'
                        : 'bg-[radial-gradient(circle_at_50%_45%,_rgba(56,189,248,0.22),_#071022_78%)] border-sky-400/25'
                    }`}
                  >
                    <WeaponPreview
                      weaponKind={inspectedWeapon.id}
                      weaponSkin={weaponSkinPreview}
                      size={98}
                      wide
                      zoom={1.08}
                    />
                    <span
                      className={`absolute top-1 right-1 px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase flex items-center gap-0.5 ${
                        weaponSkinPreview === 'diamond'
                          ? 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 border-white/80 text-slate-950'
                          : weaponSkinPreview === 'gold'
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300 border-amber-200 text-slate-950'
                          : `${inspectedWeaponRarity.badgeBg} ${inspectedWeaponRarity.borderColor} ${inspectedWeaponRarity.textColor}`
                      }`}
                    >
                      {weaponSkinPreview === 'diamond' && <Gem className="w-2.5 h-2.5 shrink-0" />}
                      {weaponSkinPreview === 'diamond'
                        ? 'Diamante'
                        : weaponSkinPreview === 'gold'
                        ? 'Ouro'
                        : inspectedWeaponRarity.label}
                    </span>
                    {!inspectedWeaponOwned && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-600 text-[8px] font-bold text-slate-300 flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" />
                        Bloq.
                      </span>
                    )}
                  </div>

                  {/* 3-Way Segmented Camo Selector: Padrão | Ouro (500) | Diamante (1000) */}
                  <div
                    className="grid grid-cols-3 gap-0.5 p-0.5 rounded-xl bg-[#071022] border border-sky-400/22"
                    role="radiogroup"
                    aria-label="Camuflagem da arma"
                  >
                    {(
                      [
                        {
                          id: 'default' as WeaponSkinId,
                          label: 'Padrão',
                          unlocked: inspectedWeaponOwned,
                        },
                        {
                          id: 'gold' as WeaponSkinId,
                          label: 'Ouro',
                          unlocked: inspectedWeaponOwned && inspectedGoldUnlocked,
                        },
                        {
                          id: 'diamond' as WeaponSkinId,
                          label: 'Diam.',
                          unlocked: inspectedWeaponOwned && inspectedDiamondUnlocked,
                        },
                      ] as const
                    ).map((opt) => {
                      const isActive = weaponSkinPreview === opt.id;
                      const isEquippedSkin = inspectedWeaponOwned && inspectedEquippedSkin === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          onClick={() => {
                            if (opt.unlocked) {
                              sound.playCoin();
                              onSelectWeaponSkin?.(inspectedWeapon.id, opt.id);
                              setWeaponSkinPreview(opt.id);
                            } else {
                              sound.playClick();
                              setWeaponSkinPreview(opt.id);
                            }
                          }}
                          title={
                            opt.id === 'diamond'
                              ? opt.unlocked
                                ? 'Equipar Camuflagem Diamante (1.000 kills)'
                                : `Pré-visualizar Diamante (desbloqueia com ${DIAMOND_SKIN_KILL_REQUIREMENT} kills)`
                              : opt.id === 'gold'
                              ? opt.unlocked
                                ? 'Equipar Camuflagem Ouro (500 kills)'
                                : `Pré-visualizar Ouro (desbloqueia com ${GOLD_SKIN_KILL_REQUIREMENT} kills)`
                              : 'Usar camuflagem Padrão'
                          }
                          className={`min-h-[26px] px-1 rounded-lg text-[9.5px] font-extrabold flex items-center justify-center gap-0.5 transition-colors whitespace-nowrap ${
                            isActive
                              ? opt.id === 'diamond'
                                ? 'bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 text-slate-950 shadow-sm'
                                : opt.id === 'gold'
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-sm'
                                : 'bg-sky-500/35 text-white border border-sky-300/45'
                              : isEquippedSkin
                              ? 'bg-white/10 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {opt.id === 'diamond' ? (
                            opt.unlocked ? (
                              <Gem className="w-2.5 h-2.5 shrink-0" />
                            ) : (
                              <Lock className="w-2.5 h-2.5 shrink-0 opacity-75" />
                            )
                          ) : opt.id === 'gold' ? (
                            opt.unlocked ? (
                              <Sparkles className="w-2.5 h-2.5 shrink-0" />
                            ) : (
                              <Lock className="w-2.5 h-2.5 shrink-0 opacity-75" />
                            )
                          ) : null}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Weapon Title + Stats + Mastery */}
                <div className="min-w-0 flex-1 sm:w-full flex flex-col justify-between gap-1.5">
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <h2 className="font-display text-sm sm:text-base font-extrabold text-white truncate leading-tight">
                      {inspectedWeapon.name}
                    </h2>
                    <span
                      className={`text-[10px] font-mono-num font-bold shrink-0 ${
                        weaponSkinPreview === 'diamond' || inspectedDiamondUnlocked
                          ? 'text-cyan-200'
                          : 'text-amber-300'
                      }`}
                    >
                      {weaponSkinPreview === 'diamond'
                        ? inspectedDiamondUnlocked
                          ? `Diamante +${DIAMOND_SKIN_BONUS_ATTRIBUTES.attack}/${DIAMOND_SKIN_BONUS_ATTRIBUTES.damage}/${DIAMOND_SKIN_BONUS_ATTRIBUTES.aim}`
                          : `${Math.min(inspectedWeaponKills, DIAMOND_SKIN_KILL_REQUIREMENT)}/${DIAMOND_SKIN_KILL_REQUIREMENT} kills`
                        : inspectedDiamondUnlocked
                        ? `Diamante +${DIAMOND_SKIN_BONUS_ATTRIBUTES.attack}/${DIAMOND_SKIN_BONUS_ATTRIBUTES.damage}/${DIAMOND_SKIN_BONUS_ATTRIBUTES.aim}`
                        : inspectedGoldUnlocked
                        ? `${Math.min(inspectedWeaponKills, DIAMOND_SKIN_KILL_REQUIREMENT)}/${DIAMOND_SKIN_KILL_REQUIREMENT} · Diam.`
                        : `${Math.min(inspectedWeaponKills, GOLD_SKIN_KILL_REQUIREMENT)}/${GOLD_SKIN_KILL_REQUIREMENT} kills`}
                    </span>
                  </div>

                  {/* 3 Crisp Stat Boxes */}
                  <div className="grid grid-cols-3 gap-1 font-mono-num">
                    <div className="px-1.5 py-1 rounded-lg bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-[8px] text-slate-400 uppercase font-semibold">Dano</div>
                      <div className="text-xs font-extrabold text-white leading-tight">
                        {inspectedWeapon.damage}
                      </div>
                    </div>
                    <div className="px-1.5 py-1 rounded-lg bg-[#071022] border border-amber-400/20 text-center">
                      <div className="text-[8px] text-amber-300/80 uppercase font-semibold">
                        Headshot
                      </div>
                      <div className="text-xs font-extrabold text-amber-300 leading-tight">
                        {Math.round(inspectedWeapon.damage * 1.6)}
                      </div>
                    </div>
                    <div className="px-1.5 py-1 rounded-lg bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-[8px] text-slate-400 uppercase font-semibold">Peso</div>
                      <div className="text-[10px] font-extrabold text-sky-200 truncate leading-tight">
                        {inspectedWeapon.weightLabel}
                      </div>
                    </div>
                  </div>

                  {/* Compact Mastery Bar (Gold 500 -> Diamond 1,000) */}
                  {!inspectedDiamondUnlocked && (
                    <div className="space-y-0.5">
                      <div className="h-1.5 rounded-full bg-[#060d1c] border border-white/10 overflow-hidden">
                        <div
                          className={`h-full transition-transform origin-left duration-300 ${
                            inspectedGoldUnlocked || weaponSkinPreview === 'diamond'
                              ? 'bg-gradient-to-r from-sky-400 via-cyan-200 to-indigo-300'
                              : 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-200'
                          }`}
                          style={{
                            transform: `scaleX(${Math.max(
                              inspectedWeaponKills > 0 ? 0.04 : 0.015,
                              (inspectedGoldUnlocked || weaponSkinPreview === 'diamond'
                                ? inspectedDiamondProgressPct
                                : inspectedGoldProgressPct) / 100
                            )})`,
                          }}
                        />
                      </div>
                      {inspectedGoldUnlocked && (
                        <div className="flex items-center justify-between text-[9px] font-mono-num text-cyan-200/85">
                          <span>Ouro +{GOLD_SKIN_BONUS_ATTRIBUTES.attack}/{GOLD_SKIN_BONUS_ATTRIBUTES.damage}/{GOLD_SKIN_BONUS_ATTRIBUTES.aim}</span>
                          <span>Diamante: {DIAMOND_SKIN_KILL_REQUIREMENT} kills</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action CTA Row (Always visible without scrolling!) */}
              <div className="flex items-center gap-1.5 shrink-0">
                {inspectedWeaponOwned ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onEquipWeapon(inspectedWeapon.id);
                    }}
                    className={`tab-btn-interactive w-full min-h-[36px] sm:min-h-[38px] px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      inspectedWeaponEquipped
                        ? 'bg-emerald-600 text-white'
                        : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                    }`}
                  >
                    {inspectedWeaponEquipped && <Check className="w-4 h-4 stroke-[3]" />}
                    {inspectedWeaponEquipped
                      ? inspectedEquippedSkin === 'diamond'
                        ? 'Equipada (Diamante)'
                        : inspectedEquippedSkin === 'gold'
                        ? 'Equipada (Ouro)'
                        : 'Equipada (Padrão)'
                      : 'Equipar Arma'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setTab('gacha');
                    }}
                    className="tab-btn-interactive w-full min-h-[36px] sm:min-h-[38px] px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <GachaKeyIcon size={15} />
                    Abrir Baú ({gachaKeys} chaves)
                  </button>
                )}
              </div>
            </section>

            {/* WEAPON CATALOG GRID (Bottom on portrait, Left column on landscape) */}
            <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
              {/* Filter Bar */}
              <div className="shrink-0 flex items-center justify-between gap-2">
                <div className="rpg-tab-rail flex items-center gap-0.5 p-0.5 rounded-xl">
                  {(
                    [
                      { id: 'all', label: `Todas (${WEAPONS.length})` },
                      { id: 'owned', label: `Minhas (${unlockedWeapons.length})` },
                      {
                        id: 'locked',
                        label: `Bloq. (${WEAPONS.length - unlockedWeapons.length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setWeaponFilter(f.id);
                      }}
                      className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                        weaponFilter === f.id
                          ? 'bg-sky-500/25 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] font-mono-num text-slate-400 hidden xs:inline">
                  Toque para ver detalhes
                </span>
              </div>

              {/* Clean Multi-Column Grid — ZERO Hidden Horizontal Carousel, ZERO Stretching */}
              <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-2 content-start">
                  {filteredWeapons.map((weapon) => {
                    const rarityDef = GACHA_RARITY_MAP[weapon.rarity];
                    const isOwned = unlockedWeapons.includes(weapon.id);
                    const isEquipped = selectedWeapon === weapon.id;
                    const isInspected = inspectedWeapon.id === weapon.id;
                    const weaponSkin = getEquippedWeaponSkin(progress, weapon.id);
                    const hasGold = isWeaponGoldUnlocked(progress, weapon.id);
                    const hasDiamond = isWeaponDiamondUnlocked(progress, weapon.id);

                    return (
                      <button
                        key={weapon.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setInspectedWeaponId(weapon.id);
                          setWeaponSkinPreview(weaponSkin);
                        }}
                        className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                          isInspected
                            ? `${rarityDef.borderColor} bg-[#14284f] ring-2 ring-sky-400/60 shadow-md`
                            : isEquipped
                            ? 'border-emerald-400/70 bg-emerald-500/10'
                            : isOwned
                            ? 'bg-[#0b1730] border-sky-400/18 hover:border-sky-400/45'
                            : 'bg-[#081122] border-slate-700/60 opacity-85 hover:opacity-100'
                        }`}
                      >
                        {/* Top status markers */}
                        <div className="w-full flex items-center justify-between gap-1">
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${rarityDef.badgeBg} ${rarityDef.borderColor} ${rarityDef.textColor}`}
                          >
                            {rarityDef.label}
                          </span>
                          {isEquipped ? (
                            <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          ) : !isOwned ? (
                            <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                          ) : hasDiamond ? (
                            <Gem className="w-3 h-3 text-cyan-300 shrink-0" />
                          ) : hasGold ? (
                            <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                          ) : null}
                        </div>

                        {/* Weapon Art (Larger & Clearer) */}
                        <div
                          className={`w-16 h-16 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${
                            weaponSkin === 'diamond'
                              ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(125,211,252,0.34),_rgba(167,139,250,0.14)_52%,_#071022_78%)] border-cyan-300/60'
                              : weaponSkin === 'gold'
                              ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(251,191,36,0.28),_#071022_78%)] border-amber-400/50'
                              : isOwned
                              ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(56,189,248,0.18),_#071022_78%)] border-sky-400/20'
                              : 'bg-[#050b18] border-slate-800'
                          }`}
                        >
                          <WeaponPreview
                            weaponKind={weapon.id}
                            weaponSkin={weaponSkin}
                            size={58}
                            zoom={1.04}
                          />
                        </div>

                        {/* Name & Damage */}
                        <div className="w-full min-w-0 leading-tight">
                          <div className="font-display text-[11px] font-extrabold text-white truncate">
                            {weapon.name}
                          </div>
                          <div className="font-mono-num text-[10px] text-sky-300 font-bold mt-0.5">
                            Dano {weapon.damage}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB: OUTFITS / ROUPAS (Mobile-First Master-Detail Showcase for Masc & Fem!) */}
        {tab === 'outfits' && (() => {
          const inspectedOutfit = OUTFIT_MAP[inspectedOutfitId] ?? OUTFIT_MAP.default;
          const isInspectedOwned =
            inspectedOutfit.id === 'default' || unlockedOutfits.includes(inspectedOutfit.id);
          const isInspectedEquipped = selectedOutfit === inspectedOutfit.id;
          const canAffordInspected =
            inspectedOutfit.currency === 'wDiamonds'
              ? wDiamonds >= inspectedOutfit.cost
              : coins >= inspectedOutfit.cost;
          const rarityStyle =
            inspectedOutfit.rarity === 'mythic'
              ? {
                  label: inspectedOutfit.isAnimated ? 'Mítica · Animada' : 'Mítica',
                  badge: 'bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/75 text-amber-200',
                  border: 'border-orange-400/70',
                }
              : inspectedOutfit.rarity === 'legendary'
              ? {
                  label: 'Lendária',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedOutfit.rarity === 'epic'
              ? {
                  label: 'Épica',
                  badge: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
                  border: 'border-fuchsia-400/45',
                }
              : inspectedOutfit.rarity === 'rare'
              ? {
                  label: 'Rara',
                  badge: 'bg-sky-500/20 border-sky-400/55 text-sky-200',
                  border: 'border-sky-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="outfits"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE (Right on landscape, top compact on portrait — always above the fold!) */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  {/* Live Animated Fighter Showcase */}
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[136px] rounded-xl border border-sky-400/25 bg-[radial-gradient(circle_at_50%_42%,_rgba(56,189,248,0.22),_#071022_78%)] flex items-end justify-center overflow-hidden pb-1">
                    <CharacterAvatar
                      characterId={outfitPreviewChar}
                      weaponKind={selectedWeapon}
                      weaponSkin={activeWeaponSkin}
                      outfitId={inspectedOutfit.id}
                      outfitColor={inspectedOutfitColorId}
                      wingsId={selectedWings}
                      hairId={selectedHair}
                      hairColor={selectedHairColor}
                      eyesId={selectedEyes}
                      mouthId={selectedMouth}
                      earringId={selectedEarring}
                      hatId={inspectedOutfit.isArmor ? 'none' : selectedHat}
                      size={128}
                      animated
                    />

                    {/* Top-left Rarity Tag */}
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    {/* Top-right Masc / Fem live preview switch */}
                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setOutfitPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            outfitPreviewChar === opt.id
                              ? 'bg-sky-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                          title={opt.id === 'masculino' ? 'Visualizar no Masculino' : 'Visualizar na Feminino'}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* Armor / Visual badge chip */}
                    {inspectedOutfit.isArmor ? (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[8.5px] font-black uppercase tracking-wide shadow inline-flex items-center gap-0.5">
                        <Shield className="w-2.5 h-2.5" />
                        Armadura
                      </span>
                    ) : inspectedOutfit.badgeLabel && inspectedOutfit.id !== 'default' ? (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-800/95 border border-sky-400/35 text-sky-200 text-[8.5px] font-black uppercase tracking-wide shadow">
                        {inspectedOutfit.badgeLabel}
                      </span>
                    ) : null}
                  </div>

                  {/* Outfit Details */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedOutfit.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedOutfit.description}
                      </p>
                    </div>

                    {/* Armor Combat Attributes vs Visual-Only Clothes */}
                    {inspectedOutfit.isArmor && inspectedOutfit.bonusAttributes ? (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold font-mono-num">
                        {(inspectedOutfit.bonusAttributes.defense ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/18 border border-emerald-400/50 text-emerald-200 inline-flex items-center gap-1">
                            <Shield className="w-3 h-3 text-emerald-300" />
                            +{inspectedOutfit.bonusAttributes.defense} DEF
                          </span>
                        )}
                        {(inspectedOutfit.bonusAttributes.attack ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/18 border border-amber-400/50 text-amber-200 inline-flex items-center gap-1">
                            <Swords className="w-3 h-3 text-amber-300" />
                            +{inspectedOutfit.bonusAttributes.attack} ATQ
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-amber-400/30 text-amber-200/90 font-sans font-semibold">
                          Atributos ativos em batalha
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                        <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-slate-600/45 text-slate-300">
                          Visual · Sem atributos
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-sky-400/20 text-sky-200">
                          Masculino &amp; Feminino
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Outfit & Armor Paint Studio (12 Vibrant Dyes!) */}
                {(() => {
                  const inspectedPaint =
                    OUTFIT_PAINT_MAP[inspectedOutfitColorId] ?? OUTFIT_PAINT_MAP.original;
                  const isPaintOwned =
                    inspectedPaint.id === 'original' ||
                    unlockedOutfitColors.includes(inspectedPaint.id);
                  const isPaintEquipped = selectedOutfitColor === inspectedPaint.id;
                  const canAffordPaint =
                    inspectedPaint.currency === 'wDiamonds'
                      ? wDiamonds >= inspectedPaint.cost
                      : coins >= inspectedPaint.cost;

                  return (
                    <div className="shrink-0 p-2 rounded-xl bg-[#071022]/90 border border-sky-400/20 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-extrabold text-amber-200 flex items-center gap-1">
                          <Palette className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          Pintura: <span className="text-white">{inspectedPaint.name}</span>
                        </span>
                        <span className="text-[9.5px] font-mono-num font-bold shrink-0">
                          {isPaintEquipped ? (
                            <span className="text-emerald-300">Aplicada</span>
                          ) : isPaintOwned ? (
                            <span className="text-sky-300">Sua</span>
                          ) : inspectedPaint.currency === 'wDiamonds' ? (
                            <span className="text-sky-300">{inspectedPaint.cost} W</span>
                          ) : (
                            <span className="text-amber-300">{inspectedPaint.cost} Moedas</span>
                          )}
                        </span>
                      </div>

                      <div className="grid grid-cols-6 gap-1.5">
                        {OUTFIT_PAINTS.map((paint) => {
                          const owned =
                            paint.id === 'original' || unlockedOutfitColors.includes(paint.id);
                          const equipped = selectedOutfitColor === paint.id;
                          const inspected = inspectedPaint.id === paint.id;
                          return (
                            <button
                              key={paint.id}
                              type="button"
                              onClick={() => {
                                setInspectedOutfitColorId(paint.id);
                                if (owned) {
                                  sound.playCoin();
                                  onEquipOutfitColor?.(paint.id);
                                } else {
                                  sound.playClick();
                                }
                              }}
                              title={`${paint.name}${owned ? (equipped ? ' (Aplicada)' : '') : ` (${paint.cost} ${paint.currency === 'wDiamonds' ? 'W' : 'Moedas'})`}`}
                              className={`relative h-7 rounded-lg border transition-all flex items-center justify-center ${
                                inspected
                                  ? 'ring-2 ring-amber-300 border-white scale-[1.06]'
                                  : equipped
                                  ? 'border-emerald-400 ring-1 ring-emerald-400/60'
                                  : 'border-white/20 hover:border-white/55'
                              }`}
                              style={{
                                background:
                                  paint.id === 'original'
                                    ? 'linear-gradient(135deg, #38bdf8 0%, #fbbf24 50%, #f43f5e 100%)'
                                    : `linear-gradient(135deg, ${paint.swatchHex} 0%, ${paint.trimHex} 100%)`,
                              }}
                            >
                              {equipped ? (
                                <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] stroke-[3]" />
                              ) : !owned ? (
                                <Lock className="w-2.5 h-2.5 text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>

                      {!isPaintOwned && (
                        <button
                          type="button"
                          disabled={!canAffordPaint}
                          onClick={() => {
                            if (!canAffordPaint) return;
                            sound.playVictory();
                            onBuyOutfitColor?.(
                              inspectedPaint.id,
                              inspectedPaint.cost,
                              inspectedPaint.currency
                            );
                          }}
                          className={`tab-btn-interactive w-full min-h-[30px] px-2.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1.5 ${
                            canAffordPaint
                              ? inspectedPaint.currency === 'wDiamonds'
                                ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                                : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                              : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {inspectedPaint.currency === 'wDiamonds' ? (
                            <WDiamondIcon size={13} />
                          ) : (
                            <GoldCoinIcon size={13} />
                          )}
                          <span>
                            {canAffordPaint
                              ? `Comprar Tinta ${inspectedPaint.name} (${inspectedPaint.cost} ${inspectedPaint.currency === 'wDiamonds' ? 'W' : 'Moedas'})`
                              : `Faltam ${inspectedPaint.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedPaint.cost})`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Primary Equip / Buy CTA */}
                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Roupa Equipada
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipOutfit?.(inspectedOutfit.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Roupa
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyOutfit?.(
                          inspectedOutfit.id,
                          inspectedOutfit.cost,
                          inspectedOutfit.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedOutfit.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedOutfit.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedOutfit.cost} ${inspectedOutfit.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedOutfit.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedOutfit.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* OUTFIT CATALOG GRID (Left on landscape, bottom scrollable on portrait) */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] sm:text-xs text-amber-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <OutfitCloakIcon size={16} />
                    <strong className="text-white">Guarda-Roupa:</strong> visual padrão e {OUTFITS.length - 1} roupas completas.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                    {unlockedOutfits.length}/{OUTFITS.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {OUTFITS.map((outfit) => {
                      const isOwned =
                        outfit.id === 'default' || unlockedOutfits.includes(outfit.id);
                      const isEquipped = selectedOutfit === outfit.id;
                      const isInspected = inspectedOutfit.id === outfit.id;
                      const cardBadge =
                        outfit.rarity === 'mythic'
                          ? 'bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/70 text-amber-200'
                          : outfit.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : outfit.rarity === 'epic'
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                          : outfit.rarity === 'rare'
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={outfit.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedOutfitId(outfit.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-amber-400/80 bg-[#14284f] ring-2 ring-amber-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {outfit.isArmor
                                ? 'Armadura'
                                : outfit.id === 'default'
                                ? 'Base'
                                : 'Visual'}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(56,189,248,0.18),_#071022_78%)] border-sky-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <CharacterAvatar
                              characterId={outfitPreviewChar}
                              weaponKind={selectedWeapon}
                              weaponSkin={activeWeaponSkin}
                              outfitId={outfit.id}
                              outfitColor={inspectedOutfitColorId}
                              hairId={selectedHair}
                              hairColor={selectedHairColor}
                              eyesId={selectedEyes}
                              mouthId={selectedMouth}
                              earringId={selectedEarring}
                              hatId={outfit.isArmor ? 'none' : selectedHat}
                              showWeapon={false}
                              size={70}
                              animated={Boolean(outfit.isAnimated)}
                            />
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {outfit.name}
                            </div>
                            {outfit.isArmor && outfit.bonusAttributes ? (
                              <div className="mt-0.5 font-mono-num text-[9px] font-extrabold text-emerald-300 truncate">
                                +{outfit.bonusAttributes.defense ?? 0} DEF · +{outfit.bonusAttributes.attack ?? 0} ATQ
                              </div>
                            ) : null}
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipada</span>
                              ) : isOwned ? (
                                <span className="text-sky-300">Desbloqueada</span>
                              ) : outfit.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {outfit.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {outfit.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: ANIMATED WINGS / ASAS (5 Animated Wings purchasable with Moeda W!) */}
        {tab === 'wings' && (() => {
          const inspectedWing = WING_MAP[inspectedWingId] ?? WING_MAP.none;
          const isInspectedOwned =
            inspectedWing.id === 'none' || unlockedWings.includes(inspectedWing.id);
          const isInspectedEquipped = selectedWings === inspectedWing.id;
          const canAffordInspected =
            inspectedWing.currency === 'wDiamonds'
              ? wDiamonds >= inspectedWing.cost
              : coins >= inspectedWing.cost;
          const rarityStyle =
            inspectedWing.id === 'shadow_raven'
              ? {
                  label: 'Mítica · Sombria',
                  badge:
                    'bg-gradient-to-r from-purple-600/40 to-fuchsia-500/35 border-purple-400/80 text-purple-100',
                  border: 'border-purple-400/75',
                }
              : inspectedWing.rarity === 'mythic'
              ? {
                  label: 'Mítica · Animada',
                  badge:
                    'bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/75 text-amber-200',
                  border: 'border-orange-400/70',
                }
              : inspectedWing.rarity === 'legendary'
              ? {
                  label: 'Lendária · Animada',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedWing.rarity === 'epic'
              ? {
                  label: 'Épica · Animada',
                  badge: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200',
                  border: 'border-cyan-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="wings"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  {/* Live Animated Wing Showcase */}
                  <div
                    className={`relative shrink-0 w-[124px] sm:w-full h-[124px] sm:h-[158px] rounded-xl border flex items-end justify-center overflow-hidden pb-1 ${
                      inspectedWing.id === 'shadow_raven'
                        ? 'border-purple-400/45 bg-[radial-gradient(circle_at_50%_45%,_rgba(147,51,234,0.32),_#060918_78%)]'
                        : inspectedWing.id === 'angry_dragon'
                        ? 'border-orange-400/45 bg-[radial-gradient(circle_at_50%_45%,_rgba(249,115,22,0.28),_#070d1c_78%)]'
                        : 'border-purple-400/25 bg-[radial-gradient(circle_at_50%_45%,_rgba(168,85,247,0.22),_#071022_78%)]'
                    }`}
                  >
                    <CharacterAvatar
                      characterId={wingsPreviewChar}
                      weaponKind={selectedWeapon}
                      weaponSkin={activeWeaponSkin}
                      outfitId={selectedOutfit}
                      outfitColor={selectedOutfitColor}
                      wingsId={inspectedWing.id}
                      hairId={selectedHair}
                      hairColor={selectedHairColor}
                      eyesId={selectedEyes}
                      mouthId={selectedMouth}
                      earringId={selectedEarring}
                      hatId={selectedHat}
                      showWeapon={false}
                      size={144}
                      animated
                    />

                    {/* Top-left Rarity Tag */}
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    {/* Top-right Masc / Fem live preview switch */}
                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setWingsPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            wingsPreviewChar === opt.id
                              ? 'bg-purple-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                          title={
                            opt.id === 'masculino'
                              ? 'Visualizar no Masculino'
                              : 'Visualizar na Feminino'
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {inspectedWing.badgeLabel && (
                      <span
                        className={`absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide shadow ${
                          inspectedWing.id === 'shadow_raven'
                            ? 'bg-purple-400 text-slate-950'
                            : 'bg-amber-400/95 text-slate-950'
                        }`}
                      >
                        {inspectedWing.badgeLabel}
                      </span>
                    )}
                  </div>

                  {/* Wing Details */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedWing.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-4">
                        {inspectedWing.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-purple-400/25 text-purple-200">
                        Masculino &amp; Feminino
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-white/10 text-slate-300">
                        {inspectedWing.isAnimated ? 'Animação Contínua' : 'Sem asas'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Equip / Buy CTA */}
                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      {inspectedWing.id === 'none' ? 'Sem Asas Equipado' : 'Asa Equipada'}
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipWings?.(inspectedWing.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      {inspectedWing.id === 'none' ? 'Remover Asas' : 'Equipar Asa'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyWings?.(
                          inspectedWing.id,
                          inspectedWing.cost,
                          inspectedWing.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedWing.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedWing.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedWing.cost} ${inspectedWing.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedWing.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedWing.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* WINGS CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-400/25 text-[11px] sm:text-xs text-purple-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <Feather className="w-4 h-4 text-purple-300 shrink-0" />
                    <strong className="text-white">Asas Animadas:</strong> 5 asas fluidas disponíveis por Moeda W.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-purple-300 shrink-0">
                    {unlockedWings.length}/{WINGS.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {WINGS.map((wing) => {
                      const isOwned = wing.id === 'none' || unlockedWings.includes(wing.id);
                      const isEquipped = selectedWings === wing.id;
                      const isInspected = inspectedWing.id === wing.id;
                      const cardBadge =
                        wing.id === 'shadow_raven'
                          ? 'bg-gradient-to-r from-purple-600/40 to-fuchsia-500/35 border-purple-400/80 text-purple-100'
                          : wing.rarity === 'mythic'
                          ? 'bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/70 text-amber-200'
                          : wing.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : wing.rarity === 'epic'
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={wing.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedWingId(wing.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-purple-400/85 bg-[#14284f] ring-2 ring-purple-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {wing.rarity === 'mythic'
                                ? 'Mítica'
                                : wing.rarity === 'legendary'
                                ? 'Lendária'
                                : wing.rarity === 'epic'
                                ? 'Épica'
                                : 'Base'}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[78px] h-[78px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              wing.id === 'shadow_raven'
                                ? 'bg-[radial-gradient(circle_at_50%_45%,_rgba(147,51,234,0.28),_#060918_78%)] border-purple-400/35'
                                : wing.id === 'angry_dragon'
                                ? 'bg-[radial-gradient(circle_at_50%_45%,_rgba(249,115,22,0.26),_#070d1c_78%)] border-orange-400/35'
                                : isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(168,85,247,0.18),_#071022_78%)] border-purple-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <CharacterAvatar
                              characterId={wingsPreviewChar}
                              weaponKind={selectedWeapon}
                              weaponSkin={activeWeaponSkin}
                              outfitId={selectedOutfit}
                              outfitColor={selectedOutfitColor}
                              wingsId={wing.id}
                              hairId={selectedHair}
                              hairColor={selectedHairColor}
                              eyesId={selectedEyes}
                              mouthId={selectedMouth}
                              earringId={selectedEarring}
                              hatId={selectedHat}
                              showWeapon={false}
                              size={76}
                              animated={Boolean(wing.isAnimated)}
                            />
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {wing.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipada</span>
                              ) : isOwned ? (
                                <span className="text-purple-300">Desbloqueada</span>
                              ) : wing.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {wing.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {wing.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: HAIRSTYLES / CABELOS (5 Male + 5 Female + 12 Hair Dye Colors!) */}
        {tab === 'hairs' && (() => {
          const inspectedHair = HAIR_MAP[inspectedHairId] ?? HAIR_MAP.default;
          const isInspectedOwned =
            inspectedHair.id === 'default' || unlockedHairs.includes(inspectedHair.id);
          const isInspectedEquipped = selectedHair === inspectedHair.id;
          const canAffordInspected =
            inspectedHair.currency === 'wDiamonds'
              ? wDiamonds >= inspectedHair.cost
              : coins >= inspectedHair.cost;
          const activePreviewChar: CharacterId =
            inspectedHair.gender === 'unisex' ? hairPreviewChar : inspectedHair.gender;
          const hairPreviewOutfit: OutfitId = OUTFIT_MAP[selectedOutfit]?.hasHelmet
            ? 'default'
            : selectedOutfit;
          const filteredHairs = HAIRS.filter((h) => {
            if (hairGenderFilter === 'all') return true;
            return h.gender === 'unisex' || h.gender === hairGenderFilter;
          });
          const rarityStyle =
            inspectedHair.rarity === 'legendary'
              ? {
                  label: 'Lendário',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedHair.rarity === 'epic'
              ? {
                  label: 'Épico',
                  badge: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
                  border: 'border-fuchsia-400/45',
                }
              : inspectedHair.rarity === 'rare'
              ? {
                  label: 'Raro',
                  badge: 'bg-rose-500/20 border-rose-400/55 text-rose-200',
                  border: 'border-rose-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="hairs"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  {/* Live Animated Close-Up Stage */}
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[144px] rounded-xl border border-rose-400/25 bg-[radial-gradient(circle_at_50%_42%,_rgba(244,63,94,0.2),_#071022_78%)] flex items-end justify-center overflow-hidden">
                    <div className="transform scale-[1.24] translate-y-3 sm:scale-[1.28] sm:translate-y-4 pointer-events-none">
                      <CharacterAvatar
                        characterId={activePreviewChar}
                        weaponKind={selectedWeapon}
                        weaponSkin={activeWeaponSkin}
                        outfitId={hairPreviewOutfit}
                        outfitColor={selectedOutfitColor}
                        wingsId="none"
                        hairId={inspectedHair.id}
                        hairColor={inspectedHairColorId}
                        eyesId={selectedEyes}
                        mouthId={selectedMouth}
                        earringId={selectedEarring}
                        hatId="none"
                        showWeapon={false}
                        size={134}
                        animated
                      />
                    </div>

                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setHairPreviewChar(opt.id);
                            if (
                              inspectedHair.gender !== 'unisex' &&
                              inspectedHair.gender !== opt.id
                            ) {
                              setHairGenderFilter(opt.id);
                              const firstOfGender = HAIRS.find((h) => h.gender === opt.id);
                              if (firstOfGender) setInspectedHairId(firstOfGender.id);
                            }
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            activePreviewChar === opt.id
                              ? 'bg-rose-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                          title={
                            opt.id === 'masculino'
                              ? 'Visualizar no Masculino'
                              : 'Visualizar na Feminino'
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {inspectedHair.badgeLabel && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-rose-400/90 text-slate-950 text-[8.5px] font-black uppercase tracking-wide shadow">
                        {inspectedHair.badgeLabel}
                      </span>
                    )}
                  </div>

                  {/* Hair Details */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedHair.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedHair.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-rose-400/20 text-rose-200">
                        {inspectedHair.gender === 'masculino'
                          ? 'Corte Masculino'
                          : inspectedHair.gender === 'feminino'
                          ? 'Corte Feminino'
                          : 'Masculino & Feminino'}
                      </span>
                      {OUTFIT_MAP[selectedOutfit]?.hasHelmet && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-200">
                          Prévia sem elmo
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hair Paint Studio (12 Vibrant Hair Dyes!) */}
                {(() => {
                  const inspectedHairDye =
                    HAIR_COLOR_MAP[inspectedHairColorId] ?? HAIR_COLOR_MAP.original;
                  const isDyeOwned =
                    inspectedHairDye.id === 'original' ||
                    unlockedHairColors.includes(inspectedHairDye.id);
                  const isDyeEquipped = selectedHairColor === inspectedHairDye.id;
                  const canAffordDye =
                    inspectedHairDye.currency === 'wDiamonds'
                      ? wDiamonds >= inspectedHairDye.cost
                      : coins >= inspectedHairDye.cost;

                  return (
                    <div className="shrink-0 p-2 rounded-xl bg-[#071022]/90 border border-rose-400/22 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-extrabold text-rose-200 flex items-center gap-1">
                          <Palette className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                          Pintura do Cabelo: <span className="text-white">{inspectedHairDye.name}</span>
                        </span>
                        <span className="text-[9.5px] font-mono-num font-bold shrink-0">
                          {isDyeEquipped ? (
                            <span className="text-emerald-300">Aplicada</span>
                          ) : isDyeOwned ? (
                            <span className="text-sky-300">Sua</span>
                          ) : inspectedHairDye.currency === 'wDiamonds' ? (
                            <span className="text-sky-300">{inspectedHairDye.cost} W</span>
                          ) : (
                            <span className="text-amber-300">{inspectedHairDye.cost} Moedas</span>
                          )}
                        </span>
                      </div>

                      <div className="grid grid-cols-6 gap-1.5">
                        {HAIR_COLORS.map((dye) => {
                          const owned =
                            dye.id === 'original' || unlockedHairColors.includes(dye.id);
                          const equipped = selectedHairColor === dye.id;
                          const inspected = inspectedHairDye.id === dye.id;
                          return (
                            <button
                              key={dye.id}
                              type="button"
                              onClick={() => {
                                setInspectedHairColorId(dye.id);
                                if (owned) {
                                  sound.playCoin();
                                  onEquipHairColor?.(dye.id);
                                } else {
                                  sound.playClick();
                                }
                              }}
                              title={`${dye.name}${owned ? (equipped ? ' (Aplicada)' : '') : ` (${dye.cost} ${dye.currency === 'wDiamonds' ? 'W' : 'Moedas'})`}`}
                              className={`relative h-7 rounded-lg border transition-all flex items-center justify-center ${
                                inspected
                                  ? 'ring-2 ring-rose-300 border-white scale-[1.06]'
                                  : equipped
                                  ? 'border-emerald-400 ring-1 ring-emerald-400/60'
                                  : 'border-white/20 hover:border-white/55'
                              }`}
                              style={{
                                background:
                                  dye.id === 'original'
                                    ? 'linear-gradient(135deg, #6d3b1e 0%, #c084fc 50%, #f59e0b 100%)'
                                    : `linear-gradient(135deg, ${dye.baseHex} 0%, ${dye.shineHex} 100%)`,
                              }}
                            >
                              {equipped ? (
                                <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] stroke-[3]" />
                              ) : !owned ? (
                                <Lock className="w-2.5 h-2.5 text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>

                      {!isDyeOwned && (
                        <button
                          type="button"
                          disabled={!canAffordDye}
                          onClick={() => {
                            if (!canAffordDye) return;
                            sound.playVictory();
                            onBuyHairColor?.(
                              inspectedHairDye.id,
                              inspectedHairDye.cost,
                              inspectedHairDye.currency
                            );
                          }}
                          className={`tab-btn-interactive w-full min-h-[30px] px-2.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1.5 ${
                            canAffordDye
                              ? inspectedHairDye.currency === 'wDiamonds'
                                ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                                : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                              : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {inspectedHairDye.currency === 'wDiamonds' ? (
                            <WDiamondIcon size={13} />
                          ) : (
                            <GoldCoinIcon size={13} />
                          )}
                          <span>
                            {canAffordDye
                              ? `Comprar Tinta ${inspectedHairDye.name} (${inspectedHairDye.cost} ${inspectedHairDye.currency === 'wDiamonds' ? 'W' : 'Moedas'})`
                              : `Faltam ${inspectedHairDye.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedHairDye.cost})`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Primary Equip / Buy CTA */}
                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Cabelo Equipado
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipHair?.(inspectedHair.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Cabelo
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyHair?.(
                          inspectedHair.id,
                          inspectedHair.cost,
                          inspectedHair.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedHair.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedHair.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedHair.cost} ${inspectedHair.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedHair.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedHair.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* HAIRSTYLES CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                  <div className="rpg-tab-rail flex items-center gap-0.5 p-0.5 rounded-xl">
                    {(
                      [
                        { id: 'masculino', label: 'Masculino (5)' },
                        { id: 'feminino', label: 'Feminino (5)' },
                        { id: 'all', label: `Todos (${HAIRS.length})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setHairGenderFilter(f.id);
                          if (f.id === 'masculino' || f.id === 'feminino') {
                            setHairPreviewChar(f.id);
                          }
                        }}
                        className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                          hairGenderFilter === f.id
                            ? 'bg-rose-500/25 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <span className="font-mono-num text-[10px] font-bold text-rose-300 shrink-0">
                    {unlockedHairs.length}/{HAIRS.length} cortes
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {filteredHairs.map((hair) => {
                      const isOwned =
                        hair.id === 'default' || unlockedHairs.includes(hair.id);
                      const isEquipped = selectedHair === hair.id;
                      const isInspected = inspectedHair.id === hair.id;
                      const cardChar: CharacterId =
                        hair.gender === 'unisex' ? hairPreviewChar : hair.gender;
                      const cardBadge =
                        hair.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : hair.rarity === 'epic'
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                          : hair.rarity === 'rare'
                          ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={hair.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedHairId(hair.id);
                            if (hair.gender !== 'unisex') {
                              setHairPreviewChar(hair.gender);
                            }
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-rose-400/80 bg-[#14284f] ring-2 ring-rose-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {hair.gender === 'masculino'
                                ? 'Masc.'
                                : hair.gender === 'feminino'
                                ? 'Fem.'
                                : 'Base'}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(244,63,94,0.18),_#071022_78%)] border-rose-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <div className="transform scale-[1.34] translate-y-3 pointer-events-none">
                              <CharacterAvatar
                                characterId={cardChar}
                                weaponKind={selectedWeapon}
                                weaponSkin={activeWeaponSkin}
                                outfitId="default"
                                hairId={hair.id}
                                hairColor={inspectedHairColorId}
                                eyesId={selectedEyes}
                                mouthId={selectedMouth}
                                showWeapon={false}
                                size={70}
                              />
                            </div>
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {hair.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipado</span>
                              ) : isOwned ? (
                                <span className="text-rose-300">Desbloqueado</span>
                              ) : hair.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {hair.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {hair.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: EYES / OLHOS (10 Custom Expressive Eye Styles for Masculino & Feminino!) */}
        {tab === 'eyes' && (() => {
          const inspectedEyes = EYE_STYLE_MAP[inspectedEyesId] ?? EYE_STYLE_MAP.default;
          const isInspectedOwned =
            inspectedEyes.id === 'default' || unlockedEyes.includes(inspectedEyes.id);
          const isInspectedEquipped = selectedEyes === inspectedEyes.id;
          const canAffordInspected =
            inspectedEyes.currency === 'wDiamonds'
              ? wDiamonds >= inspectedEyes.cost
              : coins >= inspectedEyes.cost;
          const rarityStyle =
            inspectedEyes.rarity === 'legendary'
              ? {
                  label: 'Lendário',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedEyes.rarity === 'epic'
              ? {
                  label: 'Épico',
                  badge: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
                  border: 'border-fuchsia-400/45',
                }
              : inspectedEyes.rarity === 'rare'
              ? {
                  label: 'Raro',
                  badge: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200',
                  border: 'border-cyan-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="eyes"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE (Zoomed-in Face & Full Body Preview, M/F Toggle, Buy/Equip) */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  {/* Live Animated Close-Up Stage */}
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[146px] rounded-xl border border-cyan-400/25 bg-[radial-gradient(circle_at_50%_40%,_rgba(34,211,238,0.22),_#071022_78%)] flex items-end justify-center overflow-hidden">
                    <div className="transform scale-[1.32] translate-y-4 sm:scale-[1.38] sm:translate-y-5 pointer-events-none">
                      <CharacterAvatar
                        characterId={eyesPreviewChar}
                        weaponKind={selectedWeapon}
                        weaponSkin={activeWeaponSkin}
                        outfitId={selectedOutfit}
                        outfitColor={selectedOutfitColor}
                        wingsId={selectedWings}
                        hairId={selectedHair}
                        hairColor={selectedHairColor}
                        eyesId={inspectedEyes.id}
                        mouthId={selectedMouth}
                        earringId={selectedEarring}
                        hatId={selectedHat}
                        showWeapon={false}
                        size={134}
                        animated
                      />
                    </div>

                    {/* Top-left Rarity Tag */}
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    {/* Top-right Masc / Fem live preview switch */}
                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setEyesPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            eyesPreviewChar === opt.id
                              ? 'bg-cyan-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                          title={opt.id === 'masculino' ? 'Visualizar no Masculino' : 'Visualizar na Feminino'}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {inspectedEyes.badgeLabel && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-cyan-400/90 text-slate-950 text-[8.5px] font-black uppercase tracking-wide shadow">
                        {inspectedEyes.badgeLabel}
                      </span>
                    )}
                  </div>

                  {/* Eye Details */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedEyes.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedEyes.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-cyan-400/20 text-cyan-200">
                        Masculino &amp; Feminino
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-white/10 text-slate-300">
                        Sincronizado Online
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Equip / Buy CTA */}
                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Olhos Equipados
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipEyes?.(inspectedEyes.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Olhos
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyEyes?.(
                          inspectedEyes.id,
                          inspectedEyes.cost,
                          inspectedEyes.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedEyes.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedEyes.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedEyes.cost} ${inspectedEyes.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedEyes.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedEyes.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* EYES CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-[11px] sm:text-xs text-cyan-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <FaceEyesIcon size={16} />
                    <strong className="text-white">Olhos:</strong> 10 estilos exclusivos para Masculino e Feminino.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-cyan-300 shrink-0">
                    {unlockedEyes.length}/{EYE_STYLES.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {EYE_STYLES.map((eye) => {
                      const isOwned =
                        eye.id === 'default' || unlockedEyes.includes(eye.id);
                      const isEquipped = selectedEyes === eye.id;
                      const isInspected = inspectedEyes.id === eye.id;
                      const cardBadge =
                        eye.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : eye.rarity === 'epic'
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                          : eye.rarity === 'rare'
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={eye.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedEyesId(eye.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-cyan-400/80 bg-[#14284f] ring-2 ring-cyan-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {eye.badgeLabel ?? (eye.id === 'default' ? 'Base' : 'Olhos')}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(34,211,238,0.18),_#071022_78%)] border-cyan-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <div className="transform scale-[1.52] translate-y-4 pointer-events-none">
                              <CharacterAvatar
                                characterId={eyesPreviewChar}
                                weaponKind={selectedWeapon}
                                weaponSkin={activeWeaponSkin}
                                outfitId="default"
                                hairId={selectedHair}
                                hairColor={selectedHairColor}
                                eyesId={eye.id}
                                showWeapon={false}
                                size={70}
                              />
                            </div>
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {eye.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipado</span>
                              ) : isOwned ? (
                                <span className="text-cyan-300">Desbloqueado</span>
                              ) : eye.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {eye.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {eye.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: MOUTH ACCESSORIES / BOCA (5 Stylized Mouth Accessories for Masculino & Feminino!) */}
        {tab === 'mouth' && (() => {
          const inspectedMouth = MOUTH_ACCESSORY_MAP[inspectedMouthId] ?? MOUTH_ACCESSORY_MAP.none;
          const isInspectedOwned =
            inspectedMouth.id === 'none' || unlockedMouths.includes(inspectedMouth.id);
          const isInspectedEquipped = selectedMouth === inspectedMouth.id;
          const canAffordInspected =
            inspectedMouth.currency === 'wDiamonds'
              ? wDiamonds >= inspectedMouth.cost
              : coins >= inspectedMouth.cost;
          const rarityStyle =
            inspectedMouth.rarity === 'legendary'
              ? {
                  label: 'Lendário',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedMouth.rarity === 'epic'
              ? {
                  label: 'Épico',
                  badge: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
                  border: 'border-fuchsia-400/45',
                }
              : inspectedMouth.rarity === 'rare'
              ? {
                  label: 'Raro',
                  badge: 'bg-pink-500/20 border-pink-400/55 text-pink-200',
                  border: 'border-pink-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="mouth"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  {/* Live Animated Close-Up Stage */}
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[146px] rounded-xl border border-pink-400/25 bg-[radial-gradient(circle_at_50%_40%,_rgba(244,114,182,0.22),_#071022_78%)] flex items-end justify-center overflow-hidden">
                    <div className="transform scale-[1.34] translate-y-4 sm:scale-[1.4] sm:translate-y-5 pointer-events-none">
                      <CharacterAvatar
                        characterId={mouthPreviewChar}
                        weaponKind={selectedWeapon}
                        weaponSkin={activeWeaponSkin}
                        outfitId={selectedOutfit}
                        outfitColor={selectedOutfitColor}
                        wingsId={selectedWings}
                        hairId={selectedHair}
                        hairColor={selectedHairColor}
                        eyesId={selectedEyes}
                        mouthId={inspectedMouth.id}
                        earringId={selectedEarring}
                        hatId={selectedHat}
                        showWeapon={false}
                        size={134}
                        animated
                      />
                    </div>

                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setMouthPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            mouthPreviewChar === opt.id
                              ? 'bg-pink-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                          title={opt.id === 'masculino' ? 'Visualizar no Masculino' : 'Visualizar na Feminino'}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {inspectedMouth.badgeLabel && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-pink-400/90 text-slate-950 text-[8.5px] font-black uppercase tracking-wide shadow">
                        {inspectedMouth.badgeLabel}
                      </span>
                    )}
                  </div>

                  {/* Mouth Accessory Details */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedMouth.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedMouth.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-pink-400/20 text-pink-200">
                        Masculino &amp; Feminino
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-white/10 text-slate-300">
                        Sincronizado Online
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Equip / Buy CTA */}
                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Acessório Equipado
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipMouth?.(inspectedMouth.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Acessório
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyMouth?.(
                          inspectedMouth.id,
                          inspectedMouth.cost,
                          inspectedMouth.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedMouth.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedMouth.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedMouth.cost} ${inspectedMouth.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedMouth.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedMouth.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* MOUTH ACCESSORIES CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-pink-500/10 border border-pink-400/25 text-[11px] sm:text-xs text-pink-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <Smile className="w-4 h-4 text-pink-300 shrink-0" />
                    <strong className="text-white">Acessórios de Boca:</strong> 5 itens estilosos para Masculino e Feminino.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-pink-300 shrink-0">
                    {unlockedMouths.length}/{MOUTH_ACCESSORIES.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {MOUTH_ACCESSORIES.map((item) => {
                      const isOwned =
                        item.id === 'none' || unlockedMouths.includes(item.id);
                      const isEquipped = selectedMouth === item.id;
                      const isInspected = inspectedMouth.id === item.id;
                      const cardBadge =
                        item.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : item.rarity === 'epic'
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                          : item.rarity === 'rare'
                          ? 'bg-pink-500/20 border-pink-400/50 text-pink-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedMouthId(item.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-pink-400/80 bg-[#14284f] ring-2 ring-pink-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {item.badgeLabel ?? (item.id === 'none' ? 'Base' : 'Boca')}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(244,114,182,0.18),_#071022_78%)] border-pink-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <div className="transform scale-[1.52] translate-y-4 pointer-events-none">
                              <CharacterAvatar
                                characterId={mouthPreviewChar}
                                weaponKind={selectedWeapon}
                                weaponSkin={activeWeaponSkin}
                                outfitId="default"
                                hairId={selectedHair}
                                hairColor={selectedHairColor}
                                eyesId={selectedEyes}
                                mouthId={item.id}
                                showWeapon={false}
                                size={70}
                              />
                            </div>
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {item.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipado</span>
                              ) : isOwned ? (
                                <span className="text-pink-300">Desbloqueado</span>
                              ) : item.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {item.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {item.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: ANIMATED EARRINGS / BRINCOS (10 Animated Earrings for Masculino & Feminino!) */}
        {tab === 'earrings' && (() => {
          const inspectedEarring = EARRING_MAP[inspectedEarringId] ?? EARRING_MAP.none;
          const isInspectedOwned =
            inspectedEarring.id === 'none' || unlockedEarrings.includes(inspectedEarring.id);
          const isInspectedEquipped = selectedEarring === inspectedEarring.id;
          const canAffordInspected =
            inspectedEarring.currency === 'wDiamonds'
              ? wDiamonds >= inspectedEarring.cost
              : coins >= inspectedEarring.cost;
          const rarityStyle =
            inspectedEarring.rarity === 'mythic'
              ? {
                  label: 'Mítico · Animado',
                  badge: 'bg-gradient-to-r from-purple-600/35 to-fuchsia-500/35 border-purple-400/75 text-purple-100',
                  border: 'border-purple-400/65',
                }
              : inspectedEarring.rarity === 'legendary'
              ? {
                  label: 'Lendário · Animado',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedEarring.rarity === 'epic'
              ? {
                  label: 'Épico · Animado',
                  badge: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
                  border: 'border-fuchsia-400/45',
                }
              : inspectedEarring.rarity === 'rare'
              ? {
                  label: 'Raro · Animado',
                  badge: 'bg-sky-500/20 border-sky-400/55 text-sky-200',
                  border: 'border-sky-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="earrings"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[146px] rounded-xl border border-amber-400/25 bg-[radial-gradient(circle_at_50%_40%,_rgba(250,204,21,0.2),_#071022_78%)] flex items-end justify-center overflow-hidden">
                    <div className="transform scale-[1.46] translate-x-2 translate-y-4 sm:scale-[1.52] sm:translate-y-5 pointer-events-none">
                      <CharacterAvatar
                        characterId={earringPreviewChar}
                        weaponKind={selectedWeapon}
                        weaponSkin={activeWeaponSkin}
                        outfitId="default"
                        hairId={selectedHair}
                        hairColor={selectedHairColor}
                        eyesId={selectedEyes}
                        mouthId={selectedMouth}
                        earringId={inspectedEarring.id}
                        hatId="none"
                        showWeapon={false}
                        size={134}
                        animated
                      />
                    </div>

                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setEarringPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            earringPreviewChar === opt.id
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedEarring.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedEarring.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-amber-400/25 text-amber-200">
                        Animação fluida na orelha
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-white/10 text-slate-300">
                        Masculino &amp; Feminino
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Brinco Equipado
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipEarring?.(inspectedEarring.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Brinco
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyEarring?.(
                          inspectedEarring.id,
                          inspectedEarring.cost,
                          inspectedEarring.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedEarring.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedEarring.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedEarring.cost} ${inspectedEarring.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedEarring.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedEarring.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* EARRINGS CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] sm:text-xs text-amber-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <Gem className="w-4 h-4 text-amber-300 shrink-0" />
                    <strong className="text-white">Brincos Animados:</strong> 10 brincos com balanço e brilho em movimento.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                    {unlockedEarrings.length}/{EARRINGS.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {EARRINGS.map((item) => {
                      const isOwned =
                        item.id === 'none' || unlockedEarrings.includes(item.id);
                      const isEquipped = selectedEarring === item.id;
                      const isInspected = inspectedEarring.id === item.id;
                      const cardBadge =
                        item.rarity === 'mythic'
                          ? 'bg-purple-500/25 border-purple-400/60 text-purple-200'
                          : item.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : item.rarity === 'epic'
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                          : item.rarity === 'rare'
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedEarringId(item.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-amber-400/80 bg-[#14284f] ring-2 ring-amber-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {item.badgeLabel ?? (item.id === 'none' ? 'Base' : 'Animado')}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(250,204,21,0.16),_#071022_78%)] border-amber-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <div className="transform scale-[1.7] translate-x-2.5 translate-y-4 pointer-events-none">
                              <CharacterAvatar
                                characterId={earringPreviewChar}
                                weaponKind={selectedWeapon}
                                weaponSkin={activeWeaponSkin}
                                outfitId="default"
                                hairId={selectedHair}
                                hairColor={selectedHairColor}
                                eyesId={selectedEyes}
                                mouthId={selectedMouth}
                                earringId={item.id}
                                hatId="none"
                                showWeapon={false}
                                size={70}
                                animated={item.id !== 'none'}
                              />
                            </div>
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {item.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipado</span>
                              ) : isOwned ? (
                                <span className="text-amber-300">Desbloqueado</span>
                              ) : item.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {item.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {item.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: MODELED HATS / CHAPÉUS (10 Modeled Hats for Masculino & Feminino!) */}
        {tab === 'hats' && (() => {
          const inspectedHat = HAT_MAP[inspectedHatId] ?? HAT_MAP.none;
          const isInspectedOwned =
            inspectedHat.id === 'none' || unlockedHats.includes(inspectedHat.id);
          const isInspectedEquipped = selectedHat === inspectedHat.id;
          const canAffordInspected =
            inspectedHat.currency === 'wDiamonds'
              ? wDiamonds >= inspectedHat.cost
              : coins >= inspectedHat.cost;
          const rarityStyle =
            inspectedHat.rarity === 'mythic'
              ? {
                  label: 'Mítico',
                  badge: 'bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/75 text-amber-200',
                  border: 'border-orange-400/65',
                }
              : inspectedHat.rarity === 'legendary'
              ? {
                  label: 'Lendário',
                  badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
                  border: 'border-amber-400/55',
                }
              : inspectedHat.rarity === 'epic'
              ? {
                  label: 'Épico',
                  badge: 'bg-indigo-500/20 border-indigo-400/55 text-indigo-200',
                  border: 'border-indigo-400/45',
                }
              : inspectedHat.rarity === 'rare'
              ? {
                  label: 'Raro',
                  badge: 'bg-sky-500/20 border-sky-400/55 text-sky-200',
                  border: 'border-sky-400/45',
                }
              : {
                  label: 'Padrão',
                  badge: 'bg-slate-600/35 border-slate-400/40 text-slate-200',
                  border: 'border-sky-400/25',
                };

          return (
            <div
              key="hats"
              className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-arsenal-split gap-2.5 overflow-hidden"
            >
              {/* INSPECTOR SHOWCASE */}
              <section
                className={`shrink-0 sm:order-2 sm:min-h-0 sm:overflow-y-auto apk-thin-scroll p-2.5 sm:p-3 rounded-2xl border bg-gradient-to-br from-[#0e1e3d] via-[#0c1a34] to-[#081326] flex flex-col justify-between gap-2 ${rarityStyle.border}`}
              >
                <div className="flex sm:flex-col items-stretch gap-2.5">
                  <div className="relative shrink-0 w-[112px] sm:w-full h-[112px] sm:h-[150px] rounded-xl border border-indigo-400/25 bg-[radial-gradient(circle_at_50%_40%,_rgba(99,102,241,0.22),_#071022_78%)] flex items-end justify-center overflow-hidden pb-1">
                    <CharacterAvatar
                      characterId={hatPreviewChar}
                      weaponKind={selectedWeapon}
                      weaponSkin={activeWeaponSkin}
                      outfitId={selectedOutfit}
                      outfitColor={selectedOutfitColor}
                      wingsId={selectedWings}
                      hairId={selectedHair}
                      hairColor={selectedHairColor}
                      eyesId={selectedEyes}
                      mouthId={selectedMouth}
                      earringId={selectedEarring}
                      hatId={inspectedHat.id}
                      showWeapon={false}
                      size={136}
                      animated
                    />

                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase leading-none ${rarityStyle.badge}`}
                    >
                      {rarityStyle.label}
                    </span>

                    <div className="absolute top-1.5 right-1.5 flex items-center rounded-lg bg-[#050c1b]/88 border border-white/15 p-0.5 gap-0.5">
                      {(
                        [
                          { id: 'masculino', label: 'M' },
                          { id: 'feminino', label: 'F' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setHatPreviewChar(opt.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold transition-colors ${
                            hatPreviewChar === opt.id
                              ? 'bg-indigo-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                        {inspectedHat.name}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-3">
                        {inspectedHat.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-indigo-400/25 text-indigo-200">
                        Combina com armaduras e roupas
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#071022] border border-white/10 text-slate-300">
                        Visual · Sem atributos
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {isInspectedEquipped ? (
                    <div className="w-full min-h-[38px] rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Chapéu Equipado
                    </div>
                  ) : isInspectedOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCoin();
                        onEquipHat?.(inspectedHat.id);
                      }}
                      className="tab-btn-interactive w-full min-h-[38px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Equipar Chapéu
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAffordInspected}
                      onClick={() => {
                        if (!canAffordInspected) return;
                        sound.playVictory();
                        onBuyHat?.(
                          inspectedHat.id,
                          inspectedHat.cost,
                          inspectedHat.currency
                        );
                      }}
                      className={`tab-btn-interactive w-full min-h-[38px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-md ${
                        canAffordInspected
                          ? inspectedHat.currency === 'wDiamonds'
                            ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 hover:brightness-110'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-110'
                          : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {inspectedHat.currency === 'wDiamonds' ? (
                        <WDiamondIcon size={15} />
                      ) : (
                        <GoldCoinIcon size={15} />
                      )}
                      <span>
                        {canAffordInspected
                          ? `Comprar por ${inspectedHat.cost} ${inspectedHat.currency === 'wDiamonds' ? 'W' : 'Moedas'}`
                          : `Faltam ${inspectedHat.currency === 'wDiamonds' ? 'W' : 'Moedas'} (${inspectedHat.cost})`}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              {/* HATS CATALOG GRID */}
              <section className="flex-1 min-h-0 sm:order-1 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-400/25 text-[11px] sm:text-xs text-indigo-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <Crown className="w-4 h-4 text-indigo-300 shrink-0" />
                    <strong className="text-white">Chapéus Modelados:</strong> 10 chapéus exclusivos compatíveis com todas as armaduras.
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-indigo-300 shrink-0">
                    {unlockedHats.length}/{HATS.length}
                  </span>
                </div>

                <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {HATS.map((item) => {
                      const isOwned =
                        item.id === 'none' || unlockedHats.includes(item.id);
                      const isEquipped = selectedHat === item.id;
                      const isInspected = inspectedHat.id === item.id;
                      const cardBadge =
                        item.rarity === 'mythic'
                          ? 'bg-orange-500/25 border-orange-400/60 text-amber-200'
                          : item.rarity === 'legendary'
                          ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                          : item.rarity === 'epic'
                          ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                          : item.rarity === 'rare'
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'bg-slate-600/35 border-slate-500/40 text-slate-300';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedHatId(item.id);
                          }}
                          className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all relative ${
                            isInspected
                              ? 'border-indigo-400/80 bg-[#14284f] ring-2 ring-indigo-400/55 shadow-md'
                              : isEquipped
                              ? 'border-emerald-400/70 bg-emerald-500/10'
                              : isOwned
                              ? 'bg-[#0b1730] border-sky-400/20 hover:border-sky-400/45'
                              : 'bg-[#081122] border-slate-700/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold uppercase leading-none ${cardBadge}`}
                            >
                              {item.badgeLabel ?? (item.id === 'none' ? 'Base' : 'Chapéu')}
                            </span>
                            {isEquipped ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : !isOwned ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>

                          <div
                            className={`w-[72px] h-[72px] rounded-xl border flex items-end justify-center shrink-0 overflow-hidden ${
                              isOwned
                                ? 'bg-[radial-gradient(circle_at_50%_40%,_rgba(99,102,241,0.18),_#071022_78%)] border-indigo-400/22'
                                : 'bg-[#050b18] border-slate-800'
                            }`}
                          >
                            <CharacterAvatar
                              characterId={hatPreviewChar}
                              weaponKind={selectedWeapon}
                              weaponSkin={activeWeaponSkin}
                              outfitId="default"
                              hairId={selectedHair}
                              hairColor={selectedHairColor}
                              eyesId={selectedEyes}
                              mouthId={selectedMouth}
                              earringId={selectedEarring}
                              hatId={item.id}
                              showWeapon={false}
                              size={74}
                            />
                          </div>

                          <div className="w-full min-w-0 leading-tight">
                            <div className="font-display text-[11px] font-extrabold text-white truncate">
                              {item.name}
                            </div>
                            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono-num text-[10px] font-bold">
                              {isEquipped ? (
                                <span className="text-emerald-300">Equipado</span>
                              ) : isOwned ? (
                                <span className="text-indigo-300">Desbloqueado</span>
                              ) : item.currency === 'wDiamonds' ? (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <WDiamondIcon size={11} />
                                  {item.cost} W
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <GoldCoinIcon size={11} />
                                  {item.cost}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* TAB: PETS (Naturally Proportioned Responsive Grid + Collar & Pendants Customizer) */}
        {tab === 'pets' && (
          <div key="pets" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            <div className="shrink-0 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-100 flex items-center gap-2">
              <PetCompanionIcon size={17} />
              <span className="truncate">
                <strong className="text-white">Pets &amp; Coleiras:</strong> todos os pets usam coleira e desbloqueiam pingentes a cada 100 partidas (até 500 Cravejado de Diamantes) + Letra VIP.
              </span>
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1 space-y-2.5">
              {/* Collar & Mastery Pendants Customizer */}
              <PetCollarPanel
                petId={inspectedPetId}
                progress={progress}
                owned={unlockedPets.includes(inspectedPetId)}
                onSelectPetPendant={onSelectPetPendant}
                onSelectPetPendantLetter={onSelectPetPendantLetter}
                onOpenVip={() => setTab('vip')}
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
                {PETS.map((pet) => {
                  const owned = unlockedPets.includes(pet.id);
                  const equipped = selectedPet === pet.id;
                  const inspecting = inspectedPetId === pet.id;
                  const isW = pet.currency === 'wDiamonds';
                  const canAfford = isW ? wDiamonds >= pet.cost : coins >= pet.cost;
                  const petPendantInfo = getEquippedPetPendantInfo(progress, pet.id);
                  const petMatches = progress?.petMatches?.[pet.id] ?? 0;
                  const pendantLabel =
                    petPendantInfo.pendant === 'vip_letter'
                      ? `VIP · ${petPendantInfo.letter}`
                      : petPendantInfo.pendant !== 'none'
                      ? PET_PENDANT_MAP[petPendantInfo.pendant]?.shortName ?? petPendantInfo.pendant
                      : null;

                  const attrEntries: Array<{ label: string; value: string; tone: string }> = [];
                  if (pet.attributes.bonusHp > 0) {
                    attrEntries.push({
                      label: 'Vida',
                      value: `+${pet.attributes.bonusHp}`,
                      tone: 'bg-rose-500/12 text-rose-200 border-rose-400/25',
                    });
                  }
                  if (pet.attributes.bonusDamagePct > 0) {
                    attrEntries.push({
                      label: 'Dano',
                      value: `+${pet.attributes.bonusDamagePct}%`,
                      tone: 'bg-amber-500/12 text-amber-200 border-amber-400/25',
                    });
                  }
                  if (pet.attributes.bonusCoinsPct > 0) {
                    attrEntries.push({
                      label: 'Ouro',
                      value: `+${pet.attributes.bonusCoinsPct}%`,
                      tone: 'bg-yellow-500/12 text-yellow-200 border-yellow-400/25',
                    });
                  }
                  if (pet.attributes.bonusXpPct > 0) {
                    attrEntries.push({
                      label: 'XP',
                      value: `+${pet.attributes.bonusXpPct}%`,
                      tone: 'bg-sky-500/12 text-sky-200 border-sky-400/25',
                    });
                  }

                  return (
                    <div
                      key={pet.id}
                      onClick={() => {
                        sound.playClick();
                        setInspectedPetId(pet.id);
                      }}
                      className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2 cursor-pointer transition ${
                        equipped
                          ? 'bg-emerald-500/10 border-emerald-400/65 ring-1 ring-emerald-400/30'
                          : inspecting
                          ? 'bg-amber-500/10 border-amber-400/65 ring-1 ring-amber-400/30'
                          : 'rpg-tile hover:border-sky-400/40'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0">
                            <h3 className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight truncate">
                              {pet.name}
                            </h3>
                            <div className="text-[10px] font-semibold text-slate-400 truncate">
                              {pet.movementType === 'flying' ? 'Voador' : 'Terrestre'}
                              {owned && (
                                <span className="font-mono-num text-amber-200/90">
                                  {' '}
                                  · {petMatches}p
                                </span>
                              )}
                            </div>
                          </div>
                          {equipped && (
                            <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        <div
                          className="relative w-full h-24 rounded-xl border border-sky-400/20 flex items-center justify-center overflow-hidden px-1"
                          style={{
                            background:
                              pet.movementType === 'flying'
                                ? 'radial-gradient(circle at 50% 45%, #2b2259 0%, #091326 80%)'
                                : 'radial-gradient(circle at 50% 45%, #123845 0%, #091326 80%)',
                          }}
                        >
                          <PetPreview
                            petId={pet.id}
                            pendant={petPendantInfo.pendant}
                            pendantLetter={petPendantInfo.letter}
                            size={88}
                            wide
                            animated
                          />
                          {owned && pendantLabel && (
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-amber-300/45 text-[9px] font-extrabold text-amber-200 leading-none">
                              {pendantLabel}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-1">
                          {attrEntries.map((item) => (
                            <div
                              key={item.label}
                              className={`px-1.5 py-1 rounded-lg border text-center ${item.tone}`}
                            >
                              <div className="font-mono-num text-[11px] font-extrabold leading-tight">
                                {item.value}
                              </div>
                              <div className="text-[9px] font-semibold opacity-85">
                                {item.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {owned ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              setInspectedPetId(pet.id);
                              onEquipPet(equipped ? '' : pet.id);
                            }}
                            className={`tab-btn-interactive flex-1 min-h-[34px] px-2 rounded-xl text-xs font-bold ${
                              equipped
                                ? 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {equipped ? 'Desequipar' : 'Equipar'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              setInspectedPetId(pet.id);
                            }}
                            className={`tab-btn-interactive min-h-[34px] px-2 rounded-xl text-[11px] font-extrabold border ${
                              inspecting
                                ? 'bg-amber-400/22 border-amber-300/75 text-amber-200'
                                : 'bg-[#08142b] hover:bg-[#102448] border-sky-400/25 text-sky-200'
                            }`}
                            title="Personalizar coleira e pingente"
                          >
                            Coleira
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playCoin();
                            setInspectedPetId(pet.id);
                            onBuyPet(pet.id, pet.cost, pet.currency);
                          }}
                          className={`tab-btn-interactive w-full min-h-[36px] px-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 ${
                            canAfford
                              ? isW
                                ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed'
                          }`}
                        >
                          {isW ? <WDiamondIcon size={13} /> : <GoldCoinIcon size={13} />}
                          {pet.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: DEATH EFFECTS */}
        {tab === 'death_effects' && (
          <div key="death_effects" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                <WDiamondIcon size={17} />
                Efeitos de Morte ({DEATH_EFFECTS.length})
              </h3>
              <span className="text-[11px] text-slate-400">
                Lápide grátis · Especiais com Moeda W
              </span>
            </div>

            <div className="apk-scroll-area apk-thin-scroll">
              <div className="grid grid-cols-1 sm:grid-cols-2 apk-2col-landscape gap-3 content-start">
                {DEATH_EFFECTS.map((effect) => {
                  const isOwned = unlockedDeathEffects.includes(effect.id);
                  const isEquipped = selectedDeathEffect === effect.id;
                  const isFreeDefault = effect.cost === 0;
                  const isW = effect.currency === 'wDiamonds';
                  const balance = isW ? wDiamonds : coins;
                  const canAfford = balance >= effect.cost;

                  return (
                    <div
                      key={effect.id}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                        isEquipped
                          ? 'border-emerald-400/65 bg-emerald-500/10 ring-1 ring-emerald-400/25'
                          : isW && !isFreeDefault
                          ? 'rpg-tile !border-sky-400/30'
                          : 'rpg-tile'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="shrink-0 w-12 h-12 rounded-xl bg-[#071022] border border-sky-400/22 flex items-center justify-center relative">
                          {renderEffectIcon(effect.id)}
                          {effect.isNew && (
                            <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[9px] font-extrabold">
                              NOVO
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-display text-base font-bold text-white">
                              {effect.name}
                            </h4>
                            {isFreeDefault ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-extrabold uppercase">
                                Grátis
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-extrabold flex items-center gap-1">
                                <WDiamondIcon size={11} />
                                {effect.cost} W
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300 mt-1 leading-snug">
                            {effect.description}
                          </p>
                        </div>
                      </div>

                      {isOwned ? (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onEquipDeathEffect(effect.id);
                          }}
                          className={`tab-btn-interactive w-full min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 ${
                            isEquipped
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/32 text-sky-100'
                          }`}
                        >
                          {isEquipped && <Check className="w-4 h-4" />}
                          {isEquipped ? 'Equipado' : 'Equipar Efeito'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            if (!canAfford) return;
                            sound.playCoin();
                            onBuyDeathEffect(effect.id, effect.cost, effect.currency);
                          }}
                          className={`tab-btn-interactive w-full min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 ${
                            canAfford
                              ? isW
                                ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed'
                          }`}
                        >
                          {isW ? <WDiamondIcon size={15} /> : <GoldCoinIcon size={15} />}
                          {canAfford
                            ? `Comprar por ${effect.cost} ${isW ? 'W' : 'moedas'}`
                            : `${effect.cost} ${isW ? 'W' : 'moedas'} (faltam ${effect.cost - balance})`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: COSMETICS (Fundos & Molduras in Clean Multi-Col Grids) */}
        {tab === 'cosmetics' && (
          <div key="cosmetics" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="rpg-tab-rail grid grid-cols-3 gap-1 p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCosmeticsSubTab('backgrounds');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 ${
                    cosmeticsSubTab === 'backgrounds'
                      ? 'bg-sky-500/24 text-white border border-sky-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <WDiamondIcon size={13} />
                  Fundos ({PROFILE_EFFECTS.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCosmeticsSubTab('frames');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 ${
                    cosmeticsSubTab === 'frames'
                      ? 'bg-sky-500/24 text-white border border-sky-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <FrameGemIcon size={14} />
                  Molduras ({totalCustomFrames})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCosmeticsSubTab('bubbles');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 ${
                    cosmeticsSubTab === 'bubbles'
                      ? 'bg-sky-500/24 text-white border border-sky-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5 text-amber-300" />
                  Balões ({CHAT_BUBBLES.length})
                </button>
              </div>

              {cosmeticsSubTab === 'frames' && (
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', label: 'Todos' },
                      { id: 'elemental', label: 'Elemental' },
                      { id: 'celestial', label: 'Celestial' },
                      { id: 'sombrio', label: 'Sombrio' },
                      { id: 'realeza', label: 'Realeza' },
                      { id: 'aventura', label: 'Aventura' },
                    ] as const
                  ).map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setFrameTheme(tf.id);
                      }}
                      className={`tab-btn-interactive shrink-0 min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold border whitespace-nowrap ${
                        frameTheme === tf.id
                          ? 'bg-sky-400/22 border-sky-300/55 text-sky-100'
                          : 'bg-[#081226] border-sky-400/14 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              {cosmeticsSubTab === 'backgrounds' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {PROFILE_EFFECTS.map((fx) => {
                    const isOwned = unlockedProfileEffects.includes(fx.id) || fx.cost === 0;
                    const isEquipped = selectedProfileEffect === fx.id;
                    const canAfford = wDiamonds >= fx.cost;
                    const isLightBg = fx.id === 'golden_sparks';

                    return (
                      <div
                        key={fx.id}
                        className={`rounded-2xl border overflow-hidden flex flex-col justify-between bg-[#0f1d36] ${
                          isEquipped
                            ? 'border-emerald-400/65 ring-1 ring-emerald-400/30'
                            : 'border-sky-400/16'
                        }`}
                      >
                        <div className="relative p-3.5 bg-[#081226] flex flex-col justify-end min-h-[96px]">
                          <ProfileEffectBackdrop effectId={fx.id} />
                          <div className="relative z-10">
                            <div
                              className={`font-display font-bold text-sm sm:text-base ${
                                isLightBg ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              {fx.name}
                            </div>
                            <p
                              className={`text-[11px] mt-0.5 line-clamp-2 ${
                                isLightBg ? 'text-slate-700' : 'text-slate-200'
                              }`}
                            >
                              {fx.description}
                            </p>
                          </div>
                        </div>

                        <div className="p-2.5 bg-[#0c172c] border-t border-sky-400/12 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-sky-300">
                            {fx.cost === 0 ? 'Padrão' : 'Exclusivo W'}
                          </span>
                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onEquipProfileEffect(fx.id);
                              }}
                              className={`tab-btn-interactive min-h-[34px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-100'
                              }`}
                            >
                              {isEquipped && <Check className="w-3.5 h-3.5" />}
                              {isEquipped ? 'Ativo' : 'Equipar'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                if (!canAfford) return;
                                sound.playCoin();
                                onBuyProfileEffect(fx.id, fx.cost, 'wDiamonds');
                              }}
                              className={`tab-btn-interactive min-h-[34px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 font-mono-num ${
                                canAfford
                                  ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                                  : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed'
                              }`}
                            >
                              <WDiamondIcon size={14} />
                              {fx.cost} W
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : cosmeticsSubTab === 'frames' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
                  {customShopFrames.map((frame) => {
                    const isOwned = unlockedFrames.includes(frame.id);
                    const isEquipped = selectedFrame === frame.id;
                    const mission =
                      progress && frame.getProgress
                        ? frame.getProgress(progress)
                        : { current: 0, target: 100, completed: false };
                    const pct = Math.min(
                      100,
                      Math.round((mission.current / Math.max(1, mission.target)) * 100)
                    );

                    return (
                      <div
                        key={frame.id}
                        className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                          isEquipped
                            ? 'border-emerald-400/65 bg-emerald-500/10 ring-1 ring-emerald-400/30'
                            : !isOwned && mission.completed
                            ? 'border-amber-400/65 bg-amber-500/10'
                            : 'rpg-tile'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="rounded-xl bg-[#071022]/90 border border-sky-400/14 py-2.5 px-2 flex items-center justify-center min-h-[82px]">
                            <FramedAvatar
                              avatarId={selectedAvatarId}
                              characterId={selectedCharacter}
                              weaponKind={selectedWeapon}
                              weaponSkin={activeWeaponSkin}
                              outfitId={selectedOutfit}
                              outfitColor={selectedOutfitColor}
                              wingsId={selectedWings}
                              hairId={selectedHair}
                              hairColor={selectedHairColor}
                              eyesId={selectedEyes}
                              mouthId={selectedMouth}
                              earringId={selectedEarring}
                              hatId={selectedHat}
                              frameId={frame.id}
                              size={58}
                              animated
                            />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white truncate">
                              {frame.name}
                            </div>
                            {frame.missionLabel && (
                              <p className="text-[10px] text-slate-300 leading-snug line-clamp-2 mt-0.5">
                                {frame.missionLabel}
                              </p>
                            )}
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                              <span>{pct}%</span>
                              <span>
                                {mission.current}/{mission.target}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#060f21] overflow-hidden">
                              <div
                                className={`h-full transition-transform origin-left duration-300 ${
                                  isOwned || mission.completed ? 'bg-emerald-400' : 'bg-sky-400'
                                }`}
                                style={{ transform: `scaleX(${Math.max(0.02, pct / 100)})` }}
                              />
                            </div>
                          </div>
                        </div>

                        {isOwned ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              onEquipFrame?.(frame.id);
                            }}
                            className={`tab-btn-interactive w-full min-h-[34px] px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 ${
                              isEquipped
                                ? 'bg-emerald-600 text-white'
                                : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/32 text-sky-100'
                            }`}
                          >
                            {isEquipped && <Check className="w-3.5 h-3.5" />}
                            {isEquipped ? 'Equipada' : 'Equipar'}
                          </button>
                        ) : mission.completed ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playVipUnlock();
                              onClaimFrame?.(frame.id, frame.rewardCoins ?? 0);
                            }}
                            className="tab-btn-interactive w-full min-h-[34px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            Resgatar{frame.rewardCoins ? ` (+${frame.rewardCoins})` : ''}
                          </button>
                        ) : (
                          <div className="w-full min-h-[34px] px-2.5 rounded-xl bg-[#071022] border border-sky-400/14 text-slate-400 text-[11px] font-semibold flex items-center justify-center font-mono-num">
                            Missão ({pct}%)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {CHAT_BUBBLES.map((bubble) => {
                    const isOwned =
                      bubble.costW === 0 || unlockedChatBubbles.includes(bubble.id);
                    const isEquipped = selectedChatBubble === bubble.id;
                    const canAfford = wDiamonds >= bubble.costW;
                    const sampleEmoji =
                      bubble.id === 'inferno_magma'
                        ? 'boom'
                        : bubble.id === 'ice_crystal'
                        ? 'cold'
                        : bubble.id === 'royal_gold'
                        ? 'cool'
                        : bubble.id === 'galaxy_prism'
                        ? 'love'
                        : bubble.id === 'neon_cyber'
                        ? 'eyes'
                        : 'wink';
                    const sampleText =
                      bubble.id === 'inferno_magma'
                        ? 'Na mosca!'
                        : bubble.id === 'ice_crystal'
                        ? 'Congelou!'
                        : bubble.id === 'royal_gold'
                        ? 'GG Rei!'
                        : bubble.id === 'galaxy_prism'
                        ? 'Lendário!'
                        : bubble.id === 'neon_cyber'
                        ? 'Boa mira!'
                        : 'Boa!';
                    const rarityMeta =
                      bubble.rarity === 'mythic'
                        ? { label: 'Mítico', cls: 'text-fuchsia-300 border-fuchsia-400/40 bg-fuchsia-500/15' }
                        : bubble.rarity === 'legendary'
                        ? { label: 'Lendário', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15' }
                        : bubble.rarity === 'epic'
                        ? { label: 'Épico', cls: 'text-purple-300 border-purple-400/40 bg-purple-500/15' }
                        : bubble.rarity === 'rare'
                        ? { label: 'Raro', cls: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/15' }
                        : { label: 'Clássico', cls: 'text-slate-300 border-slate-500/40 bg-slate-500/15' };

                    return (
                      <div
                        key={bubble.id}
                        className={`rounded-2xl border overflow-hidden flex flex-col justify-between bg-[#0f1d36] ${
                          isEquipped
                            ? 'border-emerald-400/65 ring-1 ring-emerald-400/30'
                            : 'border-sky-400/16'
                        }`}
                      >
                        <div className="relative h-28 flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.16),rgba(7,16,34,0.92)_75%)] border-b border-white/10 p-3">
                          <ChatBubblePreview
                            bubbleId={bubble.id}
                            text={sampleText}
                            emojiId={sampleEmoji}
                          />
                          <span
                            className={`absolute top-2 left-2 rounded-md border px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${rarityMeta.cls}`}
                          >
                            {rarityMeta.label}
                          </span>
                          {isEquipped && (
                            <span className="absolute top-2 right-2 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-950">
                              Equipado
                            </span>
                          )}
                        </div>
                        <div className="p-3 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-display text-sm font-extrabold text-white truncate">
                              {bubble.name}
                            </div>
                            <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                              {bubble.description}
                            </div>
                          </div>
                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onEquipChatBubble?.(bubble.id);
                              }}
                              className={`tab-btn-interactive shrink-0 min-h-[34px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/32 text-sky-100'
                              }`}
                            >
                              {isEquipped && <Check className="w-3.5 h-3.5" />}
                              {isEquipped ? 'Em uso' : 'Equipar'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                if (!canAfford) return;
                                sound.playVipUnlock();
                                onBuyChatBubble?.(bubble.id, bubble.costW);
                              }}
                              className={`tab-btn-interactive shrink-0 min-h-[34px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 font-mono-num ${
                                canAfford
                                  ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                                  : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed'
                              }`}
                            >
                              <WDiamondIcon size={14} />
                              {bubble.costW} W
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: RECHARGE & VIP 1..16 */}
        {tab === 'vip' && (
          <div key="vip" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            {/* Compact VIP Status Bar */}
            <div className="shrink-0 px-3 py-2 rounded-2xl bg-gradient-to-br from-[#0e2046] via-[#101c3a] to-[#1b1b42] border border-amber-400/32 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#071022]/85 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <VipCrownIcon size={20} />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-extrabold leading-tight truncate">
                    {currentVipTier ? currentVipTier.name : 'Sem VIP (VIP 0)'}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono-num text-slate-300">
                    <span>
                      {nextVipTier
                        ? `Próx: VIP ${nextVipTier.level} (${formatBrl(nextVipTier.minSpentBrl)})`
                        : 'VIP Máximo!'}
                    </span>
                    <span className="text-amber-300 font-bold">{vipProgressPct}%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:block w-24 h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-transform origin-left duration-300"
                    style={{ transform: `scaleX(${Math.max(0.03, vipProgressPct / 100)})` }}
                  />
                </div>
                <span className="font-mono-num text-xs font-extrabold text-amber-300">
                  {formatBrl(totalSpentBrl)}
                </span>
              </div>
            </div>

            {/* Sub-Section Switcher */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="grid grid-cols-3 gap-1 p-0.5 rpg-tab-rail rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setVipSection('w');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-2.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1 ${
                    vipSection === 'w'
                      ? 'bg-sky-500/24 text-white border border-sky-400/50'
                      : 'text-slate-400 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <WDiamondIcon size={14} />
                  Moedas W
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setVipSection('keys');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-2.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1 ${
                    vipSection === 'keys'
                      ? 'bg-amber-400/24 text-amber-100 border border-amber-400/50'
                      : 'text-amber-300/85 hover:text-amber-100 border border-transparent'
                  }`}
                >
                  <GachaKeyIcon size={14} />
                  Chaves (R$)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setVipSection('tiers');
                  }}
                  className={`tab-btn-interactive min-h-[32px] px-2.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1 ${
                    vipSection === 'tiers'
                      ? 'bg-amber-500/24 text-amber-100 border border-amber-400/50'
                      : 'text-slate-400 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <VipCrownIcon size={14} />
                  VIP 1–16
                </button>
              </div>

              <div className="flex items-center gap-1 shrink-0" title="Formas de pagamento aceitas">
                <PixPaymentIcon size={16} />
                <CardPaymentIcon size={16} />
                <DebitCardIcon size={16} />
                <BoletoBarcodeIcon size={16} />
                <WalletPayIcon size={16} />
              </div>
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              {vipSection === 'w' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
                  {RECHARGE_PACKAGES.map((pack) => {
                    const totalW = pack.wDiamonds + pack.bonusW;
                    return (
                      <div
                        key={pack.id}
                        className={`p-3 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                          pack.popular
                            ? 'border-sky-400/65 bg-sky-500/12 ring-1 ring-sky-400/25'
                            : 'rpg-tile'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-xl bg-[#071022] border border-sky-400/25 flex items-center justify-center shrink-0">
                            <WDiamondIcon size={24} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-xs text-white truncate">
                              {pack.label}
                            </div>
                            <div className="font-mono-num text-sm sm:text-base font-extrabold text-sky-300">
                              {totalW.toLocaleString('pt-BR')} W
                            </div>
                            <div className="text-[10px] font-medium text-emerald-300 truncate">
                              {pack.wDiamonds.toLocaleString('pt-BR')} + {pack.bonusW} bônus
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setPendingCheckout({
                              packageId: pack.id,
                              label: pack.label,
                              amountBrl: pack.priceBrl,
                              wDiamondsGranted: totalW,
                            });
                          }}
                          className="tab-btn-interactive w-full min-h-[38px] px-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold font-mono-num flex items-center justify-center"
                        >
                          {formatBrl(pack.priceBrl)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {vipSection === 'keys' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
                  {KEY_RECHARGE_PACKAGES.map((pack) => {
                    const totalKeys = pack.keys + pack.bonusKeys;
                    return (
                      <div
                        key={pack.id}
                        className={`p-3 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                          pack.popular
                            ? 'border-amber-400/65 bg-amber-500/12 ring-1 ring-amber-400/25'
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
                            <div className="text-[10px] font-medium text-emerald-300 truncate">
                              {pack.bonusKeys > 0
                                ? `${pack.keys} + ${pack.bonusKeys} bônus`
                                : 'Liberação instantânea'}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setPendingCheckout({
                              packageId: pack.id,
                              label: pack.label,
                              amountBrl: pack.priceBrl,
                              wDiamondsGranted: 0,
                              keysGranted: totalKeys,
                            });
                          }}
                          className="tab-btn-interactive w-full min-h-[38px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold font-mono-num flex items-center justify-center"
                        >
                          {formatBrl(pack.priceBrl)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {vipSection === 'tiers' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {VIP_TIERS.map((tier) => {
                    const unlocked = vipLevel >= tier.level;
                    const remainingBrl = Math.max(
                      1.9,
                      Math.round(Math.max(0, tier.minSpentBrl - totalSpentBrl) * 100) / 100
                    );
                    const directWGrant = Math.round(remainingBrl * 25) + tier.bonusWOnReach;

                    return (
                      <div
                        key={tier.level}
                        className={`p-3 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                          unlocked ? 'border-emerald-400/45 bg-emerald-500/10' : 'rpg-tile'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <VipBadge vipLevel={tier.level} size="sm" />
                            <span className="text-[11px] font-mono-num font-bold text-slate-400">
                              {formatBrl(tier.minSpentBrl)}
                            </span>
                          </div>
                          <div className="font-display font-bold text-sm text-white mt-1.5 truncate">
                            {tier.name}
                          </div>
                          <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-300">
                            {tier.perks.slice(0, 3).map((perk) => (
                              <li key={perk} className="flex items-start gap-1">
                                <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{perk}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {unlocked ? (
                          <div className="min-h-[36px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-extrabold flex items-center justify-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            VIP {tier.level} Ativo
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setPendingCheckout({
                                packageId: `vip_upgrade_${tier.level}`,
                                label: `Ativar ${tier.name}`,
                                amountBrl: remainingBrl,
                                wDiamondsGranted: directWGrant,
                                targetVipLevel: tier.level,
                              });
                            }}
                            className="tab-btn-interactive w-full min-h-[36px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1"
                          >
                            <Lock className="w-3 h-3" />
                            Ativar · {formatBrl(remainingBrl)}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Full Payment Checkout Modal (lazy-loaded on demand) */}
      {pendingCheckout && (
        <Suspense fallback={null}>
          <PaymentCheckoutModal
            request={pendingCheckout}
            playerNick={progress?.playerNick || 'Jogador W'}
            playerEmail={playerEmail}
            onClose={() => setPendingCheckout(null)}
            onPaymentConfirmed={handlePaymentConfirmed}
          />
        </Suspense>
      )}
    </div>
  );
}
