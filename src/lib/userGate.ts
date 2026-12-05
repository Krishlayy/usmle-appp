import { cache } from 'react';
import { prisma } from '@/lib/db';

/** Per-request user facts the dashboard layout and page both need; one query however many callers. */
export const getUserGate = cache((userId: string) =>
  prisma.user.findUnique({
    where: { id: userId },
    select: { isBlocked: true, onboardingCompleted: true, role: true, preferredName: true },
  }),
);