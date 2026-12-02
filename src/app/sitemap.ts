import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

const base = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/+$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/store', '/mnemonics', '/features', '/about', '/faq', '/contact', '/privacy', '/terms'];
  let banks: { slug: string; createdAt: Date }[] = [];
  try {
    banks = await prisma.qBank.findMany({ where: { isActive: true }, select: { slug: true, createdAt: true } });
  } catch {
    /* DB unavailable at build: ship the static pages only. */
  }
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...banks.map((b) => ({ url: `${base}/qbanks/${b.slug}`, lastModified: b.createdAt, changeFrequency: 'weekly' as const, priority: 0.8 })),
  ];
}
