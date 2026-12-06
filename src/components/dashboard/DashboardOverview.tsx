import Link from 'next/link';
import { Reveal } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/CountUp';
import { AnimatedRing } from '@/components/marketing/HeroProduct';

type BankRow = { id: string; title: string; total: number; attempted: number; accuracy: number | null };

interface DashboardOverviewProps {
  answered: number;
  accuracy: number | null;
  studySec: number;
  avgPaceSec: number | null;
  banksUnlocked: number;
  banksTotal: number;
  activity: { day: string; count: number }[];
  banks: BankRow[];
}

function studyTime(sec: number) {
  if (sec < 60) return sec > 0 ? `${sec}s` : '0m';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/** Project-wide results shown straight after login: headline numbers, 14-day activity and per-bank accuracy. */
export function DashboardOverview({ answered, accuracy, studySec, avgPaceSec, banksUnlocked, banksTotal, activity, banks }: DashboardOverviewProps) {
  const stats = [
    { label: 'Overall accuracy', value: accuracy === null ? '-' : <CountUp to={accuracy} suffix="%" /> },
    { label: 'Questions answered', value: <CountUp to={answered} /> },
    { label: 'Study time', value: studyTime(studySec) },
    { label: 'Average pace', value: avgPaceSec === null ? '-' : `${avgPaceSec}s`, hint: 'per question' },
  ];
  const peak = Math.max(1, ...activity.map((a) => a.count));
  const weekTotal = activity.slice(-7).reduce((n, a) => n + a.count, 0);
  const started = banks.filter((b) => b.attempted > 0);

  return (
    <section className="mt-8" aria-label="Overall results">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} y={18} duration={0.6} delay={0.08 + i * 0.07}>
            <div className="card-premium h-full p-5 md:p-6">
              <dt className="text-sm font-medium text-slate-500">{s.label}</dt>
              <dd className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-teal-900 md:text-4xl">
                {s.value}
                {s.hint && <span className="ml-1.5 text-sm font-medium text-slate-500">{s.hint}</span>}
              </dd>
            </div>
          </Reveal>
        ))}
      </dl>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Reveal y={12} duration={0.5} delay={0.05} className="lg:col-span-3">
          <div className="card-premium flex h-full flex-col p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-teal-900">Activity, last 14 days</h2>
              <p className="text-sm text-slate-500">{weekTotal} answered this week</p>
            </div>
            <div className="mt-6 flex min-h-36 flex-1 items-end gap-1.5" role="img" aria-label={`Questions answered per day over the last 14 days, peak ${peak}`}>
              {activity.map((a, ai) => (
                <div key={a.day} className="group relative flex h-full flex-1 items-end" title={`${a.day}: ${a.count}`}>
                  <span
                    className={`bar-y w-full rounded-t-sm transition-[filter] duration-200 group-hover:brightness-125 ${a.count > 0 ? (ai === activity.length - 1 ? 'fill-gold' : 'bg-teal-800') : 'track-ivory'}`}
                    style={{ height: a.count > 0 ? `${Math.max(6, (a.count / peak) * 100)}%` : '4px', animationDelay: `${ai * 45}ms` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>14 days ago</span>
              <span>Today</span>
            </div>
          </div>
        </Reveal>

        <Reveal y={12} duration={0.5} delay={0.1} className="lg:col-span-2">
          <div className="card-premium h-full p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-teal-900">Accuracy by bank</h2>
              <p className="text-sm text-slate-500">
                {banksUnlocked} of {banksTotal} unlocked
              </p>
            </div>
            {accuracy !== null && (
              <div className="mt-5 flex items-center gap-5 rounded-xl bg-gold-50 p-4">
                <AnimatedRing value={accuracy} size="h-24 w-24" delay={0.3} track="#efeadd" stroke="#a07c2e" />
                <div>
                  <p className="text-sm font-semibold text-teal-900">Overall accuracy</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {answered.toLocaleString()} answered across {started.length} {started.length === 1 ? 'bank' : 'banks'}.
                  </p>
                </div>
              </div>
            )}
            {started.length === 0 ? (
              <p className="mt-6 text-sm leading-relaxed text-slate-600">
                Answer a few questions and your accuracy per bank will appear here.
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {started.map((b) => (
                  <li key={b.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-800">{b.title}</span>
                      <span className="font-semibold tabular-nums text-teal-900">{b.accuracy}%</span>
                    </div>
                    <div className="track-ivory mt-2 h-1.5 overflow-hidden rounded-full">
                      <div className="bar-x fill-gold glint relative h-full overflow-hidden rounded-full" style={{ width: `${b.accuracy ?? 0}%` }} />
                    </div>
                    <p className="mt-1 text-xs tabular-nums text-slate-500">
                      {b.attempted} of {b.total} answered
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/dashboard/performance" className="mt-6 inline-block text-sm font-semibold text-teal-700 hover:text-teal-900">
              Detailed performance
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
