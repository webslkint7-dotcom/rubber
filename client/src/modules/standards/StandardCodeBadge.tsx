import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';

export function StandardCodeBadge({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copyCode() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timer.current = setTimeout(() => setStatus('idle'), 1800);
  }

  return (
    <button
      type="button"
      onClick={() => void copyCode()}
      aria-label={`Copy standard code ${code}`}
      className="group/code inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
    >
      <span>{code}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.7 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={status === 'idle' ? 'inline-flex text-slate-500 opacity-0 group-hover/code:opacity-100 group-focus-visible/code:opacity-100 [@media(hover:none)]:opacity-100' : status === 'copied' ? 'inline-flex items-center gap-1 text-emerald-700' : 'text-red-700'}
          aria-hidden="true"
        >
          {status === 'copied' ? <><Check className="h-3.5 w-3.5" strokeWidth={2.5} /><span className="font-sans text-[10px]">Copied</span></> : <Copy className="h-3.5 w-3.5" />}
        </motion.span>
      </AnimatePresence>
      <span role="status" className="sr-only">{status === 'copied' ? 'Copied to clipboard' : status === 'error' ? 'Could not copy code' : ''}</span>
    </button>
  );
}
