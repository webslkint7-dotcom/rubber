import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Send, X } from 'lucide-react';
import { httpClient } from '../../services/httpClient';
import type { DirectoryEntry } from './directoryTypes';

interface InquiryModalProps {
  entry: DirectoryEntry | null;
  onClose: () => void;
}

const inputClass = 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';

export function InquiryModal({ entry, onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!entry) return;
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  if (!entry) return null;
  const inquiryType = entry.section === 'laboratories' ? 'laboratory' : 'supplier';
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await httpClient.post('/community/inquiries', {
        inquiryType,
        directoryEntryId: entry.id,
        name,
        email,
        organization: organization || undefined,
        subject: subject || `Inquiry regarding ${entry.name}`,
        message,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-3 sm:p-6">
      <motion.div aria-hidden="true" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" />
      <motion.div role="dialog" aria-modal="true" aria-labelledby="quote-dialog-title"
        initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.2 }}
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">Direct inquiry</p>
            <h2 id="quote-dialog-title" className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {inquiryType === 'laboratory' ? 'Request a test quote' : 'Request a quote'}
            </h2>
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Close inquiry"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {sent ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">Inquiry recorded</h3>
            <p className="mt-1 text-sm text-slate-600">Your inquiry for <strong>{entry.name}</strong> has been submitted.</p>
            <button type="button" onClick={onClose} className="mt-5 min-h-11 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-slate-800">Done</button>
          </div> : <>
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              {entry.image_url && <img src={entry.image_url} alt="" className="h-14 w-16 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Inquiry for</p>
                <p className="mt-0.5 font-semibold leading-snug text-slate-900">{entry.name}</p>
                <p className="text-xs text-slate-600">{entry.organization}</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="quote-name" className="text-sm font-semibold text-slate-700">Your name</label>
                  <input id="quote-name" autoComplete="name" required minLength={2} value={name} onChange={e => setName(e.target.value)} className={inputClass + ' h-11'} placeholder="Full name" /></div>
                <div><label htmlFor="quote-email" className="text-sm font-semibold text-slate-700">Work email</label>
                  <input id="quote-email" autoComplete="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className={inputClass + ' h-11'} placeholder="you@company.com" /></div>
              </div>
              <div><label htmlFor="quote-organization" className="text-sm font-semibold text-slate-700">Organization <span className="font-normal text-slate-500">(optional)</span></label>
                <input id="quote-organization" autoComplete="organization" value={organization} onChange={e => setOrganization(e.target.value)} className={inputClass + ' h-11'} placeholder="Company or laboratory" /></div>
              <div><label htmlFor="quote-subject" className="text-sm font-semibold text-slate-700">Subject</label>
                <input id="quote-subject" required minLength={3} placeholder={`Inquiry regarding ${entry.name}`} value={subject} onChange={e => setSubject(e.target.value)} className={inputClass + ' h-11'} /></div>
              <div><label htmlFor="quote-message" className="text-sm font-semibold text-slate-700">Request details</label>
                <textarea id="quote-message" required minLength={10} rows={4} value={message} onChange={e => setMessage(e.target.value)}
                  placeholder="Include polymer grade, test standard, batch volume, or delivery timeline..." className={inputClass + ' resize-y py-3'} />
              </div>
              <button type="submit" disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:opacity-60">
                <Send className="h-4 w-4" /> {submitting ? 'Submitting…' : 'Submit Inquiry'}
              </button>
            </form>
          </>}
        </div>
      </motion.div>
    </div>, document.body
  );
}
