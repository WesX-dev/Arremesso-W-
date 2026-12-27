import { SpriteRect } from './ranks';
import { CustomTitleId, TitleId, TitleRarity } from './types';

export type { CustomTitleId };

export const CUSTOM_TITLE_SHEETS = [
  '/assets/aistudio/1797431959430_be29acf5.webp', // Sheet 0
  '/assets/aistudio/1797432851880_4fac1eea.webp', // Sheet 1
  '/assets/aistudio/1797432590751_0500fd8b.webp', // Sheet 2
  '/assets/aistudio/1797432347314_65a69f6a.webp', // Sheet 3
  '/assets/aistudio/1797432238117_f13e2cff.webp', // Sheet 4
  '/assets/aistudio/1797432718994_5839d085.webp', // Sheet 5
  '/assets/sprites/custom_titles_sheet_6.webp', // Sheet 6
  '/assets/sprites/custom_titles_sheet_7.webp', // Sheet 7 (Top Global 1, 2, 3)
] as const;

export type CustomTitleFont =
  | 'cinzel'
  | 'philosopher'
  | 'exo'
  | 'medieval'
  | 'swash';

export type CustomTitleEffectType =
  | 'ember_flame'
  | 'lightning_arc'
  | 'frost_crystal'
  | 'astral_stars'
  | 'gold_radiance'
  | 'spectral_wisp'
  | 'void_arcane'
  | 'leaf_breeze'
  | 'gear_steam'
  | 'sakura_petal'
  | 'ocean_bubble'
  | 'blood_pulse'
  | 'prism_aura'
  | 'forge_gleam';

export type CustomTitleCategory =
  | 'elemental'
  | 'celestial'
  | 'sombrio'
  | 'realeza'
  | 'aventura';

export interface CustomTitleSpriteDef {
  id: CustomTitleId;
  index: number;
  name: string;
  sheetIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  rect: SpriteRect;
  textCyRel: number;
  textWidthRel: number;
  font: CustomTitleFont;
  uppercase?: boolean;
  textFillTop: string;
  textFillBottom: string;
  textStroke: string;
  isLightPlate?: boolean;
  effect: CustomTitleEffectType;
  effectLabel: string;
  category: CustomTitleCategory;
  rarity: TitleRarity;
  glowRgb: string;
  sheenRgb: string;
  accentColor: string;
  coinPrice: number;
  rewardCoins: number;
}

const FONT_SPECS: Record<
  CustomTitleFont,
  { family: string; weight: string; sizeMult: number; letterSpacingRatio: number }
> = {
  cinzel: {
    family: '"Cinzel", Georgia, serif',
    weight: '900',
    sizeMult: 0.96,
    letterSpacingRatio: 0.04,
  },
  philosopher: {
    family: '"Philosopher", Georgia, serif',
    weight: '700',
    sizeMult: 1.04,
    letterSpacingRatio: 0.025,
  },
  exo: {
    family: '"Exo 2", "Plus Jakarta Sans", sans-serif',
    weight: '800',
    sizeMult: 0.98,
    letterSpacingRatio: 0.035,
  },
  medieval: {
    family: '"MedievalSharp", Georgia, serif',
    weight: '700',
    sizeMult: 1.06,
    letterSpacingRatio: 0.02,
  },
  swash: {
    family: '"Berkshire Swash", Georgia, serif',
    weight: '400',
    sizeMult: 1.08,
    letterSpacingRatio: 0.015,
  },
};

export const FONT_DISPLAY_NAME: Record<CustomTitleFont, string> = {
  cinzel: 'Cinzel Imperial',
  philosopher: 'Philosopher Arcana',
  exo: 'Exo 2 Tática',
  medieval: 'MedievalSharp Gótica',
  swash: 'Berkshire Clássica',
};

function r(sx: number, sy: number, sw: number, sh: number): SpriteRect {
  return { sx, sy, sw, sh };
}

/**
 * All 60 custom RPG title banners from the 6 user-uploaded RGBA sprite sheets,
 * each paired with an exact pixel bounding box, tailored custom font,
 * contrast-verified typography colors, and characteristic-driven subtle effect.
 */
export const CUSTOM_TITLE_LIST: readonly CustomTitleSpriteDef[] = [
  // ===================== SHEET 0 (1797431959430_be29acf5.png) =====================
  {
    id: 'ct_ambar',
    index: 0,
    name: 'Guardião de Âmbar',
    sheetIndex: 0,
    rect: r(184, 85, 547, 164),
    textCyRel: 0.505,
    textWidthRel: 0.61,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#f59e0b',
    textStroke: '#2e1404',
    effect: 'gold_radiance',
    effectLabel: 'Brilho de Âmbar',
    category: 'realeza',
    rarity: 'rare',
    glowRgb: '245, 158, 11',
    sheenRgb: '254, 240, 138',
    accentColor: '#f59e0b',
    coinPrice: 90,
    rewardCoins: 30,
  },
  {
    id: 'ct_vazio',
    index: 1,
    name: 'Senhor do Vazio',
    sheetIndex: 0,
    rect: r(885, 82, 563, 167),
    textCyRel: 0.515,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#f5f3ff',
    textFillBottom: '#c084fc',
    textStroke: '#1e0b36',
    effect: 'void_arcane',
    effectLabel: 'Energia do Vazio',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '168, 85, 247',
    sheenRgb: '233, 213, 255',
    accentColor: '#a855f7',
    coinPrice: 180,
    rewardCoins: 45,
  },
  {
    id: 'ct_demonio',
    index: 2,
    name: 'Fúria Demoníaca',
    sheetIndex: 0,
    rect: r(171, 400, 572, 181),
    textCyRel: 0.52,
    textWidthRel: 0.58,
    font: 'medieval',
    textFillTop: '#ffedd5',
    textFillBottom: '#fb923c',
    textStroke: '#2c0707',
    effect: 'ember_flame',
    effectLabel: 'Brasas Infernais',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '239, 68, 68',
    sheenRgb: '254, 215, 170',
    accentColor: '#ef4444',
    coinPrice: 200,
    rewardCoins: 50,
  },
  {
    id: 'ct_runico',
    index: 3,
    name: 'Soberano Rúnico',
    sheetIndex: 0,
    rect: r(888, 411, 557, 170),
    textCyRel: 0.525,
    textWidthRel: 0.55,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fdf4ff',
    textFillBottom: '#f0abfc',
    textStroke: '#2b0933',
    effect: 'void_arcane',
    effectLabel: 'Runas Ametista',
    category: 'realeza',
    rarity: 'epic',
    glowRgb: '217, 70, 239',
    sheenRgb: '250, 232, 255',
    accentColor: '#d946ef',
    coinPrice: 190,
    rewardCoins: 45,
  },
  {
    id: 'ct_trovao',
    index: 4,
    name: 'Mestre do Trovão',
    sheetIndex: 0,
    rect: r(169, 730, 576, 182),
    textCyRel: 0.51,
    textWidthRel: 0.58,
    font: 'exo',
    uppercase: true,
    textFillTop: '#f0f9ff',
    textFillBottom: '#7dd3fc',
    textStroke: '#081b38',
    effect: 'lightning_arc',
    effectLabel: 'Arcos Elétricos',
    category: 'elemental',
    rarity: 'legendary',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 260,
    rewardCoins: 60,
  },
  {
    id: 'ct_solar',
    index: 5,
    name: 'Arauto Solar',
    sheetIndex: 0,
    rect: r(877, 730, 579, 182),
    textCyRel: 0.535,
    textWidthRel: 0.56,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#fef08a',
    textStroke: '#452404',
    effect: 'gold_radiance',
    effectLabel: 'Aura Solar',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 280,
    rewardCoins: 65,
  },
  {
    id: 'ct_espectral',
    index: 6,
    name: 'Sombra Espectral',
    sheetIndex: 0,
    rect: r(176, 1059, 563, 179),
    textCyRel: 0.515,
    textWidthRel: 0.58,
    font: 'medieval',
    textFillTop: '#ecfdf5',
    textFillBottom: '#5eead4',
    textStroke: '#052020',
    effect: 'spectral_wisp',
    effectLabel: 'Névoa Espectral',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '45, 212, 191',
    sheenRgb: '204, 251, 241',
    accentColor: '#2dd4bf',
    coinPrice: 210,
    rewardCoins: 50,
  },
  {
    id: 'ct_nevoa',
    index: 7,
    name: 'Lâmina da Névoa',
    sheetIndex: 0,
    rect: r(882, 1059, 570, 179),
    textCyRel: 0.515,
    textWidthRel: 0.58,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#cbd5e1',
    textStroke: '#0f172a',
    effect: 'frost_crystal',
    effectLabel: 'Bruma Prateada',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '148, 163, 184',
    sheenRgb: '241, 245, 249',
    accentColor: '#94a3b8',
    coinPrice: 130,
    rewardCoins: 35,
  },
  {
    id: 'ct_tempo',
    index: 8,
    name: 'Guardião do Tempo',
    sheetIndex: 0,
    rect: r(178, 1388, 558, 179),
    textCyRel: 0.525,
    textWidthRel: 0.53,
    font: 'swash',
    textFillTop: '#fef9c3',
    textFillBottom: '#fcd34d',
    textStroke: '#1a2426',
    effect: 'gear_steam',
    effectLabel: 'Brilho Cronos',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 243, 199',
    accentColor: '#eab308',
    coinPrice: 220,
    rewardCoins: 55,
  },
  {
    id: 'ct_vento',
    index: 9,
    name: 'Espírito do Vento',
    sheetIndex: 0,
    rect: r(885, 1388, 563, 179),
    textCyRel: 0.525,
    textWidthRel: 0.56,
    font: 'philosopher',
    textFillTop: '#f0fdf4',
    textFillBottom: '#6ee7b7',
    textStroke: '#063326',
    effect: 'leaf_breeze',
    effectLabel: 'Brisa Esmeralda',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '16, 185, 129',
    sheenRgb: '209, 250, 229',
    accentColor: '#10b981',
    coinPrice: 140,
    rewardCoins: 40,
  },

  // ===================== SHEET 1 (1797432851880_4fac1eea.png) =====================
  {
    id: 'ct_ferro',
    index: 10,
    name: 'Forja de Ferro',
    sheetIndex: 1,
    rect: r(67, 93, 790, 164),
    textCyRel: 0.505,
    textWidthRel: 0.68,
    font: 'exo',
    uppercase: true,
    textFillTop: '#f8fafc',
    textFillBottom: '#cbd5e1',
    textStroke: '#18181b',
    effect: 'forge_gleam',
    effectLabel: 'Aço Forjado',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '148, 163, 184',
    sheenRgb: '241, 245, 249',
    accentColor: '#94a3b8',
    coinPrice: 0,
    rewardCoins: 25,
  },
  {
    id: 'ct_prisma',
    index: 11,
    name: 'Prisma Celestial',
    sheetIndex: 1,
    rect: r(980, 51, 802, 245),
    textCyRel: 0.51,
    textWidthRel: 0.56,
    font: 'philosopher',
    textFillTop: '#ffffff',
    textFillBottom: '#e0e7ff',
    textStroke: '#1e1b4b',
    effect: 'prism_aura',
    effectLabel: 'Reflexo Prismático',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '192, 132, 252',
    sheenRgb: '255, 255, 255',
    accentColor: '#c084fc',
    coinPrice: 420,
    rewardCoins: 90,
  },
  {
    id: 'ct_explorador',
    index: 12,
    name: 'Explorador Veterano',
    sheetIndex: 1,
    rect: r(94, 370, 737, 173),
    textCyRel: 0.505,
    textWidthRel: 0.68,
    font: 'swash',
    textFillTop: '#fef3c7',
    textFillBottom: '#fde68a',
    textStroke: '#291509',
    effect: 'forge_gleam',
    effectLabel: 'Couro de Aventura',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '180, 83, 9',
    sheenRgb: '254, 243, 199',
    accentColor: '#b45309',
    coinPrice: 0,
    rewardCoins: 25,
  },
  {
    id: 'ct_jade',
    index: 13,
    name: 'Dragão de Jade',
    sheetIndex: 1,
    rect: r(987, 340, 789, 229),
    textCyRel: 0.535,
    textWidthRel: 0.60,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#86efac',
    textStroke: '#052e16',
    effect: 'leaf_breeze',
    effectLabel: 'Aura Dracônica',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '34, 197, 94',
    sheenRgb: '254, 249, 195',
    accentColor: '#22c55e',
    coinPrice: 380,
    rewardCoins: 85,
  },
  {
    id: 'ct_cobre',
    index: 14,
    name: 'Campeão de Cobre',
    sheetIndex: 1,
    rect: r(63, 656, 799, 164),
    textCyRel: 0.505,
    textWidthRel: 0.66,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fff7ed',
    textFillBottom: '#fdba74',
    textStroke: '#2c1205',
    effect: 'forge_gleam',
    effectLabel: 'Brilho de Cobre',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 215, 170',
    accentColor: '#d97706',
    coinPrice: 0,
    rewardCoins: 25,
  },
  {
    id: 'ct_serafim',
    index: 15,
    name: 'Serafim Divino',
    sheetIndex: 1,
    rect: r(966, 606, 830, 261),
    textCyRel: 0.545,
    textWidthRel: 0.52,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#bae6fd',
    textStroke: '#0c234d',
    effect: 'gold_radiance',
    effectLabel: 'Auréola Sagrada',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '96, 165, 250',
    sheenRgb: '240, 249, 255',
    accentColor: '#60a5fa',
    coinPrice: 440,
    rewardCoins: 95,
  },
  {
    id: 'ct_dunas',
    index: 16,
    name: 'Nômade das Dunas',
    sheetIndex: 1,
    rect: r(86, 938, 752, 174),
    textCyRel: 0.505,
    textWidthRel: 0.66,
    font: 'swash',
    textFillTop: '#fffbeb',
    textFillBottom: '#fde68a',
    textStroke: '#451a03',
    effect: 'forge_gleam',
    effectLabel: 'Areia Dourada',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 243, 199',
    accentColor: '#d97706',
    coinPrice: 0,
    rewardCoins: 25,
  },
  {
    id: 'ct_estrelas',
    index: 17,
    name: 'Mestre das Estrelas',
    sheetIndex: 1,
    rect: r(987, 911, 789, 231),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#ffffff',
    textFillBottom: '#ddd6fe',
    textStroke: '#151038',
    effect: 'astral_stars',
    effectLabel: 'Constelação Viva',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '139, 92, 246',
    sheenRgb: '245, 243, 255',
    accentColor: '#8b5cf6',
    coinPrice: 450,
    rewardCoins: 100,
  },
  {
    id: 'ct_aco',
    index: 18,
    name: 'Sentinela de Aço',
    sheetIndex: 1,
    rect: r(66, 1208, 792, 203),
    textCyRel: 0.505,
    textWidthRel: 0.65,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#bae6fd',
    textStroke: '#0f172a',
    effect: 'frost_crystal',
    effectLabel: 'Gume de Titânio',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 110,
    rewardCoins: 35,
  },
  {
    id: 'ct_cinzas',
    index: 19,
    name: 'Senhor das Cinzas',
    sheetIndex: 1,
    rect: r(985, 1181, 793, 245),
    textCyRel: 0.52,
    textWidthRel: 0.58,
    font: 'medieval',
    textFillTop: '#fef08a',
    textFillBottom: '#fb923c',
    textStroke: '#240505',
    effect: 'ember_flame',
    effectLabel: 'Chamas Vulcânicas',
    category: 'sombrio',
    rarity: 'mythic',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 215, 170',
    accentColor: '#f97316',
    coinPrice: 430,
    rewardCoins: 95,
  },

  // ===================== SHEET 2 (1797432590751_0500fd8b.png) =====================
  {
    id: 'ct_farao',
    index: 20,
    name: 'Faraó Escaravelho',
    sheetIndex: 2,
    rect: r(80, 95, 691, 201),
    textCyRel: 0.545,
    textWidthRel: 0.60,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#1e293b',
    textFillBottom: '#0f172a',
    textStroke: '#fef3c7',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Selo do Faraó',
    category: 'realeza',
    rarity: 'epic',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 200,
    rewardCoins: 50,
  },
  {
    id: 'ct_sakura',
    index: 21,
    name: 'Kitsune de Sakura',
    sheetIndex: 2,
    rect: r(879, 95, 691, 204),
    textCyRel: 0.505,
    textWidthRel: 0.55,
    font: 'philosopher',
    textFillTop: '#581c87',
    textFillBottom: '#3b0764',
    textStroke: '#ffffff',
    isLightPlate: true,
    effect: 'sakura_petal',
    effectLabel: 'Pétalas de Sakura',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '244, 114, 182',
    sheenRgb: '253, 242, 248',
    accentColor: '#f472b6',
    coinPrice: 300,
    rewardCoins: 70,
  },
  {
    id: 'ct_tempestade',
    index: 22,
    name: 'Asas da Tempestade',
    sheetIndex: 2,
    rect: r(78, 414, 695, 201),
    textCyRel: 0.51,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#93c5fd',
    textStroke: '#0b1833',
    effect: 'lightning_arc',
    effectLabel: 'Descarga Celeste',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '96, 165, 250',
    sheenRgb: '219, 234, 254',
    accentColor: '#60a5fa',
    coinPrice: 220,
    rewardCoins: 55,
  },
  {
    id: 'ct_corais',
    index: 23,
    name: 'Guardião dos Corais',
    sheetIndex: 2,
    rect: r(882, 408, 683, 212),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#0f3d4c',
    textFillBottom: '#082f49',
    textStroke: '#fff7ed',
    isLightPlate: true,
    effect: 'ocean_bubble',
    effectLabel: 'Bolhas de Coral',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '251, 113, 133',
    sheenRgb: '204, 251, 241',
    accentColor: '#fb7185',
    coinPrice: 150,
    rewardCoins: 40,
  },
  {
    id: 'ct_celta',
    index: 24,
    name: 'Cavaleiro Celta',
    sheetIndex: 2,
    rect: r(82, 729, 686, 195),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#1e293b',
    textFillBottom: '#0f172a',
    textStroke: '#f8fafc',
    isLightPlate: true,
    effect: 'forge_gleam',
    effectLabel: 'Prata Celta',
    category: 'realeza',
    rarity: 'rare',
    glowRgb: '52, 211, 153',
    sheenRgb: '241, 245, 249',
    accentColor: '#34d399',
    coinPrice: 130,
    rewardCoins: 35,
  },
  {
    id: 'ct_monarca',
    index: 25,
    name: 'Monarca Imperial',
    sheetIndex: 2,
    rect: r(880, 719, 688, 209),
    textCyRel: 0.545,
    textWidthRel: 0.60,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#facc15',
    textStroke: '#3d0611',
    effect: 'blood_pulse',
    effectLabel: 'Coroa Escarlate',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '225, 29, 72',
    sheenRgb: '254, 240, 138',
    accentColor: '#e11d48',
    coinPrice: 320,
    rewardCoins: 75,
  },
  {
    id: 'ct_alquimista',
    index: 26,
    name: 'Mestre Alquimista',
    sheetIndex: 2,
    rect: r(86, 1041, 679, 209),
    textCyRel: 0.505,
    textWidthRel: 0.60,
    font: 'swash',
    textFillTop: '#292524',
    textFillBottom: '#1c1917',
    textStroke: '#fef3c7',
    isLightPlate: true,
    effect: 'leaf_breeze',
    effectLabel: 'Essência Elixir',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '34, 197, 94',
    sheenRgb: '220, 252, 231',
    accentColor: '#22c55e',
    coinPrice: 140,
    rewardCoins: 40,
  },
  {
    id: 'ct_magma',
    index: 27,
    name: 'Titã de Magma',
    sheetIndex: 2,
    rect: r(881, 1041, 686, 209),
    textCyRel: 0.505,
    textWidthRel: 0.60,
    font: 'exo',
    uppercase: true,
    textFillTop: '#fff7ed',
    textFillBottom: '#fb923c',
    textStroke: '#1c110c',
    effect: 'ember_flame',
    effectLabel: 'Veias de Lava',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 215, 170',
    accentColor: '#f97316',
    coinPrice: 210,
    rewardCoins: 50,
  },
  {
    id: 'ct_ceus',
    index: 28,
    name: 'Piloto dos Céus',
    sheetIndex: 2,
    rect: r(81, 1360, 688, 210),
    textCyRel: 0.525,
    textWidthRel: 0.58,
    font: 'exo',
    uppercase: true,
    textFillTop: '#0f2942',
    textFillBottom: '#081a2e',
    textStroke: '#f0f9ff',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Brisa Celeste',
    category: 'celestial',
    rarity: 'rare',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 140,
    rewardCoins: 40,
  },
  {
    id: 'ct_astronomo',
    index: 29,
    name: 'Astrônomo Real',
    sheetIndex: 2,
    rect: r(880, 1360, 687, 210),
    textCyRel: 0.505,
    textWidthRel: 0.60,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#fde047',
    textStroke: '#0b1630',
    effect: 'astral_stars',
    effectLabel: 'Céu Estrelado',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 290,
    rewardCoins: 65,
  },

  // ===================== SHEET 3 (1797432347314_65a69f6a.png) =====================
  {
    id: 'ct_druida',
    index: 30,
    name: 'Druida da Floresta',
    sheetIndex: 3,
    rect: r(80, 97, 691, 207),
    textCyRel: 0.505,
    textWidthRel: 0.60,
    font: 'medieval',
    textFillTop: '#fefce8',
    textFillBottom: '#fde68a',
    textStroke: '#291709',
    effect: 'leaf_breeze',
    effectLabel: 'Folhas Douradas',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '34, 197, 94',
    sheenRgb: '254, 249, 195',
    accentColor: '#22c55e',
    coinPrice: 0,
    rewardCoins: 30,
  },
  {
    id: 'ct_lunar',
    index: 31,
    name: 'Oráculo Lunar',
    sheetIndex: 3,
    rect: r(891, 97, 666, 209),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#ffffff',
    textFillBottom: '#ddd6fe',
    textStroke: '#1a103d',
    effect: 'astral_stars',
    effectLabel: 'Brilho Lunar',
    category: 'celestial',
    rarity: 'epic',
    glowRgb: '167, 139, 250',
    sheenRgb: '245, 243, 255',
    accentColor: '#a78bfa',
    coinPrice: 210,
    rewardCoins: 50,
  },
  {
    id: 'ct_chama',
    index: 32,
    name: 'Chama Ardente',
    sheetIndex: 3,
    rect: r(83, 403, 685, 221),
    textCyRel: 0.515,
    textWidthRel: 0.60,
    font: 'medieval',
    textFillTop: '#fff7ed',
    textFillBottom: '#fed7aa',
    textStroke: '#450a0a',
    effect: 'ember_flame',
    effectLabel: 'Fagulhas Vivas',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '239, 68, 68',
    sheenRgb: '254, 215, 170',
    accentColor: '#ef4444',
    coinPrice: 150,
    rewardCoins: 40,
  },
  {
    id: 'ct_glacial',
    index: 33,
    name: 'Lorde Glacial',
    sheetIndex: 3,
    rect: r(875, 403, 698, 221),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'exo',
    uppercase: true,
    textFillTop: '#0c4a6e',
    textFillBottom: '#082f49',
    textStroke: '#f0f9ff',
    isLightPlate: true,
    effect: 'frost_crystal',
    effectLabel: 'Cristais de Gelo',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '125, 211, 252',
    sheenRgb: '240, 249, 255',
    accentColor: '#7dd3fc',
    coinPrice: 190,
    rewardCoins: 45,
  },
  {
    id: 'ct_paladino',
    index: 34,
    name: 'Paladino da Luz',
    sheetIndex: 3,
    rect: r(89, 699, 672, 237),
    textCyRel: 0.555,
    textWidthRel: 0.58,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#451a03',
    textFillBottom: '#291202',
    textStroke: '#ffffff',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Luz Sagrada',
    category: 'celestial',
    rarity: 'epic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 220,
    rewardCoins: 55,
  },
  {
    id: 'ct_sombras',
    index: 35,
    name: 'Cavaleiro das Sombras',
    sheetIndex: 3,
    rect: r(875, 711, 698, 225),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'medieval',
    textFillTop: '#f3e8ff',
    textFillBottom: '#c084fc',
    textStroke: '#140826',
    effect: 'void_arcane',
    effectLabel: 'Cristais Sombrios',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '147, 51, 234',
    sheenRgb: '233, 213, 255',
    accentColor: '#9333ea',
    coinPrice: 200,
    rewardCoins: 50,
  },
  {
    id: 'ct_mares',
    index: 36,
    name: 'Soberano dos Mares',
    sheetIndex: 3,
    rect: r(87, 1033, 677, 222),
    textCyRel: 0.52,
    textWidthRel: 0.60,
    font: 'philosopher',
    textFillTop: '#ffffff',
    textFillBottom: '#a5f3fc',
    textStroke: '#083344',
    effect: 'ocean_bubble',
    effectLabel: 'Maré Cristalina',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '34, 211, 238',
    sheenRgb: '207, 250, 254',
    accentColor: '#22d3ee',
    coinPrice: 150,
    rewardCoins: 40,
  },
  {
    id: 'ct_engenheiro',
    index: 37,
    name: 'Mestre Engenheiro',
    sheetIndex: 3,
    rect: r(895, 1035, 658, 220),
    textCyRel: 0.505,
    textWidthRel: 0.60,
    font: 'swash',
    textFillTop: '#fefce8',
    textFillBottom: '#fde047',
    textStroke: '#291a0a',
    effect: 'gear_steam',
    effectLabel: 'Vapor de Bronze',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 243, 199',
    accentColor: '#d97706',
    coinPrice: 140,
    rewardCoins: 40,
  },
  {
    id: 'ct_ciber',
    index: 38,
    name: 'Ciber Estrategista',
    sheetIndex: 3,
    rect: r(81, 1361, 688, 199),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ecfeff',
    textFillBottom: '#67e8f9',
    textStroke: '#091a26',
    effect: 'lightning_arc',
    effectLabel: 'Pulso Cibernético',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '6, 182, 212',
    sheenRgb: '207, 250, 254',
    accentColor: '#06b6d4',
    coinPrice: 210,
    rewardCoins: 50,
  },
  {
    id: 'ct_rosa',
    index: 39,
    name: 'Rosa Escarlate',
    sheetIndex: 3,
    rect: r(881, 1354, 686, 206),
    textCyRel: 0.505,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#fff1f2',
    textFillBottom: '#fda4af',
    textStroke: '#380915',
    effect: 'sakura_petal',
    effectLabel: 'Pétalas Rubi',
    category: 'realeza',
    rarity: 'rare',
    glowRgb: '244, 63, 94',
    sheenRgb: '255, 228, 230',
    accentColor: '#f43f5e',
    coinPrice: 160,
    rewardCoins: 45,
  },

  // ===================== SHEET 4 (1797432238117_f13e2cff.png) =====================
  {
    id: 'ct_artico',
    index: 40,
    name: 'Tempestade Ártica',
    sheetIndex: 4,
    rect: r(168, 80, 579, 182),
    textCyRel: 0.495,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#bae6fd',
    textStroke: '#08203b',
    effect: 'frost_crystal',
    effectLabel: 'Nevasca Glacial',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 220,
    rewardCoins: 55,
  },
  {
    id: 'ct_eclipse',
    index: 41,
    name: 'Eclipse Noturno',
    sheetIndex: 4,
    rect: r(885, 80, 564, 182),
    textCyRel: 0.505,
    textWidthRel: 0.55,
    font: 'philosopher',
    textFillTop: '#f5f3ff',
    textFillBottom: '#c4b5fd',
    textStroke: '#120a30',
    effect: 'astral_stars',
    effectLabel: 'Eclipse Estelar',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '139, 92, 246',
    sheenRgb: '237, 233, 254',
    accentColor: '#8b5cf6',
    coinPrice: 280,
    rewardCoins: 65,
  },
  {
    id: 'ct_fenix',
    index: 42,
    name: 'Fênix Renascida',
    sheetIndex: 4,
    rect: r(162, 392, 590, 202),
    textCyRel: 0.545,
    textWidthRel: 0.54,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#fb923c',
    textStroke: '#3b0a04',
    effect: 'ember_flame',
    effectLabel: 'Asas de Fogo',
    category: 'elemental',
    rarity: 'mythic',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 240, 138',
    accentColor: '#f97316',
    coinPrice: 390,
    rewardCoins: 85,
  },
  {
    id: 'ct_atlantida',
    index: 43,
    name: 'Lenda de Atlântida',
    sheetIndex: 4,
    rect: r(878, 392, 577, 202),
    textCyRel: 0.525,
    textWidthRel: 0.55,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#f0f9ff',
    textFillBottom: '#7dd3fc',
    textStroke: '#072238',
    effect: 'ocean_bubble',
    effectLabel: 'Ondas de Atlântida',
    category: 'elemental',
    rarity: 'legendary',
    glowRgb: '14, 165, 233',
    sheenRgb: '224, 242, 254',
    accentColor: '#0ea5e9',
    coinPrice: 290,
    rewardCoins: 65,
  },
  {
    id: 'ct_selvagem',
    index: 44,
    name: 'Guardião Selvagem',
    sheetIndex: 4,
    rect: r(177, 733, 561, 182),
    textCyRel: 0.515,
    textWidthRel: 0.56,
    font: 'medieval',
    textFillTop: '#f7fee7',
    textFillBottom: '#bef264',
    textStroke: '#1a2409',
    effect: 'leaf_breeze',
    effectLabel: 'Vaga-lumes da Mata',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '132, 204, 22',
    sheenRgb: '236, 252, 203',
    accentColor: '#84cc16',
    coinPrice: 150,
    rewardCoins: 40,
  },
  {
    id: 'ct_leao',
    index: 45,
    name: 'Coração de Leão',
    sheetIndex: 4,
    rect: r(876, 731, 580, 191),
    textCyRel: 0.525,
    textWidthRel: 0.52,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#451a03',
    textFillBottom: '#2b0f02',
    textStroke: '#fef9c3',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Brilho do Leão',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 310,
    rewardCoins: 70,
  },
  {
    id: 'ct_fantasma',
    index: 46,
    name: 'Chama Fantasma',
    sheetIndex: 4,
    rect: r(169, 1060, 576, 187),
    textCyRel: 0.51,
    textWidthRel: 0.53,
    font: 'medieval',
    textFillTop: '#ecfdf5',
    textFillBottom: '#5eead4',
    textStroke: '#071b1e',
    effect: 'spectral_wisp',
    effectLabel: 'Fogo Espectral',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '45, 212, 191',
    sheenRgb: '204, 251, 241',
    accentColor: '#2dd4bf',
    coinPrice: 300,
    rewardCoins: 70,
  },
  {
    id: 'ct_vampiro',
    index: 47,
    name: 'Conde Vampiro',
    sheetIndex: 4,
    rect: r(870, 1060, 593, 187),
    textCyRel: 0.515,
    textWidthRel: 0.52,
    font: 'medieval',
    textFillTop: '#fff1f2',
    textFillBottom: '#fda4af',
    textStroke: '#240409',
    effect: 'blood_pulse',
    effectLabel: 'Pulso Carmesim',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '225, 29, 72',
    sheenRgb: '254, 205, 211',
    accentColor: '#e11d48',
    coinPrice: 310,
    rewardCoins: 70,
  },
  {
    id: 'ct_horas',
    index: 48,
    name: 'Senhor das Horas',
    sheetIndex: 4,
    rect: r(178, 1388, 558, 179),
    textCyRel: 0.525,
    textWidthRel: 0.53,
    font: 'swash',
    textFillTop: '#fef9c3',
    textFillBottom: '#fbbf24',
    textStroke: '#2b1605',
    effect: 'gear_steam',
    effectLabel: 'Engrenagem Dourada',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '245, 158, 11',
    sheenRgb: '254, 243, 199',
    accentColor: '#f59e0b',
    coinPrice: 230,
    rewardCoins: 55,
  },
  {
    id: 'ct_cristal',
    index: 49,
    name: 'Sábio de Cristal',
    sheetIndex: 4,
    rect: r(877, 1388, 579, 179),
    textCyRel: 0.525,
    textWidthRel: 0.55,
    font: 'philosopher',
    textFillTop: '#faf5ff',
    textFillBottom: '#e879f9',
    textStroke: '#260a40',
    effect: 'void_arcane',
    effectLabel: 'Cintilação Ametista',
    category: 'celestial',
    rarity: 'epic',
    glowRgb: '192, 132, 252',
    sheenRgb: '243, 232, 255',
    accentColor: '#c084fc',
    coinPrice: 230,
    rewardCoins: 55,
  },

  // ===================== SHEET 5 (1797432718994_5839d085.png) =====================
  {
    id: 'ct_kraken',
    index: 50,
    name: 'Fúria do Kraken',
    sheetIndex: 5,
    rect: r(88, 24, 819, 267),
    textCyRel: 0.505,
    textWidthRel: 0.54,
    font: 'swash',
    textFillTop: '#ecfeff',
    textFillBottom: '#5eead4',
    textStroke: '#071d24',
    effect: 'ocean_bubble',
    effectLabel: 'Abismo Marinho',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '20, 184, 166',
    sheenRgb: '204, 251, 241',
    accentColor: '#14b8a6',
    coinPrice: 320,
    rewardCoins: 75,
  },
  {
    id: 'ct_sol_lua',
    index: 51,
    name: 'Soberano do Eclipse',
    sheetIndex: 5,
    rect: r(999, 24, 840, 267),
    textCyRel: 0.505,
    textWidthRel: 0.52,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#facc15',
    textStroke: '#1a1408',
    effect: 'astral_stars',
    effectLabel: 'Órbita Sol e Lua',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 410,
    rewardCoins: 90,
  },
  {
    id: 'ct_sultao',
    index: 52,
    name: 'Sultão do Deserto',
    sheetIndex: 5,
    rect: r(88, 320, 819, 263),
    textCyRel: 0.49,
    textWidthRel: 0.58,
    font: 'philosopher',
    textFillTop: '#1e293b',
    textFillBottom: '#0f172a',
    textStroke: '#fef3c7',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Miragem Real',
    category: 'realeza',
    rarity: 'epic',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 243, 199',
    accentColor: '#eab308',
    coinPrice: 240,
    rewardCoins: 55,
  },
  {
    id: 'ct_shogun',
    index: 53,
    name: 'Shogun Imortal',
    sheetIndex: 5,
    rect: r(1013, 313, 812, 270),
    textCyRel: 0.55,
    textWidthRel: 0.54,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#fde047',
    textStroke: '#3d0707',
    effect: 'blood_pulse',
    effectLabel: 'Honra Samurai',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '220, 38, 38',
    sheenRgb: '254, 240, 138',
    accentColor: '#dc2626',
    coinPrice: 390,
    rewardCoins: 85,
  },
  {
    id: 'ct_quantico',
    index: 54,
    name: 'Núcleo Quântico',
    sheetIndex: 5,
    rect: r(91, 613, 812, 245),
    textCyRel: 0.51,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ecfeff',
    textFillBottom: '#38bdf8',
    textStroke: '#091524',
    effect: 'lightning_arc',
    effectLabel: 'Energia Quântica',
    category: 'aventura',
    rarity: 'legendary',
    glowRgb: '56, 189, 248',
    sheenRgb: '207, 250, 254',
    accentColor: '#38bdf8',
    coinPrice: 310,
    rewardCoins: 70,
  },
  {
    id: 'ct_cogumelos',
    index: 55,
    name: 'Sábio dos Cogumelos',
    sheetIndex: 5,
    rect: r(1014, 601, 804, 257),
    textCyRel: 0.535,
    textWidthRel: 0.55,
    font: 'swash',
    textFillTop: '#ecfdf5',
    textFillBottom: '#86efac',
    textStroke: '#0b2419',
    effect: 'spectral_wisp',
    effectLabel: 'Esporos Luminosos',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '74, 222, 128',
    sheenRgb: '220, 252, 231',
    accentColor: '#4ade80',
    coinPrice: 220,
    rewardCoins: 55,
  },
  {
    id: 'ct_espinho',
    index: 56,
    name: 'Espinho Venenoso',
    sheetIndex: 5,
    rect: r(79, 885, 836, 255),
    textCyRel: 0.51,
    textWidthRel: 0.56,
    font: 'medieval',
    textFillTop: '#f5f3ff',
    textFillBottom: '#86efac',
    textStroke: '#1a0a24',
    effect: 'void_arcane',
    effectLabel: 'Toxina Cristalina',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '168, 85, 247',
    sheenRgb: '220, 252, 231',
    accentColor: '#a855f7',
    coinPrice: 230,
    rewardCoins: 55,
  },
  {
    id: 'ct_corsario',
    index: 57,
    name: 'Capitão Corsário',
    sheetIndex: 5,
    rect: r(1017, 875, 804, 267),
    textCyRel: 0.515,
    textWidthRel: 0.58,
    font: 'swash',
    textFillTop: '#fef9c3',
    textFillBottom: '#facc15',
    textStroke: '#2b1608',
    effect: 'forge_gleam',
    effectLabel: 'Ouro Pirata',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 0,
    rewardCoins: 30,
  },
  {
    id: 'ct_lorde',
    index: 58,
    name: 'Lorde Real',
    sheetIndex: 5,
    rect: r(89, 1160, 817, 252),
    textCyRel: 0.515,
    textWidthRel: 0.54,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#450a0a',
    textFillBottom: '#1c1917',
    textStroke: '#fef3c7',
    isLightPlate: true,
    effect: 'gold_radiance',
    effectLabel: 'Estandarte Real',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 243, 199',
    accentColor: '#eab308',
    coinPrice: 320,
    rewardCoins: 75,
  },
  {
    id: 'ct_tita_cristal',
    index: 59,
    name: 'Titã de Cristal',
    sheetIndex: 5,
    rect: r(1010, 1160, 817, 251),
    textCyRel: 0.545,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#e9d5ff',
    textStroke: '#1e132b',
    effect: 'prism_aura',
    effectLabel: 'Cristais Gêmeos',
    category: 'elemental',
    rarity: 'legendary',
    glowRgb: '192, 132, 252',
    sheenRgb: '254, 240, 138',
    accentColor: '#c084fc',
    coinPrice: 340,
    rewardCoins: 80,
  },
  // ==================== SHEET 6 (5 NOVOS TÍTULOS) ====================
  {
    id: 'ct_relampago',
    index: 60,
    name: 'Senhor do Relâmpago',
    sheetIndex: 6,
    rect: r(132, 22, 632, 209),
    textCyRel: 0.498,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#f0f9ff',
    textFillBottom: '#7dd3fc',
    textStroke: '#082f49',
    effect: 'lightning_arc',
    effectLabel: 'Raios do Trovão',
    category: 'elemental',
    rarity: 'mythic',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 440,
    rewardCoins: 110,
  },
  {
    id: 'ct_supernova',
    index: 61,
    name: 'Soberano da Supernova',
    sheetIndex: 6,
    rect: r(44, 241, 808, 244),
    textCyRel: 0.548,
    textWidthRel: 0.48,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fef9c3',
    textFillBottom: '#f59e0b',
    textStroke: '#1e1b4b',
    effect: 'astral_stars',
    effectLabel: 'Brilho Estelar',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '233, 213, 255',
    accentColor: '#facc15',
    coinPrice: 460,
    rewardCoins: 120,
  },
  {
    id: 'ct_ceifador',
    index: 62,
    name: 'Ceifador Abissal',
    sheetIndex: 6,
    rect: r(44, 494, 808, 222),
    textCyRel: 0.551,
    textWidthRel: 0.53,
    font: 'medieval',
    textFillTop: '#e0f2fe',
    textFillBottom: '#c084fc',
    textStroke: '#130720',
    effect: 'spectral_wisp',
    effectLabel: 'Foice Espectral',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '168, 85, 247',
    sheenRgb: '110, 231, 183',
    accentColor: '#a855f7',
    coinPrice: 360,
    rewardCoins: 90,
  },
  {
    id: 'ct_imperador',
    index: 63,
    name: 'Imperador Supremo',
    sheetIndex: 6,
    rect: r(49, 729, 798, 244),
    textCyRel: 0.603,
    textWidthRel: 0.5,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fefce8',
    textFillBottom: '#facc15',
    textStroke: '#450a0a',
    effect: 'gold_radiance',
    effectLabel: 'Glória Imperial',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 240, 138',
    accentColor: '#f59e0b',
    coinPrice: 480,
    rewardCoins: 120,
  },
  {
    id: 'ct_ronin',
    index: 64,
    name: 'Lâmina de Sakura',
    sheetIndex: 6,
    rect: r(33, 1000, 830, 173),
    textCyRel: 0.529,
    textWidthRel: 0.46,
    font: 'swash',
    textFillTop: '#fff1f2',
    textFillBottom: '#f9a8d4',
    textStroke: '#3b0719',
    effect: 'sakura_petal',
    effectLabel: 'Flores de Sakura',
    category: 'aventura',
    rarity: 'legendary',
    glowRgb: '244, 114, 182',
    sheenRgb: '253, 230, 138',
    accentColor: '#f472b6',
    coinPrice: 340,
    rewardCoins: 85,
  },
  // ==================== EDIÇÃO COMEMORATIVA 2026 ====================
  {
    id: 'ct_pioneiro_2026',
    index: 65,
    name: 'Pioneiro 2026',
    sheetIndex: 6,
    rect: r(49, 729, 798, 244),
    textCyRel: 0.603,
    textWidthRel: 0.5,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#facc15',
    textStroke: '#3b0a04',
    effect: 'gold_radiance',
    effectLabel: 'Honra Pioneira 2026',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 0,
    rewardCoins: 0,
  },
  {
    id: 'ct_fundador_2026',
    index: 66,
    name: 'Fundador 2026',
    sheetIndex: 6,
    rect: r(44, 241, 808, 244),
    textCyRel: 0.548,
    textWidthRel: 0.5,
    font: 'philosopher',
    textFillTop: '#fef9c3',
    textFillBottom: '#fbbf24',
    textStroke: '#1e1b4b',
    effect: 'astral_stars',
    effectLabel: 'Estrela Fundadora 2026',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '250, 204, 21',
    sheenRgb: '233, 213, 255',
    accentColor: '#eab308',
    coinPrice: 0,
    rewardCoins: 0,
  },
  {
    id: 'ct_lenda_2026',
    index: 67,
    name: 'Lenda de 2026',
    sheetIndex: 1,
    rect: r(980, 51, 802, 245),
    textCyRel: 0.51,
    textWidthRel: 0.56,
    font: 'exo',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#e0e7ff',
    textStroke: '#1e1b4b',
    effect: 'prism_aura',
    effectLabel: 'Prisma Lendário 2026',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '192, 132, 252',
    sheenRgb: '255, 255, 255',
    accentColor: '#c084fc',
    coinPrice: 0,
    rewardCoins: 0,
  },
  // ==================== EDIÇÃO TOP GLOBAL 1, 2, 3 ====================
  {
    id: 'ct_top1_global',
    index: 68,
    name: 'Top 1 Global',
    sheetIndex: 7,
    rect: r(20, 24, 860, 316),
    textCyRel: 0.599,
    textWidthRel: 0.491,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#facc15',
    textStroke: '#3b0a04',
    effect: 'gold_radiance',
    effectLabel: 'Glória Suprema Top 1',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 0,
    rewardCoins: 0,
  },
  {
    id: 'ct_top2_global',
    index: 69,
    name: 'Top 2 Global',
    sheetIndex: 7,
    rect: r(20, 364, 860, 330),
    textCyRel: 0.583,
    textWidthRel: 0.512,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#ffffff',
    textFillBottom: '#bae6fd',
    textStroke: '#071c33',
    effect: 'frost_crystal',
    effectLabel: 'Aura Platina Top 2',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '125, 211, 252',
    sheenRgb: '240, 249, 255',
    accentColor: '#7dd3fc',
    coinPrice: 0,
    rewardCoins: 0,
  },
  {
    id: 'ct_top3_global',
    index: 70,
    name: 'Top 3 Global',
    sheetIndex: 7,
    rect: r(20, 718, 860, 342),
    textCyRel: 0.592,
    textWidthRel: 0.482,
    font: 'cinzel',
    uppercase: true,
    textFillTop: '#fff7ed',
    textFillBottom: '#fb923c',
    textStroke: '#3b1104',
    effect: 'ember_flame',
    effectLabel: 'Chama Bronze Top 3',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '251, 146, 60',
    sheenRgb: '254, 215, 170',
    accentColor: '#fb923c',
    coinPrice: 0,
    rewardCoins: 0,
  },
] as const;

export const CUSTOM_TITLE_MAP: Record<CustomTitleId, CustomTitleSpriteDef> =
  CUSTOM_TITLE_LIST.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<CustomTitleId, CustomTitleSpriteDef>);

export function getCustomTitleById(
  id: TitleId | string | undefined | null
): CustomTitleSpriteDef | null {
  if (!id) return null;
  return (CUSTOM_TITLE_MAP as Record<string, CustomTitleSpriteDef | undefined>)[id] ?? null;
}

// --- Lazy Per-Sheet Image Loader + Web Font Readiness Listener ---
const sheetImages: Array<HTMLImageElement | null> = Array.from(
  { length: CUSTOM_TITLE_SHEETS.length },
  () => null
);
const sheetLoaded: boolean[] = Array.from(
  { length: CUSTOM_TITLE_SHEETS.length },
  () => false
);
const sheetListeners: Array<Set<() => void>> = Array.from(
  { length: CUSTOM_TITLE_SHEETS.length },
  () => new Set()
);
let fontsReadyBound = false;

function notifyAllSheetListeners(): void {
  for (const set of sheetListeners) {
    for (const cb of set) cb();
  }
}

function bindFontsReadyOnce(): void {
  if (fontsReadyBound || typeof document === 'undefined' || !('fonts' in document)) return;
  fontsReadyBound = true;
  document.fonts.ready.then(() => {
    notifyAllSheetListeners();
  });
}

export function ensureCustomTitleSheetLoaded(sheetIndex: number): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  bindFontsReadyOnce();
  if (!sheetImages[sheetIndex]) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sheetLoaded[sheetIndex] = true;
      for (const cb of sheetListeners[sheetIndex]) cb();
    };
    img.src = CUSTOM_TITLE_SHEETS[sheetIndex];
    sheetImages[sheetIndex] = img;
  }
  return sheetLoaded[sheetIndex] ? sheetImages[sheetIndex] : null;
}

export function onCustomTitleSheetReady(sheetIndex: number, cb: () => void): () => void {
  bindFontsReadyOnce();
  if (sheetLoaded[sheetIndex]) {
    cb();
  } else {
    ensureCustomTitleSheetLoaded(sheetIndex);
  }
  sheetListeners[sheetIndex].add(cb);
  return () => {
    sheetListeners[sheetIndex].delete(cb);
  };
}

// Shared scratch canvas for silhouette-clipped metallic/prismatic sweeps
let ctScratchCanvas: HTMLCanvasElement | null = null;
let ctScratchCtx: CanvasRenderingContext2D | null = null;

function getScratch(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!ctScratchCanvas) {
    ctScratchCanvas = document.createElement('canvas');
    ctScratchCtx = ctScratchCanvas.getContext('2d');
  }
  if (!ctScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(w));
  const ch = Math.max(8, Math.ceil(h));
  if (ctScratchCanvas.width !== cw || ctScratchCanvas.height !== ch) {
    ctScratchCanvas.width = cw;
    ctScratchCanvas.height = ch;
  } else {
    ctScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: ctScratchCanvas, ctx: ctScratchCtx };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number
): void {
  if (alpha <= 0.03 || radius < 0.9) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = Math.cos(a) * radius;
    const oy = Math.sin(a) * radius;
    const ix = Math.cos(mid) * radius * 0.24;
    const iy = Math.sin(mid) * radius * 0.24;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the subtle, characteristic-tailored particle / energy micro-effect
 * specific to each title's visual identity.
 */
function drawCharacteristicEffect(
  ctx: CanvasRenderingContext2D,
  def: CustomTitleSpriteDef,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number,
  t: number
): void {
  const seed = def.index * 1.91 + 0.7;
  const left = cx - drawW * 0.5;
  const top = cy - drawH * 0.5;

  ctx.save();

  switch (def.effect) {
    case 'ember_flame': {
      // Rising tiny ember sparks drifting upward from molten/fiery rims
      for (let i = 0; i < 5; i++) {
        const p = ((t * (0.48 + (i % 3) * 0.14) + seed + i * 0.21) % 1);
        const ex = cx + Math.sin(seed + i * 2.3 + p * 3.2) * drawW * 0.42;
        const ey = cy + drawH * 0.34 - p * drawH * 0.86;
        const alpha = Math.sin(p * Math.PI) * 0.78;
        const rad = Math.max(1.1, drawH * 0.045) * (1 - p * 0.45);
        ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${alpha.toFixed(3)})` : `rgba(251, 146, 60, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'lightning_arc': {
      // Brief, crisp micro-lightning zigzags darting along the banner flanks
      for (let side = -1; side <= 1; side += 2) {
        const cyc = ((t * 1.45 + seed + (side > 0 ? 0.55 : 0)) % 2.4) / 2.4;
        if (cyc < 0.18) {
          const flash = Math.sin((cyc / 0.18) * Math.PI);
          const sx = cx + side * drawW * 0.34;
          const sy = cy - drawH * 0.28;
          ctx.strokeStyle = `rgba(186, 230, 253, ${(flash * 0.85).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, drawH * 0.036);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + side * drawW * 0.07, sy + drawH * 0.16);
          ctx.lineTo(sx + side * drawW * 0.02, sy + drawH * 0.32);
          ctx.lineTo(sx + side * drawW * 0.11, sy + drawH * 0.52);
          ctx.stroke();
        }
      }
      break;
    }

    case 'frost_crystal': {
      // Drifting icy snowflakes + crisp pale-blue crystalline glints
      for (let i = 0; i < 4; i++) {
        const p = ((t * (0.28 + (i % 2) * 0.1) + seed + i * 0.27) % 1);
        const fx = left + drawW * (0.14 + ((i * 0.24 + 0.08) % 0.74)) + Math.sin(t * 1.6 + i) * drawW * 0.03;
        const fy = top + p * drawH;
        const alpha = Math.sin(p * Math.PI) * 0.72;
        drawFourPointStar(ctx, fx, fy, Math.max(1.8, drawH * 0.08), '#e0f2fe', alpha);
      }
      break;
    }

    case 'astral_stars': {
      // Gently twinkling constellation stars across the cosmic plate & crest
      const pts = [
        [-0.36, -0.22],
        [0.37, -0.2],
        [-0.24, 0.24],
        [0.26, 0.22],
        [0.0, -0.34],
      ];
      pts.forEach(([rx, ry], i) => {
        const tw = ((t * 0.75 + seed + i * 0.62) % 2.6) / 2.6;
        if (tw < 0.42) {
          const pulse = Math.sin((tw / 0.42) * Math.PI);
          const col = i % 2 === 0 ? '#fef9c3' : '#e0e7ff';
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(1.8, drawH * (0.095 + pulse * 0.04)),
            col,
            pulse * 0.84
          );
        }
      });
      break;
    }

    case 'gold_radiance': {
      // Pinpoint royal diamond glints on top crest & wingtips
      const glints = [
        [0, -0.34, 0.0],
        [0.41, -0.14, 1.15],
        [-0.41, -0.14, 2.2],
      ];
      for (const [rx, ry, off] of glints) {
        const tw = ((t * 0.8 + seed + off) % 3.1) / 3.1;
        if (tw < 0.28) {
          const pulse = Math.sin((tw / 0.28) * Math.PI);
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(2.0, drawH * 0.13 * (0.65 + pulse * 0.35)),
            '#fefce8',
            pulse * 0.85
          );
        }
      }
      break;
    }

    case 'spectral_wisp': {
      // Ethereal rising phantom wisps & glowing bioluminescent spores
      for (let i = 0; i < 4; i++) {
        const p = ((t * (0.34 + (i % 2) * 0.11) + seed + i * 0.26) % 1);
        const side = i % 2 === 0 ? -1 : 1;
        const wx = cx + side * drawW * (0.32 + (i > 1 ? 0.1 : 0)) + Math.sin(p * 5 + i) * drawW * 0.028;
        const wy = cy + drawH * 0.28 - p * drawH * 0.72;
        const alpha = Math.sin(p * Math.PI) * 0.64;
        const rad = Math.max(1.5, drawH * 0.068) * (1 - p * 0.35);
        const grad = ctx.createRadialGradient(wx, wy, 0, wx, wy, rad * 2.2);
        grad.addColorStop(0, `rgba(${def.sheenRgb}, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(${def.glowRgb}, ${(alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${def.glowRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wx, wy, rad * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'void_arcane': {
      // Floating arcane violet/emerald runic micro-motes orbiting subtly near edges
      for (let i = 0; i < 4; i++) {
        const angle = t * (0.85 + i * 0.15) + seed + (i * Math.PI) / 2;
        const mx = cx + Math.cos(angle) * drawW * 0.43;
        const my = cy + Math.sin(angle * 1.4) * drawH * 0.3;
        const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.8));
        drawFourPointStar(ctx, mx, my, Math.max(1.6, drawH * 0.085), `rgb(${def.sheenRgb})`, alpha);
      }
      break;
    }

    case 'leaf_breeze': {
      // Soft verdant firefly motes gliding smoothly left-to-right on a forest breeze
      for (let i = 0; i < 4; i++) {
        const p = ((t * (0.28 + (i % 2) * 0.08) + seed + i * 0.25) % 1);
        const lx = left + p * drawW;
        const ly = cy + Math.sin(p * Math.PI * 2 + seed + i) * drawH * 0.28;
        const alpha = Math.sin(p * Math.PI) * 0.72;
        const rad = Math.max(1.2, drawH * 0.048);
        ctx.fillStyle = `rgba(${def.sheenRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(lx, ly, rad * 1.5, rad * 0.85, -0.35 + Math.sin(t * 2 + i) * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'gear_steam': {
      // Tiny rising warm brass dust/steam motes near the clockwork flanks
      for (let i = 0; i < 3; i++) {
        const p = ((t * (0.3 + i * 0.08) + seed + i * 0.33) % 1);
        const side = i === 1 ? 1 : -1;
        const sx = cx + side * drawW * (0.33 + i * 0.03) + Math.sin(p * 4 + i) * drawW * 0.015;
        const sy = cy + drawH * 0.16 - p * drawH * 0.58;
        const alpha = Math.sin(p * Math.PI) * 0.42;
        const rad = Math.max(1.6, drawH * (0.055 + p * 0.065));
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'sakura_petal': {
      // Delicate curved petals fluttering diagonally downward
      for (let i = 0; i < 4; i++) {
        const p = ((t * (0.24 + (i % 2) * 0.07) + seed + i * 0.26) % 1);
        const px = left + drawW * (0.1 + i * 0.22) + p * drawW * 0.18 + Math.sin(t * 2.2 + i) * drawW * 0.03;
        const py = top + p * drawH * 1.02;
        const alpha = Math.sin(p * Math.PI) * 0.78;
        const pr = Math.max(1.5, drawH * 0.06);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.4 + i * 1.3);
        ctx.fillStyle = `rgba(${def.glowRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, pr * 1.35, pr * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'ocean_bubble': {
      // Translucent rising ocean bubbles with crisp white specular dots
      for (let i = 0; i < 4; i++) {
        const p = ((t * (0.32 + (i % 2) * 0.09) + seed + i * 0.27) % 1);
        const bx = left + drawW * (0.12 + i * 0.24) + Math.sin(p * 5 + i) * drawW * 0.02;
        const by = cy + drawH * 0.34 - p * drawH * 0.76;
        const alpha = Math.sin(p * Math.PI) * 0.72;
        const br = Math.max(1.4, drawH * (0.045 + (i % 2) * 0.018));
        ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, drawH * 0.022);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'blood_pulse': {
      // Sharp crimson-gold crest glint timed with a subtle regal heartbeat
      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 2.8 + seed), 4);
      if (beat > 0.25) {
        drawFourPointStar(
          ctx,
          cx,
          top + drawH * 0.14,
          Math.max(2.0, drawH * 0.13 * beat),
          '#fef08a',
          beat * 0.85
        );
      }
      break;
    }

    case 'prism_aura': {
      // Multi-hue crystal sparkles shimmering on alternating corners
      const hues = ['#f0abfc', '#7dd3fc', '#fde047', '#86efac'];
      const corners = [
        [-0.4, -0.22],
        [0.4, -0.22],
        [-0.34, 0.24],
        [0.34, 0.24],
      ];
      corners.forEach(([rx, ry], i) => {
        const tw = ((t * 0.9 + seed + i * 0.7) % 2.8) / 2.8;
        if (tw < 0.36) {
          const pulse = Math.sin((tw / 0.36) * Math.PI);
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(1.9, drawH * 0.115 * (0.6 + pulse * 0.4)),
            hues[i],
            pulse * 0.88
          );
        }
      });
      break;
    }

    case 'forge_gleam': {
      // Single clean pinpoint metallic glint on the beveled edge
      const tw = ((t * 0.72 + seed) % 3.6) / 3.6;
      if (tw < 0.26) {
        const pulse = Math.sin((tw / 0.26) * Math.PI);
        drawFourPointStar(
          ctx,
          cx + drawW * 0.36,
          cy - drawH * 0.2,
          Math.max(1.7, drawH * 0.11 * (0.6 + pulse * 0.4)),
          '#fffbeb',
          pulse * 0.76
        );
      }
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws the custom-font title name perfectly centered and auto-fitted inside the banner's inner plate.
 */
function drawCustomTitleTypography(
  ctx: CanvasRenderingContext2D,
  def: CustomTitleSpriteDef,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number
): void {
  const fontSpec = FONT_SPECS[def.font];
  const label = def.uppercase ? def.name.toUpperCase() : def.name;
  const maxTextW = drawW * def.textWidthRel;
  const textY = cy + (def.textCyRel - 0.5) * drawH;

  // Base font size scaled cleanly to banner height, then shrink-to-fit inner width
  let fontSize = Math.max(7.5, drawH * 0.295 * fontSpec.sizeMult);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${fontSpec.weight} ${fontSize.toFixed(2)}px ${fontSpec.family}`;

  const measured = ctx.measureText(label).width;
  if (measured > maxTextW && measured > 1) {
    fontSize = Math.max(6.5, fontSize * (maxTextW / measured));
    ctx.font = `${fontSpec.weight} ${fontSize.toFixed(2)}px ${fontSpec.family}`;
  }

  // Soft outer shadow / contrast rim
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  if (def.isLightPlate) {
    // Rich dark ink on light parchment/ice/sakura/ivory banners with subtle light highlight
    ctx.shadowColor = 'rgba(255, 255, 255, 0.78)';
    ctx.shadowBlur = Math.max(1.5, fontSize * 0.18);
    ctx.shadowOffsetY = Math.max(0.5, fontSize * 0.05);
    ctx.strokeStyle = def.textStroke;
    ctx.lineWidth = Math.max(1.4, fontSize * 0.18);
    ctx.strokeText(label, cx, textY);
  } else {
    // Luminous metallic/pearl text on dark banners with crisp dark outline + drop shadow
    ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
    ctx.shadowBlur = Math.max(2, fontSize * 0.24);
    ctx.shadowOffsetY = Math.max(0.8, fontSize * 0.08);
    ctx.strokeStyle = def.textStroke;
    ctx.lineWidth = Math.max(2.0, fontSize * 0.24);
    ctx.strokeText(label, cx, textY);
  }

  // Vertical metallic/ink fill gradient
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const textGrad = ctx.createLinearGradient(cx, textY - fontSize * 0.55, cx, textY + fontSize * 0.55);
  textGrad.addColorStop(0, def.textFillTop);
  textGrad.addColorStop(1, def.textFillBottom);
  ctx.fillStyle = textGrad;
  ctx.fillText(label, cx, textY);

  ctx.restore();
}

/**
 * Draws any of the 60 custom RPG title banners at native DPR with:
 * 1. Characteristic breathing ambient halo
 * 2. Crisp sculpted RGBA sprite from its user-provided sheet
 * 3. Silhouette-clipped diagonal sheen (metallic or prismatic)
 * 4. Perfectly auto-fitted custom-font title text with tailored contrast & gradient
 * 5. Characteristic subtle animated effect (embers, lightning arcs, snowflakes, sakura petals, etc.)
 */
export function drawCustomTitleSprite(
  ctx: CanvasRenderingContext2D,
  titleId: CustomTitleId,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  options?: { time?: number; subtleEffect?: boolean }
): void {
  const def = CUSTOM_TITLE_MAP[titleId];
  if (!def) return;
  const img = ensureCustomTitleSheetLoaded(def.sheetIndex);
  if (!img) return;

  const { sx, sy, sw, sh } = def.rect;
  const aspect = sw / sh;
  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }

  const left = cx - drawW / 2;
  const top = cy - drawH / 2;
  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const phaseSeed = (def.index * 1.43) % 6.28;

  ctx.save();

  // 1. Subtle breathing characteristic ambient glow behind the banner
  if (enableEffect && drawH >= 18) {
    const t = time ?? 0;
    const pulseRate = def.effect === 'blood_pulse' ? 2.8 : 1.95;
    const breath = 0.5 + 0.5 * Math.sin(t * pulseRate + phaseSeed);
    const baseAlpha = def.rarity === 'mythic' ? 0.24 : def.rarity === 'legendary' ? 0.2 : 0.14;
    const haloAlpha = baseAlpha * (0.7 + breath * 0.3);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, (drawH * 0.72) / Math.max(1, drawW * 0.56));
    const rx = drawW * (0.56 + breath * 0.03);
    const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
    grad.addColorStop(0, `rgba(${def.glowRgb}, ${haloAlpha.toFixed(3)})`);
    grad.addColorStop(0.66, `rgba(${def.glowRgb}, ${(haloAlpha * 0.34).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${def.glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Crisp title banner sprite
  ctx.save();
  ctx.shadowColor = `rgba(${def.glowRgb}, 0.28)`;
  ctx.shadowBlur = Math.max(3, drawH * 0.16);
  ctx.shadowOffsetY = Math.max(0.8, drawH * 0.04);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, drawW, drawH);
  ctx.restore();

  // 3. Silhouette-clipped sheen sweep (prismatic rainbow for prism_aura, tinted metallic for others)
  if (enableEffect && time !== undefined && drawH >= 18) {
    const cycle = def.effect === 'prism_aura' ? 3.8 : 4.6;
    const localT = ((time + phaseSeed * 0.5) % cycle) / cycle;
    if (localT < 0.3) {
      const p = localT / 0.3;
      const eased = p * p * (3 - 2 * p);
      const scale = Math.min(2, Math.max(1, Math.ceil(90 / Math.max(18, drawH))));
      const swPx = Math.max(24, Math.round(drawW * scale));
      const shPx = Math.max(12, Math.round(drawH * scale));
      const scratch = getScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.35 + eased * 1.7;
        const x0 = (sweepPos - 0.2) * swPx;
        const x1 = (sweepPos + 0.2) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.8);
        if (def.effect === 'prism_aura') {
          sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sheenGrad.addColorStop(0.28, 'rgba(125,211,252,0.22)');
          sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.34)');
          sheenGrad.addColorStop(0.72, 'rgba(240,171,252,0.24)');
          sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        } else {
          const peak = def.isLightPlate ? 0.28 : 0.24;
          sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sheenGrad.addColorStop(0.45, `rgba(${def.sheenRgb}, ${(peak * 0.65).toFixed(3)})`);
          sheenGrad.addColorStop(0.52, `rgba(255,255,255, ${peak.toFixed(3)})`);
          sheenGrad.addColorStop(0.62, `rgba(${def.sheenRgb}, ${(peak * 0.45).toFixed(3)})`);
          sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        }
        sctx.fillStyle = sheenGrad;
        sctx.fillRect(0, 0, swPx, shPx);
        sctx.restore();

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(scratch.canvas, 0, 0, swPx, shPx, left, top, drawW, drawH);
        ctx.restore();
      }
    }
  }

  // 4. Custom-font title text centered cleanly inside the inner plate
  drawCustomTitleTypography(ctx, def, cx, cy, drawW, drawH);

  // 5. Characteristic subtle animated effect (embers, arcs, stars, petals, bubbles, wisps, etc.)
  if (enableEffect && time !== undefined && drawH >= 20) {
    drawCharacteristicEffect(ctx, def, cx, cy, drawW, drawH, time);
  }

  ctx.restore();
}
