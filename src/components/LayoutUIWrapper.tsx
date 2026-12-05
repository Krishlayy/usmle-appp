'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import { SuccessToast } from './SuccessToast';
import { ScrollProgress } from './ScrollProgress';

const AUTH_ROUTES = ['/login', '/signup', '/forgot-password', '/reset-password', '/verify-email'];

export function LayoutUIWrapper() {
  const pathname = usePathname();

  // Hide the global consumer Navbar on Admin Panel, active Test screens and the split-screen auth pages
  if (pathname && (AUTH_ROUTES.includes(pathname) || pathname.startsWith('/admin') || pathname.includes('/test/') || pathname.includes('/session/'))) {
    return null;
  }

  return (
    <>
      <ScrollProgress />
      <Navbar />
      <SuccessToast />
    </>
  );
}
