import { useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { httpClient } from '../../services/httpClient';
import type { DirectoryEntry } from './directoryTypes';

interface InquiryModalProps {
  entry: DirectoryEntry | null;
  onClose: () => void;
}

export function InquiryModal({ entry, onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!entry) return null;

  const inquiryType = entry.section === 'laboratories' ? 'laboratory' : 'supplier';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Direct Supplier Inquiry"
        className="relative w-full max-w-lg bg-white rounded-lg border border-industrial-border shadow-2xl z-10 overflow-hidden"
      >
        <div className="px-5 py-4 bg-industrial-slate text-white flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              {inquiryType === 'laboratory' ? 'Laboratory Test Request' : 'Supplier Inquiry'}
            </p>
            <h2 className="text-sm font-bold">{entry.organization}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <div className="text-center py-6 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-industrial-teal mx-auto" />
              <h3 className="text-base font-bold text-industrial-slate">Inquiry Recorded</h3>
              <p className="text-xs text-slate-600">
                Your inquiry for <span className="font-semibold">{entry.name}</span> has been submitted.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 px-4 py-2 text-xs font-semibold bg-industrial-slate text-white rounded-md"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {error && (
                <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Your Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-xs border border-industrial-border rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-xs border border-industrial-border rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Organization</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-xs border border-industrial-border rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  placeholder={`RFQ / Technical Inquiry: ${entry.name}`}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-xs border border-industrial-border rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Message</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  placeholder="Include polymer grade, test standard, batch volume, or delivery timeline..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full p-2.5 text-xs border border-industrial-border rounded"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-9 text-xs font-bold bg-industrial-teal text-white rounded-md hover:bg-teal-800 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
