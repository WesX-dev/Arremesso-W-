import { Component, ErrorInfo, memo, ReactNode, useEffect } from 'react';
import { Ban, Flag, Gem, ShieldCheck, Sparkles, Swords, UserMinus, UserPlus, X } from './Icons';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  DIAMOND_SKIN_BONUS_ATTRIBUTES,
  GOLD_SKIN_BONUS_ATTRIBUTES,
  MAX_ATTRIBUTE_LEVEL,
  sanitizeCharacterAttributes,
} from '../game/attributes';
import {
  EARRING_MAP,
  EYE_STYLE_MAP,
  HAIR_COLOR_MAP,
  HAIR_MAP,
  HAT_MAP,
  MOUTH_ACCESSORY_MAP,
  OUTFIT_MAP,
  OUTFIT_PAINT_MAP,
  PROFILE_EFFECT_MAP,
  PROFILE_FRAME_MAP,
  WING_MAP,
} from '../game/cosmetics';
import {
  CHARACTER_MAP,
  DEATH_EFFECT_MAP,
  PET_MAP,
  PET_PENDANT_MAP,
  WEAPON_MAP,
} from '../game/data';
import type { OnlinePlayerInfo } from '../game/multiplayerTypes';
import { CHAMPION_MIN_POINTS, GLOBAL_TOP100_MIN_POINTS, getRankFromPoints } from '../game/ranks';
import { sound } from '../game/sound';
import { PublicPlayerProfile } from '../game/types';
import { CharacterAvatar, PetPreview, WeaponPreview } from './CharacterAvatar';
import {
  FramedAvatar,
  ProfileEffectBackdrop,
  TitleCrestBadge,
  VipBadge,
} from './CurrencyBadges';
import {
  AttributePearlIcon,
  AttributesGemTabIcon,
  BattleSwordsIcon,
  PetCompanionIcon,
  RankedTrophyIcon,
} from './GameIcons';
import { LevelBadge } from './LevelBadge';
import { RankBadge } from './RankBadge';

interface InspectPlayerModalProps {
  profile: PublicPlayerProfile | null;
  onClose: () => void;
  isOwnProfile?: boolean;
  isAlreadyFriend?: boolean;
  isBlocked?: boolean;
  onlinePlayer?: OnlinePlayerInfo;
  onInvitePlayer?: (player: OnlinePlayerInfo) => void;
  onAddFriend?: (profile: PublicPlayerProfile) => void;
  onRemoveFriend?: (profile: PublicPlayerProfile) => void;
  onBlockPlayer?: (profile: PublicPlayerProfile) => void;
  onUnblockPlayer?: (profile: PublicPlayerProfile) => void;
  onReportPlayer?: (profile: PublicPlayerProfile) => void;
}

function safeInt(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.floor(val)) : fallback;
}

class InspectModalErrorGuard extends Component<
  { onClose: () => void; children: ReactNode },
  { hasError: boolean }
> {
  public state = { hasError: false };

  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('InspectPlayerModal error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="rpg-modal-backdrop z-[60] flex items-center justify-center bg-[#030712]/88 p-4"
          role="dialog"
          aria-modal="true"
          onClick={this.props.onClose}
        >
          <div
            className="rpg-modal-shell w-full max-w-sm p-5 rounded-2xl text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-extrabold text-white">
              Perfil indisponível no momento
            </h2>
            <p className="text-xs text-slate-300">
              Não foi possível carregar os dados deste jogador agora.
            </p>
            <button
              type="button"
              onClick={this.props.onClose}
              className="min-h-[40px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold"
            >
              Fechar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const InspectPlayerModal = memo(function InspectPlayerModal(props: InspectPlayerModalProps) {
  if (!props.profile) return null;
  return (
    <InspectModalErrorGuard key={props.profile.uid || props.profile.nick || 'inspect'} onClose={props.onClose}>
      <InspectPlayerModalInner {...props} profile={props.profile} />
    </InspectModalErrorGuard>
  );
});

function InspectPlayerModalInner({
  profile,
  onClose,
  isOwnProfile = false,
  isAlreadyFriend = false,
  isBlocked = false,
  onlinePlayer,
  onInvitePlayer,
  onAddFriend,
  onRemoveFriend,
  onBlockPlayer,
  onUnblockPlayer,
  onReportPlayer,
}: Omit<InspectPlayerModalProps, 'profile'> & { profile: PublicPlayerProfile }) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const safeNick =
    typeof profile.nick === 'string' && profile.nick.trim() ? profile.nick.trim() : 'JogadorW';
  const safeLevel = Math.max(1, safeInt(profile.level, 1));
  const safeRankPoints = safeInt(profile.rankPoints, 0);
  const safePeakRankPoints = Math.max(safeRankPoints, safeInt(profile.peakRankPoints, safeRankPoints));
  const safeChampionCount = Math.max(
    safeInt(profile.championCount, 0),
    safePeakRankPoints >= CHAMPION_MIN_POINTS ? 1 : 0
  );
  const safeVipLevel = Math.min(16, safeInt(profile.vipLevel, 0));
  const safeWins = safeInt(profile.wins, 0);
  const safeLosses = safeInt(profile.losses, 0);
  const safeKills = safeInt(profile.kills, 0);
  const safeDeaths = safeInt(profile.deaths, 0);
  const safeMatchesPlayed = safeInt(profile.matchesPlayed, 0);
  const safeHeadshots = safeInt(profile.headshots, 0);
  const safeLongestHit = safeInt(profile.longestHitMeters, 0);

  const rankInfo = getRankFromPoints(safeRankPoints);
  const peakRankInfo = getRankFromPoints(safePeakRankPoints);
  const charDef = CHARACTER_MAP[profile.selectedCharacter] ?? CHARACTER_MAP.masculino;
  const weaponDef = WEAPON_MAP[profile.selectedWeapon] ?? WEAPON_MAP.knife;
  const effectDef = DEATH_EFFECT_MAP[profile.selectedDeathEffect] ?? DEATH_EFFECT_MAP.tombstone;
  const frameDef = PROFILE_FRAME_MAP[profile.selectedFrame] ?? PROFILE_FRAME_MAP.default;
  const profileFxDef =
    PROFILE_EFFECT_MAP[profile.selectedProfileEffect] ?? PROFILE_EFFECT_MAP.none;
  const petDef = profile.selectedPet ? PET_MAP[profile.selectedPet] ?? null : null;
  const outfitDef = OUTFIT_MAP[profile.selectedOutfit ?? 'default'] ?? OUTFIT_MAP.default;
  const paintDef =
    OUTFIT_PAINT_MAP[profile.selectedOutfitColor ?? 'original'] ?? OUTFIT_PAINT_MAP.original;
  const wingDef = WING_MAP[profile.selectedWings ?? 'none'] ?? WING_MAP.none;
  const hairDef = HAIR_MAP[profile.selectedHair ?? 'default'] ?? HAIR_MAP.default;
  const hairColorDef =
    HAIR_COLOR_MAP[profile.selectedHairColor ?? 'original'] ?? HAIR_COLOR_MAP.original;
  const eyesDef = EYE_STYLE_MAP[profile.selectedEyes ?? 'default'] ?? EYE_STYLE_MAP.default;
  const mouthDef =
    MOUTH_ACCESSORY_MAP[profile.selectedMouth ?? 'none'] ?? MOUTH_ACCESSORY_MAP.none;
  const earringDef =
    EARRING_MAP[profile.selectedEarring ?? 'none'] ?? EARRING_MAP.none;
  const hatDef = HAT_MAP[profile.selectedHat ?? 'none'] ?? HAT_MAP.none;
  const weaponSkin =
    profile.selectedWeaponSkin === 'diamond'
      ? 'diamond'
      : profile.selectedWeaponSkin === 'gold'
      ? 'gold'
      : 'default';
  const isDiamondSkin = weaponSkin === 'diamond';
  const isGoldSkin = weaponSkin === 'gold';
  const charAttrs = sanitizeCharacterAttributes(profile.characterAttributes);

  const isLightBanner = profileFxDef.id === 'golden_sparks';
  const decided = Math.max(safeMatchesPlayed, safeWins + safeLosses);
  const winRate = decided > 0 ? Math.round((safeWins / decided) * 100) : 0;
  const kdRatio =
    safeDeaths > 0
      ? (safeKills / safeDeaths).toFixed(2)
      : safeKills.toFixed(2);

  return (
    <div
      className="rpg-modal-backdrop z-[60] flex items-end sm:items-center justify-center bg-[#030712]/88 p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Perfil de ${safeNick}`}
      onClick={onClose}
    >
      <div
        className="rpg-modal-shell tab-panel-enter w-full sm:max-w-3xl text-slate-100 rounded-t-3xl sm:rounded-2xl"
        style={{ contain: 'layout style' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rpg-handle-bar sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-sky-400/30" />
        </div>

        {/* Animated Profile Header Banner */}
        <div
          className={`rpg-profile-banner relative px-4 sm:px-6 py-4 sm:py-5 border-b border-sky-400/18 overflow-hidden ${
            isLightBanner ? 'bg-amber-50 text-slate-900' : 'bg-[#071124] text-white'
          }`}
        >
          <ProfileEffectBackdrop effectId={profileFxDef.id} />

          <div className="relative z-10 flex flex-col gap-3.5">
            {/* Top Row: Large Framed Avatar + Nick + VIP + Title + Close */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="rpg-profile-avatar-wrap shrink-0">
                  <FramedAvatar
                    avatarId={profile.avatarId ?? 'avatar_01'}
                    characterId={charDef.id}
                    weaponKind={weaponDef.id}
                    weaponSkin={weaponSkin}
                    outfitId={outfitDef.id}
                    outfitColor={paintDef.id}
                    wingsId={wingDef.id}
                    hairId={hairDef.id}
                    hairColor={hairColorDef.id}
                    eyesId={eyesDef.id}
                    mouthId={mouthDef.id}
                    earringId={earringDef.id}
                    hatId={hatDef.id}
                    frameId={frameDef.id}
                    size={88}
                    animated
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-tight truncate">
                      {safeNick}
                    </h2>
                    <VipBadge vipLevel={safeVipLevel} size="md" />
                  </div>

                  {profile.selectedTitle && (
                    <div className="mt-1.5">
                      <TitleCrestBadge titleId={profile.selectedTitle} size="md" />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className={`tab-btn-interactive min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl shrink-0 ${
                  isLightBanner
                    ? 'text-slate-700 hover:bg-slate-900/10'
                    : 'text-slate-300 hover:text-white bg-[#101f3a]/80 hover:bg-[#172b4f] border border-sky-400/20'
                }`}
                aria-label="Fechar perfil do jogador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Unified 3-Medallion Strip: Current Rank + Level + Champion (crisp on vertical & horizontal) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {/* Current Rank */}
              <div
                title={`Rank Atual: ${rankInfo.fullName} (${safeRankPoints} PDL)`}
                className={`px-2 py-2 sm:px-3 sm:py-2 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                  isLightBanner
                    ? 'bg-white/75 border-slate-400/40 text-slate-900 shadow-sm'
                    : 'bg-[#071022]/90 border-sky-400/28 text-white'
                }`}
              >
                <div
                  className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl border border-sky-400/35 flex items-center justify-center shrink-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.22), rgba(6,15,34,0.96) 74%)',
                  }}
                >
                  <RankBadge rankPoints={safeRankPoints} size={46} showTitle={false} />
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
                    {safeRankPoints} PDL
                  </div>
                </div>
              </div>

              {/* Player Level */}
              <div
                title={`Nível ${safeLevel}`}
                className={`px-2 py-2 sm:px-3 sm:py-2 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                  isLightBanner
                    ? 'bg-white/75 border-slate-400/40 text-slate-900 shadow-sm'
                    : 'bg-[#071022]/90 border-indigo-400/30 text-white'
                }`}
              >
                <div
                  className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl border border-indigo-400/35 flex items-center justify-center shrink-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(129,140,248,0.24), rgba(6,15,34,0.96) 74%)',
                  }}
                >
                  <LevelBadge level={safeLevel} size={42} animated={false} />
                </div>
                <div className="leading-tight min-w-0">
                  <div
                    className={`text-[9px] font-extrabold uppercase tracking-wider ${
                      isLightBanner ? 'text-slate-600' : 'text-indigo-300/90'
                    }`}
                  >
                    Nível
                  </div>
                  <div className="font-mono-num text-sm sm:text-lg font-black leading-none mt-1">
                    Nv. {safeLevel}
                  </div>
                </div>
              </div>

              {/* Champion Count */}
              <div
                title={
                  safeChampionCount === 0
                    ? 'Ainda não pegou Campeão'
                    : safeChampionCount === 1
                    ? 'Pegou Campeão 1 vez'
                    : `Pegou Campeão ${safeChampionCount} vezes`
                }
                className={`px-2 py-2 sm:px-3 sm:py-2 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 text-center sm:text-left ${
                  safeChampionCount > 0
                    ? isLightBanner
                      ? 'bg-amber-500/20 border-amber-600/45 text-amber-950'
                      : 'bg-gradient-to-r from-amber-500/22 via-[#101f3d] to-[#071022] border-amber-400/55 shadow-[0_6px_18px_rgba(251,191,36,0.2)]'
                    : isLightBanner
                    ? 'bg-slate-900/10 border-slate-500/30 text-slate-700'
                    : 'bg-[#071022]/90 border-sky-400/22 text-slate-300'
                }`}
              >
                <div
                  className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl border border-amber-400/40 flex items-center justify-center shrink-0"
                  style={{
                    background:
                      safeChampionCount > 0
                        ? 'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.28), rgba(6,15,34,0.96) 74%)'
                        : 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.14), rgba(6,15,34,0.96) 74%)',
                  }}
                >
                  <RankBadge
                    rankPoints={GLOBAL_TOP100_MIN_POINTS}
                    size={46}
                    showTitle={false}
                  />
                </div>
                <div className="leading-tight min-w-0">
                  <div
                    className={`font-mono-num text-lg sm:text-2xl font-black leading-none ${
                      safeChampionCount > 0
                        ? isLightBanner
                          ? 'text-amber-900'
                          : 'text-amber-200'
                        : isLightBanner
                        ? 'text-slate-700'
                        : 'text-slate-300'
                    }`}
                  >
                    {safeChampionCount}×
                  </div>
                  <div
                    className={`text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider mt-0.5 ${
                      safeChampionCount > 0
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
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="rpg-modal-body p-5 sm:p-6 space-y-4 sm:space-y-5 pb-safe">
          {/* Equipped Character + Weapon Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rpg-tile p-4 rounded-2xl flex items-center gap-4">
              <div className="w-24 h-24 rounded-2xl bg-[radial-gradient(circle_at_50%_38%,rgba(56,189,248,0.22),rgba(7,16,34,0.95)_75%)] border border-sky-400/25 flex items-center justify-center shrink-0">
                <CharacterAvatar
                  characterId={charDef.id}
                  weaponKind={weaponDef.id}
                  weaponSkin={weaponSkin}
                  outfitId={outfitDef.id}
                  outfitColor={paintDef.id}
                  wingsId={wingDef.id}
                  hairId={hairDef.id}
                  hairColor={hairColorDef.id}
                  eyesId={eyesDef.id}
                  mouthId={mouthDef.id}
                  earringId={earringDef.id}
                  hatId={hatDef.id}
                  size={92}
                  animated
                />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300/85">
                  Personagem Atual
                </div>
                <div className="font-display text-lg font-extrabold text-white truncate mt-0.5">
                  {charDef.name}
                </div>
                <div className="text-xs text-slate-400 mt-1.5 space-y-0.5">
                  <div className="truncate">
                    Roupa: <strong className="text-amber-200">{outfitDef.name}</strong>
                    {paintDef.id !== 'original' && (
                      <span className="text-slate-300"> · {paintDef.name}</span>
                    )}
                  </div>
                  {(hairDef.id !== 'default' || hairColorDef.id !== 'original') && (
                    <div className="truncate">
                      Cabelo: <strong className="text-rose-200">{hairDef.name}</strong>
                      {hairColorDef.id !== 'original' && (
                        <span className="text-slate-300"> · {hairColorDef.name}</span>
                      )}
                    </div>
                  )}
                  {hatDef.id !== 'none' && (
                    <div className="truncate">
                      Chapéu: <strong className="text-indigo-200">{hatDef.name}</strong>
                    </div>
                  )}
                  {earringDef.id !== 'none' && (
                    <div className="truncate">
                      Brinco: <strong className="text-amber-200">{earringDef.name}</strong>
                    </div>
                  )}
                  {wingDef.id !== 'none' && (
                    <div className="truncate">
                      Asas: <strong className="text-purple-200">{wingDef.name}</strong>
                    </div>
                  )}
                  <div className="truncate">
                    Olhos: <strong className="text-cyan-200">{eyesDef.name}</strong>
                  </div>
                  {mouthDef.id !== 'none' && (
                    <div className="truncate">
                      Boca: <strong className="text-rose-200">{mouthDef.name}</strong>
                    </div>
                  )}
                  <div className="truncate">
                    Moldura: <strong className="text-slate-200">{frameDef.name}</strong>
                  </div>
                  <div className="truncate">
                    Fundo: <strong className="text-slate-200">{profileFxDef.name}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="rpg-tile p-4 rounded-2xl flex items-center gap-4">
              <div
                className={`w-24 h-24 rounded-2xl border flex items-center justify-center shrink-0 relative ${
                  isDiamondSkin
                    ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(125,211,252,0.34),rgba(167,139,250,0.16)_46%,rgba(7,16,34,0.96)_76%)] border-cyan-300/65'
                    : isGoldSkin
                    ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.28),rgba(7,16,34,0.96)_76%)] border-amber-400/60'
                    : 'bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.16),rgba(7,16,34,0.96)_76%)] border-sky-400/25'
                }`}
              >
                <WeaponPreview
                  weaponKind={weaponDef.id}
                  weaponSkin={weaponSkin}
                  size={74}
                />
                {isDiamondSkin && (
                  <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 text-slate-950 text-[9px] font-extrabold flex items-center gap-0.5 shadow">
                    <Gem className="w-2.5 h-2.5" />
                    DIAMANTE
                  </span>
                )}
                {isGoldSkin && (
                  <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[9px] font-extrabold flex items-center gap-0.5 shadow">
                    <Sparkles className="w-2.5 h-2.5" />
                    OURO
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
                    isDiamondSkin ? 'text-cyan-200' : 'text-amber-300/90'
                  }`}
                >
                  <BattleSwordsIcon size={14} />
                  {isDiamondSkin
                    ? 'Skin Diamante Equipada'
                    : isGoldSkin
                    ? 'Skin de Ouro Equipada'
                    : 'Arma Equipada'}
                </div>
                <div className="font-display text-lg font-extrabold text-white truncate mt-0.5">
                  {weaponDef.name}
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  <div className="px-2 py-1 rounded-lg bg-[#071124] border border-sky-400/15 text-center">
                    <div className="font-mono-num text-xs font-extrabold text-white">
                      {weaponDef.damage}
                    </div>
                    <div className="text-[10px] text-slate-400">Dano</div>
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-[#071124] border border-sky-400/15 text-center">
                    <div className="font-mono-num text-xs font-extrabold text-sky-200 truncate">
                      {weaponDef.weightLabel}
                    </div>
                    <div className="text-[10px] text-slate-400">Peso</div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5 truncate">
                  Efeito de Morte: <strong className="text-slate-200">{effectDef.name}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Character Attributes Summary */}
          <div className="rpg-tile p-3.5 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <AttributesGemTabIcon size={16} />
                <span>Atributos do Personagem</span>
              </div>
              {isDiamondSkin && (
                <span className="text-[10px] font-mono-num font-bold text-cyan-200">
                  +Diamante ({DIAMOND_SKIN_BONUS_ATTRIBUTES.attack}/
                  {DIAMOND_SKIN_BONUS_ATTRIBUTES.damage}/{DIAMOND_SKIN_BONUS_ATTRIBUTES.aim})
                </span>
              )}
              {isGoldSkin && (
                <span className="text-[10px] font-mono-num font-bold text-amber-300">
                  +Ouro ({GOLD_SKIN_BONUS_ATTRIBUTES.attack}/{GOLD_SKIN_BONUS_ATTRIBUTES.damage}/
                  {GOLD_SKIN_BONUS_ATTRIBUTES.aim})
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CHARACTER_ATTRIBUTE_DEFS.map((def) => {
                const lvl = charAttrs[def.id] ?? 0;
                const bonus =
                  def.id !== 'defense'
                    ? isDiamondSkin
                      ? DIAMOND_SKIN_BONUS_ATTRIBUTES[def.id]
                      : isGoldSkin
                      ? GOLD_SKIN_BONUS_ATTRIBUTES[def.id]
                      : 0
                    : 0;
                return (
                  <div
                    key={def.id}
                    className={`px-2.5 py-2 rounded-xl border ${def.borderClass} bg-[#071022] flex items-center gap-2`}
                  >
                    <AttributePearlIcon attributeId={def.id} size={22} />
                    <div className="min-w-0">
                      <div className={`text-[10px] font-bold ${def.textClass}`}>{def.name}</div>
                      <div className="font-mono-num text-xs font-extrabold text-white">
                        Nv. {lvl}
                        <span className="text-[10px] text-slate-500">/{MAX_ATTRIBUTE_LEVEL}</span>
                        {bonus > 0 && (
                          <span
                            className={`text-[10px] ml-1 ${
                              isDiamondSkin ? 'text-cyan-300' : 'text-amber-300'
                            }`}
                          >
                            +{bonus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Equipped Passive Pet */}
          {petDef && (() => {
            const inspectedPendant = profile.selectedPetPendant ?? 'none';
            const inspectedLetter = profile.selectedPetPendantLetter ?? 'W';
            const pendantDef =
              inspectedPendant !== 'none' ? PET_PENDANT_MAP[inspectedPendant] : null;
            const petMatchesCount = safeInt(profile.selectedPetMatches, 0);
            return (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/28 flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#071124] border border-emerald-400/30 flex items-center justify-center shrink-0 overflow-hidden">
                  <PetPreview
                    petId={petDef.id}
                    pendant={inspectedPendant}
                    pendantLetter={inspectedLetter}
                    size={60}
                    animated
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <PetCompanionIcon size={15} />
                    <span>Pet Passivo · {petDef.movementLabel}</span>
                  </div>
                  <div className="font-display text-base font-extrabold text-white mt-0.5 flex flex-wrap items-center gap-2">
                    <span>{petDef.name}</span>
                    {pendantDef && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-amber-400/16 border border-amber-300/40 text-amber-200">
                        {inspectedPendant === 'vip_letter'
                          ? `Pingente VIP · ${inspectedLetter}`
                          : pendantDef.name}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono-num text-emerald-200 mt-0.5">
                    {[
                      petDef.attributes.bonusHp > 0 ? `+${petDef.attributes.bonusHp} HP Máx` : null,
                      petDef.attributes.bonusDamagePct > 0
                        ? `+${petDef.attributes.bonusDamagePct}% Dano`
                        : null,
                      petDef.attributes.bonusCoinsPct > 0
                        ? `+${petDef.attributes.bonusCoinsPct}% Moedas`
                        : null,
                      petDef.attributes.bonusXpPct > 0 ? `+${petDef.attributes.bonusXpPct}% XP` : null,
                      petMatchesCount > 0 ? `${petMatchesCount} partidas` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Ranked Elo Card */}
          <div
            className={`p-4 rounded-2xl border flex items-center gap-4 ${rankInfo.tier.badgeBg} ${rankInfo.tier.badgeBorder}`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#071124]/95 border border-sky-400/25 shadow-sm flex items-center justify-center shrink-0">
              <RankBadge rankPoints={safeRankPoints} size={56} />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <RankedTrophyIcon size={15} />
                    Nível de Ranqueada
                  </div>
                  <div className={`font-display text-xl font-extrabold ${rankInfo.tier.textColor}`}>
                    {rankInfo.fullName}
                  </div>
                </div>
                <div className="text-right text-xs font-mono-num text-slate-200 shrink-0">
                  <div className="font-extrabold text-sm">{safeRankPoints} PDL</div>
                  <div className="text-[11px] text-slate-400">Pico: {peakRankInfo.fullName}</div>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[#071022]/85 border border-white/10 overflow-hidden">
                <div
                  className="h-full transition-transform origin-left duration-300"
                  style={{
                    backgroundColor: rankInfo.tier.accentColor,
                    transform: `scaleX(${Math.max(0.05, rankInfo.progressPct / 100)})`,
                  }}
                />
              </div>

              <div
                className={`mt-1.5 px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  safeChampionCount > 0
                    ? 'bg-gradient-to-r from-amber-500/18 via-[#0e1e3f] to-[#071022] border-amber-400/50 shadow-[0_6px_18px_rgba(251,191,36,0.14)]'
                    : 'bg-[#071022]/90 border-sky-400/18'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-16 h-16 rounded-2xl border border-amber-400/40 flex items-center justify-center shrink-0"
                    style={{
                      background:
                        safeChampionCount > 0
                          ? 'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.28), rgba(6,15,34,0.96) 74%)'
                          : 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.14), rgba(6,15,34,0.96) 74%)',
                    }}
                  >
                    <RankBadge
                      rankPoints={GLOBAL_TOP100_MIN_POINTS}
                      size={56}
                      showTitle={false}
                    />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                      Rank Campeão
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      {safeChampionCount === 0
                        ? 'Ainda não pegou Campeão'
                        : safeChampionCount === 1
                        ? 'Pegou Campeão 1 vez'
                        : `Pegou Campeão ${safeChampionCount} vezes`}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono-num text-2xl font-black px-3 py-1.5 rounded-xl border shrink-0 ${
                    safeChampionCount > 0
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                      : 'bg-slate-800/70 border-slate-600/40 text-slate-400'
                  }`}
                >
                  {safeChampionCount}×
                </span>
              </div>
            </div>
          </div>

          {/* Full Stats Grid */}
          <div>
            <h3 className="font-display text-base font-extrabold text-white mb-3">
              Estatísticas do Jogador
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-400/28">
                <div className="font-mono-num text-xl font-extrabold text-emerald-300">
                  {safeWins}
                </div>
                <div className="text-xs text-emerald-200/80 font-semibold mt-0.5">Vitórias</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-400/28">
                <div className="font-mono-num text-xl font-extrabold text-rose-300">
                  {safeLosses}
                </div>
                <div className="text-xs text-rose-200/80 font-semibold mt-0.5">Derrotas</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-400/28">
                <div className="font-mono-num text-xl font-extrabold text-amber-300">
                  {safeKills}
                </div>
                <div className="text-xs text-amber-200/80 font-semibold mt-0.5">Kills</div>
              </div>
              <div className="rpg-stat-tile p-3 rounded-xl">
                <div className="font-mono-num text-xl font-extrabold text-slate-200">
                  {safeDeaths}
                </div>
                <div className="text-xs text-slate-400 font-semibold mt-0.5">Mortes</div>
              </div>
              <div className="rpg-stat-tile p-3 rounded-xl">
                <div className="font-mono-num text-base font-extrabold text-white">{winRate}%</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Taxa de Vitória</div>
              </div>
              <div className="rpg-stat-tile p-3 rounded-xl">
                <div className="font-mono-num text-base font-extrabold text-white">{kdRatio}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">K/D</div>
              </div>
              <div className="rpg-stat-tile p-3 rounded-xl">
                <div className="font-mono-num text-base font-extrabold text-white">
                  {safeHeadshots}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Headshots</div>
              </div>
              <div className="rpg-stat-tile p-3 rounded-xl">
                <div className="font-mono-num text-base font-extrabold text-white">
                  {safeLongestHit}m
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Maior Distância</div>
              </div>
            </div>
          </div>

          {/* Blocked Warning Banner */}
          {!isOwnProfile && isBlocked && (
            <div className="p-3.5 rounded-2xl bg-rose-500/14 border border-rose-400/40 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs text-rose-200 font-semibold">
                <Ban className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Você bloqueou este jogador. Mensagens e convites dele estão ocultos.</span>
              </div>
              {onUnblockPlayer && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUnblockPlayer(profile);
                  }}
                  className="tab-btn-interactive min-h-[36px] px-3.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Desbloquear
                </button>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-sky-400/15">
            {!isOwnProfile ? (
              <div className="flex flex-wrap items-center gap-2">
                {onReportPlayer && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onReportPlayer(profile);
                    }}
                    className="tab-btn-interactive min-h-[40px] px-3 rounded-xl bg-amber-500/14 hover:bg-amber-500/24 border border-amber-400/35 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Reportar
                  </button>
                )}
                {isBlocked
                  ? onUnblockPlayer && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onUnblockPlayer(profile);
                        }}
                        className="tab-btn-interactive min-h-[40px] px-3 rounded-xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Desbloquear
                      </button>
                    )
                  : onBlockPlayer && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onBlockPlayer(profile);
                        }}
                        className="tab-btn-interactive min-h-[40px] px-3 rounded-xl bg-rose-500/14 hover:bg-rose-500/24 border border-rose-400/35 text-rose-200 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        Bloquear
                      </button>
                    )}
              </div>
            ) : (
              <div />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              {!isOwnProfile && !isBlocked && onlinePlayer && onInvitePlayer && (
                <button
                  type="button"
                  disabled={onlinePlayer.status === 'in_match'}
                  onClick={() => {
                    sound.playCoin();
                    onInvitePlayer(onlinePlayer);
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-sm"
                >
                  <Swords className="w-4 h-4" />
                  {onlinePlayer.status === 'in_match' ? 'Em partida' : 'Convidar p/ Sala'}
                </button>
              )}
              {!isOwnProfile && !isBlocked && isAlreadyFriend && onRemoveFriend && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onRemoveFriend(profile);
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-rose-500/16 hover:bg-rose-500/26 border border-rose-400/40 text-rose-200 text-xs sm:text-sm font-bold flex items-center gap-1.5"
                >
                  <UserMinus className="w-4 h-4" />
                  Remover Amigo
                </button>
              )}
              {!isOwnProfile && !isBlocked && !isAlreadyFriend && onAddFriend && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playCoin();
                    onAddFriend(profile);
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  Adicionar Amigo
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-[#101f3a] hover:bg-[#172b4f] border border-sky-400/20 text-slate-200 text-xs sm:text-sm font-semibold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
