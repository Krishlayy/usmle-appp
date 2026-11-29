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
    <div className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">Something went wrong</p>
      <h1 className="mt-4 font-serif text-3xl font-medium text-teal-900 md:text-4xl">We hit an unexpected error</h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-600">
        Your progress is saved. Try again, or head back to the dashboard.
      </p>
      {error.digest && <p className="mt-3 text-xs text-slate-400">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="cursor-pointer rounded-full bg-teal-900 px-6 py-3 text-sm font-semibold text-white ring-1 ring-gold-400/30 transition-colors hover:bg-teal-800"
        >
          Try again
        </button>
        <Link
          href="/dashboard"
          className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-teal-900 transition-colors hover:border-teal-700"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
