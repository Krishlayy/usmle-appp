import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/marketing/PageHeader';
import { FaqList } from '@/components/marketing/FaqList';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { FAQ } from '@/lib/faq';

export const metadata: Metadata = {
  title: 'FAQ | MicroQBank',
  description: 'Answers about question banks, tutor and timed modes, explanations, refunds and independence from the NBME.',
};

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <PageHeader eyebrow="FAQ" title="Frequently asked questions" lead="Quick answers about how MicroQBank works." />
      <section className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 md:px-10">
        <div className="max-w-3xl">
          <FaqList items={FAQ} />
          <p className="mt-10 text-[15px] text-slate-600">
            Still unsure?{' '}
            <Link href="/contact" className="font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
              Contact us
            </Link>
            .
          </p>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
