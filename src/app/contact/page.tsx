import type { Metadata } from 'next';
import { LifeBuoy, Briefcase, Mail } from 'lucide-react';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export const metadata: Metadata = {
  title: 'Contact | MicroQBank',
  description: 'Contact MicroQBank support or the team.',
};

const CARDS = [
  {
    icon: LifeBuoy,
    title: 'Student support',
    body: 'Account access, purchases, refunds, or a problem with a question.',
    email: 'support@microqbank.com',
  },
  {
    icon: Briefcase,
    title: 'General enquiries',
    body: 'Partnerships, institutional access and anything else.',
    email: 'contact@microqbank.com',
  },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader eyebrow="Contact" title="We are here to help" lead="Choose the right inbox and include the details below so we can resolve things faster." />

      <section className="mx-auto w-full max-w-6xl px-5 py-16 md:px-10">
        <div className="grid gap-5 md:grid-cols-2">
          {CARDS.map(({ icon: Icon, title, body, email }) => (
            <div key={title} className="rounded-lg border border-slate-200 p-6">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-teal-50 text-teal-700">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{body}</p>
              <a href={`mailto:${email}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900">
                <Mail className="h-4 w-4" aria-hidden />
                {email}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-10 max-w-2xl rounded-lg border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-base font-semibold text-slate-900">Please include</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-slate-700">
            <li>The email address on your account</li>
            <li>The question bank and, for a content issue, the question ID shown above the vignette</li>
            <li>What you expected to happen and what happened instead</li>
          </ul>
          <p className="mt-4 text-sm text-slate-600">
            Signed-in students can also report an issue from inside any question or use Support in the menu.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
