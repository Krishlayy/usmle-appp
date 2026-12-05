'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { GoogleButton } from '@/components/ui/GoogleButton';
import { AuthShell, authInputClass, authLabelClass, authErrorClass, authLinkClass } from '@/components/ui/AuthShell';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      // Account is active immediately: sign in, then onboarding collects the learner's details.
      const signed = await signIn('credentials', { redirect: false, email, password });
      if (signed?.error) {
        router.push('/login?registered=true');
        return;
      }
      router.push('/onboarding');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your free account"
      subtitle="Every question bank is free to start. Sign up, tell us a little about you, and begin your first block."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className={authLinkClass}>
            Log in
          </Link>
        </>
      }
    >
      <GoogleButton label="Sign up with Google" />

      <div className="my-6 flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-500">or use email</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div role="alert" className={authErrorClass}>
            {error}
          </div>
        )}
        <div>
          <label className={authLabelClass} htmlFor="name">
            Full name
          </label>
          <input id="name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={authInputClass} placeholder="Alex Mercer" />
        </div>
        <div>
          <label className={authLabelClass} htmlFor="email">
            Email address
          </label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={authInputClass} placeholder="name@university.edu" />
        </div>
        <div>
          <label className={authLabelClass} htmlFor="password">
            Password
          </label>
          <input id="password" type="password" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} placeholder="At least 6 characters" />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
