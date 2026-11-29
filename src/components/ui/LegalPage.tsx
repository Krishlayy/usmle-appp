import Link from 'next/link';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export interface LegalSection {
  title: string;
  body: string[];
}

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader eyebrow="Legal" title={title} lead={`Last updated ${updated}`} />
      <article className="mx-auto w-full max-w-3xl px-5 py-14 md:px-10">
        <p className="text-base leading-relaxed text-slate-700">{intro}</p>
        <div className="mt-10 space-y-9">
          {sections.map((s, i) => (
            <section key={s.title}>
              <h2 className="text-lg font-semibold text-slate-900">
                <span className="mr-2 text-teal-700">{i + 1}.</span>
                {s.title}
              </h2>
              {s.body.map((p) => (
                <p key={p} className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
        <Link href="/" className="mt-12 inline-block text-sm font-semibold text-teal-700 hover:text-teal-900">
          &larr; Back to home
        </Link>
      </article>
      <SiteFooter />
    </div>
  );
}
