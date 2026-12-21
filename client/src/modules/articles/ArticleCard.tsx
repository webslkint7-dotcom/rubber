import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ARTICLE_CATEGORY_META, type ArticleSummary } from './articleTypes';

interface ArticleCardProps {
  article: ArticleSummary;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const categoryLabel =
    ARTICLE_CATEGORY_META[article.category]?.label ?? article.category;

  return (
    <Link
      to={`/articles/${article.category}/${article.slug}`}
      className="group bg-white border border-industrial-border rounded-lg overflow-hidden shadow-sm hover:shadow-md hover:border-industrial-teal transition-all flex flex-col"
    >
      {/* Top Visual Image / Diagram Preview */}
      <div className="bg-industrial-surface border-b border-industrial-border aspect-[16/10] flex items-center justify-center overflow-hidden">
        {article.preview_image_url ? (
          <img
            src={article.preview_image_url}
            alt={`${article.title} technical preview`}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400">
            <FileText className="w-10 h-10 mb-1" />
            <span className="text-[11px] font-medium">Technical Document</span>
          </div>
        )}
      </div>

      {/* Centered Title + Author/Source Underneath (FR-06) */}
      <div className="p-4 flex-1 flex flex-col items-center justify-between text-center">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-industrial-teal mb-1.5 block">
            {categoryLabel}
          </span>
          <h2 className="text-sm font-semibold text-industrial-slate group-hover:text-industrial-teal transition-colors leading-snug">
            {article.title}
          </h2>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            By {article.author_or_source ?? 'RubberNeu Technical Editorial'}
          </p>
        </div>
        <span className="mt-3 text-[11px] font-medium text-slate-500 group-hover:text-industrial-amber transition-colors">
          Read Technical Brief →
        </span>
      </div>
    </Link>
  );
}
