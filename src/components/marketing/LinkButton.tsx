import type { ReactNode } from 'react';
import { ButtonLink, type ButtonVariant } from '@/components/ui/Button';

// Tone names are kept so existing pages keep working; each maps to a shared Button variant.
const TONES: Record<string, ButtonVariant> = {
  'primary-dark': 'inverse',
  'secondary-dark': 'outline-inverse',
  'primary-light': 'primary',
  'secondary-light': 'secondary',
};

/** The one CTA used across the marketing site. A thin alias of ButtonLink. */
export function LinkButton({
  href,
  tone,
  arrow = false,
  children,
}: {
  href: string;
  tone: 'primary-dark' | 'secondary-dark' | 'primary-light' | 'secondary-light';
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <ButtonLink href={href} variant={TONES[tone]} size="lg" arrow={arrow}>
      {children}
    </ButtonLink>
  );
}

/** Retired: a label above a heading adds nothing the heading does not already say. */
export function Eyebrow(_props: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return null;
}
