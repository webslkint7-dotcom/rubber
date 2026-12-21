import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Globe } from 'lucide-react';

interface CountryFilterProps {
  countries: string[];
  value: string;
  onChange: (country: string) => void;
}

export function CountryFilter({ countries, value, onChange }: CountryFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="manufacturer-country-options"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-industrial-border bg-white px-3 text-xs text-industrial-slate transition-colors hover:border-amber-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-industrial-steel"
      >
        <Globe className="h-3.5 w-3.5 text-industrial-steel" />
        <span>Country{value ? `: ${value}` : ''}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-200 motion-reduce:transform-none ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="manufacturer-country-options"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute left-0 top-full z-30 mt-1.5 max-h-64 min-w-44 origin-top overflow-y-auto rounded-lg border border-industrial-border bg-white p-1 shadow-lg"
          >
            {['', ...countries].map((country) => (
              <button
                key={country || 'all'}
                type="button"
                aria-pressed={value === country}
                onClick={() => { onChange(country); setOpen(false); triggerRef.current?.focus(); }}
                className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${value === country ? 'bg-amber-50 font-semibold text-amber-800' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                {country || 'All countries'}
                {value === country && <Check className="h-3.5 w-3.5" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
