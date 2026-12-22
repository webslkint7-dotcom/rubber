import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Download, Expand, Share2, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { ReadingProgress } from '../../components/ReadingProgress';
import { ARTICLE_CATEGORY_META, FALLBACK_ARTICLES, type ArticleDetail } from './articleTypes';

export function ArticleDetailPage() {
  const { category = 'rubber_technology', slug = '' } = useParams();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const revealRef = useScrollReveal<HTMLElement>(article?.slug);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function load() {
      const fallback = FALLBACK_ARTICLES.find((item) => item.slug === slug) ?? null;
      try {
        const response = await httpClient.get<{ success: true; data: ArticleDetail }>('/articles/' + encodeURIComponent(slug));
        if (!cancelled) setArticle({ ...response.data, parameters: response.data.parameters ?? fallback?.parameters });
      } catch {
        if (!cancelled) setArticle(fallback);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    try { setBookmarked(localStorage.getItem('article-bookmark:' + slug) === 'true'); } catch { setBookmarked(false); }
    setShareStatus('');
  }, [slug]);

  function toggleBookmark() {
    const next = !bookmarked;
    try { localStorage.setItem('article-bookmark:' + slug, String(next)); } catch { return; }
    setBookmarked(next);
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: article?.title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setShareStatus('Link copied'); }
    } catch { setShareStatus(''); }
  }

  if (loading) return <div className="min-h-96 animate-pulse bg-slate-50 p-8"><div className="h-72 rounded-xl border border-slate-200 bg-white" /></div>;
  if (!article) return <section className="bg-slate-50 p-8 text-slate-900"><h1>Article Not Found</h1><Link to={'/articles/' + category}>Back to Technical Articles</Link></section>;

  const meta = ARTICLE_CATEGORY_META[article.category];
  const diagram = article.diagram_url ?? article.preview_image_url;
  const paragraphs = article.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const related = FALLBACK_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 3);
  const sections = ['Overview', ...(article.parameters?.length ? ['Engineering parameters'] : []), 'Technical discussion'];
  const sectionIds = ['overview', ...(article.parameters?.length ? ['parameters'] : []), 'discussion'];
  const iconButton = 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-slate-400';

  return (
    <article ref={revealRef} className="editorial-reader bg-[#F8FAFC] text-[#0F172A]">
      <ReadingProgress />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <header className="border-b border-slate-200 py-7 sm:py-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <Link to={'/articles/' + article.category} className="inline-flex items-center gap-1.5 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Back to {meta?.label ?? 'Technical Articles'}</Link>
            <span aria-hidden="true">/</span><span>{article.category === 'rubber_technology' && article.title.startsWith('Viscoelasticity') ? 'Viscoelasticity' : article.title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold uppercase tracking-wider text-slate-700">{meta?.label ?? article.category}</span>
            <time dateTime={article.published_at.slice(0, 10)} className="font-mono">Published {article.published_at.slice(0, 10)}</time>
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{article.title}</h1>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-600">{article.author_or_source ?? 'RubberNeu Technical Editorial'}</p>
            <div className="flex items-center gap-2">
              {article.pdf_url && <a href={article.pdf_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"><Download className="h-4 w-4" /> Download PDF</a>}
              <button type="button" onClick={() => void share()} aria-label="Share article" className={iconButton}><Share2 className="h-4 w-4" /></button>
              <button type="button" onClick={toggleBookmark} aria-label="Bookmark article" aria-pressed={bookmarked} className={iconButton}><Bookmark className={'h-4 w-4 ' + (bookmarked ? 'fill-slate-700' : '')} /></button>
              <span role="status" className="text-xs text-slate-500">{shareStatus}</span>
            </div>
          </div>
        </header>
        <div className="grid items-start gap-8 py-8 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
          <div className="max-w-[68ch] space-y-7">
            <section id="overview" className="scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 text-base leading-7 text-slate-600">{article.summary}</section>
            {!!article.parameters?.length && <section id="parameters" className="scroll-mt-28">
              <h2 className="mb-3 text-xl font-semibold tracking-tight">Key Engineering Parameters</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-600"><tr>{['Parameter', 'Typical Value', 'Reference Standard'].map((label) => <th key={label} scope="col" className="px-3 py-3 font-semibold">{label}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-200">{article.parameters.map((row) => <tr key={row.parameter}>
                    <th scope="row" className="px-3 py-3 font-medium">{row.parameter}</th>
                    <td className="px-3 py-3 font-mono text-xs">{row.value}</td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{row.standard ?? '—'}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            </section>}
            <section id="discussion" className="scroll-mt-28 space-y-4 text-base leading-8 text-slate-700" aria-label="Technical discussion">
              {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </section>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-28">
            <figure data-diagram className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {diagram ? <div className="relative p-4">
                <img src={diagram} alt={article.title + ' engineering schematic'} className="max-h-80 w-full object-contain" />
                <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Expand figure" className={'absolute right-3 top-3 ' + iconButton}><Expand className="h-4 w-4" /></button>
              </div> : <p className="p-5 text-sm text-slate-500">No diagram attached</p>}
              <figcaption className="border-t border-slate-200 px-4 py-3 text-xs text-slate-600">Figure 1 — Engineering schematic</figcaption>
              {article.pdf_url && <a href={article.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border-t border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download className="h-4 w-4" /> Reference Data Sheet (PDF)</a>}
            </figure>
            <nav aria-label="On this page" className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="mb-2 text-sm font-semibold">On This Page</h2>
              <ul className="space-y-2 text-sm text-slate-600">{sections.map((section, index) => <li key={section}><a className="hover:text-slate-900 hover:underline" href={'#' + sectionIds[index]}>{section}</a></li>)}</ul>
            </nav>
          </aside>
        </div>
        <section className="border-t border-slate-200 py-8">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">Related Technical Briefs</h2>
          <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <Link key={item.id} to={'/articles/' + item.category + '/' + item.slug} className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-slate-300">
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">{ARTICLE_CATEGORY_META[item.category].label}</span>
            <h3 className="mt-3 font-semibold leading-snug">{item.title}</h3>
          </Link>)}</div>
        </section>
      </div>
      <dialog ref={dialog} aria-label="Expanded engineering figure" className="m-auto h-[95vh] max-h-none w-[95vw] max-w-none rounded-xl border border-slate-200 bg-white p-4 backdrop:bg-slate-900/70">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close figure" className={'absolute right-4 top-4 ' + iconButton}><X className="h-5 w-5" /></button>
        {diagram && <img src={diagram} alt={article.title + ' engineering schematic'} className="h-full w-full object-contain" />}
      </dialog>
    </article>
  );
}
