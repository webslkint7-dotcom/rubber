import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Cog,
  Factory,
  FlaskConical,
  Layers,
  MapPin,
  Newspaper,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { httpClient } from '../services/httpClient';
import { ArticleCard } from '../modules/articles/ArticleCard';
import { FALLBACK_ARTICLES, type ArticleSummary } from '../modules/articles/articleTypes';
import { BookCard } from '../modules/bookstore/BookCard';
import { FALLBACK_BOOKS, type BookItem } from '../modules/bookstore/bookstoreTypes';
import { FALLBACK_EVENTS, FALLBACK_NEWS, type EventNewsItem } from '../modules/community/communityTypes';

const BENTO_ECOSYSTEM = [
  {
    title: 'Raw Materials',
    desc: 'Natural & synthetic elastomers, carbon black, silicas, accelerators & curatives.',
    to: '/raw-materials',
    icon: Layers,
  },
  {
    title: 'Processing & Testing Machinery',
    desc: 'Banbury mixers, injection presses, MDR rheometers, tensile & ozone chambers.',
    to: '/equipment',
    icon: Cog,
  },
  {
    title: 'Manufacturers',
    desc: 'Compression, transfer, injection moulding, extrusion, and rubber-to-metal bonding.',
    to: '/manufacturers',
    icon: Factory,
  },
  {
    title: 'Rubber Products',
    desc: 'Industrial hoses, O-rings, gaskets, profiles, diaphragms, mounts & coated fabrics.',
    to: '/products',
    icon: Package,
  },
  {
    title: 'Testing Laboratories',
    desc: 'ISO/IEC 17025 accredited physical, chemical, DMA & failure analysis labs.',
    to: '/laboratories',
    icon: FlaskConical,
  },
  {
    title: 'International Standards',
    desc: 'Searchable BS ISO, ASTM, MIL, DTD, AMS, and Fire & Rail specification index.',
    to: '/standards',
    icon: ShieldCheck,
  },
];

export function HomePage() {
  const [featuredArticles, setFeaturedArticles] = useState<ArticleSummary[]>(
    FALLBACK_ARTICLES.slice(0, 4)
  );
  const [featuredBooks, setFeaturedBooks] = useState<BookItem[]>(FALLBACK_BOOKS.slice(0, 4));
  const [latestNews, setLatestNews] = useState<EventNewsItem[]>(FALLBACK_NEWS.slice(0, 3));
  const [upcomingEvents, setUpcomingEvents] = useState<EventNewsItem[]>(
    FALLBACK_EVENTS.slice(0, 3)
  );

  useEffect(() => {
    let cancelled = false;

    async function hydrateHome() {
      const [artRes, bookRes, newsRes, evRes] = await Promise.allSettled([
        httpClient.get<{ success: true; data: { items: ArticleSummary[] } }>(
          '/articles?limit=4'
        ),
        httpClient.get<{ success: true; data: { items: BookItem[] } }>(
          '/bookstore/books?limit=4'
        ),
        httpClient.get<{ success: true; data: EventNewsItem[] }>('/community/news'),
        httpClient.get<{ success: true; data: EventNewsItem[] }>('/community/events'),
      ]);

      if (cancelled) return;
      if (artRes.status === 'fulfilled' && artRes.value.data.items.length > 0) {
        setFeaturedArticles(artRes.value.data.items.slice(0, 4));
      }
      if (bookRes.status === 'fulfilled' && bookRes.value.data.items.length > 0) {
        setFeaturedBooks(bookRes.value.data.items.slice(0, 4));
      }
      if (newsRes.status === 'fulfilled' && newsRes.value.data.length > 0) {
        setLatestNews(newsRes.value.data.slice(0, 3));
      }
      if (evRes.status === 'fulfilled' && evRes.value.data.length > 0) {
        setUpcomingEvents(evRes.value.data.slice(0, 3));
      }
    }

    void hydrateHome();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Full-Bleed Background Hero Section */}
      <section className="relative bg-industrial-slate text-white border-b border-slate-800 overflow-hidden">
        <img
          src="/assets/images/Rubber_manufacturing_facility_pr…_02e0e813.webp"
          alt="Industrial rubber manufacturing and compounding facility"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/80 to-slate-950/55"
        />

        <div className="relative w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-24">
          <div className="max-w-3xl space-y-4 sm:space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30 backdrop-blur-xs">
              RubberNeu — Everything About Rubber.
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
              Technical Intelligence &amp; Supply Hub for the Rubber Industry
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              Peer-relevant compounding &amp; characterization briefs, a specialized technical bookstore
              priced in Sri Lankan Rupees (Rs.), verified raw material &amp; machinery directories,
              accredited testing labs, and BS ISO / ASTM standards.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/articles"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-md bg-industrial-amber text-white hover:bg-amber-700 shadow-sm transition-colors"
              >
                <span>Explore Technical Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/bookstore"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-md bg-white/10 text-white border border-white/30 backdrop-blur-xs hover:bg-white/20 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Browse Book Store</span>
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              {[
                { label: 'Compounding', to: '/articles/compounding' },
                { label: 'MDR & Testing', to: '/articles/testing_characterization' },
                { label: 'BS ISO & ASTM', to: '/standards' },
                { label: 'Raw Materials', to: '/raw-materials' },
              ].map((pill) => (
                <Link
                  key={pill.to}
                  to={pill.to}
                  className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-900/70 text-slate-200 border border-slate-700 hover:border-amber-400 hover:text-amber-300 transition-colors backdrop-blur-xs"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Technical Articles (4-Column Visual Data Sheet Grid) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-industrial-border pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-amber">
              Engineering Data Sheets
            </p>
            <h2 className="text-2xl font-extrabold text-industrial-slate mt-0.5">
              Featured Technical Articles
            </h2>
          </div>
          <Link
            to="/articles"
            className="inline-flex items-center gap-1 text-xs font-bold text-industrial-steel hover:underline"
          >
            <span>View all technical articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      {/* 3. Industry Ecosystem Quick-Jump Grid (6 Bento Cards) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
        <div className="border-b border-industrial-border pb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-industrial-steel">
            Supply Chain &amp; Compliance
          </p>
          <h2 className="text-2xl font-extrabold text-industrial-slate mt-0.5">
            Rubber Industry Ecosystem
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENTO_ECOSYSTEM.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group bg-white border border-industrial-border rounded-lg p-6 hover:border-industrial-amber hover:shadow-md transition-all flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-lg bg-industrial-surface border border-industrial-border flex items-center justify-center shrink-0 group-hover:bg-amber-50 group-hover:border-amber-200 transition-colors">
                <item.icon className="w-5 h-5 text-industrial-slate group-hover:text-industrial-amber transition-colors" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-industrial-slate group-hover:text-industrial-amber transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Book Store Row (4-Column E-Commerce Cards) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-industrial-border pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-amber">
              Specialized Technical Bookstore (LKR)
            </p>
            <h2 className="text-2xl font-extrabold text-industrial-slate mt-0.5">
              Essential Rubber Engineering Handbooks
            </h2>
          </div>
          <Link
            to="/bookstore"
            className="inline-flex items-center gap-1 text-xs font-bold text-industrial-steel hover:underline"
          >
            <span>Browse full catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* 5. Bottom Split Feed: News (Left) & Conferences (Right) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Latest Rubber Industry News */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-industrial-border pb-3">
            <h2 className="text-lg font-extrabold text-industrial-slate flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-industrial-steel" />
              <span>Latest Rubber Industry News</span>
            </h2>
            <Link to="/news" className="text-xs font-bold text-industrial-steel hover:underline">
              All News →
            </Link>
          </div>

          <div className="space-y-3">
            {latestNews.map((item) => (
              <Link
                key={item.id}
                to={`/news/${item.id}`}
                className="group bg-white border border-industrial-border rounded-lg p-4 hover:border-industrial-steel hover:shadow-sm transition-all flex flex-col sm:flex-row gap-3 sm:gap-4"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-40 sm:w-24 sm:h-24 rounded-md object-cover shrink-0 border border-industrial-border"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-industrial-steel truncate">
                      {item.location_or_source}
                    </span>
                    <span className="tabular-nums shrink-0">{item.event_date}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-industrial-slate group-hover:text-industrial-steel transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {item.summary}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-industrial-amber">
                    Read full story →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Conferences & Events */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-industrial-border pb-3">
            <h2 className="text-lg font-extrabold text-industrial-slate flex items-center gap-2">
              <Calendar className="w-5 h-5 text-industrial-amber" />
              <span>Upcoming Conferences &amp; Events</span>
            </h2>
            <Link
              to="/conferences"
              className="text-xs font-bold text-industrial-steel hover:underline"
            >
              Full Calendar →
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingEvents.map((ev) => (
              <article
                key={ev.id}
                className="bg-white border border-industrial-border rounded-lg p-4 border-l-4 border-l-industrial-amber flex flex-col sm:flex-row gap-3 sm:gap-4"
              >
                {ev.image_url && (
                  <img
                    src={ev.image_url}
                    alt={ev.title}
                    loading="lazy"
                    className="w-full h-40 sm:w-24 sm:h-24 rounded-md object-cover shrink-0 border border-industrial-border"
                  />
                )}
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[11px] gap-2">
                    <span className="font-bold text-industrial-amber tabular-nums shrink-0">
                      {ev.event_date}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {ev.location_or_source}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-industrial-slate">{ev.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {ev.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
