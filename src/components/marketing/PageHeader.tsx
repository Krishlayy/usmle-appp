import type { ReactNode } from 'react';

/** Title block shared by the inner marketing pages. */
export function PageHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: ReactNode }) {
  return (
    <header className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-10 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-slate-900 md:text-5xl">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">{lead}</p>}
      </div>
    </header>
  );
}
