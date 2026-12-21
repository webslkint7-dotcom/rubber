import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Globe, Mail, X } from 'lucide-react';
import type { DirectoryEntry } from './directoryTypes';

interface SpecDrawerProps {
  entry: DirectoryEntry | null;
  onClose: () => void;
  onInquire: (entry: DirectoryEntry) => void;
}

export function SpecDrawer({ entry, onClose, onInquire }: SpecDrawerProps) {
  const specEntries = entry?.specs_json ? Object.entries(entry.specs_json) : [];

  return (
    <AnimatePresence>
      {entry && (
        <div className="fixed inset-0 z-50">
          {/* Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 backdrop-blur-sm bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Spring Slide-Over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            aria-label="Technical Specification Drawer"
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl flex flex-col z-10 border-l border-industrial-border"
          >
            {/* Machine Title / Country Header */}
            <div className="px-5 py-4 bg-industrial-slate text-white flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    {entry.sub_category}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-800 text-slate-200 border border-slate-700">
                    <Globe className="w-3 h-3 text-amber-400" />
                    {entry.country}
                  </span>
                </div>
                <h2 className="mt-1 text-base font-bold leading-snug">{entry.name}</h2>
                <p className="text-xs text-slate-300 mt-0.5 truncate">{entry.organization}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close specification drawer"
                className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              {entry.image_url && (
                <div className="rounded-lg overflow-hidden border border-industrial-border aspect-[16/10] bg-industrial-surface">
                  <img
                    src={entry.image_url}
                    alt={entry.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-industrial-steel mb-2">
                  Technical Specifications
                </h3>
                {specEntries.length === 0 ? (
                  <p className="text-xs text-slate-500">No structured specifications listed.</p>
                ) : (
                  <dl className="divide-y divide-industrial-border border border-industrial-border rounded-lg bg-industrial-surface overflow-hidden">
                    {specEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="px-3.5 py-2.5 flex justify-between gap-4 text-xs hover:bg-white transition-colors"
                      >
                        <dt className="font-medium text-slate-600 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </dt>
                        <dd className="font-bold text-industrial-slate text-right tabular-nums">
                          {Array.isArray(value)
                            ? value.join(', ')
                            : typeof value === 'boolean'
                              ? value
                                ? 'Yes'
                                : 'No'
                              : String(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {entry.website_url && (
                <a
                  href={entry.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold border border-industrial-border rounded-lg text-industrial-slate hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-industrial-steel" />
                  <span>Visit Supplier Website</span>
                </a>
              )}
            </div>

            {/* Sticky Bottom Amber Request Quote Button */}
            <div className="p-4 border-t border-industrial-border bg-white shrink-0">
              <button
                type="button"
                onClick={() => onInquire(entry)}
                className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold bg-industrial-amber text-white rounded-lg hover:bg-amber-600 shadow-sm transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                />
                <Mail className="relative w-4 h-4" />
                <span className="relative">Request Quote</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
