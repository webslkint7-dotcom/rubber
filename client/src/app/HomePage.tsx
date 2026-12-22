import { useEffect, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ArrowRight, Cog, Factory, FlaskConical, Layers, Package, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { httpClient } from '../services/httpClient';
import { FALLBACK_ARTICLES, type ArticleSummary } from '../modules/articles/articleTypes';
import { HomeHero } from '../components/HomeHero';
import { EditorialBand } from '../components/EditorialBand';
import { FeaturedArticles, HandbookShelf, NewsMagazine, EventTimeline, SectionHeading } from '../components/HomeSections';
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

export function CountUpMetric({ target, suffix = '+' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return (
    <span className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

export function HomePage() {
  const revealRef = useScrollReveal<HTMLElement>();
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

  return <main ref={revealRef} className="home-editorial bg-[#F8FAFC]">
    <HomeHero />
    <FeaturedArticles articles={featuredArticles} />
    <EditorialBand variant={0} />
    <section className="bg-[#F1F5F9] py-16">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <SectionHeading index="02" label="Supply Chain & Compliance" title="Rubber Industry Ecosystem" />
        <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {BENTO_ECOSYSTEM.map((item, index) => <Link key={item.to} to={item.to}
            className={'group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_0_24px_rgba(234,88,12,0.10)] motion-reduce:transform-none ' + (index < 2 ? 'lg:col-span-6' : 'lg:col-span-3')}>
            <span className="mb-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-3"><item.icon className="h-5 w-5 text-slate-700" /></span>
            <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            <ArrowRight className="mt-4 h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
          </Link>)}
        </div>
      </div>
    </section>
    <EditorialBand variant={1} />
    <HandbookShelf books={featuredBooks} />
    <EditorialBand variant={2} />
    <NewsMagazine news={latestNews} />
    <EventTimeline events={upcomingEvents} />
  </main>;
}
