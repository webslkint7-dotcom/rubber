import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../modules/articles/ArticleCard';
import type { ArticleSummary } from '../modules/articles/articleTypes';
import { BookCard } from '../modules/bookstore/BookCard';
import type { BookItem } from '../modules/bookstore/bookstoreTypes';
import type { EventNewsItem } from '../modules/community/communityTypes';
import { ContentCarousel } from './ContentCarousel';

export function SectionHeading({ index, label, title, to, action }: {
  index: string; label: string; title: string; to?: string; action?: string;
}) {
  return <div data-reveal className="mb-7 flex flex-wrap items-end justify-between gap-3">
    <div>
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#EA580C]">{index} / {label}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
    </div>
    {to && <Link to={to} className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900">
      {action}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
    </Link>}
  </div>;
}

const inset = 'mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10';

export function FeaturedArticles({ articles }: { articles: ArticleSummary[] }) {
  return <section className="border-b border-slate-200 bg-white py-16">
    <div className={inset}>
      <SectionHeading index="01" label="Engineering Data Sheets" title="Featured Technical Articles" to="/articles" action="View all technical articles" />
      <ContentCarousel label="technical articles">
        <div data-stagger className="flex w-full shrink-0 gap-5">
          {articles.map(article => <div key={article.id} className="w-[85%] shrink-0 sm:w-[47%] lg:w-[calc(33.333%_-_14px)]"><ArticleCard article={article} editorial /></div>)}
        </div>
      </ContentCarousel>
    </div>
  </section>;
}

export function HandbookShelf({ books }: { books: BookItem[] }) {
  return <section className="bg-white py-20">
    <div className={inset}>
      <SectionHeading index="03" label="Specialized Bookstore (LKR)" title="Essential Rubber Engineering Handbooks" to="/bookstore" action="Browse full catalog" />
      <ContentCarousel label="engineering handbooks">
        <div data-stagger className="grid w-full shrink-0 grid-flow-col auto-cols-[75%] gap-5 sm:auto-cols-[43%] lg:auto-cols-[calc(25%_-_15px)]">
          {books.map(book => <div key={book.id}><BookCard book={book} portrait /></div>)}
        </div>
      </ContentCarousel>
    </div>
  </section>;
}

function readableDate(date: string) {
  const parsed = new Date(date.slice(0, 10) + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(parsed);
}

function NewsStory({ item, featured }: { item: EventNewsItem; featured: boolean }) {
  return <Link data-card-motion to={'/news/' + item.id} className={'group flex overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-orange-300 ' + (featured ? 'h-full flex-col' : 'flex-col sm:flex-row')}>
    {item.image_url && <div className={'overflow-hidden bg-slate-100 ' + (featured ? 'aspect-[16/9]' : 'aspect-[16/9] sm:aspect-auto sm:w-2/5 sm:shrink-0')}>
      <img src={item.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
    </div>}
    <div className={'flex flex-1 flex-col ' + (featured ? 'p-6 lg:p-8' : 'p-5')}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="font-semibold">{item.location_or_source}</span><span aria-hidden="true">·</span>
        <time className="font-mono" dateTime={item.event_date.slice(0, 10)}>{readableDate(item.event_date)}</time>
      </div>
      <h3 className={'mt-3 font-bold leading-tight text-slate-900 ' + (featured ? 'text-2xl lg:text-3xl' : 'text-lg')}>{item.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.summary}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-slate-700">Read full story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></span>
    </div>
  </Link>;
}

export function NewsMagazine({ news }: { news: EventNewsItem[] }) {
  return <section className="bg-white py-16">
    <div className={inset}>
      <SectionHeading index="04" label="Global Updates" title="Latest Rubber Industry News" to="/news" action="All News" />
      <div data-stagger className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        {news[0] && <NewsStory item={news[0]} featured />}
        <div data-stagger className="grid gap-5">{news.slice(1).map(item => <NewsStory key={item.id} item={item} featured={false} />)}</div>
      </div>
    </div>
  </section>;
}

function countdown(date: string) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((Date.parse(date.slice(0, 10) + 'T00:00:00Z') - today) / 86400000);
  return Number.isFinite(days) && days >= 0 ? (days === 0 ? 'Today' : days + ' days away') : '';
}

export function EventTimeline({ events }: { events: EventNewsItem[] }) {
  return <section className="border-t border-blue-100 bg-[#EFF6FF] py-16">
    <div className={inset}>
      <SectionHeading index="05" label="Conferences & Events" title="Upcoming Conferences & Events" to="/conferences" action="Full Calendar" />
      <div data-stagger className="space-y-3">
        {events.map(event => {
          const date = new Date(event.event_date.slice(0, 10) + 'T12:00:00Z');
          const valid = !Number.isNaN(date.getTime());
          return <article data-card-motion key={event.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <time dateTime={event.event_date.slice(0, 10)} className="flex min-w-24 flex-col items-center justify-center self-start rounded-lg bg-[#0F172A] px-4 py-3 font-mono text-white sm:self-stretch">
              <span className="text-xs font-bold uppercase text-orange-400">{valid ? date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) : '—'}</span>
              <span className="text-2xl font-bold">{valid ? date.getUTCDate() : '—'}</span>
              <span className="text-xs text-slate-300">{valid ? date.getUTCFullYear() : ''}</span>
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-slate-900">{event.title}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4 shrink-0" />{event.location_or_source}</p>
              <p className="mt-2 text-sm text-slate-600">{event.summary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
              {countdown(event.event_date) && <span className="rounded-full bg-blue-50 px-3 py-1 font-mono text-xs text-blue-800">{countdown(event.event_date)}</span>}
              <Link to="/conferences" className="group inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-orange-300">
                Register / Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
              </Link>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
