'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import {
  Clapperboard,
  LogOut,
  ShieldAlert,
  ChevronDown,
  LayoutDashboard,
  Layers,
  BarChart3,
  HelpCircle,
  User,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ProfileModal } from './ProfileModal';
import { SupportModal } from './SupportModal';
import { ResultsModal, type UserOverview } from './ResultsModal';

const PUBLIC_LINKS = [
  { href: '/store', label: 'Question banks' },
  { href: '/mnemonics', label: 'Mnemonics' },
  { href: '/features', label: 'How it works' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [overview, setOverview] = useState<UserOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const res = await fetch('/api/user/overview', { cache: 'no-store' });
      if (res.ok) setOverview((await res.json()) as UserOverview);
    } catch {
      /* leave previous value; modal shows empty state */
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const openAnalytics = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    if (!session) {
      window.location.href = '/login?callbackUrl=/dashboard';
      return;
    }
    setIsResultsModalOpen(true);
    void loadOverview();
  };

  const openProfile = () => {
    setProfileOpen(false);
    setIsProfileModalOpen(true);
    void loadOverview();
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // The landing page opens on a dark hero: the bar floats transparent until the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (pathname === '/simulator') return null;

  const isAdmin = session?.user?.role === 'SUPERADMIN' || session?.user?.role === 'ADMIN';
  const isSuper = session?.user?.role === 'SUPERADMIN';
  const overHero = pathname === '/' && !scrolled && !mobileOpen;
  const navTabClass = (isActive: boolean) =>
    `relative inline-flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 cursor-pointer after:absolute after:inset-x-3 after:-bottom-[17px] after:h-px after:transition-opacity ${
      overHero
        ? `after:bg-white ${isActive ? 'text-white after:opacity-100' : 'text-white/65 hover:text-white after:opacity-0 hover:after:opacity-40'}`
        : `after:bg-ink-950 ${isActive ? 'text-ink-950 after:opacity-100' : 'text-slate-600 hover:text-ink-950 after:opacity-0 hover:after:opacity-40'}`
    }`;
  const mobileItem =
    'flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100';

  return (
    <>
      <header className={`${pathname === '/' ? 'fixed inset-x-0' : 'sticky'} top-0 z-40 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${overHero ? 'border-transparent bg-transparent text-white' : 'border-ink-950/10 bg-white/95 text-ink-950 backdrop-blur-xl'}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-5 md:px-10">
          <Logo href={session ? '/dashboard' : '/'} />

          {session ? (
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              <Link href="/dashboard" className={navTabClass(pathname === '/dashboard')}>
                <LayoutDashboard className="h-3.5 w-3.5 opacity-70" />
                Dashboard
              </Link>
              <Link href="/store" className={navTabClass(pathname === '/store')}>
                <Layers className="h-3.5 w-3.5 opacity-70" />
                Question banks
              </Link>
              <Link href="/mnemonics" className={navTabClass(pathname.startsWith('/mnemonics'))}>
                <Clapperboard className="h-3.5 w-3.5 opacity-70" />
                Mnemonics
              </Link>
              <button type="button" onClick={openAnalytics} className={navTabClass(false)}>
                <BarChart3 className="h-3.5 w-3.5 opacity-70" />
                Results
              </button>
              <button type="button" onClick={() => setIsSupportModalOpen(true)} className={navTabClass(false)}>
                <HelpCircle className="h-3.5 w-3.5 opacity-70" />
                Support
              </button>
            </nav>
          ) : (
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {PUBLIC_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className={navTabClass(pathname === l.href)}>
                  {l.label}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {status === 'loading' ? (
              <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
            ) : session ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  className={`flex cursor-pointer items-center gap-2 rounded-full border p-1 pl-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600 ${overHero ? 'border-white/20 bg-white/5 text-white hover:border-white/40' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}
                >
                  <span className="hidden pr-0.5 text-[13px] font-medium sm:inline">
                    {session.user?.name?.split(' ')[0] || 'Profile'}
                  </span>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-950 text-xs font-semibold text-white ring-1 ring-white/20">
                    {session.user?.name?.[0]?.toUpperCase() || session.user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <ChevronDown className={`mr-1 h-3 w-3 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-slate-800 shadow-lg animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-3.5">
                      <p className="truncate font-serif text-sm font-semibold text-teal-900">{session.user?.name || 'Medical Student'}</p>
                      <p className="truncate text-[11px] text-slate-500">{session.user?.email}</p>
                      {isAdmin && (
                        <span className="mt-2 inline-block rounded-md border border-teal-300 bg-teal-50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-teal-700">
                          {isSuper ? 'Super Admin' : 'Admin'}
                        </span>
                      )}
                    </div>

                    <button type="button" role="menuitem" onClick={openProfile} className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50">
                      <User className="h-4 w-4 text-teal-700" /> My profile
                    </button>
                    <button type="button" role="menuitem" onClick={openAnalytics} className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50">
                      <BarChart3 className="h-4 w-4 text-teal-700" /> Results &amp; analytics
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        setIsSupportModalOpen(true);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <HelpCircle className="h-4 w-4 text-teal-700" /> Help &amp; support
                    </button>

                    {isAdmin && (
                      <Link href="/admin" role="menuitem" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-teal-700 transition-colors hover:bg-teal-50">
                        <ShieldAlert className="h-4 w-4" /> Admin console
                      </Link>
                    )}

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        signOut({ callbackUrl: '/' });
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[13px] text-rose-700 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link href="/login" className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors duration-300 sm:px-4 ${overHero ? 'text-white/80 hover:text-white' : 'text-slate-700 hover:text-ink-950'}`}>
                  Log in
                </Link>
                <Link href="/signup" className={`whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 sm:px-5 ${overHero ? 'bg-white text-ink-950 hover:bg-white/90' : 'bg-ink-950 text-white hover:bg-ink-800'}`}>
                  Create account
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className={`grid h-9 w-9 place-items-center rounded-full md:hidden ${overHero ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-200 bg-white px-5 py-3 md:hidden" aria-label="Mobile">
            {session ? (
              <>
                <Link href="/dashboard" className={mobileItem}>
                  <LayoutDashboard className="h-4 w-4 text-teal-700" /> Dashboard
                </Link>
                <Link href="/store" className={mobileItem}>
                  <Layers className="h-4 w-4 text-teal-700" /> Question banks
                </Link>
                <Link href="/mnemonics" className={mobileItem}>
                  <Clapperboard className="h-4 w-4 text-teal-700" /> Mnemonics
                </Link>
                <button type="button" onClick={openAnalytics} className={mobileItem}>
                  <BarChart3 className="h-4 w-4 text-teal-700" /> Results
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setIsSupportModalOpen(true);
                  }}
                  className={mobileItem}
                >
                  <HelpCircle className="h-4 w-4 text-teal-700" /> Support
                </button>
              </>
            ) : (
              PUBLIC_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className={mobileItem}>
                  {l.label}
                </Link>
              ))
            )}
          </nav>
        )}
      </header>

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        accuracy={overview?.accuracy ?? 0}
        answeredCount={overview?.answered ?? 0}
      />
      <SupportModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} />
      <ResultsModal
        isOpen={isResultsModalOpen}
        onClose={() => setIsResultsModalOpen(false)}
        overview={overview}
        loading={overviewLoading && !overview}
      />
    </>
  );
}
