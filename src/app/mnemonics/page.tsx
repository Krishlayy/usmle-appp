import type { Metadata } from 'next';
import { listMnemonics } from '@/lib/mnemonics';
import { MnemonicLibrary } from '@/components/MnemonicLibrary';
import { SiteFooter } from '@/components/marketing/SiteFooter';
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
    <div className="flex min-h-screen flex-col bg-white text-ink-950">
      <header className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto w-full max-w-[1200px] px-6 pb-10 pt-20 md:px-10 md:pb-14 md:pt-24">
          <Reveal y={16} duration={0.6}>
            <h1 className="max-w-3xl font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              Every concept, as a story.
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink-950/80">
              {items.length} short video mnemonics across {banks} question {banks === 1 ? 'bank' : 'banks'}. Each one comes with a complete written companion.
              {unlocked === items.length && unlocked > 0 ? ' All of them are open to you.' : unlocked > 0 ? ` You can open ${unlocked} of them.` : ' Hover any card for a preview, and sign in to open its mnemonics in full.'}
            </p>
          </Reveal>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 pt-12 md:px-10">
        <MnemonicLibrary items={items} />
      </div>
      <SiteFooter />
    </div>
  );
}