import type { Metadata } from 'next';
import { getBankStats } from '@/lib/catalog';
import StoreClient from './StoreClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Question banks | MicroQBank',
  description: 'Focused USMLE Step 1 question banks by system, each with complete rationales and video mnemonics. One payment, lifetime access.',
};

export default async function StorePage() {
  return <StoreClient banks={await getBankStats()} />;
}
