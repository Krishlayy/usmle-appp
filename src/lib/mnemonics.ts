import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canOpenAllBanks } from '@/lib/access';

export interface MnemonicSummary {
  id: string;
  /** Question number inside its bank, parsed from the QID (IMMUNO-005 -> 5). */
  number: number;
  title: string;
  videoUrl: string;
  bank: { id: string; slug: string; title: string; specialtyTag: string };
  owned: boolean;
}

export interface MnemonicDetail extends MnemonicSummary {
  /** Written companion HTML. Present only when the viewer owns the bank. */
  explanation: string | null;
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
}

/** Which banks the current viewer may open in full: purchased banks, or every bank for admins. */
async function viewerAccess() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const isAdmin = canOpenAllBanks(session?.user?.role);
  const owned = new Set<string>();
  if (userId && !isAdmin) {
    const purchases = await prisma.purchase.findMany({ where: { userId, status: 'active' }, select: { qbankId: true } });
    purchases.forEach((p) => owned.add(p.qbankId));
  }
  return { signedIn: Boolean(userId), isAdmin, owns: (bankId: string) => isAdmin || owned.has(bankId) };
}

const bankSelect = { id: true, slug: true, title: true, specialtyTag: true } as const;

function numberFromQid(qid: string): number {
  const n = Number(qid.match(/(\d+)$/)?.[1]);
  return Number.isFinite(n) ? n : 0;
}

export async function listMnemonics(bankSlug?: string) {
  const access = await viewerAccess();
  const rows = await prisma.question.findMany({
    where: { status: 'PUBLISHED', videoUrl: { not: null }, qbank: { isActive: true, ...(bankSlug ? { slug: bankSlug } : {}) } },
    select: { id: true, qid: true, videoUrl: true, videoMnemonicTitle: true, subtopic: true, qbank: { select: bankSelect } },
    orderBy: [{ qbank: { createdAt: 'asc' } }, { qid: 'asc' }],
  });
  const items: MnemonicSummary[] = rows.map((r) => ({
    id: r.id,
    number: numberFromQid(r.qid),
    title: r.videoMnemonicTitle || r.subtopic || 'Video mnemonic',
    videoUrl: r.videoUrl!,
    bank: r.qbank,
    owned: access.owns(r.qbank.id),
  }));
  return { items, signedIn: access.signedIn };
}

export async function getMnemonic(id: string): Promise<{ item: MnemonicDetail; signedIn: boolean } | null> {
  const access = await viewerAccess();
  const row = await prisma.question.findFirst({
    where: { id, status: 'PUBLISHED', videoUrl: { not: null }, qbank: { isActive: true } },
    select: {
      id: true, qid: true, videoUrl: true, videoMnemonicTitle: true, videoMnemonicExplanation: true, subtopic: true,
      qbank: { select: bankSelect },
    },
  });
  if (!row) return null;

  const siblings = await prisma.question.findMany({
    where: { qbankId: row.qbank.id, status: 'PUBLISHED', videoUrl: { not: null } },
    select: { id: true, qid: true, videoMnemonicTitle: true, subtopic: true },
    orderBy: { qid: 'asc' },
  });
  const i = siblings.findIndex((s) => s.id === row.id);
  const ref = (s?: (typeof siblings)[number]) => (s ? { id: s.id, title: s.videoMnemonicTitle || s.subtopic || 'Video mnemonic' } : null);
  const owned = access.owns(row.qbank.id);

  return {
    signedIn: access.signedIn,
    item: {
      id: row.id,
      number: numberFromQid(row.qid),
      title: row.videoMnemonicTitle || row.subtopic || 'Video mnemonic',
      videoUrl: row.videoUrl!,
      bank: row.qbank,
      owned,
      explanation: owned ? row.videoMnemonicExplanation : null,
      prev: ref(siblings[i - 1]),
      next: ref(siblings[i + 1]),
    },
  };
}
