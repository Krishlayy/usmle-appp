import { LogoMarkAnimated, Wordmark } from '@/components/brand/Logo';

/**
 * Full-screen, indeterminate loader: the mark draws itself once, then breathes while a quiet
 * line sweeps beneath. No simulated progress; it only says what is actually happening.
 * Pure CSS (see `.mqb-logo-*` in globals.css), so it works as a server-rendered `loading.tsx`.
 */
export function ClinicalLoadingScreen({ text }: { text?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[99999] flex select-none flex-col items-center justify-center overflow-hidden bg-bone px-5 text-ink-950"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70"
        style={{ background: 'radial-gradient(closest-side, rgba(74,159,182,0.22), transparent)' }}
      />
      <div className="relative flex flex-col items-center">
        <div className="mqb-logo-breathe">
          <LogoMarkAnimated className="h-16 w-16 text-ink-950" />
        </div>
        <Wordmark className="mqb-logo-word mt-5 text-[19px]" />
        <div className="mt-8 h-px w-44 overflow-hidden rounded bg-ink-950/10">
          <div className="mqb-logo-sweep h-full w-1/3 rounded bg-teal-600" />
        </div>
        <p className="mt-4 text-[13px] tracking-wide text-slate-500">{text || 'Loading'}</p>
      </div>
    </div>
  );
}
