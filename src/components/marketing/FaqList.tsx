import { Plus } from 'lucide-react';
import type { FaqItem } from '@/lib/faq';

/** Native <details> accordion: keyboard and screen-reader accessible without client JS. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold text-slate-900 marker:hidden hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus className="h-4 w-4 shrink-0 text-teal-700 transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-relaxed text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
