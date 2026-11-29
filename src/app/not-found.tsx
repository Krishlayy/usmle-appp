import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <p className="font-serif text-8xl font-medium text-gold-500/80 md:text-9xl">404</p>
      <h1 className="mt-4 font-serif text-3xl font-medium text-teal-900 md:text-4xl">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-600">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-teal-900 px-6 py-3 text-sm font-semibold text-white ring-1 ring-gold-400/30 transition-colors hover:bg-teal-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to home
      </Link>
    </div>
  );
}
