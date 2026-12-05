import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { LinkButton } from '@/components/marketing/LinkButton';

/** Closing call to action shared by the marketing pages: one navy panel, one statement. */
export function CtaBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: ReactNode;
  body: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
}) {
  return (
    <section className="bg-white px-6 py-20 md:px-10 md:py-28">
      <Reveal y={16} duration={0.6} className="mx-auto w-full max-w-[1200px]">
        <div className="rounded-3xl bg-teal-900 px-8 py-16 text-white md:px-16 md:py-24">
          <h2 className="max-w-3xl font-display text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">{title}</h2>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-white/75">{body}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <LinkButton href={primary.href} tone="primary-dark" arrow>
              {primary.label}
            </LinkButton>
            <LinkButton href={secondary.href} tone="secondary-dark">
              {secondary.label}
            </LinkButton>
          </div>
        </div>
      </Reveal>
    </section>
  );
}