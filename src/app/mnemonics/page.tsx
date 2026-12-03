import type { Metadata } from 'next';
import { listMnemonics } from '@/lib/mnemonics';
import { MnemonicLibrary } from '@/components/MnemonicLibrary';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { Eyebrow } from '@/components/marketing/LinkButton';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Mnemonic library | MicroQBank',
  description: 'Short video mnemonics that anchor high-yield USMLE Step 1 concepts, each with a full written companion.',
};

export const dynamic = 'force-dynamic';

export default async function MnemonicsPage() {
  const { items } = await listMnemonics();
  const unlocked = items.filter((m) => m.owned).length;
  const banks = new Set(items.map((m) => m.bank.slug)).size;

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 pt-16 md:px-10 md:pt-24">
        <Reveal y={24} duration={0.9}>
          <Eyebrow>Mnemonic library</Eyebrow>
          <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink-950">
            Every concept, <em className="text-teal-700">as a story.</em>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-slate-600">
            {items.length} short video mnemonics across {banks} question {banks === 1 ? 'bank' : 'banks'}. Each one comes with a complete written companion.
            {unlocked > 0 ? ` You can open ${unlocked} of them.` : ' Hover any card for a preview, and unlock a bank to open its mnemonics in full.'}
          </p>
        </Reveal>
        <div className="mt-14">
          <MnemonicLibrary items={items} />
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
