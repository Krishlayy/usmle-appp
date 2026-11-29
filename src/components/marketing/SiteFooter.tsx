import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/store', label: 'Question banks' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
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
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-teal-800 text-[15px] font-bold text-white">M</span>
              <span className="text-[17px] font-semibold tracking-tight text-teal-900">MicroQBank</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">
              Focused USMLE Step 1 question banks with full rationales, comparison tables and video mnemonics.
            </p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{c.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-slate-700 transition-colors hover:text-teal-700">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 md:flex-row md:justify-between">
          <p>&copy; {new Date().getFullYear()} MicroQBank. All rights reserved.</p>
          <p className="max-w-xl md:text-right">
            Not affiliated with or endorsed by the NBME or FSMB. USMLE&reg; is a joint programme of the FSMB and NBME.
            For education only; not medical advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
