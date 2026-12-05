import Link from 'next/link';

/**
 * MicroQBank mark: a "Q" ring that opens at the lower right, holding a play wedge
 * (the video mnemonic). The tail ends in a node, a recalled memory.
 * Flat, drawn with currentColor so the parent sets tone on light or dark surfaces.
 * Geometry is shared with `LogoMarkAnimated`, `app/icon.svg` and the loader.
 */
export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M24.6 22.2A11 11 0 1 1 26 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 10.8v8.4a.6.6 0 0 0 .9.5l6.9-4.2a.6.6 0 0 0 0-1l-6.9-4.2a.6.6 0 0 0-.9.5Z" fill="currentColor" />
      <path d="M21.2 21.2 26.4 26.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="28" cy="28" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * Same mark, drawn on once. `.mqb-logo-*` keyframes live in globals.css and switch off
 * under prefers-reduced-motion, leaving the finished mark.
 */
export function LogoMarkAnimated({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        className="mqb-logo-ring"
        pathLength={1}
        d="M24.6 22.2A11 11 0 1 1 26 15"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        className="mqb-logo-play"
        d="M13 10.8v8.4a.6.6 0 0 0 .9.5l6.9-4.2a.6.6 0 0 0 0-1l-6.9-4.2a.6.6 0 0 0-.9.5Z"
        fill="currentColor"
      />
      <path
        className="mqb-logo-tail"
        pathLength={1}
        d="M21.2 21.2 26.4 26.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle className="mqb-logo-node" cx="28" cy="28" r="2" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`text-[17px] tracking-[-0.025em] ${className}`}>
      <span className="font-normal">Micro</span>
      <span className="font-semibold">QBank</span>
    </span>
  );
}

export function Logo({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="MicroQBank home"
      className={`group inline-flex items-center gap-2.5 rounded-md select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <LogoMark className="h-7 w-7 transition-transform duration-500 ease-out group-hover:rotate-[-8deg]" />
      <Wordmark />
    </Link>
  );
}
