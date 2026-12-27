import type { User as FirebaseUser } from '@firebase/auth';
import {
  CalendarDays,
  Check,
  ChevronRight,
  HelpCircle,
  Moon,
  Shuffle,
  Sun,
} from './Icons';
import { useEffect, useState } from 'react';
import {
  formatBanCountdown,
  getRemainingRankedBanMs,
} from '../game/abandonPenalty';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  ZERO_CHARACTER_ATTRIBUTES,
  computeEffectiveCombatStats,
  getEquippedWeaponSkin,
  getTotalPearlsCount,
} from '../game/attributes';
import {
  ARENAS,
  CHARACTER_MAP,
  MODE_CARDS,
  WEAPON_MAP,
  getEquippedPetPendantInfo,
  getLevelInfo,
  getPetAttributes,
  getPetMenuPreviewSize,
} from '../game/data';
import { ConnectionState } from '../game/multiplayer';
import { GlobalChatMessage } from '../game/multiplayerTypes';
import {
  formatSeasonCountdown,
  getCurrentRankedSeason,
  getRankFromPoints,
  getSeasonWRewardForPoints,
} from '../game/ranks';
import { sound } from '../game/sound';
import { getWeeklyRewardsSnapshot } from '../game/weeklyRewards';
import {
  ArenaSelection,
  CharacterId,
  GameMode,
  GraphicsQuality,
  PlayerProgress,
  PublicPlayerProfile,
} from '../game/types';
import { ArenaBannerCanvas } from './ArenaBannerCanvas';
import { CharacterAvatar, PetPreview, WeaponPreview } from './CharacterAvatar';
import {
  CurrencyCounter,
  FramedAvatar,
  VipBadge,
  WDiamondIcon,
} from './CurrencyBadges';
import { GameBannerArtwork } from './GameBannerArtwork';
import {
  AdminShieldIcon,
  AimCrosshairIcon,
  AttributePearlIcon,
  AttributesGemTabIcon,
  AudioSpeakerIcon,
  BanShieldIcon,
  BattleSwordsIcon,
  CloudSyncIcon,
  FpsGaugeIcon,
  FullscreenToggleIcon,
  GachaChestTabIcon,
  GachaKeyIcon,
  GlobeServerIcon,
  MobileArenaMapIcon,
  MobileArsenalIcon,
  MobileBackArrowIcon,
  MobileBattleDockIcon,
  MobileChatBubbleIcon,
  PlayBattleIcon,
  RankedTrophyIcon,
  SeasonScrollIcon,
  SettingsGearIcon,
  WardrobeHubIcon,
} from './GameIcons';
import { GlobalChatPanel } from './GlobalChatPanel';
import { LevelBadge } from './LevelBadge';
import { RankBadge } from './RankBadge';
import type { ShopTab } from './ShopModal';

interface TitleMenuProps {
  progress: PlayerProgress;
  selectedMode: GameMode;
  isAdmin: boolean;
  firebaseUser: FirebaseUser | null;
  authBusy: boolean;
  onSignInGoogle: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectCharacterP1: (id: CharacterId) => void;
  onSelectArena: (arena: ArenaSelection) => void;
  onUpdateGraphicsQuality: (quality: GraphicsQuality) => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenPlayers: () => void;
  onOpenShop: (tab?: ShopTab) => void;
  onOpenAdmin: () => void;
  onOpenMultiplayer: () => void;
  onOpenRanked: () => void;
  onOpenSeasonInfo: () => void;
  onOpenGlobalLeaderboard: () => void;
  onOpenWeeklyRewards: () => void;
  onOpenTutorial: () => void;
  onOpenRosterP2: () => void;
  onStartGame: (modeOverride?: GameMode) => void;
  chatMessages: GlobalChatMessage[];
  onlineCount: number;
  connectionState: ConnectionState;
  myClientId: string;
  onSendChatMessage: (text: string) => void;
  onInspectPlayer: (profile: PublicPlayerProfile) => void;
  onReportChatAuthor?: (msg: GlobalChatMessage) => void;
}

type LobbyView = 'home' | 'chat';
type MapToneFilter = 'all' | 'light' | 'dark';

const GRAPHICS_LABEL: Record<GraphicsQuality, string> = {
  low: 'Baixa',
  medium: 'Médio',
  high: 'Alto',
};

const GRAPHICS_ORDER: GraphicsQuality[] = ['low', 'medium', 'high'];

export function TitleMenu({
  progress,
  selectedMode,
  isAdmin,
  firebaseUser,
  authBusy,
  onSignInGoogle,
  onSelectMode,
  onSelectCharacterP1: _onSelectCharacterP1,
  onSelectArena,
  onUpdateGraphicsQuality,
  onToggleSound,
  onOpenSettings,
  onOpenProfile,
  onOpenPlayers,
  onOpenShop,
  onOpenAdmin,
  onOpenMultiplayer,
  onOpenRanked,
  onOpenSeasonInfo,
  onOpenGlobalLeaderboard,
  onOpenWeeklyRewards,
  onOpenTutorial,
  onOpenRosterP2,
  onStartGame,
  chatMessages,
  onlineCount,
  connectionState,
  myClientId,
  onSendChatMessage,
  onInspectPlayer,
  onReportChatAuthor,
}: TitleMenuProps) {
  const [view, setView] = useState<LobbyView>('home');
  const [seasonNow, setSeasonNow] = useState(() => Date.now());
  const [banTickNow, setBanTickNow] = useState(() => Date.now());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );

  const rankedBanRemainingMs = getRemainingRankedBanMs(progress, banTickNow);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const handleToggleFullscreen = async () => {
    sound.playClick();
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen blocked or unsupported by current browser context
    }
  };

  useEffect(() => {
    const id = window.setInterval(() => setSeasonNow(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!progress.rankedBanUntilMs || progress.rankedBanUntilMs <= Date.now()) return;
    const id = window.setInterval(() => setBanTickNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [progress.rankedBanUntilMs]);

  const handleCycleGraphics = () => {
    sound.playClick();
    const cur = progress.settings.graphicsQuality ?? 'medium';
    const nextIdx = (GRAPHICS_ORDER.indexOf(cur) + 1) % GRAPHICS_ORDER.length;
    onUpdateGraphicsQuality(GRAPHICS_ORDER[nextIdx]!);
  };

  const activeChar = CHARACTER_MAP[progress.selectedCharacter];
  const activeWeapon = WEAPON_MAP[progress.selectedWeapon];
  const activePetAttrs = getPetAttributes(progress.selectedPet);
  const p2Char = CHARACTER_MAP[progress.selectedP2Character];
  const levelInfo = getLevelInfo(progress.xp);
  const rankInfo = getRankFromPoints(progress.rankPoints);
  const seasonInfo = getCurrentRankedSeason(seasonNow);
  const seasonRewardW = getSeasonWRewardForPoints(progress.rankPoints);
  const weeklySnapshot = getWeeklyRewardsSnapshot(progress, seasonNow);
  const selectedModeCard = MODE_CARDS.find((m) => m.id === selectedMode) ?? MODE_CARDS[0]!;
  const activeWeaponSkin = getEquippedWeaponSkin(progress, activeWeapon.id);
  const charAttrs = progress.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES;
  const totalPearls = getTotalPearlsCount(progress.attributePearls);
  const effectiveStats = computeEffectiveCombatStats(
    charAttrs,
    activeWeaponSkin,
    activePetAttrs,
    progress.selectedOutfit
  );
  const effectiveDamage = Math.round(
    activeWeapon.damage * effectiveStats.damageMultiplier + effectiveStats.flatDamageBonus
  );

  const graphicsQuality = progress.settings.graphicsQuality ?? 'medium';
  const activeArenaObj = ARENAS[0]!;
  const activeArenaLabel = `Aleatória (${ARENAS.length})`;

  const handlePrimaryPlay = () => {
    sound.playClick();
    if (selectedMode === 'duel_online') {
      onOpenMultiplayer();
    } else if (selectedMode === 'ranked') {
      onOpenRanked();
    } else {
      onStartGame(selectedMode);
    }
  };

  const primaryCtaLabel =
    selectedMode === 'ranked'
      ? 'JOGAR RANQUEADA'
      : selectedMode === 'duel_online'
      ? 'JOGAR ONLINE'
      : selectedMode === 'duel_local'
      ? 'DUELO 2P LOCAL'
      : selectedMode === 'duel_ai'
      ? 'DUELO CONTRA IA'
      : 'INICIAR TREINO';

  const quickModes: Array<{
    id: GameMode;
    label: string;
    sub: string;
    accent: string;
  }> = [
    {
      id: 'ranked',
      label: 'Ranqueada',
      sub: rankInfo.fullName,
      accent: 'border-amber-400/60 bg-amber-500/16 text-amber-100',
    },
    {
      id: 'duel_online',
      label: 'Online',
      sub: `${onlineCount} jog.`,
      accent: 'border-sky-400/60 bg-sky-500/18 text-sky-100',
    },
    {
      id: 'duel_local',
      label: '2P Local',
      sub: `vs ${p2Char.name}`,
      accent: 'border-indigo-400/60 bg-indigo-500/18 text-indigo-100',
    },
    {
      id: 'training',
      label: 'Treino',
      sub: 'Bot IA',
      accent: 'border-emerald-400/60 bg-emerald-500/16 text-emerald-100',
    },
  ];

  return (
    <div className="relative h-[var(--app-vh,100dvh)] max-h-[var(--app-vh,100dvh)] w-full bg-[#050b18] bg-[radial-gradient(ellipse_at_top,_rgba(30,64,175,0.24),_transparent_58%)] text-slate-100 flex flex-col overflow-hidden">
      {/* Slim Native Mobile Top HUD Bar */}
      <header className="shrink-0 z-30 border-b border-sky-400/16 bg-[#071124]/95 pt-safe px-safe">
        <div className="apk-topbar-inner h-12 max-w-6xl mx-auto flex items-center justify-between gap-2">
          {/* Player Identity Pill (Tap -> Profile) */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="tab-btn-interactive flex items-center gap-2 min-w-0 max-w-[48%] sm:max-w-xs h-10 pl-1.5 pr-2.5 rounded-xl bg-[#0d1c38] hover:bg-[#14284e] border border-sky-400/28 text-left overflow-visible"
            title="Abrir Perfil"
          >
            <div className="relative shrink-0 flex items-center justify-center">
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
                size={32}
                animated={graphicsQuality !== 'low'}
              />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1">
                <span className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                  {progress.playerNick}
                </span>
                <VipBadge vipLevel={progress.vipLevel} size="xs" />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-mono-num text-sky-300">
                <LevelBadge level={levelInfo.level} size={13} animated={false} />
                <RankBadge rankPoints={progress.rankPoints} size={14} showTitle={false} />
                <span className="truncate">{rankInfo.fullName}</span>
              </div>
            </div>
          </button>

          {/* Economy Cluster (Tap -> Shop / Chests) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenShop('vip');
              }}
              className="tab-btn-interactive h-8 px-2 rounded-lg bg-[#0b1830] hover:bg-[#13264a] border border-amber-400/22 flex items-center gap-1.5"
              title="Moedas e Recarga"
            >
              <CurrencyCounter type="coins" value={progress.coins} compact />
              <span className="text-sky-400/25 text-[10px]">|</span>
              <CurrencyCounter type="wDiamonds" value={progress.wDiamonds} compact />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenShop('gacha');
              }}
              className="tab-btn-interactive hidden xs:flex sm:flex h-8 px-2 rounded-lg bg-[#0b1830] hover:bg-[#13264a] border border-amber-400/28 items-center gap-1 font-mono-num text-xs font-extrabold text-amber-300"
              title="Abrir Baús"
            >
              <GachaKeyIcon size={14} />
              <span>{progress.gachaKeys}</span>
            </button>

            {!firebaseUser && (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => {
                  sound.playClick();
                  onSignInGoogle();
                }}
                className="tab-btn-interactive h-8 px-2 rounded-lg bg-gradient-to-b from-sky-500/28 to-blue-600/24 hover:from-sky-500/38 border border-sky-400/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_0_rgba(2,6,23,0.6)] text-sky-100 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap"
                title="Entrar com Google"
              >
                <CloudSyncIcon size={17} />
                <span className="hidden md:inline">Entrar</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCycleGraphics}
              className="tab-btn-interactive hidden sm:flex h-8 px-2 rounded-lg bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-sky-100 text-[11px] font-bold items-center gap-1"
              title={`Qualidade Gráfica: ${GRAPHICS_LABEL[graphicsQuality]}`}
            >
              <FpsGaugeIcon size={18} />
              <span className="hidden md:inline">{GRAPHICS_LABEL[graphicsQuality]}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className={`tab-btn-interactive h-8 w-8 rounded-lg border shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_0_rgba(2,6,23,0.65)] flex items-center justify-center shrink-0 ${
                isFullscreen
                  ? 'bg-gradient-to-b from-sky-500/32 to-blue-700/30 border-sky-300/55'
                  : 'bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border-sky-400/28'
              }`}
              title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
              aria-label={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
            >
              <FullscreenToggleIcon active={isFullscreen} size={19} />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onToggleSound();
              }}
              className="tab-btn-interactive h-8 w-8 rounded-lg bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] flex items-center justify-center shrink-0"
              aria-label={progress.soundEnabled ? 'Desativar som' : 'Ativar som'}
            >
              <AudioSpeakerIcon enabled={progress.soundEnabled} size={20} />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenTutorial();
              }}
              className="tab-btn-interactive h-8 w-8 rounded-lg bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] flex items-center justify-center shrink-0 text-sky-200 hover:text-white"
              title="Tutorial do Jogo"
              aria-label="Abrir tutorial"
            >
              <HelpCircle className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenSettings();
              }}
              className="tab-btn-interactive h-8 w-8 rounded-lg bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] flex items-center justify-center shrink-0"
              aria-label="Configurações"
            >
              <SettingsGearIcon size={20} />
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenAdmin();
                }}
                className="tab-btn-interactive h-8 w-8 rounded-lg bg-gradient-to-b from-rose-500/28 to-rose-700/25 hover:from-rose-500/38 border border-rose-400/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_0_rgba(2,6,23,0.65)] flex items-center justify-center shrink-0"
                aria-label="Painel Admin"
              >
                <AdminShieldIcon size={20} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Responsive Stage */}
      <main className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-safe py-1.5 sm:py-2 flex flex-col overflow-hidden">
        {/* VIEW 1: BATTLE HUB */}
        {view === 'home' && (
          <div
            key="lobby-home"
            className="tab-panel-enter flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] apk-lobby-split gap-2 sm:gap-3 overflow-hidden"
          >
            {/* HERO FIGHTER SHOWCASE (Dominant Visual Stage) */}
            <section className="relative flex-1 min-h-[150px] sm:min-h-0 rounded-2xl border border-sky-400/25 bg-[#081328] overflow-hidden flex flex-col justify-between shadow-[0_14px_36px_rgba(2,6,23,0.65)]">
              {/* Live Arena Canvas Backdrop */}
              <div className="absolute inset-0 pointer-events-none">
                <ArenaBannerCanvas
                  arenaId={activeArenaObj.id}
                  quality={graphicsQuality}
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050c1b] via-[#071329]/45 to-[#060f22]/65" />
              </div>

              {/* Top Overlay Row: Floating Corner Chips (Arena, Weekly Rewards & Attributes) */}
              <div className="absolute top-2 left-2 right-2 z-20 pointer-events-none flex items-center justify-between gap-1.5">
                <div
                  className="pointer-events-none max-w-[48%] px-2.5 py-1 rounded-xl bg-[#071124]/88 border border-sky-400/30 flex items-center gap-1.5 text-left"
                  title="Os mapas são sorteados automaticamente a cada partida"
                >
                  <Shuffle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-sky-300">
                      Arena
                    </div>
                    <div className="text-xs font-display font-extrabold text-white truncate">
                      {activeArenaLabel}
                    </div>
                  </div>
                </div>

                <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenWeeklyRewards();
                    }}
                    className={`relative tab-btn-interactive px-2.5 py-1 rounded-xl flex items-center gap-1.5 text-left border ${
                      weeklySnapshot.claimableCount > 0
                        ? 'bg-gradient-to-b from-amber-500/26 to-amber-700/20 hover:from-amber-500/36 border-amber-400/65 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                        : 'bg-[#071124]/88 hover:bg-[#0e1f3d] border-amber-400/30'
                    }`}
                    title="Recompensa Semanal (Segunda a Sexta)"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <div className="leading-tight">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                        Semanal
                      </div>
                      <div className="font-mono-num text-[11px] font-extrabold text-white">
                        {weeklySnapshot.claimableCount > 0
                          ? `Coletar (${weeklySnapshot.claimableCount})`
                          : `${weeklySnapshot.claimedCount}/5`}
                      </div>
                    </div>
                    {weeklySnapshot.claimableCount > 0 && (
                      <span
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-300 ring-2 ring-[#071124]"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenShop('attributes');
                    }}
                    className="tab-btn-interactive px-2.5 py-1 rounded-xl bg-[#071124]/88 hover:bg-[#0e1f3d] border border-rose-400/30 flex items-center gap-1.5"
                  >
                    <AttributesGemTabIcon size={15} />
                    <div className="text-left leading-tight">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-rose-300">
                        Atributos
                      </div>
                      <div className="font-mono-num text-[11px] font-extrabold text-white">
                        {totalPearls > 0 ? `${totalPearls} pérolas` : `${100 + effectiveStats.bonusHp} HP`}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Center Live Animated Fighter + Pet + Equipped Weapon */}
              <div className="relative z-10 flex-1 min-h-0 pt-7 pb-1 flex items-end justify-center px-3">
                <div className="apk-hero-stage-scale relative flex items-end justify-center gap-2">
                  {progress.selectedPet && (() => {
                    const petPreviewSize = getPetMenuPreviewSize(progress.selectedPet);
                    const petPendantInfo = getEquippedPetPendantInfo(
                      progress,
                      progress.selectedPet
                    );
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onOpenShop('pets');
                        }}
                        className="mb-1 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                        title="Toque para abrir a página de Pets"
                        aria-label="Abrir página de Pets"
                      >
                        <PetPreview
                          petId={progress.selectedPet}
                          pendant={petPendantInfo.pendant}
                          pendantLetter={petPendantInfo.letter}
                          size={petPreviewSize}
                          width={Math.round(petPreviewSize * 1.28)}
                          animated
                        />
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenShop('outfits');
                    }}
                    className="relative drop-shadow-[0_12px_26px_rgba(0,0,0,0.8)] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                    title="Toque para personalizar o Personagem"
                    aria-label="Personalizar Personagem"
                  >
                    <CharacterAvatar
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
                      size={progress.selectedWings && progress.selectedWings !== 'none' ? 174 : 160}
                      animated
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenShop('weapons');
                    }}
                    className="mb-4 px-2 py-1.5 rounded-xl bg-[#071124]/92 hover:bg-[#0d1c38] border border-sky-400/35 hover:border-sky-300/60 flex flex-col items-center gap-0.5 shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                    title="Toque para abrir o Arsenal de Armas"
                    aria-label="Abrir Arsenal de Armas"
                  >
                    <WeaponPreview
                      weaponKind={activeWeapon.id}
                      weaponSkin={activeWeaponSkin}
                      size={46}
                      zoom={1.08}
                    />
                    <span className="text-[9px] font-bold text-sky-200 max-w-[78px] truncate">
                      {activeWeapon.name}
                    </span>
                  </button>
                </div>
              </div>

              {/* Bottom Fighter Loadout + 4-Attribute Strip */}
              <div className="relative z-10 px-2.5 sm:px-3 py-2 bg-[#060f22]/78 border-t border-sky-400/15 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-sm sm:text-base font-extrabold text-white truncate leading-tight">
                    {activeChar.name}
                    <span className="text-sky-300 font-semibold text-xs ml-1.5">
                      · Dano {effectiveDamage}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {CHARACTER_ATTRIBUTE_DEFS.map((def) => (
                      <span
                        key={def.id}
                        className="inline-flex items-center gap-0.5 font-mono-num text-[10px] font-bold text-slate-200"
                        title={def.name}
                      >
                        <AttributePearlIcon attributeId={def.id} size={11} />
                        {charAttrs[def.id] ?? 0}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenShop('outfits');
                  }}
                  className="tab-btn-interactive shrink-0 min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-fuchsia-500/22 to-purple-700/20 hover:from-fuchsia-500/32 hover:to-purple-700/30 border border-fuchsia-400/35 text-[11px] font-extrabold text-fuchsia-100 flex items-center gap-1.5"
                  title="Personalizar Roupas, Asas, Cabelos, Chapéus e Brincos"
                >
                  <WardrobeHubIcon size={16} />
                  <span>Visual</span>
                </button>
              </div>
            </section>

            {/* COMMAND PANEL (Illustrated Mode Cards, Season & Play CTA) */}
            <section className="shrink-0 sm:min-h-0 flex flex-col justify-between gap-1.5 sm:gap-2 min-h-0">
              {/* 4-Mode Illustrated Artwork Grid */}
              <div className="sm:flex-1 sm:min-h-0 grid grid-cols-4 sm:grid-cols-2 sm:grid-rows-2 gap-1.5">
                {quickModes.map((m) => {
                  const active = selectedMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        sound.playTabSwitch();
                        onSelectMode(m.id);
                      }}
                      className={`tab-btn-interactive relative min-h-[54px] sm:min-h-[64px] rounded-xl border overflow-hidden text-left flex flex-col justify-between p-2 transition-all ${
                        active
                          ? `${m.accent} ring-2 ring-white/35 shadow-[0_6px_18px_rgba(14,165,233,0.28)]`
                          : 'bg-[#0b162d] border-sky-400/20 hover:border-sky-400/45 text-slate-200'
                      }`}
                    >
                      {/* Live Mode Banner Artwork Backdrop */}
                      <GameBannerArtwork
                        variant={m.id}
                        alt={m.label}
                        compact
                        className={`absolute inset-0 w-full h-full transition-transform duration-200 ${
                          active ? 'scale-105 opacity-95' : 'opacity-70'
                        }`}
                      />
                      <div
                        className={`absolute inset-0 pointer-events-none ${
                          active
                            ? 'bg-gradient-to-t from-[#050b18]/92 via-[#061024]/40 to-[#050b18]/20'
                            : 'bg-gradient-to-t from-[#050b18]/94 via-[#061024]/60 to-[#050b18]/35'
                        }`}
                      />

                      {/* Top Icon + Active Check */}
                      <div className="relative z-10 flex items-center justify-between gap-1">
                        <span className="w-6 h-6 rounded-lg bg-[#071124]/88 border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.5)] flex items-center justify-center shrink-0">
                          {m.id === 'ranked' && <RankedTrophyIcon size={16} />}
                          {m.id === 'duel_online' && <GlobeServerIcon size={16} />}
                          {m.id === 'duel_local' && <BattleSwordsIcon size={16} />}
                          {m.id === 'training' && <AimCrosshairIcon size={16} />}
                        </span>
                        {active && (
                          <span className="w-4 h-4 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shadow shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                          </span>
                        )}
                      </div>

                      {/* Bottom Mode Title + Info */}
                      <div className="relative z-10 leading-tight mt-auto pt-1">
                        <div className="font-display text-[11px] sm:text-xs font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate">
                          {m.label}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-sky-200/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate font-mono-num">
                          {m.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Season Strip or Ranked Ban Warning or P2 Local Roster */}
              {selectedMode === 'duel_local' ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenRosterP2();
                  }}
                  className="tab-btn-interactive w-full px-3 py-1.5 sm:py-2 rounded-xl bg-indigo-500/14 hover:bg-indigo-500/22 border border-indigo-400/35 flex items-center justify-between gap-2 text-left"
                >
                  <div className="min-w-0">
                    <div className="text-[9px] font-bold text-indigo-300 uppercase">
                      Jogador 2 (Local)
                    </div>
                    <div className="text-xs font-display font-extrabold text-white truncate">
                      {p2Char.name} · Escolher personagem e arma do P2
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-indigo-300 shrink-0" />
                </button>
              ) : rankedBanRemainingMs > 0 ? (
                <div className="px-3 py-1.5 sm:py-2 rounded-xl bg-rose-500/14 border border-rose-400/40 flex items-center gap-2 text-xs text-rose-100">
                  <BanShieldIcon size={17} />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-rose-200 truncate">
                      Ranqueada bloqueada por abandono
                    </div>
                    <div className="font-mono-num text-[10px] text-rose-300">
                      Libera em {formatBanCountdown(rankedBanRemainingMs)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenSeasonInfo();
                    }}
                    className="tab-btn-interactive min-w-0 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#0b1730] hover:bg-[#112347] border border-sky-400/22 flex items-center justify-between gap-2 text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <SeasonScrollIcon size={17} />
                      <div className="min-w-0 leading-tight">
                        <div className="font-display text-xs font-extrabold text-white truncate">
                          Temp. {seasonInfo.seasonNumber} · {formatSeasonCountdown(seasonInfo.remainingMs)}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Recompensa do Elo
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#071022] border border-sky-400/25 font-mono-num text-[11px] font-extrabold text-sky-300 shrink-0">
                      <WDiamondIcon size={12} />+{seasonRewardW} W
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenGlobalLeaderboard();
                    }}
                    className="tab-btn-interactive px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-b from-amber-500/24 to-amber-700/18 hover:from-amber-500/34 hover:to-amber-700/28 border border-amber-400/45 flex items-center gap-1.5 text-left shrink-0"
                    title="Placar Global Top 100 da Ranqueada (Campeão + 5.000 PDL)"
                  >
                    <RankedTrophyIcon size={17} />
                    <div className="leading-tight">
                      <div className="font-display text-[11px] sm:text-xs font-extrabold text-amber-100 whitespace-nowrap">
                        Top 100
                      </div>
                      <div className="text-[9px] font-bold text-amber-300/90 whitespace-nowrap">
                        Global
                      </div>
                    </div>
                  </button>
                </div>
              )}

              {/* Primary Play CTA */}
              <button
                type="button"
                onClick={handlePrimaryPlay}
                className="mobile-cta-shine tab-btn-interactive w-full min-h-[46px] sm:min-h-[50px] px-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-slate-950 font-display font-black text-sm sm:text-base tracking-wide shadow-[0_10px_28px_rgba(16,185,129,0.34)] flex items-center justify-center gap-2"
              >
                <PlayBattleIcon size={20} />
                <span>{primaryCtaLabel}</span>
              </button>

              <p className="hidden lg:block text-[11px] text-slate-400 text-center truncate -mt-1">
                {selectedModeCard.subtitle}
              </p>
            </section>
          </div>
        )}

        {/* VIEW 2: FULL-SCREEN GLOBAL CHAT */}
        {view === 'chat' && (
          <div
            key="lobby-chat"
            className="tab-panel-enter flex-1 min-h-0 flex flex-col gap-2 overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setView('home');
                }}
                className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-gradient-to-b from-[#13284f] to-[#0b1832] hover:from-[#183364] border border-sky-400/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_0_rgba(2,6,23,0.65)] text-xs font-bold text-slate-100 flex items-center gap-1.5"
              >
                <MobileBackArrowIcon size={16} />
                Voltar ao Lobby
              </button>
              <span className="text-xs font-mono-num font-bold text-emerald-300">
                {onlineCount} online agora
              </span>
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <GlobalChatPanel
                messages={chatMessages}
                onlineCount={onlineCount}
                connectionState={connectionState}
                myClientId={myClientId}
                blockedUsers={progress.blockedUsers}
                fullHeight
                onSendMessage={onSendChatMessage}
                onInspectPlayer={onInspectPlayer}
                onReportChatAuthor={onReportChatAuthor}
              />
            </div>
          </div>
        )}
      </main>

      {/* Unified 5-Tab Bottom Navigation Bar (ALWAYS VISIBLE in Portrait, Landscape & Fullscreen) */}
      <nav
        aria-label="Navegação principal"
        className="apk-bottom-nav shrink-0 z-30 border-t border-sky-400/22 bg-gradient-to-b from-[#091731] to-[#050d1e] px-safe pb-safe pt-1.5"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playTabSwitch();
              setView('home');
            }}
            data-active={view === 'home'}
            className={`apk-bottom-nav-btn mobile-dock-btn min-h-[44px] sm:min-h-[38px] sm:flex-row sm:gap-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-extrabold tracking-wide ${
              view === 'home'
                ? 'bg-gradient-to-b from-sky-500/32 to-blue-700/28 border border-sky-300/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_10px_rgba(14,165,233,0.28)] text-white'
                : 'text-slate-300 hover:text-white hover:bg-[#0e1f40] border border-transparent'
            }`}
          >
            <MobileBattleDockIcon size={22} />
            <span>Batalha</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playTabSwitch();
              onOpenShop('weapons');
            }}
            className="apk-bottom-nav-btn mobile-dock-btn min-h-[44px] sm:min-h-[38px] sm:flex-row sm:gap-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-extrabold tracking-wide text-sky-200 hover:text-white hover:bg-[#0e1f40] border border-transparent"
          >
            <MobileArsenalIcon size={22} />
            <span>Armas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playTabSwitch();
              onOpenShop('gacha');
            }}
            className="apk-bottom-nav-btn mobile-dock-btn min-h-[44px] sm:min-h-[38px] sm:flex-row sm:gap-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-extrabold tracking-wide text-amber-200 hover:text-amber-100 hover:bg-[#0e1f40] border border-transparent"
          >
            <GachaChestTabIcon size={22} />
            <span>Loja</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playTabSwitch();
              onOpenPlayers();
            }}
            className="apk-bottom-nav-btn mobile-dock-btn min-h-[44px] sm:min-h-[38px] sm:flex-row sm:gap-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-extrabold tracking-wide text-emerald-200 hover:text-emerald-100 hover:bg-[#0e1f40] border border-transparent"
          >
            <RankedTrophyIcon size={22} />
            <span>Ranking</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playTabSwitch();
              setView('chat');
            }}
            data-active={view === 'chat'}
            className={`apk-bottom-nav-btn mobile-dock-btn min-h-[44px] sm:min-h-[38px] sm:flex-row sm:gap-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-extrabold tracking-wide ${
              view === 'chat'
                ? 'bg-gradient-to-b from-sky-500/32 to-blue-700/28 border border-sky-300/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_10px_rgba(14,165,233,0.28)] text-white'
                : 'text-sky-200 hover:text-white hover:bg-[#0e1f40] border border-transparent'
            }`}
          >
            <MobileChatBubbleIcon size={22} />
            <span>Chat</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
