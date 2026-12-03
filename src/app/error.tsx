'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Sentry's Next.js integration captures this automatically; keep a console trace for local debugging.
    console.error('Global Error Boundary Caught:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center bg-bone px-6 py-24 text-ink-950 md:px-10">
      <div className="mx-auto w-full max-w-[1200px]">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-teal-700">Something went wrong</p>
        <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em]">
          We hit an <em className="text-teal-700">unexpected error.</em>
        </h1>
        <p className="mt-7 max-w-md text-[17px] leading-relaxed text-slate-600">Your progress is saved. Try again, or head back to your dashboard.</p>
        {error.digest && <p className="mt-4 text-xs tabular-nums text-slate-400">Reference: {error.digest}</p>}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="h-12 cursor-pointer rounded-full bg-ink-950 px-7 text-sm font-medium text-white transition-colors hover:bg-ink-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-12 items-center rounded-full border border-ink-950/20 px-7 text-sm font-medium transition-colors hover:border-ink-950/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
