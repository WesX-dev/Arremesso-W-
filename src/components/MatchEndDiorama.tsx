import { useEffect, useRef } from 'react';
import { drawArenaBannerPreview } from '../game/arenas';
import { getPetBattleAnchorOffset, getPetWorldScale } from '../game/data';
import { drawFighter, drawPet } from '../game/renderer';
import { ArenaId, MatchParticipantSummary, MatchSummary } from '../game/types';

interface MatchEndDioramaProps {
  summary: MatchSummary;
  isVictory: boolean;
  className?: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  phase: number;
  spin: number;
}

const VICTORY_CONFETTI_COLORS = ['#fde047', '#38bdf8', '#34d399', '#fb7185', '#f97316', '#ffffff'];
const DEFEAT_SPARK_COLORS = ['#94a3b8', '#f87171', '#64748b', '#cbd5e1'];

function buildFallbackParticipants(summary: MatchSummary): {
  winners: MatchParticipantSummary[];
  eliminated: MatchParticipantSummary[];
} {
  if (summary.mode === 'training') {
    return {
      winners: [
        {
          slotId: 'left_0',
          side: 'left',
          label: 'Você',
          level: 1,
          rankPoints: 0,
          characterId: summary.leftCharacterId,
          weaponKind: summary.leftWeaponKind,
          weaponSkin: summary.leftWeaponSkin,
          outfitId: summary.leftOutfitId,
          outfitColor: summary.leftOutfitColor,
          wingsId: summary.leftWingsId,
          hairId: summary.leftHairId,
          hairColor: summary.leftHairColor,
          eyesId: summary.leftEyesId,
          mouthId: summary.leftMouthId,
          earringId: summary.leftEarringId,
          hatId: summary.leftHatId,
          isDead: false,
          isLocal: true,
          kills: 0,
          headshots: summary.headshots,
          hits: summary.hits,
        },
      ],
      eliminated: [],
    };
  }

  const winSide = summary.winner === 'right' ? 'right' : 'left';
  const mySide = summary.localSide ?? 'left';

  if (summary.participants && summary.participants.length > 0) {
    const winningSideList = summary.participants.filter((p) => p.side === winSide);
    const winners = [...winningSideList];

    // Put local player first among winners if on the winning side, then alive teammates, then highest kills
    winners.sort((a, b) => {
      if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1;
      if (a.isDead !== b.isDead) return a.isDead ? 1 : -1;
      return b.kills - a.kills;
    });

    const eliminated = summary.participants.filter((p) => p.side !== winSide);

    return { winners, eliminated };
  }

  const leftEntry: MatchParticipantSummary = {
    slotId: 'left_0',
    side: 'left',
    label: mySide === 'left' ? 'Você' : summary.opponentNick,
    level: mySide === 'left' ? 1 : summary.opponentLevel,
    rankPoints: 0,
    characterId: summary.leftCharacterId,
    weaponKind: summary.leftWeaponKind,
    weaponSkin: summary.leftWeaponSkin,
    outfitId: summary.leftOutfitId,
    outfitColor: summary.leftOutfitColor,
    wingsId: summary.leftWingsId,
    hairId: summary.leftHairId,
    hairColor: summary.leftHairColor,
    eyesId: summary.leftEyesId,
    mouthId: summary.leftMouthId,
    earringId: summary.leftEarringId,
    hatId: summary.leftHatId,
    isDead: winSide !== 'left',
    isLocal: mySide === 'left',
    kills: winSide === 'left' ? Math.max(1, summary.kills) : 0,
    headshots: summary.headshots,
    hits: summary.hits,
  };
  const rightEntry: MatchParticipantSummary = {
    slotId: 'right_0',
    side: 'right',
    label: mySide === 'right' ? 'Você' : summary.opponentNick,
    level: mySide === 'right' ? 1 : summary.opponentLevel,
    rankPoints: summary.opponentRankPoints ?? 0,
    characterId: summary.rightCharacterId,
    weaponKind: summary.rightWeaponKind,
    weaponSkin: summary.rightWeaponSkin,
    outfitId: summary.rightOutfitId,
    outfitColor: summary.rightOutfitColor,
    wingsId: summary.rightWingsId,
    hairId: summary.rightHairId,
    hairColor: summary.rightHairColor,
    eyesId: summary.rightEyesId,
    mouthId: summary.rightMouthId,
    earringId: summary.rightEarringId,
    hatId: summary.rightHatId,
    isDead: winSide !== 'right',
    isLocal: mySide === 'right',
    kills: winSide === 'right' ? 1 : 0,
    headshots: 0,
    hits: 0,
  };

  return winSide === 'left'
    ? { winners: [leftEntry], eliminated: [rightEntry] }
    : { winners: [rightEntry], eliminated: [leftEntry] };
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const g = ctx.createLinearGradient(0, -12, 0, 8);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.55, '#f59e0b');
  g.addColorStop(1, '#b45309');

  ctx.fillStyle = g;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(-14, -7);
  ctx.lineTo(-5, -1);
  ctx.lineTo(0, -12);
  ctx.lineTo(5, -1);
  ctx.lineTo(14, -7);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jewel dots on crown band
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, 1.8, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(-6.8, 2.2, 1.5, 0, Math.PI * 2);
  ctx.arc(6.8, 2.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTrainingDummyBackground(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const wobble = Math.sin(time * 4.2) * 0.14;
  ctx.rotate(wobble);

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden post
  ctx.fillStyle = '#7c4a21';
  ctx.strokeStyle = '#3b210d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-5, -42, 10, 44, 3);
  ctx.fill();
  ctx.stroke();

  // Bullseye rings
  const rings: Array<[number, string]> = [
    [22, '#f8fafc'],
    [15, '#ef4444'],
    [9, '#f8fafc'],
    [4.5, '#ef4444'],
  ];
  rings.forEach(([r, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, -48, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = '#3b210d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -48, 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawNameplateTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  variant: 'winner' | 'eliminated'
): void {
  ctx.save();
  ctx.font = variant === 'winner' ? '700 11px "Plus Jakarta Sans", sans-serif' : '600 10px "Plus Jakarta Sans", sans-serif';
  const safeText = text.length > 14 ? `${text.slice(0, 13)}…` : text;
  const metrics = ctx.measureText(safeText);
  const padX = variant === 'winner' ? 9 : 7;
  const w = Math.max(46, metrics.width + padX * 2);
  const h = variant === 'winner' ? 20 : 17;

  ctx.fillStyle =
    variant === 'winner' ? 'rgba(7, 16, 34, 0.86)' : 'rgba(15, 23, 42, 0.72)';
  ctx.strokeStyle =
    variant === 'winner' ? 'rgba(251, 191, 36, 0.65)' : 'rgba(248, 113, 113, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = variant === 'winner' ? '#fef08a' : '#fca5a5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeText, x, y + 0.5);
  ctx.restore();
}

export function MatchEndDiorama({
  summary,
  isVictory,
  className = 'h-48 sm:h-full',
}: MatchEndDioramaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const arenaId: ArenaId = summary.arenaId ?? 'vale_verde';
    const { winners, eliminated } = buildFallbackParticipants(summary);

    const colors = isVictory ? VICTORY_CONFETTI_COLORS : DEFEAT_SPARK_COLORS;
    const confetti: ConfettiPiece[] = Array.from({ length: isVictory ? 34 : 18 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: ((i % 5) - 2) * 0.012,
      vy: isVictory ? 0.065 + (i % 4) * 0.025 : 0.028 + (i % 3) * 0.012,
      size: isVictory ? 4 + (i % 3) * 1.8 : 2.2 + (i % 2) * 1.2,
      color: colors[i % colors.length]!,
      phase: i * 1.3,
      spin: (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 4) * 0.9),
    }));

    let rafId = 0;
    const startTs = performance.now();

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(220, Math.round(rect.width));
      const height = Math.max(130, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = (now - startTs) / 1000;

      // 1. Live Arena Backdrop (matches the exact map where the battle happened!)
      drawArenaBannerPreview(ctx, arenaId, width, height, t);

      // 2. Stage Mood Lighting & Spotlight Rays
      ctx.save();
      if (isVictory) {
        // Warm heroic sunbeam fan behind foreground champion
        const spot = ctx.createRadialGradient(
          width * 0.5,
          height * 0.55,
          12,
          width * 0.5,
          height * 0.58,
          width * 0.48
        );
        spot.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
        spot.addColorStop(0.55, 'rgba(251, 191, 36, 0.12)');
        spot.addColorStop(1, 'rgba(7, 16, 34, 0.28)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, width, height);

        // Rotating subtle light rays
        ctx.save();
        ctx.translate(width * 0.5, height * 0.64);
        ctx.rotate(t * 0.14);
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = 'rgba(254, 249, 195, 0.08)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-18, -width * 0.6);
          ctx.lineTo(18, -width * 0.6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Moody twilight defeat atmosphere
        const mood = ctx.createLinearGradient(0, 0, 0, height);
        mood.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
        mood.addColorStop(0.65, 'rgba(30, 27, 46, 0.35)');
        mood.addColorStop(1, 'rgba(7, 13, 28, 0.65)');
        ctx.fillStyle = mood;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();

      // 3. BACKGROUND LAYER — Eliminated Players (dizzy, bandaged, battered in the background!)
      const bgGroundY = height * 0.69;
      if (summary.mode === 'training') {
        drawTrainingDummyBackground(ctx, width * 0.24, bgGroundY, t);
      } else if (eliminated.length > 0) {
        // Arrange eliminated players to the left & right behind the central victor podium
        const slotsX: number[] =
          eliminated.length === 1
            ? [width * 0.24]
            : eliminated.length === 2
            ? [width * 0.2, width * 0.8]
            : eliminated.length === 3
            ? [width * 0.16, width * 0.84, width * 0.31]
            : eliminated.map((_, idx) => {
                const isLeft = idx % 2 === 0;
                const slot = Math.floor(idx / 2);
                return isLeft
                  ? width * (0.14 + slot * 0.12)
                  : width * (0.86 - slot * 0.12);
              });

        const heightFactor = Math.min(1.05, Math.max(0.62, height / 215));
        const bgScale = (eliminated.length >= 3 ? 0.62 : 0.72) * heightFactor;

        eliminated.forEach((p, idx) => {
          const px = slotsX[idx] ?? width * 0.22;
          const py = bgGroundY + (idx % 2 === 0 ? 0 : 4);
          const facing: 1 | -1 = px < width * 0.5 ? 1 : -1;

          // Recessed shadow on background hill
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
          ctx.beginPath();
          ctx.ellipse(px, py + 3, 24 * bgScale, 7 * bgScale, 0, 0, Math.PI * 2);
          ctx.fill();

          // Slight atmospheric depth fade for background fighters
          ctx.globalAlpha = 0.88;
          drawFighter(ctx, p.characterId, p.weaponKind, px, py, facing, {
            time: t + idx * 1.1,
            hpRatio: 0.08, // Full comical injuries: band-aid, bruises, head bump & sweat!
            dizzy: true,
            showWeapon: false,
            outfitId: p.outfitId,
            outfitColor: p.outfitColor,
            wingsId: p.wingsId,
            hairId: p.hairId,
            hairColor: p.hairColor,
            eyesId: p.eyesId,
            mouthId: p.mouthId,
            earringId: p.earringId,
            hatId: p.hatId,
            scale: bgScale,
            torsoTilt: 0.12 + Math.sin(t * 2.4 + idx) * 0.05,
            headTilt: 0.16,
            showNameplate: false,
            showUnderHud: false,
          });

          // Tiny comic KO puff drifting up from defeated character
          const puffProg = ((t * 0.7 + idx * 0.45) % 1);
          ctx.fillStyle = `rgba(226, 232, 240, ${(1 - puffProg) * 0.48})`;
          ctx.beginPath();
          ctx.arc(
            px + Math.sin(t * 3 + idx) * 4,
            py - 82 * bgScale - puffProg * 22,
            4 + puffProg * 6,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();

          // "K.O." + Eliminated Player Nick tag
          drawNameplateTag(ctx, px, py + 14, `K.O. · ${p.label}`, 'eliminated');
        });
      }

      // 4. Foreground Sunlit Stage Mound (cleanly separates foreground winner from background)
      ctx.save();
      const moundGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
      if (isVictory) {
        moundGrad.addColorStop(0, 'rgba(30, 58, 108, 0.25)');
        moundGrad.addColorStop(0.35, 'rgba(11, 21, 41, 0.76)');
        moundGrad.addColorStop(1, 'rgba(11, 21, 41, 0.98)');
      } else {
        moundGrad.addColorStop(0, 'rgba(20, 24, 46, 0.28)');
        moundGrad.addColorStop(0.35, 'rgba(11, 21, 41, 0.82)');
        moundGrad.addColorStop(1, 'rgba(11, 21, 41, 0.99)');
      }
      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.8);
      ctx.quadraticCurveTo(width * 0.5, height * 0.67, width, height * 0.8);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Golden stage rim highlight under the foreground winner
      const rimGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.84,
        12,
        width * 0.5,
        height * 0.84,
        width * 0.26
      );
      rimGrad.addColorStop(
        0,
        isVictory ? 'rgba(251, 191, 36, 0.45)' : 'rgba(244, 63, 94, 0.3)'
      );
      rimGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.84, width * 0.25, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. FOREGROUND HERO LAYER — Victorious Player(s) Smiling (dynamically scaled to never clip!)
      const stageHeightScale = Math.min(1.08, Math.max(0.66, height / 210));
      const fgGroundY = height * 0.86;
      const leader = winners[0];
      const flankingWinners = winners.slice(1, 3);

      // Winning teammates flanking the leader in 2v2 / 3v3 — all with a happy smile expression!
      flankingWinners.forEach((ally, idx) => {
        const allyX = idx === 0 ? width * 0.3 : width * 0.7;
        const allyY = fgGroundY - 3;
        const facing: 1 | -1 = idx === 0 ? 1 : -1;
        const allyScale = 0.88 * stageHeightScale;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
        ctx.beginPath();
        ctx.ellipse(allyX, allyY + 3, 22 * stageHeightScale, 6 * stageHeightScale, 0, 0, Math.PI * 2);
        ctx.fill();

        drawFighter(ctx, ally.characterId, ally.weaponKind, allyX, allyY, facing, {
          time: t + idx * 0.6,
          hpRatio: 1,
          forceSmile: true,
          victoryJumpTimer: 0,
          showWeapon: true,
          weaponSkin: ally.weaponSkin,
          outfitId: ally.outfitId,
          outfitColor: ally.outfitColor,
          wingsId: ally.wingsId,
          hairId: ally.hairId,
          hairColor: ally.hairColor,
          eyesId: ally.eyesId,
          mouthId: ally.mouthId,
          earringId: ally.earringId,
          hatId: ally.hatId,
          scale: allyScale,
          showNameplate: false,
          showUnderHud: false,
        });

        drawNameplateTag(ctx, allyX, Math.min(height - 11, allyY + 13), ally.label, 'winner');
      });

      // Main Foreground Victor (Centered, Smiling Broadly, calm proud stance!)
      if (leader) {
        const cx = width * 0.5;
        const cy = fgGroundY;
        const leaderScale = 1.06 * stageHeightScale;

        // Heroic ground shadow
        ctx.fillStyle = 'rgba(2, 6, 23, 0.52)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 3, 32 * stageHeightScale, 8 * stageHeightScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Happy Pet beside the victorious player with authentic real-life stature
        if (leader.petId) {
          const petScale = getPetWorldScale(leader.petId) * 0.90 * stageHeightScale;
          const petOffset = Math.max(60, getPetBattleAnchorOffset(leader.petId) * 0.78) * stageHeightScale;
          const petX = cx + petOffset;
          const petY = cy - 2;
          drawPet(ctx, leader.petId, petX, petY, -1, {
            time: t,
            scale: petScale,
            mood: 'happy',
            pendant: leader.petPendant,
            pendantLetter: leader.petPendantLetter,
          });
        }

        const leaderDrawScale = leaderScale;
        drawFighter(ctx, leader.characterId, leader.weaponKind, cx, cy, 1, {
          time: t,
          hpRatio: 1,
          forceSmile: true,
          victoryJumpTimer: 0,
          showWeapon: true,
          weaponSkin: leader.weaponSkin,
          outfitId: leader.outfitId,
          outfitColor: leader.outfitColor,
          wingsId: leader.wingsId,
          hairId: leader.hairId,
          hairColor: leader.hairColor,
          eyesId: leader.eyesId,
          mouthId: leader.mouthId,
          earringId: leader.earringId,
          hatId: leader.hatId,
          scale: leaderDrawScale,
          showNameplate: false,
          showUnderHud: false,
        });

        // Floating Golden Crown gently bobbing over the victorious player (clamped safely inside viewport!)
        const crownBob = Math.sin(t * 3.2) * 2.2;
        const crownY = Math.max(16, cy - 110 * leaderDrawScale + crownBob);
        drawCrown(ctx, cx, crownY, 0.88 * stageHeightScale);

        // Foreground champion nameplate
        drawNameplateTag(
          ctx,
          cx,
          Math.min(height - 11, cy + 13),
          summary.mode === 'training' ? leader.label : `Vitorioso · ${leader.label}`,
          'winner'
        );
      }

      // 6. Floating Victory Confetti / Subtle Defeat Dust Motes
      confetti.forEach((c) => {
        const cxPos = ((c.x + c.vx * t + Math.sin(t * 2 + c.phase) * 0.025 + 10) % 1) * width;
        const cyPos = ((c.y + c.vy * t) % 1) * height;
        ctx.save();
        ctx.translate(cxPos, cyPos);
        ctx.rotate(t * c.spin + c.phase);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = isVictory ? 0.85 : 0.4;
        if (isVictory) {
          const flutter = Math.cos(t * 5.2 + c.phase);
          ctx.fillRect(-c.size * 0.5, -c.size * 0.35 * flutter, c.size, c.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [summary, isVictory]);

  return (
    <div className={`relative w-full overflow-hidden bg-[#071022] ${className}`}>
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label={
          isVictory
            ? 'Cena de vitória mostrando o campeão sorrindo na frente e jogadores eliminados ao fundo'
            : 'Cena de resultado mostrando o vencedor na frente e jogadores eliminados ao fundo'
        }
      />
      {/* Seamless bottom scrim blending into modal card */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0b1529] via-[#0b1529]/45 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
