import { PageHero } from '../../components/PageHero';
import { useEffect, useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import { ArticleCard } from './ArticleCard';
import {
  ARTICLE_CATEGORY_META,
  FALLBACK_ARTICLES,
  type ArticleCategory,
  type ArticleSummary,
} from './articleTypes';

interface ArticlesApiResponse {
  success: true;
  data: {
    items: ArticleSummary[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

function isValidCategory(value: string): value is ArticleCategory {
  return value in ARTICLE_CATEGORY_META;
}

export function ArticlesPage() {
  const { category } = useParams();
  const activeCategory: ArticleCategory | 'all' =
    category && isValidCategory(category) ? category : 'all';

  const headingTitle =
    activeCategory === 'all'
      ? 'All Technical Articles & Engineering Briefs'
      : ARTICLE_CATEGORY_META[activeCategory].label;

  const headingDesc =
    activeCategory === 'all'
      ? 'Peer-relevant technical data sheets, compounding studies, rheometry guides, and regulatory compliance briefs.'
      : ARTICLE_CATEGORY_META[activeCategory].description;

  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [activeCategory]);

  useEffect(() => {
    let cancelled = false;

    async function loadArticles() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '12',
        });
        if (activeCategory !== 'all') {
          params.set('category', activeCategory);
        }
        if (appliedQuery) {
          params.set('q', appliedQuery);
        }

        const res = await httpClient.get<ArticlesApiResponse>(`/articles?${params.toString()}`);
        if (!cancelled) {
          setArticles(res.data.items);
          setTotalPages(res.data.pagination.totalPages);
        }
      } catch {
        if (!cancelled) {
          const filtered = FALLBACK_ARTICLES.filter((a) => {
            const matchesCat = activeCategory === 'all' || a.category === activeCategory;
            const matchesQ =
              !appliedQuery ||
              a.title.toLowerCase().includes(appliedQuery.toLowerCase()) ||
              a.summary.toLowerCase().includes(appliedQuery.toLowerCase());
            return matchesCat && matchesQ;
          });
          setArticles(filtered);
          setTotalPages(1);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadArticles();
    return () => {
      cancelled = true;
    };
  }, [activeCategory, appliedQuery, page]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedQuery(searchInput.trim());
  };

  return (
    <>
    <PageHero eyebrow="Technical Articles Hub" title={headingTitle} description={headingDesc}
      image={FALLBACK_ARTICLES.find(article => activeCategory === 'all' || article.category === activeCategory)?.preview_image_url || '/assets/images/Rubber_compounding_in_industrial…_83d7b828.webp'} />
    <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
      <div className="border-b border-industrial-border pb-6 mb-8">


        {/* Category Filter Tabs (All + 5 Categories) + Search */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/articles"
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                activeCategory === 'all'
                  ? 'bg-industrial-amber text-white border-industrial-amber'
                  : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
              }`}
            >
              All
            </Link>
            {(Object.keys(ARTICLE_CATEGORY_META) as ArticleCategory[]).map((slug) => (
              <Link
                key={slug}
                to={`/articles/${slug}`}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                  activeCategory === slug
                    ? 'bg-industrial-amber text-white border-industrial-amber'
                    : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
                }`}
              >
                {ARTICLE_CATEGORY_META[slug].label}
              </Link>
            ))}
          </div>

          <form onSubmit={handleSearch} className="relative w-full lg:w-72">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter articles by keyword..."
              className="w-full h-9 pl-3 pr-9 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
            />
            <button
              type="submit"
              aria-label="Filter articles"
              className="absolute right-1 top-1 h-7 w-7 flex items-center justify-center rounded text-industrial-steel hover:bg-slate-100"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* 4-Column Responsive Visual Document Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 bg-white border border-industrial-border rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
          No technical articles matched your filter in{' '}
          <span className="font-semibold">{headingTitle}</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {/* Validated Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-industrial-border rounded-md disabled:opacity-50 hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="text-xs text-slate-600 tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-industrial-border rounded-md disabled:opacity-50 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}
    </section>
    </>
  );
}
