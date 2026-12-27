import { useEffect, useRef } from 'react';
import { drawArenaBannerPreview } from '../game/arenas';
import { getEffectiveDpr, isTouchMobileDevice } from '../game/display';
import { ArenaId, GraphicsQuality } from '../game/types';

function readDocumentGraphicsQuality(): GraphicsQuality {
  if (typeof document === 'undefined') return 'high';
  const raw = document.documentElement.dataset.graphics;
  if (raw === 'low' || raw === 'medium' || raw === 'high') return raw;
  return isTouchMobileDevice() ? 'medium' : 'high';
}

/**
 * Renders a crisp, completely static 1:1 miniature canvas preview of the playable arena
 * with zero background requestAnimationFrame loops for maximum mobile smoothness.
 */
export function ArenaBannerCanvas({
  arenaId,
  className = '',
  quality,
}: {
  arenaId: ArenaId;
  className?: string;
  quality?: GraphicsQuality;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const logicalW = 240;
    const logicalH = 135;
    const effectiveQuality = quality ?? readDocumentGraphicsQuality();
    const maxDpr = effectiveQuality === 'low' ? 1 : effectiveQuality === 'medium' ? 1.25 : 1.5;
    const dpr = Math.min(maxDpr, getEffectiveDpr('balanced', effectiveQuality));
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawArenaBannerPreview(ctx, arenaId, logicalW, logicalH, 2.4, effectiveQuality);
  }, [arenaId, quality]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full h-full object-cover pointer-events-none ${className}`}
    />
  );
}
