import { useState } from 'react';

export function LabTestChips({ value }: { value: unknown }) {
  const [expanded, setExpanded] = useState(false);
  const tests = (Array.isArray(value) ? value : [value])
    .flatMap((item) => typeof item === 'string' ? item.split(',') : [])
    .map((item) => item.trim())
    .filter(Boolean);
  const visible = expanded ? tests : tests.slice(0, 3);

  return (
    <div className="space-y-1.5">
      <p className="text-[11px] text-slate-500">Tests</p>
      <div className="flex flex-wrap items-center gap-1">
        {visible.map((test, index) => (
          <span key={`${test}-${index}`} className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800">
            {test}
          </span>
        ))}
        {tests.length > 3 && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
            className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {expanded ? 'Show less' : `+${tests.length - 3} more`}
          </button>
        )}
      </div>
    </div>
  );
}
