import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export const metadata: Metadata = {
  title: 'Contact | MicroQBank',
  description: 'Contact MicroQBank support or the team.',
};

const CARDS = [
  {
    title: 'Student support',
    body: 'Account access, purchases, refunds, or a problem with a question.',
    email: 'support@microqbank.com',
  },
  {
    title: 'General enquiries',
    body: 'Partnerships, institutional access and anything else.',
    email: 'contact@microqbank.com',
  },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <PageHeader
        eyebrow="Contact"
        title="We are here to help."
        lead="Choose the right inbox and include the details below so we can resolve things faster."
      />

      <section className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 md:px-10">
        <div className="grid gap-6 md:grid-cols-2">
          {CARDS.map(({ title, body, email }) => (
            <div key={title} className="rounded-3xl border border-ink-950/10 bg-white p-8 md:p-10">
              <h2 className="font-display text-3xl tracking-[-0.01em]">{title}</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-slate-600">{body}</p>
              <a
                href={`mailto:${email}`}
                className="mt-8 inline-flex items-center gap-2.5 text-[15px] font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
              >
                <Mail className="h-4 w-4" aria-hidden />
                {email}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-6 max-w-2xl rounded-3xl bg-ink-950 p-8 text-white md:p-10">
          <h2 className="font-display text-2xl">Please include</h2>
          <ul className="mt-5 list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-white/70">
            <li>The email address on your account</li>
            <li>The question bank and, for a content issue, the question ID shown above the vignette</li>
            <li>What you expected to happen and what happened instead</li>
          </ul>
          <p className="mt-6 text-sm text-white/50">
            Signed-in students can also report an issue from inside any question or use Support in the menu.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
