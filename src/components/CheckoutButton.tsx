'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader } from '@/components/ui/Loader';

export function CheckoutButton({ qbankId }: { qbankId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qbankId }),
      });

      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error((await res.text()) || 'Failed to create checkout session');

      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Checkout is unavailable right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink-950 px-6 text-sm font-medium text-white transition-colors hover:bg-ink-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && <Loader size="sm" />}
        {loading ? 'Opening secure checkout' : 'Unlock lifetime access'}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-center text-[13px] text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
