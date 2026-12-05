import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getUserGate } from '@/lib/userGate';
import { ReactNode } from 'react';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    let user = null;
    try {
      user = await getUserGate(session.user.id);
    } catch (err) {
      console.error("DashboardLayout DB Error:", err);
    }

    if (user?.isBlocked) {
      redirect('/blocked');
    }

    // First sign-in: collect the learner's details before any dashboard page opens.
    const isStaff = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    if (user && !user.onboardingCompleted && !isStaff) {
      redirect('/onboarding');
    }
  }

  return <>{children}</>;
}
