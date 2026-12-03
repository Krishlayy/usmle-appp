'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type BlockMode = 'tutor' | 'timed';

export interface PendingBlock {
  slug: string;
  mode: BlockMode;
}

/**
 * One-click block launch. The clicked button already names the mode, so this posts straight to
 * /api/test-sessions and navigates to the player. Re-entry while a launch is pending is ignored
 * (ref-guarded, so a fast double click cannot create two sessions). A 403 means the bank is not
 * owned: send the learner to its purchase page instead of showing an error.
 */
export function useStartBlock() {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState<PendingBlock | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(
    async (slug: string, mode: BlockMode, questionCount: number) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setError(null);
      setPending({ slug, mode });
      try {
        const res = await fetch('/api/test-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qbankSlug: slug, mode, questionCount, filter: 'all' }),
        });
        if (res.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent(`/dashboard/${slug}?mode=${mode}`)}`);
          return;
        }
        if (res.status === 403) {
          router.push(`/qbanks/${slug}`);
          return;
        }
        if (!res.ok) {
          let message = 'Unable to start the block. Please try again.';
          try {
            const data = await res.clone().json();
            if (typeof data?.error === 'string') message = data.error;
          } catch {
            /* non-JSON error body: keep the default message */
          }
          throw new Error(message);
        }
        const { sessionId, qbankSlug } = await res.json();
        router.push(`/dashboard/${qbankSlug || slug}/test/${sessionId}`);
        // Stay "pending" until the route changes so the button cannot be clicked again.
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to start the block. Please try again.');
        inFlight.current = false;
        setPending(null);
      }
    },
    [router],
  );

  return { start, pending, error, clearError: () => setError(null) };
}
