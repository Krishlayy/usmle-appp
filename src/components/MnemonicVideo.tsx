'use client';

import { useEffect, useState } from 'react';
import { videoSrc, fallbackVideoSrc, localVideoSrc } from '@/lib/videoUrl';

/** Native-controls video that walks the CDN -> secondary CDN -> local fallback chain on error. */
export function MnemonicVideo({ url, className = '', autoPlay = false }: { url: string; className?: string; autoPlay?: boolean }) {
  const sources = Array.from(new Set([videoSrc(url), fallbackVideoSrc(url), localVideoSrc(url)].filter(Boolean)));
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [url]);

  if (idx >= sources.length) {
    return (
      <div className={`flex items-center justify-center bg-slate-950 px-6 text-center text-sm text-slate-300 ${className}`}>
        This video could not be loaded. Check your connection and reload the page.
      </div>
    );
  }
  return (
    <video
      key={sources[idx]}
      src={sources[idx]}
      controls
      autoPlay={autoPlay}
      playsInline
      preload="metadata"
      controlsList="nodownload"
      onContextMenu={(e) => e.preventDefault()}
      onError={() => setIdx((i) => i + 1)}
      className={`bg-slate-950 ${className}`}
    />
  );
}
