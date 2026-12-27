export const MATCH_EMOJI_SHEET_URL = '/assets/aistudio/1797281617788_982985b3.webp';
export const MATCH_EMOJI_SHEET_W = 1071;
export const MATCH_EMOJI_SHEET_H = 1428;

export type MatchEmojiCategory = 'faces' | 'reactions' | 'hands';

export interface MatchEmojiDef {
  id: string;
  label: string;
  category: MatchEmojiCategory;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

// 28 curated emojis cropped directly from the transparent sprite sheet
// (offensive gesture slot [3,3] intentionally excluded)
export const MATCH_EMOJI_LIST: MatchEmojiDef[] = [
  // Row 0: Faces
  { id: 'love', label: 'Apaixonado', category: 'faces', sx: 39, sy: 159, sw: 153, sh: 153 },
  { id: 'cry', label: 'Chorando', category: 'faces', sx: 201, sy: 159, sw: 165, sh: 156 },
  { id: 'wink', label: 'Piscada', category: 'faces', sx: 375, sy: 159, sw: 150, sh: 153 },
  { id: 'smirk', label: 'Maroto', category: 'faces', sx: 543, sy: 159, sw: 150, sh: 153 },
  { id: 'pleading', label: 'Emocionado', category: 'faces', sx: 705, sy: 159, sw: 165, sh: 153 },
  { id: 'meh_sweat', label: 'Suando', category: 'faces', sx: 876, sy: 159, sw: 153, sh: 153 },
  // Row 1: Faces & Reactions
  { id: 'neutral', label: 'Sério', category: 'faces', sx: 39, sy: 399, sw: 153, sh: 150 },
  { id: 'angry', label: 'Bravo', category: 'faces', sx: 198, sy: 387, sw: 168, sh: 162 },
  { id: 'unamused', label: 'Desconfiado', category: 'faces', sx: 375, sy: 399, sw: 150, sh: 150 },
  { id: 'cold', label: 'Congelado', category: 'reactions', sx: 543, sy: 399, sw: 150, sh: 159 },
  { id: 'sleep', label: 'Sono', category: 'faces', sx: 711, sy: 396, sw: 150, sh: 153 },
  { id: 'ghost', label: 'Fantasma', category: 'reactions', sx: 873, sy: 399, sw: 159, sh: 153 },
  // Row 2: Reactions
  { id: 'clown', label: 'Palhaço', category: 'reactions', sx: 30, sy: 606, sw: 168, sh: 183 },
  { id: 'cool', label: 'Estilo', category: 'faces', sx: 207, sy: 633, sw: 156, sh: 156 },
  { id: 'boom', label: 'Explosão', category: 'reactions', sx: 369, sy: 636, sw: 159, sh: 153 },
  { id: 'heart', label: 'Coração', category: 'reactions', sx: 540, sy: 642, sw: 153, sh: 141 },
  { id: 'eyes', label: 'De olho', category: 'reactions', sx: 711, sy: 645, sw: 147, sh: 135 },
  { id: 'thumbs_up', label: 'Joia', category: 'hands', sx: 882, sy: 639, sw: 141, sh: 150 },
  // Row 3: Hands
  { id: 'thumbs_down', label: 'Não curti', category: 'hands', sx: 45, sy: 879, sw: 141, sh: 150 },
  { id: 'clap', label: 'Palmas', category: 'hands', sx: 210, sy: 876, sw: 147, sh: 153 },
  { id: 'shaka', label: 'Suave', category: 'hands', sx: 378, sy: 879, sw: 147, sh: 150 },
  { id: 'ok', label: 'Perfeito', category: 'hands', sx: 729, sy: 873, sw: 111, sh: 162 },
  { id: 'pinch', label: 'Quase!', category: 'hands', sx: 864, sy: 882, sw: 162, sh: 141 },
  // Row 4: Gestures
  { id: 'point_down', label: 'Abaixo', category: 'hands', sx: 72, sy: 1110, sw: 120, sh: 165 },
  { id: 'point_up_back', label: 'Lá em cima', category: 'hands', sx: 273, sy: 1113, sw: 120, sh: 162 },
  { id: 'point_right', label: 'Direita', category: 'hands', sx: 453, sy: 1128, sw: 162, sh: 129 },
  { id: 'point_left', label: 'Esquerda', category: 'hands', sx: 654, sy: 1128, sw: 162, sh: 129 },
  { id: 'one_up', label: 'Atenção', category: 'hands', sx: 882, sy: 1110, sw: 105, sh: 165 },
];

export const MATCH_EMOJI_MAP: Record<string, MatchEmojiDef> = MATCH_EMOJI_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, MatchEmojiDef>
);

export type MatchEmojiId = (typeof MATCH_EMOJI_LIST)[number]['id'];

export function isValidMatchEmojiId(value: unknown): value is string {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(MATCH_EMOJI_MAP, value);
}

let emojiSheetImg: HTMLImageElement | null = null;
let emojiSheetReady = false;
let emojiSheetLoading = false;
export let emojiSpriteGen = 0;
const emojiListeners = new Set<(gen: number) => void>();

export function ensureEmojiSpriteLoaded(): boolean {
  if (emojiSheetReady && emojiSheetImg && emojiSheetImg.naturalWidth > 0) return true;
  if (typeof Image === 'undefined' || emojiSheetLoading) return false;
  emojiSheetLoading = true;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    emojiSheetImg = img;
    emojiSheetReady = true;
    emojiSheetLoading = false;
    emojiSpriteGen += 1;
    for (const fn of emojiListeners) fn(emojiSpriteGen);
  };
  img.onerror = () => {
    emojiSheetLoading = false;
  };
  img.src = MATCH_EMOJI_SHEET_URL;
  return false;
}

export function subscribeEmojiSpriteGen(listener: (gen: number) => void): () => void {
  emojiListeners.add(listener);
  return () => {
    emojiListeners.delete(listener);
  };
}

export function drawMatchEmojiOnCanvas(
  ctx: CanvasRenderingContext2D,
  emojiId: string,
  cx: number,
  cy: number,
  size: number
): boolean {
  const def = MATCH_EMOJI_MAP[emojiId];
  if (!def) return false;
  if (!ensureEmojiSpriteLoaded() || !emojiSheetImg) return false;
  const scale = size / Math.max(def.sw, def.sh);
  const dw = def.sw * scale;
  const dh = def.sh * scale;
  ctx.drawImage(emojiSheetImg, def.sx, def.sy, def.sw, def.sh, cx - dw / 2, cy - dh / 2, dw, dh);
  return true;
}

export const QUICK_MATCH_PHRASES: Array<{ id: string; text: string; emojiId?: string }> = [
  { id: 'boa', text: 'Boa!', emojiId: 'clap' },
  { id: 'quase', text: 'Quase!', emojiId: 'pinch' },
  { id: 'alvo', text: 'Na mosca!', emojiId: 'boom' },
  { id: 'gg', text: 'GG!', emojiId: 'cool' },
  { id: 'eita', text: 'Eita!', emojiId: 'eyes' },
  { id: 'calma', text: 'Calma!', emojiId: 'shaka' },
  { id: 'gelo', text: 'Frio!', emojiId: 'cold' },
  { id: 'valeu', text: 'Valeu!', emojiId: 'thumbs_up' },
];
