import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, ExternalLink, Newspaper, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import { FALLBACK_NEWS, type EventNewsItem } from './communityTypes';

export function NewsDetailPage() {
  const { id = '' } = useParams();
  const [article, setArticle] = useState<EventNewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadNewsItem() {
      setLoading(true);
      try {
        const res = await httpClient.get<{ success: true; data: EventNewsItem }>(
          `/community/news/${encodeURIComponent(id)}`
        );
        if (!cancelled) setArticle(res.data);
      } catch {
        if (!cancelled) {
          const fallback = FALLBACK_NEWS.find((n) => String(n.id) === id) ?? null;
          setArticle(fallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (id) {
      void loadNewsItem();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="h-96 bg-white border border-industrial-border rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!article) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-14">
        <div className="max-w-xl mx-auto bg-white border border-industrial-border rounded-xl p-8 text-center">
          <h1 className="text-lg font-bold text-industrial-slate">News Article Not Found</h1>
          <p className="mt-2 text-xs text-slate-600">
            The requested news article could not be located.
          </p>
          <Link
            to="/news"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-industrial-steel hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Industry News</span>
          </Link>
        </div>
      </section>
    );
  }

  const bodyText =
    article.content ||
    `${article.summary}\n\nReported by ${article.location_or_source} on ${article.event_date}.`;

  const paragraphs = bodyText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="w-full px-4 sm:px-6 lg:px-10 py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-industrial-steel hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Industry News</span>
        </Link>

        <div className="bg-white border border-industrial-border rounded-2xl overflow-hidden shadow-sm">
          {article.image_url && (
            <div className="w-full h-64 sm:h-80 bg-industrial-surface border-b border-industrial-border overflow-hidden">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-industrial-amber border border-amber-200 font-bold uppercase tracking-wider text-[10px]">
                <Newspaper className="w-3.5 h-3.5" />
                Industry News
              </span>

              <div className="flex flex-wrap items-center gap-4 text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-industrial-steel">
                  <User className="w-3.5 h-3.5" />
                  {article.location_or_source}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" />
                  {article.event_date}
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-industrial-slate leading-tight">
              {article.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed bg-industrial-surface border-l-4 border-industrial-amber p-4 rounded-r">
              {article.summary}
            </p>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed pt-2">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {article.external_url && (
              <div className="pt-5 border-t border-industrial-border">
                <a
                  href={article.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-industrial-slate text-white rounded-md hover:bg-slate-800 transition-colors"
                >
                  <span>Visit Original Source</span>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
