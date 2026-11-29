'use client';

import { signOut } from 'next-auth/react';

export default function AdminLogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="block w-full cursor-pointer rounded-full bg-rose-500/15 px-4 py-2.5 text-center text-[13px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/25"
    >
      Log Out
    </button>
  );
}
