import { useState, type FormEvent } from 'react';
import { Linkedin, Mail, Newspaper } from 'lucide-react';
import { Link } from 'react-router-dom';
import { httpClient } from '../services/httpClient';
import { useScrollReveal } from '../hooks/useScrollReveal';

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

export function Footer({ flush = false }: { flush?: boolean }) {
  const revealRef = useScrollReveal<HTMLElement>();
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
    <footer ref={revealRef} className={'border-t border-[#1E293B] bg-[#0B1120] text-slate-400 ' + (flush ? 'mt-0' : 'mt-12')}>
      <section data-reveal aria-label="Weekly engineering briefs" className="border-b border-[#1E293B]">
        <div className="flex flex-col justify-between gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <h2 className="text-base font-semibold text-white">Get weekly elastomer engineering briefs</h2>
            <p className="mt-1 text-sm text-slate-400">Standards updates, compounding notes, and new bookstore releases.</p>
          </div>
          <form onSubmit={subscribe} className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <label htmlFor="footer-email" className="sr-only">Email address</label>
            <input id="footer-email" type="email" required maxLength={255} value={email} onChange={(event) => { setEmail(event.target.value); setStatus('idle'); }} placeholder="Your email address" className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-700 lg:w-64 lg:flex-none bg-[#1E293B] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-600" />
            <button disabled={status === 'sending'} className="min-h-11 rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60">{status === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
            {(status === 'success' || status === 'error') && <span role="status" className="basis-full text-xs text-slate-300">{status === 'success' ? 'Subscription saved.' : 'Could not subscribe. Please try again.'}</span>}
          </form>
        </div>
      </section>
      <div data-stagger className="grid w-full grid-cols-1 gap-x-8 gap-y-8 px-4 py-10 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:px-10 lg:py-12">
        <div>
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-white">RubberNeu</h3>
          <p className="mt-3 max-w-sm leading-relaxed text-slate-400">Technical Knowledge Hub, Specialized Bookstore (LKR), and Global Rubber Industry Directory.</p>
          <div className="mt-4 flex gap-2">
            <Link to="/contact" aria-label="Contact RubberNeu" className={iconClass}><Mail className="h-4 w-4" /></Link>
            {import.meta.env.VITE_LINKEDIN_URL && <a href={import.meta.env.VITE_LINKEDIN_URL} aria-label="LinkedIn" className={iconClass}><Linkedin className="h-4 w-4" /></a>}
            <Link to="/news" aria-label="Industry news and updates" className={iconClass}><Newspaper className="h-4 w-4" /></Link>
          </div>
        </div>
        {columns.map(column => <div key={column.title}>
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
