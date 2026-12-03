export {};
import 'dotenv/config';
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL (read-only check).');

async function checkHttp(url: string, method = 'GET') {
  const res = await fetch(url, { method });
  return { status: res.status, ct: res.headers.get('content-type'), len: res.headers.get('content-length'), text: method === 'GET' ? await res.text() : '' };
}

async function main() {
  const { prisma } = await import('../src/lib/db');
  const PROD = 'https://usmle-appp-theta.vercel.app';
  const BLOB = 'https://eoks9aa4ko9a9zbl.public.blob.vercel-storage.com';

  // 1. Live HTML routes
  for (const p of ['/', '/store', '/mnemonics', '/qbanks/approach-to-histology', '/qbanks/autoimmune-diseases', '/qbanks/biologics-and-their-targets', '/qbanks/immunodeficiency-disorders', '/qbanks/basic-pharmacology']) {
    const r = await checkHttp(PROD + p, 'GET');
    console.log(`ROUTE ${p}: status=${r.status}, len=${r.text.length}`);
    if (p === '/mnemonics') {
      console.log('  /mnemonics mentions 42:', r.text.includes('42'), '| mentions 5 question banks:', r.text.includes('5 question'));
    }
    if (r.status !== 200) throw new Error(`Route ${p} returned ${r.status}`);
  }

  // 2. Live image & video checks for all 5 QBanks from DB
  const banks = await prisma.qBank.findMany({
    include: {
      questions: {
        include: { media: true, explanationImages: true },
        orderBy: { qid: 'asc' },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  for (const b of banks) {
    const firstImg =
      b.questions.find((q) => q.media.length > 0)?.media[0]?.url ||
      b.questions.find((q) => q.explanationImages.length > 0)?.explanationImages[0]?.url;
    const firstVid = b.questions.find((q) => q.videoUrl)?.videoUrl;

    if (firstImg) {
      const ir = await checkHttp(PROD + firstImg, 'HEAD');
      console.log(`IMG [${b.qbankCode}] ${firstImg}: status=${ir.status} ct=${ir.ct} len=${ir.len}`);
      if (ir.status !== 200) throw new Error(`Image ${firstImg} returned ${ir.status}`);
    }
    if (firstVid) {
      const vr = await checkHttp(BLOB + firstVid, 'HEAD');
      console.log(`VID [${b.qbankCode}] ${firstVid}: status=${vr.status} ct=${vr.ct} len=${vr.len}`);
      if (vr.status !== 200) throw new Error(`Video ${firstVid} returned ${vr.status}`);
    }
  }

  await prisma.$disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
