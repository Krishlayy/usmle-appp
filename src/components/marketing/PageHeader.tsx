import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';

/** Title block shared by the inner marketing pages: a light field with the page title. */
export function PageHeader({ title, lead }: { eyebrow?: string; title: ReactNode; lead?: ReactNode }) {
  return (
    <header className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1200px] px-6 pb-16 pt-28 md:px-10 md:pb-24 md:pt-36">
        <Reveal y={16} duration={0.6}>
          <h1 className="max-w-4xl font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900">{title}</h1>
          {lead && <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink-950/75">{lead}</p>}
        </Reveal>
      </div>
    </header>
  );
}
