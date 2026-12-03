import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { LinkButton } from '@/components/marketing/LinkButton';

/** Closing call to action shared by the marketing pages. */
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
    <section className="relative isolate overflow-hidden bg-ink-950 text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(50% 70% at 50% 100%, rgba(42,129,155,0.28), transparent 70%)' }}
      />
      <div className="mx-auto w-full max-w-[1200px] px-6 py-28 text-center md:px-10 md:py-40">
        <Reveal y={24} duration={0.9}>
          <h2 className="mx-auto max-w-3xl font-display text-[clamp(2.125rem,4.4vw,3.5rem)] font-normal leading-[1.08] tracking-[-0.015em] text-white">{title}</h2>
          <p className="mx-auto mt-6 max-w-md text-[17px] leading-relaxed text-white/60">{body}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <LinkButton href={primary.href} tone="primary-dark" arrow>
              {primary.label}
            </LinkButton>
            <LinkButton href={secondary.href} tone="secondary-dark">
              {secondary.label}
            </LinkButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
