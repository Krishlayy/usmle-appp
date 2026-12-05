import { describe, it, expect, vi, beforeEach } from 'vitest';

const m = vi.hoisted(() => ({
  session: { user: { id: 'u1' } } as { user: { id: string } } | null,
  user: { isBlocked: false, role: 'USER', securityViolations: 0 },
  updates: [] as Array<Record<string, unknown>>,
}));

vi.mock('next-auth/next', () => ({ getServerSession: async () => m.session }));
vi.mock('@/lib/auth', () => ({ authOptions: {} }));
vi.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findUnique: async () => m.user,
      update: async ({ data }: { data: Record<string, unknown> }) => {
        m.updates.push(data);
        if (data.securityViolations) m.user.securityViolations += 1;
        return { securityViolations: m.user.securityViolations };
      },
    },
  },
}));

import { POST } from '@/app/api/security/violation/route';

const post = (type = 'copy') =>
  POST(new Request('http://x', { method: 'POST', body: JSON.stringify({ type }) }));

describe('POST /api/security/violation', () => {
  beforeEach(() => {
    m.session = { user: { id: 'u1' } };
    m.user = { isBlocked: false, role: 'USER', securityViolations: 0 };
    m.updates = [];
  });

  it('warns on violations 1-4 without blocking', async () => {
    for (let n = 1; n <= 4; n++) {
      const body = await (await post()).json();
      expect(body).toMatchObject({ violations: n, blocked: false, remaining: 5 - n });
    }
    expect(m.updates.some((u) => u.isBlocked === true)).toBe(false);
  });

  it('locks the account on the 5th violation', async () => {
    m.user.securityViolations = 4;
    const body = await (await post()).json();
    expect(body).toMatchObject({ violations: 5, blocked: true });
    expect(m.updates).toContainEqual({ isBlocked: true });
  });

  it('refuses an already blocked user', async () => {
    m.user.isBlocked = true;
    expect((await post()).status).toBe(403);
  });

  it('never counts or locks staff', async () => {
    m.user.role = 'ADMIN';
    const body = await (await post()).json();
    expect(body).toMatchObject({ staff: true, blocked: false });
    expect(m.updates).toHaveLength(0);
  });

  it('rejects anonymous callers', async () => {
    m.session = null;
    expect((await post()).status).toBe(401);
  });
});
