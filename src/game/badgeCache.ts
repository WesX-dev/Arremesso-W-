/**
 * Shared single-canvas raster cache for static UI badges (Rank, Level, VIP).
 * Eliminates dozens/hundreds of live GPU `<canvas>` surfaces across Global Chat
 * and player lists by rendering each unique (badge, size, dpr) once on a single
 * reusable scratch canvas and serving cached data-URL images (`<img>`).
 */

const MAX_CACHE_ENTRIES = 260;
const badgeDataUrlCache = new Map<string, string>();
let scratchCanvas: HTMLCanvasElement | null = null;
let scratchCtx: CanvasRenderingContext2D | null = null;

function getScratchContext(
  pixelW: number,
  pixelH: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCtx = scratchCanvas.getContext('2d');
  }
  if (!scratchCtx) return null;
  if (scratchCanvas.width !== pixelW) scratchCanvas.width = pixelW;
  if (scratchCanvas.height !== pixelH) scratchCanvas.height = pixelH;
  return { canvas: scratchCanvas, ctx: scratchCtx };
}

export function getOrRenderCachedBadgeUrl(
  cacheKey: string,
  cssW: number,
  cssH: number,
  dpr: number,
  draw: (ctx: CanvasRenderingContext2D) => boolean | void
): string | null {
  const existing = badgeDataUrlCache.get(cacheKey);
  if (existing) return existing;

  const pixelW = Math.max(1, Math.round(cssW * dpr));
  const pixelH = Math.max(1, Math.round(cssH * dpr));
  const scratch = getScratchContext(pixelW, pixelH);
  if (!scratch) return null;

  const { canvas, ctx } = scratch;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  try {
    if (draw(ctx) === false) return null;
    const dataUrl = canvas.toDataURL('image/png');
    if (badgeDataUrlCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = badgeDataUrlCache.keys().next().value;
      if (oldestKey !== undefined) badgeDataUrlCache.delete(oldestKey);
    }
    badgeDataUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}

export function invalidateBadgeCachePrefix(prefix: string): void {
  for (const key of badgeDataUrlCache.keys()) {
    if (key.startsWith(prefix)) {
      badgeDataUrlCache.delete(key);
    }
  }
}
