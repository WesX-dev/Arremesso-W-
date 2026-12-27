const RAW_BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? '').trim().replace(/\/+$/, '');

/**
 * Resolves an HTTP API endpoint path.
 * - On the web / PWA: returns the relative path (e.g. `/api/payments/config`).
 * - Inside a bundled Android APK (Capacitor): prepends `VITE_BACKEND_URL` when configured.
 */
export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!RAW_BACKEND_URL) return normalizedPath;
  return `${RAW_BACKEND_URL}${normalizedPath}`;
}

/**
 * Resolves the multiplayer WebSocket URL.
 * - Uses `VITE_BACKEND_URL` (converted to wss:/ws:) when building a standalone Android APK.
 * - Falls back to the active browser origin on the web / PWA.
 */
export function getWebSocketUrl(path = '/ws'): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (RAW_BACKEND_URL) {
    try {
      const parsed = new URL(RAW_BACKEND_URL);
      const wsProto = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${wsProto}//${parsed.host}${normalizedPath}`;
    } catch {
      // Fall through to window.location
    }
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}${normalizedPath}`;
}
