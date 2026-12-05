import { describe, it, expect, vi, beforeEach } from 'vitest';

const m = vi.hoisted(() => ({
  session: { user: { id: 'u1', role: 'USER' } } as { user: { id: string; role: string } } | null,
  questions: Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, qid: `Q-${i}`, qbankId: 'b1', subtopic: null })),
  answered: 0,
  created: [] as Array<Record<string, unknown>>,
}));

vi.mock('next-auth/next', () => ({ getServerSession: async () => m.session }));
vi.mock('@/lib/auth', () => ({ authOptions: {} }));
vi.mock('@/lib/verifyQbankAccess', () => ({ verifyQbankAccess: async () => undefined }));
vi.mock('@/lib/db', () => ({
  prisma: {
    qBank: { findUnique: async () => ({ id: 'b1', slug: 'bank' }) },
    question: { findMany: async () => m.questions },
    userProgress: {
      findMany: async () => Array.from({ length: m.answered }, (_, i) => ({ questionId: `q${i}` })),
      createMany: async () => ({ count: 0 }),
    },
    testSession: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        m.created.push(data);
        return { id: 's1' };
      },
    },
  },
}));

import { POST } from '@/app/api/test-sessions/route';

const post = (body: Record<string, unknown>) =>
  POST(new Request('http://x/api/test-sessions', { method: 'POST', body: JSON.stringify(body) }));

describe('POST /api/test-sessions custom block gate', () => {
  beforeEach(() => {
    m.session = { user: { id: 'u1', role: 'USER' } };
    m.answered = 0;
    m.created = [];
  });

  it('allows a full-bank block before completion', async () => {
    expect((await post({ qbankSlug: 'bank', mode: 'tutor' })).status).toBe(200);
  });

  it('rejects a custom size before the bank is completed', async () => {
    m.answered = 9;
    const res = await post({ qbankSlug: 'bank', mode: 'tutor', questionCount: 5 });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ code: 'CUSTOM_LOCKED', answered: 9, total: 10 });
  });

  it('allows a custom size once every question is answered', async () => {
    m.answered = 10;
    expect((await post({ qbankSlug: 'bank', mode: 'tutor', questionCount: 5 })).status).toBe(200);
  });

  it('lets staff bypass the gate', async () => {
    m.session = { user: { id: 'a1', role: 'ADMIN' } };
    expect((await post({ qbankSlug: 'bank', mode: 'tutor', questionCount: 5 })).status).toBe(200);
  });

  it('uses the requested countdown length for timed blocks, falling back to 90 s/question', async () => {
    await post({ qbankSlug: 'bank', mode: 'timed', durationMin: 60 });
    await post({ qbankSlug: 'bank', mode: 'timed', durationMin: 1 });
    expect(m.created.map((c) => c.durationSec)).toEqual([3600, 900]);
  });
});
