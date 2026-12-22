import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { HeaderDialog } from './HeaderDialog';
import { searchLinks } from './headerMenu';
import { httpClient } from '../services/httpClient';
import { FALLBACK_ARTICLES, type ArticleSummary } from '../modules/articles/articleTypes';
import { FALLBACK_BOOKS, type BookItem } from '../modules/bookstore/bookstoreTypes';
import { FALLBACK_DIRECTORY_ENTRIES, type DirectoryEntry } from '../modules/directory/directoryTypes';
import { FALLBACK_STANDARDS, type StandardItem } from '../modules/standards/StandardsPage';
import { FALLBACK_EVENTS, FALLBACK_NEWS, type EventNewsItem } from '../modules/community/communityTypes';

interface SearchPayload {
  articles: ArticleSummary[];
  books: BookItem[];
  directory: DirectoryEntry[];
  standards: StandardItem[];
  community: EventNewsItem[];
}

const empty: SearchPayload = { articles: [], books: [], directory: [], standards: [], community: [] };
const directoryRoutes: Record<string, string> = {
  raw_materials: '/raw-materials', equipment_processing: '/equipment?section=equipment_processing',
  equipment_testing: '/equipment?section=equipment_testing', manufacturers: '/manufacturers',
  products: '/products', compounding_services: '/compounding-services', laboratories: '/laboratories',
};

function fallbackSearch(query: string): SearchPayload {
  const matches = (...values: (string | null | undefined)[]) => values.some(value => value?.toLowerCase().includes(query.toLowerCase()));
  return {
    articles: FALLBACK_ARTICLES.filter(a => matches(a.title, a.summary, a.author_or_source)),
    books: FALLBACK_BOOKS.filter(b => matches(b.title, b.author, b.isbn, b.brand)),
    directory: FALLBACK_DIRECTORY_ENTRIES.filter(d => matches(d.name, d.organization, d.sub_category, d.country)),
    standards: FALLBACK_STANDARDS.filter(s => matches(s.code, s.title, s.description)),
    community: [...FALLBACK_EVENTS, ...FALLBACK_NEWS].filter(c => matches(c.title, c.summary, c.location_or_source)),
  };
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchPayload>(empty);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState('');
  const q = query.trim();

  useEffect(() => {
    if (!open) { setQuery(''); setResults(empty); setCompleted(''); setLoading(false); return; }
    if (!q) { setResults(empty); setCompleted(''); setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      let data: SearchPayload;
      try {
        const response = await httpClient.get<{ success: true; data: SearchPayload }>('/search?q=' + encodeURIComponent(q) + '&type=all');
        data = response.data;
      } catch {
        data = fallbackSearch(q);
      }
      if (!cancelled) { setResults(data); setCompleted(q); setLoading(false); }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [open, q]);

  const groups = [
    { label: 'Technical Articles', items: results.articles.map(a => ({ title: a.title, detail: a.author_or_source ?? 'Technical Editorial', to: '/articles/' + a.category + '/' + a.slug })) },
    { label: 'Book Store', items: results.books.map(b => ({ title: b.title, detail: b.author + ' · ISBN ' + b.isbn, to: '/bookstore/books/' + b.id })) },
    { label: 'Industry Directory', items: results.directory.map(d => ({ title: d.name, detail: d.organization + ' · ' + d.country, to: directoryRoutes[d.section] ?? '/raw-materials' })) },
    { label: 'Standards', items: results.standards.map(s => ({ title: s.code, detail: s.title, to: '/standards?body=' + encodeURIComponent(s.standard_body) })) },
    { label: 'News & Events', items: results.community.map(c => ({ title: c.title, detail: c.location_or_source, to: c.type === 'event' ? '/conferences' : '/news/' + c.id })) },
  ];
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  const submit = (event: FormEvent) => { event.preventDefault(); };
  return <HeaderDialog open={open} onClose={onClose} label="Search RubberNeu">
    <form onSubmit={submit} className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white p-4">
      <Search className="h-5 w-5 shrink-0 text-slate-500" />
      <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search articles, books, ISBN, standards..." aria-label="Search RubberNeu"
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500" />
      <button type="button" onClick={onClose} aria-label="Close search" className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"><X className="h-4 w-4" /></button>
    </form>
    <div className="p-3" aria-live="polite">
      {!q ? <>
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Explore RubberNeu</p>
        {searchLinks.slice(0, 5).map(item => <Link key={item.to} to={item.to} onClick={onClose} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-orange-50">{item.label}</Link>)}
      </> : loading || completed !== q ? <p className="px-3 py-5 text-sm text-slate-600">Searching…</p>
        : count === 0 ? <p className="px-3 py-5 text-sm text-slate-600">No results found. Try another keyword or ISBN.</p>
        : <>
          <p className="px-3 py-2 text-xs font-semibold text-slate-500">{count} results</p>
          {groups.filter(group => group.items.length > 0).map(group => <section key={group.label} className="mb-3">
            <h2 className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">{group.label}</h2>
            {group.items.map((item, index) => <motion.div key={item.to + index} initial={reduced ? false : { opacity: 0.75, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.2, delay: reduced ? 0 : Math.min(index, 6) * 0.035 }}><Link to={item.to} onClick={onClose}
              className="group flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-orange-50 focus-visible:bg-orange-50">
              <span><span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                <span className="mt-0.5 block text-xs text-slate-600">{item.detail}</span></span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-orange-700" />
            </Link></motion.div>)}
          </section>)}
        </>}
    </div>
  </HeaderDialog>;
}
