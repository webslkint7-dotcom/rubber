import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Newspaper, PenLine, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { EventNewsItem } from './communityTypes';

function displayDate(value: string) {
  const date = new Date(value.slice(0, 10) + 'T12:00:00Z');
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}

function NewsMeta({ item }: { item: EventNewsItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
      <span className="inline-flex items-center gap-1.5"><Newspaper aria-hidden="true" className="h-3.5 w-3.5" />{item.location_or_source}</span>
      <span aria-hidden="true" className="text-slate-300">•</span>
      <time dateTime={item.event_date.slice(0, 10)} className="inline-flex items-center gap-1.5 tabular-nums">
        <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />{displayDate(item.event_date)}
      </time>
    </div>
  );
}

function NewsStory({ item, featured, fallbackImage }: { item: EventNewsItem; featured?: boolean; fallbackImage: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.article
      initial={false}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2 }}
      className={featured ? 'min-w-0' : 'h-full min-w-0'}
    >
      <Link to={'/news/' + item.id}
        className={'group flex h-full overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-orange-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 ' +
          (featured ? 'flex-col md:flex-row' : 'flex-col')}>
        <div className={'relative overflow-hidden bg-slate-200 ' + (featured ? 'aspect-[16/9] md:aspect-auto md:min-h-[340px] md:w-[55%] md:shrink-0' : 'aspect-[16/9]')}>
          <img src={item.image_url || fallbackImage} alt="" loading={featured ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" />
          {featured && <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-slate-950/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-400" /> Latest briefing
          </span>}
        </div>
        <div className={'flex min-w-0 flex-1 flex-col ' + (featured ? 'justify-center p-6 sm:p-8 lg:p-10' : 'p-5 sm:p-6')}>
          <NewsMeta item={item} />
          <h2 className={'mt-3 font-bold tracking-tight text-slate-900 transition-colors group-hover:text-orange-700 ' +
            (featured ? 'text-2xl leading-tight sm:text-3xl lg:text-4xl' : 'text-lg leading-snug')}>
            {item.title}
          </h2>
          <p className={'mt-3 leading-relaxed text-slate-600 ' + (featured ? 'text-sm sm:text-base' : 'text-sm')}>{item.summary}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-orange-700">
            Read full article <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

export function IndustryNewsPage({ items, loading, fallbackImage, canWrite }: {
  items: EventNewsItem[]; loading: boolean; fallbackImage: string; canWrite: boolean;
}) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? items.filter((item) => [item.title, item.summary, item.location_or_source].some((value) => value.toLowerCase().includes(term))) : items;
  }, [items, query]);
  const [featured, ...remaining] = filtered;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-14">
      <header className="relative isolate overflow-hidden border-b border-slate-800 bg-[#0B1120] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_10%,rgba(234,88,12,0.19),transparent_52%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(to_left,black,transparent_80%)]" />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-300">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> RubberNeu / Editorial desk
              </div>
              <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">Industry News</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Regulatory updates, sustainable compounding breakthroughs, and the latest developments across the rubber industry.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex min-h-12 items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-3.5 focus-within:border-orange-400">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-300" />
                <span className="sr-only">Search news</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search news or sources"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-slate-300 focus:outline-none sm:w-52" />
                {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="rounded p-1 text-slate-300 hover:text-white"><X className="h-4 w-4" /></button>}
              </label>
              {canWrite && <Link to="/account" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">
                <PenLine aria-hidden="true" className="h-4 w-4" /> Write news
              </Link>}
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 sm:pt-10 lg:px-10">
        {loading ? (
          <div role="status" aria-label="Loading news" className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ) : !featured ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <Newspaper className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{query ? 'No matching articles' : 'No news published yet'}</h2>
            <p className="mt-1 text-sm text-slate-600">{query ? 'Try a different title, keyword, or source.' : 'Check back for new industry briefings.'}</p>
            {query && <button type="button" onClick={() => setQuery('')} className="mt-4 text-sm font-semibold text-orange-700 hover:underline">Clear search</button>}
          </div>
        ) : (
          <>
            <NewsStory item={featured} featured fallbackImage={fallbackImage} />
            {remaining.length > 0 && <section aria-label="More industry news" className="mt-10 sm:mt-14">
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">The news desk</p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">More industry stories</h2>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500">{remaining.length} {remaining.length === 1 ? 'article' : 'articles'}</span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {remaining.map((item) => <NewsStory key={item.id} item={item} fallbackImage={fallbackImage} />)}
              </div>
            </section>}
          </>
        )}
      </div>
    </div>
  );
}
