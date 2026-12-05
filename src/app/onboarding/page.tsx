import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/ui/Reveal';
import { OnboardingForm } from './OnboardingForm';

export const metadata = {
  title: 'Set up your profile | MicroQBank',
  description: 'Tell us a little about you, then start practising.',
};

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, name: true, preferredName: true, onboardingCompleted: true },
  });

  if (user?.onboardingCompleted) {
    redirect('/dashboard');
  }

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-slate-50 px-4 py-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="hero-grid absolute inset-0 opacity-70" />
        <div className="hero-glow-a absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-teal-100/70 blur-3xl" />
      </div>
      <div className="mx-auto w-full max-w-2xl">
        <Logo />
        <Reveal y={16} duration={0.6} className="mt-10">
          <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900">
            Welcome. Let&apos;s set you up.
          </h1>
          <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-slate-600">
            A few quick details so we can tailor your practice. Every question bank is free, so you can start straight after this.
          </p>
        </Reveal>

        <Reveal y={20} duration={0.7} delay={0.1} className="mt-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(11,36,71,0.4)] sm:p-9">
            <OnboardingForm initialName={user?.preferredName || user?.name || ''} userEmail={user?.email || ''} />
          </div>
        </Reveal>
      </div>
    </div>
  );
}