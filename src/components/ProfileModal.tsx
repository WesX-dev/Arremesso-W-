import type { User as FirebaseUser } from '@firebase/auth';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Gem,
  LogIn,
  LogOut,
  Pencil,
  Sparkles,
} from './Icons';
import { memo, useEffect, useMemo, useState } from 'react';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  DIAMOND_SKIN_KILL_REQUIREMENT,
  GOLD_SKIN_KILL_REQUIREMENT,
  MAX_ATTRIBUTE_LEVEL,
  ZERO_CHARACTER_ATTRIBUTES,
  getEquippedWeaponSkin,
  getWeaponKillCount,
  isWeaponDiamondUnlocked,
  isWeaponGoldUnlocked,
} from '../game/attributes';
import {
  PROFILE_EFFECTS,
  PROFILE_FRAMES,
  TITLES,
} from '../game/cosmetics';
import {
  CHARACTERS,
  DEATH_EFFECTS,
  PETS,
  PET_PENDANT_MAP,
  WEAPONS,
  getEquippedPetPendantInfo,
  getLevelInfo,
} from '../game/data';
import {
  CHAMPION_MIN_POINTS,
  GLOBAL_TOP100_MIN_POINTS,
  RANK_DIVISIONS,
  RANK_TIERS,
  getPointsForRank,
  getRankFromPoints,
} from '../game/ranks';
import { sound } from '../game/sound';
import { CHARACTER_CHANGE_COST_W, NICK_CHANGE_COST_W } from '../game/storage';
import {
  CharacterId,
  DeathEffectId,
  OwnedPetId,
  PetId,
  PetPendantId,
  PlayerProgress,
  ProfileAvatarId,
  ProfileEffectId,
  ProfileFrameId,
  TitleId,
  TitleRarity,
  WeaponKind,
  WeaponSkinId,
} from '../game/types';
import { CharacterAvatar, PetPreview, WeaponPreview } from './CharacterAvatar';
import { PetCollarPanel } from './PetCollarPanel';
import {
  CurrencyCounter,
  FramedAvatar,
  ProfileEffectBackdrop,
  TitleCrestBadge,
  VipBadge,
  WDiamondIcon,
} from './CurrencyBadges';
import {
  AttributePearlIcon,
  AttributesGemTabIcon,
  AvatarMaskIcon,
  BattleSwordsIcon,
  CloudSyncIcon,
  FrameGemIcon,
  InventoryBagIcon,
  KoFlameIcon,
  MobileBackArrowIcon,
  PetCompanionIcon,
  ProfileHeroIcon,
  RankedTrophyIcon,
  ShopChestIcon,
  TitleRibbonIcon,
} from './GameIcons';
import { LevelBadge } from './LevelBadge';
import { AvatarCategory, PROFILE_AVATARS, ProfileAvatarArt } from './ProfileAvatars';
import { RankBadge } from './RankBadge';
import type { ShopTab } from './ShopModal';

type ProfileTab = 'overview' | 'avatars' | 'titles' | 'cosmetics' | 'inventory';

const RARITY_LABEL: Record<TitleRarity, { text: string; className: string }> = {
  common: { text: 'Comum', className: 'text-slate-200 bg-slate-700/80 border border-slate-500/40' },
  rare: { text: 'Raro', className: 'text-sky-200 bg-sky-500/20 border border-sky-400/35' },
  epic: { text: 'Épico', className: 'text-violet-200 bg-violet-500/20 border border-violet-400/35' },
  legendary: { text: 'Lendário', className: 'text-amber-200 bg-amber-500/20 border border-amber-400/35' },
  mythic: { text: 'Mítico', className: 'text-rose-200 bg-rose-500/20 border border-rose-400/35' },
};

const TITLE_THEME_FILTERS: Array<{
  id: 'all' | 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura';
  label: string;
}> = [
  { id: 'all', label: 'Todos' },
  { id: 'elemental', label: 'Elemental' },
  { id: 'celestial', label: 'Celestial' },
  { id: 'sombrio', label: 'Sombrio' },
  { id: 'realeza', label: 'Realeza' },
  { id: 'aventura', label: 'Aventura' },
];

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  progress: PlayerProgress;
  firebaseUser: FirebaseUser | null;
  authBusy: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onUpdateNick: (nick: string) => void;
  onSelectAvatarId: (avatarId: ProfileAvatarId) => void;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectWeapon: (weapon: WeaponKind) => void;
  onSelectWeaponSkin?: (weapon: WeaponKind, skin: WeaponSkinId) => void;
  onSelectDeathEffect: (effect: DeathEffectId) => void;
  onSelectFrame: (frame: ProfileFrameId) => void;
  onClaimFrame?: (frame: ProfileFrameId, rewardCoins: number) => void;
  onBuyFrame?: (frame: ProfileFrameId, cost: number, currency: 'coins' | 'wDiamonds') => void;
  onSelectProfileEffect: (effect: ProfileEffectId) => void;
  onBuyProfileEffect?: (
    effect: ProfileEffectId,
    cost: number,
    currency: 'coins' | 'wDiamonds'
  ) => void;
  onClaimTitle: (titleId: Exclude<TitleId, ''>, rewardCoins: number) => void;
  onBuyTitle?: (titleId: Exclude<TitleId, ''>, coinCost: number) => void;
  onEquipTitle: (titleId: TitleId) => void;
  onSelectPet: (petId: PetId) => void;
  onSelectPetPendant?: (petId: OwnedPetId, pendant: PetPendantId) => void;
  onSelectPetPendantLetter?: (petId: OwnedPetId, letter: string) => void;
  onOpenShop: (tab?: ShopTab) => void;
}

export const ProfileModal = memo(function ProfileModal({
  open,
  onClose,
  progress,
  firebaseUser,
  authBusy,
  onSignInGoogle,
  onSignOut,
  onUpdateNick,
  onSelectAvatarId,
  onSelectCharacter,
  onSelectWeapon,
  onSelectWeaponSkin,
  onSelectDeathEffect,
  onSelectFrame,
  onClaimFrame,
  onSelectProfileEffect,
  onBuyProfileEffect,
  onClaimTitle,
  onEquipTitle,
  onSelectPet,
  onSelectPetPendant,
  onSelectPetPendantLetter,
  onOpenShop,
}: ProfileModalProps) {
  const [tab, setTab] = useState<ProfileTab>('overview');
  const [collarPetId, setCollarPetId] = useState<OwnedPetId | null>(null);
  const [cosmeticsSubTab, setCosmeticsSubTab] = useState<'frames' | 'backgrounds'>('frames');
  const [nickInput, setNickInput] = useState(progress.playerNick);
  const [savedNotice, setSavedNotice] = useState(false);
  const [nickError, setNickError] = useState<string | null>(null);
  const [showAllRanks, setShowAllRanks] = useState(false);
  const [titleFilter, setTitleFilter] = useState<'all' | 'custom' | 'rank' | 'ready' | 'claimed'>('custom');
  const [titleTheme, setTitleTheme] = useState<
    'all' | 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura'
  >('all');
  const [frameFilter, setFrameFilter] = useState<'custom' | 'rank' | 'owned'>('custom');
  const [frameTheme, setFrameTheme] = useState<
    'all' | 'elemental' | 'celestial' | 'sombrio' | 'realeza' | 'aventura'
  >('all');
  const [avatarCategory, setAvatarCategory] = useState<'all' | AvatarCategory>('all');

  useEffect(() => {
    setNickInput(progress.playerNick);
    setSavedNotice(false);
    setNickError(null);
  }, [progress.playerNick, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const levelInfo = getLevelInfo(progress.xp);
  const rankInfo = getRankFromPoints(progress.rankPoints);
  const peakRankInfo = getRankFromPoints(progress.peakRankPoints);
  const championCount = Math.max(
    progress.championCount ?? 0,
    progress.peakRankPoints >= CHAMPION_MIN_POINTS ? 1 : 0
  );
  const totalDecided = Math.max(progress.matchesPlayed, progress.wins + progress.losses);
  const winRate =
    totalDecided > 0 ? Math.round((progress.wins / totalDecided) * 100) : 0;
  const kdRatio =
    progress.deaths > 0
      ? (progress.kills / progress.deaths).toFixed(2)
      : progress.kills.toFixed(2);
  const isLightBanner = progress.selectedProfileEffect === 'golden_sparks';

  const readyTitlesCount = TITLES.filter((t) => {
    const claimed = progress.claimedTitles.includes(t.id);
    return !claimed && t.getProgress(progress).completed;
  }).length;

  const isFreeNickChange = (progress.nickChangesUsed ?? 0) === 0;
  const isFreeCharChange = (progress.characterChangesUsed ?? 0) === 0;
  const canAffordNickChange = isFreeNickChange || progress.wDiamonds >= NICK_CHANGE_COST_W;
  const canAffordCharChange = isFreeCharChange || progress.wDiamonds >= CHARACTER_CHANGE_COST_W;

  const handleSaveNick = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nickInput.trim().slice(0, 16);
    if (!cleaned || cleaned === progress.playerNick) return;
    if (!isFreeNickChange && progress.wDiamonds < NICK_CHANGE_COST_W) {
      sound.playClick();
      setNickError(`Precisa de ${NICK_CHANGE_COST_W} Moedas W para alterar o nome.`);
      return;
    }
    setNickError(null);
    sound.playCoin();
    onUpdateNick(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const unlockedWeaponDefs = useMemo(
    () => WEAPONS.filter((w) => progress.unlockedWeapons.includes(w.id)),
    [progress.unlockedWeapons]
  );
  const unlockedEffectDefs = useMemo(
    () => DEATH_EFFECTS.filter((d) => progress.unlockedDeathEffects.includes(d.id)),
    [progress.unlockedDeathEffects]
  );
  const unlockedPetDefs = useMemo(
    () => PETS.filter((p) => progress.unlockedPets.includes(p.id)),
    [progress.unlockedPets]
  );

  const filteredTitles = useMemo(
    () =>
      TITLES.filter((t) => {
        const claimed = progress.claimedTitles.includes(t.id);
        if (titleFilter === 'custom') {
          if (!t.isCustomBanner) return false;
          if (titleTheme !== 'all' && t.customCategory !== titleTheme) return false;
          return true;
        }
        if (titleFilter === 'rank') return Boolean(t.rankTierReward);
        if (titleFilter === 'ready') return !claimed && t.getProgress(progress).completed;
        if (titleFilter === 'claimed') return claimed;
        if (titleTheme !== 'all' && t.isCustomBanner && t.customCategory !== titleTheme) return false;
        if (titleTheme !== 'all' && !t.isCustomBanner) return false;
        return true;
      }),
    [progress, titleFilter, titleTheme]
  );

  const visibleFrames = useMemo(() => {
    const defaultFrame = PROFILE_FRAMES.find((f) => f.id === 'default');
    const rankRewardFrames = PROFILE_FRAMES.filter((f) => Boolean(f.rankTierUnlock));
    const customFrames = PROFILE_FRAMES.filter((f) => Boolean(f.isCustomFrame));
    const filteredCustomFrames = customFrames.filter((f) =>
      frameTheme === 'all' ? true : f.customCategory === frameTheme
    );
    const ownedSpecialFrames = PROFILE_FRAMES.filter(
      (f) => f.id !== 'default' && progress.unlockedFrames.includes(f.id)
    );
    return frameFilter === 'custom'
      ? filteredCustomFrames
      : frameFilter === 'rank'
      ? rankRewardFrames
      : ([defaultFrame, ...ownedSpecialFrames].filter(Boolean) as typeof PROFILE_FRAMES);
  }, [frameFilter, frameTheme, progress.unlockedFrames]);

  const activeWeaponSkin = getEquippedWeaponSkin(progress, progress.selectedWeapon);
  const charAttrs = progress.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES;

  if (!open) return null;

  return (
    <div
      className="apk-screen z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Perfil do Jogador"
    >
      {/* Unified Slim Top Bar */}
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
            <ProfileHeroIcon size={18} />
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Meu Perfil
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="h-8 px-2 rounded-lg bg-[#0b1830] border border-sky-400/20 flex items-center gap-1.5">
              <CurrencyCounter type="coins" value={progress.coins} compact />
              <span className="text-sky-400/25 text-[10px]">|</span>
              <CurrencyCounter type="wDiamonds" value={progress.wDiamonds} compact />
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenShop('gacha');
              }}
              className="tab-btn-interactive hidden sm:flex h-8 px-2.5 rounded-lg bg-amber-400/18 hover:bg-amber-400/28 border border-amber-400/40 text-amber-200 text-xs font-bold items-center gap-1"
            >
              <ShopChestIcon size={14} />
              Loja
            </button>
          </div>
        </div>
      </header>

      {/* Compact Identity Banner + 5-Tab Navigation */}
      <div className="shrink-0 border-b border-sky-400/12 bg-[#060f22]/90 px-safe py-1.5">
        <div className="max-w-6xl mx-auto flex sm:grid sm:grid-cols-5 overflow-x-auto no-scrollbar gap-1">
          {(
            [
              { id: 'overview', label: 'Geral', icon: <ProfileHeroIcon size={14} /> },
              { id: 'avatars', label: `Avatares (${PROFILE_AVATARS.length})`, icon: <AvatarMaskIcon size={14} /> },
              {
                id: 'titles',
                label: `Títulos${readyTitlesCount > 0 ? ` (${readyTitlesCount})` : ''}`,
                icon: <TitleRibbonIcon size={14} />,
              },
              { id: 'cosmetics', label: 'Molduras', icon: <FrameGemIcon size={14} /> },
              { id: 'inventory', label: 'Arsenal', icon: <InventoryBagIcon size={14} /> },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sound.playTabSwitch();
                setTab(item.id);
              }}
              className={`tab-btn-interactive shrink-0 min-h-[34px] px-3 sm:px-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 border ${
                tab === item.id
                  ? 'bg-sky-500/25 text-white border-sky-400/55 shadow-sm'
                  : 'bg-[#0b162d] text-slate-300 border-sky-400/14 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-2.5 flex flex-col gap-2.5 overflow-hidden pb-safe">
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div key="overview" className="tab-panel-enter apk-scroll-area apk-thin-scroll pr-0.5 space-y-3 pb-1">
            {/* Animated Player Hero Card */}
            <div
              className={`relative rounded-2xl border border-sky-400/25 p-3.5 sm:p-4 overflow-hidden ${
                isLightBanner ? 'bg-amber-50 text-slate-900' : 'bg-[#081328] text-white'
              }`}
            >
              <ProfileEffectBackdrop effectId={progress.selectedProfileEffect} />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
                {/* Top/Left Identity Row: Large Framed Avatar + Nick + VIP + Title + Mobile Account Button */}
                <div className="flex items-center justify-between gap-3 min-w-0">
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setTab('avatars');
                      }}
                      className="relative shrink-0"
                      title="Trocar avatar"
                    >
                      <FramedAvatar
                        avatarId={progress.selectedAvatarId}
                        characterId={progress.selectedCharacter}
                        weaponKind={progress.selectedWeapon}
                        weaponSkin={activeWeaponSkin}
                        outfitId={progress.selectedOutfit}
                        outfitColor={progress.selectedOutfitColor}
                        wingsId={progress.selectedWings}
                        hairId={progress.selectedHair}
                        hairColor={progress.selectedHairColor}
                        eyesId={progress.selectedEyes}
                        mouthId={progress.selectedMouth}
                        earringId={progress.selectedEarring}
                        hatId={progress.selectedHat}
                        frameId={progress.selectedFrame}
                        size={86}
                        animated
                      />
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-[#0a162c] border border-sky-400/55 text-sky-300 flex items-center justify-center shadow-sm">
                        <Pencil className="w-3 h-3" />
                      </span>
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-tight truncate">
                          {progress.playerNick}
                        </h2>
                        <VipBadge vipLevel={progress.vipLevel} size="md" />
                      </div>
                      {progress.selectedTitle && (
                        <div className="mt-1.5">
                          <TitleCrestBadge titleId={progress.selectedTitle} size="md" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Account Button on Vertical/Compact Screens */}
                  <div className="lg:hidden shrink-0 self-start">
                    {firebaseUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onSignOut();
                        }}
                        className="tab-btn-interactive min-h-[36px] px-2.5 sm:px-3 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-sky-400/25 text-slate-200 text-xs font-bold flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Sair da Conta</span>
                        <span className="sm:hidden">Sair</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => {
                          sound.playClick();
                          onSignInGoogle();
                        }}
                        className="tab-btn-interactive min-h-[36px] px-2.5 sm:px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Entrar c/ Google</span>
                        <span className="sm:hidden">Entrar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Prominent Hero Medallion Strip: Current Rank + Level + Champion + Desktop Account Button */}
                <div className="grid grid-cols-3 lg:flex lg:flex-nowrap items-stretch lg:items-center gap-2 sm:gap-2.5">
                  {/* 1. Current Rank Medallion */}
                  <div
                    title={`Rank Atual: ${rankInfo.fullName} (${progress.rankPoints} PDL)`}
                    className={`px-2 py-2 sm:px-3 sm:py-1.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                      isLightBanner
                        ? 'bg-white/75 border-slate-400/40 text-slate-900 shadow-sm'
                        : 'bg-[#071022]/90 border-sky-400/28 text-white shadow-[0_6px_16px_rgba(2,6,23,0.4)]'
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-xl border border-sky-400/35 flex items-center justify-center shrink-0"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.22), rgba(6,15,34,0.96) 74%)',
                      }}
                    >
                      <RankBadge rankPoints={progress.rankPoints} size={48} showTitle={false} />
                    </div>
                    <div className="leading-tight min-w-0">
                      <div
                        className={`text-[9px] font-extrabold uppercase tracking-wider ${
                          isLightBanner ? 'text-slate-600' : 'text-sky-300/85'
                        }`}
                      >
                        Rank Atual
                      </div>
                      <div className="font-display text-xs sm:text-sm font-extrabold truncate mt-0.5">
                        {rankInfo.fullName}
                      </div>
                      <div
                        className={`font-mono-num text-[11px] font-bold mt-0.5 ${
                          isLightBanner ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
                        {progress.rankPoints} PDL
                      </div>
                    </div>
                  </div>

                  {/* 2. Level Medallion */}
                  <div
                    title={`Nível ${levelInfo.level} (${levelInfo.progressPct}% para o próximo nível)`}
                    className={`px-2 py-2 sm:px-3 sm:py-1.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                      isLightBanner
                        ? 'bg-white/75 border-slate-400/40 text-slate-900 shadow-sm'
                        : 'bg-[#071022]/90 border-indigo-400/30 text-white shadow-[0_6px_16px_rgba(2,6,23,0.4)]'
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-xl border border-indigo-400/35 flex items-center justify-center shrink-0"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(129,140,248,0.24), rgba(6,15,34,0.96) 74%)',
                      }}
                    >
                      <LevelBadge level={levelInfo.level} size={44} animated={false} />
                    </div>
                    <div className="leading-tight min-w-[66px]">
                      <div
                        className={`text-[9px] font-extrabold uppercase tracking-wider ${
                          isLightBanner ? 'text-slate-600' : 'text-indigo-300/90'
                        }`}
                      >
                        Nível
                      </div>
                      <div className="font-mono-num text-sm sm:text-base font-black leading-none mt-0.5">
                        Nv. {levelInfo.level}
                      </div>
                      <div className="mt-1.5 w-full max-w-[74px] mx-auto sm:mx-0">
                        <div className="h-1.5 rounded-full bg-slate-800/90 overflow-hidden border border-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400"
                            style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Champion Count Medallion */}
                  <div
                    title={
                      championCount === 0
                        ? 'Ainda não pegou Campeão'
                        : championCount === 1
                        ? 'Pegou Campeão 1 vez'
                        : `Pegou Campeão ${championCount} vezes`
                    }
                    className={`px-2 py-2 sm:px-3 sm:py-1.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                      championCount > 0
                        ? isLightBanner
                          ? 'bg-amber-500/18 border-amber-600/45 text-amber-950 shadow-[0_4px_14px_rgba(245,158,11,0.2)]'
                          : 'bg-gradient-to-r from-amber-500/20 via-[#101e3b] to-[#071022] border-amber-400/55 shadow-[0_6px_18px_rgba(251,191,36,0.22)]'
                        : isLightBanner
                        ? 'bg-slate-900/10 border-slate-500/30 text-slate-700'
                        : 'bg-[#071022]/90 border-sky-400/24 text-slate-300'
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-xl border border-amber-400/40 flex items-center justify-center shrink-0"
                      style={{
                        background:
                          championCount > 0
                            ? 'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.28), rgba(6,15,34,0.96) 74%)'
                            : 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.14), rgba(6,15,34,0.96) 74%)',
                      }}
                    >
                      <RankBadge
                        rankPoints={GLOBAL_TOP100_MIN_POINTS}
                        size={48}
                        showTitle={false}
                      />
                    </div>
                    <div className="leading-tight pr-0.5">
                      <div
                        className={`font-mono-num text-lg sm:text-2xl font-black leading-none ${
                          championCount > 0
                            ? isLightBanner
                              ? 'text-amber-900'
                              : 'text-amber-200'
                            : isLightBanner
                            ? 'text-slate-700'
                            : 'text-slate-300'
                        }`}
                      >
                        {championCount}×
                      </div>
                      <div
                        className={`text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider mt-0.5 ${
                          championCount > 0
                            ? isLightBanner
                              ? 'text-amber-800'
                              : 'text-amber-300'
                            : 'text-slate-400'
                        }`}
                      >
                        Campeão
                      </div>
                    </div>
                  </div>

                  {/* Desktop/Wide Account Button */}
                  <div className="hidden lg:flex items-center shrink-0">
                    {firebaseUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onSignOut();
                        }}
                        className="tab-btn-interactive min-h-[42px] px-3 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-sky-400/25 text-slate-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sair da Conta
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => {
                          sound.playClick();
                          onSignInGoogle();
                        }}
                        className="tab-btn-interactive min-h-[42px] px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Entrar c/ Google
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2-Column Adaptive Grid: Left = Nick & Character; Right = Stats & Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 apk-2col-landscape gap-3 items-start">
              {/* Account & Fighter */}
              <div className="space-y-3">
                {/* Nickname Form */}
                <form onSubmit={handleSaveNick} className="p-3 rounded-2xl rpg-tile space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <CloudSyncIcon size={15} />
                      Nome do Jogador
                    </span>
                    <span className="font-mono-num text-[11px] text-sky-300 font-bold">
                      {isFreeNickChange ? '1ª troca grátis' : `${NICK_CHANGE_COST_W} W`}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={16}
                      value={nickInput}
                      onChange={(e) => {
                        setNickInput(e.target.value);
                        setNickError(null);
                      }}
                      className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#071022] border border-sky-400/25 text-sm text-white font-semibold"
                    />
                    <button
                      type="submit"
                      disabled={!canAffordNickChange || nickInput.trim() === progress.playerNick}
                      className="tab-btn-interactive min-h-[38px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold whitespace-nowrap"
                    >
                      {savedNotice ? 'Salvo!' : 'Salvar'}
                    </button>
                  </div>
                  {nickError && <p className="text-[11px] text-rose-400 font-semibold">{nickError}</p>}
                </form>

                {/* Character Masc / Fem Switcher */}
                <div className="p-3 rounded-2xl rpg-tile space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">Personagem</span>
                    <span className="font-mono-num text-[11px] text-sky-300 font-bold">
                      {isFreeCharChange ? '1ª troca grátis' : `${CHARACTER_CHANGE_COST_W} W`}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CHARACTERS.map((char) => {
                      const active = progress.selectedCharacter === char.id;
                      return (
                        <button
                          key={char.id}
                          type="button"
                          disabled={!active && !canAffordCharChange}
                          onClick={() => {
                            if (active) return;
                            sound.playClick();
                            onSelectCharacter(char.id);
                          }}
                          className={`tab-btn-interactive p-2.5 rounded-xl border flex items-center gap-2 text-left ${
                            active
                              ? 'border-emerald-400/70 bg-emerald-500/12 ring-1 ring-emerald-400/30'
                              : 'bg-[#071022] border-sky-400/18 hover:border-sky-400/45 disabled:opacity-50'
                          }`}
                        >
                          <CharacterAvatar
                            characterId={char.id}
                            weaponKind={progress.selectedWeapon}
                            weaponSkin={activeWeaponSkin}
                            outfitId={progress.selectedOutfit}
                            outfitColor={progress.selectedOutfitColor}
                            wingsId={progress.selectedWings}
                            hairId={progress.selectedHair}
                            hairColor={progress.selectedHairColor}
                            eyesId={progress.selectedEyes}
                            mouthId={progress.selectedMouth}
                            earringId={progress.selectedEarring}
                            hatId={progress.selectedHat}
                            size={44}
                          />
                          <div className="min-w-0">
                            <div className="font-display text-xs font-extrabold text-white truncate">
                              {char.name}
                            </div>
                            <div className="text-[10px] text-emerald-300 font-semibold">
                              {active ? 'Selecionado' : isFreeCharChange ? 'Grátis' : `${CHARACTER_CHANGE_COST_W} W`}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Combat Stats & Attributes */}
              <div className="space-y-3">
                <div className="p-3 rounded-2xl rpg-tile space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <RankedTrophyIcon size={15} />
                      Estatísticas de Combate
                    </span>
                    <span className="text-[11px] font-mono-num text-amber-200 font-bold">
                      Pico: {peakRankInfo.fullName}
                    </span>
                  </div>

                  {/* Champion Prestige Banner with Large Official Champion Emblem */}
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
                      championCount > 0
                        ? 'bg-gradient-to-r from-amber-500/18 via-[#0e1e3f] to-[#071022] border-amber-400/50 shadow-[0_6px_18px_rgba(251,191,36,0.14)]'
                        : 'bg-[#071022] border-sky-400/18'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-16 h-16 rounded-2xl border border-amber-400/40 flex items-center justify-center shrink-0"
                        style={{
                          background:
                            championCount > 0
                              ? 'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.28), rgba(6,15,34,0.96) 74%)'
                              : 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.14), rgba(6,15,34,0.96) 74%)',
                        }}
                      >
                        <RankBadge
                          rankPoints={GLOBAL_TOP100_MIN_POINTS}
                          size={58}
                          showTitle={false}
                        />
                      </div>
                      <div className="min-w-0 leading-tight">
                        <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                          Rank Campeão
                        </div>
                        <div className="text-xs text-slate-300 mt-1">
                          {championCount === 0
                            ? 'Ainda não pegou Campeão'
                            : championCount === 1
                            ? 'Pegou Campeão 1 vez'
                            : `Pegou Campeão ${championCount} vezes`}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`font-mono-num text-2xl font-black px-3 py-1.5 rounded-xl border shrink-0 ${
                        championCount > 0
                          ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                          : 'bg-slate-800/70 border-slate-600/40 text-slate-400'
                      }`}
                    >
                      {championCount}×
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-mono-num">
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-white">{progress.wins}</div>
                      <div className="text-[10px] text-slate-400">Vitórias</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-emerald-300">{winRate}%</div>
                      <div className="text-[10px] text-slate-400">Winrate</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-sky-300">{kdRatio}</div>
                      <div className="text-[10px] text-slate-400">K/D</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-white">{progress.kills}</div>
                      <div className="text-[10px] text-slate-400">Abates</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-amber-300">{progress.headshots}</div>
                      <div className="text-[10px] text-slate-400">Headshots</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#071022] border border-sky-400/15 text-center">
                      <div className="text-sm font-extrabold text-violet-300">
                        {Math.round(progress.longestHitMeters)}m
                      </div>
                      <div className="text-[10px] text-slate-400">Dist. Máx</div>
                    </div>
                  </div>
                </div>

                {/* Attributes Quick Summary */}
                <div className="p-3 rounded-2xl rpg-tile space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <AttributesGemTabIcon size={15} />
                      Atributos do Lutador
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onOpenShop('attributes');
                      }}
                      className="text-xs font-bold text-sky-300 hover:text-white"
                    >
                      Evoluir →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CHARACTER_ATTRIBUTE_DEFS.map((def) => {
                      const lv = charAttrs[def.id] ?? 0;
                      return (
                        <div
                          key={def.id}
                          className="px-2.5 py-1.5 rounded-xl bg-[#071022] border border-sky-400/14 flex items-center justify-between gap-1.5"
                        >
                          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-200 truncate">
                            <AttributePearlIcon attributeId={def.id} size={15} />
                            {def.name}
                          </span>
                          <span className="font-mono-num text-xs font-extrabold text-white shrink-0">
                            {lv}/{MAX_ATTRIBUTE_LEVEL}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable Rank Table */}
            <div className="p-3 rounded-2xl rpg-tile space-y-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowAllRanks((v) => !v);
                }}
                className="w-full flex items-center justify-between text-xs font-bold text-white"
              >
                <span>Tabela de Elos ({RANK_TIERS.length} patentes · {RANK_DIVISIONS.length} divisões)</span>
                {showAllRanks ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showAllRanks && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {RANK_TIERS.map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="p-2 rounded-xl bg-[#071022] border border-sky-400/16 flex items-center gap-2"
                    >
                      <RankBadge rankPoints={getPointsForRank(idx, 4)} size={26} />
                      <div className="min-w-0">
                        <div className={`text-xs font-extrabold truncate ${tier.textColor}`}>
                          {tier.name}
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {getPointsForRank(idx, 4)} PDL
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AVATARS (40 Illustrated RPG Portraits with Category Filter) */}
        {tab === 'avatars' && (
          <div key="avatars" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap">
              <div className="rpg-tab-rail flex items-center gap-0.5 p-0.5 rounded-xl overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'all', label: `Todos (${PROFILE_AVATARS.length})` },
                    { id: 'classico', label: 'Clássicos' },
                    { id: 'guerreiro', label: 'Guerreiros' },
                    { id: 'mitico', label: 'Míticos' },
                    { id: 'fera', label: 'Feras' },
                    { id: 'sombrio', label: 'Sombrio' },
                    { id: 'realeza', label: 'Realeza' },
                    { id: 'cyber', label: 'Cyber' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAvatarCategory(cat.id);
                    }}
                    className={`tab-btn-interactive shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                      avatarCategory === cat.id
                        ? 'bg-sky-500/25 text-white border border-sky-400/45'
                        : 'text-slate-300 hover:text-white border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2.5 content-start">
                {PROFILE_AVATARS.filter(
                  (av) => avatarCategory === 'all' || av.category === avatarCategory
                ).map((av) => {
                  const selected = progress.selectedAvatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onSelectAvatarId(av.id);
                      }}
                      className={`tab-btn-interactive p-2 rounded-2xl border flex flex-col items-center gap-1.5 relative ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/14 ring-1 ring-emerald-400/40'
                          : 'rpg-tile hover:border-sky-400/45'
                      }`}
                    >
                      <div className="w-full aspect-square max-w-[84px] rounded-xl overflow-hidden border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                        <ProfileAvatarArt avatarId={av.id} size={84} />
                      </div>
                      <span className="text-[11px] font-bold text-white truncate w-full text-center leading-tight">
                        {av.name}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-sky-300/75 leading-none">
                        {av.tag}
                      </span>
                      {selected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TITLES */}
        {tab === 'titles' && (
          <div key="titles" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="rpg-tab-rail flex items-center gap-0.5 p-0.5 rounded-xl overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'custom', label: 'Missões' },
                    { id: 'rank', label: 'Elos' },
                    { id: 'ready', label: `Prontos (${readyTitlesCount})` },
                    { id: 'claimed', label: 'Meus' },
                    { id: 'all', label: 'Todos' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setTitleFilter(f.id);
                    }}
                    className={`shrink-0 min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                      titleFilter === f.id
                        ? 'bg-sky-500/25 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {titleFilter === 'custom' && (
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {TITLE_THEME_FILTERS.map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setTitleTheme(tf.id);
                      }}
                      className={`shrink-0 min-h-[28px] px-2 rounded-lg text-[10px] font-bold border ${
                        titleTheme === tf.id
                          ? 'bg-sky-400/22 border-sky-300/55 text-sky-100'
                          : 'bg-[#081226] border-sky-400/14 text-slate-400'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                {filteredTitles.map((title) => {
                  const claimed = progress.claimedTitles.includes(title.id);
                  const equipped = progress.selectedTitle === title.id;
                  const prog = title.getProgress(progress);
                  const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));
                  const rarityMeta = RARITY_LABEL[title.rarity];

                  return (
                    <div
                      key={title.id}
                      className={`p-3 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                        equipped
                          ? 'border-emerald-400/65 bg-emerald-500/10'
                          : !claimed && prog.completed
                          ? 'border-amber-400/65 bg-amber-500/10'
                          : 'rpg-tile'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <TitleCrestBadge titleId={title.id} size="sm" />
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${rarityMeta.className}`}>
                            {rarityMeta.text}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {title.missionLabel}
                        </p>
                        <div className="space-y-0.5">
                          <div className="flex justify-between text-[10px] font-mono-num text-slate-400">
                            <span>{pct}%</span>
                            <span>
                              {prog.current}/{prog.target}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#060f21] overflow-hidden">
                            <div
                              className={`h-full ${claimed || prog.completed ? 'bg-emerald-400' : 'bg-sky-400'}`}
                              style={{ width: `${Math.max(2, pct)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {claimed ? (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onEquipTitle(equipped ? '' : title.id);
                          }}
                          className={`tab-btn-interactive w-full min-h-[34px] px-3 rounded-xl text-xs font-bold ${
                            equipped
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100'
                          }`}
                        >
                          {equipped ? 'Equipado (Remover)' : 'Equipar Título'}
                        </button>
                      ) : prog.completed ? (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playVipUnlock();
                            onClaimTitle(title.id, title.rewardCoins);
                          }}
                          className="tab-btn-interactive w-full min-h-[34px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold"
                        >
                          Resgatar (+{title.rewardCoins} Ouro)
                        </button>
                      ) : (
                        <div className="w-full min-h-[34px] px-3 rounded-xl bg-[#071022] border border-sky-400/14 text-slate-400 text-[11px] font-semibold flex items-center justify-center font-mono-num">
                          Em progresso ({pct}%)
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FRAMES & BACKGROUNDS */}
        {tab === 'cosmetics' && (
          <div key="cosmetics" className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="rpg-tab-rail grid grid-cols-2 gap-1 p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCosmeticsSubTab('frames');
                  }}
                  className={`min-h-[30px] px-3 rounded-lg text-xs font-bold ${
                    cosmeticsSubTab === 'frames' ? 'bg-sky-500/25 text-white' : 'text-slate-400'
                  }`}
                >
                  Molduras
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCosmeticsSubTab('backgrounds');
                  }}
                  className={`min-h-[30px] px-3 rounded-lg text-xs font-bold ${
                    cosmeticsSubTab === 'backgrounds' ? 'bg-sky-500/25 text-white' : 'text-slate-400'
                  }`}
                >
                  Fundos ({PROFILE_EFFECTS.length})
                </button>
              </div>

              {cosmeticsSubTab === 'frames' && (
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'custom', label: 'Missões' },
                      { id: 'rank', label: 'Elos' },
                      { id: 'owned', label: 'Minhas' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setFrameFilter(f.id);
                      }}
                      className={`shrink-0 min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold border ${
                        frameFilter === f.id
                          ? 'bg-sky-400/22 border-sky-300/55 text-sky-100'
                          : 'bg-[#081226] border-sky-400/14 text-slate-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  {frameFilter === 'custom' &&
                    TITLE_THEME_FILTERS.map((tf) => (
                      <button
                        key={tf.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setFrameTheme(tf.id);
                        }}
                        className={`shrink-0 min-h-[28px] px-2 rounded-lg text-[10px] font-bold border ${
                          frameTheme === tf.id
                            ? 'bg-amber-400/20 border-amber-300/50 text-amber-100'
                            : 'bg-[#081226] border-sky-400/14 text-slate-400'
                        }`}
                      >
                        {tf.label}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="apk-scroll-area apk-thin-scroll pr-0.5 pb-1">
              {cosmeticsSubTab === 'frames' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 content-start">
                  {visibleFrames.map((frame) => {
                    const owned = progress.unlockedFrames.includes(frame.id) || frame.id === 'default';
                    const equipped = progress.selectedFrame === frame.id;
                    const mission = frame.getProgress
                      ? frame.getProgress(progress)
                      : { current: 0, target: 1, completed: false };
                    const pct = Math.min(100, Math.round((mission.current / Math.max(1, mission.target)) * 100));

                    return (
                      <div
                        key={frame.id}
                        className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                          equipped
                            ? 'border-emerald-400/65 bg-emerald-500/10'
                            : !owned && mission.completed
                            ? 'border-amber-400/65 bg-amber-500/10'
                            : 'rpg-tile'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="rounded-xl bg-[#071022] py-2.5 flex items-center justify-center">
                            <FramedAvatar
                              avatarId={progress.selectedAvatarId}
                              characterId={progress.selectedCharacter}
                              weaponKind={progress.selectedWeapon}
                              weaponSkin={activeWeaponSkin}
                              outfitId={progress.selectedOutfit}
                              outfitColor={progress.selectedOutfitColor}
                              wingsId={progress.selectedWings}
                              hairId={progress.selectedHair}
                              hairColor={progress.selectedHairColor}
                              eyesId={progress.selectedEyes}
                              mouthId={progress.selectedMouth}
                              earringId={progress.selectedEarring}
                              hatId={progress.selectedHat}
                              frameId={frame.id}
                              size={56}
                              animated
                            />
                          </div>
                          <div className="text-xs font-bold text-white truncate">{frame.name}</div>
                          {frame.missionLabel && (
                            <p className="text-[10px] text-slate-400 line-clamp-2">{frame.missionLabel}</p>
                          )}
                        </div>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              onSelectFrame(frame.id);
                            }}
                            className={`tab-btn-interactive w-full min-h-[34px] px-2 rounded-xl text-xs font-bold ${
                              equipped
                                ? 'bg-emerald-600 text-white'
                                : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100'
                            }`}
                          >
                            {equipped ? 'Equipada' : 'Equipar'}
                          </button>
                        ) : mission.completed && onClaimFrame ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playVipUnlock();
                              onClaimFrame(frame.id, frame.rewardCoins ?? 0);
                            }}
                            className="tab-btn-interactive w-full min-h-[34px] px-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold"
                          >
                            Resgatar
                          </button>
                        ) : (
                          <div className="w-full min-h-[34px] px-2 rounded-xl bg-[#071022] border border-sky-400/14 text-slate-400 text-[11px] font-mono-num flex items-center justify-center">
                            {frame.getProgress ? `${pct}%` : 'Bloqueada'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
                  {PROFILE_EFFECTS.map((fx) => {
                    const owned = progress.unlockedProfileEffects.includes(fx.id) || fx.cost === 0;
                    const equipped = progress.selectedProfileEffect === fx.id;
                    const canAfford = progress.wDiamonds >= fx.cost;
                    const isLight = fx.id === 'golden_sparks';

                    return (
                      <div
                        key={fx.id}
                        className={`rounded-2xl border overflow-hidden flex flex-col justify-between bg-[#0f1d36] ${
                          equipped ? 'border-emerald-400/65' : 'border-sky-400/18'
                        }`}
                      >
                        <div className="relative p-3.5 min-h-[90px] flex flex-col justify-end bg-[#081226]">
                          <ProfileEffectBackdrop effectId={fx.id} />
                          <div className="relative z-10">
                            <div className={`font-display font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {fx.name}
                            </div>
                            <p className={`text-[11px] line-clamp-2 ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                              {fx.description}
                            </p>
                          </div>
                        </div>
                        <div className="p-2.5 bg-[#0c172c] flex items-center justify-between gap-2">
                          <span className="text-[11px] text-sky-300 font-semibold">
                            {fx.cost === 0 ? 'Grátis' : `${fx.cost} W`}
                          </span>
                          {owned ? (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onSelectProfileEffect(fx.id);
                              }}
                              className={`tab-btn-interactive min-h-[34px] px-3 rounded-xl text-xs font-bold ${
                                equipped
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-sky-500/20 border border-sky-400/35 text-sky-100'
                              }`}
                            >
                              {equipped ? 'Ativo' : 'Equipar'}
                            </button>
                          ) : onBuyProfileEffect ? (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                sound.playCoin();
                                onBuyProfileEffect(fx.id, fx.cost, 'wDiamonds');
                              }}
                              className={`tab-btn-interactive min-h-[34px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 ${
                                canAfford
                                  ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <WDiamondIcon size={13} />
                              {fx.cost} W
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: INVENTORY (My Weapons, Pets & Death Effects) */}
        {tab === 'inventory' && (
          <div key="inventory" className="tab-panel-enter apk-scroll-area apk-thin-scroll pr-0.5 space-y-4 pb-1">
            {/* My Weapons */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-white flex items-center gap-1.5">
                  <BattleSwordsIcon size={16} />
                  Minhas Armas ({unlockedWeaponDefs.length}/{WEAPONS.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenShop('weapons');
                  }}
                  className="text-xs font-bold text-sky-300 hover:text-white"
                >
                  Ver todas na Loja →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {unlockedWeaponDefs.map((w) => {
                  const equipped = progress.selectedWeapon === w.id;
                  const skin = getEquippedWeaponSkin(progress, w.id);
                  const hasGold = isWeaponGoldUnlocked(progress, w.id);
                  const hasDiamond = isWeaponDiamondUnlocked(progress, w.id);
                  const kills = getWeaponKillCount(progress, w.id);
                  const nextMilestone = hasGold
                    ? DIAMOND_SKIN_KILL_REQUIREMENT
                    : GOLD_SKIN_KILL_REQUIREMENT;
                  return (
                    <div
                      key={w.id}
                      className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                        equipped ? 'border-emerald-400/70 bg-emerald-500/10' : 'rpg-tile'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                            skin === 'diamond'
                              ? 'bg-[radial-gradient(circle_at_50%_40%,rgba(125,211,252,0.28),#071022_78%)] border-cyan-300/55'
                              : skin === 'gold'
                              ? 'bg-[radial-gradient(circle_at_50%_40%,rgba(251,191,36,0.24),#071022_78%)] border-amber-400/50'
                              : 'bg-[#071022] border-sky-400/20'
                          }`}
                        >
                          <WeaponPreview weaponKind={w.id} weaponSkin={skin} size={42} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-white truncate">
                            {w.name}
                          </div>
                          <div className="font-mono-num text-[10px] text-sky-300">
                            Dano {w.damage} · {kills}/{nextMilestone}k
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onSelectWeapon(w.id);
                          }}
                          className={`tab-btn-interactive flex-1 min-h-[32px] rounded-xl text-xs font-bold ${
                            equipped
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-500/20 border border-sky-400/35 text-sky-100'
                          }`}
                        >
                          {equipped ? 'Equipada' : 'Equipar'}
                        </button>
                        {hasGold && onSelectWeaponSkin && (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playCoin();
                              onSelectWeaponSkin(w.id, skin === 'gold' ? 'default' : 'gold');
                            }}
                            title="Alternar Camuflagem Ouro"
                            className={`tab-btn-interactive min-h-[32px] px-1.5 rounded-xl text-[10px] font-extrabold flex items-center gap-0.5 ${
                              skin === 'gold'
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-amber-500/20 border border-amber-400/40 text-amber-200'
                            }`}
                          >
                            <Sparkles className="w-3 h-3" />
                            {!hasDiamond && <span>Ouro</span>}
                          </button>
                        )}
                        {hasDiamond && onSelectWeaponSkin && (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playCoin();
                              onSelectWeaponSkin(w.id, skin === 'diamond' ? 'default' : 'diamond');
                            }}
                            title="Alternar Camuflagem Diamante"
                            className={`tab-btn-interactive min-h-[32px] px-1.5 rounded-xl text-[10px] font-extrabold flex items-center gap-0.5 ${
                              skin === 'diamond'
                                ? 'bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 text-slate-950'
                                : 'bg-cyan-500/20 border border-cyan-300/45 text-cyan-200'
                            }`}
                          >
                            <Gem className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* My Pets */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-extrabold text-white flex items-center gap-1.5">
                  <PetCompanionIcon size={16} />
                  Meus Pets ({unlockedPetDefs.length}/{PETS.length})
                </h3>
                {unlockedPetDefs.length > 0 && (
                  <span className="text-[10.5px] text-slate-400">
                    Toque em <strong className="text-amber-200">Coleira</strong> para trocar pingentes
                  </span>
                )}
              </div>

              {collarPetId && progress.unlockedPets.includes(collarPetId) && (
                <PetCollarPanel
                  petId={collarPetId}
                  progress={progress}
                  owned
                  compact
                  onSelectPetPendant={onSelectPetPendant}
                  onSelectPetPendantLetter={onSelectPetPendantLetter}
                  onOpenVip={() => {
                    onClose();
                    onOpenShop('vip');
                  }}
                />
              )}

              {unlockedPetDefs.length === 0 ? (
                <div className="p-4 rounded-2xl rpg-tile text-xs text-slate-400">
                  Você ainda não possui pets. Abra Baús de Pets ou compre na Loja!
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {unlockedPetDefs.map((pet) => {
                    const equipped = progress.selectedPet === pet.id;
                    const editingCollar = collarPetId === pet.id;
                    const pendantInfo = getEquippedPetPendantInfo(progress, pet.id);
                    const matchesCount = progress.petMatches?.[pet.id] ?? 0;
                    const pendantShort =
                      pendantInfo.pendant === 'vip_letter'
                        ? `VIP · ${pendantInfo.letter}`
                        : pendantInfo.pendant !== 'none'
                        ? PET_PENDANT_MAP[pendantInfo.pendant]?.shortName ?? pendantInfo.pendant
                        : 'Só Coleira';
                    return (
                      <div
                        key={pet.id}
                        className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                          equipped
                            ? 'border-emerald-400/70 bg-emerald-500/10'
                            : editingCollar
                            ? 'border-amber-400/70 bg-amber-500/10'
                            : 'rpg-tile'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PetPreview
                            petId={pet.id}
                            pendant={pendantInfo.pendant}
                            pendantLetter={pendantInfo.letter}
                            size={48}
                            animated
                          />
                          <div className="min-w-0 leading-tight">
                            <div className="font-display text-xs font-extrabold text-white truncate">
                              {pet.name}
                            </div>
                            <div className="text-[10px] font-mono-num text-amber-200/90 truncate mt-0.5">
                              {matchesCount} partidas
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {pendantShort}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              onSelectPet(equipped ? '' : pet.id);
                            }}
                            className={`tab-btn-interactive flex-1 min-h-[32px] px-2 rounded-xl text-[11px] font-bold ${
                              equipped
                                ? 'bg-slate-800 border border-slate-600 text-slate-200'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {equipped ? 'Desequipar' : 'Equipar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setCollarPetId((cur) => (cur === pet.id ? null : pet.id));
                            }}
                            className={`tab-btn-interactive min-h-[32px] px-2 rounded-xl text-[10.5px] font-extrabold border ${
                              editingCollar
                                ? 'bg-amber-400/22 border-amber-300/75 text-amber-200'
                                : 'bg-[#08142b] hover:bg-[#102448] border-sky-400/25 text-sky-200'
                            }`}
                          >
                            Coleira
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* My Death Effects */}
            <section className="space-y-2">
              <h3 className="font-display text-sm font-extrabold text-white flex items-center gap-1.5">
                <KoFlameIcon size={16} />
                Efeitos de Morte ({unlockedEffectDefs.length}/{DEATH_EFFECTS.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {unlockedEffectDefs.map((ef) => {
                  const equipped = progress.selectedDeathEffect === ef.id;
                  return (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onSelectDeathEffect(ef.id);
                      }}
                      className={`tab-btn-interactive p-3 rounded-2xl border text-left flex items-center justify-between gap-2 ${
                        equipped ? 'border-emerald-400/70 bg-emerald-500/10' : 'rpg-tile'
                      }`}
                    >
                      <span className="font-display text-xs font-extrabold text-white truncate">
                        {ef.name}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                        {equipped ? 'Ativo' : 'Usar'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
});
