import { AutoPlayVideo } from './AutoPlayVideo';

/**
 * Clean full-viewport ambient backdrop for clinical focus.
 * By default, renders a subtle medical radial gradient and micro-grid.
 * Background simulator video is disabled to eliminate visual clutter and distractions.
 */
export function VideoBackdrop({ src }: { src?: string }) {
  if (!src || src === '/videos/hero-simulator.mp4') {
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-slate-50">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(52,80,138,0.12),transparent_70%)]" />
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_40%_30%_at_100%_100%,rgba(204,168,83,0.10),transparent_70%)]" />
      </div>
    );
  }

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-teal-50 via-white to-sky-50">
      <AutoPlayVideo
        src={src}
        preload="auto"
        showFallback={false}
        className="h-full w-full scale-105 object-cover opacity-65 mix-blend-multiply"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/40 to-white/75 pointer-events-none" />
    </div>
  );
}

