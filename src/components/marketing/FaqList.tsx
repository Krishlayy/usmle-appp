import { Plus } from 'lucide-react';
import type { FaqItem } from '@/lib/faq';

/** Native <details> accordion: keyboard and screen-reader accessible without client JS. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-ink-950/10 border-y border-ink-950/10">
      {items.map((item) => (
        <details key={item.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-5 font-display text-2xl leading-snug text-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-950 [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 ease-out-expo group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-2xl pb-6 text-[16px] leading-relaxed text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
