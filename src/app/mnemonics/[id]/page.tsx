import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import sanitizeHtml from 'sanitize-html';
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { getMnemonic } from '@/lib/mnemonics';
import { wrapTablesForScroll } from '@/lib/formatExplanation';
import { MnemonicVideo } from '@/components/MnemonicVideo';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { LinkButton } from '@/components/marketing/LinkButton';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const found = await getMnemonic((await props.params).id);
  return { title: found ? `${found.item.title} | Video mnemonic | MicroQBank` : 'Video mnemonic | MicroQBank' };
}

export default async function MnemonicPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const found = await getMnemonic(id);
  if (!found) notFound();
  const { item, signedIn } = found;

  const step = (dir: 'prev' | 'next') => {
    const target = item[dir];
    if (!target) return <span />;
    return (
      <Link
        href={`/mnemonics/${target.id}`}
        className={`group flex max-w-[48%] items-center gap-3 text-sm text-slate-600 transition-colors hover:text-ink-950 ${dir === 'next' ? 'text-right' : ''}`}
      >
        {dir === 'prev' && <ArrowLeft className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />}
        <span className="min-w-0">
          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">{dir === 'prev' ? 'Previous' : 'Next'}</span>
          <span className="block truncate font-display text-lg text-ink-950">{target.title}</span>
        </span>
        {dir === 'next' && <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-24 pt-10 md:px-10 md:pt-14">
        <Link
          href="/mnemonics"
          className="inline-flex items-center gap-2 text-[13px] text-slate-500 transition-colors hover:text-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Mnemonic library
        </Link>

        <header className="mt-10 max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-teal-700">
            {item.bank.title} · Question {item.number}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.125rem,4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink-950">{item.title}</h1>
        </header>

        {item.owned ? (
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 lg:col-span-7">
              <div className="lg:sticky lg:top-24">
                <MnemonicVideo url={item.videoUrl} className="aspect-video w-full overflow-hidden rounded-2xl" />
                <div className="mt-8 flex items-start justify-between gap-6 border-t border-ink-950/10 pt-6">
                  {step('prev')}
                  {step('next')}
                </div>
              </div>
            </div>
            <article className="min-w-0 break-words lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Written companion</p>
              {item.explanation ? (
                <div
                  className="mnemonic-prose mt-5"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(wrapTablesForScroll(item.explanation), {
                      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
                      allowedAttributes: {
                        ...sanitizeHtml.defaults.allowedAttributes,
                        img: ['src', 'alt'],
                        '*': ['class'],
                      },
                    }),
                  }}
                />
              ) : (
                <p className="mt-5 text-slate-500">No written companion is available for this mnemonic yet.</p>
              )}
            </article>
          </div>
        ) : (
          <div className="mt-12 overflow-hidden rounded-3xl bg-ink-950 px-8 py-20 text-center text-white md:px-16 md:py-28">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-white/20">
              <Lock className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mx-auto mt-8 max-w-xl font-display text-4xl leading-[1.08] tracking-[-0.015em] text-white md:text-5xl">
              Part of <em className="text-teal-200">{item.bank.title}.</em>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-white/60">
              Sign in to watch the mnemonic and read its complete written companion.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <LinkButton href={`/qbanks/${item.bank.slug}`} tone="primary-dark" arrow>
                View question bank
              </LinkButton>
              {!signedIn && (
                <LinkButton href={`/login?callbackUrl=/mnemonics/${item.id}`} tone="secondary-dark">
                  Log in
                </LinkButton>
              )}
            </div>
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
