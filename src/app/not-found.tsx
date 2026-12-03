import Link from 'next/link';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { LinkButton } from '@/components/marketing/LinkButton';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-6 py-24 md:px-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-teal-700">Error 404</p>
        <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.5rem,5vw,4rem)] font-normal leading-[1.06] tracking-[-0.015em]">
          This page <em className="text-teal-700">does not exist.</em>
        </h1>
        <p className="mt-7 max-w-md text-[17px] leading-relaxed text-slate-600">It may have moved, or the link may be mistyped.</p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton href="/" tone="primary-light" arrow>
            Back to home
          </LinkButton>
          <Link href="/store" className="px-3 text-sm font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
            Browse question banks
          </Link>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
