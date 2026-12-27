import { CUSTOM_FRAME_LIST } from './customFrames';
import {
  CUSTOM_TITLE_LIST,
  CustomTitleSpriteDef,
  FONT_DISPLAY_NAME,
} from './customTitles';
import {
  EarringDef,
  EarringId,
  EyeStyleDef,
  EyeStyleId,
  HairColorDef,
  HairColorId,
  HairDef,
  HairId,
  HatDef,
  HatId,
  MouthAccessoryDef,
  MouthAccessoryId,
  OutfitColorDef,
  OutfitColorId,
  OutfitDef,
  OutfitId,
  PlayerProgress,
  ProfileEffectDef,
  ProfileEffectId,
  ProfileFrameDef,
  ProfileFrameId,
  TitleDef,
  TitleId,
  VipTierDef,
  WingDef,
  WingId,
} from './types';
export {
  KEY_PACKAGE_MAP,
  KEY_RECHARGE_PACKAGES,
  PAYMENT_METHOD_LABELS,
  RECHARGE_PACKAGE_MAP,
  RECHARGE_PACKAGES,
} from './storeCatalog';

export const VIP_TIERS: VipTierDef[] = [
  {
    level: 1,
    name: 'VIP 1 · Bronze Real',
    minSpentBrl: 2.9,
    bonusPercent: 3,
    bonusWOnReach: 20,
    badgeGradient: 'from-amber-800 via-amber-500 to-amber-700',
    textColor: 'text-amber-50',
    borderColor: 'border-amber-400',
    perks: ['+3% Moedas e XP em partidas', 'Insígnia VIP 1 no perfil', '+20 Moedas W bônus'],
  },
  {
    level: 2,
    name: 'VIP 2 · Prata Nobre',
    minSpentBrl: 6.9,
    bonusPercent: 5,
    bonusWOnReach: 35,
    badgeGradient: 'from-slate-500 via-slate-200 to-slate-500',
    textColor: 'text-slate-950',
    borderColor: 'border-slate-300',
    perks: ['+5% Moedas e XP em partidas', 'Insígnia VIP 2 no perfil', '+35 Moedas W bônus'],
  },
  {
    level: 3,
    name: 'VIP 3 · Ouro Imperial',
    minSpentBrl: 12.9,
    bonusPercent: 7,
    bonusWOnReach: 55,
    badgeGradient: 'from-amber-500 via-yellow-300 to-amber-600',
    textColor: 'text-slate-950',
    borderColor: 'border-yellow-300',
    perks: ['+7% Moedas e XP em partidas', 'Insígnia VIP 3 no perfil', '+55 Moedas W bônus'],
  },
  {
    level: 4,
    name: 'VIP 4 · Safira Neon',
    minSpentBrl: 21.9,
    bonusPercent: 9,
    bonusWOnReach: 80,
    badgeGradient: 'from-cyan-600 via-sky-400 to-blue-700',
    textColor: 'text-white',
    borderColor: 'border-cyan-300',
    perks: ['+9% Moedas e XP em partidas', 'Insígnia VIP 4 no perfil', '+80 Moedas W bônus'],
  },
  {
    level: 5,
    name: 'VIP 5 · Dragão Esmeralda',
    minSpentBrl: 34.9,
    bonusPercent: 12,
    bonusWOnReach: 120,
    badgeGradient: 'from-emerald-600 via-emerald-400 to-teal-700',
    textColor: 'text-white',
    borderColor: 'border-emerald-300',
    perks: ['+12% Moedas e XP em partidas', 'Insígnia VIP 5 em destaque', '+120 Moedas W bônus'],
  },
  {
    level: 6,
    name: 'VIP 6 · Rubi Ardente',
    minSpentBrl: 52.9,
    bonusPercent: 15,
    bonusWOnReach: 160,
    badgeGradient: 'from-rose-600 via-red-400 to-rose-800',
    textColor: 'text-white',
    borderColor: 'border-rose-300',
    perks: ['+15% Moedas e XP em partidas', 'Insígnia Rubi VIP 6', '+160 Moedas W bônus'],
  },
  {
    level: 7,
    name: 'VIP 7 · Ametista Mística',
    minSpentBrl: 74.9,
    bonusPercent: 18,
    bonusWOnReach: 220,
    badgeGradient: 'from-purple-700 via-fuchsia-400 to-indigo-700',
    textColor: 'text-white',
    borderColor: 'border-fuchsia-300',
    perks: ['+18% Moedas e XP em partidas', 'Insígnia VIP 7 no perfil', '+220 Moedas W bônus'],
  },
  {
    level: 8,
    name: 'VIP 8 · Fênix Sombria',
    minSpentBrl: 104.9,
    bonusPercent: 21,
    bonusWOnReach: 300,
    badgeGradient: 'from-orange-600 via-amber-400 to-red-700',
    textColor: 'text-white',
    borderColor: 'border-amber-300',
    perks: ['+21% Moedas e XP em partidas', 'Insígnia Alada VIP 8', '+300 Moedas W bônus'],
  },
  {
    level: 9,
    name: 'VIP 9 · Diamante W',
    minSpentBrl: 139.9,
    bonusPercent: 24,
    bonusWOnReach: 420,
    badgeGradient: 'from-sky-500 via-indigo-300 to-violet-600',
    textColor: 'text-slate-950',
    borderColor: 'border-sky-200',
    perks: ['+24% Moedas e XP em partidas', 'Insígnia VIP 9 no perfil', '+420 Moedas W bônus'],
  },
  {
    level: 10,
    name: 'VIP 10 · Soberano Rubi',
    minSpentBrl: 189.9,
    bonusPercent: 28,
    bonusWOnReach: 650,
    badgeGradient: 'from-rose-600 via-amber-400 to-rose-700',
    textColor: 'text-white',
    borderColor: 'border-amber-300',
    perks: [
      '+28% Moedas e XP em partidas',
      'Insígnia Alada Real VIP 10',
      '+650 Moedas W bônus imediatos',
    ],
  },
  {
    level: 11,
    name: 'VIP 11 · Guardião Alado',
    minSpentBrl: 239.9,
    bonusPercent: 31,
    bonusWOnReach: 820,
    badgeGradient: 'from-rose-700 via-amber-300 to-red-700',
    textColor: 'text-white',
    borderColor: 'border-amber-300',
    perks: [
      '+31% Moedas e XP em partidas',
      'Insígnia Alada com Fita Real VIP 11',
      '+820 Moedas W bônus imediatos',
    ],
  },
  {
    level: 12,
    name: 'VIP 12 · Serafim Dourado',
    minSpentBrl: 299.9,
    bonusPercent: 34,
    bonusWOnReach: 1050,
    badgeGradient: 'from-red-700 via-yellow-300 to-rose-800',
    textColor: 'text-white',
    borderColor: 'border-yellow-300',
    perks: [
      '+34% Moedas e XP em partidas',
      'Insígnia de Asas Duplas VIP 12',
      '+1.050 Moedas W bônus imediatos',
    ],
  },
  {
    level: 13,
    name: 'VIP 13 · Coroa de Rubi',
    minSpentBrl: 369.9,
    bonusPercent: 38,
    bonusWOnReach: 1350,
    badgeGradient: 'from-amber-500 via-rose-500 to-yellow-500',
    textColor: 'text-white',
    borderColor: 'border-yellow-300',
    perks: [
      '+38% Moedas e XP em partidas',
      'Insígnia Coroada Imperial VIP 13',
      '+1.350 Moedas W bônus imediatos',
    ],
  },
  {
    level: 14,
    name: 'VIP 14 · Monarca Escarlate',
    minSpentBrl: 449.9,
    bonusPercent: 42,
    bonusWOnReach: 1700,
    badgeGradient: 'from-amber-400 via-rose-600 to-amber-500',
    textColor: 'text-white',
    borderColor: 'border-yellow-200',
    perks: [
      '+42% Moedas e XP em partidas',
      'Insígnia Monarca Coroada VIP 14',
      '+1.700 Moedas W bônus imediatos',
    ],
  },
  {
    level: 15,
    name: 'VIP 15 · Imperador Celestial',
    minSpentBrl: 549.9,
    bonusPercent: 46,
    bonusWOnReach: 2200,
    badgeGradient: 'from-yellow-400 via-rose-500 to-amber-400',
    textColor: 'text-white',
    borderColor: 'border-yellow-200',
    perks: [
      '+46% Moedas e XP em partidas',
      'Insígnia Coroa Real Suprema VIP 15',
      '+2.200 Moedas W bônus imediatos',
    ],
  },
  {
    level: 16,
    name: 'VIP 16 · Divindade -W',
    minSpentBrl: 699.9,
    bonusPercent: 50,
    bonusWOnReach: 3000,
    badgeGradient: 'from-yellow-300 via-rose-500 to-amber-300',
    textColor: 'text-white',
    borderColor: 'border-yellow-200',
    perks: [
      '+50% Moedas e XP (Bônus Máximo VIP 16)',
      'Insígnia Imperial Máxima com Coroa de Rubi VIP 16',
      '+3.000 Moedas W bônus imediatos',
    ],
  },
];

export function getVipLevelForSpend(totalSpentBrl: number, currentVip = 0): number {
  let lvl = Math.max(0, Math.min(16, Math.floor(currentVip)));
  for (const tier of VIP_TIERS) {
    if (totalSpentBrl + 0.001 >= tier.minSpentBrl && tier.level > lvl) {
      lvl = tier.level;
    }
  }
  return lvl;
}

export function getVipTier(level: number): VipTierDef | null {
  if (level <= 0) return null;
  return VIP_TIERS[Math.min(VIP_TIERS.length, Math.max(1, level)) - 1] ?? null;
}

export function getVipBonusMultiplier(vipLevel: number): number {
  const tier = getVipTier(vipLevel);
  return tier ? 1 + tier.bonusPercent / 100 : 1;
}

export function getVipUnlocksForLevel(vipLevel: number): {
  frames: ProfileFrameId[];
  effects: ProfileEffectId[];
} {
  const frames: ProfileFrameId[] = [];
  const effects: ProfileEffectId[] = [];
  for (const tier of VIP_TIERS) {
    if (tier.level <= vipLevel) {
      if (tier.unlockEffect) effects.push(tier.unlockEffect);
    }
  }
  return { frames, effects };
}

// RECHARGE_PACKAGES e KEY_RECHARGE_PACKAGES são re-exportados de ./storeCatalog

export const PROFILE_FRAMES: ProfileFrameDef[] = [
  {
    id: 'default',
    name: 'Moldura Clássica',
    description: 'Acabamento limpo padrão do jogador.',
    cost: 0,
    currency: 'coins',
    borderClass: 'border-slate-500',
    ringGradient: 'linear-gradient(135deg, #334155, #1e293b)',
    animClass: '',
    accentColor: '#64748b',
  },
  // --- 10 Molduras Exclusivas de Recompensa por Rank ---
  {
    id: 'rank_bronze',
    name: 'Moldura Bronze',
    description: 'Recompensa de elo Bronze com ramos de louro forjados em bronze.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'bronze',
    rankTierLabel: 'Elo Bronze (1 partida ranqueada)',
    minRankPoints: 0,
    borderClass: 'border-amber-600',
    ringGradient: 'linear-gradient(135deg, #b45309, #f59e0b, #78350f)',
    animClass: 'frame-anim-shimmer',
    accentColor: '#b45309',
  },
  {
    id: 'rank_prata',
    name: 'Moldura Prata',
    description: 'Recompensa de elo Prata com asas metálicas prateadas.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'prata',
    rankTierLabel: 'Elo Prata V (500 PDL)',
    minRankPoints: 500,
    borderClass: 'border-slate-300',
    ringGradient: 'linear-gradient(135deg, #64748b, #e2e8f0, #475569)',
    animClass: 'frame-anim-shimmer',
    accentColor: '#94a3b8',
  },
  {
    id: 'rank_ouro',
    name: 'Moldura Ouro',
    description: 'Recompensa de elo Ouro com estrela coroada e louros dourados.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'ouro',
    rankTierLabel: 'Elo Ouro V (1000 PDL)',
    minRankPoints: 1000,
    borderClass: 'border-amber-400',
    ringGradient: 'linear-gradient(135deg, #d97706, #fef08a, #b45309)',
    animClass: 'frame-anim-shimmer',
    accentColor: '#eab308',
  },
  {
    id: 'rank_platina',
    name: 'Moldura Platina',
    description: 'Recompensa de elo Platina com asas de gelo e gema turquesa.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'platina',
    rankTierLabel: 'Elo Platina V (1500 PDL)',
    minRankPoints: 1500,
    borderClass: 'border-cyan-300',
    ringGradient: 'linear-gradient(135deg, #0891b2, #a5f3fc, #0e7490)',
    animClass: 'frame-anim-pulse',
    accentColor: '#22d3ee',
  },
  {
    id: 'rank_esmeralda',
    name: 'Moldura Esmeralda',
    description: 'Recompensa de elo Esmeralda com lâminas cristalinas verdes.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'esmeralda',
    rankTierLabel: 'Elo Esmeralda V (2000 PDL)',
    minRankPoints: 2000,
    borderClass: 'border-emerald-400',
    ringGradient: 'linear-gradient(135deg, #047857, #6ee7b7, #065f46)',
    animClass: 'frame-anim-shimmer',
    accentColor: '#10b981',
  },
  {
    id: 'rank_diamante',
    name: 'Moldura Diamante',
    description: 'Recompensa de elo Diamante com asas de safira e gema lapidada.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'diamante',
    rankTierLabel: 'Elo Diamante V (2500 PDL)',
    minRankPoints: 2500,
    borderClass: 'border-sky-300',
    ringGradient: 'linear-gradient(135deg, #0284c7, #bae6fd, #1d4ed8)',
    animClass: 'frame-anim-prism',
    accentColor: '#38bdf8',
  },
  {
    id: 'rank_rubi',
    name: 'Moldura Rubi',
    description: 'Recompensa de elo Rubi com cristais carmesim flamejantes.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'rubi',
    rankTierLabel: 'Elo Rubi V (3000 PDL)',
    minRankPoints: 3000,
    borderClass: 'border-rose-500',
    ringGradient: 'linear-gradient(135deg, #be123c, #fda4af, #881337)',
    animClass: 'frame-anim-flame',
    accentColor: '#e11d48',
  },
  {
    id: 'rank_mestre',
    name: 'Moldura Mestre',
    description: 'Recompensa de elo Mestre em ouro real e cristais de ametista.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'mestre',
    rankTierLabel: 'Elo Mestre V (3500 PDL)',
    minRankPoints: 3500,
    borderClass: 'border-purple-400',
    ringGradient: 'linear-gradient(135deg, #7e22ce, #facc15, #581c87)',
    animClass: 'frame-anim-aurora',
    accentColor: '#a855f7',
  },
  {
    id: 'rank_grande_mestre',
    name: 'Moldura Grão-Mestre',
    description: 'Recompensa de elo Grande Mestre com asas flamejantes e coroa solar.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'grande_mestre',
    rankTierLabel: 'Elo Grande Mestre V (4000 PDL)',
    minRankPoints: 4000,
    borderClass: 'border-orange-400',
    ringGradient: 'linear-gradient(135deg, #ea580c, #fde047, #b91c1c)',
    animClass: 'frame-anim-flame',
    accentColor: '#f97316',
  },
  {
    id: 'rank_campeao',
    name: 'Moldura Soberano Lenda',
    description: 'Recompensa suprema de elo Campeão com asas celestiais e coroa real.',
    cost: 0,
    currency: 'coins',
    rankTierUnlock: 'campeao',
    rankTierLabel: 'Elo Campeão V (4500 PDL)',
    minRankPoints: 4500,
    borderClass: 'border-yellow-300',
    ringGradient: 'linear-gradient(135deg, #facc15, #e0f2fe, #38bdf8, #eab308)',
    animClass: 'frame-anim-prism',
    accentColor: '#facc15',
  },
  // --- 40 Molduras Ilustradas com Efeitos Característicos Desbloqueáveis por Missões Difíceis ---
  ...CUSTOM_FRAME_LIST.map((cf): ProfileFrameDef => {
    const mission = buildCustomFrameMission(cf);
    return {
      id: cf.id,
      name: cf.name,
      description: cf.description,
      cost: 0,
      currency: 'coins',
      borderClass: 'border-sky-400/35',
      ringGradient: `linear-gradient(135deg, #0b1529, ${cf.accentColor}, #0b1529)`,
      animClass: 'frame-anim-shimmer',
      accentColor: cf.accentColor,
      isCustomFrame: true,
      customEffectLabel: cf.effectLabel,
      customCategory: cf.category,
      rarity: cf.rarity,
      missionLabel: mission.missionLabel,
      rewardCoins: mission.rewardCoins,
      getProgress: mission.getProgress,
    };
  }),
];

export const PROFILE_FRAME_MAP: Record<ProfileFrameId, ProfileFrameDef> = PROFILE_FRAMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ProfileFrameId, ProfileFrameDef>
);

export const PROFILE_EFFECTS: ProfileEffectDef[] = [
  {
    id: 'none',
    name: 'Sem Efeito',
    description: 'Fundo limpo padrão no cartão de perfil.',
    cost: 0,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #0c172b, #162a4a)',
    animClass: '',
    accentColor: '#64748b',
  },
  {
    id: 'golden_sparks',
    name: 'Partículas Douradas',
    description: 'Centelhas douradas flutuando suavemente no fundo do perfil.',
    cost: 35,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #fef3c7, #fde68a, #fffbeb)',
    animClass: 'profile-fx-golden',
    accentColor: '#d97706',
  },
  {
    id: 'starlight_glow',
    name: 'Brilho Estelar',
    description: 'Constelação suave com cintilação azul-celeste.',
    cost: 45,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #0f172a, #1e3a8a, #0ea5e9)',
    animClass: 'profile-fx-starlight',
    accentColor: '#38bdf8',
  },
  {
    id: 'electric_aura',
    name: 'Aura Elétrica',
    description: 'Ondas de energia ciano-violeta em movimento contínuo.',
    cost: 65,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #0c4a6e, #06b6d4, #3b82f6)',
    animClass: 'profile-fx-electric',
    accentColor: '#06b6d4',
  },
  {
    id: 'neon_petals',
    name: 'Pétalas Neon',
    description: 'Brisa luminosa rosa e magenta deslizando pelo perfil.',
    cost: 85,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #4c0519, #be123c, #f472b6)',
    animClass: 'profile-fx-petals',
    accentColor: '#ec4899',
  },
  {
    id: 'shadow_flame',
    name: 'Fogo Sombrio',
    description: 'Chamas carmim e âmbar pulsando com intensidade.',
    cost: 120,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #1c1917, #991b1b, #f97316)',
    animClass: 'profile-fx-flame',
    accentColor: '#f97316',
  },
  {
    id: 'cosmic_mist',
    name: 'Névoa Cósmica',
    description: 'Nebulosa iridescente suprema com brilho prismático.',
    cost: 175,
    currency: 'wDiamonds',
    previewGradient: 'linear-gradient(135deg, #1e1b4b, #6d28d9, #0ea5e9, #f59e0b)',
    animClass: 'profile-fx-cosmic',
    accentColor: '#8b5cf6',
  },
];

export const PROFILE_EFFECT_MAP: Record<ProfileEffectId, ProfileEffectDef> =
  PROFILE_EFFECTS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ProfileEffectId, ProfileEffectDef>);

// 10 Títulos Exclusivos de Recompensa por Rank
export const TITLES: TitleDef[] = [
  {
    id: 'rank_bronze',
    name: 'Guerreiro de Bronze',
    missionLabel: 'Recompensa Ranqueada: jogue 1 partida na Ranqueada (Elo Bronze)',
    crest: 'shield',
    rarity: 'common',
    rankTierReward: 'bronze',
    gradient: 'linear-gradient(110deg, #451a03, #92400e, #b45309, #451a03)',
    borderColor: '#d97706',
    textColor: '#fef3c7',
    glowColor: 'rgba(217,119,6,0.42)',
    animClass: 'title-anim-sheen',
    rewardCoins: 0,
    getProgress: (p) => {
      const done = p.rankedMatches >= 1 || p.peakRankPoints >= 1;
      return { current: done ? 1 : 0, target: 1, completed: done };
    },
  },
  {
    id: 'rank_prata',
    name: 'Guardião de Prata',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Prata V (500 PDL)',
    crest: 'silver_crest',
    rarity: 'rare',
    rankTierReward: 'prata',
    gradient: 'linear-gradient(110deg, #334155, #64748b, #cbd5e1, #334155)',
    borderColor: '#cbd5e1',
    textColor: '#f8fafc',
    glowColor: 'rgba(148,163,184,0.48)',
    animClass: 'title-anim-sheen',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 500),
      target: 500,
      completed: p.peakRankPoints >= 500,
    }),
  },
  {
    id: 'rank_ouro',
    name: 'Campeão de Ouro',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Ouro V (1000 PDL)',
    crest: 'gold_crest',
    rarity: 'rare',
    rankTierReward: 'ouro',
    gradient: 'linear-gradient(110deg, #713f12, #ca8a04, #facc15, #713f12)',
    borderColor: '#facc15',
    textColor: '#fefce8',
    glowColor: 'rgba(234,179,8,0.52)',
    animClass: 'title-anim-flow',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 1000),
      target: 1000,
      completed: p.peakRankPoints >= 1000,
    }),
  },
  {
    id: 'rank_platina',
    name: 'Protetor de Platina',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Platina V (1500 PDL)',
    crest: 'shield',
    rarity: 'epic',
    hasGrandCrest: true,
    rankTierReward: 'platina',
    gradient: 'linear-gradient(110deg, #164e63, #0891b2, #67e8f9, #164e63)',
    borderColor: '#67e8f9',
    textColor: '#ecfeff',
    glowColor: 'rgba(34,211,238,0.52)',
    animClass: 'title-anim-flow',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 1500),
      target: 1500,
      completed: p.peakRankPoints >= 1500,
    }),
  },
  {
    id: 'rank_esmeralda',
    name: 'Conquistador Esmeralda',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Esmeralda V (2000 PDL)',
    crest: 'laurel',
    rarity: 'epic',
    hasGrandCrest: true,
    rankTierReward: 'esmeralda',
    gradient: 'linear-gradient(110deg, #064e3b, #059669, #34d399, #064e3b)',
    borderColor: '#34d399',
    textColor: '#ecfdf5',
    glowColor: 'rgba(16,185,129,0.55)',
    animClass: 'title-anim-flow',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 2000),
      target: 2000,
      completed: p.peakRankPoints >= 2000,
    }),
  },
  {
    id: 'rank_diamante',
    name: 'Elite Diamante',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Diamante V (2500 PDL)',
    crest: 'diamond',
    rarity: 'legendary',
    hasGrandCrest: true,
    rankTierReward: 'diamante',
    gradient: 'linear-gradient(110deg, #0c4a6e, #0284c7, #7dd3fc, #0c4a6e)',
    borderColor: '#7dd3fc',
    textColor: '#f0f9ff',
    glowColor: 'rgba(56,189,248,0.62)',
    animClass: 'title-anim-flow',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 2500),
      target: 2500,
      completed: p.peakRankPoints >= 2500,
    }),
  },
  {
    id: 'rank_rubi',
    name: 'Campeão Rubi',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Rubi V (3000 PDL)',
    crest: 'flame',
    rarity: 'legendary',
    hasGrandCrest: true,
    rankTierReward: 'rubi',
    gradient: 'linear-gradient(110deg, #4c0519, #be123c, #fb7185, #4c0519)',
    borderColor: '#fb7185',
    textColor: '#fff1f2',
    glowColor: 'rgba(225,29,72,0.62)',
    animClass: 'title-anim-pulse',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 3000),
      target: 3000,
      completed: p.peakRankPoints >= 3000,
    }),
  },
  {
    id: 'rank_mestre',
    name: 'Mestre Ametista',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Mestre V (3500 PDL)',
    crest: 'phoenix',
    rarity: 'legendary',
    hasGrandCrest: true,
    rankTierReward: 'mestre',
    gradient: 'linear-gradient(110deg, #3b0764, #7e22ce, #e879f9, #3b0764)',
    borderColor: '#e879f9',
    textColor: '#faf5ff',
    glowColor: 'rgba(168,85,247,0.65)',
    animClass: 'title-anim-pulse',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 3500),
      target: 3500,
      completed: p.peakRankPoints >= 3500,
    }),
  },
  {
    id: 'rank_grande_mestre',
    name: 'Grão-Mestre',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Grande Mestre V (4000 PDL)',
    crest: 'dragon',
    rarity: 'mythic',
    hasGrandCrest: true,
    rankTierReward: 'grande_mestre',
    gradient: 'linear-gradient(110deg, #7c2d12, #ea580c, #facc15, #7c2d12)',
    borderColor: '#fdba74',
    textColor: '#fff7ed',
    glowColor: 'rgba(249,115,22,0.7)',
    animClass: 'title-anim-prism',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 4000),
      target: 4000,
      completed: p.peakRankPoints >= 4000,
    }),
  },
  {
    id: 'rank_campeao',
    name: 'Soberano Lenda',
    missionLabel: 'Recompensa Ranqueada: alcance o Elo Campeão V (4500 PDL)',
    crest: 'champion',
    rarity: 'mythic',
    hasGrandCrest: true,
    rankTierReward: 'campeao',
    gradient: 'linear-gradient(110deg, #1e3a8a, #2563eb, #facc15, #1e3a8a)',
    borderColor: '#fef08a',
    textColor: '#ffffff',
    glowColor: 'rgba(250,204,21,0.75)',
    animClass: 'title-anim-prism',
    rewardCoins: 0,
    getProgress: (p) => ({
      current: Math.min(p.peakRankPoints, 4500),
      target: 4500,
      completed: p.peakRankPoints >= 4500,
    }),
  },
  // --- 60 Novos Títulos Personalizados com Fontes Próprias e Efeitos Sutis ---
  ...CUSTOM_TITLE_LIST.map((ct): TitleDef => buildCustomTitleDef(ct)),
];

function buildCustomFrameMission(cf: (typeof CUSTOM_FRAME_LIST)[number]): {
  missionLabel: string;
  rewardCoins: number;
  getProgress: (p: PlayerProgress) => { current: number; target: number; completed: boolean };
} {
  if (cf.id === 'cf_pioneiro_2026') {
    return {
      missionLabel: 'Exclusivo 2026: jogue pela primeira vez ainda em 2026',
      rewardCoins: 0,
      getProgress: (p) => {
        const done = Boolean(p.pioneer2026Granted || p.unlockedFrames.includes('cf_pioneiro_2026'));
        return { current: done ? 1 : 0, target: 1, completed: done };
      },
    };
  }
  if (
    cf.id === 'cf_top1_global' ||
    cf.id === 'cf_top2_global' ||
    cf.id === 'cf_top3_global'
  ) {
    const rankNum =
      cf.id === 'cf_top1_global' ? 1 : cf.id === 'cf_top2_global' ? 2 : 3;
    return {
      missionLabel: `Exclusivo Ranking Global: alcance o Top ${rankNum} Global`,
      rewardCoins: 0,
      getProgress: (p) => {
        const done = p.unlockedFrames.includes(cf.id);
        return { current: done ? 1 : 0, target: 1, completed: done };
      },
    };
  }
  const tierScale =
    cf.rarity === 'common'
      ? 0
      : cf.rarity === 'rare'
      ? 1
      : cf.rarity === 'epic'
      ? 2
      : cf.rarity === 'legendary'
      ? 3
      : 4;
  const rewardByTier = [120, 220, 360, 560, 880];
  const rewardCoins = rewardByTier[tierScale] ?? 220;
  const stepBonus = (cf.index % 3) * 10;
  const variant = cf.index % 7;

  switch (variant) {
    case 0: {
      const base = [40, 100, 200, 380, 700][tierScale] ?? 100;
      const target = base + stepBonus * (tierScale >= 3 ? 2 : 1);
      return {
        missionLabel: `Missão Difícil: elimine ${target} oponentes em batalha`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.kills, target),
          target,
          completed: p.kills >= target,
        }),
      };
    }
    case 1: {
      const base = [30, 70, 140, 260, 480][tierScale] ?? 70;
      const target = base + stepBonus;
      return {
        missionLabel: `Missão Difícil: vença ${target} duelos na arena`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.wins, target),
          target,
          completed: p.wins >= target,
        }),
      };
    }
    case 2: {
      const base = [25, 60, 110, 210, 380][tierScale] ?? 60;
      const target = base + Math.round(stepBonus * 0.5);
      return {
        missionLabel: `Missão Difícil: acerte ${target} headshots críticos`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.headshots, target),
          target,
          completed: p.headshots >= target,
        }),
      };
    }
    case 3: {
      const base = [45, 110, 220, 400, 650][tierScale] ?? 110;
      const target = base + stepBonus;
      return {
        missionLabel: `Missão Difícil: dispute ${target} partidas no total`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.matchesPlayed, target),
          target,
          completed: p.matchesPlayed >= target,
        }),
      };
    }
    case 4: {
      const base = [15, 35, 80, 150, 260][tierScale] ?? 35;
      const target = base + Math.round(stepBonus * 0.5);
      return {
        missionLabel: `Missão Difícil: vença ${target} partidas na Ranqueada`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.rankedWins, target),
          target,
          completed: p.rankedWins >= target,
        }),
      };
    }
    case 5: {
      const target = [58, 68, 76, 84, 92][tierScale] ?? 68;
      return {
        missionLabel: `Missão Difícil: acerte um arremesso a ${target}m ou mais`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.longestHitMeters, target),
          target,
          completed: p.longestHitMeters >= target,
        }),
      };
    }
    default: {
      const target = [12, 22, 34, 48, 65][tierScale] ?? 22;
      return {
        missionLabel: `Missão Difícil: faça sequência de ${target} acertos no Treino`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.bestTrainingStreak, target),
          target,
          completed: p.bestTrainingStreak >= target,
        }),
      };
    }
  }
}

function buildCustomTitleMission(ct: CustomTitleSpriteDef): {
  missionLabel: string;
  rewardCoins: number;
  getProgress: (p: PlayerProgress) => { current: number; target: number; completed: boolean };
} {
  if (
    ct.id === 'ct_pioneiro_2026' ||
    ct.id === 'ct_fundador_2026' ||
    ct.id === 'ct_lenda_2026'
  ) {
    return {
      missionLabel: 'Exclusivo 2026: jogue pela primeira vez ainda em 2026',
      rewardCoins: 0,
      getProgress: (p) => {
        const done = Boolean(p.pioneer2026Granted || p.claimedTitles.includes(ct.id));
        return { current: done ? 1 : 0, target: 1, completed: done };
      },
    };
  }
  if (
    ct.id === 'ct_top1_global' ||
    ct.id === 'ct_top2_global' ||
    ct.id === 'ct_top3_global'
  ) {
    const rankNum =
      ct.id === 'ct_top1_global' ? 1 : ct.id === 'ct_top2_global' ? 2 : 3;
    return {
      missionLabel: `Exclusivo Ranking Global: alcance o Top ${rankNum} Global`,
      rewardCoins: 0,
      getProgress: (p) => {
        const done = p.claimedTitles.includes(ct.id);
        return { current: done ? 1 : 0, target: 1, completed: done };
      },
    };
  }
  // Challenging combat, precision, ranked & endurance missions scaled by rarity
  const tierScale =
    ct.rarity === 'common'
      ? 0
      : ct.rarity === 'rare'
      ? 1
      : ct.rarity === 'epic'
      ? 2
      : ct.rarity === 'legendary'
      ? 3
      : 4;
  const rewardCoins = [140, 260, 420, 650, 980][tierScale] ?? 260;
  const stepOffset = (ct.index % 4) * 10;
  const variant = ct.index % 8;

  switch (variant) {
    case 0: {
      const base = [40, 100, 200, 380, 750][tierScale] ?? 100;
      const target = base + stepOffset * (tierScale >= 3 ? 2 : 1);
      return {
        missionLabel: `Missão Difícil: elimine ${target} oponentes em batalha`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.kills, target),
          target,
          completed: p.kills >= target,
        }),
      };
    }
    case 1: {
      const base = [30, 75, 150, 280, 520][tierScale] ?? 75;
      const target = base + stepOffset;
      return {
        missionLabel: `Missão Difícil: vença ${target} duelos no total`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.wins, target),
          target,
          completed: p.wins >= target,
        }),
      };
    }
    case 2: {
      const base = [25, 65, 120, 220, 400][tierScale] ?? 65;
      const target = base + Math.round(stepOffset * 0.5);
      return {
        missionLabel: `Missão Difícil: acerte ${target} headshots críticos`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.headshots, target),
          target,
          completed: p.headshots >= target,
        }),
      };
    }
    case 3: {
      const base = [50, 120, 240, 420, 700][tierScale] ?? 120;
      const target = base + stepOffset;
      return {
        missionLabel: `Missão Difícil: dispute ${target} partidas na arena`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.matchesPlayed, target),
          target,
          completed: p.matchesPlayed >= target,
        }),
      };
    }
    case 4: {
      const target = [58, 68, 76, 84, 92][tierScale] ?? 68;
      return {
        missionLabel: `Missão Difícil: acerte um arremesso a ${target}m ou mais`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.longestHitMeters, target),
          target,
          completed: p.longestHitMeters >= target,
        }),
      };
    }
    case 5: {
      const target = [12, 22, 34, 48, 65][tierScale] ?? 22;
      return {
        missionLabel: `Missão Difícil: faça sequência de ${target} acertos no Treino`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.bestTrainingStreak, target),
          target,
          completed: p.bestTrainingStreak >= target,
        }),
      };
    }
    case 6: {
      const base = [15, 40, 90, 160, 280][tierScale] ?? 40;
      const target = base + Math.round(stepOffset * 0.5);
      return {
        missionLabel: `Missão Difícil: vença ${target} partidas na Ranqueada`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.rankedWins, target),
          target,
          completed: p.rankedWins >= target,
        }),
      };
    }
    default: {
      const target = [500, 1200, 2200, 3200, 4200][tierScale] ?? 1200;
      return {
        missionLabel: `Missão Difícil: alcance ${target} PDL de pico na Ranqueada`,
        rewardCoins,
        getProgress: (p) => ({
          current: Math.min(p.peakRankPoints, target),
          target,
          completed: p.peakRankPoints >= target,
        }),
      };
    }
  }
}

function buildCustomTitleDef(ct: CustomTitleSpriteDef): TitleDef {
  const { missionLabel, rewardCoins, getProgress } = buildCustomTitleMission(ct);
  return {
    id: ct.id,
    name: ct.name,
    missionLabel,
    crest: 'spark',
    rarity: ct.rarity,
    isCustomBanner: true,
    customEffectLabel: ct.effectLabel,
    customFontLabel: FONT_DISPLAY_NAME[ct.font],
    customCategory: ct.category,
    coinPrice: 0,
    gradient: `linear-gradient(110deg, #0b1529, ${ct.accentColor}, #0b1529)`,
    borderColor: ct.accentColor,
    textColor: ct.textFillTop,
    glowColor: `rgba(${ct.glowRgb}, 0.55)`,
    animClass: 'title-anim-sheen',
    rewardCoins,
    getProgress,
  };
}

export const TITLE_MAP: Record<Exclude<TitleId, ''>, TitleDef> = TITLES.reduce((acc, t) => {
  acc[t.id] = t;
  return acc;
}, {} as Record<Exclude<TitleId, ''>, TitleDef>);

export function getTitleById(id: TitleId | undefined | null): TitleDef | null {
  if (!id) return null;
  return TITLE_MAP[id] ?? null;
}

export const OUTFITS: OutfitDef[] = [
  {
    id: 'default',
    name: 'Visual Padrão',
    shortName: 'Padrão',
    rarity: 'common',
    description: 'Traje aventureiro clássico sem chapéu, destacando o cabelo natural do personagem.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'spartan',
    name: 'Armadura de Esparta',
    shortName: 'Esparta',
    rarity: 'legendary',
    description:
      'Armadura forjada em bronze dourado com peitoral anatômico, ombreiras esculpidas, manto escarlate e Elmo Espartano. Concede bônus real de Defesa e Ataque.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Espartano',
    isArmor: true,
    bonusAttributes: {
      defense: 10,
      attack: 8,
    },
    cost: 70,
    currency: 'wDiamonds',
    accentColor: '#f59e0b',
    badgeLabel: 'Armadura · +DEF +ATQ',
  },
  {
    id: 'samurai',
    name: 'Armadura de Samurai',
    shortName: 'Samurai',
    rarity: 'legendary',
    description:
      'Armadura o-yoroi laqueada carmesim e obsidiana com placas sode articuladas, laço dourado e Elmo Kabuto. Concede bônus real de Ataque e Defesa.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Samurai',
    isArmor: true,
    bonusAttributes: {
      attack: 10,
      defense: 8,
    },
    cost: 75,
    currency: 'wDiamonds',
    accentColor: '#ef4444',
    badgeLabel: 'Armadura · +ATQ +DEF',
  },
  {
    id: 'paladin',
    name: 'Armadura Paladino Solar',
    shortName: 'Paladino',
    rarity: 'legendary',
    description:
      'Armadura sagrada em aço branco e ouro solar com cruz radiante no peitoral, manto celeste e Elmo Alado. Concede bônus real de Defesa e Ataque.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Paladino',
    isArmor: true,
    bonusAttributes: {
      defense: 12,
      attack: 7,
    },
    cost: 80,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Armadura · +DEF +ATQ',
  },
  {
    id: 'dark_knight',
    name: 'Armadura Cavaleiro Abissal',
    shortName: 'Abissal',
    rarity: 'mythic',
    description:
      'Placas de obsidiana forjadas nas trevas com fendas violeta incandescentes, ombreiras pontiagudas e Elmo de Chifres. Concede bônus real de Ataque e Dano.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Abissal',
    isArmor: true,
    bonusAttributes: {
      attack: 11,
      damage: 9,
    },
    cost: 95,
    currency: 'wDiamonds',
    accentColor: '#a855f7',
    badgeLabel: 'Armadura · +ATQ +DANO',
  },
  {
    id: 'frost_titan',
    name: 'Armadura Titã Glacial',
    shortName: 'Titã Glacial',
    rarity: 'legendary',
    description:
      'Armadura esculpida em gelo eterno e aço safira com cristais congelados nos ombros e Elmo Glacial. Concede bônus real de Defesa e Mira.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Glacial',
    isArmor: true,
    bonusAttributes: {
      defense: 13,
      aim: 6,
    },
    cost: 85,
    currency: 'wDiamonds',
    accentColor: '#38bdf8',
    badgeLabel: 'Armadura · +DEF +MIRA',
  },
  {
    id: 'dragon_plate',
    name: 'Armadura Escama de Dragão',
    shortName: 'Escama Dragão',
    rarity: 'mythic',
    description:
      'Armadura lendária de escamas carmesim com núcleo de magma ardente no peito e Elmo Dracônico. Concede bônus real de Ataque e Defesa.',
    hasHelmet: true,
    helmetLabel: 'Com Elmo Dracônico',
    isArmor: true,
    bonusAttributes: {
      attack: 12,
      defense: 10,
    },
    cost: 100,
    currency: 'wDiamonds',
    accentColor: '#f97316',
    badgeLabel: 'Armadura · +ATQ +DEF',
  },
  {
    id: 'mecha_exo',
    name: 'Armadura Exo-Mecha',
    shortName: 'Exo-Mecha',
    rarity: 'mythic',
    description:
      'Exoesqueleto futurista em titânio grafite com reator de plasma ciano no peitoral e Capacete Tático LED. Concede bônus real de Mira e Dano.',
    hasHelmet: true,
    helmetLabel: 'Com Visor Mecha',
    isArmor: true,
    bonusAttributes: {
      aim: 12,
      damage: 9,
    },
    cost: 92,
    currency: 'wDiamonds',
    accentColor: '#22d3ee',
    badgeLabel: 'Armadura · +MIRA +DANO',
  },
  {
    id: 'pajama',
    name: 'Pijama com Pantufas',
    shortName: 'Pijama',
    rarity: 'rare',
    description:
      'Conjunto aconchegante azul celeste estrelado com botões brancos e pantufas fofinhas de pelúcia.',
    cost: 450,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Pantufas',
  },
  {
    id: 'summer',
    name: 'Roupa de Verão',
    shortName: 'Verão',
    rarity: 'rare',
    description:
      'Estilo praiano tropical vibrante com camisa floral, colar havaiano, bermuda leve e chinelos de praia.',
    cost: 520,
    currency: 'coins',
    accentColor: '#14b8a6',
    badgeLabel: 'Tropical',
  },
  {
    id: 'elegant',
    name: 'Roupa Elegante',
    shortName: 'Elegante',
    rarity: 'epic',
    description:
      'Traje de gala impecável com acabamento acetinado, detalhes dourados, gravata/colar e sapatos sociais.',
    cost: 750,
    currency: 'coins',
    accentColor: '#c084fc',
    badgeLabel: 'Gala',
  },
  {
    id: 'ninja',
    name: 'Traje Ninja',
    shortName: 'Ninja',
    rarity: 'epic',
    description:
      'Uniforme shinobi sombrio com faixa carmesim, bandagens nos braços e pernas e bandana metálica de combate.',
    hasHelmet: true,
    helmetLabel: 'Com Bandana Ninja',
    cost: 820,
    currency: 'coins',
    accentColor: '#6366f1',
    badgeLabel: 'Shinobi',
  },
  {
    id: 'kimono',
    name: 'Kimono Tradicional',
    shortName: 'Kimono',
    rarity: 'epic',
    description:
      'Kimono oriental de seda com mangas largas, faixa obi bordada com flor de cerejeira e sandálias geta.',
    cost: 780,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Oriental',
  },
  {
    id: 'cool',
    name: 'Visual Descolado',
    shortName: 'Descolado',
    rarity: 'rare',
    description:
      'Estilo urbano streetwear com jaqueta varsity aberta, corrente prateada, calça jogger e tênis estiloso.',
    cost: 560,
    currency: 'coins',
    accentColor: '#22d3ee',
    badgeLabel: 'Streetwear',
  },
  {
    id: 'reaper',
    name: 'Manto do Ceifador',
    shortName: 'Ceifador',
    rarity: 'legendary',
    description:
      'Manto sombrio esfarrapado com capuz espectral, broche de caveira prateada e energia fantasmagórica.',
    hasHelmet: true,
    helmetLabel: 'Com Capuz Ceifador',
    cost: 80,
    currency: 'wDiamonds',
    accentColor: '#a855f7',
    badgeLabel: 'Capuz Incluso',
  },
  {
    id: 'witch',
    name: 'Traje Bruxo / Bruxa',
    shortName: 'Bruxo/Bruxa',
    rarity: 'legendary',
    description:
      'Veste arcana estrelada com capa mística, cinto de poções, detalhes em ouro e chapéu pontudo de magia.',
    hasHelmet: true,
    helmetLabel: 'Com Chapéu Mágico',
    cost: 75,
    currency: 'wDiamonds',
    accentColor: '#d946ef',
    badgeLabel: 'Chapéu Incluso',
  },
  {
    id: 'pirate',
    name: 'Traje Capitão Pirata',
    shortName: 'Pirata',
    rarity: 'epic',
    description:
      'Casaco longo carmesim de corsário com lapelas douradas, faixa na cintura, cinto de fivela e botas de couro.',
    cost: 840,
    currency: 'coins',
    accentColor: '#dc2626',
    badgeLabel: 'Corsário',
  },
  {
    id: 'astronaut',
    name: 'Traje Espacial',
    shortName: 'Astronauta',
    rarity: 'legendary',
    description:
      'Macacão espacial branco-titânio com painel luminoso no peito, detalhes laranja-ciano e Capacete de Visor Dourado.',
    hasHelmet: true,
    helmetLabel: 'Com Capacete Espacial',
    cost: 72,
    currency: 'wDiamonds',
    accentColor: '#38bdf8',
    badgeLabel: 'Espacial',
  },
  {
    id: 'cyberpunk',
    name: 'Jaqueta Cyberpunk',
    shortName: 'Cyberpunk',
    rarity: 'epic',
    description:
      'Jaqueta techwear escura de gola alta iluminada em neon ciano e magenta com detalhes futuristas.',
    cost: 880,
    currency: 'coins',
    accentColor: '#06b6d4',
    badgeLabel: 'Futurista',
  },
  {
    id: 'royal_noble',
    name: 'Traje da Realeza',
    shortName: 'Realeza',
    rarity: 'legendary',
    description:
      'Túnica imperial azul-real com capa de arminho branco, botões de ouro, ombreiras de gala e botas reais.',
    cost: 68,
    currency: 'wDiamonds',
    accentColor: '#eab308',
    badgeLabel: 'Nobreza',
  },
  {
    id: 'pharaoh',
    name: 'Traje de Faraó',
    shortName: 'Faraó',
    rarity: 'epic',
    description:
      'Vestes reais egípcias com colar peitoral em ouro e lápis-lazúli, cintura adornada e Toucado Nemes Faraônico.',
    hasHelmet: true,
    helmetLabel: 'Com Nemes Real',
    cost: 860,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Egípcio',
  },
];

export const OUTFIT_MAP: Record<OutfitId, OutfitDef> = OUTFITS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<OutfitId, OutfitDef>
);

export const EYE_STYLES: EyeStyleDef[] = [
  {
    id: 'default',
    name: 'Olhos Padrão',
    shortName: 'Padrão',
    rarity: 'common',
    description: 'Olhar clássico expressivo do personagem, combinando com qualquer visual.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'white_round',
    name: 'Olhos Brancos',
    shortName: 'Branco',
    rarity: 'rare',
    description: 'Olhos redondos todo branco com contornos pretos marcantes e aura mística.',
    cost: 280,
    currency: 'coins',
    accentColor: '#f8fafc',
    badgeLabel: 'Contorno Preto',
  },
  {
    id: 'fire',
    name: 'Olhos de Fogo',
    shortName: 'Fogo',
    rarity: 'legendary',
    description: 'Chamas vivas em laranja, carmesim e ouro ardendo intensamente no olhar.',
    cost: 45,
    currency: 'wDiamonds',
    accentColor: '#f97316',
    badgeLabel: 'Animado',
  },
  {
    id: 'sparkling',
    name: 'Olhos Brilhantes',
    shortName: 'Brilhantes',
    rarity: 'epic',
    description: 'Olhos radiantes com brilho cristalino cintilante e reflexos luminosos.',
    cost: 420,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Cintilante',
  },
  {
    id: 'slanted',
    name: 'Olhos Puxados',
    shortName: 'Puxados',
    rarity: 'rare',
    description: 'Olhar alongado e afiado com traço marcante de guerreiro focado.',
    cost: 260,
    currency: 'coins',
    accentColor: '#60a5fa',
    badgeLabel: 'Afiado',
  },
  {
    id: 'in_love',
    name: 'Olhos Apaixonados',
    shortName: 'Apaixonado',
    rarity: 'epic',
    description: 'Corações vibrantes pulsando no olhar com brilho doce e romântico.',
    cost: 390,
    currency: 'coins',
    accentColor: '#fb7185',
    badgeLabel: 'Corações',
  },
  {
    id: 'sleepy',
    name: 'Olhos Dormindo',
    shortName: 'Dormindo',
    rarity: 'rare',
    description: 'Pálpebras relaxadas em modo soneca com efeito "Zzz" flutuando.',
    cost: 250,
    currency: 'coins',
    accentColor: '#818cf8',
    badgeLabel: 'Zzz',
  },
  {
    id: 'star',
    name: 'Olhos com Estrela',
    shortName: 'Estrela',
    rarity: 'legendary',
    description: 'Íris estelar iluminada por estrelas douradas brilhando no centro dos olhos.',
    cost: 40,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Estelar',
  },
  {
    id: 'black',
    name: 'Olhos Negros',
    shortName: 'Negros',
    rarity: 'epic',
    description: 'Olhos totalmente negros profundos com reflexo vidrado sombrio.',
    cost: 380,
    currency: 'coins',
    accentColor: '#64748b',
    badgeLabel: 'Abissal',
  },
  {
    id: 'pretty',
    name: 'Olhos Bonitos',
    shortName: 'Bonitos',
    rarity: 'epic',
    description: 'Olhos grandes e cativantes com íris safira-perolada e cílios delicados.',
    cost: 440,
    currency: 'coins',
    accentColor: '#c084fc',
    badgeLabel: 'Expressivo',
  },
  {
    id: 'wink',
    name: 'Um Fechado e Outro Aberto',
    shortName: 'Piscadela',
    rarity: 'rare',
    description: 'Visual charmoso com um olho fechadinho e o outro bem aberto.',
    cost: 290,
    currency: 'coins',
    accentColor: '#34d399',
    badgeLabel: 'Piscadinha',
  },
  {
    id: 'cyber_visor',
    name: 'Olhos Cibernéticos',
    shortName: 'Cibernético',
    rarity: 'legendary',
    description: 'Íris digital ciano-neon com mira tecnológica brilhante em constante varredura.',
    cost: 44,
    currency: 'wDiamonds',
    accentColor: '#22d3ee',
    badgeLabel: 'Neon',
  },
  {
    id: 'cat_slit',
    name: 'Olhos de Gato',
    shortName: 'Felino',
    rarity: 'epic',
    description: 'Pupila felina vertical afiada com íris verde-esmeralda luminosa e instinto predador.',
    cost: 390,
    currency: 'coins',
    accentColor: '#10b981',
    badgeLabel: 'Felino',
  },
  {
    id: 'galaxy',
    name: 'Olhos Galáxia',
    shortName: 'Galáxia',
    rarity: 'mythic',
    description: 'Nebulosa violeta e azul cósmico cintilando com mini estrelas vivas dentro do olhar.',
    cost: 55,
    currency: 'wDiamonds',
    accentColor: '#a855f7',
    badgeLabel: 'Cósmico',
  },
  {
    id: 'money_eyes',
    name: 'Olhos de Dinheiro',
    shortName: 'Dinheiro',
    rarity: 'epic',
    description: 'Símbolo "$" dourado-esmeralda brilhando nos olhos de quem só mira na vitória e no lucro!',
    cost: 440,
    currency: 'coins',
    accentColor: '#22c55e',
    badgeLabel: 'Riqueza',
  },
  {
    id: 'spiral_hypno',
    name: 'Olhos Hipnóticos',
    shortName: 'Hipnótico',
    rarity: 'epic',
    description: 'Espirais giratórias hipnóticas animadas que deixam qualquer adversário tonto.',
    cost: 410,
    currency: 'coins',
    accentColor: '#e879f9',
    badgeLabel: 'Animado',
  },
  {
    id: 'ice_crystal',
    name: 'Olhos Glaciais',
    shortName: 'Glacial',
    rarity: 'legendary',
    description: 'Íris azul-gelo cristalina com reflexo de floco brilhante e frieza absoluta na mira.',
    cost: 42,
    currency: 'wDiamonds',
    accentColor: '#38bdf8',
    badgeLabel: 'Gelo',
  },
  {
    id: 'crimson_sharingan',
    name: 'Olhos Carmesim',
    shortName: 'Carmesim',
    rarity: 'mythic',
    description: 'Olhar lendário vermelho-rubi com anel negro interno e três marcas girando continuamente.',
    cost: 52,
    currency: 'wDiamonds',
    accentColor: '#ef4444',
    badgeLabel: 'Mítico',
  },
  {
    id: 'rainbow',
    name: 'Olhos Arco-Íris',
    shortName: 'Arco-Íris',
    rarity: 'legendary',
    description: 'Íris prismática multicolorida animada alternando tons radiantes com brilho suave.',
    cost: 46,
    currency: 'wDiamonds',
    accentColor: '#f472b6',
    badgeLabel: 'Prismático',
  },
  {
    id: 'angry_fierce',
    name: 'Olhos Furiosos',
    shortName: 'Furioso',
    rarity: 'rare',
    description: 'Olhar feroz e determinado com brilho âmbar intenso focado no combate.',
    cost: 280,
    currency: 'coins',
    accentColor: '#f97316',
    badgeLabel: 'Intenso',
  },
  {
    id: 'happy_arc',
    name: 'Olhos Sorridentes',
    shortName: 'Sorridente',
    rarity: 'rare',
    description: 'Olhinhos fechados em arcos felizes transbordando carisma e simpatia.',
    cost: 260,
    currency: 'coins',
    accentColor: '#facc15',
    badgeLabel: 'Alegre',
  },
];

export const EYE_STYLE_MAP: Record<EyeStyleId, EyeStyleDef> = EYE_STYLES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EyeStyleId, EyeStyleDef>
);

export const MOUTH_ACCESSORIES: MouthAccessoryDef[] = [
  {
    id: 'none',
    name: 'Sem Acessório',
    shortName: 'Padrão',
    rarity: 'common',
    description: 'Boca natural expressiva sem acessório equipado.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'pacifier',
    name: 'Chupeta',
    shortName: 'Chupeta',
    rarity: 'rare',
    description: 'Chupeta fofa estilizada com escudo brilhante e argola colorida.',
    cost: 240,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Fofo',
  },
  {
    id: 'bubblegum',
    name: 'Chiclete',
    shortName: 'Chiclete',
    rarity: 'epic',
    description: 'Bola de chiclete rosa brilhante que infla e pulsa animadamente na boca.',
    cost: 360,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Animado',
  },
  {
    id: 'ninja_mask',
    name: 'Máscara Ninja',
    shortName: 'Máscara Ninja',
    rarity: 'epic',
    description: 'Máscara shinobi escura cobrindo nariz e boca com dobras táticas e acabamento metálico.',
    cost: 420,
    currency: 'coins',
    accentColor: '#6366f1',
    badgeLabel: 'Shinobi',
  },
  {
    id: 'toothpick',
    name: 'Palito',
    shortName: 'Palito',
    rarity: 'rare',
    description: 'Palito de madeira estiloso no canto da boca com pose de veterano tranquilo.',
    cost: 220,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Estiloso',
  },
  {
    id: 'lollipop',
    name: 'Pirulito',
    shortName: 'Pirulito',
    rarity: 'epic',
    description: 'Pirulito colorido em espiral com brilho doce e haste inclinada no sorriso.',
    cost: 340,
    currency: 'coins',
    accentColor: '#fb7185',
    badgeLabel: 'Doce',
  },
  {
    id: 'rose_stem',
    name: 'Rosa na Boca',
    shortName: 'Rosa',
    rarity: 'epic',
    description: 'Rosa vermelha elegante presa entre os lábios com pétalas vivas e folha verde.',
    cost: 390,
    currency: 'coins',
    accentColor: '#f43f5e',
    badgeLabel: 'Romântico',
  },
  {
    id: 'vampire_fangs',
    name: 'Presas de Vampiro',
    shortName: 'Vampiro',
    rarity: 'epic',
    description: 'Sorriso marcante com presas brancas afiadas reluzindo no canto dos lábios.',
    cost: 380,
    currency: 'coins',
    accentColor: '#e2e8f0',
    badgeLabel: 'Noturno',
  },
  {
    id: 'cat_smile',
    name: 'Boca de Gatinho',
    shortName: 'Gatinho :3',
    rarity: 'rare',
    description: 'Sorriso felino super fofo em formato ":3" com bigodinhos sutis nas bochechas.',
    cost: 260,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Fofo',
  },
  {
    id: 'gold_grillz',
    name: 'Sorriso de Ouro',
    shortName: 'Ouro',
    rarity: 'legendary',
    description: 'Sorriso largo ostentação com dentes banhados a ouro cintilando ao sol.',
    cost: 36,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Ostentação',
  },
  {
    id: 'wheat_straw',
    name: 'Ramo de Trigo',
    shortName: 'Trigo',
    rarity: 'rare',
    description: 'Espiga dourada de trigo no canto da boca no melhor estilo aventureiro tranquilo.',
    cost: 240,
    currency: 'coins',
    accentColor: '#eab308',
    badgeLabel: 'Campestre',
  },
  {
    id: 'whistle',
    name: 'Apito de Árbitro',
    shortName: 'Apito',
    rarity: 'rare',
    description: 'Apito prateado metálico pronto para ditar o ritmo de qualquer partida.',
    cost: 270,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Esportivo',
  },
  {
    id: 'cigarette_candy',
    name: 'Canudo Estrelado',
    shortName: 'Canudo',
    rarity: 'rare',
    description: 'Canudinho listrado azul e branco descolado no canto do sorriso.',
    cost: 250,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Descolado',
  },
  {
    id: 'surgical_mask',
    name: 'Máscara Urbana',
    shortName: 'Máscara',
    rarity: 'epic',
    description: 'Máscara preta streetwear moderna cobrindo a boca com estampa gráfica branca.',
    cost: 350,
    currency: 'coins',
    accentColor: '#cbd5e1',
    badgeLabel: 'Urbano',
  },
  {
    id: 'fire_breath',
    name: 'Chama na Boca',
    shortName: 'Chama',
    rarity: 'mythic',
    description: 'Labareda ardente e brasas vivas escapando continuamente do canto da boca!',
    cost: 48,
    currency: 'wDiamonds',
    accentColor: '#f97316',
    badgeLabel: 'Mítico · Fogo',
  },
  {
    id: 'mustache',
    name: 'Bigode Real',
    shortName: 'Bigode',
    rarity: 'epic',
    description: 'Bigode aristocrata curvo e bem modelado com pontas enroladas cheias de classe.',
    cost: 340,
    currency: 'coins',
    accentColor: '#92400e',
    badgeLabel: 'Clássico',
  },
];

export const MOUTH_ACCESSORY_MAP: Record<MouthAccessoryId, MouthAccessoryDef> =
  MOUTH_ACCESSORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<MouthAccessoryId, MouthAccessoryDef>
  );

export const OUTFIT_PAINTS: OutfitColorDef[] = [
  {
    id: 'original',
    name: 'Cor Original',
    shortName: 'Original',
    swatchHex: '#64748b',
    trimHex: '#cbd5e1',
    cost: 0,
    currency: 'coins',
  },
  {
    id: 'crimson',
    name: 'Rubi Carmesim',
    shortName: 'Carmesim',
    swatchHex: '#dc2626',
    trimHex: '#fbbf24',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'royal_gold',
    name: 'Ouro Imperial',
    shortName: 'Ouro',
    swatchHex: '#eab308',
    trimHex: '#fef08a',
    cost: 260,
    currency: 'coins',
  },
  {
    id: 'obsidian',
    name: 'Obsidiana Sombria',
    shortName: 'Preto',
    swatchHex: '#1e1b2e',
    trimHex: '#a855f7',
    cost: 240,
    currency: 'coins',
  },
  {
    id: 'amethyst',
    name: 'Ametista Mística',
    shortName: 'Roxo',
    swatchHex: '#9333ea',
    trimHex: '#e9d5ff',
    cost: 220,
    currency: 'coins',
  },
  {
    id: 'sapphire',
    name: 'Safira Real',
    shortName: 'Azul',
    swatchHex: '#2563eb',
    trimHex: '#7dd3fc',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'emerald',
    name: 'Esmeralda Jade',
    shortName: 'Verde',
    swatchHex: '#059669',
    trimHex: '#6ee7b7',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'arctic_white',
    name: 'Branco Celestial',
    shortName: 'Branco',
    swatchHex: '#f1f5f9',
    trimHex: '#facc15',
    cost: 260,
    currency: 'coins',
  },
  {
    id: 'sakura_rose',
    name: 'Rosa Sakura',
    shortName: 'Rosa',
    swatchHex: '#ec4899',
    trimHex: '#fbcfe8',
    cost: 200,
    currency: 'coins',
  },
  {
    id: 'neon_cyan',
    name: 'Ciano Neon',
    shortName: 'Ciano',
    swatchHex: '#06b6d4',
    trimHex: '#a5f3fc',
    cost: 220,
    currency: 'coins',
  },
  {
    id: 'inferno_orange',
    name: 'Laranja Fogo',
    shortName: 'Laranja',
    swatchHex: '#ea580c',
    trimHex: '#fde047',
    cost: 200,
    currency: 'coins',
  },
  {
    id: 'toxic_lime',
    name: 'Verde Veneno',
    shortName: 'Lima',
    swatchHex: '#65a30d',
    trimHex: '#d9f99d',
    cost: 200,
    currency: 'coins',
  },
];

export const OUTFIT_PAINT_MAP: Record<OutfitColorId, OutfitColorDef> = OUTFIT_PAINTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<OutfitColorId, OutfitColorDef>
);

export const WINGS: WingDef[] = [
  {
    id: 'none',
    name: 'Sem Asas',
    shortName: 'Nenhuma',
    rarity: 'common',
    description: 'Visual clássico limpo sem asas equipadas nas costas.',
    cost: 0,
    currency: 'wDiamonds',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'shadow_raven',
    name: 'Pássaro Sombrio',
    shortName: 'Pássaro Sombrio',
    rarity: 'mythic',
    description:
      'Asas míticas sombrias em preto e roxo: batem com movimento fluido de corvo, dissolvem-se em névoa abissal e penas das trevas e voltam a se formar para bater novamente.',
    cost: 185,
    currency: 'wDiamonds',
    accentColor: '#a855f7',
    badgeLabel: 'Mítica · Sombria',
    isAnimated: true,
  },
  {
    id: 'angry_dragon',
    name: 'Asa do Dragão',
    shortName: 'Asa do Dragão',
    rarity: 'mythic',
    description:
      'Asas dracônicas míticas com ossatura articulada e garras, membranas vermelho-fogo e laranja ardente pulsando com chamas e brasas.',
    cost: 165,
    currency: 'wDiamonds',
    accentColor: '#f97316',
    badgeLabel: 'Mítica · Fogo',
    isAnimated: true,
  },
  {
    id: 'seraphim_light',
    name: 'Asas de Serafim',
    shortName: 'Serafim',
    rarity: 'legendary',
    description:
      'Asas angelicais multicamadas em penas branco-pérola com arabescos dourados, batimento fluido e partículas de luz celestial.',
    cost: 110,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Lendária · Luz',
    isAnimated: true,
  },
  {
    id: 'frost_phoenix',
    name: 'Fênix Glacial',
    shortName: 'Fênix Glacial',
    rarity: 'epic',
    description:
      'Plumas cristalinas de gelo em safira e azul glacial com batimento ondulado que libera cristais e névoa gelada.',
    cost: 75,
    currency: 'wDiamonds',
    accentColor: '#38bdf8',
    badgeLabel: 'Épica · Gelo',
    isAnimated: true,
  },
  {
    id: 'cyber_plasma',
    name: 'Asas Plasma Neon',
    shortName: 'Plasma Neon',
    rarity: 'epic',
    description:
      'Propulsores mecha articulados projetando lâminas holográficas de plasma ciano e magenta em pulsação contínua.',
    cost: 70,
    currency: 'wDiamonds',
    accentColor: '#06b6d4',
    badgeLabel: 'Épica · Neon',
    isAnimated: true,
  },
  {
    id: 'golden_valkyrie',
    name: 'Asas de Valquíria',
    shortName: 'Valquíria',
    rarity: 'mythic',
    description:
      'Asas bélicas míticas forjadas em lâminas de ouro solar e plumas marfim que batem com brilho guerreiro divino.',
    cost: 170,
    currency: 'wDiamonds',
    accentColor: '#fbbf24',
    badgeLabel: 'Mítica · Solar',
    isAnimated: true,
  },
  {
    id: 'monarch_fairy',
    name: 'Asas de Fada Monarca',
    shortName: 'Fada Monarca',
    rarity: 'legendary',
    description:
      'Asas iridescentes de borboleta monarca em rosa-violeta e ouro com nervuras luminosas e pólen cintilante.',
    cost: 105,
    currency: 'wDiamonds',
    accentColor: '#ec4899',
    badgeLabel: 'Lendária · Fada',
    isAnimated: true,
  },
  {
    id: 'emerald_viper',
    name: 'Asas de Dragão Esmeralda',
    shortName: 'Dragão Jade',
    rarity: 'epic',
    description:
      'Asas dracônicas verde-jade com membrana esmeralda translúcida, garras ósseas e partículas luminosas.',
    cost: 78,
    currency: 'wDiamonds',
    accentColor: '#10b981',
    badgeLabel: 'Épica · Jade',
    isAnimated: true,
  },
  {
    id: 'blood_bat',
    name: 'Asas de Morcego Vampiro',
    shortName: 'Vampiro',
    rarity: 'legendary',
    description:
      'Asas membranosas góticas em carmesim escuro e veludo negro com garras superiores afiadas e brilho rubi.',
    cost: 115,
    currency: 'wDiamonds',
    accentColor: '#dc2626',
    badgeLabel: 'Lendária · Carmesim',
    isAnimated: true,
  },
  {
    id: 'cosmic_nebula',
    name: 'Asas de Nebulosa Cósmica',
    shortName: 'Nebulosa',
    rarity: 'mythic',
    description:
      'Asas astrais míticas feitas de energia galáctica em índigo, ciano e violeta pontilhadas por estrelas cintilantes.',
    cost: 195,
    currency: 'wDiamonds',
    accentColor: '#818cf8',
    badgeLabel: 'Mítica · Galáxia',
    isAnimated: true,
  },
];

export const WING_MAP: Record<WingId, WingDef> = WINGS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WingId, WingDef>
);

export const HAIRS: HairDef[] = [
  {
    id: 'default',
    name: 'Cabelo Padrão',
    shortName: 'Padrão',
    gender: 'unisex',
    rarity: 'common',
    description: 'Corte natural clássico do personagem, compatível com todas as tintas de cabelo.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  // --- 5 Cabelos Masculinos ---
  {
    id: 'm_spiky',
    name: 'Arrepiado Anime',
    shortName: 'Arrepiado',
    gender: 'masculino',
    rarity: 'epic',
    description: 'Mechas pontiagudas em camadas dinâmicas estilo protagonista de anime com franja diagonal.',
    cost: 420,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_undercut',
    name: 'Fade Moderno',
    shortName: 'Fade',
    gender: 'masculino',
    rarity: 'rare',
    description: 'Laterais raspadas em degradê limpo com topete volumoso modelado para trás.',
    cost: 340,
    currency: 'coins',
    accentColor: '#60a5fa',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_samurai_bun',
    name: 'Coque Samurai',
    shortName: 'Coque Samurai',
    gender: 'masculino',
    rarity: 'legendary',
    description: 'Coque alto de guerreiro oriental amarrado com faixa dourada e fios soltos nas têmporas.',
    cost: 45,
    currency: 'wDiamonds',
    accentColor: '#f59e0b',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_dreads',
    name: 'Dreads Estilosos',
    shortName: 'Dreads',
    gender: 'masculino',
    rarity: 'epic',
    description: 'Dreads volumosos com textura marcante e anéis metálicos dourados nas pontas.',
    cost: 460,
    currency: 'coins',
    accentColor: '#a855f7',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_long_wolf',
    name: 'Longo Rebelde',
    shortName: 'Longo Rebelde',
    gender: 'masculino',
    rarity: 'legendary',
    description: 'Corte longo em camadas estilo wolf-cut com franja afiada e pontas que balançam ao vento.',
    cost: 50,
    currency: 'wDiamonds',
    accentColor: '#ef4444',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_mohawk',
    name: 'Moicano Punk',
    shortName: 'Moicano',
    gender: 'masculino',
    rarity: 'rare',
    description: 'Crista alta espetada no topo com laterais limpas e atitude rebelde marcante.',
    cost: 360,
    currency: 'coins',
    accentColor: '#ef4444',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_curly_afro',
    name: 'Black Power Estiloso',
    shortName: 'Black Power',
    gender: 'masculino',
    rarity: 'epic',
    description: 'Cabelo crespo volumoso e bem modelado com contornos definidos e brilho natural.',
    cost: 430,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_curtain_kpop',
    name: 'Franja Dividida',
    shortName: 'Franja Dividida',
    gender: 'masculino',
    rarity: 'rare',
    description: 'Corte moderno dividido ao meio com mechas leves emoldurando as laterais do rosto.',
    cost: 380,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_pompadour',
    name: 'Topete Clássico',
    shortName: 'Topete',
    gender: 'masculino',
    rarity: 'epic',
    description: 'Topete alto esculpido em onda retrô impecável com brilho espelhado.',
    cost: 450,
    currency: 'coins',
    accentColor: '#a855f7',
    badgeLabel: 'Masculino',
  },
  {
    id: 'm_wild_flame',
    name: 'Super Espetado',
    shortName: 'Super Espetado',
    gender: 'masculino',
    rarity: 'legendary',
    description: 'Cabelo lendário com mechas longas erguidas para o alto transbordando energia de combate.',
    cost: 52,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Masculino',
  },
  // --- 10 Cabelos Femininos ---
  {
    id: 'f_twin_tails',
    name: 'Maria-Chiquinha Longa',
    shortName: 'Maria-Chiquinha',
    gender: 'feminino',
    rarity: 'epic',
    description: 'Duas caudas longas e volumosas presas com laços delicados e franja fofa.',
    cost: 440,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_long_wavy',
    name: 'Longo Ondulado',
    shortName: 'Ondulado',
    gender: 'feminino',
    rarity: 'legendary',
    description: 'Cabelo longo em ondas suaves e brilhantes com franja lateral elegante em movimento.',
    cost: 50,
    currency: 'wDiamonds',
    accentColor: '#e879f9',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_high_ponytail',
    name: 'Rabo de Cavalo Alto',
    shortName: 'Rabo Alto',
    gender: 'feminino',
    rarity: 'epic',
    description: 'Rabo de cavalo alto esvoaçante preso por fita estilosa com mechas moldando o rosto.',
    cost: 420,
    currency: 'coins',
    accentColor: '#fb7185',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_chanel_bob',
    name: 'Chanel Elegante',
    shortName: 'Chanel',
    gender: 'feminino',
    rarity: 'rare',
    description: 'Corte chanel curto polido com pontas curvadas para dentro e brilho sedoso.',
    cost: 350,
    currency: 'coins',
    accentColor: '#c084fc',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_braided_crown',
    name: 'Tranças Duplas',
    shortName: 'Tranças',
    gender: 'feminino',
    rarity: 'legendary',
    description: 'Duas tranças detalhadas caindo sobre os ombros com lacinhos e franja suave.',
    cost: 45,
    currency: 'wDiamonds',
    accentColor: '#f59e0b',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_space_buns',
    name: 'Coques Duplos',
    shortName: 'Coques Duplos',
    gender: 'feminino',
    rarity: 'epic',
    description: 'Dois coques redondos fofos no alto da cabeça presos com fitas e franja delicada.',
    cost: 430,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_hime_cut',
    name: 'Corte Hime Real',
    shortName: 'Hime Real',
    gender: 'feminino',
    rarity: 'legendary',
    description: 'Longo liso imperial com franja reta impecável e mechas simétricas nas bochechas.',
    cost: 48,
    currency: 'wDiamonds',
    accentColor: '#c084fc',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_curly_volume',
    name: 'Cachos Volumosos',
    shortName: 'Cachos',
    gender: 'feminino',
    rarity: 'epic',
    description: 'Cascata de cachos definidos cheios de volume, movimento e brilho radiante.',
    cost: 460,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_pixie_short',
    name: 'Curto Pixie',
    shortName: 'Pixie',
    gender: 'feminino',
    rarity: 'rare',
    description: 'Corte curtinho moderno e leve com franja lateral estilosa e pontas desfiadas.',
    cost: 350,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Feminino',
  },
  {
    id: 'f_drill_twins',
    name: 'Maria-Chiquinha Espiral',
    shortName: 'Espiral Real',
    gender: 'feminino',
    rarity: 'legendary',
    description: 'Cachos duplos em espiral de princesa caindo pelas laterais com laços brilhantes.',
    cost: 52,
    currency: 'wDiamonds',
    accentColor: '#fb7185',
    badgeLabel: 'Feminino',
  },
];

export const HAIR_MAP: Record<HairId, HairDef> = HAIRS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HairId, HairDef>
);

export const HAIR_COLORS: HairColorDef[] = [
  {
    id: 'original',
    name: 'Cor Natural',
    shortName: 'Natural',
    baseHex: '#64748b',
    shineHex: '#cbd5e1',
    darkHex: '#334155',
    cost: 0,
    currency: 'coins',
  },
  {
    id: 'jet_black',
    name: 'Preto Ônix',
    shortName: 'Preto',
    baseHex: '#181822',
    shineHex: '#4b5563',
    darkHex: '#09090d',
    cost: 160,
    currency: 'coins',
  },
  {
    id: 'platinum_white',
    name: 'Branco Platina',
    shortName: 'Platina',
    baseHex: '#eef2f7',
    shineHex: '#ffffff',
    darkHex: '#94a3b8',
    cost: 240,
    currency: 'coins',
  },
  {
    id: 'crimson_red',
    name: 'Vermelho Rubi',
    shortName: 'Vermelho',
    baseHex: '#dc2626',
    shineHex: '#fca5a5',
    darkHex: '#7f1d1d',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'golden_blonde',
    name: 'Loiro Dourado',
    shortName: 'Loiro',
    baseHex: '#eab308',
    shineHex: '#fef08a',
    darkHex: '#a16207',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'royal_purple',
    name: 'Roxo Místico',
    shortName: 'Roxo',
    baseHex: '#7e22ce',
    shineHex: '#d8b4fe',
    darkHex: '#4c1d95',
    cost: 200,
    currency: 'coins',
  },
  {
    id: 'sakura_pink',
    name: 'Rosa Sakura',
    shortName: 'Rosa',
    baseHex: '#ec4899',
    shineHex: '#fbcfe8',
    darkHex: '#9d174d',
    cost: 200,
    currency: 'coins',
  },
  {
    id: 'electric_blue',
    name: 'Azul Elétrico',
    shortName: 'Azul',
    baseHex: '#2563eb',
    shineHex: '#93c5fd',
    darkHex: '#1e3a8a',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'emerald_green',
    name: 'Verde Esmeralda',
    shortName: 'Verde',
    baseHex: '#059669',
    shineHex: '#6ee7b7',
    darkHex: '#064e3b',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'fiery_orange',
    name: 'Laranja Chama',
    shortName: 'Laranja',
    baseHex: '#ea580c',
    shineHex: '#fdba74',
    darkHex: '#9a3412',
    cost: 180,
    currency: 'coins',
  },
  {
    id: 'silver_ash',
    name: 'Prata Lunar',
    shortName: 'Prata',
    baseHex: '#94a3b8',
    shineHex: '#e2e8f0',
    darkHex: '#475569',
    cost: 200,
    currency: 'coins',
  },
  {
    id: 'chestnut_brown',
    name: 'Castanho Mel',
    shortName: 'Castanho',
    baseHex: '#7c4a26',
    shineHex: '#c68b59',
    darkHex: '#452611',
    cost: 150,
    currency: 'coins',
  },
];

export const HAIR_COLOR_MAP: Record<HairColorId, HairColorDef> = HAIR_COLORS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HairColorId, HairColorDef>
);

export const EARRINGS: EarringDef[] = [
  {
    id: 'none',
    name: 'Sem Brinco',
    shortName: 'Nenhum',
    rarity: 'common',
    description: 'Orelha limpa sem acessório pendente.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'gold_hoop',
    name: 'Argola Dourada',
    shortName: 'Argola Ouro',
    rarity: 'rare',
    description: 'Argola clássica em ouro 18k com brilho especular e balanço suave em movimento.',
    cost: 280,
    currency: 'coins',
    accentColor: '#fbbf24',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'silver_cross',
    name: 'Cruz de Prata',
    shortName: 'Cruz Prata',
    rarity: 'epic',
    description: 'Pingente gótico de cruz em prata polida que oscila em pêndulo a cada movimento.',
    cost: 420,
    currency: 'coins',
    accentColor: '#cbd5e1',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'crystal_drop',
    name: 'Gota de Cristal',
    shortName: 'Cristal',
    rarity: 'epic',
    description: 'Lágrima lapidada em safira cristalina com cintilação prismática e balanço fluido.',
    cost: 480,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'ruby_flame',
    name: 'Chama Rubi',
    shortName: 'Chama Rubi',
    rarity: 'legendary',
    description: 'Gema rubi incandescente que oscila emanando reflexos vivos de brasa.',
    cost: 28,
    currency: 'wDiamonds',
    accentColor: '#f43f5e',
    badgeLabel: 'Animado · Fogo',
    isAnimated: true,
  },
  {
    id: 'moon_star',
    name: 'Lua & Estrela',
    shortName: 'Lua Estrela',
    rarity: 'legendary',
    description: 'Lua crescente dourada com mini estrela articulada balançando de forma independente.',
    cost: 32,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Animado · Celestial',
    isAnimated: true,
  },
  {
    id: 'dragon_fang',
    name: 'Presa de Dragão',
    shortName: 'Presa Dragão',
    rarity: 'epic',
    description: 'Presa curva em marfim com engaste dourado que balança com imponência guerreira.',
    cost: 520,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'cyber_neon',
    name: 'Holograma Neon',
    shortName: 'Cyber Neon',
    rarity: 'legendary',
    description: 'Anel holográfico ciano com prisma de energia flutuante e pulso neon contínuo.',
    cost: 35,
    currency: 'wDiamonds',
    accentColor: '#22d3ee',
    badgeLabel: 'Animado · Neon',
    isAnimated: true,
  },
  {
    id: 'pearl_chain',
    name: 'Corrente de Pérolas',
    shortName: 'Pérolas',
    rarity: 'rare',
    description: 'Duas pérolas articuladas em corrente fina com balanço em onda dupla elegante.',
    cost: 360,
    currency: 'coins',
    accentColor: '#f8fafc',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'lightning_bolt',
    name: 'Raio Elétrico',
    shortName: 'Raio',
    rarity: 'epic',
    description: 'Pingente de relâmpago dourado com balanço ágil e centelhas elétricas pulsantes.',
    cost: 490,
    currency: 'coins',
    accentColor: '#fde047',
    badgeLabel: 'Animado · Raio',
    isAnimated: true,
  },
  {
    id: 'shadow_feather',
    name: 'Pena Sombria',
    shortName: 'Pena Sombria',
    rarity: 'mythic',
    description: 'Pena de corvo obsidiana com brilho violeta que tremula suavemente como se flutuasse.',
    cost: 42,
    currency: 'wDiamonds',
    accentColor: '#a855f7',
    badgeLabel: 'Mítico · Animado',
    isAnimated: true,
  },
  {
    id: 'emerald_gem',
    name: 'Esmeralda Real',
    shortName: 'Esmeralda',
    rarity: 'epic',
    description: 'Gema octogonal de esmeralda pura com engaste dourado e reflexo cristalino.',
    cost: 460,
    currency: 'coins',
    accentColor: '#10b981',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'heart_ruby',
    name: 'Coração Rubi',
    shortName: 'Coração',
    rarity: 'rare',
    description: 'Pingente de coração carmesim lapidado que balança com brilho doce.',
    cost: 340,
    currency: 'coins',
    accentColor: '#fb7185',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'skull_silver',
    name: 'Caveira Prateada',
    shortName: 'Caveira',
    rarity: 'epic',
    description: 'Mini caveira gótica em prata fosca com olhos brilhantes e balanço rebelde.',
    cost: 510,
    currency: 'coins',
    accentColor: '#cbd5e1',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'sakura_blossom',
    name: 'Flor de Sakura',
    shortName: 'Sakura',
    rarity: 'epic',
    description: 'Flor de cerejeira delicada com cinco pétalas rosadas e miolo dourado.',
    cost: 470,
    currency: 'coins',
    accentColor: '#f472b6',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'mini_sword',
    name: 'Mini Espada',
    shortName: 'Espadinha',
    rarity: 'legendary',
    description: 'Lâmina miniatura forjada em aço azulado com empunhadura dourada de guerreiro.',
    cost: 34,
    currency: 'wDiamonds',
    accentColor: '#38bdf8',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'golden_crown_ear',
    name: 'Coroa Dourada',
    shortName: 'Mini Coroa',
    rarity: 'legendary',
    description: 'Mini coroa soberana em ouro polido com rubi central reluzente.',
    cost: 36,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Animado · Real',
    isAnimated: true,
  },
  {
    id: 'sun_emblem',
    name: 'Brinco Solar',
    shortName: 'Solar',
    rarity: 'epic',
    description: 'Medallhão solar radiante com raios dourados girando em brilho constante.',
    cost: 490,
    currency: 'coins',
    accentColor: '#f97316',
    badgeLabel: 'Animado',
    isAnimated: true,
  },
  {
    id: 'ice_snowflake',
    name: 'Floco Glacial',
    shortName: 'Floco Gelo',
    rarity: 'epic',
    description: 'Cristal de gelo de seis pontas em azul glacial com cintilação invernal.',
    cost: 480,
    currency: 'coins',
    accentColor: '#7dd3fc',
    badgeLabel: 'Animado · Gelo',
    isAnimated: true,
  },
  {
    id: 'diamond_stud',
    name: 'Diamante Puro',
    shortName: 'Diamante',
    rarity: 'legendary',
    description: 'Diamante lapidado brilhante com fachos prismáticos pulsando na orelha.',
    cost: 38,
    currency: 'wDiamonds',
    accentColor: '#e0f2fe',
    badgeLabel: 'Animado · Luxo',
    isAnimated: true,
  },
  {
    id: 'angel_wing_ear',
    name: 'Asa Angelical',
    shortName: 'Asinha',
    rarity: 'mythic',
    description: 'Mini asa dourada e perolada que tremula suavemente com aura celestial.',
    cost: 44,
    currency: 'wDiamonds',
    accentColor: '#fde68a',
    badgeLabel: 'Mítico · Animado',
    isAnimated: true,
  },
];

export const EARRING_MAP: Record<EarringId, EarringDef> = EARRINGS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EarringId, EarringDef>
);

export const HATS: HatDef[] = [
  {
    id: 'none',
    name: 'Sem Chapéu',
    shortName: 'Nenhum',
    rarity: 'common',
    description: 'Cabeça livre exibindo o cabelo ou o elmo original da armadura.',
    cost: 0,
    currency: 'coins',
    accentColor: '#94a3b8',
    badgeLabel: 'Grátis',
  },
  {
    id: 'street_cap',
    name: 'Boné Urbano',
    shortName: 'Boné',
    rarity: 'rare',
    description: 'Boné streetwear modelado com aba curva, costura em destaque e emblema metálico frontal.',
    cost: 360,
    currency: 'coins',
    accentColor: '#38bdf8',
    badgeLabel: 'Street',
  },
  {
    id: 'cowboy_hat',
    name: 'Chapéu Cowboy',
    shortName: 'Cowboy',
    rarity: 'rare',
    description: 'Chapéu de couro esculpido com abas curvadas e cinta de fivela dourada.',
    cost: 420,
    currency: 'coins',
    accentColor: '#d97706',
    badgeLabel: 'Faroeste',
  },
  {
    id: 'royal_crown',
    name: 'Coroa Real',
    shortName: 'Coroa Real',
    rarity: 'legendary',
    description: 'Coroa soberana em ouro maciço com forro de veludo carmesim e pedras rubi e safira.',
    cost: 55,
    currency: 'wDiamonds',
    accentColor: '#facc15',
    badgeLabel: 'Realeza',
  },
  {
    id: 'wizard_hat',
    name: 'Chapéu de Mago',
    shortName: 'Mago',
    rarity: 'epic',
    description: 'Chapéu arcano pontudo de aba larga com faixa estrelada dourada e brilho místico.',
    cost: 580,
    currency: 'coins',
    accentColor: '#a855f7',
    badgeLabel: 'Arcano',
  },
  {
    id: 'straw_hat',
    name: 'Chapéu de Palha',
    shortName: 'Palha',
    rarity: 'epic',
    description: 'Chapéu de palha trançada dourada com faixa vermelha marcante de grande aventureiro.',
    cost: 520,
    currency: 'coins',
    accentColor: '#f59e0b',
    badgeLabel: 'Aventura',
  },
  {
    id: 'samurai_kasa',
    name: 'Chapéu Kasa',
    shortName: 'Kasa Ronin',
    rarity: 'epic',
    description: 'Chapéu cônico tradicional de ronin em bambu laqueado com cordão carmesim pendente.',
    cost: 620,
    currency: 'coins',
    accentColor: '#ef4444',
    badgeLabel: 'Oriental',
  },
  {
    id: 'pirate_tricorn',
    name: 'Chapéu Pirata',
    shortName: 'Pirata',
    rarity: 'legendary',
    description: 'Tricórnio de capitão em couro escuro com borda dourada, emblema de caveira e pluma.',
    cost: 45,
    currency: 'wDiamonds',
    accentColor: '#fbbf24',
    badgeLabel: 'Capitão',
  },
  {
    id: 'beanie',
    name: 'Gorro Estilizado',
    shortName: 'Gorro',
    rarity: 'rare',
    description: 'Gorro de malha canelada com dobra grossa e etiqueta metálica estilosa.',
    cost: 320,
    currency: 'coins',
    accentColor: '#ec4899',
    badgeLabel: 'Urbano',
  },
  {
    id: 'top_hat',
    name: 'Cartola Aristocrata',
    shortName: 'Cartola',
    rarity: 'epic',
    description: 'Cartola alta de seda acetinada com fita carmesim e broche dourado clássico.',
    cost: 590,
    currency: 'coins',
    accentColor: '#c084fc',
    badgeLabel: 'Gala',
  },
  {
    id: 'viking_helm',
    name: 'Elmo Viking',
    shortName: 'Elmo Viking',
    rarity: 'legendary',
    description: 'Elmo de aço forjado com rebites de bronze, proteção nasal e chifres curvos lendários.',
    cost: 50,
    currency: 'wDiamonds',
    accentColor: '#94a3b8',
    badgeLabel: 'Nórdico',
  },
];

export const HAT_MAP: Record<HatId, HatDef> = HATS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HatId, HatDef>
);

export function formatBrl(amount: number): string {
  return amount.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
