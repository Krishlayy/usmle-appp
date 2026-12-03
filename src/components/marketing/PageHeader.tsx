import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { Eyebrow } from '@/components/marketing/LinkButton';

/** Title block shared by the inner marketing pages. */
export function PageHeader({ eyebrow, title, lead }: { eyebrow: string; title: ReactNode; lead?: ReactNode }) {
  return (
    <header className="bg-bone">
      <div className="mx-auto max-w-[1200px] px-6 pb-20 pt-20 md:px-10 md:pb-28 md:pt-28">
        <Reveal y={24} duration={0.9}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink-950">{title}</h1>
          {lead && <p className="mt-7 max-w-xl text-[17px] leading-relaxed text-slate-600">{lead}</p>}
        </Reveal>
      </div>
    </header>
  );
}
