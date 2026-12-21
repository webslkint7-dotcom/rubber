import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';

interface MaterialSpecRowProps {
  name: string;
  value: unknown;
}

export function MaterialSpecRow({ name, value }: MaterialSpecRowProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();
  const label = name.replace(/([A-Z])/g, ' $1').trim();
  const displayValue = Array.isArray(value) ? value.join(', ') : String(value);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  async function copySpec() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(`${label}: ${displayValue}`);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    resetTimer.current = setTimeout(() => setStatus('idle'), 1800);
  }

  return (
    <div className="group/spec flex items-center justify-between gap-2 text-[11px]">
      <span className="text-slate-500 capitalize">{label}</span>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate font-semibold tabular-nums text-industrial-slate">{displayValue}</span>
        <button
          type="button"
          onClick={() => void copySpec()}
          aria-label={`Copy ${label}: ${displayValue}`}
          title={status === 'copied' ? 'Copied' : status === 'error' ? 'Could not copy' : 'Copy specification'}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-[opacity,background-color,color] duration-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 [@media(hover:none)]:opacity-100 ${status === 'idle' ? 'text-slate-500 opacity-0 group-hover/spec:opacity-100 hover:bg-slate-100 hover:text-slate-800' : 'opacity-100'}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={status}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.7 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className={`flex h-5 w-5 items-center justify-center rounded-md ${status === 'copied' ? 'bg-emerald-100 text-emerald-700' : status === 'error' ? 'bg-red-100 text-red-700' : ''}`}
            >
              {status === 'copied' ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : <Copy className="h-3.5 w-3.5" />}
            </motion.span>
          </AnimatePresence>
        </button>
        <span className="sr-only" role="status">{status === 'copied' ? 'Copied to clipboard' : status === 'error' ? 'Could not copy to clipboard' : ''}</span>
      </div>
    </div>
  );
}
