'use client';

import { useEffect, useState } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/CountUp';
import { AnimatedRing } from '@/components/marketing/HeroProduct';
import { LinkButton } from '@/components/marketing/LinkButton';

function greetingFor(hour: number) {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardHeroSection({
  displayName,
  answered = 0,
  accuracy = null,
}: {
  displayName?: string;
  answered?: number;
  accuracy?: number | null;
}) {
  const first = displayName?.trim().split(/\s+/)[0];
  // Local time is only known in the browser; start neutral so server and client markup match.
  const [greeting, setGreeting] = useState('Welcome back');
  useEffect(() => setGreeting(greetingFor(new Date().getHours())), []);
  const isNew = answered === 0;

  return (
    <Reveal y={16} duration={0.7}>
      <section className="panel-midnight rounded-3xl px-6 py-8 md:px-10 md:py-11">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h1 className="font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
              {first ? `${greeting}, ${first}` : greeting}
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-white/70">
              {isNew
                ? 'Open any bank below and start a short block in tutor mode. Every hard concept comes with a short video story.'
                : `${answered.toLocaleString()} ${answered === 1 ? 'question' : 'questions'} answered so far. Here is how you are doing.`}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton href="/dashboard/create-test" tone="primary-dark" arrow>
                Create custom block
              </LinkButton>
              <LinkButton href="/dashboard/performance" tone="secondary-dark">
                Full performance
              </LinkButton>
            </div>
          </div>

          <div className="flex items-center gap-6 md:gap-8">
            {accuracy !== null ? (
              <AnimatedRing
                value={accuracy}
                size="h-32 w-32 md:h-36 md:w-36"
                delay={0.4}
                track="rgba(255,255,255,0.12)"
                stroke="#d2aa57"
                text="text-white"
              />
            ) : (
              <div className="grid h-32 w-32 place-items-center rounded-full border border-dashed border-gold-300/50 text-center text-xs leading-snug text-white/60 md:h-36 md:w-36">
                Accuracy shows
                <br />
                after block one
              </div>
            )}
            <dl>
              <dt className="text-xs font-medium text-white/60">Overall accuracy</dt>
              <dd className="mt-1 text-sm text-gold-200">{accuracy !== null ? 'across every block' : 'not started yet'}</dd>
              <dt className="mt-5 text-xs font-medium text-white/60">Answered</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-white">
                <CountUp to={answered} />
              </dd>
            </dl>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
