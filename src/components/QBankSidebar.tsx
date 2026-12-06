'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { History, FileText, PieChart, HelpCircle } from 'lucide-react';

interface QBankSidebarProps {
  qbankSlug: string;
}

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600';

export function QBankSidebar({ qbankSlug }: QBankSidebarProps) {
  const pathname = usePathname();

  if (pathname.includes('/test/') || pathname.includes('/session/')) {
    return null;
  }

  const base = `/dashboard/${qbankSlug}`;
  const items = [
    { href: `${base}/performance`, icon: PieChart, label: 'Performance', active: pathname.startsWith(`${base}/performance`) },
    { href: base, icon: FileText, label: 'Create Test', active: pathname === base },
    { href: `${base}/previous`, icon: History, label: 'Previous Tests', active: pathname === `${base}/previous` },
    { href: `${base}/notes`, icon: FileText, label: 'Notes', active: pathname === `${base}/notes` },
    { href: `${base}/help`, icon: HelpCircle, label: 'Help', active: pathname === `${base}/help` },
  ];

  return (
    <aside
      aria-label="Question bank navigation"
      className="shrink-0 border-b border-slate-200 bg-slate-100 text-slate-800 md:sticky md:top-14 md:h-[calc(100vh-56px)] md:w-[240px] md:overflow-y-auto md:border-b-0 md:border-r"
    >
      <div className="hidden border-b border-slate-200 px-5 py-4 md:block">
        <span className="text-sm font-semibold text-teal-900">Q-Bank Navigation</span>
      </div>

      <nav className="flex gap-0.5 overflow-x-auto px-2 md:flex-col md:overflow-visible md:px-0 md:pb-4 md:pt-4">
        {items.map(({ href, icon: Icon, label, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors md:gap-3 md:border-b-0 md:border-l md:px-5 ${focusRing} ${active ? 'border-teal-600 bg-white text-slate-900' : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
