import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { MAX_SECURITY_VIOLATIONS, isViolationType } from '@/lib/security';
import { isStaffRole } from '@/lib/access';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const type = isViolationType(body?.type) ? body.type : 'unknown';
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.slice(0, 64) : null;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isBlocked: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.isBlocked) {
      return NextResponse.json({ error: 'User is already blocked' }, { status: 403 });
    }

    // Staff preview questions as part of their job; never count or lock them.
    if (isStaffRole(user.role)) {
      return NextResponse.json({ success: true, staff: true, violations: 0, remaining: MAX_SECURITY_VIOLATIONS, max: MAX_SECURITY_VIOLATIONS, blocked: false });
    }

    // Atomic increment so two near-simultaneous events cannot both read the same count.
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: { securityViolations: { increment: 1 } },
      select: { securityViolations: true },
    });
    const violations = updated.securityViolations;
    const blocked = violations >= MAX_SECURITY_VIOLATIONS;

    if (blocked) {
      await prisma.user.update({ where: { id: session.user.id }, data: { isBlocked: true } });
    }

    // Structured line so log drains can alert on it; there is no violations table yet.
    console.warn('[SECURITY_VIOLATION]', JSON.stringify({ userId: session.user.id, type, sessionId, violations, blocked }));

    return NextResponse.json({
      success: true,
      violations,
      remaining: Math.max(0, MAX_SECURITY_VIOLATIONS - violations),
      max: MAX_SECURITY_VIOLATIONS,
      blocked,
    });
  } catch (error) {
    console.error('Failed to log security violation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
