import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

const TONES = {
  'primary-dark': 'bg-white text-ink-950 hover:bg-white/90 focus-visible:outline-white',
  'secondary-dark': 'border border-white/25 text-white hover:border-white/50 hover:bg-white/[0.06] focus-visible:outline-white',
  'primary-light': 'bg-ink-950 text-white hover:bg-ink-800 focus-visible:outline-ink-950',
  'secondary-light': 'border border-ink-950/20 text-ink-950 hover:border-ink-950/45 hover:bg-ink-950/[0.04] focus-visible:outline-ink-950',
} as const;

/** The one CTA shape used across the marketing site: pill, 48px high, arrow nudges on hover. */
export function LinkButton({
  href,
  tone,
  arrow = false,
  children,
}: {
  href: string;
  tone: keyof typeof TONES;
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-medium tracking-[-0.005em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${TONES[tone]}`}
    >
      {children}
      {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" aria-hidden />}
    </Link>
  );
}

export function Eyebrow({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={`flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] ${tone === 'dark' ? 'text-teal-300' : 'text-teal-700'}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  );
}
