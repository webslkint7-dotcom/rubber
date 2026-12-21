import { ExternalLink, Mail, X } from 'lucide-react';
import type { DirectoryEntry } from './directoryTypes';

interface SpecDrawerProps {
  entry: DirectoryEntry | null;
  onClose: () => void;
  onInquire: (entry: DirectoryEntry) => void;
}

export function SpecDrawer({ entry, onClose, onInquire }: SpecDrawerProps) {
  if (!entry) return null;

  const specEntries = entry.specs_json ? Object.entries(entry.specs_json) : [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Technical Specification Drawer"
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-industrial-border"
      >
        <div className="px-5 py-4 bg-industrial-slate text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              {entry.sub_category}
            </span>
            <h2 className="text-sm font-bold leading-snug">{entry.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specification drawer"
            className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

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
            <p className="text-xs text-slate-500">Organization / Supplier</p>
            <p className="font-semibold text-industrial-slate">{entry.organization}</p>
            <p className="text-xs text-slate-600 mt-0.5">{entry.country}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-industrial-teal mb-2">
              Technical Specifications
            </h3>
            {specEntries.length === 0 ? (
              <p className="text-xs text-slate-500">No structured specifications listed.</p>
            ) : (
              <dl className="divide-y divide-industrial-border border border-industrial-border rounded-md bg-industrial-surface">
                {specEntries.map(([key, value]) => (
                  <div key={key} className="px-3 py-2 flex justify-between gap-4 text-xs">
                    <dt className="font-medium text-slate-600 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </dt>
                    <dd className="font-semibold text-industrial-slate text-right">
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

          <div className="space-y-2 pt-2">
            {entry.website_url && (
              <a
                href={entry.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold border border-industrial-border rounded-md text-industrial-slate hover:bg-slate-50"
              >
                <ExternalLink className="w-3.5 h-3.5 text-industrial-teal" />
                <span>Visit Supplier Website</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => onInquire(entry)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-industrial-amber text-white rounded-md hover:bg-amber-700"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Send Direct Inquiry</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
