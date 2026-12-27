import { InnerWindowRel } from './rankRewards';
import { SpriteRect } from './ranks';
import { CustomFrameId, ProfileFrameId, TitleRarity } from './types';

export type { CustomFrameId };

export const CUSTOM_FRAME_SHEETS = [
  '/assets/aistudio/1797433154263_ed56c378.webp', // Sheet 0
  '/assets/aistudio/1797433234235_f2b977af.webp', // Sheet 1
  '/assets/aistudio/1797433336992_583cc930.webp', // Sheet 2
  '/assets/aistudio/1797433417681_18f399ec.webp', // Sheet 3
  '/assets/sprites/custom_frames_sheet_4.webp', // Sheet 4
  '/assets/sprites/custom_frames_sheet_5.webp', // Sheet 5 (Top Global 1, 2, 3)
] as const;

export type CustomFrameEffectType =
  | 'ember_flame'
  | 'lightning_arc'
  | 'frost_crystal'
  | 'astral_stars'
  | 'gold_radiance'
  | 'void_arcane'
  | 'leaf_breeze'
  | 'gear_steam'
  | 'sakura_petal'
  | 'ocean_bubble'
  | 'blood_pulse'
  | 'prism_aura'
  | 'forge_gleam';

export type CustomFrameCategory =
  | 'elemental'
  | 'celestial'
  | 'sombrio'
  | 'realeza'
  | 'aventura';

export interface CustomFrameSpriteDef {
  id: CustomFrameId;
  index: number;
  name: string;
  description: string;
  sheetIndex: 0 | 1 | 2 | 3 | 4 | 5;
  rect: SpriteRect;
  innerRel: InnerWindowRel;
  effect: CustomFrameEffectType;
  effectLabel: string;
  category: CustomFrameCategory;
  rarity: TitleRarity;
  glowRgb: string;
  sheenRgb: string;
  accentColor: string;
  coinPrice: number;
}

function r(sx: number, sy: number, sw: number, sh: number): SpriteRect {
  return { sx, sy, sw, sh };
}

function w(ix: number, iy: number, iw: number, ih: number): InnerWindowRel {
  return { ix, iy, iw, ih };
}

/**
 * All 40 custom illustrated RPG avatar frames from the 4 user-uploaded RGBA sprite sheets,
 * each with exact pixel-measured bounding boxes, transparent inner avatar apertures,
 * and characteristic-driven subtle animated effects.
 */
export const CUSTOM_FRAME_LIST: readonly CustomFrameSpriteDef[] = [
  // ===================== SHEET 0 (1797433154263_ed56c378.png) =====================
  {
    id: 'cf_dragao_fogo',
    index: 0,
    name: 'Dragão de Fogo',
    description: 'Escamas flamejantes, chifres sombrios e rubis incandescentes.',
    sheetIndex: 0,
    rect: r(508, 80, 253, 261),
    innerRel: w(0.209, 0.307, 0.581, 0.448),
    effect: 'ember_flame',
    effectLabel: 'Brasas Dracônicas',
    category: 'elemental',
    rarity: 'legendary',
    glowRgb: '239, 68, 68',
    sheenRgb: '254, 215, 170',
    accentColor: '#ef4444',
    coinPrice: 280,
  },
  {
    id: 'cf_gelo_cristal',
    index: 1,
    name: 'Gelo Cristalino',
    description: 'Estalactites de cristal ártico com brilho gélido.',
    sheetIndex: 0,
    rect: r(934, 85, 263, 256),
    innerRel: w(0.221, 0.277, 0.559, 0.492),
    effect: 'frost_crystal',
    effectLabel: 'Flocos Glaciais',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '125, 211, 252',
    sheenRgb: '240, 249, 255',
    accentColor: '#7dd3fc',
    coinPrice: 200,
  },
  {
    id: 'cf_relogio_vapor',
    index: 2,
    name: 'Engrenagem Cronos',
    description: 'Mecanismo de bronze com relógio antigo e núcleo âmbar.',
    sheetIndex: 0,
    rect: r(508, 398, 251, 243),
    innerRel: w(0.199, 0.198, 0.606, 0.576),
    effect: 'gear_steam',
    effectLabel: 'Vapor de Bronze',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '245, 158, 11',
    sheenRgb: '254, 243, 199',
    accentColor: '#f59e0b',
    coinPrice: 210,
  },
  {
    id: 'cf_noite_estelar',
    index: 3,
    name: 'Noite Estelar',
    description: 'Céu noturno dourado com luas crescentes e estrelas cintilantes.',
    sheetIndex: 0,
    rect: r(946, 398, 238, 243),
    innerRel: w(0.193, 0.259, 0.618, 0.523),
    effect: 'astral_stars',
    effectLabel: 'Brilho Estelar',
    category: 'celestial',
    rarity: 'epic',
    glowRgb: '167, 139, 250',
    sheenRgb: '254, 249, 195',
    accentColor: '#a78bfa',
    coinPrice: 220,
  },
  {
    id: 'cf_raiz_floresta',
    index: 4,
    name: 'Raiz da Floresta',
    description: 'Galhos ancestrais entrelaçados com folhas e gemas esmeralda.',
    sheetIndex: 0,
    rect: r(504, 707, 257, 243),
    innerRel: w(0.214, 0.218, 0.564, 0.539),
    effect: 'leaf_breeze',
    effectLabel: 'Brisa das Folhas',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '34, 197, 94',
    sheenRgb: '220, 252, 231',
    accentColor: '#22c55e',
    coinPrice: 140,
  },
  {
    id: 'cf_abismo_kraken',
    index: 5,
    name: 'Abismo Marinho',
    description: 'Tentáculos do Kraken, pérola abissal e concha marinha.',
    sheetIndex: 0,
    rect: r(931, 707, 266, 251),
    innerRel: w(0.256, 0.247, 0.508, 0.526),
    effect: 'ocean_bubble',
    effectLabel: 'Bolhas do Abismo',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '20, 184, 166',
    sheenRgb: '204, 251, 241',
    accentColor: '#14b8a6',
    coinPrice: 230,
  },
  {
    id: 'cf_ciber_neon',
    index: 6,
    name: 'Ciber Pulso',
    description: 'Blindagem tática com circuitos luminosos e prismas ciano.',
    sheetIndex: 0,
    rect: r(521, 1020, 227, 224),
    innerRel: w(0.198, 0.205, 0.604, 0.58),
    effect: 'lightning_arc',
    effectLabel: 'Pulso Cibernético',
    category: 'aventura',
    rarity: 'epic',
    glowRgb: '6, 182, 212',
    sheenRgb: '207, 250, 254',
    accentColor: '#06b6d4',
    coinPrice: 210,
  },
  {
    id: 'cf_anjo_divino',
    index: 7,
    name: 'Serafim Sagrado',
    description: 'Asas angelicais em marfim e ouro sob auréola celestial.',
    sheetIndex: 0,
    rect: r(906, 1007, 318, 256),
    innerRel: w(0.264, 0.34, 0.475, 0.438),
    effect: 'gold_radiance',
    effectLabel: 'Auréola Divina',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 400,
  },
  {
    id: 'cf_morcego_rubi',
    index: 8,
    name: 'Conde Sombrio',
    description: 'Armação gótica carmesim com asas de morcego e rubis.',
    sheetIndex: 0,
    rect: r(483, 1311, 303, 255),
    innerRel: w(0.267, 0.267, 0.462, 0.451),
    effect: 'blood_pulse',
    effectLabel: 'Pulso Carmesim',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '225, 29, 72',
    sheenRgb: '254, 205, 211',
    accentColor: '#e11d48',
    coinPrice: 300,
  },
  {
    id: 'cf_farao_escaravelho',
    index: 9,
    name: 'Faraó Real',
    description: 'Ouro egípcio, lápis-lazúli e escaravelho sagrado alado.',
    sheetIndex: 0,
    rect: r(903, 1311, 325, 258),
    innerRel: w(0.283, 0.314, 0.437, 0.492),
    effect: 'gold_radiance',
    effectLabel: 'Brilho do Faraó',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 243, 199',
    accentColor: '#eab308',
    coinPrice: 310,
  },

  // ===================== SHEET 1 (1797433234235_f2b977af.png) =====================
  {
    id: 'cf_ferro_rebitado',
    index: 10,
    name: 'Ferro Forjado',
    description: 'Aço rebitado com cantoneiras de bronze polido.',
    sheetIndex: 1,
    rect: r(526, 98, 217, 225),
    innerRel: w(0.152, 0.227, 0.696, 0.631),
    effect: 'forge_gleam',
    effectLabel: 'Aço Forjado',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '148, 163, 184',
    sheenRgb: '241, 245, 249',
    accentColor: '#94a3b8',
    coinPrice: 0,
  },
  {
    id: 'cf_prisma_alado',
    index: 11,
    name: 'Prisma Alado',
    description: 'Asas opalescentes iridescentes com gemas de cristal prismático.',
    sheetIndex: 1,
    rect: r(902, 93, 327, 243),
    innerRel: w(0.275, 0.272, 0.45, 0.494),
    effect: 'prism_aura',
    effectLabel: 'Reflexo Prismático',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '192, 132, 252',
    sheenRgb: '255, 255, 255',
    accentColor: '#c084fc',
    coinPrice: 420,
  },
  {
    id: 'cf_couro_escudo',
    index: 12,
    name: 'Couro Veterano',
    description: 'Couro costurado à mão com rebites e escudo de latão.',
    sheetIndex: 1,
    rect: r(524, 403, 221, 227),
    innerRel: w(0.158, 0.229, 0.683, 0.617),
    effect: 'forge_gleam',
    effectLabel: 'Couro Clássico',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '180, 83, 9',
    sheenRgb: '254, 243, 199',
    accentColor: '#b45309',
    coinPrice: 0,
  },
  {
    id: 'cf_fenix_solar',
    index: 13,
    name: 'Fênix Solar',
    description: 'Asas flamejantes em ouro e rubi coroadas pelo sol ardente.',
    sheetIndex: 1,
    rect: r(899, 398, 333, 249),
    innerRel: w(0.276, 0.333, 0.447, 0.43),
    effect: 'ember_flame',
    effectLabel: 'Chamas da Fênix',
    category: 'elemental',
    rarity: 'mythic',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 240, 138',
    accentColor: '#f97316',
    coinPrice: 410,
  },
  {
    id: 'cf_aco_safira',
    index: 14,
    name: 'Aço Safira',
    description: 'Prata biselada com cravações de safira azul.',
    sheetIndex: 1,
    rect: r(526, 710, 217, 231),
    innerRel: w(0.147, 0.199, 0.705, 0.597),
    effect: 'frost_crystal',
    effectLabel: 'Brilho de Aço',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 110,
  },
  {
    id: 'cf_guardiao_elfico',
    index: 15,
    name: 'Guardião Élfico',
    description: 'Troncos dourados com asas folhosas de esmeralda luminosa.',
    sheetIndex: 1,
    rect: r(897, 706, 337, 250),
    innerRel: w(0.303, 0.296, 0.398, 0.468),
    effect: 'leaf_breeze',
    effectLabel: 'Aura Élfica',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '16, 185, 129',
    sheenRgb: '209, 250, 229',
    accentColor: '#10b981',
    coinPrice: 320,
  },
  {
    id: 'cf_cobre_real',
    index: 16,
    name: 'Cobre Antigo',
    description: 'Moldura de cobre martelado com gema âmbar lapidada.',
    sheetIndex: 1,
    rect: r(525, 1017, 219, 222),
    innerRel: w(0.151, 0.203, 0.699, 0.649),
    effect: 'forge_gleam',
    effectLabel: 'Brilho de Cobre',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 215, 170',
    accentColor: '#d97706',
    coinPrice: 0,
  },
  {
    id: 'cf_cometa_galaxia',
    index: 17,
    name: 'Cometa Cósmico',
    description: 'Faixa de nebulosa giratória com cometa dourado e ametistas.',
    sheetIndex: 1,
    rect: r(930, 1017, 269, 250),
    innerRel: w(0.245, 0.28, 0.513, 0.496),
    effect: 'astral_stars',
    effectLabel: 'Rastro Cósmico',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '139, 92, 246',
    sheenRgb: '245, 243, 255',
    accentColor: '#8b5cf6',
    coinPrice: 390,
  },
  {
    id: 'cf_galhos_vivos',
    index: 18,
    name: 'Galhos Vivos',
    description: 'Ramos silvestres brotando folhas frescas e esmeralda.',
    sheetIndex: 1,
    rect: r(515, 1319, 238, 233),
    innerRel: w(0.172, 0.202, 0.66, 0.635),
    effect: 'leaf_breeze',
    effectLabel: 'Vaga-lumes da Mata',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '74, 222, 128',
    sheenRgb: '220, 252, 231',
    accentColor: '#4ade80',
    coinPrice: 120,
  },
  {
    id: 'cf_dragao_imperador',
    index: 19,
    name: 'Dragão Imperial',
    description: 'Dragões gêmeos dourados coroados sobre safira real.',
    sheetIndex: 1,
    rect: r(896, 1319, 340, 251),
    innerRel: w(0.279, 0.291, 0.441, 0.49),
    effect: 'gold_radiance',
    effectLabel: 'Coroa Dracônica',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 440,
  },

  // ===================== SHEET 2 (1797433336992_583cc930.png) =====================
  {
    id: 'cf_ossos_tribais',
    index: 20,
    name: 'Presa Ancestral',
    description: 'Ossos talhados e presas atadas com couro de caçador.',
    sheetIndex: 2,
    rect: r(521, 103, 227, 226),
    innerRel: w(0.15, 0.15, 0.696, 0.699),
    effect: 'forge_gleam',
    effectLabel: 'Relíquia Tribal',
    category: 'sombrio',
    rarity: 'rare',
    glowRgb: '214, 211, 209',
    sheenRgb: '250, 250, 249',
    accentColor: '#a8a29e',
    coinPrice: 120,
  },
  {
    id: 'cf_raposa_outono',
    index: 21,
    name: 'Raposa do Outono',
    description: 'Raposa dourada cercada por folhas de bordo e lanternas.',
    sheetIndex: 2,
    rect: r(930, 85, 271, 252),
    innerRel: w(0.255, 0.302, 0.502, 0.532),
    effect: 'sakura_petal',
    effectLabel: 'Folhas de Outono',
    category: 'celestial',
    rarity: 'legendary',
    glowRgb: '249, 115, 22',
    sheenRgb: '254, 243, 199',
    accentColor: '#f97316',
    coinPrice: 310,
  },
  {
    id: 'cf_basalto_magma',
    index: 22,
    name: 'Basalto Vulcânico',
    description: 'Rocha negra rachada com fissuras de lava incandescente.',
    sheetIndex: 2,
    rect: r(524, 412, 220, 218),
    innerRel: w(0.15, 0.156, 0.7, 0.688),
    effect: 'ember_flame',
    effectLabel: 'Veias de Magma',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '234, 88, 12',
    sheenRgb: '254, 215, 170',
    accentColor: '#ea580c',
    coinPrice: 150,
  },
  {
    id: 'cf_cristal_ametista',
    index: 23,
    name: 'Cristal Ametista',
    description: 'Agrupamentos de cristais violetas brotando da rocha arcana.',
    sheetIndex: 2,
    rect: r(937, 398, 255, 243),
    innerRel: w(0.208, 0.284, 0.576, 0.56),
    effect: 'void_arcane',
    effectLabel: 'Cintilação Ametista',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '192, 132, 252',
    sheenRgb: '243, 232, 255',
    accentColor: '#c084fc',
    coinPrice: 240,
  },
  {
    id: 'cf_jade_sereno',
    index: 24,
    name: 'Jade Sereno',
    description: 'Jade translúcido polido com detalhes em ouro delicado.',
    sheetIndex: 2,
    rect: r(527, 711, 214, 219),
    innerRel: w(0.14, 0.205, 0.72, 0.662),
    effect: 'leaf_breeze',
    effectLabel: 'Brilho de Jade',
    category: 'realeza',
    rarity: 'rare',
    glowRgb: '52, 211, 153',
    sheenRgb: '209, 250, 229',
    accentColor: '#34d399',
    coinPrice: 140,
  },
  {
    id: 'cf_ampulheta_ouro',
    index: 25,
    name: 'Ampulheta do Tempo',
    description: 'Relógio dourado e ampulhetas gêmeas de areia arcana.',
    sheetIndex: 2,
    rect: r(939, 703, 253, 255),
    innerRel: w(0.221, 0.318, 0.561, 0.475),
    effect: 'gear_steam',
    effectLabel: 'Areia do Tempo',
    category: 'aventura',
    rarity: 'legendary',
    glowRgb: '234, 179, 8',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 290,
  },
  {
    id: 'cf_pedra_areia',
    index: 26,
    name: 'Pedra das Dunas',
    description: 'Blocos de arenito esculpido com pinos metálicos.',
    sheetIndex: 2,
    rect: r(525, 1014, 219, 225),
    innerRel: w(0.151, 0.209, 0.699, 0.644),
    effect: 'forge_gleam',
    effectLabel: 'Areia Antiga',
    category: 'aventura',
    rarity: 'common',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 243, 199',
    accentColor: '#d97706',
    coinPrice: 0,
  },
  {
    id: 'cf_dragao_sombrio',
    index: 27,
    name: 'Dragão das Sombras',
    description: 'Dragões gêmeos de obsidiana com asas púrpura do abismo.',
    sheetIndex: 2,
    rect: r(898, 1014, 336, 249),
    innerRel: w(0.298, 0.313, 0.405, 0.466),
    effect: 'void_arcane',
    effectLabel: 'Chama do Vazio',
    category: 'sombrio',
    rarity: 'mythic',
    glowRgb: '147, 51, 234',
    sheenRgb: '233, 213, 255',
    accentColor: '#9333ea',
    coinPrice: 430,
  },
  {
    id: 'cf_correntes_ferro',
    index: 28,
    name: 'Correntes de Ferro',
    description: 'Elos pesados de ferro escuro com cravos forjados.',
    sheetIndex: 2,
    rect: r(523, 1326, 222, 220),
    innerRel: w(0.171, 0.168, 0.658, 0.664),
    effect: 'forge_gleam',
    effectLabel: 'Aço Sombrio',
    category: 'sombrio',
    rarity: 'rare',
    glowRgb: '148, 163, 184',
    sheenRgb: '226, 232, 240',
    accentColor: '#64748b',
    coinPrice: 130,
  },
  {
    id: 'cf_lua_perolas',
    index: 29,
    name: 'Lua de Pérolas',
    description: 'Asas prateadas celestiais, fios de pérolas e lua crescente.',
    sheetIndex: 2,
    rect: r(903, 1323, 325, 250),
    innerRel: w(0.286, 0.308, 0.431, 0.472),
    effect: 'astral_stars',
    effectLabel: 'Brilho Lunar',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '147, 197, 253',
    sheenRgb: '240, 249, 255',
    accentColor: '#93c5fd',
    coinPrice: 410,
  },

  // ===================== SHEET 3 (1797433417681_18f399ec.png) =====================
  {
    id: 'cf_ferro_bronze',
    index: 30,
    name: 'Guarda de Ferro',
    description: 'Moldura de aço escuro com cantos de bronze nobre.',
    sheetIndex: 3,
    rect: r(526, 98, 216, 225),
    innerRel: w(0.153, 0.222, 0.699, 0.631),
    effect: 'forge_gleam',
    effectLabel: 'Metal Polido',
    category: 'realeza',
    rarity: 'rare',
    glowRgb: '217, 119, 6',
    sheenRgb: '241, 245, 249',
    accentColor: '#d97706',
    coinPrice: 100,
  },
  {
    id: 'cf_constelacao_ouro',
    index: 31,
    name: 'Três Luas',
    description: 'Filigrana dourada com luas crescentes e safira estelar.',
    sheetIndex: 3,
    rect: r(936, 91, 259, 243),
    innerRel: w(0.232, 0.235, 0.541, 0.547),
    effect: 'astral_stars',
    effectLabel: 'Órbita Lunar',
    category: 'celestial',
    rarity: 'epic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#eab308',
    coinPrice: 230,
  },
  {
    id: 'cf_bambu_zen',
    index: 32,
    name: 'Bambu Zen',
    description: 'Hastes de bambu amarradas com brotos verdes serenos.',
    sheetIndex: 3,
    rect: r(515, 397, 238, 243),
    innerRel: w(0.172, 0.193, 0.655, 0.634),
    effect: 'leaf_breeze',
    effectLabel: 'Brisa de Bambu',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '132, 204, 22',
    sheenRgb: '236, 252, 203',
    accentColor: '#84cc16',
    coinPrice: 120,
  },
  {
    id: 'cf_onda_perola',
    index: 33,
    name: 'Ondas do Oceano',
    description: 'Ondas turquesa em espiral com pérolas e concha dourada.',
    sheetIndex: 3,
    rect: r(931, 397, 269, 250),
    innerRel: w(0.242, 0.28, 0.517, 0.496),
    effect: 'ocean_bubble',
    effectLabel: 'Espuma Marinha',
    category: 'elemental',
    rarity: 'epic',
    glowRgb: '34, 211, 238',
    sheenRgb: '207, 250, 254',
    accentColor: '#22d3ee',
    coinPrice: 240,
  },
  {
    id: 'cf_platina_gelo',
    index: 34,
    name: 'Escudo Glacial',
    description: 'Ligas de platina gelada com cristal glacial ao topo.',
    sheetIndex: 3,
    rect: r(526, 710, 217, 223),
    innerRel: w(0.147, 0.197, 0.705, 0.655),
    effect: 'frost_crystal',
    effectLabel: 'Reflexo Ártico',
    category: 'elemental',
    rarity: 'rare',
    glowRgb: '125, 211, 252',
    sheenRgb: '240, 249, 255',
    accentColor: '#7dd3fc',
    coinPrice: 130,
  },
  {
    id: 'cf_meca_cristal',
    index: 35,
    name: 'Asas Quânticas',
    description: 'Engrenagens de latão com asas de cristal energético ciano.',
    sheetIndex: 3,
    rect: r(898, 704, 336, 252),
    innerRel: w(0.298, 0.294, 0.402, 0.468),
    effect: 'lightning_arc',
    effectLabel: 'Asas de Energia',
    category: 'aventura',
    rarity: 'legendary',
    glowRgb: '56, 189, 248',
    sheenRgb: '207, 250, 254',
    accentColor: '#38bdf8',
    coinPrice: 340,
  },
  {
    id: 'cf_madeira_nobre',
    index: 36,
    name: 'Madeira Nobre',
    description: 'Madeira entalhada com acabamento envernizado clássico.',
    sheetIndex: 3,
    rect: r(526, 1023, 217, 216),
    innerRel: w(0.147, 0.153, 0.705, 0.694),
    effect: 'forge_gleam',
    effectLabel: 'Verniz Real',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '194, 65, 12',
    sheenRgb: '254, 215, 170',
    accentColor: '#c2410c',
    coinPrice: 90,
  },
  {
    id: 'cf_rosa_espinhos',
    index: 37,
    name: 'Rosa Sombria',
    description: 'Espinhos negros com rosas carmesim e fragmentos violeta.',
    sheetIndex: 3,
    rect: r(939, 1023, 253, 242),
    innerRel: w(0.249, 0.248, 0.538, 0.525),
    effect: 'sakura_petal',
    effectLabel: 'Pétalas Escarlates',
    category: 'sombrio',
    rarity: 'epic',
    glowRgb: '244, 63, 94',
    sheenRgb: '255, 228, 230',
    accentColor: '#f43f5e',
    coinPrice: 250,
  },
  {
    id: 'cf_corda_ancora',
    index: 38,
    name: 'Âncora Pirata',
    description: 'Corda náutica trançada coroada por âncora de bronze.',
    sheetIndex: 3,
    rect: r(527, 1314, 214, 227),
    innerRel: w(0.117, 0.295, 0.762, 0.59),
    effect: 'ocean_bubble',
    effectLabel: 'Brisa dos Mares',
    category: 'aventura',
    rarity: 'rare',
    glowRgb: '217, 119, 6',
    sheenRgb: '254, 243, 199',
    accentColor: '#d97706',
    coinPrice: 120,
  },
  {
    id: 'cf_valquiria_ouro',
    index: 39,
    name: 'Valquíria Dourada',
    description: 'Grandes asas douradas e estrela de safira triunfal.',
    sheetIndex: 3,
    rect: r(899, 1314, 334, 260),
    innerRel: w(0.302, 0.373, 0.392, 0.388),
    effect: 'gold_radiance',
    effectLabel: 'Asas da Glória',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 420,
  },
  // ==================== SHEET 4 (5 NOVAS MOLDURAS) ====================
  {
    id: 'cf_tempestade_trovao',
    index: 40,
    name: 'Tempestade Elétrica',
    description: 'Armadura de cobalto envolta por nuvens carregadas e raios de safira.',
    sheetIndex: 4,
    rect: r(61, 46, 338, 331),
    innerRel: w(0.219, 0.211, 0.565, 0.58),
    effect: 'lightning_arc',
    effectLabel: 'Descarga Elétrica',
    category: 'elemental',
    rarity: 'mythic',
    glowRgb: '56, 189, 248',
    sheenRgb: '224, 242, 254',
    accentColor: '#38bdf8',
    coinPrice: 440,
  },
  {
    id: 'cf_eclipse_astral',
    index: 41,
    name: 'Eclipse Astral',
    description: 'Arco celestial coroado pelo eclipse solar dourado e luas crescentes.',
    sheetIndex: 4,
    rect: r(486, 28, 375, 347),
    innerRel: w(0.248, 0.259, 0.501, 0.548),
    effect: 'astral_stars',
    effectLabel: 'Coroa do Eclipse',
    category: 'celestial',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '233, 213, 255',
    accentColor: '#eab308',
    coinPrice: 460,
  },
  {
    id: 'cf_ceifador_espectral',
    index: 42,
    name: 'Ceifador Espectral',
    description: 'Ferro sombrio flanqueado por lâminas gêmeas espectrais e selo da caveira.',
    sheetIndex: 4,
    rect: r(26, 440, 409, 338),
    innerRel: w(0.267, 0.234, 0.467, 0.568),
    effect: 'void_arcane',
    effectLabel: 'Foice Abissal',
    category: 'sombrio',
    rarity: 'legendary',
    glowRgb: '168, 85, 247',
    sheenRgb: '103, 232, 249',
    accentColor: '#a855f7',
    coinPrice: 360,
  },
  {
    id: 'cf_coroa_imperial',
    index: 43,
    name: 'Coroa Imperial',
    description: 'Ouro barroco 24k com asas esculpidas, coroa real e rubis lapidados.',
    sheetIndex: 4,
    rect: r(480, 411, 387, 367),
    innerRel: w(0.251, 0.324, 0.499, 0.523),
    effect: 'gold_radiance',
    effectLabel: 'Majestade Real',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 240, 138',
    accentColor: '#f59e0b',
    coinPrice: 480,
  },
  {
    id: 'cf_sakura_katana',
    index: 44,
    name: 'Sakura da Katana',
    description: 'Laca carmesim e aço samurai adornados com cerejeiras em flor e katana dourada.',
    sheetIndex: 4,
    rect: r(270, 825, 354, 339),
    innerRel: w(0.237, 0.239, 0.534, 0.558),
    effect: 'sakura_petal',
    effectLabel: 'Pétalas da Lâmina',
    category: 'aventura',
    rarity: 'legendary',
    glowRgb: '244, 114, 182',
    sheenRgb: '253, 230, 138',
    accentColor: '#f472b6',
    coinPrice: 340,
  },
  {
    id: 'cf_pioneiro_2026',
    index: 45,
    name: 'Pioneiro 2026',
    description: 'Edição exclusiva de 2026 em ouro imperial alado com selo comemorativo 2026.',
    sheetIndex: 4,
    rect: r(480, 411, 387, 367),
    innerRel: w(0.251, 0.324, 0.499, 0.523),
    effect: 'gold_radiance',
    effectLabel: 'Selo Pioneiro 2026',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 0,
  },
  // ===================== EDIÇÃO TOP GLOBAL 1, 2, 3 =====================
  {
    id: 'cf_top1_global',
    index: 46,
    name: 'Top 1 Global',
    description: 'Moldura suprema do 1º lugar do Ranking Global em ouro imperial, asas celestiais, diamantes e rubis.',
    sheetIndex: 5,
    rect: r(20, 38, 420, 384),
    innerRel: w(0.256, 0.323, 0.488, 0.546),
    effect: 'gold_radiance',
    effectLabel: 'Glória Suprema Top 1',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '250, 204, 21',
    sheenRgb: '254, 249, 195',
    accentColor: '#facc15',
    coinPrice: 0,
  },
  {
    id: 'cf_top2_global',
    index: 47,
    name: 'Top 2 Global',
    description: 'Moldura exclusiva do 2º lugar do Ranking Global em platina cristalina, asas prateadas e safira.',
    sheetIndex: 5,
    rect: r(480, 62, 420, 337),
    innerRel: w(0.288, 0.298, 0.423, 0.525),
    effect: 'frost_crystal',
    effectLabel: 'Aura Platina Top 2',
    category: 'realeza',
    rarity: 'mythic',
    glowRgb: '125, 211, 252',
    sheenRgb: '240, 249, 255',
    accentColor: '#7dd3fc',
    coinPrice: 0,
  },
  {
    id: 'cf_top3_global',
    index: 48,
    name: 'Top 3 Global',
    description: 'Moldura exclusiva do 3º lugar do Ranking Global em bronze forjado, asas douradas e topázio flamejante.',
    sheetIndex: 5,
    rect: r(250, 508, 420, 365),
    innerRel: w(0.272, 0.274, 0.456, 0.528),
    effect: 'ember_flame',
    effectLabel: 'Chama Bronze Top 3',
    category: 'realeza',
    rarity: 'legendary',
    glowRgb: '251, 146, 60',
    sheenRgb: '254, 215, 170',
    accentColor: '#fb923c',
    coinPrice: 0,
  },
] as const;

export const CUSTOM_FRAME_MAP: Record<CustomFrameId, CustomFrameSpriteDef> =
  CUSTOM_FRAME_LIST.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<CustomFrameId, CustomFrameSpriteDef>);

export const STARTER_FREE_CUSTOM_FRAMES: CustomFrameId[] = CUSTOM_FRAME_LIST.filter(
  (f) => f.coinPrice === 0
).map((f) => f.id);

export function getCustomFrameById(
  id: ProfileFrameId | string | undefined | null
): CustomFrameSpriteDef | null {
  if (!id) return null;
  return (CUSTOM_FRAME_MAP as Record<string, CustomFrameSpriteDef | undefined>)[id] ?? null;
}

// --- Lazy Per-Sheet Image Loader ---
const frameSheetImages: Array<HTMLImageElement | null> = Array.from(
  { length: CUSTOM_FRAME_SHEETS.length },
  () => null
);
const frameSheetLoaded: boolean[] = Array.from(
  { length: CUSTOM_FRAME_SHEETS.length },
  () => false
);
const frameSheetListeners: Array<Set<() => void>> = Array.from(
  { length: CUSTOM_FRAME_SHEETS.length },
  () => new Set()
);

export function ensureCustomFrameSheetLoaded(sheetIndex: number): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!frameSheetImages[sheetIndex]) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      frameSheetLoaded[sheetIndex] = true;
      for (const cb of frameSheetListeners[sheetIndex]) cb();
    };
    img.src = CUSTOM_FRAME_SHEETS[sheetIndex];
    frameSheetImages[sheetIndex] = img;
  }
  return frameSheetLoaded[sheetIndex] ? frameSheetImages[sheetIndex] : null;
}

export function onCustomFrameSheetReady(sheetIndex: number, cb: () => void): () => void {
  if (frameSheetLoaded[sheetIndex]) {
    cb();
  } else {
    ensureCustomFrameSheetLoaded(sheetIndex);
  }
  frameSheetListeners[sheetIndex].add(cb);
  return () => {
    frameSheetListeners[sheetIndex].delete(cb);
  };
}

// Shared scratch canvas for silhouette-clipped metallic/prismatic luster sweeps
let cfScratchCanvas: HTMLCanvasElement | null = null;
let cfScratchCtx: CanvasRenderingContext2D | null = null;

function getScratch(wPx: number, hPx: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!cfScratchCanvas) {
    cfScratchCanvas = document.createElement('canvas');
    cfScratchCtx = cfScratchCanvas.getContext('2d');
  }
  if (!cfScratchCtx) return null;
  const cw = Math.max(8, Math.ceil(wPx));
  const ch = Math.max(8, Math.ceil(hPx));
  if (cfScratchCanvas.width !== cw || cfScratchCanvas.height !== ch) {
    cfScratchCanvas.width = cw;
    cfScratchCanvas.height = ch;
  } else {
    cfScratchCtx.clearRect(0, 0, cw, ch);
  }
  return { canvas: cfScratchCanvas, ctx: cfScratchCtx };
}

const WINGED_FRAME_IDS = new Set<CustomFrameId>([
  'cf_anjo_divino',
  'cf_fenix_solar',
  'cf_prisma_alado',
  'cf_guardiao_elfico',
  'cf_morcego_rubi',
  'cf_farao_escaravelho',
  'cf_dragao_imperador',
  'cf_dragao_sombrio',
  'cf_lua_perolas',
  'cf_meca_cristal',
  'cf_valquiria_ouro',
  'cf_ceifador_espectral',
  'cf_coroa_imperial',
  'cf_pioneiro_2026',
  'cf_top1_global',
  'cf_top2_global',
  'cf_top3_global',
]);

const AQUATIC_FRAME_IDS = new Set<CustomFrameId>([
  'cf_abismo_kraken',
  'cf_onda_perola',
  'cf_corda_ancora',
]);

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
  rot = 0
): void {
  if (alpha <= 0.03 || radius < 1.0) return;
  ctx.save();
  ctx.translate(x, y);
  if (rot !== 0) ctx.rotate(rot);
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

function drawMiniSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  rot: number
): void {
  if (alpha <= 0.03 || radius < 1.2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(0.85, radius * 0.24);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * radius;
    const dy = Math.sin(a) * radius;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMiniGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  rot: number
): void {
  if (alpha <= 0.03 || radius < 1.8) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(253, 230, 138, ${alpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(1, radius * 0.28);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.65, Math.sin(a) * radius * 0.65);
    ctx.lineTo(Math.cos(a) * radius * 1.12, Math.sin(a) * radius * 1.12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSoftMote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  coreColor: string,
  glowRgb: string,
  alpha: number
): void {
  if (alpha <= 0.03 || radius < 0.8) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.2);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.45, `rgba(${glowRgb}, ${(alpha * 0.52).toFixed(3)})`);
  g.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Helper to trace a smooth rounded-rectangle perimeter point for t in [0..1)
 */
function samplePerimeterPoint(
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  u: number
): { x: number; y: number } {
  const p = ((u % 1) + 1) % 1;
  const seg = p * 4;
  if (seg < 1) {
    return { x: cx - halfW + seg * 2 * halfW, y: cy - halfH };
  }
  if (seg < 2) {
    return { x: cx + halfW, y: cy - halfH + (seg - 1) * 2 * halfH };
  }
  if (seg < 3) {
    return { x: cx + halfW - (seg - 2) * 2 * halfW, y: cy + halfH };
  }
  return { x: cx - halfW, y: cy + halfH - (seg - 3) * 2 * halfH };
}

/**
 * Draws perimeter-localized fluid characteristic effects tailored to each frame's theme,
 * keeping the player's avatar inside the aperture completely unobstructed.
 */
function drawFrameCharacteristicEffect(
  ctx: CanvasRenderingContext2D,
  def: CustomFrameSpriteDef,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number,
  t: number
): void {
  const seed = def.index * 1.73 + 0.5;
  const left = cx - drawW * 0.5;
  const top = cy - drawH * 0.5;
  const s = Math.min(drawW, drawH);

  ctx.save();

  switch (def.effect) {
    case 'ember_flame': {
      // Soft dancing flame tongues on crest/sides + glowing rising embers with luminous halos
      const flameAnchors: [number, number, number][] = [
        [0, -0.44, 1.0],
        [-0.43, -0.04, 0.78],
        [0.43, -0.04, 0.78],
      ];
      for (let i = 0; i < flameAnchors.length; i++) {
        const [rx, ry, sc] = flameAnchors[i];
        const flicker = 0.72 + 0.28 * Math.sin(t * 7.2 + seed + i * 2.1);
        const sway = Math.sin(t * 5.1 + seed + i * 1.7) * s * 0.028;
        const fx = cx + drawW * rx + sway * 0.4;
        const fy = cy + drawH * ry;
        const fh = Math.max(4, s * 0.13 * sc * flicker);
        const fw = fh * 0.48;
        const grad = ctx.createRadialGradient(fx, fy, 0, fx, fy - fh * 0.4, fh);
        grad.addColorStop(0, `rgba(254, 249, 195, ${(0.72 * flicker).toFixed(3)})`);
        grad.addColorStop(0.48, `rgba(249, 115, 22, ${(0.55 * flicker).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(fx - fw, fy + fh * 0.15);
        ctx.quadraticCurveTo(fx - fw * 0.65, fy - fh * 0.45, fx + sway, fy - fh);
        ctx.quadraticCurveTo(fx + fw * 0.65, fy - fh * 0.45, fx + fw, fy + fh * 0.15);
        ctx.closePath();
        ctx.fill();
      }

      for (let i = 0; i < 7; i++) {
        const p = (t * (0.52 + (i % 3) * 0.14) + seed + i * 0.16) % 1;
        const side = i === 0 ? 0 : i % 2 === 0 ? 1 : -1;
        const ex =
          cx +
          side * drawW * (0.36 + (i > 3 ? 0.1 : 0)) +
          Math.sin(p * 5.2 + i + seed) * s * 0.055;
        const ey = cy + drawH * (side === 0 ? -0.32 : 0.28) - p * drawH * 0.56;
        const alpha = Math.sin(p * Math.PI) * 0.92;
        const rad = Math.max(1.3, s * 0.026) * (1 - p * 0.38);
        drawSoftMote(
          ctx,
          ex,
          ey,
          rad,
          i % 2 === 0 ? '#fef9c3' : '#fdba74',
          def.glowRgb,
          alpha
        );
      }
      break;
    }

    case 'lightning_arc': {
      // Continuously gliding cybernetic plasma pulses along the border + crisp electric micro-arcs
      const halfW = drawW * 0.45;
      const halfH = drawH * 0.44;
      for (let n = 0; n < 2; n++) {
        const headU = (t * 0.42 + seed * 0.1 + n * 0.5) % 1;
        for (let k = 4; k >= 0; k--) {
          const pt = samplePerimeterPoint(cx, cy, halfW, halfH, headU - k * 0.018);
          const frac = 1 - k / 5;
          const rad = Math.max(1.2, s * 0.028 * frac);
          drawSoftMote(ctx, pt.x, pt.y, rad, '#ecfeff', def.glowRgb, frac * 0.85);
        }
      }

      for (let side = -1; side <= 1; side += 2) {
        const cyc = ((t * 1.65 + seed + (side > 0 ? 0.65 : 0)) % 1.8) / 1.8;
        if (cyc < 0.34) {
          const flash = Math.sin((cyc / 0.34) * Math.PI);
          const sx = cx + side * drawW * 0.44;
          const sy = cy - drawH * 0.26;
          const jit = Math.sin(t * 28 + side) * s * 0.02;
          ctx.strokeStyle = `rgba(186, 230, 253, ${(flash * 0.92).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, s * 0.024);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + side * s * 0.065 + jit, sy + drawH * 0.16);
          ctx.lineTo(sx - side * s * 0.025 - jit, sy + drawH * 0.31);
          ctx.lineTo(sx + side * s * 0.06, sy + drawH * 0.48);
          ctx.stroke();
        }
      }
      break;
    }

    case 'frost_crystal': {
      // Drifting 6-point delicate snowflakes + crisp icy corner crystal glints
      for (let i = 0; i < 4; i++) {
        const p = (t * (0.24 + (i % 2) * 0.07) + seed + i * 0.25) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const fx = cx + side * drawW * (0.4 + (i > 1 ? 0.07 : 0)) + Math.sin(p * 4.5 + i) * s * 0.04;
        const fy = top - drawH * 0.04 + p * drawH * 1.06;
        const alpha = Math.sin(p * Math.PI) * 0.88;
        drawMiniSnowflake(ctx, fx, fy, Math.max(2.4, s * 0.048), alpha, t * 1.2 + i);
      }
      const pts: [number, number][] = [
        [-0.38, -0.38],
        [0.38, -0.38],
        [0.38, 0.38],
        [-0.38, 0.38],
      ];
      pts.forEach(([rx, ry], i) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.9 + seed + i * 1.55);
        if (tw > 0.35) {
          const pulse = (tw - 0.35) / 0.65;
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(2.2, s * 0.075 * (0.55 + pulse * 0.45)),
            '#e0f2fe',
            pulse * 0.92,
            t * 0.45
          );
        }
      });
      break;
    }

    case 'astral_stars': {
      // Orbiting luminous comet with fading stardust tail + twinkling constellation stars
      const orbitAng = t * 1.25 + seed;
      const rx = drawW * 0.47;
      const ry = drawH * 0.45;
      for (let k = 5; k >= 0; k--) {
        const a = orbitAng - k * 0.14;
        const px = cx + Math.cos(a) * rx;
        const py = cy + Math.sin(a) * ry;
        const frac = 1 - k / 6;
        if (k === 0) {
          drawSoftMote(ctx, px, py, Math.max(1.8, s * 0.032), '#fef9c3', def.glowRgb, 0.95);
          drawFourPointStar(ctx, px, py, Math.max(2.6, s * 0.072), '#ffffff', 0.95, t * 1.4);
        } else {
          drawSoftMote(ctx, px, py, Math.max(1.0, s * 0.02 * frac), '#e0e7ff', def.glowRgb, frac * 0.65);
        }
      }

      const pts: [number, number][] = [
        [0.0, -0.45],
        [-0.42, -0.28],
        [0.42, 0.28],
        [-0.4, 0.38],
        [0.4, -0.35],
      ];
      pts.forEach(([rxp, ryp], i) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + seed + i * 1.25);
        if (tw > 0.32) {
          const pulse = (tw - 0.32) / 0.68;
          drawFourPointStar(
            ctx,
            cx + drawW * rxp,
            cy + drawH * ryp,
            Math.max(2.0, s * 0.072 * (0.5 + pulse * 0.5)),
            i % 2 === 0 ? '#fef9c3' : '#dbeafe',
            pulse * 0.9
          );
        }
      });
      break;
    }

    case 'gold_radiance': {
      // Radiant halo crown breath + rising golden dust motes + royal diamond star glints
      const haloBreath = 0.5 + 0.5 * Math.sin(t * 2.6 + seed);
      const topGlow = ctx.createRadialGradient(
        cx,
        top + drawH * 0.1,
        0,
        cx,
        top + drawH * 0.1,
        drawW * (0.28 + haloBreath * 0.06)
      );
      topGlow.addColorStop(0, `rgba(254, 249, 195, ${(0.42 + haloBreath * 0.24).toFixed(3)})`);
      topGlow.addColorStop(0.55, `rgba(${def.glowRgb}, ${(0.22 + haloBreath * 0.14).toFixed(3)})`);
      topGlow.addColorStop(1, `rgba(${def.glowRgb}, 0)`);
      ctx.fillStyle = topGlow;
      ctx.beginPath();
      ctx.arc(cx, top + drawH * 0.1, drawW * (0.28 + haloBreath * 0.06), 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const p = (t * (0.34 + (i % 3) * 0.09) + seed + i * 0.18) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const mx = cx + side * drawW * (0.34 + (i % 3) * 0.06) + Math.sin(p * 4 + i) * s * 0.04;
        const my = cy + drawH * 0.3 - p * drawH * 0.72;
        const alpha = Math.sin(p * Math.PI) * 0.9;
        drawSoftMote(ctx, mx, my, Math.max(1.3, s * 0.025), '#fefce8', def.glowRgb, alpha);
      }

      const pts: [number, number, number][] = [
        [0.0, -0.45, 0.0],
        [0.45, -0.15, 1.4],
        [-0.45, -0.15, 2.8],
        [0.0, 0.44, 4.1],
      ];
      for (const [rx, ry, off] of pts) {
        const tw = 0.5 + 0.5 * Math.sin(t * 3.1 + seed + off);
        if (tw > 0.35) {
          const pulse = (tw - 0.35) / 0.65;
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(2.3, s * 0.086 * (0.55 + pulse * 0.45)),
            '#fefce8',
            pulse * 0.94
          );
        }
      }
      break;
    }

    case 'void_arcane': {
      // 3 orbiting arcane violet orbs with fading stardust trails + rising crystal sparks
      for (let i = 0; i < 3; i++) {
        const ang = t * 1.3 + seed + (i * Math.PI * 2) / 3;
        const rx = drawW * 0.47;
        const ry = drawH * 0.45;
        for (let k = 3; k >= 0; k--) {
          const a = ang - k * 0.14;
          const mx = cx + Math.cos(a) * rx;
          const my = cy + Math.sin(a) * ry;
          const frac = 1 - k / 4;
          drawSoftMote(
            ctx,
            mx,
            my,
            Math.max(1.2, s * 0.026 * frac),
            '#f5f3ff',
            def.glowRgb,
            frac * 0.85
          );
          if (k === 0) {
            drawFourPointStar(ctx, mx, my, Math.max(2.1, s * 0.064), `rgb(${def.sheenRgb})`, 0.92, t * 1.6);
          }
        }
      }
      break;
    }

    case 'leaf_breeze': {
      // Glowing emerald fireflies dancing around the vines + gently tumbling leaves
      for (let i = 0; i < 5; i++) {
        const ang = t * (0.95 + (i % 2) * 0.25) + seed + i * 1.25;
        const fx = cx + Math.cos(ang) * drawW * (0.43 + (i % 2) * 0.05);
        const fy = cy + Math.sin(ang * 1.3 + i) * drawH * 0.43;
        const glowPulse = 0.45 + 0.55 * Math.sin(t * 3.8 + i * 1.9);
        drawSoftMote(
          ctx,
          fx,
          fy,
          Math.max(1.4, s * 0.026),
          '#fef9c3',
          def.glowRgb,
          0.9 * glowPulse
        );
      }

      for (let i = 0; i < 3; i++) {
        const p = (t * (0.24 + i * 0.04) + seed + i * 0.33) % 1;
        const lx = left - drawW * 0.04 + p * drawW * 1.08;
        const ly = top + drawH * (i === 1 ? 0.88 : 0.12) + Math.sin(p * Math.PI * 3 + i) * s * 0.07;
        const alpha = Math.sin(p * Math.PI) * 0.88;
        const lr = Math.max(2.0, s * 0.038);
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(Math.sin(t * 2.4 + i) * 0.65 - 0.3);
        ctx.fillStyle = `rgba(${def.glowRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-lr * 1.2, 0);
        ctx.quadraticCurveTo(0, -lr * 0.85, lr * 1.2, 0);
        ctx.quadraticCurveTo(0, lr * 0.85, -lr * 1.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'gear_steam': {
      const isHourglass = def.id === 'cf_ampulheta_ouro';
      if (isHourglass) {
        // Shimmering falling golden sand grains along the hourglass sides + crown glint
        for (let i = 0; i < 6; i++) {
          const p = (t * (0.45 + (i % 2) * 0.12) + seed + i * 0.17) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          const sx = cx + side * drawW * 0.43 + Math.sin(p * 6 + i) * s * 0.02;
          const sy = top + drawH * 0.16 + p * drawH * 0.68;
          const alpha = Math.sin(p * Math.PI) * 0.9;
          drawSoftMote(ctx, sx, sy, Math.max(1.2, s * 0.022), '#fef9c3', def.glowRgb, alpha);
        }
        const tw = 0.5 + 0.5 * Math.sin(t * 3.0 + seed);
        drawFourPointStar(ctx, cx, top + drawH * 0.12, Math.max(2.2, s * 0.075 * (0.6 + tw * 0.4)), '#fef9c3', 0.88 * tw);
      } else {
        // Spinning miniature brass gears on corners + warm rising steam puffs
        drawMiniGear(ctx, cx - drawW * 0.42, cy - drawH * 0.39, Math.max(3.2, s * 0.068), 0.78, t * 1.4);
        drawMiniGear(ctx, cx + drawW * 0.42, cy + drawH * 0.39, Math.max(2.8, s * 0.058), 0.72, -t * 1.7);
        for (let i = 0; i < 5; i++) {
          const p = (t * (0.36 + (i % 2) * 0.1) + seed + i * 0.2) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          const sx = cx + side * drawW * 0.44 + Math.sin(p * 4.5 + i) * s * 0.035;
          const sy = cy + drawH * 0.14 - p * drawH * 0.52;
          const alpha = Math.sin(p * Math.PI) * 0.58;
          const rad = Math.max(1.8, s * (0.032 + p * 0.04));
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
          g.addColorStop(0, `rgba(254, 243, 199, ${alpha.toFixed(3)})`);
          g.addColorStop(1, 'rgba(254, 243, 199, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'sakura_petal': {
      // Gracefully fluttering curved autumn leaves / crimson rose petals drifting down the edges
      for (let i = 0; i < 6; i++) {
        const p = (t * (0.26 + (i % 3) * 0.06) + seed + i * 0.17) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const px =
          cx +
          side * drawW * (0.4 + (i > 2 ? 0.07 : 0)) +
          Math.sin(t * 2.2 + i * 1.3) * s * 0.06;
        const py = top - drawH * 0.04 + p * drawH * 1.08;
        const alpha = Math.sin(p * Math.PI) * 0.92;
        const pr = Math.max(2.1, s * 0.042);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.8 * side + i * 1.4);
        ctx.scale(1, 0.55 + 0.45 * Math.cos(t * 3.1 + i));
        ctx.fillStyle = `rgba(${def.glowRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-pr * 1.15, 0);
        ctx.quadraticCurveTo(0, -pr * 0.9, pr * 1.15, 0);
        ctx.quadraticCurveTo(0, pr * 0.7, -pr * 1.15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'ocean_bubble': {
      // Shimmering translucent pearl bubbles wobbling upward + aquatic turquoise sparkle glints
      for (let i = 0; i < 6; i++) {
        const p = (t * (0.36 + (i % 3) * 0.09) + seed + i * 0.18) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const bx =
          cx +
          side * drawW * (0.4 + (i > 2 ? 0.07 : 0)) +
          Math.sin(p * 6.2 + i * 1.6) * s * 0.038;
        const by = top + drawH * 0.94 - p * drawH * 0.92;
        const alpha = Math.sin(p * Math.PI) * 0.88;
        const br = Math.max(1.8, s * (0.03 + (i % 3) * 0.01));
        ctx.fillStyle = `rgba(${def.glowRgb}, ${(alpha * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.9, s * 0.016);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'blood_pulse': {
      // Gothic crimson heartbeat ruby pulse + rising dark-crimson embers & shadow sparks
      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 3.1 + seed), 3);
      drawSoftMote(ctx, cx, top + drawH * 0.14, Math.max(2.2, s * 0.045 * (0.5 + beat * 0.7)), '#fda4af', def.glowRgb, 0.55 + beat * 0.45);
      if (beat > 0.2) {
        drawFourPointStar(ctx, cx, top + drawH * 0.14, Math.max(2.4, s * 0.085 * beat), '#ffe4e6', beat * 0.95);
        drawFourPointStar(ctx, cx, top + drawH * 0.86, Math.max(2.0, s * 0.072 * beat), '#fda4af', beat * 0.82);
      }
      for (let i = 0; i < 5; i++) {
        const p = (t * (0.4 + (i % 2) * 0.1) + seed + i * 0.2) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const ex = cx + side * drawW * (0.4 + (i > 2 ? 0.07 : 0)) + Math.sin(p * 4.8 + i) * s * 0.04;
        const ey = cy + drawH * 0.3 - p * drawH * 0.65;
        const alpha = Math.sin(p * Math.PI) * 0.88;
        drawSoftMote(ctx, ex, ey, Math.max(1.3, s * 0.025), '#fecdd3', def.glowRgb, alpha);
      }
      break;
    }

    case 'prism_aura': {
      // Orbiting iridescent multi-hue prism starlights + shifting rainbow crystal glints
      const hues = ['#f0abfc', '#7dd3fc', '#fde047', '#86efac'];
      for (let i = 0; i < 3; i++) {
        const ang = t * 1.4 + seed + (i * Math.PI * 2) / 3;
        const ox = cx + Math.cos(ang) * drawW * 0.48;
        const oy = cy + Math.sin(ang) * drawH * 0.44;
        const hue = hues[(i + Math.floor(t * 1.4)) % hues.length];
        const pulse = 0.65 + 0.35 * Math.sin(t * 3.5 + i * 2);
        drawSoftMote(ctx, ox, oy, Math.max(1.5, s * 0.028 * pulse), '#ffffff', def.glowRgb, 0.85 * pulse);
        drawFourPointStar(ctx, ox, oy, Math.max(2.4, s * 0.075 * pulse), hue, 0.95 * pulse, t * 1.6);
      }
      const pts: [number, number][] = [
        [0, -0.45],
        [0.46, -0.22],
        [-0.46, -0.22],
        [0, 0.44],
      ];
      pts.forEach(([rx, ry], i) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 3.2 + seed + i * 1.4);
        if (tw > 0.35) {
          const pulse = (tw - 0.35) / 0.65;
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(2.2, s * 0.076 * (0.6 + pulse * 0.4)),
            hues[i],
            pulse * 0.92
          );
        }
      });
      break;
    }

    case 'forge_gleam': {
      // Warm forged dust sparks drifting softly + alternating beveled corner metallic glints
      for (let i = 0; i < 4; i++) {
        const p = (t * (0.3 + (i % 2) * 0.08) + seed + i * 0.25) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const fx = cx + side * drawW * 0.42 + Math.sin(p * 4 + i) * s * 0.03;
        const fy = cy + drawH * 0.3 - p * drawH * 0.62;
        const alpha = Math.sin(p * Math.PI) * 0.78;
        drawSoftMote(ctx, fx, fy, Math.max(1.2, s * 0.022), '#fffbeb', def.glowRgb, alpha);
      }
      const corners: [number, number][] = [
        [0.39, -0.39],
        [-0.39, 0.39],
      ];
      corners.forEach(([rx, ry], i) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.5 + seed + i * Math.PI);
        if (tw > 0.35) {
          const pulse = (tw - 0.35) / 0.65;
          drawFourPointStar(
            ctx,
            cx + drawW * rx,
            cy + drawH * ry,
            Math.max(2.0, s * 0.07 * (0.55 + pulse * 0.45)),
            '#fffbeb',
            pulse * 0.88
          );
        }
      });
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws any of the 40 custom sculpted avatar frames centered at (cx, cy) with:
 * 1. Characteristic breathing/wing-flex/buoyancy motion (always covering inner aperture snugly)
 * 2. Soft breathing theme-colored rim glow
 * 3. Silhouette-clipped diagonal sheen (metallic or prismatic)
 * 4. Characteristic fluid animated perimeter effect
 */
export function drawCustomFrameSprite(
  ctx: CanvasRenderingContext2D,
  frameId: CustomFrameId,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number,
  options?: { time?: number; subtleEffect?: boolean }
): void {
  const def = CUSTOM_FRAME_MAP[frameId];
  if (!def) return;
  const img = ensureCustomFrameSheetLoaded(def.sheetIndex);
  if (!img) return;

  const { sx, sy, sw, sh } = def.rect;
  const time = options?.time;
  const enableEffect = options?.subtleEffect ?? time !== undefined;
  const animatedNow = Boolean(enableEffect && time !== undefined);
  const phaseSeed = (def.index * 1.49) % 6.28;
  const t = time ?? 0;

  const isWinged = WINGED_FRAME_IDS.has(def.id);
  const isAquatic = AQUATIC_FRAME_IDS.has(def.id);
  const isEnergetic =
    def.effect === 'ember_flame' ||
    def.effect === 'lightning_arc' ||
    def.effect === 'blood_pulse' ||
    def.effect === 'prism_aura';

  const breathSpeed = def.effect === 'blood_pulse' ? 3.1 : isEnergetic ? 2.6 : isWinged ? 2.1 : 1.9;
  const breathWave = animatedNow ? Math.sin(t * breathSpeed + phaseSeed) : 0;
  const breath01 = 0.5 + 0.5 * breathWave;

  // Keep scale >= 1.0 so the inner avatar opening NEVER shows any seam while breathing fluidly!
  const scaleX = animatedNow
    ? 1 + breath01 * (isWinged ? 0.036 : isEnergetic ? 0.026 : 0.02)
    : 1;
  const scaleY = animatedNow
    ? 1 + breath01 * (isWinged ? 0.018 : isEnergetic ? 0.026 : 0.02)
    : 1;
  const tiltRad = animatedNow
    ? Math.sin(t * (isAquatic ? 1.75 : 1.35) + phaseSeed) * (isAquatic ? 0.024 : 0.01)
    : 0;

  const finalW = drawW * scaleX;
  const finalH = drawH * scaleY;

  ctx.save();
  ctx.translate(cx, cy);
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  const left = -finalW / 2;
  const top = -finalH / 2;

  // 1. Crisp sculpted frame sprite with breathing characteristic rim glow
  ctx.save();
  const glowIntensity = animatedNow ? 0.34 + breath01 * 0.32 : 0.32;
  ctx.shadowColor = `rgba(${def.glowRgb}, ${glowIntensity.toFixed(2)})`;
  ctx.shadowBlur = Math.max(5, finalH * (animatedNow ? 0.12 + breath01 * 0.07 : 0.08));
  ctx.shadowOffsetY = Math.max(0.8, finalH * 0.02);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, left, top, finalW, finalH);
  ctx.restore();

  // 2. Silhouette-clipped diagonal sheen sweep (fluid luster tailored to frame material)
  if (animatedNow && drawH >= 28) {
    const cycle =
      def.effect === 'prism_aura'
        ? 2.5
        : def.effect === 'lightning_arc' || def.effect === 'ember_flame'
        ? 2.8
        : 3.1;
    const activeWindow = 0.42;
    const localT = ((t + phaseSeed * 0.45) % cycle) / cycle;
    if (localT < activeWindow) {
      const p = localT / activeWindow;
      const eased = p * p * (3 - 2 * p);
      const scale = Math.min(2, Math.max(1, Math.ceil(120 / Math.max(32, finalH))));
      const swPx = Math.max(24, Math.round(finalW * scale));
      const shPx = Math.max(24, Math.round(finalH * scale));
      const scratch = getScratch(swPx, shPx);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.save();
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, swPx, shPx);

        sctx.globalCompositeOperation = 'source-atop';
        const sweepPos = -0.5 + eased * 2.0;
        const x0 = (sweepPos - 0.32) * swPx;
        const x1 = (sweepPos + 0.32) * swPx;
        const sheenGrad = sctx.createLinearGradient(x0, 0, x1, shPx * 0.85);
        if (def.effect === 'prism_aura') {
          sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sheenGrad.addColorStop(0.28, 'rgba(125,211,252,0.44)');
          sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.58)');
          sheenGrad.addColorStop(0.72, 'rgba(240,171,252,0.46)');
          sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        } else {
          const peak = def.rarity === 'mythic' ? 0.56 : def.rarity === 'legendary' ? 0.5 : 0.42;
          sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sheenGrad.addColorStop(0.4, `rgba(${def.sheenRgb}, ${(peak * 0.72).toFixed(3)})`);
          sheenGrad.addColorStop(0.5, `rgba(255,255,255, ${peak.toFixed(3)})`);
          sheenGrad.addColorStop(0.62, `rgba(${def.sheenRgb}, ${(peak * 0.52).toFixed(3)})`);
          sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        }
        sctx.fillStyle = sheenGrad;
        sctx.fillRect(0, 0, swPx, shPx);
        sctx.restore();

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(scratch.canvas, 0, 0, swPx, shPx, left, top, finalW, finalH);
        ctx.restore();
      }
    }
  }

  // 2.5 Commemorative sculpted 2026 crest medallion for Pioneers of 2026
  if (def.id === 'cf_pioneiro_2026' && finalH >= 28) {
    const plaqueW = finalW * 0.46;
    const plaqueH = Math.max(8, finalH * 0.145);
    const py = finalH * 0.39;
    const rad = plaqueH * 0.44;
    ctx.save();
    ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
    ctx.shadowBlur = Math.max(4, plaqueH * 0.45);
    ctx.shadowOffsetY = 1;

    // Outer royal gold bevel
    const rimGrad = ctx.createLinearGradient(0, py - plaqueH * 0.5, 0, py + plaqueH * 0.5);
    rimGrad.addColorStop(0, '#fef9c3');
    rimGrad.addColorStop(0.45, '#f59e0b');
    rimGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.roundRect(-plaqueW * 0.5, py - plaqueH * 0.5, plaqueW, plaqueH, rad);
    ctx.fill();

    // Inner dark royal ruby-obsidian enamel plate
    const inset = Math.max(1.1, plaqueH * 0.13);
    const plateGrad = ctx.createLinearGradient(0, py - plaqueH * 0.5, 0, py + plaqueH * 0.5);
    plateGrad.addColorStop(0, '#451a03');
    plateGrad.addColorStop(0.5, '#1c0a04');
    plateGrad.addColorStop(1, '#2d0c05');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(
      -plaqueW * 0.5 + inset,
      py - plaqueH * 0.5 + inset,
      plaqueW - inset * 2,
      plaqueH - inset * 2,
      Math.max(2, rad - inset * 0.6)
    );
    ctx.fill();

    // Tiny golden flanking stars on larger avatars
    if (finalH >= 48) {
      const starR = plaqueH * 0.22;
      drawFourPointStar(ctx, -plaqueW * 0.36, py, starR, '#fef08a', 0.95);
      drawFourPointStar(ctx, plaqueW * 0.36, py, starR, '#fef08a', 0.95);
    }

    // Crisp embossed "2026" typography in Cinzel
    ctx.shadowBlur = 0;
    const fontSize = Math.max(6.5, plaqueH * 0.72);
    ctx.font = `900 ${fontSize.toFixed(1)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textGrad = ctx.createLinearGradient(0, py - fontSize * 0.5, 0, py + fontSize * 0.5);
    textGrad.addColorStop(0, '#ffffff');
    textGrad.addColorStop(0.48, '#fef08a');
    textGrad.addColorStop(1, '#f59e0b');
    ctx.lineWidth = Math.max(1.2, fontSize * 0.16);
    ctx.strokeStyle = '#1c0a04';
    ctx.strokeText('2026', 0, py + 0.4);
    ctx.fillStyle = textGrad;
    ctx.fillText('2026', 0, py + 0.4);
    ctx.restore();
  }

  // 2.6 Sculpted embossed TOP 1 / TOP 2 / TOP 3 medallion plaque for Global Podium frames
  if (
    (def.id === 'cf_top1_global' ||
      def.id === 'cf_top2_global' ||
      def.id === 'cf_top3_global') &&
    finalH >= 28
  ) {
    const label =
      def.id === 'cf_top1_global'
        ? 'TOP 1'
        : def.id === 'cf_top2_global'
        ? 'TOP 2'
        : 'TOP 3';
    const palette =
      def.id === 'cf_top1_global'
        ? {
            shadow: 'rgba(250, 204, 21, 0.72)',
            rim: ['#fef9c3', '#f59e0b', '#78350f'],
            plate: ['#580e1b', '#22060c', '#3d0b14'],
            text: ['#ffffff', '#fef08a', '#f59e0b'],
            stroke: '#1c0a04',
            star: '#fef08a',
          }
        : def.id === 'cf_top2_global'
        ? {
            shadow: 'rgba(125, 211, 252, 0.68)',
            rim: ['#f8fafc', '#7dd3fc', '#1e3a5f'],
            plate: ['#0f294a', '#061224', '#0b1e38'],
            text: ['#ffffff', '#e0f2fe', '#7dd3fc'],
            stroke: '#071526',
            star: '#e0f2fe',
          }
        : {
            shadow: 'rgba(251, 146, 60, 0.65)',
            rim: ['#ffedd5', '#d97706', '#5a2407'],
            plate: ['#3d1908', '#1a0a03', '#2d1205'],
            text: ['#fff7ed', '#fdba74', '#ea580c'],
            stroke: '#1c0a04',
            star: '#fdba74',
          };

    const plaqueW = finalW * 0.44;
    const plaqueH = Math.max(8, finalH * 0.145);
    const py = finalH * 0.415;
    const rad = plaqueH * 0.44;
    ctx.save();
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = Math.max(4, plaqueH * 0.45);
    ctx.shadowOffsetY = 1;

    const rimGrad = ctx.createLinearGradient(0, py - plaqueH * 0.5, 0, py + plaqueH * 0.5);
    rimGrad.addColorStop(0, palette.rim[0]!);
    rimGrad.addColorStop(0.45, palette.rim[1]!);
    rimGrad.addColorStop(1, palette.rim[2]!);
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.roundRect(-plaqueW * 0.5, py - plaqueH * 0.5, plaqueW, plaqueH, rad);
    ctx.fill();

    const inset = Math.max(1.1, plaqueH * 0.13);
    const plateGrad = ctx.createLinearGradient(0, py - plaqueH * 0.5, 0, py + plaqueH * 0.5);
    plateGrad.addColorStop(0, palette.plate[0]!);
    plateGrad.addColorStop(0.5, palette.plate[1]!);
    plateGrad.addColorStop(1, palette.plate[2]!);
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(
      -plaqueW * 0.5 + inset,
      py - plaqueH * 0.5 + inset,
      plaqueW - inset * 2,
      plaqueH - inset * 2,
      Math.max(2, rad - inset * 0.6)
    );
    ctx.fill();

    if (finalH >= 48) {
      const starR = plaqueH * 0.2;
      drawFourPointStar(ctx, -plaqueW * 0.37, py, starR, palette.star, 0.95);
      drawFourPointStar(ctx, plaqueW * 0.37, py, starR, palette.star, 0.95);
    }

    ctx.shadowBlur = 0;
    const fontSize = Math.max(6, plaqueH * 0.66);
    ctx.font = `900 ${fontSize.toFixed(1)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textGrad = ctx.createLinearGradient(0, py - fontSize * 0.5, 0, py + fontSize * 0.5);
    textGrad.addColorStop(0, palette.text[0]!);
    textGrad.addColorStop(0.48, palette.text[1]!);
    textGrad.addColorStop(1, palette.text[2]!);
    ctx.lineWidth = Math.max(1.2, fontSize * 0.16);
    ctx.strokeStyle = palette.stroke;
    ctx.strokeText(label, 0, py + 0.4);
    ctx.fillStyle = textGrad;
    ctx.fillText(label, 0, py + 0.4);
    ctx.restore();
  }

  ctx.restore();

  // 3. Characteristic lightweight animated effect around the frame rim (unrotated world axes)
  if (animatedNow && drawH >= 32) {
    drawFrameCharacteristicEffect(ctx, def, cx, cy, finalW, finalH, t);
  }
}
