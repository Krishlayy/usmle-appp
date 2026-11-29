import type { Metadata } from 'next';
import { LegalPage } from '@/components/ui/LegalPage';

export const metadata: Metadata = { title: 'Terms of Service | MicroQBank' };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="29 November 2026"
      intro="By creating an account or purchasing a question bank you agree to these terms."
      sections={[
        {
          title: 'Licence',
          body: [
            'A purchase grants you a personal, non-transferable licence to access the purchased question bank for your own study. Sharing credentials, copying, scraping or redistributing content is prohibited and may result in account suspension.',
          ],
        },
        {
          title: 'Educational use',
          body: [
            'Content is for exam preparation and is not medical advice. MicroQBank is independent and is not affiliated with or endorsed by the NBME, the FSMB or UWorld. USMLE is a joint programme of the FSMB and NBME.',
          ],
        },
        {
          title: 'Payments and refunds',
          body: [
            'Prices are shown in USD and charged once for lifetime access to the stated bank. Refund requests are handled through Support and assessed case by case.',
          ],
        },
        {
          title: 'Availability and liability',
          body: [
            'We aim for continuous availability but do not guarantee uninterrupted service. To the extent permitted by law, our liability is limited to the amount you paid for the affected question bank.',
          ],
        },
      ]}
    />
  );
}
