export type ChatBubbleId =
  | 'classic'
  | 'neon_cyber'
  | 'inferno_magma'
  | 'ice_crystal'
  | 'royal_gold'
  | 'galaxy_prism';

export interface ChatBubbleDef {
  id: ChatBubbleId;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  costW: number;
  description: string;
  previewClass: string;
  textColor: string;
  accentColor: string;
  particleColor: string;
}

export const CHAT_BUBBLE_IDS: ChatBubbleId[] = [
  'classic',
  'neon_cyber',
  'inferno_magma',
  'ice_crystal',
  'royal_gold',
  'galaxy_prism',
];

export const CHAT_BUBBLES: ChatBubbleDef[] = [
  {
    id: 'classic',
    name: 'Balão Clássico',
    rarity: 'common',
    costW: 0,
    description: 'Balão HQ branco limpo com contorno escuro e entrada suave.',
    previewClass: 'bg-white border-2 border-slate-900 text-slate-900 shadow-md',
    textColor: '#0f172a',
    accentColor: '#94a3b8',
    particleColor: '#cbd5e1',
  },
  {
    id: 'neon_cyber',
    name: 'Pulso Neon',
    rarity: 'rare',
    costW: 80,
    description: 'Borda elétrica ciano e violeta com varredura luminosa contínua.',
    previewClass:
      'bg-[#07152e] border-2 border-cyan-300 text-cyan-50 shadow-[0_0_18px_rgba(34,211,238,0.55)]',
    textColor: '#ecfeff',
    accentColor: '#22d3ee',
    particleColor: '#a78bfa',
  },
  {
    id: 'inferno_magma',
    name: 'Chama Viva',
    rarity: 'epic',
    costW: 120,
    description: 'Moldura de brasa vulcânica com fagulhas quentes subindo ao vivo.',
    previewClass:
      'bg-gradient-to-br from-[#2d0c09] via-[#5c160c] to-[#9a3412] border-2 border-amber-400 text-amber-50 shadow-[0_0_20px_rgba(249,115,22,0.6)]',
    textColor: '#fffbeb',
    accentColor: '#f97316',
    particleColor: '#fde047',
  },
  {
    id: 'ice_crystal',
    name: 'Cristal Glacial',
    rarity: 'epic',
    costW: 120,
    description: 'Vidro ártico translúcido com reflexo facetado e flocos de gelo.',
    previewClass:
      'bg-gradient-to-br from-[#082f49] via-[#0e7490] to-[#38bdf8] border-2 border-sky-100 text-white shadow-[0_0_20px_rgba(125,211,252,0.62)]',
    textColor: '#f0f9ff',
    accentColor: '#bae6fd',
    particleColor: '#e0f2fe',
  },
  {
    id: 'royal_gold',
    name: 'Ouro Real',
    rarity: 'legendary',
    costW: 180,
    description: 'Acabamento dourado 24k com brilho metálico deslizante e estrelas.',
    previewClass:
      'bg-gradient-to-br from-[#3b2604] via-[#784908] to-[#b45309] border-2 border-yellow-300 text-yellow-50 shadow-[0_0_22px_rgba(250,204,21,0.6)]',
    textColor: '#fefce8',
    accentColor: '#fde047',
    particleColor: '#fef08a',
  },
  {
    id: 'galaxy_prism',
    name: 'Nebulosa Cósmica',
    rarity: 'mythic',
    costW: 250,
    description: 'Gradiente astral em movimento com halo prismático e poeira estelar.',
    previewClass:
      'bg-gradient-to-br from-[#1e103d] via-[#581c87] to-[#0f3d7a] border-2 border-fuchsia-300 text-fuchsia-50 shadow-[0_0_24px_rgba(217,70,239,0.58)]',
    textColor: '#fdf4ff',
    accentColor: '#e879f9',
    particleColor: '#67e8f9',
  },
];

export const CHAT_BUBBLE_MAP: Record<ChatBubbleId, ChatBubbleDef> = CHAT_BUBBLES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ChatBubbleId, ChatBubbleDef>
);

export function sanitizeChatBubbleId(value: unknown): ChatBubbleId {
  if (typeof value === 'string' && CHAT_BUBBLE_IDS.includes(value as ChatBubbleId)) {
    return value as ChatBubbleId;
  }
  return 'classic';
}

export function drawFloatingChatBubble(
  ctx: CanvasRenderingContext2D,
  options: {
    bubbleId: ChatBubbleId;
    text?: string | null;
    emojiDraw?: ((cx: number, cy: number, size: number) => void) | null;
    timer: number;
    maxDuration: number;
    timeSec: number;
    inkColor: string;
  }
): void {
  const { bubbleId, text, emojiDraw, timer, maxDuration, timeSec, inkColor } = options;
  const elapsed = Math.max(0, maxDuration - timer);
  const fade = Math.min(1, timer / 0.42);
  // Crisp elastic spring pop-in
  const pop =
    elapsed < 0.14
      ? 0.62 + (elapsed / 0.14) * 0.52
      : elapsed < 0.26
      ? 1.14 - ((elapsed - 0.14) / 0.12) * 0.14
      : 1;
  const bobY = Math.sin(timeSec * 3.8) * 2.4;

  const cleanText = text ? text.trim() : '';
  ctx.font = '800 13.5px "Outfit", system-ui, sans-serif';
  const maxTextW = 196;
  let displayLines: string[] = [];
  if (cleanText) {
    const words = cleanText.split(' ');
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width <= maxTextW || !line) {
        line = next;
      } else {
        displayLines.push(line);
        line = w;
        if (displayLines.length >= 2) break;
      }
    }
    if (line && displayLines.length < 2) {
      let clipped = line;
      while (clipped.length > 2 && ctx.measureText(clipped).width > maxTextW + 10) {
        clipped = clipped.slice(0, -1);
      }
      if (clipped !== line) clipped = `${clipped.trimEnd()}…`;
      displayLines.push(clipped);
    }
  }

  const hasEmoji = Boolean(emojiDraw);
  const hasText = displayLines.length > 0;
  const emojiSize = hasText ? 28 : 42;
  const textW = hasText
    ? Math.max(...displayLines.map((l) => ctx.measureText(l).width))
    : 0;
  const lineH = 17;
  const contentW = hasEmoji && hasText
    ? emojiSize + 8 + textW
    : hasEmoji
    ? emojiSize
    : textW;
  const contentH = hasEmoji && hasText
    ? Math.max(emojiSize, displayLines.length * lineH)
    : hasEmoji
    ? emojiSize
    : displayLines.length * lineH;

  const bw = Math.max(hasEmoji && !hasText ? 60 : 66, contentW + 24);
  const bh = Math.max(hasEmoji && !hasText ? 54 : 34, contentH + 14);
  const radius = Math.min(16, bh * 0.44);

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.translate(0, bobY);
  ctx.scale(pop, pop);

  // Subtle ambient shadow/glow behind bubble
  ctx.save();
  if (bubbleId === 'neon_cyber') {
    const glow = 0.55 + Math.sin(timeSec * 6.5) * 0.25;
    ctx.shadowColor = `rgba(34, 211, 238, ${glow})`;
    ctx.shadowBlur = 16;
  } else if (bubbleId === 'inferno_magma') {
    ctx.shadowColor = 'rgba(249, 115, 22, 0.72)';
    ctx.shadowBlur = 16;
  } else if (bubbleId === 'ice_crystal') {
    ctx.shadowColor = 'rgba(125, 211, 252, 0.7)';
    ctx.shadowBlur = 15;
  } else if (bubbleId === 'royal_gold') {
    ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
    ctx.shadowBlur = 16;
  } else if (bubbleId === 'galaxy_prism') {
    ctx.shadowColor = 'rgba(217, 70, 239, 0.72)';
    ctx.shadowBlur = 18;
  } else {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 2, -bh / 2 + 3, bw, bh, radius);
    ctx.fill();
  }

  // Bubble fill gradient
  let fillStyle: string | CanvasGradient = '#ffffff';
  let strokeStyle: string | CanvasGradient = inkColor;
  let textColor = inkColor;
  let tailFill = '#ffffff';
  let lineWidth = 2.6;

  if (bubbleId === 'neon_cyber') {
    const bg = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    bg.addColorStop(0, '#07142d');
    bg.addColorStop(0.55, '#0e1e48');
    bg.addColorStop(1, '#1e1345');
    fillStyle = bg;
    const brd = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    brd.addColorStop(0, '#22d3ee');
    brd.addColorStop(0.5, '#c084fc');
    brd.addColorStop(1, '#38bdf8');
    strokeStyle = brd;
    textColor = '#ecfeff';
    tailFill = '#111a44';
    lineWidth = 2.4;
  } else if (bubbleId === 'inferno_magma') {
    const bg = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
    bg.addColorStop(0, '#2b0907');
    bg.addColorStop(0.6, '#6d170c');
    bg.addColorStop(1, '#b45309');
    fillStyle = bg;
    const brd = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    brd.addColorStop(0, '#fde047');
    brd.addColorStop(0.5, '#f97316');
    brd.addColorStop(1, '#ef4444');
    strokeStyle = brd;
    textColor = '#fffbeb';
    tailFill = '#9a3412';
    lineWidth = 2.6;
  } else if (bubbleId === 'ice_crystal') {
    const bg = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    bg.addColorStop(0, 'rgba(12, 74, 110, 0.96)');
    bg.addColorStop(0.5, 'rgba(14, 116, 144, 0.96)');
    bg.addColorStop(1, 'rgba(56, 189, 248, 0.96)');
    fillStyle = bg;
    strokeStyle = '#e0f2fe';
    textColor = '#f0f9ff';
    tailFill = '#0e7490';
    lineWidth = 2.4;
  } else if (bubbleId === 'royal_gold') {
    const bg = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    bg.addColorStop(0, '#2e1b04');
    bg.addColorStop(0.5, '#6b3e07');
    bg.addColorStop(1, '#a16207');
    fillStyle = bg;
    const brd = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    brd.addColorStop(0, '#fef08a');
    brd.addColorStop(0.5, '#f59e0b');
    brd.addColorStop(1, '#fde047');
    strokeStyle = brd;
    textColor = '#fefce8';
    tailFill = '#854d0e';
    lineWidth = 2.8;
  } else if (bubbleId === 'galaxy_prism') {
    const shift = Math.sin(timeSec * 2.2) * 0.15;
    const bg = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    bg.addColorStop(0, '#190b38');
    bg.addColorStop(Math.max(0.2, Math.min(0.8, 0.48 + shift)), '#4c1d95');
    bg.addColorStop(1, '#0c4a6e');
    fillStyle = bg;
    const brd = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    brd.addColorStop(0, '#67e8f9');
    brd.addColorStop(0.5, '#f0abfc');
    brd.addColorStop(1, '#fde047');
    strokeStyle = brd;
    textColor = '#fdf4ff';
    tailFill = '#3b1578';
    lineWidth = 2.6;
  }

  // Main rounded body
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, radius);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pointer tail
  ctx.fillStyle = tailFill;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(-6, bh / 2 - 1);
  ctx.lineTo(0, bh / 2 + 9);
  ctx.lineTo(7, bh / 2 - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Hide seam line
  ctx.fillStyle = tailFill;
  ctx.fillRect(-5.5, bh / 2 - 3.5, 11.5, 4.5);

  // Inner animated sheen sweep for special bubbles
  if (bubbleId !== 'classic') {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 1.5, -bh / 2 + 1.5, bw - 3, bh - 3, Math.max(8, radius - 2));
    ctx.clip();

    const sweepSpeed = bubbleId === 'neon_cyber' ? 1.1 : 0.72;
    const sweepT = ((timeSec * sweepSpeed) % 1.8) - 0.4;
    const sx = -bw / 2 + sweepT * (bw + 60);
    const sheen = ctx.createLinearGradient(sx - 24, 0, sx + 24, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(
      0.5,
      bubbleId === 'royal_gold'
        ? 'rgba(254,240,138,0.34)'
        : bubbleId === 'inferno_magma'
        ? 'rgba(253,224,71,0.22)'
        : 'rgba(255,255,255,0.24)'
    );
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.transform(1, 0, -0.35, 1, 0, 0);
    ctx.fillRect(sx - 26, -bh, 52, bh * 2);

    // Subtle top specular rim
    ctx.strokeStyle = 'rgba(255,255,255,0.26)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-bw / 2 + radius, -bh / 2 + 2.5);
    ctx.lineTo(bw / 2 - radius, -bh / 2 + 2.5);
    ctx.stroke();
    ctx.restore();
  }

  // Ambient floating particles around premium bubbles
  if (bubbleId !== 'classic') {
    const pCount = bubbleId === 'galaxy_prism' || bubbleId === 'royal_gold' ? 4 : 3;
    for (let i = 0; i < pCount; i++) {
      const phase = ((timeSec * (bubbleId === 'inferno_magma' ? 1.4 : 0.9) + i * 0.37) % 1);
      const px = (i % 2 === 0 ? -1 : 1) * (bw * 0.38 + Math.sin(timeSec * 2 + i * 2) * 8);
      const py =
        bubbleId === 'ice_crystal'
          ? -bh * 0.45 + phase * (bh * 0.9)
          : bh * 0.25 - phase * (bh * 0.95);
      const pa = Math.sin(phase * Math.PI) * 0.9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade * pa);
      if (bubbleId === 'royal_gold' || bubbleId === 'galaxy_prism') {
        ctx.fillStyle = bubbleId === 'royal_gold' ? '#fef08a' : i % 2 === 0 ? '#67e8f9' : '#f0abfc';
        ctx.translate(px, py);
        ctx.rotate(timeSec * 2.5 + i);
        const r = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.35, -r * 0.35);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.35, r * 0.35);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.35, r * 0.35);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.35, -r * 0.35);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle =
          bubbleId === 'inferno_magma'
            ? i % 2 === 0 ? '#fde047' : '#fb923c'
            : bubbleId === 'ice_crystal'
            ? '#e0f2fe'
            : '#22d3ee';
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + (i % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Content (Emoji sprite +/or Text)
  const startX = -contentW / 2;
  if (hasEmoji && emojiDraw) {
    const ecx = hasText ? startX + emojiSize / 2 : 0;
    const ecy = 0;
    const eBounce = 1 + Math.sin(timeSec * 5.2) * 0.05;
    ctx.save();
    ctx.translate(ecx, ecy);
    ctx.scale(eBounce, eBounce);
    emojiDraw(0, 0, emojiSize);
    ctx.restore();
  }

  if (hasText) {
    ctx.fillStyle = textColor;
    ctx.font = '800 13.5px "Outfit", system-ui, sans-serif';
    ctx.textAlign = hasEmoji ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    const tx = hasEmoji ? startX + emojiSize + 8 : 0;
    const totalTextH = displayLines.length * lineH;
    const baseY = -totalTextH / 2 + lineH / 2 + 0.5;
    for (let i = 0; i < displayLines.length; i++) {
      ctx.fillText(displayLines[i], tx, baseY + i * lineH);
    }
  }

  ctx.restore();
}
