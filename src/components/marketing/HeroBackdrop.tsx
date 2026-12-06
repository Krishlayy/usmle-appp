'use client';

import dynamic from 'next/dynamic';

// three.js is heavy and browser-only: load it after first paint, never on the server.
const HeroScene = dynamic(() => import('@/components/marketing/HeroScene').then((m) => m.HeroScene), { ssr: false });

/** Hero ground: dot grid, two soft glows and the full-width three.js scene. Sits behind the hero content. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-45 md:opacity-100">
      <div className="hero-grid absolute inset-0" />
      <div className="hero-glow-a absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-teal-100/70 blur-3xl" />
      <div className="hero-glow-b absolute -bottom-32 left-1/3 h-[24rem] w-[24rem] rounded-full bg-teal-50 blur-3xl" />
      <HeroScene />
    </div>
  );
}