import type { Metadata } from 'next';
import { LegalPage } from '@/components/ui/LegalPage';

export const metadata: Metadata = { title: 'Privacy Policy | MicroQBank' };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="29 November 2026"
      intro="MicroQBank collects only what is needed to run your account, deliver the question banks you purchase, and show you your own performance. We do not sell personal data."
      sections={[
        {
          title: 'Information we collect',
          body: [
            'Account details (name, email, optional candidate profile such as target exam and date), your answers, notes, highlights, flashcards and timing data, and purchase records.',
            'Payments are processed by Stripe. We never see or store your full card details.',
          ],
        },
        {
          title: 'How we use it',
          body: [
            'To authenticate you, unlock purchased content, generate performance analytics, prevent account sharing and exam-content leakage, and send transactional email such as verification and password reset.',
          ],
        },
        {
          title: 'Sharing',
          body: [
            'We share data only with infrastructure providers needed to operate the service (hosting, database, email, payments, error monitoring) and when required by law.',
          ],
        },
        {
          title: 'Retention and your rights',
          body: [
            'We keep your data while your account is active. You may request access, correction or deletion at any time through Support, and we will respond within a reasonable period.',
          ],
        },
      ]}
    />
  );
}
