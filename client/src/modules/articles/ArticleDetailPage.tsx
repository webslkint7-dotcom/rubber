import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Download, FileText, ZoomIn, ZoomOut } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import {
  ARTICLE_CATEGORY_META,
  FALLBACK_ARTICLES,
  type ArticleCategory,
  type ArticleDetail,
} from './articleTypes';

export function ArticleDetailPage() {
  const { category = 'rubber_technology', slug = '' } = useParams();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      try {
        const res = await httpClient.get<{ success: true; data: ArticleDetail }>(
          `/articles/${encodeURIComponent(slug)}`
        );
        if (!cancelled) {
          const fallbackMatch = FALLBACK_ARTICLES.find((a) => a.slug === slug);
          setArticle({
            ...res.data,
            parameters: fallbackMatch?.parameters,
          });
        }
      } catch {
        if (!cancelled) {
          const fallback = FALLBACK_ARTICLES.find((a) => a.slug === slug) ?? null;
          setArticle(fallback);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (slug) {
      void loadDetail();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="h-96 bg-white border border-industrial-border rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!article) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center">
          <h1 className="text-lg font-bold text-industrial-slate">Article Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The requested technical document could not be located.
          </p>
          <Link
            to={`/articles/${category}`}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-industrial-steel hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Technical Articles
          </Link>
        </div>
      </section>
    );
  }

  const categoryMeta = ARTICLE_CATEGORY_META[article.category as ArticleCategory];
  const diagramSrc = article.diagram_url ?? article.preview_image_url;
  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const relatedArticles = FALLBACK_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <article className="w-full px-4 sm:px-6 lg:px-10 py-10">
      <Link
        to={`/articles/${article.category}`}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-industrial-steel hover:underline mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to {categoryMeta?.label ?? 'Technical Articles'}
      </Link>

      {/* Split-Pane Technical Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Pane: Interactive Diagram / PDF Viewer & Download */}
        <div className="lg:col-span-5 bg-white border border-industrial-border rounded-xl overflow-hidden shadow-xs lg:sticky lg:top-28">
          <div className="px-4 py-3 bg-industrial-slate text-white flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Engineering Schematic &amp; PDF
            </span>
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Reset diagram zoom' : 'Zoom diagram'}
              className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white"
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span>{zoomed ? 'Reset' : 'Zoom'}</span>
            </button>
          </div>

          <div className="bg-industrial-surface p-5 border-b border-industrial-border flex flex-col items-center overflow-auto">
            {diagramSrc ? (
              <img
                src={diagramSrc}
                alt={`${article.title} engineering diagram`}
                className={`bg-white border border-industrial-border rounded transition-transform duration-200 ${
                  zoomed ? 'scale-125 cursor-zoom-out' : 'max-h-72 w-auto object-contain cursor-zoom-in'
                }`}
                onClick={() => setZoomed((z) => !z)}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (article.preview_image_url && target.src !== window.location.origin + article.preview_image_url) {
                    target.src = article.preview_image_url;
                  }
                }}
              />
            ) : (
              <div className="py-12 text-slate-400 text-xs">No diagram attached</div>
            )}
            <span className="mt-3 text-[11px] text-slate-500 font-medium">
              Figure 1 — Click schematic to toggle magnification
            </span>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Reference Data Sheet (PDF)</span>
            {article.pdf_url && (
              <a
                href={article.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md bg-industrial-amber text-white hover:bg-amber-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            )}
          </div>
        </div>

        {/* Right Pane: Structured Summary, Key Parameters Table, Content & Related */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-industrial-border rounded-xl p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded bg-amber-50 text-industrial-amber border border-amber-200">
                <FileText className="w-3.5 h-3.5" />
                {categoryMeta?.label ?? article.category}
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                Published {article.published_at.slice(0, 10)}
              </span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-industrial-slate leading-tight">
              {article.title}
            </h1>
            <p className="mt-1.5 text-xs font-semibold text-slate-500">
              Author / Source: {article.author_or_source ?? 'RubberNeu Technical Editorial'}
            </p>

            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed bg-industrial-surface border-l-4 border-industrial-steel p-4 rounded-r">
              {article.summary}
            </p>

            {/* Key Engineering Parameters Table */}
            {article.parameters && article.parameters.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-industrial-slate mb-2">
                  Key Engineering Parameters
                </h2>
                <div className="border border-industrial-border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                    <thead className="bg-industrial-slate text-white">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Parameter</th>
                        <th className="px-3 py-2 font-semibold">Typical Value</th>
                        <th className="px-3 py-2 font-semibold">Reference Standard</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-industrial-border">
                      {article.parameters.map((row) => (
                        <tr key={row.parameter}>
                          <td className="px-3 py-2 font-medium text-industrial-slate">
                            {row.parameter}
                          </td>
                          <td className="px-3 py-2 font-bold text-industrial-steel tabular-nums">
                            {row.value}
                          </td>
                          <td className="px-3 py-2 text-slate-500 tabular-nums">
                            {row.standard ?? '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* XSS-safe plain-text technical prose */}
            <div className="mt-6 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Related Technical Articles */}
          <div className="bg-white border border-industrial-border rounded-xl p-6 shadow-xs">
            <h2 className="text-sm font-bold text-industrial-slate mb-3">
              Related Technical Briefs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/articles/${rel.category}/${rel.slug}`}
                  className="p-3 rounded-lg border border-industrial-border hover:border-industrial-amber transition-colors"
                >
                  <span className="text-[10px] font-bold uppercase text-industrial-amber">
                    {ARTICLE_CATEGORY_META[rel.category].label}
                  </span>
                  <p className="mt-1 text-xs font-bold text-industrial-slate line-clamp-2">
                    {rel.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
