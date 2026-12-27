import { GraphicsQuality, ResolutionMode } from './types';

export type ViewportMode = 'mobile-landscape' | 'mobile-portrait' | 'desktop';

export function isTouchMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) <= 768;
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return smallViewport || coarse;
}

export interface DeviceDisplayInfo {
  cssWidth: number;
  cssHeight: number;
  physicalWidth: number;
  physicalHeight: number;
  nativeDpr: number;
  effectiveDpr: number;
  isLandscape: boolean;
  isMobileLandscape: boolean;
  viewportMode: ViewportMode;
}

export function getNativeDpr(): number {
  if (typeof window === 'undefined') return 1;
  const raw = Number(window.devicePixelRatio || 1);
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  return Math.max(1, Math.min(4, raw));
}

export function isLowEndDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const saveData = Boolean(nav.connection?.saveData);
  const mobile = isTouchMobileDevice();
  if (saveData) return true;
  if (mobile && (mem <= 4 || cores <= 4)) return true;
  if (mem <= 2 || cores <= 2) return true;
  return false;
}

export function getRecommendedGraphicsQuality(): GraphicsQuality {
  if (isLowEndDevice()) return 'low';
  return isTouchMobileDevice() ? 'medium' : 'high';
}

export function getActiveGraphicsQuality(): GraphicsQuality {
  if (typeof document !== 'undefined') {
    const raw = document.documentElement.dataset.graphics;
    if (raw === 'low' || raw === 'medium' || raw === 'high') return raw;
  }
  return getRecommendedGraphicsQuality();
}

/**
 * Computes canvas pixel density based on the user's resolution mode AND graphics quality preset.
 * - graphicsQuality 'low': caps at 0.85x in performance mode or 1.0x otherwise for smooth low-end mobile GPU fill rate.
 * - graphicsQuality 'medium': caps at 1.5x (1.3x on touch mobile) for crisp 60fps mobile play.
 * - graphicsQuality 'high': respects resolutionMode up to native Retina/AMOLED density.
 */
export function getEffectiveDpr(
  mode: ResolutionMode = 'native',
  graphicsQuality: GraphicsQuality = 'high'
): number {
  const nativeDpr = getNativeDpr();
  let cap = nativeDpr;
  if (mode === 'performance') {
    cap = Math.min(cap, 1.25);
  } else if (mode === 'balanced') {
    cap = Math.min(cap, 2);
  }

  if (graphicsQuality === 'low') {
    return mode === 'performance' ? Math.min(cap, 0.85) : Math.min(cap, 1.0);
  }
  if (graphicsQuality === 'medium') {
    return Math.min(cap, isTouchMobileDevice() ? 1.3 : 1.5);
  }
  return cap;
}

export function syncGraphicsQualityAttribute(quality: GraphicsQuality): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.graphics = quality;
}

export function getViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 1280, height: 720 };
  const vv = window.visualViewport;
  const width = Math.max(240, Math.round(vv ? vv.width : window.innerWidth));
  const height = Math.max(200, Math.round(vv ? vv.height : window.innerHeight));
  return { width, height };
}

export function getDeviceDisplayInfo(mode: ResolutionMode = 'native'): DeviceDisplayInfo {
  const { width: cssWidth, height: cssHeight } = getViewportSize();
  const nativeDpr = getNativeDpr();
  const effectiveDpr = getEffectiveDpr(mode);
  const physicalWidth = Math.round(cssWidth * effectiveDpr);
  const physicalHeight = Math.round(cssHeight * effectiveDpr);
  const isLandscape = cssWidth > cssHeight;
  // Detect mobile & compact tablet landscape screens (up to 560px CSS height covers tall modern Android/iOS phones)
  const isMobileLandscape = isLandscape && cssHeight <= 560;
  const viewportMode: ViewportMode = isMobileLandscape
    ? 'mobile-landscape'
    : !isLandscape && cssWidth <= 680
    ? 'mobile-portrait'
    : 'desktop';
  return {
    cssWidth,
    cssHeight,
    physicalWidth,
    physicalHeight,
    nativeDpr,
    effectiveDpr,
    isLandscape,
    isMobileLandscape,
    viewportMode,
  };
}

export function subscribeViewportChanges(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const vv = window.visualViewport;
  window.addEventListener('resize', onChange, { passive: true });
  window.addEventListener('orientationchange', onChange, { passive: true });
  document.addEventListener('fullscreenchange', onChange);
  vv?.addEventListener('resize', onChange, { passive: true });
  return () => {
    window.removeEventListener('resize', onChange);
    window.removeEventListener('orientationchange', onChange);
    document.removeEventListener('fullscreenchange', onChange);
    vv?.removeEventListener('resize', onChange);
  };
}

export function isNativeApk(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  if (typeof document !== 'undefined' && document.referrer.startsWith('android-app://')) return true;
  return (
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: standalone)').matches
  );
}

/**
 * Synchronizes real visual viewport dimensions, orientation, and mobile-landscape
 * layout attributes onto document.documentElement so all menus, tabs, and modals
 * adapt instantaneously to Android Chrome / iOS Safari / Capacitor APK dynamic bars and rotation.
 */
export function syncViewportMetrics(): DeviceDisplayInfo {
  const info = getDeviceDisplayInfo('native');
  if (typeof document === 'undefined') return info;

  const root = document.documentElement;
  root.style.setProperty('--app-vw', `${info.cssWidth}px`);
  root.style.setProperty('--app-vh', `${info.cssHeight}px`);
  root.dataset.viewportMode = info.viewportMode;
  root.dataset.orientation = info.isLandscape ? 'landscape' : 'portrait';
  root.dataset.apkMode = isNativeApk() || isTouchMobileDevice() ? 'mobile-apk' : 'desktop';
  return info;
}

export function installViewportSync(): () => void {
  if (typeof window === 'undefined') return () => {};
  let rafId = 0;
  let settleTimer = 0;

  const scheduleSync = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      syncViewportMetrics();
    });
    // Mobile browsers sometimes settle visualViewport height 150-300ms after rotation
    if (settleTimer) window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      syncViewportMetrics();
    }, 220);
  };

  syncViewportMetrics();
  const unsubscribe = subscribeViewportChanges(scheduleSync);
  return () => {
    unsubscribe();
    if (rafId) cancelAnimationFrame(rafId);
    if (settleTimer) window.clearTimeout(settleTimer);
  };
}
