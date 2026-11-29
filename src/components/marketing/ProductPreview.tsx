import { Clock, Flag, Calculator, FlaskConical, Check, X } from 'lucide-react';

/** Static, decorative rendering of the exam interface. Real markup, not a screenshot. */
export function QuestionPreview() {
  const options = [
    { k: 'A', t: 'Aortic stenosis' },
    { k: 'B', t: 'Aortic regurgitation' },
    { k: 'C', t: 'Mitral stenosis', selected: true },
    { k: 'D', t: 'Mitral regurgitation' },
  ];
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-[0_12px_40px_-12px_rgba(12,34,51,0.25)]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-3 text-slate-600">
          <span className="font-semibold text-slate-900">Item 4 of 20</span>
          <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-700">Tutor</span>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1.5 tabular-nums"><Clock className="h-3.5 w-3.5" />00:42</span>
          <Flag className="h-3.5 w-3.5" />
          <FlaskConical className="h-3.5 w-3.5" />
          <Calculator className="h-3.5 w-3.5" />
        </div>
      </div>
      <div className="h-0.5 bg-slate-200"><div className="h-full w-1/5 bg-teal-600" /></div>
      <div className="grid grid-cols-[44px_1fr]">
        <div className="space-y-px border-r border-slate-200 bg-slate-50 py-2 text-center text-[11px] tabular-nums text-slate-500">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <div key={n} className={`py-1.5 ${n === 4 ? 'border-l-2 border-teal-600 bg-white font-semibold text-teal-800' : n < 4 ? 'text-slate-700' : ''}`}>{n}</div>
          ))}
        </div>
        <div className="p-5 md:p-6">
          <p className="text-[14px] leading-relaxed text-slate-800">
            A 45-year-old woman is evaluated for a heart murmur. Examination reveals a loud first heart sound, an opening
            snap and a mid-diastolic rumble at the apex. Which of the following is the most likely cause?
          </p>
          <div className="mt-4 space-y-2">
            {options.map((o) => (
              <div
                key={o.k}
                className={`flex items-center gap-3 rounded-md border px-3.5 py-2.5 text-[14px] ${
                  o.selected ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-200 text-slate-700'
                }`}
              >
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${o.selected ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 text-slate-500'}`}>{o.k}</span>
                {o.t}
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <span className="rounded-md bg-teal-700 px-4 py-2 text-xs font-semibold text-white">Submit answer</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Static rendering of a per-option explanation block. */
export function ExplanationPreview() {
  const rows = [
    { k: 'A', t: 'Aortic stenosis', ok: false, why: 'Produces a crescendo-decrescendo systolic murmur at the right upper sternal border, not a diastolic rumble.' },
    { k: 'B', t: 'Aortic regurgitation', ok: false, why: 'Early diastolic decrescendo murmur along the left sternal border with a wide pulse pressure.' },
    { k: 'C', t: 'Mitral stenosis', ok: true, why: 'Loud S1, opening snap and a low-pitched mid-diastolic rumble at the apex. Classically rheumatic.' },
    { k: 'D', t: 'Mitral regurgitation', ok: false, why: 'Holosystolic apical murmur radiating to the axilla; S1 is soft rather than loud.' },
  ];
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-[0_12px_40px_-12px_rgba(12,34,51,0.25)]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <span className="font-semibold text-slate-900">Explanation</span>
        <span className="flex items-center gap-1.5 font-semibold text-emerald-700"><Check className="h-3.5 w-3.5" />Correct</span>
      </div>
      <ul className="divide-y divide-slate-200">
        {rows.map((r) => (
          <li key={r.k} className={`flex gap-3 px-4 py-3.5 ${r.ok ? 'bg-emerald-50/60' : ''}`}>
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${r.ok ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              {r.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            </span>
            <div>
              <p className="text-[13.5px] font-semibold text-slate-900">{r.k}. {r.t}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">{r.why}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
