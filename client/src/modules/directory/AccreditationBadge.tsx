import { ShieldCheck } from 'lucide-react';

export function AccreditationBadge({ accreditation }: { accreditation: unknown }) {
  if (typeof accreditation !== 'string') return null;
  const isDakkS = /dakk?s|dakkß/i.test(accreditation);
  const is17025 = /(?:ISO(?:\s*\/\s*IEC)?\s*)?17025/i.test(accreditation);
  if (!isDakkS && !is17025) return null;

  const label = isDakkS && is17025 ? 'ISO/IEC 17025 · DAkkS' : isDakkS ? 'DAkkS' : 'ISO/IEC 17025';
  return (
    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 overflow-hidden rounded-md border border-emerald-200/30 bg-slate-900/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-emerald-50 shadow-sm backdrop-blur-md">
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden" />
      <ShieldCheck aria-hidden="true" className="relative h-4 w-4 shrink-0 text-emerald-300" />
      <span className="relative">{label}</span>
    </span>
  );
}
