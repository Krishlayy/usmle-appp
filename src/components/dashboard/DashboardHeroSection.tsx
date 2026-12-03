'use client';

import { Reveal } from '@/components/ui/Reveal';
import { Eyebrow, LinkButton } from '@/components/marketing/LinkButton';

export function DashboardHeroSection({ displayName }: { displayName?: string }) {
  const first = displayName?.trim().split(/\s+/)[0];

  return (
    <Reveal y={24} duration={0.9}>
      <section className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow>Dashboard</Eyebrow>
          <h1 className="mt-6 font-display text-[clamp(2.125rem,4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink-950">
            {first ? (
              <>
                Welcome back, <em className="text-teal-700">{first}.</em>
              </>
            ) : (
              'Welcome back.'
            )}
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600">
            Resume a bank below, or build a custom block in tutor or timed mode.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/dashboard/create-test" tone="primary-light" arrow>
            Create custom block
          </LinkButton>
          <LinkButton href="/dashboard/performance" tone="secondary-light">
            Performance
          </LinkButton>
        </div>
      </section>
    </Reveal>
  );
}
