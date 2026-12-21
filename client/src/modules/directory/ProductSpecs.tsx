import { Check, Minus } from 'lucide-react';

const ACRONYMS = new Set(['uv', 'wras', 'epdm', 'nbr', 'hnbr', 'fkm', 'cr', 'iso', 'iec', 'sae', 'fda']);

function formatSpecName(key: string): string {
  const words = key.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => ACRONYMS.has(word.toLowerCase())
      ? word.toUpperCase()
      : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
  return words.join(' ').replace(/\bUV Ozone\b/g, 'UV/Ozone');
}

export function ProductSpecs({ specs }: { specs: Record<string, unknown> }) {
  const entries = Object.entries(specs);
  const values = entries.filter(([, value]) => typeof value !== 'boolean').slice(0, 2);
  const flags = entries.filter(([, value]) => typeof value === 'boolean');
  return (
    <div className="mt-2.5 space-y-2 border-t border-industrial-border pt-2">
      {values.map(([key, value]) => (
        <div key={key} className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          <span className="text-slate-500">{formatSpecName(key)}</span>
          <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono font-semibold tabular-nums text-slate-700">{Array.isArray(value) ? value.join(', ') : String(value)}</span>
        </div>
      ))}
      {flags.length > 0 && <div className="flex flex-wrap gap-1.5">
        {flags.map(([key, value]) => (
          <span key={key} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${value ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-100 text-slate-600'}`}>
            {value ? <Check aria-hidden="true" className="h-3 w-3" strokeWidth={2.5} /> : <Minus aria-hidden="true" className="h-3 w-3" />}
            <span>{formatSpecName(key)}{value ? '' : ': No'}</span>
          </span>
        ))}
      </div>}
    </div>
  );
}
