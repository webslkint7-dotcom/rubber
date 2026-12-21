import { useEffect, useState } from 'react';
import { BookOpen, Building2, Calendar, FileText, Search, ShieldCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { httpClient } from '../services/httpClient';
import { FALLBACK_ARTICLES, type ArticleSummary } from '../modules/articles/articleTypes';
import { FALLBACK_BOOKS, type BookItem } from '../modules/bookstore/bookstoreTypes';
import { FALLBACK_EVENTS, FALLBACK_NEWS, type EventNewsItem } from '../modules/community/communityTypes';
import { FALLBACK_DIRECTORY_ENTRIES, type DirectoryEntry } from '../modules/directory/directoryTypes';
import { FALLBACK_STANDARDS, type StandardItem } from '../modules/standards/StandardsPage';

type SearchType = 'all' | 'articles' | 'books' | 'directory' | 'standards' | 'community';

interface SearchPayload {
  articles: ArticleSummary[];
  books: BookItem[];
  directory: DirectoryEntry[];
  standards: StandardItem[];
  community: EventNewsItem[];
}

const SECTION_ROUTES: Record<string, string> = {
  raw_materials: '/raw-materials',
  equipment_processing: '/equipment?section=equipment_processing',
  equipment_testing: '/equipment?section=equipment_testing',
  manufacturers: '/manufacturers',
  products: '/products',
  compounding_services: '/compounding-services',
  laboratories: '/laboratories',
};

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim();
  const typeParam = (searchParams.get('type') ?? 'all') as SearchType;

  const [results, setResults] = useState<SearchPayload>({
    articles: [],
    books: [],
    directory: [],
    standards: [],
    community: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) {
      setResults({ articles: [], books: [], directory: [], standards: [], community: [] });
      return;
    }

    let cancelled = false;
    async function runSearch() {
      setLoading(true);
      try {
        const res = await httpClient.get<{ success: true; data: SearchPayload }>(
          `/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(typeParam)}`
        );
        if (!cancelled) setResults(res.data);
      } catch {
        if (!cancelled) {
          const ql = q.toLowerCase();
          setResults({
            articles:
              typeParam === 'all' || typeParam === 'articles'
                ? FALLBACK_ARTICLES.filter(
                    (a) =>
                      a.title.toLowerCase().includes(ql) ||
                      a.summary.toLowerCase().includes(ql) ||
                      (a.author_or_source ?? '').toLowerCase().includes(ql)
                  )
                : [],
            books:
              typeParam === 'all' || typeParam === 'books'
                ? FALLBACK_BOOKS.filter(
                    (b) =>
                      b.title.toLowerCase().includes(ql) ||
                      b.author.toLowerCase().includes(ql) ||
                      b.isbn.toLowerCase().includes(ql) ||
                      b.brand.toLowerCase().includes(ql)
                  )
                : [],
            directory:
              typeParam === 'all' || typeParam === 'directory'
                ? FALLBACK_DIRECTORY_ENTRIES.filter(
                    (d) =>
                      d.name.toLowerCase().includes(ql) ||
                      d.organization.toLowerCase().includes(ql) ||
                      d.sub_category.toLowerCase().includes(ql) ||
                      d.country.toLowerCase().includes(ql)
                  )
                : [],
            standards:
              typeParam === 'all' || typeParam === 'standards'
                ? FALLBACK_STANDARDS.filter(
                    (s) =>
                      s.code.toLowerCase().includes(ql) ||
                      s.title.toLowerCase().includes(ql) ||
                      s.description.toLowerCase().includes(ql)
                  )
                : [],
            community:
              typeParam === 'all' || typeParam === 'community'
                ? [...FALLBACK_EVENTS, ...FALLBACK_NEWS].filter(
                    (c) =>
                      c.title.toLowerCase().includes(ql) ||
                      c.summary.toLowerCase().includes(ql) ||
                      c.location_or_source.toLowerCase().includes(ql)
                  )
                : [],
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void runSearch();
    return () => {
      cancelled = true;
    };
  }, [q, typeParam]);

  const totalCount =
    results.articles.length +
    results.books.length +
    results.directory.length +
    results.standards.length +
    results.community.length;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-6">
      <div className="border-b border-industrial-border pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-industrial-amber">
          Unified Platform Search
        </p>
        <h1 className="text-2xl font-extrabold text-industrial-slate mt-1 flex items-center gap-2">
          <Search className="w-5 h-5 text-industrial-steel" />
          <span>{q ? `Results for "${q}"` : 'Search RubberNeu'}</span>
        </h1>
        {q && !loading && (
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {totalCount} matching record(s) across articles, books, directories, standards &amp; news
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All Results' },
              { id: 'articles', label: `Articles (${results.articles.length})` },
              { id: 'books', label: `Books (${results.books.length})` },
              { id: 'directory', label: `Directories (${results.directory.length})` },
              { id: 'standards', label: `Standards (${results.standards.length})` },
              { id: 'community', label: `News & Events (${results.community.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSearchParams({ q, type: t.id })}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${
                typeParam === t.id
                  ? 'bg-industrial-slate text-white border-industrial-slate'
                  : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {!q ? (
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
          Enter a keyword in the top search bar (e.g. <span className="font-semibold">EPDM</span>,{' '}
          <span className="font-semibold">ISO 37</span>, <span className="font-semibold">Silica</span>,
          or an ISBN) to search across the entire platform.
        </div>
      ) : loading ? (
        <div className="h-48 bg-white border border-industrial-border rounded-lg animate-pulse" />
      ) : totalCount === 0 ? (
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
          No matching records found for <span className="font-semibold">"{q}"</span>.
        </div>
      ) : (
        <div className="space-y-8">
          {results.articles.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-industrial-slate flex items-center gap-2">
                <FileText className="w-4 h-4 text-industrial-amber" />
                Technical Articles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.articles.map((a) => (
                  <Link
                    key={a.id}
                    to={`/articles/${a.category}/${a.slug}`}
                    className="bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-amber transition-colors"
                  >
                    <p className="text-sm font-bold text-industrial-slate">{a.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      By {a.author_or_source ?? 'RubberNeu Technical Editorial'}
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{a.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.books.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-industrial-slate flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-industrial-steel" />
                Book Store
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.books.map((b) => (
                  <Link
                    key={b.id}
                    to={`/bookstore?q=${encodeURIComponent(b.isbn)}`}
                    className="bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-steel transition-colors flex justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-industrial-slate">{b.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {b.author} • ISBN {b.isbn}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-industrial-amber tabular-nums shrink-0">
                      Rs. {Number(b.price_lkr).toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.directory.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-industrial-slate flex items-center gap-2">
                <Building2 className="w-4 h-4 text-industrial-teal" />
                Industry Directory
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.directory.map((d) => (
                  <Link
                    key={d.id}
                    to={SECTION_ROUTES[d.section] ?? '/raw-materials'}
                    className="bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-teal transition-colors"
                  >
                    <p className="text-sm font-bold text-industrial-slate">{d.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {d.organization} • {d.country} ({d.sub_category})
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.standards.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-industrial-slate flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-industrial-amber" />
                Standards Reference
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.standards.map((s) => (
                  <Link
                    key={s.id}
                    to={`/standards?body=${s.standard_body}`}
                    className="bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-amber transition-colors"
                  >
                    <p className="text-sm font-bold text-industrial-slate tabular-nums">{s.code}</p>
                    <p className="text-xs text-slate-600 mt-1">{s.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.community.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-industrial-slate flex items-center gap-2">
                <Calendar className="w-4 h-4 text-industrial-steel" />
                Conferences &amp; Industry News
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.community.map((c) => (
                  <Link
                    key={c.id}
                    to={c.type === 'event' ? '/conferences' : '/news'}
                    className="bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-steel transition-colors"
                  >
                    <p className="text-[11px] font-bold uppercase text-industrial-amber tabular-nums">
                      {c.type} • {c.event_date}
                    </p>
                    <p className="text-sm font-bold text-industrial-slate mt-1">{c.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
