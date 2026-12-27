import { ARENA_MAP, TERRAIN_ABYSS_LIMIT } from './data';
import { ArenaId, GraphicsQuality, SceneCloud, SceneProp } from './types';

export interface ArenaBackgroundInput {
  ctx: CanvasRenderingContext2D;
  arenaId: ArenaId;
  width: number;
  height: number;
  camX: number;
  time: number;
  wind: number;
  clouds: SceneCloud[];
  isBanner?: boolean;
  quality?: GraphicsQuality;
}

export interface ArenaTerrainInput {
  ctx: CanvasRenderingContext2D;
  arenaId: ArenaId;
  startX: number;
  endX: number;
  bottomY: number;
  step: number;
  getTerrainY: (x: number) => number;
  getCraterDepthAt?: (x: number) => number;
  time: number;
  wind: number;
  quality?: GraphicsQuality;
}

const SOFT_INK = '#23283b';

/**
 * Deterministic hash in [0, 1) for stable world-space pebbles, flowers & details
 */
function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Rich, smoothly shaded RPG cartoon cloud with sunlit top & cool underside
 */
function drawPaintedCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  topColor: string,
  bottomColor: string,
  edgeColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const grad = ctx.createLinearGradient(0, -24, 0, 22);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.68, topColor);
  grad.addColorStop(1, bottomColor);

  ctx.fillStyle = grad;
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.bezierCurveTo(-28, 12, -28, -4, -14, -6);
  ctx.bezierCurveTo(-12, -20, 8, -26, 18, -14);
  ctx.bezierCurveTo(28, -22, 46, -15, 45, -2);
  ctx.bezierCurveTo(58, -1, 58, 12, 44, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm sunlit crest highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(10, -11, 14, 5.5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(31, -8, 9, 3.8, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders the full animated multi-layer parallax sky, landmarks, water, aurora,
 * monorail, birds, butterflies & atmospheric particles for each arena.
 * Shared 1:1 between live matches AND the Title Menu Arena Banners!
 */
export function drawArenaBackdrop(input: ArenaBackgroundInput): void {
  const {
    ctx,
    arenaId,
    width,
    height,
    camX,
    time,
    wind,
    clouds,
    isBanner = false,
    quality = 'high',
  } = input;
  const theme = ARENA_MAP[arenaId];
  const s = isBanner ? Math.min(width / 540, height / 304) : Math.max(0.75, Math.min(1.15, height / 620));
  const isLow = quality === 'low';

  // 1. Rich Multi-Stop Atmospheric Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (arenaId === 'vale_verde') {
    skyGrad.addColorStop(0, '#1e88e5');
    skyGrad.addColorStop(0.42, '#5ec4ff');
    skyGrad.addColorStop(0.76, '#b7f0ff');
    skyGrad.addColorStop(1, '#e8ffd8');
  } else if (arenaId === 'deserto_dourado') {
    skyGrad.addColorStop(0, '#c2410c');
    skyGrad.addColorStop(0.36, '#f97316');
    skyGrad.addColorStop(0.72, '#fdba74');
    skyGrad.addColorStop(1, '#fef3c7');
  } else if (arenaId === 'pico_nevado') {
    skyGrad.addColorStop(0, '#0f2354');
    skyGrad.addColorStop(0.35, '#1d4ed8');
    skyGrad.addColorStop(0.72, '#7dd3fc');
    skyGrad.addColorStop(1, '#e0f2fe');
  } else if (arenaId === 'costa_tropical') {
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(0.38, '#22d3ee');
    skyGrad.addColorStop(0.74, '#a5f3fc');
    skyGrad.addColorStop(1, '#fef9c3');
  } else if (arenaId === 'jardim_sakura') {
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.36, '#93c5fd');
    skyGrad.addColorStop(0.72, '#fce7f3');
    skyGrad.addColorStop(1, '#fff1f2');
  } else if (arenaId === 'vulcao_abissal') {
    skyGrad.addColorStop(0, '#090407');
    skyGrad.addColorStop(0.38, '#2b0a10');
    skyGrad.addColorStop(0.72, '#7f1d1d');
    skyGrad.addColorStop(1, '#c2410c');
  } else if (arenaId === 'bosque_lunar') {
    skyGrad.addColorStop(0, '#030614');
    skyGrad.addColorStop(0.4, '#0d1438');
    skyGrad.addColorStop(0.76, '#1e1b4b');
    skyGrad.addColorStop(1, '#312e81');
  } else {
    skyGrad.addColorStop(0, '#1b1440');
    skyGrad.addColorStop(0.38, '#5b2c6f');
    skyGrad.addColorStop(0.72, '#e86f51');
    skyGrad.addColorStop(1, '#fcd34d');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Celestial Body + Volumetric Sunbeams / Aurora / Starfields
  if (arenaId === 'pico_nevado' && !isLow) {
    // Flowing Aurora Borealis ribbons across crisp alpine sky
    ctx.save();
    const ribbonCount = quality === 'medium' ? 2 : 3;
    for (let r = 0; r < ribbonCount; r++) {
      const baseY = height * (0.14 + r * 0.08);
      const aGrad = ctx.createLinearGradient(0, baseY - 38 * s, 0, baseY + 54 * s);
      if (r === 0) {
        aGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        aGrad.addColorStop(0.45, 'rgba(52, 211, 153, 0.28)');
        aGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else if (r === 1) {
        aGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        aGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.24)');
        aGrad.addColorStop(1, 'rgba(167, 139, 250, 0)');
      } else {
        aGrad.addColorStop(0, 'rgba(167, 139, 250, 0)');
        aGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.18)');
        aGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
      }
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.moveTo(-20, baseY + 50 * s);
      const stepX = Math.max(22, width / 20);
      for (let sx = -20; sx <= width + 30; sx += stepX) {
        const wave =
          Math.sin(sx * 0.0085 + time * (0.75 + r * 0.22) + r * 1.9) * (20 * s) +
          Math.cos(sx * 0.015 - time * 0.45 + r) * (9 * s);
        ctx.lineTo(sx, baseY + wave);
      }
      for (let sx = width + 30; sx >= -20; sx -= stepX) {
        const wave =
          Math.sin(sx * 0.0085 + time * (0.75 + r * 0.22) + r * 1.9) * (20 * s) +
          Math.cos(sx * 0.015 - time * 0.45 + r) * (9 * s);
        ctx.lineTo(sx, baseY + wave + (46 + r * 8) * s);
      }
      ctx.closePath();
      ctx.fill();
    }
    const starN = isBanner ? 12 : quality === 'medium' ? 14 : 24;
    for (let i = 0; i < starN; i++) {
      const sx = hash01(i * 13.7 + 1) * width;
      const sy = hash01(i * 29.3 + 2) * height * 0.34;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * (1.8 + (i % 4) * 0.5) + i * 2.1));
      ctx.fillStyle = `rgba(240, 249, 255, ${(twinkle * 0.8).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (1.1 + (i % 3) * 0.45) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (arenaId === 'bosque_lunar') {
    // Twinkling midnight constellation starfield
    const starN = isLow ? 14 : isBanner ? 22 : quality === 'medium' ? 28 : 44;
    for (let i = 0; i < starN; i++) {
      const sx = hash01(i * 17.3 + 4) * width;
      const sy = hash01(i * 31.1 + 7) * height * 0.48;
      const twinkle = 0.38 + 0.62 * Math.abs(Math.sin(time * (1.5 + (i % 5) * 0.4) + i * 1.9));
      ctx.fillStyle =
        i % 5 === 0
          ? `rgba(125, 211, 252, ${(twinkle * 0.9).toFixed(3)})`
          : `rgba(241, 245, 249, ${(twinkle * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (1.0 + (i % 3) * 0.5) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'vulcao_abissal' && !isLow) {
    // Subtle glowing volcanic ash sky haze
    const hazeGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.78,
      20 * s,
      width * 0.5,
      height * 0.78,
      width * 0.65
    );
    hazeGrad.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
    hazeGrad.addColorStop(0.55, 'rgba(185, 28, 28, 0.14)');
    hazeGrad.addColorStop(1, 'rgba(15, 5, 8, 0)');
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // Sun / Sunset / Full Moon / Blood Eclipse Disc + Radiant Glow
  const sunX =
    arenaId === 'arena_urbana'
      ? width * 0.52 - camX * 0.018
      : arenaId === 'deserto_dourado' || arenaId === 'costa_tropical'
      ? width * 0.76 - camX * 0.02
      : arenaId === 'bosque_lunar'
      ? width * 0.72 - camX * 0.015
      : arenaId === 'vulcao_abissal'
      ? width * 0.28 - camX * 0.015
      : width * 0.22 - camX * 0.022;
  const sunY =
    arenaId === 'arena_urbana'
      ? height * 0.44
      : arenaId === 'deserto_dourado'
      ? height * 0.25
      : arenaId === 'bosque_lunar'
      ? height * 0.22
      : arenaId === 'vulcao_abissal'
      ? height * 0.26
      : height * 0.2;
  const sunR =
    (arenaId === 'bosque_lunar'
      ? 44
      : arenaId === 'arena_urbana'
      ? 48
      : arenaId === 'deserto_dourado' || arenaId === 'costa_tropical'
      ? 40
      : 34) * s;

  if (!isLow) {
    const sunPulse = 1 + Math.sin(time * 1.15) * 0.055;
    const haloR = sunR * (arenaId === 'bosque_lunar' ? 4.0 : 4.7) * sunPulse;
    const glowGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, haloR);
    glowGrad.addColorStop(0, theme.sunGlow);
    glowGrad.addColorStop(0.45, theme.sunGlow.replace(/0\.\d+\)/, '0.24)'));
    glowGrad.addColorStop(0.75, theme.sunGlow.replace(/0\.\d+\)/, '0.07)'));
    glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Soft atmospheric horizon aerial perspective glow
    const horizGrad = ctx.createLinearGradient(0, height * 0.46, 0, height * 0.88);
    const horizTint =
      arenaId === 'vulcao_abissal'
        ? `rgba(249, 115, 22, ${(0.18 + Math.sin(time * 1.6) * 0.05).toFixed(3)})`
        : arenaId === 'bosque_lunar'
        ? 'rgba(129, 140, 248, 0.16)'
        : arenaId === 'pico_nevado'
        ? 'rgba(186, 230, 253, 0.22)'
        : arenaId === 'jardim_sakura'
        ? 'rgba(251, 207, 232, 0.24)'
        : arenaId === 'arena_urbana'
        ? 'rgba(251, 146, 60, 0.2)'
        : arenaId === 'deserto_dourado'
        ? 'rgba(254, 215, 170, 0.22)'
        : 'rgba(255, 255, 255, 0.18)';
    horizGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    horizGrad.addColorStop(0.55, horizTint);
    horizGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = horizGrad;
    ctx.fillRect(0, height * 0.46, width, height * 0.42);
  }

  // Volumetric animated light shafts across daylight, moonlit, snowy, and sunset arenas
  if (!isLow && arenaId !== 'vulcao_abissal') {
    ctx.save();
    ctx.translate(sunX, sunY);
    const tilt =
      arenaId === 'vale_verde' || arenaId === 'jardim_sakura' || arenaId === 'pico_nevado'
        ? 0.44 + Math.sin(time * 0.34) * 0.04
        : arenaId === 'arena_urbana'
        ? Math.sin(time * 0.25) * 0.05
        : -0.38 + Math.sin(time * 0.3) * 0.04;
    ctx.rotate(tilt);
    const beamLen = height * 0.95;
    const beamGrad = ctx.createLinearGradient(0, 0, 0, beamLen);
    beamGrad.addColorStop(
      0,
      arenaId === 'jardim_sakura'
        ? 'rgba(255, 228, 240, 0.24)'
        : arenaId === 'bosque_lunar'
        ? 'rgba(186, 230, 253, 0.16)'
        : arenaId === 'pico_nevado'
        ? 'rgba(224, 242, 254, 0.16)'
        : arenaId === 'arena_urbana'
        ? 'rgba(253, 186, 116, 0.2)'
        : 'rgba(255, 253, 224, 0.2)'
    );
    beamGrad.addColorStop(0.62, 'rgba(255, 255, 245, 0.06)');
    beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beamGrad;
    const beamRange = quality === 'medium' ? 1 : 2;
    for (let b = -beamRange; b <= beamRange; b++) {
      const shimmer = 0.68 + 0.32 * Math.sin(time * 0.95 + b * 1.45);
      ctx.globalAlpha = shimmer;
      ctx.beginPath();
      ctx.moveTo(b * 26 * s - 11 * s, 0);
      ctx.lineTo(b * 26 * s + 11 * s, 0);
      ctx.lineTo(b * 98 * s + 56 * s, beamLen);
      ctx.lineTo(b * 98 * s - 30 * s, beamLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp glowing celestial disc (Sun / Full Moon with craters / Volcanic Ember Moon)
  const sunDiscGrad = ctx.createRadialGradient(
    sunX - sunR * 0.2,
    sunY - sunR * 0.2,
    sunR * 0.1,
    sunX,
    sunY,
    sunR
  );
  if (arenaId === 'bosque_lunar') {
    sunDiscGrad.addColorStop(0, '#ffffff');
    sunDiscGrad.addColorStop(0.65, '#e0f2fe');
    sunDiscGrad.addColorStop(1, '#93c5fd');
  } else if (arenaId === 'vulcao_abissal') {
    sunDiscGrad.addColorStop(0, '#fef08a');
    sunDiscGrad.addColorStop(0.55, '#fb923c');
    sunDiscGrad.addColorStop(1, '#dc2626');
  } else {
    sunDiscGrad.addColorStop(0, '#ffffff');
    sunDiscGrad.addColorStop(0.55, theme.sunColor);
    sunDiscGrad.addColorStop(1, arenaId === 'arena_urbana' ? '#fb923c' : '#fde68a');
  }
  ctx.fillStyle = sunDiscGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  if (arenaId === 'bosque_lunar') {
    // Soft lunar craters on the giant full moon
    ctx.fillStyle = 'rgba(148, 163, 184, 0.26)';
    ctx.beginPath();
    ctx.arc(sunX - sunR * 0.28, sunY - sunR * 0.14, sunR * 0.22, 0, Math.PI * 2);
    ctx.arc(sunX + sunR * 0.25, sunY + sunR * 0.18, sunR * 0.16, 0, Math.PI * 2);
    ctx.arc(sunX + sunR * 0.08, sunY - sunR * 0.34, sunR * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Sculpted Floating Clouds (reduced count on Low graphics for speed)
  const cloudBottom =
    arenaId === 'vale_verde' || arenaId === 'costa_tropical'
      ? '#cfe9ff'
      : arenaId === 'jardim_sakura'
      ? '#fbcfe8'
      : arenaId === 'deserto_dourado'
      ? '#fed7aa'
      : arenaId === 'pico_nevado'
      ? '#cbd5e1'
      : arenaId === 'vulcao_abissal'
      ? '#311215'
      : arenaId === 'bosque_lunar'
      ? '#1e1b4b'
      : '#f9a8d4';
  const cloudEdge =
    arenaId === 'vulcao_abissal'
      ? 'rgba(249, 115, 22, 0.32)'
      : arenaId === 'bosque_lunar'
      ? 'rgba(147, 197, 253, 0.24)'
      : arenaId === 'arena_urbana'
      ? 'rgba(67, 20, 74, 0.28)'
      : 'rgba(30, 58, 102, 0.18)';

  const maxClouds = isLow ? Math.min(2, clouds.length) : clouds.length;
  for (let i = 0; i < maxClouds; i++) {
    const c = clouds[i]!;
    const span = width + 240 * s;
    const cx =
      (((c.x * (isBanner ? 0.55 : 1) + time * (10 + wind * 4.5) * c.speed - camX * 0.1) % span) +
        span) %
        span -
      120 * s;
    const cy = c.y * height * 0.36 + 34 * s + Math.sin(time * 0.7 + c.x * 0.01) * 3 * s;
    drawPaintedCloud(ctx, cx, cy, c.scale * s * (isBanner ? 0.82 : 1), theme.cloudColor, cloudBottom, cloudEdge);
  }

  // 4. Arena-Specific Rich Multi-Layer Landmarks!
  if (arenaId === 'vale_verde') {
    drawValeVerdeBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'deserto_dourado') {
    drawDesertBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'pico_nevado') {
    drawSnowPeakBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'costa_tropical') {
    drawCostaTropicalBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'jardim_sakura') {
    drawJardimSakuraBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'vulcao_abissal') {
    drawVulcaoAbissalBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else if (arenaId === 'bosque_lunar') {
    drawBosqueLunarBackdrop(ctx, width, height, camX, time, s, isBanner);
  } else {
    drawUrbanRooftopBackdrop(ctx, width, height, camX, time, s, isBanner);
  }

  // 5. Wind Ribbons when wind is strong (skipped on Low graphics)
  if (!isBanner && !isLow && Math.abs(wind) >= 2) {
    const dir = Math.sign(wind);
    const speed = 82 + Math.abs(wind) * 30;
    ctx.save();
    ctx.lineCap = 'round';
    const ribbonN = quality === 'medium' ? 2 : 4;
    for (let i = 0; i < ribbonN; i++) {
      const span = width + 260;
      const rawX = (time * speed * dir + i * (span / ribbonN)) % span;
      const wx = ((rawX + span) % span) - 130;
      const wy = height * (0.16 + i * 0.13) + Math.sin(time * 2.2 + i * 1.7) * 9;
      const len = 52 + Math.abs(wind) * 9;
      const alpha = Math.min(0.28, 0.09 + Math.abs(wind) * 0.026);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + dir * len * 0.55, wy - 6, wx + dir * len, wy + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Atmospheric Ambient Particles (scaled cleanly by graphics quality)
  if (!isLow) {
    drawArenaAtmosphereParticles(ctx, arenaId, width, height, camX, time, wind, s, isBanner, quality);
  }
}

/**
 * VALE VERDE — Rebuilt lush storybook RPG valley:
 * Snow-kissed emerald peaks, sunlit waterfall + sparkling winding valley river,
 * animated spinning wooden windmill, cozy hillside cottages with curling smoke,
 * gliding valley birds, and vibrant emerald meadows!
 */
function drawValeVerdeBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.11;
  const midOff = -camX * 0.2;
  const nearOff = -camX * 0.3;

  // Gliding distant valley birds in V-formations
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 58, 92, 0.58)';
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.lineCap = 'round';
  const birdCount = isBanner ? 3 : 5;
  for (let b = 0; b < birdCount; b++) {
    const span = width + 180;
    const bx = (((time * (22 + b * 4) + b * 190 - camX * 0.06) % span) + span) % span - 90;
    const by = height * (0.17 + (b % 3) * 0.055) + Math.sin(time * 1.9 + b * 1.7) * 7 * s;
    const flap = Math.sin(time * (6.2 + b * 0.7) + b * 2) * 4.2 * s;
    const wing = (5.5 + (b % 2) * 2.2) * s;
    ctx.beginPath();
    ctx.moveTo(bx - wing, by - flap);
    ctx.quadraticCurveTo(bx - wing * 0.4, by - 2.5 * s, bx, by);
    ctx.quadraticCurveTo(bx + wing * 0.4, by - 2.5 * s, bx + wing, by - flap);
    ctx.stroke();
  }
  ctx.restore();

  // Far Alpine-Emerald Mountain Range with sunlit snowcaps & shaded facets
  const farBaseY = height * (isBanner ? 0.68 : 0.67);
  const farGrad = ctx.createLinearGradient(0, farBaseY - 160 * s, 0, height * 0.85);
  farGrad.addColorStop(0, '#5d9ec9');
  farGrad.addColorStop(0.55, '#4b92b5');
  farGrad.addColorStop(1, '#79c2bd');

  const peakSpan = 260 * s;
  const firstPeak = Math.floor((-farOff - peakSpan) / peakSpan);
  const peakCount = Math.ceil(width / peakSpan) + 3;

  // Full far ridge silhouette
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(-40, height);
  for (let i = 0; i <= peakCount; i++) {
    const idx = firstPeak + i;
    const px = idx * peakSpan + farOff;
    const peakH = (95 + hash01(idx * 7.3) * 78) * s;
    const saddleH = (40 + hash01(idx * 11.1 + 3) * 30) * s;
    ctx.lineTo(px, farBaseY - peakH);
    ctx.lineTo(px + peakSpan * 0.52, farBaseY - saddleH);
  }
  ctx.lineTo(width + 60, height);
  ctx.closePath();
  ctx.fill();

  // Sunlit left mountain facets + crisp snowcaps
  for (let i = 0; i <= peakCount; i++) {
    const idx = firstPeak + i;
    const px = idx * peakSpan + farOff;
    const peakH = (95 + hash01(idx * 7.3) * 78) * s;
    const py = farBaseY - peakH;

    // Sunlit warm-ice left slope
    ctx.fillStyle = 'rgba(219, 244, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - peakSpan * 0.44, farBaseY - 22 * s);
    ctx.lineTo(px - peakSpan * 0.04, farBaseY - 12 * s);
    ctx.closePath();
    ctx.fill();

    // Snowcap on taller peaks
    if (peakH > 125 * s) {
      ctx.fillStyle = 'rgba(248, 253, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 28 * s, py + 32 * s);
      ctx.lineTo(px - 8 * s, py + 25 * s);
      ctx.lineTo(px + 6 * s, py + 34 * s);
      ctx.lineTo(px + 26 * s, py + 29 * s);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Soft golden-aqua atmospheric valley mist between mountains & hills
  const valleyMist = ctx.createLinearGradient(0, farBaseY - 35 * s, 0, height * 0.82);
  valleyMist.addColorStop(0, 'rgba(232, 255, 240, 0)');
  valleyMist.addColorStop(0.55, 'rgba(224, 252, 245, 0.34)');
  valleyMist.addColorStop(1, 'rgba(224, 252, 245, 0)');
  ctx.fillStyle = valleyMist;
  ctx.fillRect(0, farBaseY - 35 * s, width, height * 0.42);

  // Mid-Ground Emerald Terraced Hills + Animated Waterfall Cliff!
  const midBaseY = height * (isBanner ? 0.76 : 0.74);
  const midGrad = ctx.createLinearGradient(0, midBaseY - 90 * s, 0, height);
  midGrad.addColorStop(0, '#49b86c');
  midGrad.addColorStop(0.55, '#2f9659');
  midGrad.addColorStop(1, '#1f6f46');

  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let sx = -30; sx <= width + 60; sx += 36) {
    const wx = sx - midOff;
    const h =
      Math.sin(wx * 0.0052) * 34 * s +
      Math.cos(wx * 0.011 + 0.9) * 16 * s +
      42 * s;
    ctx.lineTo(sx, midBaseY - h);
  }
  ctx.lineTo(width + 60, height);
  ctx.closePath();
  ctx.fill();

  // Animated Waterfall pouring down a mossy rock bluff into a sparkling valley stream!
  const wfSpan = isBanner ? width * 1.2 : 980;
  const wfWorldX = isBanner ? width * 0.7 : 540;
  const wfScreenX = isBanner
    ? wfWorldX
    : (((wfWorldX + midOff) % wfSpan) + wfSpan) % wfSpan - 80;
  const wfTopY = midBaseY - 66 * s;
  const wfBotY = height * (isBanner ? 0.82 : 0.8);

  // Mossy cliff stone behind waterfall
  ctx.save();
  ctx.fillStyle = '#5c727a';
  ctx.beginPath();
  ctx.moveTo(wfScreenX - 38 * s, wfBotY);
  ctx.lineTo(wfScreenX - 28 * s, wfTopY - 8 * s);
  ctx.lineTo(wfScreenX + 26 * s, wfTopY - 6 * s);
  ctx.lineTo(wfScreenX + 42 * s, wfBotY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#475c66';
  ctx.beginPath();
  ctx.moveTo(wfScreenX + 10 * s, wfTopY - 6 * s);
  ctx.lineTo(wfScreenX + 26 * s, wfTopY - 6 * s);
  ctx.lineTo(wfScreenX + 42 * s, wfBotY);
  ctx.lineTo(wfScreenX + 12 * s, wfBotY);
  ctx.closePath();
  ctx.fill();

  // Cascading animated water column
  const wfGrad = ctx.createLinearGradient(wfScreenX, wfTopY, wfScreenX, wfBotY);
  wfGrad.addColorStop(0, '#e0faff');
  wfGrad.addColorStop(0.35, '#5eead4');
  wfGrad.addColorStop(0.85, '#38bdf8');
  wfGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = wfGrad;
  ctx.beginPath();
  ctx.roundRect(wfScreenX - 11 * s, wfTopY, 22 * s, wfBotY - wfTopY, 6 * s);
  ctx.fill();

  // Animated rushing vertical foam streaks inside waterfall
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = Math.max(1.2, 2.2 * s);
  ctx.lineCap = 'round';
  const wfH = wfBotY - wfTopY;
  for (let f = 0; f < 5; f++) {
    const flowPhase = (time * 1.85 + f * 0.21) % 1;
    const fx = wfScreenX + (f - 2) * 3.8 * s;
    const fy = wfTopY + flowPhase * (wfH - 14 * s);
    ctx.globalAlpha = Math.sin(flowPhase * Math.PI) * 0.9;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy + 13 * s);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Bubbling animated foam cloud at waterfall base
  for (let p = 0; p < 5; p++) {
    const bounce = Math.sin(time * 5.2 + p * 1.4) * 2.5 * s;
    ctx.fillStyle = 'rgba(240, 253, 255, 0.86)';
    ctx.beginPath();
    ctx.arc(wfScreenX + (p - 2) * 8.5 * s, wfBotY - 3 * s + bounce, (6.5 + (p % 2) * 3) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Near Sunlit Meadow Hills + Iconic Spinning Wooden Windmill & Valley Cottages!
  const nearBaseY = height * (isBanner ? 0.83 : 0.82);
  const nearGrad = ctx.createLinearGradient(0, nearBaseY - 72 * s, 0, height);
  nearGrad.addColorStop(0, '#6ed649');
  nearGrad.addColorStop(0.5, '#4bb539');
  nearGrad.addColorStop(1, '#2f822b');

  const getNearHillY = (sx: number) => {
    const wx = sx - nearOff;
    return nearBaseY - (Math.sin(wx * 0.0068 + 1.4) * 26 * s + Math.cos(wx * 0.013) * 11 * s + 24 * s);
  };

  // Animated Windmill perched on sunlit hill crest (drawn cleanly behind near hill rim or right on its ridge!)
  const millX = isBanner
    ? width * 0.26
    : (((320 + nearOff) % (width + 420)) + (width + 420)) % (width + 420) - 160;
  const millY = getNearHillY(millX) + 5 * s;

  // Draw near hill silhouette first, then perch windmill & cozy cottage right on the hill ridge
  ctx.fillStyle = nearGrad;
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let sx = -30; sx <= width + 60; sx += 28) {
    ctx.lineTo(sx, getNearHillY(sx));
  }
  ctx.lineTo(width + 60, height);
  ctx.closePath();
  ctx.fill();

  // Warm sunlit golden rim highlight along near hill top
  ctx.strokeStyle = 'rgba(217, 249, 157, 0.45)';
  ctx.lineWidth = Math.max(1.5, 2.6 * s);
  ctx.beginPath();
  for (let sx = -30; sx <= width + 60; sx += 28) {
    const hy = getNearHillY(sx);
    if (sx === -30) ctx.moveTo(sx, hy + 1);
    else ctx.lineTo(sx, hy + 1);
  }
  ctx.stroke();

  // Shimmering turquoise valley river ribbon winding near the base of the hills
  ctx.save();
  const riverY = nearBaseY - 4 * s;
  const rivGrad = ctx.createLinearGradient(0, riverY - 6 * s, 0, riverY + 18 * s);
  rivGrad.addColorStop(0, '#38bdf8');
  rivGrad.addColorStop(0.5, '#22d3ee');
  rivGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = rivGrad;
  ctx.beginPath();
  ctx.moveTo(-20, riverY + 4 * s);
  ctx.bezierCurveTo(width * 0.28, riverY - 8 * s, width * 0.62, riverY + 12 * s, width + 20, riverY - 4 * s);
  ctx.lineTo(width + 20, riverY + 16 * s);
  ctx.bezierCurveTo(width * 0.62, riverY + 26 * s, width * 0.28, riverY + 6 * s, -20, riverY + 18 * s);
  ctx.closePath();
  ctx.fill();

  // Sparkling animated water glints along the river
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.lineCap = 'round';
  for (let g = 0; g < 8; g++) {
    const gx = (((g * (width / 7) + time * 18) % (width + 40)) + (width + 40)) % (width + 40) - 20;
    const gy = riverY + 4 * s + Math.sin(gx * 0.015 + g) * 4 * s;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.8 + g * 1.9));
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.moveTo(gx - 8 * s, gy);
    ctx.lineTo(gx + 8 * s, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Iconic Animated RPG Wooden Windmill on the sunlit ridge!
  drawValleyWindmill(ctx, millX, millY, s * (isBanner ? 0.95 : 1.05), time);

  // Cozy thatched hillside cottage with softly rising chimney smoke
  const cottageX = isBanner
    ? width * 0.48
    : (((740 + nearOff) % (width + 460)) + (width + 460)) % (width + 460) - 180;
  const cottageY = getNearHillY(cottageX) + 4 * s;
  drawValleyCottage(ctx, cottageX, cottageY, s * (isBanner ? 0.85 : 0.95), time);
}

function drawValleyWindmill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Tapered cream plaster & stone mill tower
  const towerGrad = ctx.createLinearGradient(-16, -48, 16, 0);
  towerGrad.addColorStop(0, '#fef9e7');
  towerGrad.addColorStop(0.65, '#e7d7bc');
  towerGrad.addColorStop(1, '#bfa98a');
  ctx.fillStyle = towerGrad;
  ctx.strokeStyle = '#5c4028';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-10, -48);
  ctx.lineTo(10, -48);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stone foundation band
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-14.2, -13);
  ctx.lineTo(14.2, -13);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cozy arched timber door & glowing window
  ctx.fillStyle = '#7c4524';
  ctx.beginPath();
  ctx.roundRect(-4.5, -13, 9, 13, [4.5, 4.5, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.roundRect(-3.5, -31, 7, 8, [3, 3, 1, 1]);
  ctx.fill();
  ctx.stroke();

  // Terracotta domed cap roof
  const roofGrad = ctx.createLinearGradient(-14, -64, 14, -46);
  roofGrad.addColorStop(0, '#ef4444');
  roofGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = roofGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -47);
  ctx.quadraticCurveTo(0, -67, 14, -47);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Smoothly rotating 4-blade wooden lattice windmill sails!
  ctx.save();
  ctx.translate(0, -46);
  ctx.rotate(time * 0.68);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    // Wooden sail spar
    ctx.strokeStyle = '#5c3317';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    // Cream canvas sail panel
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(1.5, -32, 8.5, 23, 1.8);
    ctx.fill();
    ctx.stroke();
    // Lattice crossbars
    ctx.beginPath();
    ctx.moveTo(1.5, -24);
    ctx.lineTo(10, -24);
    ctx.moveTo(1.5, -16);
    ctx.lineTo(10, -16);
    ctx.stroke();
  }
  // Hub cap
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#5c3317';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawValleyCottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Rising soft chimney smoke puffs
  for (let p = 0; p < 3; p++) {
    const phase = (time * 0.5 + p * 0.33) % 1;
    const sx = 9 + Math.sin(time * 1.5 + p * 2) * 3 + phase * 8;
    const sy = -28 - phase * 24;
    ctx.fillStyle = `rgba(255, 255, 255, ${((1 - phase) * 0.55).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2 + phase * 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chimney
  ctx.fillStyle = '#9a3412';
  ctx.strokeStyle = '#5c2810';
  ctx.lineWidth = 1.3;
  ctx.fillRect(6, -28, 6, 12);
  ctx.strokeRect(6, -28, 6, 12);

  // Cottage wall
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(-13, -16, 26, 16, 2);
  ctx.fill();
  ctx.stroke();

  // Warm glowing windows & timber door
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-9, -11, 5, 5);
  ctx.fillRect(4, -11, 5, 5);
  ctx.fillStyle = '#7c4524';
  ctx.beginPath();
  ctx.roundRect(-2.5, -9, 5, 9, [2, 2, 0, 0]);
  ctx.fill();

  // Pitched cozy roof
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-17, -15);
  ctx.lineTo(0, -29);
  ctx.lineTo(17, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * CÂNION SOLAR / DESERTO DOURADO — Renewed with twin pyramids, stepped mesas,
 * sparkling turquoise oasis with swaying palms, heat-shimmer & soaring hawks!
 */
function drawDesertBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.12;
  const nearOff = -camX * 0.28;

  // Soaring desert hawks
  ctx.save();
  ctx.strokeStyle = 'rgba(124, 45, 18, 0.52)';
  ctx.lineWidth = Math.max(1.2, 1.7 * s);
  for (let i = 0; i < 3; i++) {
    const hx = (((time * (18 + i * 5) + i * 240 - camX * 0.05) % (width + 140)) + (width + 140)) % (width + 140) - 70;
    const hy = height * (0.18 + i * 0.06) + Math.sin(time * 1.4 + i * 2) * 8 * s;
    const wing = (6 + i) * s;
    const flap = Math.sin(time * 4.5 + i * 2.1) * 3 * s;
    ctx.beginPath();
    ctx.moveTo(hx - wing, hy - flap);
    ctx.quadraticCurveTo(hx, hy - 2 * s, hx + wing, hy - flap);
    ctx.stroke();
  }
  ctx.restore();

  // Far Stepped Mesas & Twin Golden Pyramids
  const farY = height * 0.72;
  ctx.fillStyle = '#d9774e';
  ctx.beginPath();
  ctx.moveTo(-40, height);
  for (let sx = -40; sx <= width + 80; sx += 90) {
    const wx = sx - farOff;
    const mesa = Math.sin(wx * 0.006) > 0.1 ? 68 * s : 30 * s;
    ctx.lineTo(sx, farY - mesa);
    ctx.lineTo(sx + 56, farY - mesa);
  }
  ctx.lineTo(width + 80, height);
  ctx.closePath();
  ctx.fill();

  // Twin Sunlit Golden Pyramids
  const pyrX = isBanner
    ? width * 0.34
    : (((420 + farOff) % (width + 480)) + (width + 480)) % (width + 480) - 180;
  const drawPyramid = (px: number, py: number, pw: number, ph: number) => {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(px, py - ph);
    ctx.lineTo(px - pw * 0.55, py);
    ctx.lineTo(px + pw * 0.08, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(px, py - ph);
    ctx.lineTo(px + pw * 0.08, py);
    ctx.lineTo(px + pw * 0.55, py);
    ctx.closePath();
    ctx.fill();
  };
  drawPyramid(pyrX, farY + 8 * s, 140 * s, 96 * s);
  drawPyramid(pyrX + 86 * s, farY + 12 * s, 96 * s, 66 * s);

  // Subtle golden heat-haze shimmer band
  const hazeGrad = ctx.createLinearGradient(0, farY - 12 * s, 0, height * 0.84);
  hazeGrad.addColorStop(0, 'rgba(254, 243, 199, 0)');
  hazeGrad.addColorStop(0.5, `rgba(254, 240, 138, ${(0.22 + Math.sin(time * 2.5) * 0.05).toFixed(3)})`);
  hazeGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
  ctx.fillStyle = hazeGrad;
  ctx.fillRect(0, farY - 12 * s, width, height * 0.3);

  // Rolling Golden Sand Dunes
  const nearY = height * 0.82;
  const duneGrad = ctx.createLinearGradient(0, nearY - 60 * s, 0, height);
  duneGrad.addColorStop(0, '#f2a944');
  duneGrad.addColorStop(0.6, '#d97736');
  duneGrad.addColorStop(1, '#9a4320');
  ctx.fillStyle = duneGrad;
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let sx = -30; sx <= width + 60; sx += 30) {
    const wx = sx - nearOff;
    const h = Math.sin(wx * 0.0072 + 1.2) * 26 * s + Math.cos(wx * 0.015) * 10 * s + 24 * s;
    ctx.lineTo(sx, nearY - h);
  }
  ctx.lineTo(width + 60, height);
  ctx.closePath();
  ctx.fill();

  // Sparkling Oasis Lagoon + Swaying Date Palms
  const oasisX = isBanner
    ? width * 0.72
    : (((820 + nearOff) % (width + 520)) + (width + 520)) % (width + 520) - 200;
  const oasisY = nearY - 8 * s;
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.ellipse(oasisX, oasisY + 6 * s, 52 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
  ctx.lineWidth = Math.max(1, 1.5 * s);
  const rippleShift = Math.sin(time * 2.6) * 8 * s;
  ctx.beginPath();
  ctx.moveTo(oasisX - 24 * s + rippleShift, oasisY + 5 * s);
  ctx.lineTo(oasisX - 4 * s + rippleShift, oasisY + 5 * s);
  ctx.moveTo(oasisX + 8 * s - rippleShift * 0.7, oasisY + 8 * s);
  ctx.lineTo(oasisX + 26 * s - rippleShift * 0.7, oasisY + 8 * s);
  ctx.stroke();

  // Two swaying oasis palms
  [-36 * s, 32 * s].forEach((dx, idx) => {
    const sway = Math.sin(time * 2.2 + idx * 1.4) * 4 * s;
    ctx.save();
    ctx.translate(oasisX + dx, oasisY + 4 * s);
    ctx.strokeStyle = '#7c4524';
    ctx.lineWidth = Math.max(2.5, 4.2 * s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dx * 0.12 + sway * 0.5, -24 * s, sway, -44 * s);
    ctx.stroke();
    for (let f = -2; f <= 2; f++) {
      const ang = f * 0.55 - Math.PI * 0.5 + sway * 0.02;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = Math.max(2, 3.2 * s);
      ctx.beginPath();
      ctx.moveTo(sway, -44 * s);
      ctx.quadraticCurveTo(
        sway + Math.cos(ang) * 14 * s,
        -44 * s + Math.sin(ang) * 10 * s - 4 * s,
        sway + Math.cos(ang) * 22 * s,
        -44 * s + Math.sin(ang) * 14 * s + 6 * s
      );
      ctx.stroke();
    }
    ctx.restore();
  });
}

/**
 * PICO NEVADO — Renewed with faceted crystalline glacier peaks,
 * glowing Alpine Timber Lodge with curling chimney smoke & snow ridges!
 */
function drawSnowPeakBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.12;
  const nearOff = -camX * 0.26;
  const farBaseY = height * 0.7;
  const peakSpan = 220 * s;
  const firstPeak = Math.floor((-farOff - peakSpan) / peakSpan);
  const peakCount = Math.ceil(width / peakSpan) + 3;

  // Faceted Glacier Mountain Range
  for (let i = 0; i <= peakCount; i++) {
    const idx = firstPeak + i;
    const px = idx * peakSpan + farOff;
    const peakH = (110 + hash01(idx * 9.1) * 75) * s;
    const py = farBaseY - peakH;

    // Shaded cobalt right face
    ctx.fillStyle = '#3b6496';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + peakSpan * 0.64, height);
    ctx.lineTo(px - peakSpan * 0.64, height);
    ctx.closePath();
    ctx.fill();

    // Sunlit glacier-white left face
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - peakSpan * 0.64, height);
    ctx.lineTo(px - peakSpan * 0.04, height);
    ctx.closePath();
    ctx.fill();

    // Soft ice-blue ridge highlight
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + peakSpan * 0.15, farBaseY + 20 * s);
    ctx.lineTo(px - peakSpan * 0.04, height);
    ctx.closePath();
    ctx.fill();
  }

  // Rolling Snow Hills
  const nearY = height * 0.82;
  const getSnowHillY = (sx: number) => {
    const wx = sx - nearOff;
    return nearY - (Math.sin(wx * 0.0064 + 1.1) * 26 * s + Math.cos(wx * 0.014) * 11 * s + 22 * s);
  };
  const hillGrad = ctx.createLinearGradient(0, nearY - 58 * s, 0, height);
  hillGrad.addColorStop(0, '#f0f9ff');
  hillGrad.addColorStop(0.55, '#bae6fd');
  hillGrad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let sx = -30; sx <= width + 60; sx += 28) {
    ctx.lineTo(sx, getSnowHillY(sx));
  }
  ctx.lineTo(width + 60, height);
  ctx.closePath();
  ctx.fill();

  // Cozy Illuminated Alpine Timber Lodge with warm glowing windows & rising smoke
  const lodgeX = isBanner
    ? width * 0.68
    : (((660 + nearOff) % (width + 460)) + (width + 460)) % (width + 460) - 180;
  const lodgeY = getSnowHillY(lodgeX) + 5 * s;

  ctx.save();
  ctx.translate(lodgeX, lodgeY);
  ctx.scale(s * (isBanner ? 0.9 : 1.05), s * (isBanner ? 0.9 : 1.05));

  // Rising warm chimney smoke puffs
  for (let p = 0; p < 3; p++) {
    const ph = (time * 0.52 + p * 0.33) % 1;
    ctx.fillStyle = `rgba(241, 245, 249, ${((1 - ph) * 0.58).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(12 + ph * 10 + Math.sin(time * 1.8 + p) * 2.5, -36 - ph * 26, 3.6 + ph * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timber cabin base
  ctx.fillStyle = '#7c4524';
  ctx.strokeStyle = '#3b1e0c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-20, -22, 40, 22, 2);
  ctx.fill();
  ctx.stroke();

  // Warm cozy golden windows with subtle flicker
  const glow = 0.85 + Math.sin(time * 4.2) * 0.12;
  ctx.fillStyle = `rgba(253, 224, 71, ${glow.toFixed(3)})`;
  ctx.fillRect(-14, -16, 8, 8);
  ctx.fillRect(6, -16, 8, 8);
  ctx.fillStyle = '#472410';
  ctx.fillRect(-3.5, -13, 7, 13);

  // Steep snow-covered A-frame chalet roof
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(-25, -20);
  ctx.lineTo(0, -40);
  ctx.lineTo(25, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * COBERTURA PÔR DO SOL / ARENA URBANA — Renewed with glowing sunset skyline towers,
 * pulsing aviation beacons, animated elevated Monorail train & warm rooftop haze!
 */
function drawUrbanRooftopBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.1;
  const nearOff = -camX * 0.24;

  // Distant violet skyline towers
  const farY = height * 0.78;
  const bSpan = 64 * s;
  const firstFar = Math.floor((-farOff - bSpan) / bSpan);
  const farCount = Math.ceil(width / bSpan) + 3;

  ctx.fillStyle = '#312154';
  for (let i = 0; i <= farCount; i++) {
    const idx = firstFar + i;
    const bx = idx * bSpan + farOff;
    const bw = (38 + hash01(idx * 5.7) * 28) * s;
    const bh = (65 + hash01(idx * 11.3) * 115) * s;
    ctx.fillRect(bx, farY - bh, bw, bh + height * 0.3);

    // Occasional glowing red rooftop aviation beacon
    if (hash01(idx * 17.9) > 0.62) {
      ctx.strokeStyle = '#4c3575';
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.5, farY - bh);
      ctx.lineTo(bx + bw * 0.5, farY - bh - 18 * s);
      ctx.stroke();
      const pulse = 0.3 + 0.7 * Math.abs(Math.sin(time * 2.6 + idx));
      ctx.fillStyle = `rgba(248, 113, 113, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx + bw * 0.5, farY - bh - 18 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#312154';
    }
  }

  // Elevated Monorail Viaduct + Smoothly Gliding Illuminated Train!
  const railY = height * (isBanner ? 0.68 : 0.69);
  ctx.fillStyle = '#1e1638';
  ctx.fillRect(0, railY, width, 8 * s);
  for (let px = (((nearOff * 0.7) % (90 * s)) + 90 * s) % (90 * s) - 45 * s; px < width + 45 * s; px += 90 * s) {
    ctx.fillRect(px, railY + 7 * s, 9 * s, height - railY);
  }

  const trainSpan = width + 320 * s;
  const trainX = (((time * 68 * s + 120 * s) % trainSpan) + trainSpan) % trainSpan - 180 * s;
  ctx.save();
  ctx.translate(trainX, railY - 12 * s);
  // Sleek train body
  const trGrad = ctx.createLinearGradient(0, 0, 0, 12 * s);
  trGrad.addColorStop(0, '#f8fafc');
  trGrad.addColorStop(0.55, '#cbd5e1');
  trGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = trGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, 128 * s, 11.5 * s, 5 * s);
  ctx.fill();
  // Warm lit passenger windows
  ctx.fillStyle = '#fef08a';
  for (let w = 0; w < 6; w++) {
    ctx.fillRect((12 + w * 18) * s, 3 * s, 12 * s, 4.5 * s);
  }
  // Headlight glow beam
  const headG = ctx.createLinearGradient(126 * s, 6 * s, 166 * s, 6 * s);
  headG.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  headG.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.moveTo(126 * s, 3 * s);
  ctx.lineTo(166 * s, -4 * s);
  ctx.lineTo(166 * s, 16 * s);
  ctx.lineTo(126 * s, 9 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Near Mid-Ground Illuminated City Buildings
  const nearY = height * 0.86;
  const nSpan = 88 * s;
  const firstNear = Math.floor((-nearOff - nSpan) / nSpan);
  const nearCount = Math.ceil(width / nSpan) + 3;

  for (let i = 0; i <= nearCount; i++) {
    const idx = firstNear + i;
    const bx = idx * nSpan + nearOff;
    const bw = (52 + hash01(idx * 9.3) * 34) * s;
    const bh = (55 + hash01(idx * 13.7) * 95) * s;
    ctx.fillStyle = '#1b1733';
    ctx.fillRect(bx, nearY - bh, bw, bh + height * 0.25);

    // Warm sunset rim along left/top building edge
    ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
    ctx.fillRect(bx, nearY - bh, 3 * s, bh);

    // Lit city windows grid
    const cols = Math.max(2, Math.floor((bw - 10 * s) / (11 * s)));
    const rows = Math.max(2, Math.floor((bh - 14 * s) / (12 * s)));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (hash01(idx * 31 + r * 7 + c * 13) > 0.42) {
          ctx.fillStyle = hash01(idx * 19 + r * 3 + c) > 0.72 ? '#7dd3fc' : '#fde047';
          ctx.fillRect(bx + (6 + c * 11) * s, nearY - bh + (8 + r * 12) * s, 5.5 * s, 6 * s);
        }
      }
    }
  }
}

/**
 * 4 NEW ARENAS BACKDROPS:
 * 1. COSTA TROPICAL (Bright #1)
 * 2. JARDIM SAKURA (Bright #2)
 * 3. CRATERA VULCÂNICA (Dark #1)
 * 4. BOSQUE LUNAR (Dark #2)
 */
function drawCostaTropicalBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.09;
  const seaY = height * (isBanner ? 0.64 : 0.63);

  // Coastal seagulls gliding over the bay
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(1.3, 1.8 * s);
  ctx.lineCap = 'round';
  const gullN = isBanner ? 3 : 5;
  for (let b = 0; b < gullN; b++) {
    const span = width + 180;
    const bx = (((time * (20 + b * 4) + b * 170 - camX * 0.05) % span) + span) % span - 90;
    const by = height * (0.18 + (b % 3) * 0.06) + Math.sin(time * 2.2 + b * 1.9) * 6 * s;
    const flap = Math.sin(time * (5.6 + b * 0.6) + b) * 4 * s;
    const wing = (6 + (b % 2) * 2) * s;
    ctx.beginPath();
    ctx.moveTo(bx - wing, by - flap);
    ctx.quadraticCurveTo(bx - wing * 0.4, by - 2.5 * s, bx, by);
    ctx.quadraticCurveTo(bx + wing * 0.4, by - 2.5 * s, bx + wing, by - flap);
    ctx.stroke();
  }
  ctx.restore();

  // Distant emerald tropical volcanic islands on the horizon
  const islandSpan = 340 * s;
  const firstIsl = Math.floor((-farOff - islandSpan) / islandSpan);
  const islCount = Math.ceil(width / islandSpan) + 2;
  for (let i = 0; i <= islCount; i++) {
    const idx = firstIsl + i;
    const ix = idx * islandSpan + farOff;
    const ih = (38 + hash01(idx * 9.7) * 44) * s;
    const iw = (120 + hash01(idx * 4.3) * 80) * s;
    const islGrad = ctx.createLinearGradient(0, seaY - ih, 0, seaY);
    islGrad.addColorStop(0, '#14b8a6');
    islGrad.addColorStop(1, '#0f766e');
    ctx.fillStyle = islGrad;
    ctx.beginPath();
    ctx.moveTo(ix - iw * 0.55, seaY + 4);
    ctx.quadraticCurveTo(ix - iw * 0.15, seaY - ih * 1.15, ix + iw * 0.08, seaY - ih * 0.9);
    ctx.quadraticCurveTo(ix + iw * 0.36, seaY - ih * 0.35, ix + iw * 0.55, seaY + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Sparkling turquoise tropical ocean
  const oceanGrad = ctx.createLinearGradient(0, seaY, 0, height);
  oceanGrad.addColorStop(0, '#0284c7');
  oceanGrad.addColorStop(0.35, '#06b6d4');
  oceanGrad.addColorStop(0.7, '#22d3ee');
  oceanGrad.addColorStop(1, '#67e8f9');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, seaY, width, height - seaY);

  // Shimmering wave crests & gentle white sailboats
  const boatSpan = 420 * s;
  const firstBoat = Math.floor((-farOff * 1.4 - boatSpan) / boatSpan);
  const boatCount = Math.ceil(width / boatSpan) + 2;
  for (let i = 0; i <= boatCount; i++) {
    const idx = firstBoat + i;
    if (hash01(idx * 15.1) < 0.35) continue;
    const bx = idx * boatSpan + farOff * 1.4 + Math.sin(time * 0.5 + idx) * 14 * s;
    const by = seaY + (14 + hash01(idx * 5.7) * 18) * s + Math.sin(time * 2.4 + idx) * 2.2 * s;
    // Hull
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(bx - 12 * s, by);
    ctx.lineTo(bx + 12 * s, by);
    ctx.lineTo(bx + 8 * s, by + 5 * s);
    ctx.lineTo(bx - 8 * s, by + 5 * s);
    ctx.closePath();
    ctx.fill();
    // Sail
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.moveTo(bx, by - 22 * s);
    ctx.lineTo(bx + 11 * s, by - 1 * s);
    ctx.lineTo(bx, by - 1 * s);
    ctx.closePath();
    ctx.fill();
  }

  // Animated sea-foam wave ribbons
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  for (let row = 0; row < 3; row++) {
    const wy = seaY + (12 + row * 18) * s;
    ctx.beginPath();
    for (let sx = -20; sx <= width + 30; sx += 34) {
      const yOff = Math.sin(sx * 0.03 + time * (2.2 + row * 0.5) + row) * 2.5 * s;
      if (sx === -20) ctx.moveTo(sx, wy + yOff);
      else ctx.lineTo(sx, wy + yOff);
    }
    ctx.stroke();
  }
}

function drawJardimSakuraBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.08;
  const midOff = -camX * 0.18;
  const farBaseY = height * (isBanner ? 0.68 : 0.67);

  // Iconic Snow-Capped Mount Fuji silhouette on the misty horizon
  const fujiX = width * 0.54 + farOff * 0.5;
  const fujiW = 240 * s;
  const fujiH = 148 * s;
  const fujiGrad = ctx.createLinearGradient(0, farBaseY - fujiH, 0, farBaseY);
  fujiGrad.addColorStop(0, '#818cf8');
  fujiGrad.addColorStop(0.55, '#93c5fd');
  fujiGrad.addColorStop(1, '#e0e7ff');
  ctx.fillStyle = fujiGrad;
  ctx.beginPath();
  ctx.moveTo(fujiX - fujiW, farBaseY + 20);
  ctx.quadraticCurveTo(fujiX - fujiW * 0.3, farBaseY - fujiH * 0.48, fujiX - 24 * s, farBaseY - fujiH);
  ctx.lineTo(fujiX + 24 * s, farBaseY - fujiH);
  ctx.quadraticCurveTo(fujiX + fujiW * 0.3, farBaseY - fujiH * 0.48, fujiX + fujiW, farBaseY + 20);
  ctx.closePath();
  ctx.fill();

  // Snow crown on Mount Fuji
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.moveTo(fujiX - 24 * s, farBaseY - fujiH);
  ctx.lineTo(fujiX + 24 * s, farBaseY - fujiH);
  ctx.lineTo(fujiX + 54 * s, farBaseY - fujiH + 42 * s);
  ctx.lineTo(fujiX + 18 * s, farBaseY - fujiH + 30 * s);
  ctx.lineTo(fujiX, farBaseY - fujiH + 44 * s);
  ctx.lineTo(fujiX - 20 * s, farBaseY - fujiH + 31 * s);
  ctx.lineTo(fujiX - 52 * s, farBaseY - fujiH + 42 * s);
  ctx.closePath();
  ctx.fill();

  // Soft blossom-pink mist over rolling spring hills
  const hillBaseY = height * (isBanner ? 0.76 : 0.75);
  const hillGrad = ctx.createLinearGradient(0, hillBaseY - 70 * s, 0, height);
  hillGrad.addColorStop(0, '#6ee7b7');
  hillGrad.addColorStop(0.55, '#34d399');
  hillGrad.addColorStop(1, '#059669');
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(-20, height);
  for (let sx = -20; sx <= width + 40; sx += 34) {
    const wx = sx - midOff;
    const h = Math.sin(wx * 0.0055) * 26 * s + Math.cos(wx * 0.011) * 12 * s + 34 * s;
    ctx.lineTo(sx, hillBaseY - h);
  }
  ctx.lineTo(width + 40, height);
  ctx.closePath();
  ctx.fill();

  // Distant pink sakura grove silhouettes + red tiered Pagoda landmark
  const pagSpan = isBanner ? width * 1.15 : 880;
  const pagX = isBanner
    ? width * 0.74
    : ((((460 + midOff) % pagSpan) + pagSpan) % pagSpan) - 40;
  const pagBaseY = hillBaseY - 28 * s;
  ctx.save();
  ctx.translate(pagX, pagBaseY);
  // 3-tier Japanese pagoda
  for (let tier = 0; tier < 3; tier++) {
    const tw = (36 - tier * 7) * s;
    const ty = -tier * 18 * s;
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(-tw * 0.55, ty - 14 * s, tw * 1.1, 14 * s);
    // Curved crimson roof
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.moveTo(-tw * 0.95, ty - 12 * s);
    ctx.quadraticCurveTo(0, ty - 23 * s, tw * 0.95, ty - 12 * s);
    ctx.lineTo(tw * 0.75, ty - 8 * s);
    ctx.lineTo(-tw * 0.75, ty - 8 * s);
    ctx.closePath();
    ctx.fill();
  }
  // Golden finial spire
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(0, -54 * s);
  ctx.lineTo(0, -68 * s);
  ctx.stroke();
  ctx.restore();

  // Soft pink blossom clouds along distant hillside
  const groveStep = 140 * s;
  const firstG = Math.floor((-midOff - groveStep) / groveStep);
  const gCount = Math.ceil(width / groveStep) + 2;
  for (let i = 0; i <= gCount; i++) {
    const idx = firstG + i;
    const gx = idx * groveStep + midOff;
    const gy = hillBaseY - (18 + hash01(idx * 5.9) * 18) * s + Math.sin(time * 1.4 + idx) * 1.2 * s;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(249, 168, 212, 0.75)' : 'rgba(251, 207, 232, 0.7)';
    ctx.beginPath();
    ctx.arc(gx, gy, 18 * s, 0, Math.PI * 2);
    ctx.arc(gx + 14 * s, gy + 4 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(gx - 13 * s, gy + 5 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVulcaoAbissalBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.1;
  const midOff = -camX * 0.22;
  const farBaseY = height * (isBanner ? 0.72 : 0.7);
  const lavaPulse = 0.75 + 0.25 * Math.sin(time * 2.8);

  // Towering smoking volcano cone in the background
  const vX = width * 0.62 + farOff * 0.45;
  const vH = 172 * s;
  const vW = 240 * s;
  // Eruption glow above crater mouth
  const craterGlow = ctx.createRadialGradient(vX, farBaseY - vH, 6 * s, vX, farBaseY - vH, 92 * s);
  craterGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.58 * lavaPulse).toFixed(3)})`);
  craterGlow.addColorStop(0.5, `rgba(220, 38, 38, ${(0.28 * lavaPulse).toFixed(3)})`);
  craterGlow.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = craterGlow;
  ctx.beginPath();
  ctx.arc(vX, farBaseY - vH, 92 * s, 0, Math.PI * 2);
  ctx.fill();

  // Basalt volcano silhouette
  ctx.fillStyle = '#1f0d11';
  ctx.beginPath();
  ctx.moveTo(vX - vW, height);
  ctx.lineTo(vX - 34 * s, farBaseY - vH);
  ctx.lineTo(vX + 34 * s, farBaseY - vH);
  ctx.lineTo(vX + vW, height);
  ctx.closePath();
  ctx.fill();

  // Glowing molten magma rivers coursing down the volcano flanks
  ctx.strokeStyle = `rgba(251, 146, 60, ${(0.82 * lavaPulse).toFixed(3)})`;
  ctx.lineWidth = Math.max(2, 4.2 * s);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(vX - 10 * s, farBaseY - vH + 2 * s);
  ctx.bezierCurveTo(vX - 38 * s, farBaseY - vH * 0.62, vX - 16 * s, farBaseY - vH * 0.35, vX - 74 * s, farBaseY + 25 * s);
  ctx.moveTo(vX + 12 * s, farBaseY - vH + 3 * s);
  ctx.bezierCurveTo(vX + 44 * s, farBaseY - vH * 0.56, vX + 26 * s, farBaseY - vH * 0.3, vX + 82 * s, farBaseY + 20 * s);
  ctx.stroke();

  // Jagged obsidian basalt mid-range ridges
  const peakSpan = 190 * s;
  const firstPeak = Math.floor((-midOff - peakSpan) / peakSpan);
  const peakCount = Math.ceil(width / peakSpan) + 3;
  ctx.fillStyle = '#14090c';
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let i = 0; i <= peakCount; i++) {
    const idx = firstPeak + i;
    const px = idx * peakSpan + midOff;
    const ph = (48 + hash01(idx * 8.3) * 62) * s;
    ctx.lineTo(px, farBaseY - ph);
    ctx.lineTo(px + peakSpan * 0.45, farBaseY - ph * 0.38);
  }
  ctx.lineTo(width + 40, height);
  ctx.closePath();
  ctx.fill();

  // Glowing distant magma lake along lower horizon
  const lakeGrad = ctx.createLinearGradient(0, farBaseY - 8 * s, 0, height);
  lakeGrad.addColorStop(0, `rgba(234, 88, 12, ${(0.45 * lavaPulse).toFixed(3)})`);
  lakeGrad.addColorStop(0.5, 'rgba(153, 27, 27, 0.35)');
  lakeGrad.addColorStop(1, 'rgba(20, 8, 10, 0.9)');
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, farBaseY - 8 * s, width, height - farBaseY + 12);
}

function drawBosqueLunarBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number,
  s: number,
  isBanner: boolean
): void {
  const farOff = -camX * 0.1;
  const midOff = -camX * 0.22;
  const farBaseY = height * (isBanner ? 0.7 : 0.68);

  // Far misty midnight indigo hills
  const farGrad = ctx.createLinearGradient(0, farBaseY - 90 * s, 0, height);
  farGrad.addColorStop(0, '#1e1b4b');
  farGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(-20, height);
  for (let sx = -20; sx <= width + 40; sx += 38) {
    const wx = sx - farOff;
    const h = Math.sin(wx * 0.0046) * 34 * s + Math.cos(wx * 0.01) * 14 * s + 52 * s;
    ctx.lineTo(sx, farBaseY - h);
  }
  ctx.lineTo(width + 40, height);
  ctx.closePath();
  ctx.fill();

  // Glowing moonlight mist band drifting through the dark forest
  const mistGrad = ctx.createLinearGradient(0, farBaseY - 24 * s, 0, height * 0.85);
  mistGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
  mistGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.14)');
  mistGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, farBaseY - 24 * s, width, height * 0.42);

  // Silhouette wall of tall nocturnal pines along mid-ground ridge
  const treeStep = 58 * s;
  const firstT = Math.floor((-midOff - treeStep) / treeStep);
  const tCount = Math.ceil(width / treeStep) + 2;
  const midY = height * (isBanner ? 0.79 : 0.77);
  ctx.fillStyle = '#091024';
  ctx.fillRect(0, midY, width, height - midY);
  for (let i = 0; i <= tCount; i++) {
    const idx = firstT + i;
    const tx = idx * treeStep + midOff;
    const th = (42 + hash01(idx * 11.7) * 44) * s;
    const tw = (18 + hash01(idx * 6.3) * 12) * s;
    ctx.fillStyle = '#0c1631';
    ctx.beginPath();
    ctx.moveTo(tx, midY - th);
    ctx.lineTo(tx - tw, midY + 4);
    ctx.lineTo(tx + tw, midY + 4);
    ctx.closePath();
    ctx.fill();
    // Subtle silver moonlit rim on right slope
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
    ctx.lineWidth = Math.max(1, 1.4 * s);
    ctx.beginPath();
    ctx.moveTo(tx, midY - th);
    ctx.lineTo(tx + tw * 0.72, midY - th * 0.25);
    ctx.stroke();
  }
}

/**
 * Atmospheric ambient particles scaled cleanly by GraphicsQuality.
 */
function drawArenaAtmosphereParticles(
  ctx: CanvasRenderingContext2D,
  arenaId: ArenaId,
  width: number,
  height: number,
  camX: number,
  time: number,
  wind: number,
  s: number,
  isBanner: boolean,
  quality: GraphicsQuality = 'high'
): void {
  const qScale = quality === 'medium' ? 0.55 : 1;
  ctx.save();

  if (arenaId === 'vale_verde') {
    // Gliding distant meadow birds for lively sky motion
    if (!isBanner) {
      const birdCount = Math.max(2, Math.round(4 * qScale));
      ctx.strokeStyle = 'rgba(30, 58, 102, 0.46)';
      ctx.lineWidth = Math.max(1.2, 1.5 * s);
      ctx.lineCap = 'round';
      for (let b = 0; b < birdCount; b++) {
        const span = width + 180;
        const bx = (((b * 230 + time * (28 + b * 6 + wind * 5) - camX * 0.14) % span) + span) % span - 90;
        const by = height * (0.14 + (b % 3) * 0.07) + Math.sin(time * 1.8 + b * 2.1) * 10 * s;
        const flap = Math.sin(time * 7.2 + b * 1.7) * 4.5 * s;
        const wingW = (5.5 + (b % 2) * 1.8) * s;
        ctx.beginPath();
        ctx.moveTo(bx - wingW, by - flap);
        ctx.quadraticCurveTo(bx - wingW * 0.45, by - 3.5 * s - flap * 0.4, bx, by);
        ctx.quadraticCurveTo(bx + wingW * 0.45, by - 3.5 * s - flap * 0.4, bx + wingW, by - flap);
        ctx.stroke();
      }
    }

    const bCount = Math.max(2, Math.round((isBanner ? 3 : 6) * qScale));
    const bColors = ['#fde047', '#38bdf8', '#fb7185', '#f9a8d4', '#a7f3d0'];
    for (let i = 0; i < bCount; i++) {
      const span = width + 100;
      const bx = (((i * 175 + time * (24 + i * 5) - camX * 0.26) % span) + span) % span - 50;
      const by = height * (0.46 + (i % 3) * 0.12) + Math.sin(time * 2.6 + i * 2.3) * 20 * s;
      const flap = Math.abs(Math.sin(time * 13 + i * 1.9));
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(time * 2 + i) * 0.22);
      ctx.fillStyle = bColors[i % bColors.length];
      ctx.beginPath();
      ctx.ellipse(-2.5 * s, -2 * s, 3.8 * s * (0.35 + flap * 0.65), 2.8 * s, -0.35, 0, Math.PI * 2);
      ctx.ellipse(2.5 * s, -2 * s, 3.8 * s * (0.35 + flap * 0.65), 2.8 * s, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const count = Math.max(6, Math.round((isBanner ? 11 : 22) * qScale));
    for (let i = 0; i < count; i++) {
      const seed = i * 97.3;
      const spanW = width + 80;
      const spanH = height * 0.85;
      const driftX = time * (14 + wind * 8 + (i % 3) * 4) - camX * 0.22;
      const driftY = Math.sin(time * 1.4 + seed) * 16 * s - time * 6;
      const mx = ((((seed * 19 + driftX) % spanW) + spanW) % spanW) - 40;
      const my = ((((seed * 13 + driftY) % spanH) + spanH) % spanH) + 20;
      const alpha = 0.28 + 0.28 * Math.sin(time * 2.4 + seed);
      const r = (1.6 + (i % 3) * 0.75) * s;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 255, 255, ${alpha.toFixed(3)})` : `rgba(254, 240, 138, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'pico_nevado') {
    const count = Math.max(10, Math.round((isBanner ? 20 : 40) * qScale));
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const seed = i * 73.1;
      const spanW = width + 80;
      const spanH = height * 0.92;
      const driftX = time * (12 + wind * 11 + layer * 9) + Math.sin(time * 1.6 + seed) * 18 - camX * (0.12 + layer * 0.08);
      const driftY = time * (22 + layer * 14);
      const mx = ((((seed * 23 + driftX) % spanW) + spanW) % spanW) - 40;
      const my = ((((seed * 17 + driftY) % spanH) + spanH) % spanH);
      ctx.globalAlpha = 0.38 + layer * 0.22;
      ctx.fillStyle = layer === 2 && i % 4 === 0 ? '#bae6fd' : '#ffffff';
      ctx.beginPath();
      ctx.arc(mx, my, (1.4 + layer * 1.0) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'jardim_sakura') {
    // Distant drifting warm paper sky lanterns rising softly
    if (!isBanner) {
      const lanternN = Math.max(2, Math.round(4 * qScale));
      for (let l = 0; l < lanternN; l++) {
        const spanW = width + 120;
        const spanH = height * 0.62;
        const lx = ((((l * 210 + time * (8 + wind * 3) + Math.sin(time * 0.9 + l) * 16 - camX * 0.12) % spanW) + spanW) % spanW) - 60;
        const ly = height * 0.1 + (((((l * 130 - time * (9 + l * 1.5)) % spanH) + spanH) % spanH));
        const glow = 0.55 + 0.3 * Math.sin(time * 3.1 + l * 1.9);
        ctx.globalAlpha = glow * 0.35;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(lx, ly, 8.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = glow * 0.85;
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 2.8 * s, 3.8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Gently fluttering 3D-tumbling pink cherry blossom petals drifting in the wind
    const count = Math.max(10, Math.round((isBanner ? 16 : 32) * qScale));
    for (let i = 0; i < count; i++) {
      const seed = i * 67.3;
      const spanW = width + 90;
      const spanH = height * 0.92;
      const driftX = time * (19 + wind * 12 + (i % 3) * 6) + Math.sin(time * 1.9 + seed) * 22 - camX * 0.2;
      const driftY = time * (15 + (i % 3) * 8) + Math.cos(time * 1.4 + seed) * 6;
      const mx = ((((seed * 21 + driftX) % spanW) + spanW) % spanW) - 45;
      const my = ((((seed * 15 + driftY) % spanH) + spanH) % spanH);
      const tumble = 0.45 + 0.55 * Math.abs(Math.cos(time * 2.8 + seed));
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(time * 1.9 + seed);
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#f472b6' : '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, 0, (3.4 + (i % 2) * 1.2) * s, 2.0 * s * tumble, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (arenaId === 'vulcao_abissal') {
    // Rising fiery volcanic embers & glowing ash sparks with soft thermal halos
    const count = Math.max(10, Math.round((isBanner ? 16 : 32) * qScale));
    for (let i = 0; i < count; i++) {
      const seed = i * 83.7;
      const spanW = width + 80;
      const spanH = height * 0.92;
      const driftX = time * (12 + wind * 9) + Math.sin(time * 2.4 + seed) * 22 - camX * 0.18;
      const driftY = -time * (26 + (i % 4) * 10);
      const mx = ((((seed * 19 + driftX) % spanW) + spanW) % spanW) - 40;
      const my = ((((seed * 13 + driftY) % spanH) + spanH) % spanH);
      const glow = 0.45 + 0.52 * Math.sin(time * 4.8 + seed);
      const r = (1.5 + (i % 3) * 0.75) * s;
      ctx.globalAlpha = glow * 0.3;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(mx, my, r * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glow;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#fb923c';
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'bosque_lunar') {
    // Occasional gentle shooting star streaking across the midnight canopy sky
    if (!isBanner) {
      const cycle = time % 7.5;
      if (cycle < 0.85) {
        const p = cycle / 0.85;
        const sx = width * 0.18 + p * width * 0.34;
        const sy = height * 0.1 + p * height * 0.16;
        const fade = Math.sin(p * Math.PI);
        const tailGrad = ctx.createLinearGradient(sx, sy, sx - 58 * s, sy - 24 * s);
        tailGrad.addColorStop(0, `rgba(224, 242, 254, ${(fade * 0.9).toFixed(3)})`);
        tailGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2.0 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 58 * s, sy - 24 * s);
        ctx.stroke();
      }
    }
    // Mystical bobbing cyan & pale-gold fireflies with luminous halos
    const count = Math.max(8, Math.round((isBanner ? 14 : 26) * qScale));
    for (let i = 0; i < count; i++) {
      const seed = i * 79.1;
      const spanW = width + 80;
      const spanH = height * 0.72;
      const driftX = time * (8 + wind * 4) + Math.sin(time * 1.3 + seed) * 24 - camX * 0.22;
      const driftY = Math.cos(time * 1.7 + seed) * 18 * s;
      const mx = ((((seed * 23 + driftX) % spanW) + spanW) % spanW) - 40;
      const my = height * 0.22 + ((((seed * 17 + driftY) % spanH) + spanH) % spanH);
      const pulse = 0.32 + 0.68 * Math.abs(Math.sin(time * 2.5 + seed));
      const r = (1.6 + (i % 2) * 0.9) * s;
      const col = i % 3 === 0 ? '#fef08a' : '#67e8f9';
      ctx.globalAlpha = pulse * 0.26;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(mx, my, r * 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx, my, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Costa Tropical seagulls / Deserto Dourado sand ribbons / Arena Urbana sunset birds & warm bokeh
    if (!isBanner && (arenaId === 'costa_tropical' || arenaId === 'arena_urbana')) {
      const birdCount = Math.max(2, Math.round(3 * qScale));
      ctx.strokeStyle =
        arenaId === 'costa_tropical' ? 'rgba(255, 255, 255, 0.75)' : 'rgba(59, 25, 74, 0.5)';
      ctx.lineWidth = Math.max(1.3, 1.6 * s);
      ctx.lineCap = 'round';
      for (let b = 0; b < birdCount; b++) {
        const span = width + 180;
        const bx = (((b * 260 + time * (32 + b * 6 + wind * 5) - camX * 0.14) % span) + span) % span - 90;
        const by = height * (0.15 + (b % 3) * 0.08) + Math.sin(time * 2.0 + b * 1.9) * 10 * s;
        const flap = Math.sin(time * 6.8 + b * 1.6) * 4.5 * s;
        const wingW = (6.2 + (b % 2) * 1.8) * s;
        ctx.beginPath();
        ctx.moveTo(bx - wingW, by - flap);
        ctx.quadraticCurveTo(bx - wingW * 0.45, by - 3.5 * s - flap * 0.4, bx, by);
        ctx.quadraticCurveTo(bx + wingW * 0.45, by - 3.5 * s - flap * 0.4, bx + wingW, by - flap);
        ctx.stroke();
      }
    }
    if (!isBanner && arenaId === 'deserto_dourado') {
      // Shimmering translucent golden sand-wind ribbons gliding across the dunes
      const ribCount = Math.max(2, Math.round(3 * qScale));
      ctx.lineCap = 'round';
      for (let r = 0; r < ribCount; r++) {
        const span = width + 260;
        const rx = ((((time * (48 + r * 14 + wind * 12) + r * 240 - camX * 0.18) % span) + span) % span) - 130;
        const ry = height * (0.58 + r * 0.09) + Math.sin(time * 2.1 + r * 1.7) * 8 * s;
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.22)';
        ctx.lineWidth = (2.4 + r * 0.6) * s;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 46 * s, ry - 9 * s, rx + 96 * s, ry + 3 * s);
        ctx.stroke();
      }
    }
    const count = Math.max(7, Math.round((isBanner ? 11 : 20) * qScale));
    const color =
      arenaId === 'costa_tropical'
        ? '#ffffff'
        : arenaId === 'deserto_dourado'
        ? '#fef08a'
        : '#fde68a';
    for (let i = 0; i < count; i++) {
      const seed = i * 89.7;
      const spanW = width + 80;
      const spanH = height * 0.84;
      const driftX = time * (16 + wind * 10 + (i % 3) * 5) - camX * 0.2;
      const driftY = Math.sin(time * 1.5 + seed) * 14 * s - time * (arenaId === 'arena_urbana' ? 11 : 3);
      const mx = ((((seed * 17 + driftX) % spanW) + spanW) % spanW) - 40;
      const my = ((((seed * 11 + driftY) % spanH) + spanH) % spanH) + 20;
      const pulse = 0.28 + 0.3 * Math.sin(time * 2.5 + seed);
      const r = (1.6 + (i % 2) * 1.15) * s;
      ctx.globalAlpha = pulse * 0.32;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(mx, my, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Upgraded Animated World-Space Environment Props (swaying storybook trees,
 * mossy stones, desert cacti & sandstone obelisks, snow pines & crystal clusters,
 * rooftop vents with spinning fans & warm glowing streetlamps).
 */
export function drawArenaProp(
  ctx: CanvasRenderingContext2D,
  arenaId: ArenaId,
  x: number,
  y: number,
  scale: number,
  time: number,
  wind: number,
  variantIndex = 0
): void {
  const sway = Math.sin(time * 2.1 + x * 0.015) * (0.04 + Math.abs(wind) * 0.006) + wind * 0.008;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (arenaId === 'vale_verde') {
    if (variantIndex % 3 === 1) {
      // Lush Storybook RPG Oak Tree with layered sunlit emerald canopy & sway
      ctx.fillStyle = 'rgba(20, 45, 22, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 28, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Textured curved bark trunk
      const trunkG = ctx.createLinearGradient(-10, -45, 10, 0);
      trunkG.addColorStop(0, '#9c5a2d');
      trunkG.addColorStop(0.55, '#733e1c');
      trunkG.addColorStop(1, '#4a240e');
      ctx.fillStyle = trunkG;
      ctx.strokeStyle = '#3b1e0c';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(-7, -20, -6, -42);
      ctx.lineTo(7, -42);
      ctx.quadraticCurveTo(8, -18, 12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Swaying puffy foliage clusters
      ctx.save();
      ctx.translate(0, -42);
      ctx.rotate(sway);
      const puffs = [
        { x: -20, y: -6, r: 19, c1: '#4ade80', c2: '#15803d' },
        { x: 20, y: -4, r: 18, c1: '#34d399', c2: '#166534' },
        { x: 0, y: -22, r: 23, c1: '#86efac', c2: '#22c55e' },
        { x: -10, y: -12, r: 16, c1: '#bef264', c2: '#22c55e' },
        { x: 10, y: -10, r: 15, c1: '#4ade80', c2: '#16a34a' },
      ];
      puffs.forEach((p) => {
        const pg = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.15, p.x, p.y, p.r);
        pg.addColorStop(0, p.c1);
        pg.addColorStop(1, p.c2);
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    } else if (variantIndex % 3 === 2) {
      // Mossy Ancient Meadow Stone Pillar + Wildflowers
      ctx.fillStyle = 'rgba(20, 45, 22, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      const stG = ctx.createLinearGradient(-14, -36, 14, 0);
      stG.addColorStop(0, '#cbd5e1');
      stG.addColorStop(0.6, '#94a3b8');
      stG.addColorStop(1, '#64748b');
      ctx.fillStyle = stG;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, 2);
      ctx.lineTo(-11, -34);
      ctx.quadraticCurveTo(0, -40, 10, -32);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing emerald valley rune
      ctx.strokeStyle = `rgba(52, 211, 153, ${(0.55 + Math.sin(time * 2.4 + x) * 0.25).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(-5, -18);
      ctx.lineTo(0, -10);
      ctx.lineTo(5, -18);
      ctx.closePath();
      ctx.stroke();
      // Lush moss cap
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-2, -33, 12, 5.5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Painterly Layered Emerald Pine swaying softly
      ctx.fillStyle = 'rgba(20, 45, 22, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 24, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const trG = ctx.createLinearGradient(-6, -26, 6, 0);
      trG.addColorStop(0, '#92400e');
      trG.addColorStop(1, '#451a03');
      ctx.fillStyle = trG;
      ctx.strokeStyle = '#3b1e0c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6.5, -24, 13, 26, 3);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(0, -18);
      ctx.rotate(sway);
      const tiers = [
        { y: 0, w: 32, h: 28 },
        { y: -18, w: 25, h: 26 },
        { y: -35, w: 18, h: 23 },
      ];
      tiers.forEach((t) => {
        const lg = ctx.createLinearGradient(-t.w, t.y - t.h, t.w, t.y);
        lg.addColorStop(0, '#6ee755');
        lg.addColorStop(0.5, '#22a84a');
        lg.addColorStop(1, '#146632');
        ctx.fillStyle = lg;
        ctx.strokeStyle = '#144525';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, t.y - t.h);
        ctx.quadraticCurveTo(t.w * 0.72, t.y - t.h * 0.25, t.w, t.y);
        ctx.quadraticCurveTo(0, t.y + 6, -t.w, t.y);
        ctx.quadraticCurveTo(-t.w * 0.72, t.y - t.h * 0.25, 0, t.y - t.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  } else if (arenaId === 'deserto_dourado') {
    if (variantIndex % 3 === 1) {
      // Carved Ancient Sandstone Obelisk
      const obG = ctx.createLinearGradient(-12, -52, 12, 0);
      obG.addColorStop(0, '#fde68a');
      obG.addColorStop(0.55, '#d97706');
      obG.addColorStop(1, '#92400e');
      ctx.fillStyle = obG;
      ctx.strokeStyle = '#5c2810';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, 2);
      ctx.lineTo(-8, -46);
      ctx.lineTo(0, -56);
      ctx.lineTo(8, -46);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -34, 4, 0, Math.PI * 2);
      ctx.moveTo(-4, -22);
      ctx.lineTo(4, -22);
      ctx.moveTo(-5, -14);
      ctx.lineTo(5, -14);
      ctx.stroke();
    } else {
      // Sculpted Ribbed Saguaro Cactus with Pink Desert Blossom
      const cacG = ctx.createLinearGradient(-10, -56, 10, 0);
      cacG.addColorStop(0, '#4ade80');
      cacG.addColorStop(0.55, '#16a34a');
      cacG.addColorStop(1, '#14532d');
      ctx.fillStyle = cacG;
      ctx.strokeStyle = '#144525';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-9, -56, 18, 58, 9);
      ctx.roundRect(-26, -42, 18, 11, 5.5);
      ctx.roundRect(-26, -56, 11, 22, 5.5);
      ctx.roundRect(8, -36, 17, 11, 5.5);
      ctx.roundRect(15, -50, 11, 22, 5.5);
      ctx.fill();
      ctx.stroke();
      // Tiny desert blossom on top
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, -58, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -58, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'pico_nevado') {
    if (variantIndex % 3 === 1) {
      // Glowing Faceted Ice Crystal Cluster
      const crG = ctx.createLinearGradient(-14, -44, 14, 0);
      crG.addColorStop(0, '#f0f9ff');
      crG.addColorStop(0.5, '#7dd3fc');
      crG.addColorStop(1, '#0284c7');
      ctx.fillStyle = crG;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.7;
      [
        [-14, 2, -9, -28, -2, 2],
        [-6, 2, 0, -44, 8, 2],
        [4, 2, 13, -24, 16, 2],
      ].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else {
      // Snow-Laden Alpine Pine with Soft Sway
      ctx.fillStyle = '#6b3f1d';
      ctx.strokeStyle = '#361e0c';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-6, -24, 12, 26, 3);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(0, -18);
      ctx.rotate(sway * 0.8);
      const tiers = [
        { y: 0, w: 30, h: 27 },
        { y: -17, w: 24, h: 25 },
        { y: -34, w: 17, h: 22 },
      ];
      tiers.forEach((t) => {
        const sg = ctx.createLinearGradient(-t.w, t.y - t.h, t.w, t.y);
        sg.addColorStop(0, '#5ea6a3');
        sg.addColorStop(1, '#1e4d57');
        ctx.fillStyle = sg;
        ctx.strokeStyle = '#173842';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, t.y - t.h);
        ctx.quadraticCurveTo(t.w * 0.7, t.y - t.h * 0.25, t.w, t.y);
        ctx.quadraticCurveTo(0, t.y + 5, -t.w, t.y);
        ctx.quadraticCurveTo(-t.w * 0.7, t.y - t.h * 0.25, 0, t.y - t.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Thick sculpted snow cap
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(0, t.y - t.h);
        ctx.quadraticCurveTo(t.w * 0.35, t.y - t.h * 0.55, t.w * 0.52, t.y - t.h * 0.42);
        ctx.quadraticCurveTo(0, t.y - t.h * 0.25, -t.w * 0.52, t.y - t.h * 0.42);
        ctx.quadraticCurveTo(-t.w * 0.35, t.y - t.h * 0.55, 0, t.y - t.h);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }
  } else if (arenaId === 'arena_urbana') {
    // Cobertura Pôr do Sol — Rooftop AC Unit with Spinning Fan OR Warm Glowing Streetlamp
    if (variantIndex % 2 === 0) {
      // Warm Glowing Rooftop Lamp Post
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, -54);
      ctx.lineTo(14, -54);
      ctx.stroke();
      // Warm light cone
      const cone = ctx.createRadialGradient(14, -50, 2, 14, -26, 34);
      cone.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
      cone.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(10, -52);
      ctx.lineTo(36, 2);
      ctx.lineTo(-8, 2);
      ctx.lineTo(18, -52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(14, -52, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Detailed Rooftop HVAC Unit with Animated Fan Blades
      const acG = ctx.createLinearGradient(-20, -32, 20, 0);
      acG.addColorStop(0, '#64748b');
      acG.addColorStop(1, '#334155');
      ctx.fillStyle = acG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-20, -32, 40, 32, 5);
      ctx.fill();
      ctx.stroke();
      // Fan grille circle
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-5, -16, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(-5, -16);
      ctx.rotate(time * 5.2);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      for (let b = 0; b < 3; b++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -8);
        ctx.stroke();
      }
      ctx.restore();
      // Side vents
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(9, -24, 7, 4);
      ctx.fillRect(9, -17, 7, 4);
      ctx.fillRect(9, -10, 7, 4);
    }
  } else if (arenaId === 'costa_tropical') {
    if (variantIndex % 3 === 2) {
      // Striped vibrant beach umbrella
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(-4, -44);
      ctx.stroke();
      ctx.save();
      ctx.translate(-4, -44);
      ctx.rotate(-0.12 + sway * 0.5);
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 26, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Curved swaying tropical palm tree with coconuts
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-8, -32, 6, -66);
      ctx.stroke();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-8, -32, 6, -66);
      ctx.stroke();

      ctx.save();
      ctx.translate(6, -66);
      ctx.rotate(sway * 1.15);
      const frondAngles = [-2.55, -1.9, -1.15, -0.4, 0.25];
      frondAngles.forEach((ang, idx) => {
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = idx % 2 === 0 ? '#22c55e' : '#16a34a';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(16, -9, 32, 3);
        ctx.quadraticCurveTo(15, 2, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      // Coconuts
      ctx.fillStyle = '#713f12';
      ctx.beginPath();
      ctx.arc(-3, 4, 4.2, 0, Math.PI * 2);
      ctx.arc(4, 5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (arenaId === 'jardim_sakura') {
    if (variantIndex % 3 === 2) {
      // Traditional Japanese stone Zen lantern (Toro)
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -6, 20, 7);
      ctx.strokeRect(-10, -6, 20, 7);
      ctx.fillRect(-4, -26, 8, 20);
      ctx.strokeRect(-4, -26, 8, 20);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-7, -36, 14, 10);
      ctx.strokeRect(-7, -36, 14, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(-16, -35);
      ctx.quadraticCurveTo(0, -48, 16, -35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Blossoming Sakura Tree with pink petal canopy
      ctx.strokeStyle = '#4a2511';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-5, -24, 2, -46);
      ctx.stroke();
      ctx.save();
      ctx.translate(2, -46);
      ctx.rotate(sway);
      const puffs = [
        { x: -18, y: -4, r: 17, c: '#f9a8d4' },
        { x: 18, y: -3, r: 16, c: '#f472b6' },
        { x: 0, y: -18, r: 21, c: '#fbcfe8' },
        { x: -9, y: -10, r: 14, c: '#fce7f3' },
      ];
      puffs.forEach((p) => {
        ctx.fillStyle = p.c;
        ctx.strokeStyle = '#be185d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  } else if (arenaId === 'vulcao_abissal') {
    // Cracked obsidian volcanic basalt spires with pulsing glowing magma fissures
    const glow = 0.65 + 0.35 * Math.sin(time * 3.4 + x * 0.05);
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#0c0a09';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.lineTo(-9, -46);
    ctx.lineTo(2, -56);
    ctx.lineTo(12, -34);
    ctx.lineTo(16, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(251, 146, 60, ${glow.toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-3, -4);
    ctx.lineTo(0, -24);
    ctx.lineTo(-4, -38);
    ctx.moveTo(0, -24);
    ctx.lineTo(7, -30);
    ctx.stroke();
  } else if (arenaId === 'bosque_lunar') {
    if (variantIndex % 3 === 2) {
      // Bioluminescent cyan-violet forest mushroom cluster
      const glow = 0.72 + 0.28 * Math.sin(time * 2.6 + x * 0.04);
      const caps = [
        { x: -10, y: -14, r: 9, c: '#22d3ee' },
        { x: 6, y: -22, r: 12, c: '#818cf8' },
        { x: 14, y: -11, r: 7, c: '#38bdf8' },
      ];
      caps.forEach((m) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(m.x - 2.5, m.y, 5, -m.y + 2);
        ctx.fillStyle = m.c;
        ctx.globalAlpha = glow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    } else {
      // Towering dark midnight pine with silver moonlight edge
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-4, -14, 8, 16);
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(sway * 0.65);
      for (let t = 0; t < 3; t++) {
        const ty = -t * 15;
        const tw = 22 - t * 4.5;
        ctx.fillStyle = t === 2 ? '#1e3a5f' : '#0f2440';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, ty - 24);
        ctx.lineTo(-tw, ty);
        ctx.lineTo(tw, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Rich Painted Layered Terrain Renderer with Arena-Matched Textures & GraphicsQuality scaling.
 */
// Reusable zero-allocation sample buffers for drawArenaTerrain (eliminates ~7x redundant terrain lookups/frame)
let TERRAIN_SAMP_X = new Float32Array(512);
let TERRAIN_SAMP_Y = new Float32Array(512);
let TERRAIN_SAMP_CD = new Float32Array(512);

function ensureTerrainSampleCapacity(needed: number): void {
  if (TERRAIN_SAMP_X.length >= needed) return;
  const nextCap = Math.max(needed, TERRAIN_SAMP_X.length * 2);
  TERRAIN_SAMP_X = new Float32Array(nextCap);
  TERRAIN_SAMP_Y = new Float32Array(nextCap);
  TERRAIN_SAMP_CD = new Float32Array(nextCap);
}

export function drawArenaTerrain(input: ArenaTerrainInput): void {
  const {
    ctx,
    arenaId,
    startX,
    endX,
    bottomY,
    step,
    getTerrainY,
    getCraterDepthAt,
    time,
    wind,
    quality = 'high',
  } = input;
  const theme = ARENA_MAP[arenaId];
  const craterDepth = (wx: number) => (getCraterDepthAt ? getCraterDepthAt(wx) : 0);
  const isLow = quality === 'low';

  // Pre-sample visible terrain columns ONCE into reusable typed arrays (0 heap allocations)
  const safeStep = Math.max(4, step);
  const approxCount = Math.ceil((endX - startX) / safeStep) + 3;
  ensureTerrainSampleCapacity(approxCount);
  let sampleCount = 0;
  for (let wx = startX; wx <= endX; wx += safeStep) {
    TERRAIN_SAMP_X[sampleCount] = wx;
    TERRAIN_SAMP_Y[sampleCount] = getTerrainY(wx);
    TERRAIN_SAMP_CD[sampleCount] = getCraterDepthAt ? getCraterDepthAt(wx) : 0;
    sampleCount++;
  }
  if (sampleCount === 0 || TERRAIN_SAMP_X[sampleCount - 1] < endX - 0.01) {
    TERRAIN_SAMP_X[sampleCount] = endX;
    TERRAIN_SAMP_Y[sampleCount] = getTerrainY(endX);
    TERRAIN_SAMP_CD[sampleCount] = getCraterDepthAt ? getCraterDepthAt(endX) : 0;
    sampleCount++;
  }

  // 1. Subsoil / Bedrock Base with Vertical Depth Gradient
  const midY = TERRAIN_SAMP_Y[sampleCount >> 1]!;
  const dirtGrad = ctx.createLinearGradient(0, midY, 0, midY + 220);
  if (arenaId === 'vale_verde') {
    dirtGrad.addColorStop(0, '#a66838');
    dirtGrad.addColorStop(0.35, '#824c27');
    dirtGrad.addColorStop(1, '#522e16');
  } else if (arenaId === 'deserto_dourado') {
    dirtGrad.addColorStop(0, '#c26530');
    dirtGrad.addColorStop(0.4, '#9a441e');
    dirtGrad.addColorStop(1, '#612812');
  } else if (arenaId === 'pico_nevado') {
    dirtGrad.addColorStop(0, '#647991');
    dirtGrad.addColorStop(0.45, '#475a73');
    dirtGrad.addColorStop(1, '#2a374a');
  } else if (arenaId === 'costa_tropical') {
    dirtGrad.addColorStop(0, '#e0a957');
    dirtGrad.addColorStop(0.45, '#b87d32');
    dirtGrad.addColorStop(1, '#784c18');
  } else if (arenaId === 'jardim_sakura') {
    dirtGrad.addColorStop(0, '#a67658');
    dirtGrad.addColorStop(0.45, '#7c5038');
    dirtGrad.addColorStop(1, '#4c2c1d');
  } else if (arenaId === 'vulcao_abissal') {
    dirtGrad.addColorStop(0, '#2c1d1b');
    dirtGrad.addColorStop(0.45, '#1b1110');
    dirtGrad.addColorStop(1, '#0c0606');
  } else if (arenaId === 'bosque_lunar') {
    dirtGrad.addColorStop(0, '#1e2742');
    dirtGrad.addColorStop(0.45, '#11182c');
    dirtGrad.addColorStop(1, '#080b16');
  } else {
    dirtGrad.addColorStop(0, '#3e4c63');
    dirtGrad.addColorStop(0.45, '#253042');
    dirtGrad.addColorStop(1, '#111827');
  }

  ctx.fillStyle = dirtGrad;
  ctx.beginPath();
  ctx.moveTo(startX, bottomY);
  for (let i = 0; i < sampleCount; i++) {
    ctx.lineTo(TERRAIN_SAMP_X[i]!, TERRAIN_SAMP_Y[i]!);
  }
  ctx.lineTo(endX, bottomY);
  ctx.closePath();
  ctx.fill();

  // 2. Sculpted Deep Subsoil Stratum Band (skipped on Low graphics)
  if (!isLow) {
    ctx.fillStyle = theme.dirtDark;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(startX, bottomY);
    for (let i = 0; i < sampleCount; i++) {
      const wx = TERRAIN_SAMP_X[i]!;
      ctx.lineTo(wx, TERRAIN_SAMP_Y[i]! + 52 + Math.sin(wx * 0.022) * 9);
    }
    ctx.lineTo(endX, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Embedded pebbles / magma fissures / concrete seams inside ground cross-section
    const firstStone = Math.floor(startX / 88) * 88;
    for (let sx = firstStone; sx <= endX; sx += 88) {
      const sy = getTerrainY(sx);
      const h1 = hash01(sx * 0.13);
      if (arenaId === 'arena_urbana') {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 18);
        ctx.lineTo(sx, sy + 92);
        ctx.stroke();
      } else if (arenaId === 'vulcao_abissal') {
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(sx + 8, sy + 26);
        ctx.lineTo(sx + 24, sy + 44 + h1 * 18);
        ctx.lineTo(sx + 16, sy + 68);
        ctx.stroke();
      } else {
        ctx.fillStyle =
          arenaId === 'pico_nevado'
            ? 'rgba(148, 163, 184, 0.38)'
            : arenaId === 'deserto_dourado' || arenaId === 'costa_tropical'
            ? 'rgba(251, 191, 36, 0.24)'
            : arenaId === 'bosque_lunar'
            ? 'rgba(56, 189, 248, 0.16)'
            : 'rgba(69, 34, 15, 0.32)';
        ctx.beginPath();
        ctx.ellipse(
          sx + 20,
          sy + 36 + h1 * 28,
          10 + h1 * 12,
          5.5 + h1 * 4.5,
          (h1 - 0.5) * 0.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  // 3. Top Turf / Snow / Sand / Basalt Cap with Shadow Lip + Sunlit Rim
  ctx.fillStyle = theme.grassShadow;
  ctx.beginPath();
  ctx.moveTo(TERRAIN_SAMP_X[0]!, TERRAIN_SAMP_Y[0]! + 28);
  for (let i = 0; i < sampleCount; i++) {
    ctx.lineTo(TERRAIN_SAMP_X[i]!, TERRAIN_SAMP_Y[i]!);
  }
  for (let i = sampleCount - 1; i >= 0; i--) {
    const wx = TERRAIN_SAMP_X[i]!;
    const cd = TERRAIN_SAMP_CD[i]!;
    const turfFactor = Math.max(0, 1 - cd / 18);
    const scallop = arenaId === 'arena_urbana' || isLow ? 0 : Math.sin(wx * 0.09) * 4.5 * turfFactor;
    ctx.lineTo(wx, TERRAIN_SAMP_Y[i]! + 27 * turfFactor + scallop);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.grassTop;
  ctx.beginPath();
  ctx.moveTo(TERRAIN_SAMP_X[0]!, TERRAIN_SAMP_Y[0]! + 15);
  for (let i = 0; i < sampleCount; i++) {
    ctx.lineTo(TERRAIN_SAMP_X[i]!, TERRAIN_SAMP_Y[i]!);
  }
  for (let i = sampleCount - 1; i >= 0; i--) {
    const wx = TERRAIN_SAMP_X[i]!;
    const cd = TERRAIN_SAMP_CD[i]!;
    const turfFactor = Math.max(0, 1 - cd / 14);
    const scallop = arenaId === 'arena_urbana' || isLow ? 0 : Math.sin(wx * 0.11 + 1) * 3.5 * turfFactor;
    ctx.lineTo(wx, TERRAIN_SAMP_Y[i]! + 15 * turfFactor + scallop);
  }
  ctx.closePath();
  ctx.fill();

  // Subtle highlight ribbon right along the top edge
  ctx.strokeStyle =
    arenaId === 'vale_verde'
      ? 'rgba(217, 249, 157, 0.78)'
      : arenaId === 'pico_nevado'
      ? 'rgba(255, 255, 255, 0.92)'
      : arenaId === 'deserto_dourado' || arenaId === 'costa_tropical'
      ? 'rgba(254, 243, 199, 0.8)'
      : arenaId === 'jardim_sakura'
      ? 'rgba(252, 231, 243, 0.85)'
      : arenaId === 'vulcao_abissal'
      ? 'rgba(251, 146, 60, 0.55)'
      : arenaId === 'bosque_lunar'
      ? 'rgba(103, 232, 249, 0.58)'
      : 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(TERRAIN_SAMP_X[0]!, TERRAIN_SAMP_Y[0]! + 2.4);
  for (let i = 1; i < sampleCount; i++) {
    ctx.lineTo(TERRAIN_SAMP_X[i]!, TERRAIN_SAMP_Y[i]! + 2.4);
  }
  ctx.stroke();

  // Clean Dark-Tinted Surface Contour Line
  ctx.strokeStyle =
    arenaId === 'vale_verde'
      ? '#1d4d1f'
      : arenaId === 'deserto_dourado' || arenaId === 'costa_tropical'
      ? '#6b3214'
      : arenaId === 'pico_nevado'
      ? '#365878'
      : arenaId === 'jardim_sakura'
      ? '#065f46'
      : arenaId === 'vulcao_abissal'
      ? '#0c0a09'
      : arenaId === 'bosque_lunar'
      ? '#082f49'
      : SOFT_INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(TERRAIN_SAMP_X[0]!, TERRAIN_SAMP_Y[0]!);
  for (let i = 1; i < sampleCount; i++) {
    ctx.lineTo(TERRAIN_SAMP_X[i]!, TERRAIN_SAMP_Y[i]!);
  }
  ctx.stroke();

  // 3.5. Deep Crater Stress Cracks & Breached Abyss Chasms (reusing pre-sampled buffers!)
  if (getCraterDepthAt) {
    const abyssSpans: Array<{ leftX: number; rightX: number; topY: number }> = [];
    let spanStart: number | null = null;
    let spanTopY = Infinity;

    for (let i = 0; i < sampleCount; i++) {
      const wx = TERRAIN_SAMP_X[i]!;
      const wy = TERRAIN_SAMP_Y[i]!;
      const cd = TERRAIN_SAMP_CD[i]!;
      if (cd >= TERRAIN_ABYSS_LIMIT - 2) {
        if (spanStart === null) {
          spanStart = wx;
          spanTopY = wy;
        } else if (wy < spanTopY) {
          spanTopY = wy;
        }
      } else {
        if (spanStart !== null) {
          abyssSpans.push({
            leftX: spanStart - safeStep * 0.5,
            rightX: wx - safeStep * 0.5,
            topY: spanTopY,
          });
          spanStart = null;
          spanTopY = Infinity;
        }
        // Approaching abyss depth (>72%): draw warning stress fissures in the crater floor
        if (!isLow && cd >= TERRAIN_ABYSS_LIMIT * 0.72) {
          const intensity = Math.min(
            1,
            (cd - TERRAIN_ABYSS_LIMIT * 0.72) / (TERRAIN_ABYSS_LIMIT * 0.28)
          );
          ctx.strokeStyle =
            arenaId === 'vulcao_abissal'
              ? `rgba(249, 115, 22, ${(0.45 + intensity * 0.45).toFixed(2)})`
              : arenaId === 'pico_nevado' || arenaId === 'bosque_lunar'
              ? `rgba(56, 189, 248, ${(0.35 + intensity * 0.42).toFixed(2)})`
              : `rgba(15, 23, 42, ${(0.45 + intensity * 0.45).toFixed(2)})`;
          ctx.lineWidth = 1.8 + intensity * 1.4;
          ctx.beginPath();
          ctx.moveTo(wx - 4, wy + 2);
          ctx.lineTo(wx + 2, wy + 12 + intensity * 14);
          ctx.lineTo(wx - 3, wy + 22 + intensity * 18);
          ctx.stroke();
        }
      }
    }
    if (spanStart !== null) {
      abyssSpans.push({ leftX: spanStart - safeStep * 0.5, rightX: endX, topY: spanTopY });
    }

    // Paint dramatic open bottomless abyss chasms cutting down past bottomY
    for (const span of abyssSpans) {
      const leftX = span.leftX - 8;
      const rightX = span.rightX + 8;
      const lipLeftY = getTerrainY(leftX);
      const lipRightY = getTerrainY(rightX);
      const lipMinY = Math.min(lipLeftY, lipRightY, span.topY) - 6;

      const voidGrad = ctx.createLinearGradient(0, lipMinY, 0, lipMinY + 230);
      if (arenaId === 'vulcao_abissal') {
        voidGrad.addColorStop(0, '#140808');
        voidGrad.addColorStop(0.55, '#090304');
        voidGrad.addColorStop(1, '#7c2d12');
      } else if (arenaId === 'pico_nevado' || arenaId === 'bosque_lunar') {
        voidGrad.addColorStop(0, '#0b1829');
        voidGrad.addColorStop(0.65, '#030712');
        voidGrad.addColorStop(1, '#082f49');
      } else {
        voidGrad.addColorStop(0, '#111827');
        voidGrad.addColorStop(0.45, '#050811');
        voidGrad.addColorStop(1, '#02040a');
      }

      ctx.save();
      ctx.fillStyle = voidGrad;
      ctx.beginPath();
      ctx.moveTo(leftX, lipLeftY - 3);
      ctx.lineTo(leftX - 5, lipLeftY + 48);
      ctx.lineTo(leftX + 3, lipLeftY + 115);
      ctx.lineTo(leftX - 6, bottomY);
      ctx.lineTo(rightX + 6, bottomY);
      ctx.lineTo(rightX - 3, lipRightY + 115);
      ctx.lineTo(rightX + 5, lipRightY + 48);
      ctx.lineTo(rightX, lipRightY - 3);
      ctx.closePath();
      ctx.fill();

      // Jagged fractured cliff walls along left & right edges of the open chasm
      ctx.strokeStyle =
        arenaId === 'vulcao_abissal'
          ? 'rgba(251, 146, 60, 0.72)'
          : arenaId === 'pico_nevado' || arenaId === 'bosque_lunar'
          ? 'rgba(125, 211, 252, 0.62)'
          : 'rgba(15, 23, 42, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leftX, lipLeftY - 2);
      ctx.lineTo(leftX - 5, lipLeftY + 48);
      ctx.lineTo(leftX + 3, lipLeftY + 115);
      ctx.lineTo(leftX - 6, bottomY);
      ctx.moveTo(rightX, lipRightY - 2);
      ctx.lineTo(rightX + 5, lipRightY + 48);
      ctx.lineTo(rightX - 3, lipRightY + 115);
      ctx.lineTo(rightX + 6, bottomY);
      ctx.stroke();

      // Subtle rising abyss mist/warning wisps from the open bottomless hole
      if (!isLow) {
        const wispCount = Math.max(2, Math.min(5, Math.round((rightX - leftX) / 28)));
        const spanW = Math.max(16, rightX - leftX);
        for (let w = 0; w < wispCount; w++) {
          const phase = (time * 0.55 + w * 0.37) % 1;
          const wx = leftX + spanW * (0.18 + (w / Math.max(1, wispCount - 1)) * 0.64) + Math.sin(time * 2.2 + w * 2) * 5;
          const wy = lipMinY + 95 - phase * 110;
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.36;
          ctx.fillStyle =
            arenaId === 'vulcao_abissal'
              ? '#fb923c'
              : arenaId === 'pico_nevado' || arenaId === 'bosque_lunar'
              ? '#7dd3fc'
              : '#94a3b8';
          ctx.beginPath();
          ctx.arc(wx, wy, 5 + phase * 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // 4. Swaying Foreground Flora / Details (suppressed on Low graphics and inside carved craters!)
  if (isLow) return;

  if (arenaId === 'vale_verde' || arenaId === 'jardim_sakura') {
    const tuftStep = quality === 'medium' ? 84 : 54;
    const firstTuft = Math.floor(startX / tuftStep) * tuftStep;
    for (let tx = firstTuft; tx <= endX; tx += tuftStep) {
      if (craterDepth(tx) > 7) continue;
      const ty = getTerrainY(tx);
      const sway = Math.sin(time * 2.8 + tx * 0.045) * 3.0 + wind * 0.7;
      const h = hash01(tx * 0.37);

      ctx.strokeStyle = arenaId === 'jardim_sakura' ? '#047857' : '#1b5e20';
      ctx.lineWidth = 1.6;
      ctx.fillStyle =
        arenaId === 'jardim_sakura'
          ? '#6ee7b7'
          : h > 0.5
          ? '#84e84c'
          : '#5ed43b';
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty + 1);
      ctx.quadraticCurveTo(tx - 5 + sway * 0.5, ty - 6, tx - 3 + sway, ty - 11 - h * 4);
      ctx.lineTo(tx, ty + 1);
      ctx.quadraticCurveTo(tx + 2 + sway * 0.6, ty - 5, tx + 5 + sway, ty - 8 - h * 3);
      ctx.lineTo(tx + 8, ty + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (h > 0.64) {
        const fx = tx + 14 + sway * 0.7;
        const fy = ty - 8 - h * 5;
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx + 14, ty + 1);
        ctx.quadraticCurveTo(tx + 14 + sway * 0.3, ty - 4, fx, fy);
        ctx.stroke();

        const petalColor =
          arenaId === 'jardim_sakura'
            ? h > 0.8 ? '#f9a8d4' : '#fbcfe8'
            : h > 0.88
            ? '#ffffff'
            : h > 0.76
            ? '#facc15'
            : '#fb7185';
        ctx.fillStyle = petalColor;
        for (let p = 0; p < 4; p++) {
          const a = (p * Math.PI) / 2 + time * 0.4;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 2.3, fy + Math.sin(a) * 2.3, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(fx, fy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (arenaId === 'bosque_lunar') {
    const tuftStep = quality === 'medium' ? 96 : 64;
    const firstTuft = Math.floor(startX / tuftStep) * tuftStep;
    for (let tx = firstTuft; tx <= endX; tx += tuftStep) {
      if (craterDepth(tx) > 7) continue;
      const ty = getTerrainY(tx);
      const glow = 0.55 + 0.4 * Math.sin(time * 2.4 + tx * 0.05);
      ctx.fillStyle = `rgba(103, 232, 249, ${glow.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(tx, ty - 2, 2.5, 0, Math.PI * 2);
      ctx.arc(tx + 7, ty - 4, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (arenaId === 'arena_urbana') {
    const firstMark = Math.floor(startX / 72) * 72;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 3;
    for (let mx = firstMark; mx <= endX; mx += 72) {
      if (craterDepth(mx) > 7 || craterDepth(mx + 26) > 7) continue;
      const y1 = getTerrainY(mx) + 8;
      const y2 = getTerrainY(mx + 26) + 8;
      ctx.beginPath();
      ctx.moveTo(mx, y1);
      ctx.lineTo(mx + 26, y2);
      ctx.stroke();
    }
  }
}

const BANNER_CLOUDS: SceneCloud[] = [
  { x: 55, y: 0.24, scale: 0.78, speed: 0.75 },
  { x: 240, y: 0.14, scale: 0.92, speed: 0.55 },
  { x: 430, y: 0.3, scale: 0.7, speed: 0.88 },
];

/**
 * Exact 1:1 miniature live preview renderer used by the Map Selector Banners in TitleMenu!
 * Uses the exact same backdrop, props, and terrain functions as the real match.
 */
export function drawArenaBannerPreview(
  ctx: CanvasRenderingContext2D,
  arenaId: ArenaId,
  width: number,
  height: number,
  time: number,
  quality: GraphicsQuality = 'high'
): void {
  drawArenaBackdrop({
    ctx,
    arenaId,
    width,
    height,
    camX: 120,
    time,
    wind: 2.2,
    clouds: BANNER_CLOUDS,
    isBanner: true,
    quality,
  });

  // Gentle miniature terrain wave matching the real arena floor
  const getBannerY = (wx: number) =>
    height * 0.83 +
    Math.sin(wx * 0.014) * (height * 0.045) +
    Math.cos(wx * 0.028 + 0.8) * (height * 0.02);

  // Scenic miniature world props directly matching in-game props
  const propScale = Math.min(width / 320, height / 180) * 0.62;
  const propSpots: Array<{ x: number; scale: number; v: number }> =
    quality === 'low'
      ? [
          { x: width * 0.16, scale: propScale * 0.92, v: 1 },
          { x: width * 0.84, scale: propScale * 0.96, v: 0 },
        ]
      : [
          { x: width * 0.14, scale: propScale * 0.95, v: 1 },
          { x: width * 0.42, scale: propScale * 0.78, v: 2 },
          { x: width * 0.86, scale: propScale * 1.0, v: 0 },
        ];
  propSpots.forEach((p) => {
    drawArenaProp(ctx, arenaId, p.x, getBannerY(p.x) + 2, p.scale, time, 1.8, p.v);
  });

  drawArenaTerrain({
    ctx,
    arenaId,
    startX: -12,
    endX: width + 12,
    bottomY: height + 16,
    step: quality === 'low' ? 14 : 8,
    getTerrainY: getBannerY,
    time,
    wind: 1.8,
    quality,
  });
}

export function drawArenaPropsList(
  ctx: CanvasRenderingContext2D,
  arenaId: ArenaId,
  props: SceneProp[],
  getTerrainY: (x: number) => number,
  time: number,
  wind: number,
  quality: GraphicsQuality = 'high',
  minX?: number,
  maxX?: number,
  getCraterDepthAt?: (x: number) => number
): void {
  const skipOdd = quality === 'low';
  for (let idx = 0; idx < props.length; idx++) {
    if (skipOdd && (idx & 1) === 1) continue;
    const p = props[idx]!;
    if (minX !== undefined && maxX !== undefined) {
      if (p.x < minX - 140 || p.x > maxX + 140) continue;
    }
    if (getCraterDepthAt && getCraterDepthAt(p.x) >= TERRAIN_ABYSS_LIMIT - 4) continue;
    const py = getTerrainY(p.x) + 4;
    drawArenaProp(ctx, arenaId, p.x, py, p.scale, time, wind, idx);
  }
}
