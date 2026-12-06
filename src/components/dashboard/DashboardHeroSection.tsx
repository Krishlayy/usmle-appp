'use client';

import { useEffect, useState } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { LinkButton } from '@/components/marketing/LinkButton';

function greetingFor(hour: number) {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardHeroSection({ displayName, answered = 0 }: { displayName?: string; answered?: number }) {
  const first = displayName?.trim().split(/\s+/)[0];
  // Local time is only known in the browser; start neutral so server and client markup match.
  const [greeting, setGreeting] = useState('Welcome back');
  useEffect(() => setGreeting(greetingFor(new Date().getHours())), []);
  const isNew = answered === 0;

  return (
    <Reveal y={12} duration={0.5}>
      <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-teal-900">
            {first ? `${greeting}, ${first}` : greeting}
          </h1>
          <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-slate-600">
            {isNew
              ? 'Open any bank below and start a short block in tutor mode.'
              : `${answered.toLocaleString()} ${answered === 1 ? 'question' : 'questions'} answered so far. Here is how you are doing.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/dashboard/create-test" tone="primary-light" arrow>
            Create custom block
          </LinkButton>
          <LinkButton href="/dashboard/performance" tone="secondary-light">
            Full performance
          </LinkButton>
        </div>
      </section>
    </Reveal>
  );
}
