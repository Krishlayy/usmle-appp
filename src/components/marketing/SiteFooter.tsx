import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/store', label: 'Question banks' },
      { href: '/mnemonics', label: 'Mnemonic library' },
      { href: '/features', label: 'How it works' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
    ],
  },
  {
    title: 'Account',
    links: [
      { href: '/login', label: 'Log in' },
      { href: '/signup', label: 'Create account' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-ink-950 text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10">
        <div className="grid gap-12 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <Logo className="text-white" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/50">
              USMLE Step 1 question banks with complete rationales and video mnemonics.
            </p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">{c.title}</h2>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-white/70 transition-colors duration-300 hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs leading-relaxed text-white/40 md:flex-row md:justify-between">
          <p>&copy; {new Date().getFullYear()} MicroQBank. All rights reserved.</p>
          <p className="max-w-xl md:text-right">
            Not affiliated with or endorsed by the NBME or FSMB. USMLE&reg; is a joint programme of the FSMB and NBME. For
            education only; not medical advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
