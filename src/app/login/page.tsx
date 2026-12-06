'use client';

import { useState, useEffect, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { safeRedirect } from '@/lib/safeRedirect';
import { Button } from '@/components/ui/Button';
import { GoogleButton } from '@/components/ui/GoogleButton';
import {
  AuthShell,
  authInputClass,
  authLabelClass,
  authErrorClass,
  authLinkClass,
} from '@/components/ui/AuthShell';

// Shown only when NEXT_PUBLIC_DEMO_MODE=true (never on a real deployment). Mirrors prisma/seed-demo-users.ts.
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
const DEMO_ACCOUNTS = [
  { role: 'Student', email: 'student@mqb.demo', password: 'Student#Demo2026' },
  { role: 'Admin', email: 'admin@mqb.demo', password: 'Admin#Demo2026' },
  { role: 'Superadmin', email: 'superadmin@mqb.demo', password: 'Super#Demo2026' },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeRedirect(searchParams.get('callbackUrl') ?? searchParams.get('redirect'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      if (err === 'OAuthAccountNotLinked') {
        setError('This email is already associated with another login method.');
      } else if (err === 'OAuthCallback' || err === 'Callback') {
        setError('There was an issue signing in with Google. Please try again.');
      } else {
        setError(`Authentication error: ${err}`);
      }
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      redirect: false,
      email: email.trim().toLowerCase(),
      password,
    });

    if (res?.error) {
      setError(
        res.error === 'CredentialsSignin'
          ? 'Invalid email or password'
          : 'We could not sign you in right now. Check your connection and try again.',
      );
      setLoading(false);
    } else {
      router.push(next);
    }
  };

  return (
    <AuthShell
      eyebrow="Log in"
      title="Welcome back"
      subtitle="Log in to pick up where you left off."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/signup" className={authLinkClass}>
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div role="alert" className={authErrorClass}>
            {error}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className={authLabelClass} htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInputClass}
              placeholder="name@university.edu"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={authLabelClass + ' !mb-0'} htmlFor="password">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600">
                Forgot Password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={authInputClass}
              placeholder="Your password"
            />
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          Log In
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-500">or</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleButton callbackUrl={next} />

      {DEMO_MODE && (
        <div className="mt-6 rounded-md border border-teal-200 bg-teal-50 p-4">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-teal-700">Demo accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.role}
                type="button"
                onClick={() => {
                  setEmail(a.email);
                  setPassword(a.password);
                }}
                className="rounded-md border border-teal-200 bg-white px-2 py-2 text-xs font-medium text-teal-800 transition-colors hover:border-teal-400 hover:bg-teal-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600"
              >
                {a.role}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-600">Click a role to fill the form, then press Log In.</p>
        </div>
      )}
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}