'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/admin', label: 'Dashboard Overview', exact: true },
  { href: '/admin/qbanks', label: 'Manage QBanks' },
  { href: '/admin/qbanks/upload', label: 'Upload QBank (.docx)' },
  { href: '/admin/queue', label: 'Review Queue' },
  { href: '/admin/students', label: 'Student Directory' },
  { href: '/admin/users', label: 'User Directory' },
  { href: '/admin/purchases', label: 'Purchases & Refunds' },
];

export function AdminNav({ variant }: { variant: 'sidebar' | 'bar' }) {
  const pathname = usePathname();

  // Longest matching href wins so /admin/qbanks/upload doesn't also highlight /admin/qbanks.
  const activeHref = ITEMS.filter((i) => (i.exact ? pathname === i.href : pathname.startsWith(i.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  if (variant === 'bar') {
    return (
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 md:hidden">
        {ITEMS.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={activeHref === i.href ? 'page' : undefined}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              activeHref === i.href ? 'bg-teal-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {i.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin" className="flex-1 space-y-1 p-4">
      {ITEMS.map((i) => {
        const active = activeHref === i.href;
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? 'page' : undefined}
            className={`block rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors ${
              active ? 'bg-white/10 text-gold-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
