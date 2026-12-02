import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { Eyebrow } from '@/components/marketing/LinkButton';

/** Editorial two-column block: sticky title on the left, content on the right, hairline top rule. */
export function SplitSection({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-ink-950/10">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 py-20 md:px-10 md:py-28 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal y={24} duration={0.9}>
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 className="mt-6 font-display text-4xl font-normal leading-[1.05] tracking-[-0.015em] text-ink-950 md:text-5xl">{title}</h2>
              {intro && <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-slate-600">{intro}</p>}
            </Reveal>
          </div>
        </div>
        <Reveal y={24} duration={0.9} delay={0.08} className="lg:col-span-8">
          {children}
        </Reveal>
      </div>
    </section>
  );
}
