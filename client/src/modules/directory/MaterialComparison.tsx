import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Columns3, X } from 'lucide-react';
import type { DirectoryEntry } from './directoryTypes';

interface MaterialComparisonProps {
  entries: DirectoryEntry[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onClear: () => void;
}

function formatValue(value: unknown): string {
  if (value == null) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.map(formatValue).join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function MaterialComparison({ entries, open, onOpen, onClose, onClear }: MaterialComparisonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && entries.length >= 2 && !dialog.open) dialog.showModal();
    if ((!open || entries.length < 2) && dialog.open) dialog.close();
  }, [open, entries.length]);

  const specKeys = [...new Set(entries.flatMap((entry) => Object.keys(entry.specs_json ?? {})))];

  return (
    <>
      <AnimatePresence>
        {entries.length >= 2 && (
          <motion.aside
            aria-label="Material comparison"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 100, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 100, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26, mass: 0.8 }}
            className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-4xl flex-col gap-3 rounded-2xl border border-white/15 bg-slate-900/90 p-4 text-white shadow-2xl backdrop-blur-xl sm:bottom-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Columns3 className="h-4 w-4" /> {entries.length} materials selected
              </p>
              <div className="mt-2 flex max-h-20 flex-wrap gap-1.5 overflow-y-auto" aria-live="polite">
                {entries.map((entry) => (
                  <span key={entry.id} className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-xs text-slate-100">
                    {entry.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2">
              <button type="button" onClick={onClear} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-400">
                Clear
              </button>
              <button type="button" onClick={onOpen} className="rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.45)] transition hover:bg-amber-300 hover:shadow-[0_0_26px_rgba(251,191,36,0.65)] focus-visible:ring-2 focus-visible:ring-amber-200">
                Compare Specs
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <dialog
        ref={dialogRef}
        onCancel={onClose}
        onClose={onClose}
        aria-labelledby="material-comparison-title"
        className="m-auto max-h-[85vh] w-[min(94vw,70rem)] overflow-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 id="material-comparison-title" className="text-lg font-bold">Compare material specs</h2>
          <button type="button" onClick={onClose} aria-label="Close comparison" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-x-auto p-5">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th scope="col" className="min-w-32 p-3">Specification</th>
                {entries.map((entry) => <th scope="col" key={entry.id} className="min-w-48 p-3">{entry.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {specKeys.map((key) => (
                <tr key={key} className="border-b border-slate-200">
                  <th scope="row" className="p-3 font-semibold capitalize text-slate-600">{key.replace(/([A-Z])/g, ' $1').trim()}</th>
                  {entries.map((entry) => <td key={entry.id} className="p-3">{formatValue(entry.specs_json?.[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {specKeys.length === 0 && <p className="mt-3 text-sm text-slate-600">No structured specifications listed.</p>}
        </div>
      </dialog>
    </>
  );
}
