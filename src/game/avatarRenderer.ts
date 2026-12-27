import { ProfileAvatarId } from './types';

export type StaticAvatarId = Exclude<ProfileAvatarId, 'character'>;

export type AvatarCategory =
  | 'classico'
  | 'guerreiro'
  | 'mitico'
  | 'fera'
  | 'sombrio'
  | 'realeza'
  | 'cyber';

export interface ProfileAvatarDef {
  id: StaticAvatarId;
  name: string;
  tag: string;
  category: AvatarCategory;
  bgFrom: string;
  bgTo: string;
  accent: string;
}

export const PROFILE_AVATARS: ProfileAvatarDef[] = [
  // === 1-20: Clássicos & Favoritos Aprimorados ===
  { id: 'avatar_01', name: 'Garoto do Boné', tag: 'Clássico', category: 'classico', bgFrom: '#38bdf8', bgTo: '#0369a1', accent: '#ef4444' },
  { id: 'avatar_02', name: 'Arqueira Carmim', tag: 'Clássico', category: 'classico', bgFrom: '#fb7185', bgTo: '#881337', accent: '#f59e0b' },
  { id: 'avatar_03', name: 'Samurai Neon', tag: 'Guerreiro', category: 'guerreiro', bgFrom: '#4338ca', bgTo: '#0f172a', accent: '#22d3ee' },
  { id: 'avatar_04', name: 'Ninja Sombrio', tag: 'Sombrio', category: 'sombrio', bgFrom: '#334155', bgTo: '#090d16', accent: '#f43f5e' },
  { id: 'avatar_05', name: 'Cavaleiro Ouro', tag: 'Real', category: 'realeza', bgFrom: '#fbbf24', bgTo: '#78350f', accent: '#fef08a' },
  { id: 'avatar_06', name: 'Mago Estelar', tag: 'Arcano', category: 'mitico', bgFrom: '#7c3aed', bgTo: '#1e1b4b', accent: '#fde047' },
  { id: 'avatar_07', name: 'Pirata dos Mares', tag: 'Aventura', category: 'classico', bgFrom: '#0ea5e9', bgTo: '#0c4a6e', accent: '#f59e0b' },
  { id: 'avatar_08', name: 'Piloto Espacial', tag: 'Futuro', category: 'cyber', bgFrom: '#1d4ed8', bgTo: '#090d24', accent: '#38bdf8' },
  { id: 'avatar_09', name: 'Raposa Mística', tag: 'Fera', category: 'fera', bgFrom: '#fb923c', bgTo: '#9a3412', accent: '#fef08a' },
  { id: 'avatar_10', name: 'Lobo Glacial', tag: 'Fera', category: 'fera', bgFrom: '#7dd3fc', bgTo: '#1e3a8a', accent: '#e0f2fe' },
  { id: 'avatar_11', name: 'Dragão Esmeralda', tag: 'Lendário', category: 'mitico', bgFrom: '#10b981', bgTo: '#064e3b', accent: '#facc15' },
  { id: 'avatar_12', name: 'Fantasma Espectral', tag: 'Sombrio', category: 'sombrio', bgFrom: '#0f766e', bgTo: '#042f2e', accent: '#5eead4' },
  { id: 'avatar_13', name: 'Robô Cyber-W', tag: 'Cyber', category: 'cyber', bgFrom: '#334155', bgTo: '#090f1d', accent: '#38bdf8' },
  { id: 'avatar_14', name: 'Viking Trovão', tag: 'Guerreiro', category: 'guerreiro', bgFrom: '#b45309', bgTo: '#451a03', accent: '#fde047' },
  { id: 'avatar_15', name: 'Fênix Solar', tag: 'Mítico', category: 'mitico', bgFrom: '#f97316', bgTo: '#7f1d1d', accent: '#fef08a' },
  { id: 'avatar_16', name: 'Rainha Rubi', tag: 'Real', category: 'realeza', bgFrom: '#e11d48', bgTo: '#4c0519', accent: '#fde047' },
  { id: 'avatar_17', name: 'Gato Gamer', tag: 'Divertido', category: 'fera', bgFrom: '#9333ea', bgTo: '#3b0764', accent: '#22d3ee' },
  { id: 'avatar_18', name: 'Urso Polar', tag: 'Fera', category: 'fera', bgFrom: '#38bdf8', bgTo: '#075985', accent: '#f0f9ff' },
  { id: 'avatar_19', name: 'Coruja Sábia', tag: 'Arcano', category: 'fera', bgFrom: '#d97706', bgTo: '#451a03', accent: '#fde68a' },
  { id: 'avatar_20', name: 'Campeão Supremo W', tag: 'Supremo', category: 'realeza', bgFrom: '#6366f1', bgTo: '#1e1b4b', accent: '#facc15' },

  // === 21-40: 20 Novos Avatares Ilustrados ===
  { id: 'avatar_21', name: 'Valquíria Celeste', tag: 'Celestial', category: 'realeza', bgFrom: '#f59e0b', bgTo: '#1e3a8a', accent: '#fef08a' },
  { id: 'avatar_22', name: 'Ceifador Abissal', tag: 'Sombrio', category: 'sombrio', bgFrom: '#581c87', bgTo: '#090414', accent: '#c084fc' },
  { id: 'avatar_23', name: 'Kitsune de Sakura', tag: 'Mítico', category: 'mitico', bgFrom: '#f472b6', bgTo: '#831843', accent: '#fbcfe8' },
  { id: 'avatar_24', name: 'Tigre Relâmpago', tag: 'Fera', category: 'fera', bgFrom: '#2563eb', bgTo: '#0b1636', accent: '#38bdf8' },
  { id: 'avatar_25', name: 'Faraó Dourado', tag: 'Real', category: 'realeza', bgFrom: '#f59e0b', bgTo: '#713f12', accent: '#22d3ee' },
  { id: 'avatar_26', name: 'Vampiro Carmesim', tag: 'Sombrio', category: 'sombrio', bgFrom: '#991b1b', bgTo: '#1c0509', accent: '#f87171' },
  { id: 'avatar_27', name: 'Ronin de Jade', tag: 'Guerreiro', category: 'guerreiro', bgFrom: '#059669', bgTo: '#062c22', accent: '#34d399' },
  { id: 'avatar_28', name: 'Sereia Abissal', tag: 'Mítico', category: 'mitico', bgFrom: '#06b6d4', bgTo: '#083344', accent: '#67e8f9' },
  { id: 'avatar_29', name: 'Golem de Magma', tag: 'Guerreiro', category: 'guerreiro', bgFrom: '#ea580c', bgTo: '#290d07', accent: '#fbbf24' },
  { id: 'avatar_30', name: 'Elfa da Floresta', tag: 'Clássico', category: 'classico', bgFrom: '#22c55e', bgTo: '#14532d', accent: '#bef264' },
  { id: 'avatar_31', name: 'Hacker Neon', tag: 'Cyber', category: 'cyber', bgFrom: '#a21caf', bgTo: '#0f0728', accent: '#22d3ee' },
  { id: 'avatar_32', name: 'Anjo Serafim', tag: 'Celestial', category: 'mitico', bgFrom: '#60a5fa', bgTo: '#1e3a8a', accent: '#fef08a' },
  { id: 'avatar_33', name: 'Panda Lutador', tag: 'Divertido', category: 'fera', bgFrom: '#65a30d', bgTo: '#1a2e05', accent: '#ef4444' },
  { id: 'avatar_34', name: 'Rei Leão Real', tag: 'Real', category: 'realeza', bgFrom: '#b91c1c', bgTo: '#450a0a', accent: '#facc15' },
  { id: 'avatar_35', name: 'Bruxa Lunar', tag: 'Arcano', category: 'sombrio', bgFrom: '#6d28d9', bgTo: '#1e103d', accent: '#fde047' },
  { id: 'avatar_36', name: 'Ciborgue Titã', tag: 'Cyber', category: 'cyber', bgFrom: '#475569', bgTo: '#0f172a', accent: '#ef4444' },
  { id: 'avatar_37', name: 'Corsária Estelar', tag: 'Aventura', category: 'classico', bgFrom: '#f59e0b', bgTo: '#4c1d95', accent: '#fde047' },
  { id: 'avatar_38', name: 'Demônio Ônix', tag: 'Sombrio', category: 'sombrio', bgFrom: '#7e22ce', bgTo: '#13051f', accent: '#fb923c' },
  { id: 'avatar_39', name: 'Guardião Astral', tag: 'Celestial', category: 'mitico', bgFrom: '#312e81', bgTo: '#06071b', accent: '#facc15' },
  { id: 'avatar_40', name: 'Dragão de Gelo', tag: 'Lendário', category: 'mitico', bgFrom: '#0284c7', bgTo: '#082f49', accent: '#bae6fd' },
];

export const PROFILE_AVATAR_MAP: Record<StaticAvatarId, ProfileAvatarDef> =
  PROFILE_AVATARS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<StaticAvatarId, ProfileAvatarDef>);

const INK = '#0e1526';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.9
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mid = a + Math.PI / 4;
    const ox = x + Math.cos(a) * r;
    const oy = y + Math.sin(a) * r;
    const ix = x + Math.cos(mid) * r * 0.28;
    const iy = y + Math.sin(mid) * r * 0.28;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  def: ProfileAvatarDef,
  motif:
    | 'rays'
    | 'stars'
    | 'embers'
    | 'lightning'
    | 'sakura'
    | 'frost'
    | 'cyber'
    | 'blood_moon'
    | 'bamboo'
    | 'waves'
    | 'forest'
    | 'dunes'
    | 'mist'
): void {
  // Base studio gradient
  const bg = ctx.createRadialGradient(128, 102, 16, 128, 128, 185);
  bg.addColorStop(0, def.bgFrom);
  bg.addColorStop(1, def.bgTo);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rim aura behind head
  const halo = ctx.createRadialGradient(128, 118, 14, 128, 118, 124);
  halo.addColorStop(0, hexToRgba(def.accent, 0.36));
  halo.addColorStop(0.55, hexToRgba(def.accent, 0.1));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);

  ctx.save();
  switch (motif) {
    case 'rays': {
      ctx.translate(128, 118);
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -180);
        ctx.lineTo(14, -180);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'stars': {
      const pts: [number, number, number][] = [
        [34, 38, 10],
        [218, 44, 12],
        [46, 146, 7],
        [216, 134, 9],
        [182, 24, 6],
        [80, 26, 5],
      ];
      for (const [x, y, r] of pts) drawFourPointStar(ctx, x, y, r, '#fef9c3', 0.78);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 16; i++) {
        const sx = (i * 53 + 19) % 240 + 8;
        const sy = (i * 37 + 11) % 220 + 8;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'embers': {
      for (let i = 0; i < 14; i++) {
        const x = (i * 47 + 22) % 230 + 13;
        const y = (i * 61 + 18) % 210 + 16;
        const r = 2.5 + (i % 3) * 1.4;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(254,240,138,0.85)' : 'rgba(251,146,60,0.75)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'lightning': {
      ctx.strokeStyle = hexToRgba(def.accent, 0.72);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 98, 16);
        ctx.lineTo(128 + side * 72, 68);
        ctx.lineTo(128 + side * 92, 92);
        ctx.lineTo(128 + side * 56, 154);
        ctx.stroke();
      }
      break;
    }
    case 'sakura': {
      const petals: [number, number, number][] = [
        [34, 42, 0.4],
        [214, 34, -0.5],
        [44, 150, 0.9],
        [218, 140, -0.3],
        [192, 76, 0.6],
        [60, 88, -0.8],
      ];
      for (const [x, y, rot] of petals) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(255,228,238,0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'frost': {
      ctx.strokeStyle = 'rgba(224,242,254,0.35)';
      ctx.lineWidth = 2.5;
      for (const [x, y, r] of [
        [38, 44, 14],
        [218, 52, 16],
        [40, 162, 11],
        [214, 152, 12],
      ]) {
        for (let a = 0; a < 3; a++) {
          const rad = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(rad) * r, y - Math.sin(rad) * r);
          ctx.lineTo(x + Math.cos(rad) * r, y + Math.sin(rad) * r);
          ctx.stroke();
        }
      }
      break;
    }
    case 'cyber': {
      ctx.strokeStyle = hexToRgba(def.accent, 0.24);
      ctx.lineWidth = 2;
      for (let i = 24; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
      // Neon skyline silhouettes
      ctx.fillStyle = 'rgba(9,13,34,0.55)';
      ctx.fillRect(10, 96, 36, 160);
      ctx.fillRect(210, 82, 36, 174);
      ctx.fillStyle = hexToRgba(def.accent, 0.65);
      ctx.fillRect(18, 112, 10, 6);
      ctx.fillRect(220, 102, 12, 6);
      ctx.fillRect(220, 120, 12, 6);
      break;
    }
    case 'blood_moon': {
      const m = ctx.createRadialGradient(128, 96, 10, 128, 96, 94);
      m.addColorStop(0, 'rgba(248,113,113,0.52)');
      m.addColorStop(0.85, 'rgba(185,28,28,0.28)');
      m.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = m;
      ctx.beginPath();
      ctx.arc(128, 96, 94, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bamboo': {
      ctx.fillStyle = 'rgba(4,47,36,0.45)';
      for (const bx of [22, 46, 206, 232]) {
        ctx.fillRect(bx, 0, 12, 256);
        ctx.fillStyle = 'rgba(52,211,153,0.22)';
        ctx.fillRect(bx - 1, 64, 14, 4);
        ctx.fillRect(bx - 1, 144, 14, 4);
        ctx.fillStyle = 'rgba(4,47,36,0.45)';
      }
      break;
    }
    case 'waves': {
      ctx.strokeStyle = 'rgba(165,243,252,0.28)';
      ctx.lineWidth = 4;
      for (let y = 36; y <= 216; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(64, y - 16, 192, y + 16, 256, y);
        ctx.stroke();
      }
      break;
    }
    case 'forest': {
      ctx.fillStyle = 'rgba(254,249,195,0.12)';
      ctx.beginPath();
      ctx.moveTo(30, 0);
      ctx.lineTo(100, 0);
      ctx.lineTo(170, 256);
      ctx.lineTo(75, 256);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'dunes': {
      ctx.fillStyle = 'rgba(120,53,15,0.34)';
      ctx.beginPath();
      ctx.moveTo(0, 180);
      ctx.quadraticCurveTo(64, 130, 148, 174);
      ctx.quadraticCurveTo(212, 142, 256, 176);
      ctx.lineTo(256, 256);
      ctx.lineTo(0, 256);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'mist': {
      for (let i = 0; i < 4; i++) {
        const g = ctx.createRadialGradient(48 + i * 54, 190 - (i % 2) * 55, 8, 48 + i * 54, 190 - (i % 2) * 55, 68);
        g.addColorStop(0, hexToRgba(def.accent, 0.25));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(48 + i * 54, 190 - (i % 2) * 55, 68, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
  ctx.restore();
}

function drawVignette(ctx: CanvasRenderingContext2D): void {
  const vig = ctx.createRadialGradient(128, 122, 86, 128, 128, 180);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,9,20,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 256, 256);
}

interface HeroOpts {
  skinTop: string;
  skinBot: string;
  skinShadow: string;
  feminine?: boolean;
  shouldersColor: string;
  shouldersTrim: string;
  collarColor?: string;
  backHairColor?: string;
  backHairStyle?: 'none' | 'long' | 'bob' | 'spiky' | 'hood';
  eyeColorTop: string;
  eyeColorBot: string;
  glowingEyes?: boolean;
  eyebrowColor: string;
  browStyle?: 'confident' | 'fierce' | 'calm';
  mouthStyle?: 'smile' | 'smirk' | 'serious' | 'mask';
  maskColor?: string;
  blush?: boolean;
  pointedEars?: boolean;
  fangs?: boolean;
  beardColor?: string;
  stubble?: boolean;
  frontHairColor?: string;
  frontHairHighlight?: string;
  frontHairStyle?: 'spiky' | 'swept' | 'parted' | 'bob' | 'none';
  eyepatch?: boolean;
}

function drawHeroPortrait(ctx: CanvasRenderingContext2D, o: HeroOpts): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Back hair or hood silhouette
  if (o.backHairStyle && o.backHairStyle !== 'none' && o.backHairColor) {
    ctx.fillStyle = o.backHairColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (o.backHairStyle === 'long') {
      ctx.moveTo(56, 98);
      ctx.bezierCurveTo(36, 152, 34, 214, 52, 256);
      ctx.lineTo(204, 256);
      ctx.bezierCurveTo(222, 214, 220, 152, 200, 98);
      ctx.bezierCurveTo(192, 44, 64, 44, 56, 98);
    } else if (o.backHairStyle === 'bob') {
      ctx.moveTo(58, 100);
      ctx.bezierCurveTo(44, 146, 52, 188, 72, 206);
      ctx.lineTo(184, 206);
      ctx.bezierCurveTo(204, 188, 212, 146, 198, 100);
      ctx.bezierCurveTo(190, 46, 66, 46, 58, 100);
    } else if (o.backHairStyle === 'hood') {
      ctx.moveTo(46, 112);
      ctx.bezierCurveTo(44, 34, 212, 34, 210, 112);
      ctx.bezierCurveTo(222, 178, 226, 222, 234, 256);
      ctx.lineTo(22, 256);
      ctx.bezierCurveTo(30, 222, 34, 178, 46, 112);
    } else {
      ctx.moveTo(56, 118);
      ctx.lineTo(44, 92);
      ctx.lineTo(68, 86);
      ctx.lineTo(62, 54);
      ctx.lineTo(194, 54);
      ctx.lineTo(188, 86);
      ctx.lineTo(212, 92);
      ctx.lineTo(200, 118);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
  }

  // 2. Shoulders / Torso armor / Cloak
  const shGrad = ctx.createLinearGradient(128, 182, 128, 256);
  shGrad.addColorStop(0, o.shouldersColor);
  shGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = shGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(26, 256);
  ctx.bezierCurveTo(32, 198, 74, 184, 128, 184);
  ctx.bezierCurveTo(182, 184, 224, 198, 230, 256);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shoulder trim / collar highlight
  ctx.strokeStyle = o.shouldersTrim;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 196);
  ctx.quadraticCurveTo(128, 226, 192, 196);
  ctx.stroke();

  if (o.collarColor) {
    ctx.fillStyle = o.collarColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(74, 188);
    ctx.lineTo(128, 234);
    ctx.lineTo(182, 188);
    ctx.lineTo(164, 182);
    ctx.lineTo(128, 210);
    ctx.lineTo(92, 182);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Neck + cast shadow
  ctx.fillStyle = o.skinBot;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.roundRect(108, 162, 40, 38, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = o.skinShadow;
  ctx.beginPath();
  ctx.ellipse(128, 176, 21, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4. Ears
  ctx.fillStyle = o.skinBot;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    if (o.pointedEars) {
      ctx.moveTo(128 + side * 52, 114);
      ctx.quadraticCurveTo(128 + side * 84, 102, 128 + side * 90, 96);
      ctx.quadraticCurveTo(128 + side * 78, 132, 128 + side * 52, 138);
      ctx.closePath();
    } else {
      ctx.ellipse(128 + side * 56, 128, 11, 16, side * 0.14, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
  }

  // 5. Sculpted Head / Jawline
  const headGrad = ctx.createLinearGradient(128, 62, 128, 184);
  headGrad.addColorStop(0, o.skinTop);
  headGrad.addColorStop(1, o.skinBot);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  const jawW = o.feminine ? 48 : 54;
  ctx.moveTo(128 - jawW, 102);
  ctx.bezierCurveTo(128 - jawW, 56, 128 + jawW, 56, 128 + jawW, 102);
  ctx.bezierCurveTo(128 + jawW, 146, 128 + (o.feminine ? 26 : 34), 178, 128, 182);
  ctx.bezierCurveTo(128 - (o.feminine ? 26 : 34), 178, 128 - jawW, 146, 128 - jawW, 102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft cel cheek shadow on right side
  ctx.save();
  ctx.clip();
  ctx.fillStyle = hexToRgba(o.skinShadow, 0.35);
  ctx.beginPath();
  ctx.ellipse(174, 136, 26, 48, 0.2, 0, Math.PI * 2);
  ctx.fill();
  if (o.blush) {
    ctx.fillStyle = 'rgba(251,113,133,0.34)';
    ctx.beginPath();
    ctx.ellipse(94, 140, 12, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(162, 140, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Eyes
  for (const side of [-1, 1]) {
    const ex = 128 + side * 22;
    const ey = 124;
    if (o.eyepatch && side === 1) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(80, 96);
      ctx.lineTo(180, 126);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 15, 13, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }

    if (o.glowingEyes) {
      ctx.save();
      ctx.shadowColor = o.eyeColorTop;
      ctx.shadowBlur = 14;
      ctx.fillStyle = o.eyeColorTop;
      ctx.beginPath();
      ctx.moveTo(ex - 13, ey);
      ctx.quadraticCurveTo(ex, ey - 9, ex + 13, ey - 2);
      ctx.quadraticCurveTo(ex, ey + 9, ex - 13, ey);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 1, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Sclera
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 12, o.feminine ? 11 : 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gradient iris
      const ig = ctx.createLinearGradient(ex, ey - 8, ex, ey + 9);
      ig.addColorStop(0, o.eyeColorBot);
      ig.addColorStop(1, o.eyeColorTop);
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(ex, ey + 1, 7.6, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, ey + 1, 4.1, 0, Math.PI * 2);
      ctx.fill();

      // Dual specular catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 3, ey - 2.6, 2.7, 0, Math.PI * 2);
      ctx.arc(ex + 3, ey + 3.2, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash line
      ctx.strokeStyle = INK;
      ctx.lineWidth = o.feminine ? 4.8 : 4.0;
      ctx.beginPath();
      ctx.arc(ex, ey + 1, 12.2, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }

    // Eyebrow
    ctx.strokeStyle = o.eyebrowColor;
    ctx.lineWidth = o.feminine ? 4.2 : 5.2;
    ctx.beginPath();
    if (o.browStyle === 'fierce') {
      ctx.moveTo(ex - side * 14, ey - 18);
      ctx.lineTo(ex + side * 12, ey - 12);
    } else if (o.browStyle === 'calm') {
      ctx.moveTo(ex - 12, ey - 16);
      ctx.quadraticCurveTo(ex, ey - 20, ex + 12, ey - 16);
    } else {
      ctx.moveTo(ex - 12, ey - 15);
      ctx.quadraticCurveTo(ex, ey - 21, ex + 12, ey - 14);
    }
    ctx.stroke();
  }

  // 7. Subtle Nose
  ctx.strokeStyle = hexToRgba(INK, 0.55);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(126, 136);
  ctx.lineTo(124, 145);
  ctx.lineTo(130, 146);
  ctx.stroke();

  // 8. Beard / Stubble / Mask / Mouth
  if (o.stubble) {
    ctx.fillStyle = '#3b2416';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(86, 146);
    ctx.bezierCurveTo(88, 174, 112, 186, 128, 188);
    ctx.bezierCurveTo(144, 186, 168, 174, 170, 146);
    ctx.quadraticCurveTo(152, 160, 128, 152);
    ctx.quadraticCurveTo(104, 160, 86, 146);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (o.beardColor) {
    ctx.fillStyle = o.beardColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(82, 142);
    ctx.bezierCurveTo(78, 188, 96, 224, 128, 232);
    ctx.bezierCurveTo(160, 224, 178, 188, 174, 142);
    ctx.quadraticCurveTo(150, 152, 128, 146);
    ctx.quadraticCurveTo(106, 152, 82, 142);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Braided mustache
    ctx.beginPath();
    ctx.moveTo(128, 146);
    ctx.quadraticCurveTo(104, 144, 92, 162);
    ctx.quadraticCurveTo(110, 164, 128, 155);
    ctx.quadraticCurveTo(146, 164, 164, 162);
    ctx.quadraticCurveTo(152, 144, 128, 146);
    ctx.fill();
    ctx.stroke();
  } else if (o.mouthStyle === 'mask') {
    ctx.fillStyle = o.maskColor ?? '#1e293b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(74, 134);
    ctx.quadraticCurveTo(128, 128, 182, 134);
    ctx.bezierCurveTo(176, 172, 148, 188, 128, 190);
    ctx.bezierCurveTo(108, 188, 80, 172, 74, 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (o.mouthStyle === 'smirk') {
      ctx.moveTo(114, 159);
      ctx.quadraticCurveTo(132, 164, 146, 154);
    } else if (o.mouthStyle === 'serious') {
      ctx.moveTo(115, 160);
      ctx.quadraticCurveTo(128, 157, 141, 160);
    } else {
      ctx.moveTo(113, 156);
      ctx.quadraticCurveTo(128, 168, 143, 156);
    }
    ctx.stroke();
    if (o.fangs) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(118, 158);
      ctx.lineTo(121, 166);
      ctx.lineTo(124, 159);
      ctx.moveTo(132, 159);
      ctx.lineTo(135, 166);
      ctx.lineTo(138, 158);
      ctx.fill();
    }
  }

  // 9. Front sculpted hair bangs + glossy highlight
  if (o.frontHairStyle && o.frontHairStyle !== 'none' && o.frontHairColor) {
    ctx.fillStyle = o.frontHairColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    if (o.frontHairStyle === 'spiky') {
      ctx.moveTo(72, 114);
      ctx.bezierCurveTo(68, 60, 188, 60, 184, 114);
      ctx.lineTo(170, 96);
      ctx.lineTo(156, 112);
      ctx.lineTo(140, 88);
      ctx.lineTo(124, 112);
      ctx.lineTo(106, 90);
      ctx.lineTo(88, 112);
      ctx.closePath();
    } else if (o.frontHairStyle === 'parted') {
      ctx.moveTo(70, 118);
      ctx.bezierCurveTo(66, 52, 190, 52, 186, 118);
      ctx.quadraticCurveTo(160, 86, 128, 98);
      ctx.quadraticCurveTo(96, 86, 70, 118);
      ctx.closePath();
    } else if (o.frontHairStyle === 'bob') {
      ctx.moveTo(68, 126);
      ctx.bezierCurveTo(66, 54, 190, 54, 188, 126);
      ctx.lineTo(172, 100);
      ctx.quadraticCurveTo(128, 108, 84, 100);
      ctx.closePath();
    } else {
      // swept
      ctx.moveTo(70, 116);
      ctx.bezierCurveTo(68, 52, 192, 52, 186, 112);
      ctx.quadraticCurveTo(148, 84, 96, 108);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();

    if (o.frontHairHighlight) {
      ctx.strokeStyle = hexToRgba(o.frontHairHighlight, 0.55);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 104, 42, Math.PI * 1.18, Math.PI * 1.62);
      ctx.stroke();
    }
  }
}

function drawDragonHead(
  ctx: CanvasRenderingContext2D,
  scaleTop: string,
  scaleMid: string,
  scaleDark: string,
  hornTop: string,
  hornBot: string,
  eyeColor: string,
  iceStyle = false
): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;

  // Neck & armored chest scales
  const neckG = ctx.createLinearGradient(128, 160, 128, 256);
  neckG.addColorStop(0, scaleMid);
  neckG.addColorStop(1, scaleDark);
  ctx.fillStyle = neckG;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(58, 256);
  ctx.quadraticCurveTo(72, 190, 128, 186);
  ctx.quadraticCurveTo(184, 190, 198, 256);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved Horns
  const hGrad = ctx.createLinearGradient(128, 18, 128, 106);
  hGrad.addColorStop(0, hornTop);
  hGrad.addColorStop(1, hornBot);
  ctx.fillStyle = hGrad;
  ctx.lineWidth = 6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128 + side * 34, 88);
    ctx.bezierCurveTo(128 + side * 78, 66, 128 + side * 86, 36, 128 + side * 66, 18);
    ctx.bezierCurveTo(128 + side * 60, 44, 128 + side * 42, 62, 128 + side * 18, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Side cheek spikes
    ctx.beginPath();
    ctx.moveTo(128 + side * 56, 118);
    ctx.lineTo(128 + side * 92, 100);
    ctx.lineTo(128 + side * 74, 134);
    ctx.lineTo(128 + side * 88, 146);
    ctx.lineTo(128 + side * 52, 152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Head silhouette
  const headG = ctx.createLinearGradient(128, 62, 128, 206);
  headG.addColorStop(0, scaleTop);
  headG.addColorStop(0.65, scaleMid);
  headG.addColorStop(1, scaleDark);
  ctx.fillStyle = headG;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(128, 64);
  ctx.lineTo(180, 96);
  ctx.lineTo(170, 152);
  ctx.lineTo(150, 196);
  ctx.lineTo(128, 208);
  ctx.lineTo(106, 196);
  ctx.lineTo(86, 152);
  ctx.lineTo(76, 96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snout ridge & crystal/scale crest
  ctx.fillStyle = iceStyle ? '#e0f2fe' : scaleTop;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(128, 68);
  ctx.lineTo(142, 108);
  ctx.lineTo(136, 168);
  ctx.lineTo(128, 178);
  ctx.lineTo(120, 168);
  ctx.lineTo(114, 108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce glowing slit eyes
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 12;
    ctx.fillStyle = eyeColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128 + side * 14, 128);
    ctx.lineTo(128 + side * 44, 114);
    ctx.lineTo(128 + side * 38, 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(128 + side * 29, 125, 2.5, 7, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Nostrils & fangs
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(115, 174, 4, 6, -0.3, 0, Math.PI * 2);
  ctx.ellipse(141, 174, 4, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128 + side * 24, 186);
    ctx.lineTo(128 + side * 20, 200);
    ctx.lineTo(128 + side * 15, 188);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawCrown(
  ctx: CanvasRenderingContext2D,
  cy: number,
  width: number,
  gemColor: string
): void {
  const half = width / 2;
  const g = ctx.createLinearGradient(128, cy - 42, 128, cy + 16);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.55, '#f59e0b');
  g.addColorStop(1, '#b45309');
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(128 - half, cy + 10);
  ctx.lineTo(128 - half - 10, cy - 30);
  ctx.lineTo(128 - half * 0.45, cy - 10);
  ctx.lineTo(128, cy - 44);
  ctx.lineTo(128 + half * 0.45, cy - 10);
  ctx.lineTo(128 + half + 10, cy - 30);
  ctx.lineTo(128 + half, cy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center faceted gem
  ctx.fillStyle = gemColor;
  ctx.beginPath();
  ctx.moveTo(128, cy - 22);
  ctx.lineTo(138, cy - 8);
  ctx.lineTo(128, cy + 6);
  ctx.lineTo(118, cy - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(125, cy - 12, 3, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Renders any of the 40 high-craft cel-shaded 2D RPG portrait avatars onto a 2D canvas.
 */
export function drawProfileAvatarCanvas(
  ctx: CanvasRenderingContext2D,
  avatarId: StaticAvatarId,
  size: number
): void {
  const def = PROFILE_AVATAR_MAP[avatarId] ?? PROFILE_AVATAR_MAP.avatar_01;
  ctx.save();
  ctx.scale(size / 256, size / 256);

  switch (avatarId) {
    case 'avatar_01': {
      // Garoto do Boné
      drawBackdrop(ctx, def, 'rays');
      drawHeroPortrait(ctx, {
        skinTop: '#ffe2c2',
        skinBot: '#f5b982',
        skinShadow: '#c77c4e',
        shouldersColor: '#2563eb',
        shouldersTrim: '#93c5fd',
        collarColor: '#e2e8f0',
        eyeColorTop: '#38bdf8',
        eyeColorBot: '#1e3a8a',
        eyebrowColor: '#451a03',
        browStyle: 'confident',
        mouthStyle: 'smile',
        frontHairColor: '#6b3416',
        frontHairHighlight: '#b4693a',
        frontHairStyle: 'spiky',
      });
      // Red Baseball Cap with Golden Star
      const capG = ctx.createLinearGradient(128, 30, 128, 96);
      capG.addColorStop(0, '#f87171');
      capG.addColorStop(1, '#b91c1c');
      ctx.fillStyle = capG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(68, 94);
      ctx.bezierCurveTo(68, 28, 188, 28, 188, 94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Visor brim
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(64, 92);
      ctx.quadraticCurveTo(136, 72, 212, 98);
      ctx.quadraticCurveTo(160, 114, 68, 98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawFourPointStar(ctx, 134, 62, 16, '#fde047', 1);
      break;
    }

    case 'avatar_02': {
      // Arqueira Carmim
      drawBackdrop(ctx, def, 'rays');
      drawHeroPortrait(ctx, {
        skinTop: '#ffead2',
        skinBot: '#f6c299',
        skinShadow: '#c98268',
        feminine: true,
        shouldersColor: '#be123c',
        shouldersTrim: '#fbbf24',
        collarColor: '#881337',
        backHairColor: '#2e1065',
        backHairStyle: 'long',
        eyeColorTop: '#fb7185',
        eyeColorBot: '#881337',
        eyebrowColor: '#2e1065',
        browStyle: 'fierce',
        mouthStyle: 'smirk',
        blush: true,
        frontHairColor: '#312e81',
        frontHairHighlight: '#818cf8',
        frontHairStyle: 'parted',
      });
      // Golden forehead circlet + ruby
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(76, 88);
      ctx.quadraticCurveTo(128, 76, 180, 88);
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(128, 70);
      ctx.lineTo(138, 84);
      ctx.lineTo(128, 98);
      ctx.lineTo(118, 84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_03': {
      // Samurai Neon
      drawBackdrop(ctx, def, 'cyber');
      // Armored shoulders
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(22, 256);
      ctx.quadraticCurveTo(36, 184, 128, 182);
      ctx.quadraticCurveTo(220, 184, 234, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Kabuto side flaps
      ctx.fillStyle = '#334155';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 52, 108);
        ctx.lineTo(128 + side * 96, 154);
        ctx.lineTo(128 + side * 78, 186);
        ctx.lineTo(128 + side * 48, 164);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Kabuto dome
      const kG = ctx.createLinearGradient(128, 42, 128, 190);
      kG.addColorStop(0, '#64748b');
      kG.addColorStop(1, '#0f172a');
      ctx.fillStyle = kG;
      ctx.beginPath();
      ctx.moveTo(64, 126);
      ctx.bezierCurveTo(64, 46, 192, 46, 192, 126);
      ctx.lineTo(176, 186);
      ctx.lineTo(128, 206);
      ctx.lineTo(80, 186);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing cyan cyber visor
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(84, 120);
      ctx.lineTo(128, 132);
      ctx.lineTo(172, 120);
      ctx.lineTo(164, 162);
      ctx.lineTo(128, 182);
      ctx.lineTo(92, 162);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(96, 130, 64, 8);
      ctx.restore();
      // Golden samurai crescent crest
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 62, 44, Math.PI * 0.14, Math.PI * 0.86);
      ctx.quadraticCurveTo(128, 86, 128 + Math.cos(Math.PI * 0.14) * 44, 62 + Math.sin(Math.PI * 0.14) * 44);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_04': {
      // Ninja Sombrio
      drawBackdrop(ctx, def, 'mist');
      drawHeroPortrait(ctx, {
        skinTop: '#f3d2b3',
        skinBot: '#cfa078',
        skinShadow: '#8c6244',
        shouldersColor: '#0f172a',
        shouldersTrim: '#f43f5e',
        backHairColor: '#1e293b',
        backHairStyle: 'hood',
        eyeColorTop: '#fb7185',
        eyeColorBot: '#be123c',
        glowingEyes: true,
        eyebrowColor: '#0f172a',
        browStyle: 'fierce',
        mouthStyle: 'mask',
        maskColor: '#0f172a',
        frontHairStyle: 'none',
      });
      // Steel headband plate
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(82, 82, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(128, 94, 7, 0, Math.PI * 1.7);
      ctx.stroke();
      break;
    }

    case 'avatar_05': {
      // Cavaleiro Ouro
      drawBackdrop(ctx, def, 'rays');
      // Red plume behind helm
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 42);
      ctx.bezierCurveTo(72, 12, 34, 42, 46, 102);
      ctx.bezierCurveTo(68, 74, 100, 74, 128, 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden pauldrons
      const gMet = ctx.createLinearGradient(60, 40, 200, 240);
      gMet.addColorStop(0, '#fef08a');
      gMet.addColorStop(0.5, '#eab308');
      gMet.addColorStop(1, '#92400e');
      ctx.fillStyle = gMet;
      ctx.beginPath();
      ctx.moveTo(22, 256);
      ctx.quadraticCurveTo(32, 180, 128, 178);
      ctx.quadraticCurveTo(224, 180, 234, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Helmet
      ctx.beginPath();
      ctx.moveTo(72, 114);
      ctx.bezierCurveTo(72, 44, 184, 44, 184, 114);
      ctx.lineTo(176, 182);
      ctx.lineTo(128, 212);
      ctx.lineTo(80, 182);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // T-Visor slit
      ctx.fillStyle = '#0c1222';
      ctx.beginPath();
      ctx.moveTo(86, 122);
      ctx.lineTo(170, 122);
      ctx.lineTo(164, 138);
      ctx.lineTo(136, 138);
      ctx.lineTo(134, 186);
      ctx.lineTo(122, 186);
      ctx.lineTo(120, 138);
      ctx.lineTo(92, 138);
      ctx.closePath();
      ctx.fill();
      // Crest ridge
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 52);
      ctx.lineTo(128, 118);
      ctx.stroke();
      break;
    }

    case 'avatar_06': {
      // Mago Estelar
      drawBackdrop(ctx, def, 'stars');
      drawHeroPortrait(ctx, {
        skinTop: '#ffeed9',
        skinBot: '#f1c29b',
        skinShadow: '#c08469',
        feminine: true,
        shouldersColor: '#312e81',
        shouldersTrim: '#fde047',
        collarColor: '#4c1d95',
        eyeColorTop: '#c084fc',
        eyeColorBot: '#4c1d95',
        eyebrowColor: '#3b0764',
        browStyle: 'calm',
        mouthStyle: 'smile',
        frontHairColor: '#4c1d95',
        frontHairHighlight: '#a855f7',
        frontHairStyle: 'spiky',
      });
      // Starry pointed wizard hat
      const hatG = ctx.createLinearGradient(128, 12, 128, 100);
      hatG.addColorStop(0, '#4338ca');
      hatG.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = hatG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(58, 96);
      ctx.quadraticCurveTo(90, 26, 152, 16);
      ctx.quadraticCurveTo(156, 56, 198, 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wide curved brim
      ctx.beginPath();
      ctx.ellipse(128, 96, 94, 19, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawFourPointStar(ctx, 118, 52, 12, '#fde047', 1);
      drawFourPointStar(ctx, 148, 72, 9, '#fde047', 1);
      break;
    }

    case 'avatar_07': {
      // Pirata dos Mares
      drawBackdrop(ctx, def, 'waves');
      drawHeroPortrait(ctx, {
        skinTop: '#f5cfa6',
        skinBot: '#d99e6c',
        skinShadow: '#9e6741',
        shouldersColor: '#1e293b',
        shouldersTrim: '#f59e0b',
        collarColor: '#dc2626',
        eyeColorTop: '#38bdf8',
        eyeColorBot: '#0c4a6e',
        eyebrowColor: '#29150b',
        browStyle: 'fierce',
        mouthStyle: 'smirk',
        stubble: true,
        eyepatch: true,
        frontHairStyle: 'none',
      });
      // Red bandana + Black Tricorn Hat
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      ctx.fillRect(72, 82, 112, 18);
      ctx.strokeRect(72, 82, 112, 18);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(30, 86);
      ctx.quadraticCurveTo(128, 12, 226, 86);
      ctx.quadraticCurveTo(176, 104, 128, 96);
      ctx.quadraticCurveTo(80, 104, 30, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold skull emblem on hat
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(128, 60, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(123, 59, 2.5, 0, Math.PI * 2);
      ctx.arc(133, 59, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'avatar_08': {
      // Piloto Espacial
      drawBackdrop(ctx, def, 'stars');
      // White space suit shoulders
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(26, 256);
      ctx.quadraticCurveTo(44, 186, 128, 186);
      ctx.quadraticCurveTo(212, 186, 230, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Chrome helmet
      const hG = ctx.createRadialGradient(104, 86, 14, 128, 124, 84);
      hG.addColorStop(0, '#ffffff');
      hG.addColorStop(0.7, '#cbd5e1');
      hG.addColorStop(1, '#64748b');
      ctx.fillStyle = hG;
      ctx.beginPath();
      ctx.arc(128, 124, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Holographic space visor
      const vG = ctx.createLinearGradient(76, 84, 180, 166);
      vG.addColorStop(0, '#0284c7');
      vG.addColorStop(0.5, '#0f172a');
      vG.addColorStop(1, '#22d3ee');
      ctx.fillStyle = vG;
      ctx.beginPath();
      ctx.ellipse(130, 128, 52, 42, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stars reflected on visor
      drawFourPointStar(ctx, 108, 114, 14, '#e0f2fe', 0.95);
      drawFourPointStar(ctx, 152, 138, 8, '#7dd3fc', 0.85);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(130, 128, 42, Math.PI * 1.12, Math.PI * 1.48);
      ctx.stroke();
      break;
    }

    case 'avatar_09': {
      // Raposa Mística
      drawBackdrop(ctx, def, 'embers');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Fiery tails behind
      ctx.fillStyle = '#ea580c';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 44, 240);
        ctx.bezierCurveTo(128 + side * 126, 178, 128 + side * 116, 104, 128 + side * 88, 92);
        ctx.bezierCurveTo(128 + side * 88, 134, 128 + side * 60, 176, 128 + side * 36, 224);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Big pointed fox ears
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(128 + side * 24, 88);
        ctx.lineTo(128 + side * 74, 24);
        ctx.lineTo(128 + side * 66, 114);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffedd5';
        ctx.beginPath();
        ctx.moveTo(128 + side * 34, 86);
        ctx.lineTo(128 + side * 64, 44);
        ctx.lineTo(128 + side * 56, 102);
        ctx.closePath();
        ctx.fill();
      }
      // Fox head
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(128, 68);
      ctx.bezierCurveTo(186, 68, 206, 130, 184, 168);
      ctx.lineTo(128, 206);
      ctx.lineTo(72, 168);
      ctx.bezierCurveTo(50, 130, 70, 68, 128, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White cheek tufts
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.moveTo(72, 168);
      ctx.quadraticCurveTo(100, 146, 128, 174);
      ctx.quadraticCurveTo(156, 146, 184, 168);
      ctx.lineTo(128, 206);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing amber eyes + forehead rune
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(128 + side * 28, 136, 13, 8, side * -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(128 + side * 28, 136, 3.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(128, 174, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawFourPointStar(ctx, 128, 104, 11, '#fef08a', 1);
      break;
    }

    case 'avatar_10': {
      // Lobo Glacial
      drawBackdrop(ctx, def, 'frost');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Fluffy frost mane
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(46, 256);
      ctx.lineTo(60, 166);
      ctx.lineTo(128, 180);
      ctx.lineTo(196, 166);
      ctx.lineTo(210, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wolf ears
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(128 + side * 22, 74);
        ctx.lineTo(128 + side * 66, 26);
        ctx.lineTo(128 + side * 64, 110);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Wolf head
      const wG = ctx.createLinearGradient(128, 56, 128, 212);
      wG.addColorStop(0, '#f8fafc');
      wG.addColorStop(1, '#94a3b8');
      ctx.fillStyle = wG;
      ctx.beginPath();
      ctx.moveTo(128, 60);
      ctx.lineTo(186, 116);
      ctx.lineTo(168, 178);
      ctx.lineTo(128, 214);
      ctx.lineTo(88, 178);
      ctx.lineTo(70, 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing icy eyes
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(128 + side * 14, 130);
        ctx.lineTo(128 + side * 44, 120);
        ctx.lineTo(128 + side * 36, 138);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Snout & nose
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(106, 166);
      ctx.lineTo(128, 152);
      ctx.lineTo(150, 166);
      ctx.lineTo(128, 206);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(128, 178, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'avatar_11': {
      // Dragão Esmeralda
      drawBackdrop(ctx, def, 'embers');
      drawDragonHead(ctx, '#34d399', '#059669', '#064e3b', '#fde047', '#b45309', '#fbbf24');
      break;
    }

    case 'avatar_12': {
      // Fantasma Espectral
      drawBackdrop(ctx, def, 'mist');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      // Billowing dark teal hood
      ctx.fillStyle = '#0f2d34';
      ctx.beginPath();
      ctx.moveTo(28, 256);
      ctx.bezierCurveTo(38, 120, 62, 34, 128, 34);
      ctx.bezierCurveTo(194, 34, 218, 120, 228, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Deep inner shadow
      ctx.fillStyle = '#041216';
      ctx.beginPath();
      ctx.ellipse(128, 138, 56, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      // Spectral glowing skull visage
      ctx.save();
      ctx.shadowColor = '#2dd4bf';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(128, 124, 42, Math.PI, 0);
      ctx.lineTo(164, 154);
      ctx.lineTo(148, 184);
      ctx.lineTo(108, 184);
      ctx.lineTo(92, 154);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#042f2e';
      ctx.beginPath();
      ctx.ellipse(110, 132, 12, 10, -0.15, 0, Math.PI * 2);
      ctx.ellipse(146, 132, 12, 10, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(110, 132, 5, 0, Math.PI * 2);
      ctx.arc(146, 132, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'avatar_13': {
      // Robô Cyber-W
      drawBackdrop(ctx, def, 'cyber');
      const mG = ctx.createLinearGradient(70, 50, 190, 220);
      mG.addColorStop(0, '#f1f5f9');
      mG.addColorStop(0.5, '#94a3b8');
      mG.addColorStop(1, '#334155');
      ctx.fillStyle = mG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Shoulders
      ctx.beginPath();
      ctx.moveTo(24, 256);
      ctx.lineTo(48, 184);
      ctx.lineTo(208, 184);
      ctx.lineTo(232, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Antenna fins
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 66, 114);
        ctx.lineTo(128 + side * 88, 42);
        ctx.lineTo(128 + side * 80, 138);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Mecha head
      ctx.beginPath();
      ctx.moveTo(76, 94);
      ctx.lineTo(100, 54);
      ctx.lineTo(156, 54);
      ctx.lineTo(180, 94);
      ctx.lineTo(172, 174);
      ctx.lineTo(128, 202);
      ctx.lineTo(84, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing cyan cyber visor + chest core
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(86, 116);
      ctx.lineTo(128, 130);
      ctx.lineTo(170, 116);
      ctx.lineTo(162, 146);
      ctx.lineTo(128, 158);
      ctx.lineTo(94, 146);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 224, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'avatar_14': {
      // Viking Trovão
      drawBackdrop(ctx, def, 'lightning');
      drawHeroPortrait(ctx, {
        skinTop: '#f5cfa6',
        skinBot: '#d99e6c',
        skinShadow: '#9e6741',
        shouldersColor: '#334155',
        shouldersTrim: '#fbbf24',
        eyeColorTop: '#7dd3fc',
        eyeColorBot: '#0284c7',
        glowingEyes: true,
        eyebrowColor: '#9a3412',
        browStyle: 'fierce',
        beardColor: '#b45309',
        frontHairStyle: 'none',
      });
      // Winged horned iron helm
      const iG = ctx.createLinearGradient(128, 34, 128, 106);
      iG.addColorStop(0, '#cbd5e1');
      iG.addColorStop(1, '#475569');
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 52, 86);
        ctx.bezierCurveTo(128 + side * 98, 72, 128 + side * 102, 34, 128 + side * 78, 22);
        ctx.bezierCurveTo(128 + side * 76, 48, 128 + side * 66, 60, 128 + side * 46, 68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = iG;
      ctx.beginPath();
      ctx.moveTo(68, 102);
      ctx.bezierCurveTo(68, 34, 188, 34, 188, 102);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(68, 86, 120, 16);
      ctx.strokeRect(68, 86, 120, 16);
      break;
    }

    case 'avatar_15': {
      // Fênix Solar
      drawBackdrop(ctx, def, 'embers');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      // Blazing wing plumes
      for (const side of [-1, 1]) {
        const wG = ctx.createLinearGradient(128, 48, 128 + side * 104, 210);
        wG.addColorStop(0, '#fef08a');
        wG.addColorStop(0.5, '#f97316');
        wG.addColorStop(1, '#dc2626');
        ctx.fillStyle = wG;
        ctx.beginPath();
        ctx.moveTo(128 + side * 30, 236);
        ctx.bezierCurveTo(128 + side * 124, 194, 128 + side * 116, 98, 128 + side * 96, 54);
        ctx.bezierCurveTo(128 + side * 78, 114, 128 + side * 54, 146, 128 + side * 24, 178);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Crown of flame feathers
      const fG = ctx.createLinearGradient(128, 18, 128, 216);
      fG.addColorStop(0, '#fef08a');
      fG.addColorStop(0.45, '#f97316');
      fG.addColorStop(1, '#b91c1c');
      ctx.fillStyle = fG;
      ctx.beginPath();
      ctx.moveTo(128, 18);
      ctx.lineTo(154, 72);
      ctx.lineTo(176, 56);
      ctx.lineTo(170, 134);
      ctx.lineTo(156, 224);
      ctx.lineTo(100, 224);
      ctx.lineTo(86, 134);
      ctx.lineTo(80, 56);
      ctx.lineTo(102, 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Radiant solar eyes + golden beak
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(128 + side * 12, 128);
        ctx.lineTo(128 + side * 40, 114);
        ctx.lineTo(128 + side * 32, 136);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(114, 140);
      ctx.lineTo(142, 140);
      ctx.lineTo(128, 178);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_16': {
      // Rainha Rubi
      drawBackdrop(ctx, def, 'rays');
      drawHeroPortrait(ctx, {
        skinTop: '#fff1e6',
        skinBot: '#f5ccb0',
        skinShadow: '#c78c78',
        feminine: true,
        shouldersColor: '#881337',
        shouldersTrim: '#facc15',
        collarColor: '#4c0519',
        backHairColor: '#e2e8f0',
        backHairStyle: 'bob',
        eyeColorTop: '#f43f5e',
        eyeColorBot: '#881337',
        eyebrowColor: '#64748b',
        browStyle: 'calm',
        mouthStyle: 'smile',
        blush: true,
        frontHairColor: '#f1f5f9',
        frontHairHighlight: '#ffffff',
        frontHairStyle: 'parted',
      });
      drawCrown(ctx, 74, 108, '#e11d48');
      break;
    }

    case 'avatar_17': {
      // Gato Gamer
      drawBackdrop(ctx, def, 'cyber');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Hoodie shoulders
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.moveTo(30, 256);
      ctx.quadraticCurveTo(50, 186, 128, 186);
      ctx.quadraticCurveTo(206, 186, 226, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cat ears
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(128 + side * 24, 82);
        ctx.lineTo(128 + side * 66, 30);
        ctx.lineTo(128 + side * 64, 114);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Cat head
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(128, 134, 62, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream muzzle
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(128, 156, 38, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Neon RGB gaming headset
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(128, 124, 72, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(128 + side * 66 - 14, 102, 28, 52, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(128 + side * 66, 128, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glowing neon gamer visor shades
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(78, 112, 100, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Cat nose + smirk
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(122, 150);
      ctx.lineTo(134, 150);
      ctx.lineTo(128, 158);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(116, 164);
      ctx.quadraticCurveTo(128, 174, 140, 164);
      ctx.stroke();
      break;
    }

    case 'avatar_18': {
      // Urso Polar
      drawBackdrop(ctx, def, 'frost');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Bear ears
      ctx.fillStyle = '#f8fafc';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(128 + side * 52, 74, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Bear shoulders + icy scarf
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(28, 256);
      ctx.quadraticCurveTo(46, 182, 128, 182);
      ctx.quadraticCurveTo(210, 182, 228, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Head
      const bG = ctx.createLinearGradient(128, 56, 128, 196);
      bG.addColorStop(0, '#ffffff');
      bG.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = bG;
      ctx.beginPath();
      ctx.ellipse(128, 128, 64, 58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Blue explorer scarf
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(56, 178, 144, 34, 16);
      ctx.fill();
      ctx.stroke();
      // Eyes & snout
      for (const side of [-1, 1]) {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(128 + side * 24, 118, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(128 + side * 24 - 2, 115, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(128, 142, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(114, 160);
      ctx.quadraticCurveTo(128, 168, 144, 158);
      ctx.stroke();
      break;
    }

    case 'avatar_19': {
      // Coruja Sábia
      drawBackdrop(ctx, def, 'stars');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Owl body + ear tufts
      const oG = ctx.createLinearGradient(128, 34, 128, 224);
      oG.addColorStop(0, '#d97706');
      oG.addColorStop(1, '#78350f');
      ctx.fillStyle = oG;
      ctx.beginPath();
      ctx.moveTo(64, 90);
      ctx.lineTo(54, 32);
      ctx.lineTo(100, 62);
      ctx.lineTo(156, 62);
      ctx.lineTo(202, 32);
      ctx.lineTo(192, 90);
      ctx.bezierCurveTo(208, 156, 198, 226, 188, 256);
      ctx.lineTo(68, 256);
      ctx.bezierCurveTo(58, 226, 48, 156, 64, 90);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Facial disc + huge golden eyes + brass spectacles
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(128 + side * 30, 122, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(128 + side * 30, 122, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(128 + side * 30, 122, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(128 + side * 30 - 4, 117, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Brass round glasses
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(128 + side * 30, 122, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Beak & scholar scarf
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(118, 134);
      ctx.lineTo(138, 134);
      ctx.lineTo(128, 162);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.roundRect(54, 186, 148, 32, 14);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_20': {
      // Campeão Supremo W
      drawBackdrop(ctx, def, 'rays');
      // Golden wings behind shoulders
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 44, 190);
        ctx.lineTo(128 + side * 116, 74);
        ctx.lineTo(128 + side * 102, 168);
        ctx.lineTo(128 + side * 78, 224);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      drawHeroPortrait(ctx, {
        skinTop: '#ffe4c4',
        skinBot: '#eab685',
        skinShadow: '#ba7c4d',
        shouldersColor: '#f59e0b',
        shouldersTrim: '#fef9c3',
        collarColor: '#ffffff',
        eyeColorTop: '#fef08a',
        eyeColorBot: '#f59e0b',
        glowingEyes: true,
        eyebrowColor: '#78350f',
        browStyle: 'fierce',
        mouthStyle: 'serious',
        frontHairStyle: 'none',
      });
      drawCrown(ctx, 76, 114, '#c084fc');
      break;
    }

    // ==================== 20 NOVOS AVATARES (21 - 40) ====================
    case 'avatar_21': {
      // Valquíria Celeste
      drawBackdrop(ctx, def, 'rays');
      drawHeroPortrait(ctx, {
        skinTop: '#fff0df',
        skinBot: '#f5c7a3',
        skinShadow: '#c78a6a',
        feminine: true,
        shouldersColor: '#f8fafc',
        shouldersTrim: '#f59e0b',
        collarColor: '#eab308',
        backHairColor: '#e2e8f0',
        backHairStyle: 'long',
        eyeColorTop: '#38bdf8',
        eyeColorBot: '#1d4ed8',
        eyebrowColor: '#94a3b8',
        browStyle: 'confident',
        mouthStyle: 'smile',
        blush: true,
        frontHairColor: '#f8fafc',
        frontHairHighlight: '#ffffff',
        frontHairStyle: 'parted',
      });
      // Winged golden valkyrie helm
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 52, 92);
        ctx.lineTo(128 + side * 98, 26);
        ctx.lineTo(128 + side * 86, 98);
        ctx.lineTo(128 + side * 66, 124);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      drawCrown(ctx, 78, 100, '#38bdf8');
      break;
    }

    case 'avatar_22': {
      // Ceifador Abissal
      drawBackdrop(ctx, def, 'mist');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.fillStyle = '#1e1035';
      ctx.beginPath();
      ctx.moveTo(22, 256);
      ctx.bezierCurveTo(36, 108, 62, 28, 128, 28);
      ctx.bezierCurveTo(194, 28, 220, 108, 234, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#070312';
      ctx.beginPath();
      ctx.ellipse(128, 138, 56, 70, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glowing amethyst-cyan skull mask
      ctx.save();
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 18;
      const skG = ctx.createLinearGradient(128, 84, 128, 198);
      skG.addColorStop(0, '#e0f2fe');
      skG.addColorStop(1, '#c084fc');
      ctx.fillStyle = skG;
      ctx.beginPath();
      ctx.arc(128, 126, 44, Math.PI, 0);
      ctx.lineTo(164, 160);
      ctx.lineTo(148, 196);
      ctx.lineTo(108, 196);
      ctx.lineTo(92, 160);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#090414';
      ctx.beginPath();
      ctx.ellipse(110, 134, 13, 10, -0.2, 0, Math.PI * 2);
      ctx.ellipse(146, 134, 13, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(110, 134, 5.5, 0, Math.PI * 2);
      ctx.arc(146, 134, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'avatar_23': {
      // Kitsune de Sakura
      drawBackdrop(ctx, def, 'sakura');
      // White fox ears
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(128 + side * 18, 76);
        ctx.lineTo(128 + side * 68, 22);
        ctx.lineTo(128 + side * 62, 102);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.moveTo(128 + side * 28, 76);
        ctx.lineTo(128 + side * 58, 38);
        ctx.lineTo(128 + side * 52, 92);
        ctx.closePath();
        ctx.fill();
      }
      drawHeroPortrait(ctx, {
        skinTop: '#fff5f7',
        skinBot: '#fde2e8',
        skinShadow: '#dba5b8',
        feminine: true,
        shouldersColor: '#be185d',
        shouldersTrim: '#fbcfe8',
        collarColor: '#ffffff',
        backHairColor: '#f8fafc',
        backHairStyle: 'long',
        eyeColorTop: '#fb7185',
        eyeColorBot: '#9f1239',
        eyebrowColor: '#94a3b8',
        browStyle: 'calm',
        mouthStyle: 'smile',
        blush: true,
        frontHairColor: '#ffffff',
        frontHairHighlight: '#fbcfe8',
        frontHairStyle: 'parted',
      });
      // Tilted painted red & white kitsune mask on upper right
      ctx.save();
      ctx.translate(174, 68);
      ctx.rotate(0.28);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-4, -2);
      ctx.moveTo(14, -6);
      ctx.lineTo(4, -2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'avatar_24': {
      // Tigre Relâmpago
      drawBackdrop(ctx, def, 'lightning');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Armored shoulders
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(22, 256);
      ctx.quadraticCurveTo(42, 182, 128, 182);
      ctx.quadraticCurveTo(214, 182, 234, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tiger ears
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.arc(128 + side * 52, 72, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // White storm tiger head
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(128, 130, 68, 60, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cobalt storm stripes
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(116, 74);
      ctx.lineTo(140, 74);
      ctx.lineTo(128, 108);
      ctx.closePath();
      ctx.fill();
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 66, 118);
        ctx.lineTo(128 + side * 38, 126);
        ctx.lineTo(128 + side * 64, 138);
        ctx.closePath();
        ctx.fill();
      }
      // Glowing cyan eyes + roaring fangs
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(128 + side * 26, 122, 12, 8, side * -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(128, 148, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(128, 174, 22, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 16, 164);
        ctx.lineTo(128 + side * 12, 178);
        ctx.lineTo(128 + side * 7, 164);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'avatar_25': {
      // Faraó Dourado
      drawBackdrop(ctx, def, 'dunes');
      // Striped blue-and-gold Nemes headdress
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(42, 232);
      ctx.bezierCurveTo(32, 118, 52, 34, 128, 34);
      ctx.bezierCurveTo(204, 34, 224, 118, 214, 232);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 8;
      for (let y = 64; y <= 212; y += 22) {
        ctx.beginPath();
        ctx.moveTo(48, y);
        ctx.lineTo(208, y);
        ctx.stroke();
      }
      drawHeroPortrait(ctx, {
        skinTop: '#fde047',
        skinBot: '#d97706',
        skinShadow: '#92400e',
        shouldersColor: '#1d4ed8',
        shouldersTrim: '#facc15',
        eyeColorTop: '#22d3ee',
        eyeColorBot: '#0891b2',
        glowingEyes: true,
        eyebrowColor: '#1e3a8a',
        browStyle: 'calm',
        mouthStyle: 'serious',
        frontHairStyle: 'none',
      });
      // Pharaoh chin beard + golden cobra uraeus
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(118, 178, 20, 48, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 64, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_26': {
      // Vampiro Carmesim
      drawBackdrop(ctx, def, 'blood_moon');
      // High gothic vampire collar
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(56, 204);
      ctx.lineTo(36, 112);
      ctx.lineTo(94, 152);
      ctx.lineTo(162, 152);
      ctx.lineTo(220, 112);
      ctx.lineTo(200, 204);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawHeroPortrait(ctx, {
        skinTop: '#e2e8f0',
        skinBot: '#cbd5e1',
        skinShadow: '#94a3b8',
        shouldersColor: '#0f172a',
        shouldersTrim: '#dc2626',
        collarColor: '#991b1b',
        backHairColor: '#cbd5e1',
        backHairStyle: 'bob',
        eyeColorTop: '#ef4444',
        eyeColorBot: '#7f1d1d',
        glowingEyes: true,
        eyebrowColor: '#475569',
        browStyle: 'fierce',
        mouthStyle: 'smirk',
        pointedEars: true,
        fangs: true,
        frontHairColor: '#e2e8f0',
        frontHairHighlight: '#ffffff',
        frontHairStyle: 'swept',
      });
      break;
    }

    case 'avatar_27': {
      // Ronin de Jade
      drawBackdrop(ctx, def, 'bamboo');
      drawHeroPortrait(ctx, {
        skinTop: '#f1caa3',
        skinBot: '#cc9768',
        skinShadow: '#7c5333',
        shouldersColor: '#1e293b',
        shouldersTrim: '#10b981',
        collarColor: '#059669',
        eyeColorTop: '#34d399',
        eyeColorBot: '#065f46',
        glowingEyes: true,
        eyebrowColor: '#0f172a',
        browStyle: 'fierce',
        mouthStyle: 'serious',
        frontHairStyle: 'none',
      });
      // Woven bamboo samurai kasa hat
      const kG = ctx.createLinearGradient(128, 30, 128, 112);
      kG.addColorStop(0, '#d97706');
      kG.addColorStop(1, '#78350f');
      ctx.fillStyle = kG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(16, 108);
      ctx.quadraticCurveTo(128, 12, 240, 108);
      ctx.quadraticCurveTo(128, 124, 16, 108);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_28': {
      // Sereia Abissal
      drawBackdrop(ctx, def, 'waves');
      drawHeroPortrait(ctx, {
        skinTop: '#ccfbf1',
        skinBot: '#99f6e4',
        skinShadow: '#2dd4bf',
        feminine: true,
        shouldersColor: '#0891b2',
        shouldersTrim: '#67e8f9',
        backHairColor: '#2dd4bf',
        backHairStyle: 'long',
        eyeColorTop: '#22d3ee',
        eyeColorBot: '#0f766e',
        eyebrowColor: '#0f766e',
        browStyle: 'calm',
        mouthStyle: 'smile',
        pointedEars: true,
        frontHairColor: '#5eead4',
        frontHairHighlight: '#ecfeff',
        frontHairStyle: 'parted',
      });
      // Coral & pearl tiara
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 34, 84);
        ctx.lineTo(128 + side * 56, 46);
        ctx.moveTo(128 + side * 44, 66);
        ctx.lineTo(128 + side * 66, 62);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(128, 84, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_29': {
      // Golem de Magma
      drawBackdrop(ctx, def, 'embers');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      // Craggy basalt boulder shoulders & head
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(18, 256);
      ctx.lineTo(36, 166);
      ctx.lineTo(84, 152);
      ctx.lineTo(172, 152);
      ctx.lineTo(220, 166);
      ctx.lineTo(238, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.moveTo(74, 106);
      ctx.lineTo(94, 48);
      ctx.lineTo(136, 40);
      ctx.lineTo(174, 66);
      ctx.lineTo(186, 128);
      ctx.lineTo(164, 194);
      ctx.lineTo(92, 194);
      ctx.lineTo(68, 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Blazing molten lava cracks + furnace eyes
      ctx.save();
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(116, 46);
      ctx.lineTo(124, 96);
      ctx.lineTo(154, 84);
      ctx.moveTo(86, 186);
      ctx.lineTo(128, 224);
      ctx.lineTo(170, 186);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 12, 128);
        ctx.lineTo(128 + side * 42, 116);
        ctx.lineTo(128 + side * 34, 138);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'avatar_30': {
      // Elfa da Floresta
      drawBackdrop(ctx, def, 'forest');
      drawHeroPortrait(ctx, {
        skinTop: '#ffeed9',
        skinBot: '#f3c59c',
        skinShadow: '#c78c65',
        feminine: true,
        shouldersColor: '#15803d',
        shouldersTrim: '#bef264',
        collarColor: '#14532d',
        backHairColor: '#eab308',
        backHairStyle: 'long',
        eyeColorTop: '#4ade80',
        eyeColorBot: '#15803d',
        eyebrowColor: '#a16207',
        browStyle: 'calm',
        mouthStyle: 'smile',
        blush: true,
        pointedEars: true,
        frontHairColor: '#facc15',
        frontHairHighlight: '#fef9c3',
        frontHairStyle: 'parted',
      });
      // Emerald leaf circlet
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(128 + i * 24, 78 + Math.abs(i) * 5);
        ctx.rotate(i * 0.25);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'avatar_31': {
      // Hacker Neon
      drawBackdrop(ctx, def, 'cyber');
      drawHeroPortrait(ctx, {
        skinTop: '#ffece4',
        skinBot: '#eec0b0',
        skinShadow: '#ba8278',
        feminine: true,
        shouldersColor: '#1e1b4b',
        shouldersTrim: '#22d3ee',
        backHairColor: '#1e1b4b',
        backHairStyle: 'hood',
        eyeColorTop: '#e879f9',
        eyeColorBot: '#701a75',
        eyebrowColor: '#581c87',
        browStyle: 'confident',
        mouthStyle: 'smirk',
        frontHairColor: '#a21caf',
        frontHairHighlight: '#f0abfc',
        frontHairStyle: 'bob',
      });
      // Glowing holographic cyberpunk visor
      ctx.save();
      ctx.shadowColor = '#e879f9';
      ctx.shadowBlur = 16;
      const vG = ctx.createLinearGradient(80, 110, 176, 138);
      vG.addColorStop(0, '#22d3ee');
      vG.addColorStop(0.5, '#e879f9');
      vG.addColorStop(1, '#38bdf8');
      ctx.fillStyle = vG;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(78, 110, 100, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'avatar_32': {
      // Anjo Serafim
      drawBackdrop(ctx, def, 'rays');
      // White feathered shoulder wings
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 44, 198);
        ctx.bezierCurveTo(128 + side * 114, 152, 128 + side * 116, 98, 128 + side * 96, 86);
        ctx.bezierCurveTo(128 + side * 80, 128, 128 + side * 66, 154, 128 + side * 48, 176);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      drawHeroPortrait(ctx, {
        skinTop: '#fff3e4',
        skinBot: '#f5ccb0',
        skinShadow: '#c79374',
        feminine: true,
        shouldersColor: '#f8fafc',
        shouldersTrim: '#facc15',
        backHairColor: '#fde047',
        backHairStyle: 'long',
        eyeColorTop: '#fde047',
        eyeColorBot: '#d97706',
        eyebrowColor: '#a16207',
        browStyle: 'calm',
        mouthStyle: 'smile',
        blush: true,
        frontHairColor: '#fef08a',
        frontHairHighlight: '#ffffff',
        frontHairStyle: 'parted',
      });
      // Radiant golden halo
      ctx.save();
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(128, 44, 52, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'avatar_33': {
      // Panda Lutador
      drawBackdrop(ctx, def, 'bamboo');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Martial arts shoulders
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(26, 256);
      ctx.quadraticCurveTo(46, 184, 128, 184);
      ctx.quadraticCurveTo(210, 184, 230, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Round black panda ears
      ctx.fillStyle = '#0f172a';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(128 + side * 54, 72, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // White panda head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(128, 134, 66, 58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red martial headband
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(62, 82, 132, 20);
      ctx.strokeRect(62, 82, 132, 20);
      // Black eye patches + determined eyes
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(128 + side * 26, 124, 18, 14, side * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(128 + side * 24, 124, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(128 + side * 24, 124, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(128, 148, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Confident martial grin
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(104, 162);
      ctx.quadraticCurveTo(128, 182, 152, 162);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_34': {
      // Rei Leão Real
      drawBackdrop(ctx, def, 'rays');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Thick fiery golden-orange lion mane
      const maneG = ctx.createRadialGradient(128, 138, 40, 128, 138, 108);
      maneG.addColorStop(0, '#f59e0b');
      maneG.addColorStop(1, '#9a3412');
      ctx.fillStyle = maneG;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const r = i % 2 === 0 ? 104 : 84;
        const px = 128 + Math.cos(a) * r;
        const py = 144 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Noble lion face
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(128, 140, 54, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(128, 164, 30, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(128 + side * 22, 128, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(128 + side * 22, 128, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.moveTo(116, 150);
      ctx.lineTo(140, 150);
      ctx.lineTo(128, 164);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCrown(ctx, 76, 98, '#e11d48');
      break;
    }

    case 'avatar_35': {
      // Bruxa Lunar
      drawBackdrop(ctx, def, 'stars');
      drawHeroPortrait(ctx, {
        skinTop: '#f8ecff',
        skinBot: '#e3c7f5',
        skinShadow: '#b086cc',
        feminine: true,
        shouldersColor: '#3b0764',
        shouldersTrim: '#fde047',
        backHairColor: '#7c3aed',
        backHairStyle: 'bob',
        eyeColorTop: '#e879f9',
        eyeColorBot: '#6d28d9',
        eyebrowColor: '#4c1d95',
        browStyle: 'confident',
        mouthStyle: 'smile',
        blush: true,
        pointedEars: true,
        frontHairColor: '#a855f7',
        frontHairHighlight: '#f5d0fe',
        frontHairStyle: 'bob',
      });
      // Wide moon witch hat + crescent moon pin
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(56, 94);
      ctx.quadraticCurveTo(88, 20, 150, 14);
      ctx.quadraticCurveTo(160, 56, 200, 94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(128, 94, 98, 20, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Golden crescent pin
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(112, 62, 14, 0.4, Math.PI * 1.8);
      ctx.arc(118, 60, 10, Math.PI * 1.75, 0.5, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'avatar_36': {
      // Ciborgue Titã
      drawBackdrop(ctx, def, 'cyber');
      const tG = ctx.createLinearGradient(64, 48, 192, 224);
      tG.addColorStop(0, '#94a3b8');
      tG.addColorStop(0.5, '#475569');
      tG.addColorStop(1, '#1e293b');
      ctx.fillStyle = tG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(18, 256);
      ctx.lineTo(42, 180);
      ctx.lineTo(214, 180);
      ctx.lineTo(238, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Heavy gunmetal titan helmet
      ctx.beginPath();
      ctx.moveTo(68, 102);
      ctx.bezierCurveTo(68, 42, 188, 42, 188, 102);
      ctx.lineTo(180, 176);
      ctx.lineTo(148, 206);
      ctx.lineTo(108, 206);
      ctx.lineTo(76, 176);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crimson glowing tactical optic visor
      ctx.save();
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(82, 114, 92, 26);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(86, 122, 68, 10);
      ctx.beginPath();
      ctx.arc(154, 127, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fecaca';
      ctx.beginPath();
      ctx.arc(154, 127, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'avatar_37': {
      // Corsária Estelar
      drawBackdrop(ctx, def, 'rays');
      drawHeroPortrait(ctx, {
        skinTop: '#ffead2',
        skinBot: '#f0bb8e',
        skinShadow: '#be7d58',
        feminine: true,
        shouldersColor: '#7c2d12',
        shouldersTrim: '#fbbf24',
        collarColor: '#f59e0b',
        backHairColor: '#92400e',
        backHairStyle: 'long',
        eyeColorTop: '#fbbf24',
        eyeColorBot: '#78350f',
        eyebrowColor: '#451a03',
        browStyle: 'confident',
        mouthStyle: 'smirk',
        blush: true,
        frontHairColor: '#b45309',
        frontHairHighlight: '#fcd34d',
        frontHairStyle: 'swept',
      });
      // Feathered sky-corsair hat + brass aviator goggles
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(64, 54);
      ctx.quadraticCurveTo(32, 12, 92, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(32, 86);
      ctx.quadraticCurveTo(128, 14, 224, 86);
      ctx.quadraticCurveTo(128, 104, 32, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Brass aviator goggles on brow
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(128 + side * 24, 86, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(128 + side * 24, 86, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'avatar_38': {
      // Demônio Ônix
      drawBackdrop(ctx, def, 'embers');
      // Curved obsidian demon horns
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128 + side * 34, 84);
        ctx.bezierCurveTo(128 + side * 88, 72, 128 + side * 94, 24, 128 + side * 62, 16);
        ctx.bezierCurveTo(128 + side * 66, 44, 128 + side * 46, 62, 128 + side * 20, 72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      drawHeroPortrait(ctx, {
        skinTop: '#64748b',
        skinBot: '#334155',
        skinShadow: '#0f172a',
        shouldersColor: '#1e1b4b',
        shouldersTrim: '#a855f7',
        eyeColorTop: '#fb923c',
        eyeColorBot: '#dc2626',
        glowingEyes: true,
        eyebrowColor: '#0f172a',
        browStyle: 'fierce',
        mouthStyle: 'serious',
        pointedEars: true,
        fangs: true,
        frontHairColor: '#0f172a',
        frontHairHighlight: '#6b21a8',
        frontHairStyle: 'spiky',
      });
      break;
    }

    case 'avatar_39': {
      // Guardião Astral
      drawBackdrop(ctx, def, 'stars');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      // Cosmic shoulders
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(32, 256);
      ctx.quadraticCurveTo(56, 188, 128, 188);
      ctx.quadraticCurveTo(200, 188, 224, 256);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Orbiting golden star rings behind head
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.save();
      ctx.translate(128, 120);
      ctx.rotate(-0.38);
      ctx.beginPath();
      ctx.ellipse(0, 0, 96, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(0.76);
      ctx.beginPath();
      ctx.ellipse(0, 0, 96, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Starry nebula silhouette head
      const nG = ctx.createRadialGradient(128, 118, 12, 128, 124, 68);
      nG.addColorStop(0, '#38bdf8');
      nG.addColorStop(0.55, '#6d28d9');
      nG.addColorStop(1, '#090d24');
      ctx.fillStyle = nG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(128, 124, 54, 64, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ornate golden masquerade constellation mask
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.quadraticCurveTo(100, 98, 128, 112);
      ctx.quadraticCurveTo(156, 98, 182, 118);
      ctx.lineTo(168, 146);
      ctx.quadraticCurveTo(128, 134, 88, 146);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.ellipse(128 + side * 22, 126, 11, 7, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      drawFourPointStar(ctx, 128, 98, 15, '#fef08a', 1);
      break;
    }

    case 'avatar_40': {
      // Dragão de Gelo
      drawBackdrop(ctx, def, 'frost');
      drawDragonHead(ctx, '#bae6fd', '#38bdf8', '#0369a1', '#e0f2fe', '#0284c7', '#e0f2fe', true);
      break;
    }
  }

  drawVignette(ctx);
  ctx.restore();
}
