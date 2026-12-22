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
    image: "/assets/images/Natural_rubber_sheets_on_table_9e328c4b.webp",
  },
  {
    title: 'Processing & Testing Machinery',
    desc: 'Banbury mixers, injection presses, MDR rheometers, tensile & ozone chambers.',
    to: '/equipment',
    icon: Cog,
    image: "/assets/images/Heavy_rubber_mixer_in_factory_bd95af8a.webp",
  },
  {
    title: 'Manufacturers',
    desc: 'Compression, transfer, injection moulding, extrusion, and rubber-to-metal bonding.',
    to: '/manufacturers',
    icon: Factory,
    image: "/assets/images/Rubber_injection_molding_in_action_5fa2aa98.webp",
  },
  {
    title: 'Rubber Products',
    desc: 'Industrial hoses, O-rings, gaskets, profiles, diaphragms, mounts & coated fabrics.',
    to: '/products',
    icon: Package,
    image: "/assets/images/Industrial_rubber_hoses_displayed_7663b244.webp",
  },
  {
    title: 'Testing Laboratories',
    desc: 'ISO/IEC 17025 accredited physical, chemical, DMA & failure analysis labs.',
    to: '/laboratories',
    icon: FlaskConical,
    image: "/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp",
  },
  {
    title: 'International Standards',
    desc: 'Searchable BS ISO, ASTM, MIL, DTD, AMS, and Fire & Rail specification index.',
    to: '/standards',
    icon: ShieldCheck,
    image: "/assets/images/Academic_handbook_on_studio_surface_7724bd67.webp",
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
    <section className="relative overflow-hidden border-y border-slate-200 bg-[#F1F5F9] py-16 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 bg-[linear-gradient(rgba(100,116,139,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(100,116,139,0.10)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <SectionHeading index="02" label="Supply Chain & Compliance" title="Rubber Industry Ecosystem" />
        <p className="-mt-2 mb-6 max-w-2xl text-sm leading-relaxed text-slate-600 sm:mb-8 sm:text-base">
          Explore the materials, equipment, expertise and standards behind the rubber industry.
        </p>
        <div data-stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {BENTO_ECOSYSTEM.map((item, index) => <Link key={item.to} to={item.to}
            className={'group relative isolate flex overflow-hidden rounded-2xl border border-slate-700/20 bg-slate-900 text-white shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 motion-reduce:transform-none ' +
              (index < 2 ? 'min-h-[280px] sm:min-h-[320px] xl:col-span-2' : 'min-h-[240px] sm:min-h-[250px]')}>
            <img src={item.image} alt="" loading="lazy"
              className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" />
            <div aria-hidden="true" className="absolute inset-0 z-[1] bg-gradient-to-t from-[#0B1120]/95 via-[#0B1120]/55 to-[#0B1120]/15" />
            <div className="relative z-10 flex w-full flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-slate-950/35 text-white backdrop-blur-md">
                  <item.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/25 bg-slate-950/35 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white backdrop-blur-md">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="mt-6 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h3 className={'font-bold leading-tight tracking-tight text-white ' + (index < 2 ? 'text-2xl sm:text-3xl' : 'text-xl')}>
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-100">{item.desc}</p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-orange-300 backdrop-blur-sm transition-colors group-hover:border-orange-400 group-hover:bg-orange-500 group-hover:text-white">
                  <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </span>
              </div>
            </div>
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
