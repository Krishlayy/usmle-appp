import type { Metadata } from 'next';
import { LegalPage } from '@/components/ui/LegalPage';

export const metadata: Metadata = { title: 'Terms of Service | MicroQBank' };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="29 November 2026"
      intro="By creating an account you agree to these terms."
      sections={[
        {
          title: 'Licence',
          body: [
            'Your account grants you a personal, non-transferable licence to access the question banks for your own study. Sharing credentials, copying, scraping or redistributing content is prohibited and may result in account suspension.',
          ],
        },
        {
          title: 'Educational use',
          body: [
            'Content is for exam preparation and is not medical advice. MicroQBank is independent and is not affiliated with or endorsed by the NBME, the FSMB or UWorld. USMLE is a joint programme of the FSMB and NBME.',
          ],
        },
        {
          title: 'Access and fees',
          body: [
            'Access to the question banks is currently provided without charge. We will give notice before any fee is introduced.',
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
