import { CUSTOM_FRAME_SHEETS } from './customFrames';
import { CUSTOM_TITLE_SHEETS } from './customTitles';
import { ASSETS, WEAPONS } from './data';
import { LEVEL_SHEET_0_50_URL, LEVEL_SHEET_51_100_URL } from './levelIcons';
import { MATCH_EMOJI_SHEET_URL } from './matchEmojis';

export const PACK_CACHE_NAME = 'arremesso-w-packs-v1';

export type AssetPackId = 'weapons' | 'frames_titles' | 'badges_emojis' | 'backdrops';

export interface AssetPackDef {
  id: AssetPackId;
  name: string;
  description: string;
  urls: string[];
  estimatedBytes: number;
  accentColor: string;
}

export interface AssetPackStatus {
  id: AssetPackId;
  cachedCount: number;
  totalCount: number;
  cachedBytes: number;
  isComplete: boolean;
}

export interface DeviceStorageSummary {
  supported: boolean;
  packs: Record<AssetPackId, AssetPackStatus>;
  totalCachedCount: number;
  totalAssetCount: number;
  totalCachedBytes: number;
  quotaBytes: number | null;
  usageBytes: number | null;
}

function uniqueUrls(list: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

const WEAPON_URLS = uniqueUrls(WEAPONS.map((w) => w.spriteUrl));
const FRAMES_AND_TITLES_URLS = uniqueUrls([
  ...CUSTOM_FRAME_SHEETS,
  ...CUSTOM_TITLE_SHEETS,
]);
const BADGES_AND_EMOJIS_URLS = uniqueUrls([
  LEVEL_SHEET_0_50_URL,
  LEVEL_SHEET_51_100_URL,
  MATCH_EMOJI_SHEET_URL,
]);
const BACKDROP_URLS = uniqueUrls(Object.values(ASSETS));

export const ASSET_PACKS: AssetPackDef[] = [
  {
    id: 'weapons',
    name: 'Armas & Skins',
    description: 'Sprites HD de todas as 70 armas do arsenal para carregar instantaneamente sem consumir dados.',
    urls: WEAPON_URLS,
    estimatedBytes: 1_750_000,
    accentColor: '#38bdf8',
  },
  {
    id: 'frames_titles',
    name: 'Molduras & Títulos',
    description: 'Coleção completa de molduras e faixas de títulos ilustrados (incluindo Top 1, 2 e 3 Global).',
    urls: FRAMES_AND_TITLES_URLS,
    estimatedBytes: 1_650_000,
    accentColor: '#f59e0b',
  },
  {
    id: 'badges_emojis',
    name: 'Insígnias & Emojis',
    description: 'Emblemas de nível 1 ao 100 e pacote de emojis animados das partidas.',
    urls: BADGES_AND_EMOJIS_URLS,
    estimatedBytes: 720_000,
    accentColor: '#a855f7',
  },
  {
    id: 'backdrops',
    name: 'Cenários & Fundos HD',
    description: 'Ilustrações de alta qualidade dos modos Ranqueada, Online, Local e Treino.',
    urls: BACKDROP_URLS,
    estimatedBytes: 520_000,
    accentColor: '#10b981',
  },
];

export const ASSET_PACK_MAP: Record<AssetPackId, AssetPackDef> = ASSET_PACKS.reduce(
  (acc, pack) => {
    acc[pack.id] = pack;
    return acc;
  },
  {} as Record<AssetPackId, AssetPackDef>
);

export function isCacheStorageSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window && Boolean(window.caches);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

async function readResponseSize(res: Response): Promise<number> {
  const headerLen = res.headers.get('content-length');
  if (headerLen) {
    const parsed = Number(headerLen);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  try {
    const blob = await res.clone().blob();
    return blob.size;
  } catch {
    return 0;
  }
}

export async function getAssetPacksStatus(): Promise<DeviceStorageSummary> {
  const emptyPacks = {} as Record<AssetPackId, AssetPackStatus>;
  let totalAssetCount = 0;
  for (const pack of ASSET_PACKS) {
    emptyPacks[pack.id] = {
      id: pack.id,
      cachedCount: 0,
      totalCount: pack.urls.length,
      cachedBytes: 0,
      isComplete: false,
    };
    totalAssetCount += pack.urls.length;
  }

  if (!isCacheStorageSupported()) {
    return {
      supported: false,
      packs: emptyPacks,
      totalCachedCount: 0,
      totalAssetCount,
      totalCachedBytes: 0,
      quotaBytes: null,
      usageBytes: null,
    };
  }

  let cache: Cache | null = null;
  try {
    cache = await window.caches.open(PACK_CACHE_NAME);
  } catch {
    return {
      supported: false,
      packs: emptyPacks,
      totalCachedCount: 0,
      totalAssetCount,
      totalCachedBytes: 0,
      quotaBytes: null,
      usageBytes: null,
    };
  }

  let totalCachedCount = 0;
  let totalCachedBytes = 0;

  for (const pack of ASSET_PACKS) {
    let cachedCount = 0;
    let cachedBytes = 0;
    for (const url of pack.urls) {
      const match = await cache.match(url);
      if (match) {
        cachedCount += 1;
        cachedBytes += await readResponseSize(match);
      }
    }
    emptyPacks[pack.id] = {
      id: pack.id,
      cachedCount,
      totalCount: pack.urls.length,
      cachedBytes,
      isComplete: pack.urls.length > 0 && cachedCount >= pack.urls.length,
    };
    totalCachedCount += cachedCount;
    totalCachedBytes += cachedBytes;
  }

  let quotaBytes: number | null = null;
  let usageBytes: number | null = null;
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number') quotaBytes = est.quota;
      if (typeof est.usage === 'number') usageBytes = est.usage;
    }
  } catch {
    // ignore storage estimate errors
  }

  return {
    supported: true,
    packs: emptyPacks,
    totalCachedCount,
    totalAssetCount,
    totalCachedBytes,
    quotaBytes,
    usageBytes,
  };
}

export async function downloadAssetPack(
  packId: AssetPackId,
  onProgress?: (completed: number, total: number, bytesSoFar: number) => void,
  signal?: AbortSignal
): Promise<{ completed: number; total: number; bytes: number; failed: number }> {
  const pack = ASSET_PACK_MAP[packId];
  if (!pack || !isCacheStorageSupported()) {
    return { completed: 0, total: pack?.urls.length ?? 0, bytes: 0, failed: pack?.urls.length ?? 0 };
  }

  const cache = await window.caches.open(PACK_CACHE_NAME);
  const urls = pack.urls;
  const total = urls.length;
  let completed = 0;
  let failed = 0;
  let bytes = 0;
  let nextIdx = 0;

  const worker = async () => {
    while (nextIdx < total) {
      if (signal?.aborted) break;
      const idx = nextIdx++;
      const url = urls[idx]!;
      try {
        const existing = await cache.match(url);
        if (existing) {
          bytes += await readResponseSize(existing);
          completed += 1;
          onProgress?.(completed, total, bytes);
          continue;
        }
        const res = await fetch(url, { signal, cache: 'force-cache' });
        if (!res.ok) {
          failed += 1;
          continue;
        }
        bytes += await readResponseSize(res);
        await cache.put(url, res);
        completed += 1;
        onProgress?.(completed, total, bytes);
      } catch {
        if (signal?.aborted) break;
        failed += 1;
      }
    }
  };

  const concurrency = Math.min(4, Math.max(1, total));
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return { completed, total, bytes, failed };
}

export async function downloadAllAssetPacks(
  onProgress?: (packId: AssetPackId, done: number, total: number, overallPct: number) => void,
  signal?: AbortSignal
): Promise<void> {
  const totalFiles = ASSET_PACKS.reduce((sum, p) => sum + p.urls.length, 0);
  let finishedBefore = 0;

  for (const pack of ASSET_PACKS) {
    if (signal?.aborted) break;
    await downloadAssetPack(
      pack.id,
      (done, total) => {
        const overallPct = Math.min(
          100,
          Math.round(((finishedBefore + done) / Math.max(1, totalFiles)) * 100)
        );
        onProgress?.(pack.id, done, total, overallPct);
      },
      signal
    );
    finishedBefore += pack.urls.length;
  }
}

export async function clearAssetPack(packId: AssetPackId): Promise<void> {
  const pack = ASSET_PACK_MAP[packId];
  if (!pack || !isCacheStorageSupported()) return;
  try {
    const cache = await window.caches.open(PACK_CACHE_NAME);
    await Promise.all(pack.urls.map((url) => cache.delete(url)));
  } catch {
    // ignore errors
  }
}

export async function clearAllAssetPacks(): Promise<void> {
  if (!isCacheStorageSupported()) return;
  try {
    await window.caches.delete(PACK_CACHE_NAME);
  } catch {
    // ignore errors
  }
}
