import Link from 'next/link';

export interface LegalSection {
  title: string;
  body: string[];
}

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16 md:px-10 md:py-24">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Legal</p>
      <h1 className="mt-3 font-serif text-4xl font-medium text-teal-900 md:text-5xl">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated {updated}</p>
      <div className="my-8 h-px bg-gradient-to-r from-gold-400/70 to-transparent" />
      <p className="text-base leading-relaxed text-slate-700">{intro}</p>
      <div className="mt-10 space-y-9">
        {sections.map((s, i) => (
          <section key={s.title}>
            <h2 className="font-serif text-xl font-medium text-teal-900">
              <span className="mr-2 text-gold-600">{String(i + 1).padStart(2, '0')}</span>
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
      <Link href="/" className="mt-14 inline-block text-sm font-semibold text-teal-700 hover:text-teal-900">
        &larr; Back to home
      </Link>
    </main>
  );
}
