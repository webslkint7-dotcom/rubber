import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ExternalLink, FileText, MapPin, X } from 'lucide-react';
import type { DirectoryEntry } from './directoryTypes';

interface SpecDrawerProps {
  entry: DirectoryEntry | null;
  onClose: () => void;
  onInquire: (entry: DirectoryEntry) => void;
}

export function SpecDrawer({ entry, onClose, onInquire }: SpecDrawerProps) {
  const reducedMotion = useReducedMotion();
  const specEntries = entry?.specs_json ? Object.entries(entry.specs_json) : [];
  useEffect(() => {
    if (!entry) return;
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  return createPortal(
    <AnimatePresence>
      {entry && <div className="fixed inset-0 z-[200]">
        <motion.div aria-hidden="true" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" />
        <motion.aside role="dialog" aria-modal="true" aria-labelledby="spec-drawer-title"
          initial={reducedMotion ? false : { x: '100%' }} animate={{ x: 0 }} exit={reducedMotion ? undefined : { x: '100%' }}
          transition={{ type: 'spring', stiffness: 360, damping: 36 }}
          className="absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col border-l border-slate-200 bg-white shadow-2xl">
          <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-5 sm:px-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-800">
                  <FileText aria-hidden="true" className="h-3.5 w-3.5" /> Specification sheet
                </div>
                <h2 id="spec-drawer-title" className="mt-3 text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">{entry.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{entry.organization}</p>
              </div>
              <button type="button" autoFocus onClick={onClose} aria-label="Close specification drawer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700">{entry.sub_category}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700"><MapPin className="h-3.5 w-3.5" />{entry.country}</span>
            </div>
          </div>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
            {entry.image_url && <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img src={entry.image_url} alt={entry.name} className="h-full w-full object-cover" />
            </div>}
            <section>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-base font-bold tracking-tight text-slate-900">Technical specifications</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{specEntries.length} fields</span>
              </div>
              {specEntries.length ? <dl className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {specEntries.map(([key, value]) => <div key={key} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="capitalize text-slate-600">{key.replace(/([A-Z])/g, ' $1').trim()}</dt>
                  <dd className="text-right font-mono text-xs font-semibold leading-5 text-slate-900 tabular-nums">
                    {Array.isArray(value) ? value.join(', ') : typeof value === 'boolean' ? value ? 'Yes' : 'No' : String(value)}
                  </dd>
                </div>)}
              </dl> : <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No structured specifications listed.</p>}
            </section>
            {entry.website_url && <a href={entry.website_url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline">
              Visit Supplier Website <ExternalLink className="h-4 w-4" />
            </a>}
          </div>
          <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
            <button type="button" onClick={() => onInquire(entry)}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2">
              Request Quote <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.aside>
      </div>}
    </AnimatePresence>, document.body
  );
}
