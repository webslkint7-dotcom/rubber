import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ARTICLE_CATEGORY_META, type ArticleSummary } from './articleTypes';

interface ArticleCardProps {
  article: ArticleSummary;
  editorial?: boolean;
}

export function ArticleCard({ article, editorial = false }: ArticleCardProps) {
  const categoryLabel =
    ARTICLE_CATEGORY_META[article.category]?.label ?? article.category;

  return (
    <Link
      to={`/articles/${article.category}/${article.slug}`}
      className={editorial ? 'group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-sm motion-reduce:transform-none' : 'group bg-white border border-industrial-border rounded-lg overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-industrial-amber transition-all duration-200 flex flex-col h-full'}
    >
      {/* Top Visual Image / Diagram Preview */}
      <div className={'relative flex items-center justify-center overflow-hidden border-b border-slate-200 bg-slate-100 ' + (editorial ? 'aspect-video' : 'aspect-[16/10]')}>
        {article.preview_image_url ? (
          <img
            src={article.preview_image_url}
            alt={`${article.title} technical preview`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400">
            <FileText className="w-10 h-10 mb-1" />
            <span className="text-[11px] font-medium">Technical Document</span>
          </div>
        )}
        {editorial && <span className="absolute bottom-3 left-3 rounded-full border border-white/30 bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">{categoryLabel}</span>}
      </div>

      {/* Centered Title + Author/Source Underneath (FR-06) */}
      <div className={editorial ? 'flex flex-1 flex-col items-start justify-between p-5 text-left' : 'p-4 flex-1 flex flex-col items-center justify-between text-center'}>
        <div>
          {!editorial && <>
          <span className="text-[10px] font-bold uppercase tracking-wider text-industrial-teal mb-1.5 block">
            {categoryLabel}
          </span>
          </>}
          <h2 className="text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-slate-700">
            {article.title}
          </h2>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            By {article.author_or_source ?? 'RubberNeu Technical Editorial'}
          </p>
        </div>
        <span className="mt-3 text-xs font-semibold text-slate-600 transition-colors group-hover:text-orange-700">
          Read Technical Brief <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">→</span>
        </span>
      </div>
    </Link>
  );
}
