import { prisma } from '@/lib/db';

/**
 * Fewest students needed before percentages show. 1 = show as soon as anyone has finished a block with
 * the question (the hover text gives the count). Raise it (e.g. 5) once real traffic arrives so a single
 * student does not read as "100%".
 */
export const MIN_RESPONSES_FOR_STATS = 1;

/** Share of students choosing each option, as whole percents (they sum to 100). */
export type OptionStats = {
  total: number;
  pct: Record<string, number>;
};

const TTL_MS = 60_000;
const MAX_CACHED = 2000;
const cache = new Map<string, { at: number; value: OptionStats | null }>();

/** Largest-remainder rounding so the displayed percentages always add up to 100. */
function toPercents(counts: Record<string, number>, total: number): Record<string, number> {
  const entries = Object.entries(counts).map(([id, n]) => {
    const exact = (n / total) * 100;
    return { id, floor: Math.floor(exact), rem: exact - Math.floor(exact) };
  });
  let left = 100 - entries.reduce((s, e) => s + e.floor, 0);
  [...entries].sort((a, b) => b.rem - a.rem).forEach(e => {
    if (left > 0) { e.floor += 1; left -= 1; }
  });
  return Object.fromEntries(entries.map(e => [e.id, e.floor]));
}

/**
 * How students answered each question: one vote per student (their FIRST completed attempt, so retakes
 * after reading the explanation do not inflate the correct option). Staff accounts are excluded because
 * admins click through questions while testing. Questions with too few votes are omitted.
 *
 * One grouped query for any number of questions; results are cached per question for 60 s per server
 * instance, so a block of 100 students reading the same question costs one database hit, not 100.
 */
export async function getOptionStats(questionIds: string[]): Promise<Record<string, OptionStats>> {
  const now = Date.now();
  const result: Record<string, OptionStats> = {};
  const missing: string[] = [];

  for (const id of new Set(questionIds)) {
    const hit = cache.get(id);
    if (hit && now - hit.at < TTL_MS) {
      if (hit.value) result[id] = hit.value;
    } else {
      missing.push(id);
    }
  }
  if (missing.length === 0) return result;

  const rows = await prisma.$queryRaw<{ questionId: string; selectedAnswer: string; n: number }[]>`
    SELECT t."questionId", t."selectedAnswer", COUNT(*)::int AS n
    FROM (
      SELECT DISTINCT ON (up."userId", up."questionId") up."questionId", up."selectedAnswer"
      FROM "UserProgress" up
      JOIN "TestSession" ts ON ts."id" = up."testSessionId"
      JOIN "User" u ON u."id" = up."userId"
      WHERE up."questionId" = ANY(${missing}::text[])
        AND up."selectedAnswer" IS NOT NULL
        AND ts."status" = 'completed'
        AND u."role" = 'STUDENT'
      ORDER BY up."userId", up."questionId", ts."completedAt" ASC NULLS LAST
    ) t
    GROUP BY t."questionId", t."selectedAnswer"
  `;

  const byQuestion = new Map<string, Record<string, number>>();
  for (const r of rows) {
    const counts = byQuestion.get(r.questionId) ?? {};
    counts[r.selectedAnswer] = r.n;
    byQuestion.set(r.questionId, counts);
  }

  if (cache.size > MAX_CACHED) cache.clear();
  for (const id of missing) {
    const counts = byQuestion.get(id);
    const total = counts ? Object.values(counts).reduce((s, n) => s + n, 0) : 0;
    const value = counts && total >= MIN_RESPONSES_FOR_STATS ? { total, pct: toPercents(counts, total) } : null;
    cache.set(id, { at: now, value });
    if (value) result[id] = value;
  }
  return result;
}
