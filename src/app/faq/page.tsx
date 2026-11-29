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
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader eyebrow="FAQ" title="Frequently asked questions" lead="Quick answers about how MicroQBank works." />
      <section className="mx-auto w-full max-w-3xl px-5 py-16 md:px-10">
        <FaqList items={FAQ} />
        <p className="mt-10 text-sm text-slate-600">
          Still unsure?{' '}
          <Link href="/contact" className="font-semibold text-teal-700 underline underline-offset-4 hover:text-teal-900">
            Contact us
          </Link>
          .
        </p>
      </section>
      <SiteFooter />
    </div>
  );
}
