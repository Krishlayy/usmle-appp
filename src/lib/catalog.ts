import { prisma } from '@/lib/db';

export interface BankStats {
  id: string;
  slug: string;
  title: string;
  description: string;
  specialtyTag: string;
  /** Price in cents. */
  price: number;
  questionCount: number;
  mnemonicCount: number;
  exhibitCount: number;
}

/** Active banks that actually contain published questions, with live counts. Empty on DB failure. */
export async function getBankStats(): Promise<BankStats[]> {
  try {
    const banks = await prisma.qBank.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      select: { id: true, slug: true, title: true, description: true, specialtyTag: true, price: true },
    });
    const stats = await Promise.all(
      banks.map(async (b) => {
        const [questionCount, mnemonicCount, exhibitCount] = await Promise.all([
          prisma.question.count({ where: { qbankId: b.id, status: 'PUBLISHED' } }),
          prisma.question.count({ where: { qbankId: b.id, status: 'PUBLISHED', videoUrl: { not: null } } }),
          prisma.questionMedia.count({ where: { question: { qbankId: b.id } } }),
        ]);
        return { ...b, questionCount, mnemonicCount, exhibitCount };
      }),
    );
    return stats.filter((b) => b.questionCount > 0);
  } catch (error) {
    console.warn('Catalog unavailable', error);
    return [];
  }
}
