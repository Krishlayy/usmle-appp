import Link from 'next/link';

/**
 * MicroQBank mark: a "Q" whose bowl holds a play wedge (question + video mnemonic).
 * Drawn with currentColor so the parent sets tone on light or dark surfaces.
 */
export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="15" cy="15" r="11" stroke="currentColor" strokeWidth="2" />
      <path d="M12.4 10.6v8.8L19.6 15z" fill="currentColor" />
      <path d="M22.4 22.4 28 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="MicroQBank home"
      className={`inline-flex items-center gap-2.5 rounded-md select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <LogoMark />
      <span className="text-[17px] font-medium tracking-[-0.02em]">MicroQBank</span>
    </Link>
  );
}
