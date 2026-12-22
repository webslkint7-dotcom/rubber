import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Clock, Copy, ExternalLink, Newspaper, Send } from 'lucide-react';
import { motion, useScroll } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import { FALLBACK_NEWS, type EventNewsItem } from './communityTypes';

function formatDate(value: string) {
  const date = new Date(value.slice(0, 10) + 'T12:00:00Z');
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}

function TechnicalText({ text }: { text: string }) {
  return <>{text.split(/(\b\d+(?:\.\d+)?\s?%|\b\d+(?:\.\d+)?\s?°C)/g).map((part, index) =>
    index % 2 ? <span key={index} className="font-mono tabular-nums">{part}</span> : part
  )}</>;
}

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }}
    className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-0.5 origin-left bg-teal-500" />;
}

function NewsletterCard() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error' | 'invalid'>('idle');
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('invalid');
      return;
    }
    setStatus('sending');
    try {
      await httpClient.post('/community/newsletter', { email: email.trim() });
      setEmail('');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }
  return <section className="rounded-2xl border border-slate-200 border-t-4 border-t-teal-600 bg-white p-5 sm:p-6">
    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Send aria-hidden="true" className="h-5 w-5" /></div>
    <h2 className="mt-3 text-lg font-bold tracking-tight text-slate-900">Weekly Elastomer Engineering Briefs</h2>
    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">Standards updates, compounding notes, and new bookstore releases.</p>
    <form onSubmit={subscribe} noValidate className="mt-4 space-y-2.5">
      <label htmlFor="article-newsletter-email" className="block text-sm font-semibold text-slate-700">Email address</label>
      <input id="article-newsletter-email" type="email" required maxLength={255} value={email}
        aria-invalid={status === 'invalid'} aria-describedby="article-newsletter-feedback"
        onChange={event => { setEmail(event.target.value); setStatus('idle'); }} placeholder="you@example.com"
        className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25" />
      <button type="submit" disabled={status === 'sending'} className="min-h-11 w-full rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:opacity-60">
        {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
      </button>
      <p id="article-newsletter-feedback" role="status" className={'text-xs ' + (status === 'error' || status === 'invalid' ? 'text-red-700' : 'text-teal-700')}>
        {status === 'invalid' ? 'Enter a valid email address.' : status === 'error' ? 'Could not subscribe. Please try again.' : status === 'success' ? 'Subscription saved.' : ''}
      </p>
    </form>
  </section>;
}

function ArticleBrief({ article }: { article: EventNewsItem }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  }
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
    <h2 className="text-lg font-bold tracking-tight text-slate-900">Article Brief</h2>
    <dl className="mt-3 divide-y divide-slate-100 text-sm">
      {[['Source', article.location_or_source], ['Published', formatDate(article.event_date)], ['Category', 'Industry News']].map(([label, value]) =>
        <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
          <dt className="text-slate-500">{label}</dt><dd className="font-medium text-slate-800">{value}</dd>
        </div>)}
    </dl>
    <button type="button" onClick={copyLink} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
      {copyStatus === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copyStatus === 'copied' ? 'Link copied' : 'Copy article link'}
    </button>
    {copyStatus === 'error' && <p role="status" className="mt-2 text-xs text-red-700">Could not copy the link. Copy it from your address bar.</p>}
    {copyStatus === 'copied' && <span role="status" className="sr-only">Link copied</span>}
  </section>;
}

export function NewsDetailPage() {
  const { id = '' } = useParams();
  const [article, setArticle] = useState<EventNewsItem | null>(null);
  const [related, setRelated] = useState<EventNewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setArticle(null);
      setRelated([]);
      try {
        const res = await httpClient.get<{ success: true; data: EventNewsItem }>('/community/news/' + encodeURIComponent(id));
        if (!cancelled) setArticle(res.data);
      } catch {
        if (!cancelled) setArticle(FALLBACK_NEWS.find(item => String(item.id) === id) ?? null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (id) void load();
    else setLoading(false);
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    async function loadRelated() {
      let list: EventNewsItem[];
      try {
        const res = await httpClient.get<{ success: true; data: EventNewsItem[] }>('/community/news');
        list = res.data;
      } catch {
        list = FALLBACK_NEWS;
      }
      if (!cancelled) setRelated(list.filter(item => String(item.id) !== id).slice(0, 3));
    }
    void loadRelated();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="bg-slate-50 px-4 py-12"><div role="status" aria-label="Loading article" className="mx-auto h-96 max-w-7xl animate-pulse rounded-2xl border border-slate-200 bg-white" /></div>;
  if (!article) return <section className="bg-slate-50 px-4 py-14">
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-xl font-bold text-slate-900">News Article Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">The requested news article could not be located.</p>
      <Link to="/news" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Industry News</Link>
    </div>
  </section>;

  const bodyText = article.content || article.summary + '\n\nReported by ' + article.location_or_source + ' on ' + article.event_date + '.';
  const paragraphs = bodyText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const minutes = Math.max(1, Math.ceil(bodyText.split(/\s+/).filter(Boolean).length / 220));

  return <div className="min-h-screen bg-[#F8FAFC] pb-14">
    <ReadingProgress />
    <article className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600">
        <Link to="/" className="hover:text-teal-700">Home</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
        <span>Events &amp; News</span><ChevronRight className="h-3 w-3" aria-hidden="true" />
        <Link to="/news" className="text-teal-700 hover:underline">Industry News</Link>
      </nav>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/news" className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-teal-700 hover:underline"><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to Industry News</Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600"><Clock aria-hidden="true" className="h-4 w-4" /> {minutes} min read</span>
      </div>
      <header className="mt-5 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-600">
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">Industry News</span>
          <span className="inline-flex items-center gap-1.5"><Newspaper aria-hidden="true" className="h-4 w-4" />{article.location_or_source}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <time dateTime={article.event_date.slice(0, 10)} className="font-mono text-xs tabular-nums">{formatDate(article.event_date)}</time>
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"><TechnicalText text={article.title} /></h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-xl"><TechnicalText text={article.summary} /></p>
      </header>
      {article.image_url && <figure className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="aspect-[16/9] max-h-[430px] overflow-hidden bg-slate-100 sm:aspect-[21/9]">
          <img src={article.image_url} alt={article.title} className="h-full w-full object-cover" />
        </div>
        <figcaption className="px-4 py-2.5 text-xs text-slate-500">Industry illustration · {article.location_or_source}</figcaption>
      </figure>}
      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[minmax(0,2.1fr)_minmax(260px,1fr)] lg:gap-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-[68ch]">
            <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Key takeaway</p>
              <p className="mt-2 text-base leading-7 text-slate-800">{article.summary}</p>
            </div>
            <div className="mt-6 space-y-5 text-base leading-[1.75] text-slate-700 sm:text-[17px]">
              {paragraphs.map((paragraph, index) => <p key={index} className="whitespace-pre-line"><TechnicalText text={paragraph} /></p>)}
            </div>
            <section className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <h2 className="text-sm font-bold text-slate-900">Source attribution</h2>
              <p className="mt-1 text-sm text-slate-600">{article.location_or_source} · {formatDate(article.event_date)}</p>
              {article.external_url && <a href={article.external_url} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-teal-700 hover:underline">
                Visit Original Source <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>}
            </section>
          </div>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24">
          <ArticleBrief key={article.id} article={article} />
          <NewsletterCard />
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900"><BookOpen aria-hidden="true" className="h-4 w-4 text-teal-700" /> Related Standards &amp; Books</h2>
            <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
              <Link to="/standards" className="rounded-lg bg-slate-100 px-3 py-2 text-teal-700 hover:bg-teal-50">Standards →</Link>
              <Link to="/bookstore" className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800 hover:bg-amber-100">Book Store (Rs.) →</Link>
            </div>
          </section>
        </aside>
      </div>
      {related.length > 0 && <section className="mt-10 sm:mt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
          <div><p className="text-xs font-bold uppercase tracking-wider text-teal-700">From the news desk</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Related industry news</h2></div>
          <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">All news <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {related.map(item => <Link key={item.id} to={'/news/' + item.id} className="group flex overflow-hidden rounded-xl border border-slate-200 bg-white transition-[border-color,box-shadow] hover:border-teal-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
            {item.image_url && <img src={item.image_url} alt="" loading="lazy" className="w-24 shrink-0 object-cover sm:w-28" />}
            <div className="min-w-0 p-4">
              <time dateTime={item.event_date.slice(0, 10)} className="font-mono text-xs text-slate-500">{formatDate(item.event_date)}</time>
              <h3 className="mt-1.5 text-sm font-semibold leading-snug text-slate-900 group-hover:text-teal-700">{item.title}</h3>
            </div>
          </Link>)}
        </div>
      </section>}
    </article>
  </div>;
}
