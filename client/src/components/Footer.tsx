import { useState, type FormEvent } from 'react';
import { Linkedin, Mail, Newspaper } from 'lucide-react';
import { Link } from 'react-router-dom';
import { httpClient } from '../services/httpClient';

const columns = [
  { title: 'Knowledge & Books', links: [
    ['Rubber Technology', '/articles/rubber_technology'],
    ['Compounding', '/articles/compounding'],
    ['Testing & Characterization', '/articles/testing_characterization'],
    ['Book Store (Rs.)', '/bookstore'],
  ] },
  { title: 'Industry Directory', links: [
    ['Raw Materials', '/raw-materials'], ['Machine & Equipment', '/equipment'],
    ['Manufacturers', '/manufacturers'], ['Testing Laboratories', '/laboratories'],
  ] },
  { title: 'Standards & Support', links: [
    ['BS ISO / ASTM / MIL / Fire', '/standards'], ['Conferences & Events', '/conferences'],
    ['Technical Support', '/technical-support'], ['Contact & Help', '/contact'],
  ] },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    try {
      await httpClient.post('/community/newsletter', { email });
      setEmail('');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }
  const iconClass = 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1E293B] text-slate-400 transition-colors hover:bg-[#1E293B] hover:text-white focus-visible:ring-2 focus-visible:ring-orange-600';
  return (
    <footer className="mt-12 border-t border-[#1E293B] bg-[#0B1120] text-slate-400">
      <section aria-label="Weekly engineering briefs" className="border-b border-[#1E293B]">
        <div className="flex flex-col justify-between gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <h2 className="text-base font-semibold text-white">Get weekly elastomer engineering briefs</h2>
            <p className="mt-1 text-sm text-slate-400">Standards updates, compounding notes, and new bookstore releases.</p>
          </div>
          <form onSubmit={subscribe} className="flex w-full flex-wrap gap-2 lg:w-auto">
            <label htmlFor="footer-email" className="sr-only">Email address</label>
            <input id="footer-email" type="email" required maxLength={255} value={email} onChange={(event) => { setEmail(event.target.value); setStatus('idle'); }} placeholder="Your email address" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-600" />
            <button disabled={status === 'sending'} className="rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60">{status === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
            <span role="status" className="basis-full text-xs text-slate-300">{status === 'success' ? 'Subscription saved.' : status === 'error' ? 'Could not subscribe. Please try again.' : ''}</span>
          </form>
        </div>
      </section>
      <div className="grid w-full grid-cols-1 gap-8 px-4 py-14 text-sm md:grid-cols-12 sm:px-6 lg:px-10">
        <div className="md:col-span-4">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-white">RubberNeu</h3>
          <p className="mt-3 max-w-sm leading-relaxed text-slate-400">Technical Knowledge Hub, Specialized Bookstore (LKR), and Global Rubber Industry Directory.</p>
          <div className="mt-4 flex gap-2">
            <Link to="/contact" aria-label="Contact RubberNeu" className={iconClass}><Mail className="h-4 w-4" /></Link>
            {import.meta.env.VITE_LINKEDIN_URL && <a href={import.meta.env.VITE_LINKEDIN_URL} aria-label="LinkedIn" className={iconClass}><Linkedin className="h-4 w-4" /></a>}
            <Link to="/news" aria-label="Industry news and updates" className={iconClass}><Newspaper className="h-4 w-4" /></Link>
          </div>
        </div>
        {columns.map((column, index) => <div key={column.title} className={index === 2 ? 'md:col-span-3' : index === 0 ? 'md:col-span-3' : 'md:col-span-2'}>
          <h4 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-white">{column.title}</h4>
          <ul className="space-y-2">
            {column.links.map(([label, to]) => <li key={to}>
              <Link to={to} className="text-slate-400 transition-colors hover:text-white focus-visible:text-white">
                {label}
              </Link>
            </li>)}
          </ul>
        </div>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-10">
        <span>© 2026 RubberNeu. Everything About Rubber.</span>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/privacy" className="hover:text-white">Privacy Policy</Link><span aria-hidden="true">·</span>
          <Link to="/terms" className="hover:text-white">Terms of Use</Link><span>Currency: LKR (Rs.)</span>
        </div>
      </div>
    </footer>
  );
}
