/**
 * Resolves a site-relative video path (e.g. `/videos/mnemonics/autoimmune/boardroom.mp4`) to the
 * URL the browser should fetch.
 *
 * In production set NEXT_PUBLIC_VIDEO_BASE_URL to the CDN origin that holds the videos.
 * Defaults to Cloudflare R2 CDN, with Vercel Blob as secondary fallback CDN.
 */
const PRIMARY_CDN = (
  process.env.NEXT_PUBLIC_VIDEO_BASE_URL ||
  'https://pub-c41d355e448b44148957890140c7165a.r2.dev'
).replace(/\/+$/, '');

const SECONDARY_CDN = 'https://eoks9aa4ko9a9zbl.public.blob.vercel-storage.com';

const isDevOrLocalhost = (): boolean => {
  if (process.env.NODE_ENV === 'development') return true;
  if (typeof window !== 'undefined') {
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  }
  return false;
};

/**
 * Returns primary video source.
 * In development or on localhost without explicit NEXT_PUBLIC_VIDEO_BASE_URL,
 * serves the local /videos/... path directly for zero-latency instant playback.
 */
export function videoSrc(url: string): string {
  if (!url) return '';
  const normalized = url.replace(/\.mov($|\?)/i, '.mp4$1');
  if (/^(https?:)?\/\//i.test(normalized) || !normalized.startsWith('/videos/')) return normalized;

  // If running locally and no remote override is set, use local static asset
  if (isDevOrLocalhost() && !process.env.NEXT_PUBLIC_VIDEO_BASE_URL) {
    return normalized;
  }

  return `${PRIMARY_CDN}${normalized}`;
}

/**
 * Returns secondary fallback CDN source (Cloudflare R2).
 */
export function fallbackVideoSrc(url: string): string {
  if (!url) return '';
  const normalized = url.replace(/\.mov($|\?)/i, '.mp4$1');
  if (/^(https?:)?\/\//i.test(normalized) || !normalized.startsWith('/videos/')) return normalized;
  return `${SECONDARY_CDN}${normalized}`;
}

/**
 * Returns local fallback path on the origin server.
 */
export function localVideoSrc(url: string): string {
  if (!url) return '';
  const normalized = url.replace(/\.mov($|\?)/i, '.mp4$1');
  if (normalized.includes('/videos/')) {
    const idx = normalized.indexOf('/videos/');
    return normalized.substring(idx);
  }
  return normalized;
}
