import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import AdminLogoutButton from '@/components/AdminLogoutButton';
import { AdminNav } from '@/components/AdminNav';

// Admin pages read the DB per-request (auth + live data); never prerender them at build time.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !['ADMIN', 'SUPERADMIN'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col md:flex-row">
      <AdminNav variant="bar" />

      {/* Admin Sidebar */}
      <aside className="hidden w-64 flex-shrink-0 flex-col bg-teal-950 text-slate-200 md:flex">
        <div className="flex h-[72px] items-center border-b border-white/10 p-6">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-300">Admin console</h2>
        </div>
        <AdminNav variant="sidebar" />
        <div className="space-y-3 border-t border-white/10 p-4">
          <Link href="/dashboard" className="block w-full rounded-full border border-white/20 px-4 py-2.5 text-center text-[13px] font-semibold text-white transition-colors hover:bg-white/5">
            Go to Dashboard
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>

      {/* Admin Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50 p-5 md:p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
