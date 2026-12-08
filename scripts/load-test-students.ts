/**
 * Simulates N students taking a full tutor-mode block against a RUNNING server, over real HTTP:
 * login -> create block -> open player page -> (autosave + reveal) per question -> submit -> results.
 * Then checks that peer percentages appear and add up to 100.
 *
 *   BASE_URL=http://localhost:3000 USERS=100 npx tsx scripts/load-test-students.ts
 *
 * Creates throwaway users `loadtest-NNN@loadtest.local` and DELETES them (and their data) at the end.
 * Requires DATABASE_URL: run it against a local/test database, never production.
 */
import { config } from 'dotenv';
config();
config({ path: '.env.local' });
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const N = Number(process.env.USERS || 100);
const QUESTIONS_PER_USER = Number(process.env.QUESTIONS || 20);
const PASSWORD = 'LoadTest#2026';
const emailOf = (i: number) => `loadtest-${String(i).padStart(3, '0')}@loadtest.local`;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

type Sample = { ms: number; status: number };
const samples = new Map<string, Sample[]>();
function record(name: string, ms: number, status: number) {
  const list = samples.get(name) ?? [];
  list.push({ ms, status });
  samples.set(name, list);
}

class Client {
  cookies = new Map<string, string>();
  private header() { return [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '); }
  private store(res: Response) {
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq);
      const value = pair.slice(eq + 1);
      if (value === '' || /Max-Age=0/i.test(c)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }
  async req(name: string, path: string, init: RequestInit = {}) {
    const t0 = performance.now();
    let res: Response;
    try {
      res = await fetch(BASE + path, {
        ...init,
        redirect: 'manual',
        headers: { ...(init.headers as Record<string, string>), cookie: this.header() },
      });
    } catch {
      record(name, performance.now() - t0, 0);
      return null;
    }
    this.store(res);
    record(name, performance.now() - t0, res.status);
    return res;
  }
  json(name: string, path: string, body: unknown) {
    return this.req(name, path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  }
}

async function login(c: Client, email: string) {
  const csrfRes = await c.req('login:csrf', '/api/auth/csrf');
  if (!csrfRes) return false;
  const { csrfToken } = await csrfRes.json();
  const res = await c.req('login:credentials', '/api/auth/callback/credentials', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ csrfToken, email, password: PASSWORD, callbackUrl: `${BASE}/dashboard`, json: 'true' }),
  });
  return !!res && [200, 302].includes(res.status) && [...c.cookies.keys()].some(k => k.includes('session-token'));
}

async function student(i: number, qbankSlug: string) {
  const c = new Client();
  if (!(await login(c, emailOf(i)))) return { i, ok: false, why: 'login' };

  await c.req('page:dashboard', '/dashboard');
  const created = await c.json('block:create', '/api/test-sessions', { qbankSlug, mode: 'tutor', questionCount: undefined });
  if (!created || created.status !== 200) return { i, ok: false, why: `create ${created?.status}` };
  const { sessionId } = await created.json();

  await c.req('page:player', `/dashboard/${qbankSlug}/test/${sessionId}`);

  const rows = await prisma.userProgress.findMany({
    where: { testSessionId: sessionId },
    orderBy: { id: 'asc' },
    take: QUESTIONS_PER_USER,
    select: { id: true, question: { select: { correctAnswer: true, options: true } } },
  });

  const answers: { id: string; selectedOptionId: string; timeTakenSec: number }[] = [];
  for (const row of rows) {
    const ids = (row.question.options as { id: string }[]).map(o => o.id);
    // ~60% correct, the rest spread over the distractors, so percentages are non-trivial.
    const wrong = ids.filter(x => x !== row.question.correctAnswer);
    const pick = Math.random() < 0.6 ? row.question.correctAnswer : wrong[Math.floor(Math.random() * wrong.length)] ?? ids[0];
    await c.json('block:autosave', `/api/test-sessions/${sessionId}/autosave`, { questionProgressId: row.id, selectedOptionId: pick, timeTakenSec: 20 });
    await c.json('block:reveal', `/api/test-sessions/${sessionId}/reveal`, { questionProgressId: row.id, selectedOptionId: pick });
    answers.push({ id: row.id, selectedOptionId: pick, timeTakenSec: 20 });
  }

  const submit = await c.json('block:submit', `/api/test-sessions/${sessionId}/submit`, { questions: answers });
  if (!submit || submit.status !== 200) return { i, ok: false, why: `submit ${submit?.status}` };
  await c.req('page:results', `/dashboard/${qbankSlug}/session/${sessionId}/results`);
  return { i, ok: true };
}

const pct = (xs: number[], p: number) => xs.sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor((p / 100) * xs.length))];

async function cleanup() {
  const users = await prisma.user.findMany({ where: { email: { endsWith: '@loadtest.local' } }, select: { id: true } });
  const ids = users.map(u => u.id);
  await prisma.userProgress.deleteMany({ where: { userId: { in: ids } } });
  await prisma.testSession.deleteMany({ where: { userId: { in: ids } } });
  await prisma.purchase.deleteMany({ where: { userId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  return ids.length;
}

async function main() {
  await cleanup(); // leftovers from an aborted run
  const qbank = await prisma.qBank.findFirst({ where: { isActive: true, questions: { some: { status: 'PUBLISHED' } } }, orderBy: { totalQuestions: 'asc' }, select: { id: true, slug: true, title: true } });
  if (!qbank) throw new Error('No active qbank with published questions');
  console.log(`Q-Bank: ${qbank.title} | users: ${N} | questions per user: ${QUESTIONS_PER_USER} | ${BASE}`);

  const hash = await bcrypt.hash(PASSWORD, 4); // cheap hash: measures the app, not bcrypt cost
  await prisma.user.createMany({
    data: Array.from({ length: N }, (_, i) => ({ email: emailOf(i), name: `Load ${i}`, passwordHash: hash, role: 'STUDENT' as const, emailVerified: new Date(), onboardingCompleted: true })),
  });
  const users = await prisma.user.findMany({ where: { email: { endsWith: '@loadtest.local' } }, select: { id: true } });
  await prisma.purchase.createMany({ data: users.map(u => ({ userId: u.id, qbankId: qbank.id, amountPaidCents: 0, status: 'active' })) });

  try {
    const t0 = performance.now();
    const results = await Promise.all(Array.from({ length: N }, (_, i) => student(i, qbank.slug)));
    const wall = ((performance.now() - t0) / 1000).toFixed(1);
    const failed = results.filter(r => !r.ok);
    console.log(`\nAll ${N} students concurrent: finished in ${wall}s | completed ${N - failed.length}/${N}`);
    for (const f of failed.slice(0, 5)) console.log('  failed:', f);

    console.log('\nendpoint'.padEnd(22), 'count'.padStart(6), 'p50'.padStart(7), 'p95'.padStart(7), 'max'.padStart(7), 'errors'.padStart(7));
    for (const [name, list] of [...samples].sort()) {
      const ms = list.map(s => s.ms);
      const errs = list.filter(s => s.status === 0 || s.status >= 400).length;
      console.log(name.padEnd(22), String(list.length).padStart(6), pct(ms, 50).toFixed(0).padStart(7), pct(ms, 95).toFixed(0).padStart(7), Math.max(...ms).toFixed(0).padStart(7), String(errs).padStart(7));
    }

    // Peer-percentage proof: a fresh student opens a new block and reveals Q1.
    const probe = new Client();
    const probeEmail = emailOf(0);
    await login(probe, probeEmail);
    const created = await probe.json('probe:create', '/api/test-sessions', { qbankSlug: qbank.slug, mode: 'tutor' });
    const { sessionId } = await created!.json();
    // Probe the question the most students answered (answer order is random per student).
    const top = await prisma.userProgress.groupBy({ by: ['questionId'], where: { selectedAnswer: { not: null }, testSession: { status: 'completed' } }, _count: { _all: true }, orderBy: { _count: { questionId: 'desc' } }, take: 1 });
    const row = await prisma.userProgress.findFirst({ where: { testSessionId: sessionId, questionId: top[0]?.questionId }, select: { id: true, question: { select: { options: true } } } });
    console.log(`Probe question has ${top[0]?._count._all ?? 0} votes`);
    const first = (row!.question.options as { id: string }[])[0].id;
    const rev = await probe.json('probe:reveal', `/api/test-sessions/${sessionId}/reveal`, { questionProgressId: row!.id, selectedOptionId: first });
    const body = rev ? await rev.json() : null;
    const stats = body?.optionStats as { total: number; pct: Record<string, number> } | null;
    if (!stats) console.log('\nPEER STATS: none returned (FAIL)');
    else {
      const sum = Object.values(stats.pct).reduce((s, n) => s + n, 0);
      console.log(`\nPEER STATS: total=${stats.total} pct=${JSON.stringify(stats.pct)} sum=${sum} ${sum === 100 ? 'OK' : 'FAIL'}`);
    }
  } finally {
    const removed = await cleanup();
    console.log(`\nCleaned up ${removed} load-test users.`);
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch(e => { console.error(e); process.exit(1); });
