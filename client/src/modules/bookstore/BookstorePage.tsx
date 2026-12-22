import { PageHero } from '../../components/PageHero';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useCart } from '../../app/CartProvider';
import { httpClient } from '../../services/httpClient';
import { BookCard } from './BookCard';
import {
  FALLBACK_BOOKS,
  type BookFiltersState,
  type BookItem,
  type FacetItem,
} from './bookstoreTypes';
import { FilterSidebar } from './FilterSidebar';

interface BooksApiResponse {
  success: true;
  data: {
    items: BookItem[];
    facets: {
      brands: FacetItem[];
      publishers: FacetItem[];
    };
    pagination?: { totalPages: number };
  };
}

const DEFAULT_FILTERS: BookFiltersState = {
  inStockOnly: false,
  deliveryOnly: false,
  collectionOnly: false,
  minPrice: '',
  maxPrice: '',
  selectedCategories: [],
  selectedBrands: [],
  selectedPublishers: [],
  sort: 'featured',
};

function buildFacets(items: BookItem[], field: 'category' | 'brand' | 'publisher'): FacetItem[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const val = item[field];
    map.set(val, (map.get(val) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, item_count]) => ({ name, item_count }));
}

export function BookstorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlistIds } = useCart();

  const urlQuery = searchParams.get('q') ?? '';
  const viewMode = searchParams.get('view');

  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);
  const [filters, setFilters] = useState<BookFiltersState>(DEFAULT_FILTERS);
  const [books, setBooks] = useState<BookItem[]>([]);
  const [catalogBooks, setCatalogBooks] = useState<BookItem[]>(FALLBACK_BOOKS);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterDialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const dialog = filterDialog.current;
    if (!dialog) return;
    if (mobileFiltersOpen && !dialog.open) dialog.showModal();
    if (!mobileFiltersOpen && dialog.open) dialog.close();
  }, [mobileFiltersOpen]);

  useEffect(() => {
    setSearchDraft(urlQuery);
    setDebouncedQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchDraft.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  useEffect(() => {
    let cancelled = false;

    async function fetchBooks() {
      setLoading(true);
      try {
        const apiSort = filters.sort === 'featured' ? 'title_asc' : filters.sort;
        const params = new URLSearchParams({ sort: apiSort, limit: '50' });
        if (debouncedQuery) params.set('q', debouncedQuery);
        if (filters.inStockOnly) params.set('inStock', 'true');
        if (filters.deliveryOnly) params.set('delivery', 'true');
        if (filters.collectionOnly) params.set('collection', 'true');
        if (filters.minPrice) params.set('minPrice', filters.minPrice);
        if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
        if (filters.selectedBrands.length > 0) params.set('brand', filters.selectedBrands.join(','));
        if (filters.selectedPublishers.length > 0) {
          params.set('publisher', filters.selectedPublishers.join(','));
        }

        const res = await httpClient.get<BooksApiResponse>(`/bookstore/books?${params.toString()}`);
        const allItems = [...res.data.items];
        for (let page = 2; page <= (res.data.pagination?.totalPages ?? 1); page++) {
          params.set('page', String(page));
          const next = await httpClient.get<BooksApiResponse>(`/bookstore/books?${params.toString()}`);
          allItems.push(...next.data.items);
        }
        if (!cancelled) {
          if (!debouncedQuery && !filters.inStockOnly && !filters.deliveryOnly && !filters.collectionOnly && !filters.minPrice && !filters.maxPrice && !filters.selectedBrands.length && !filters.selectedPublishers.length) {
            setCatalogBooks(allItems);
          }
          const items =
            filters.selectedCategories.length > 0
              ? allItems.filter((b) => filters.selectedCategories.includes(b.category))
              : allItems;
          setBooks(items);
        }
      } catch {
        if (!cancelled) {
          const filtered = FALLBACK_BOOKS.filter((b) => {
            const q = debouncedQuery.toLowerCase();
            const matchesQ =
              !q ||
              b.title.toLowerCase().includes(q) ||
              b.author.toLowerCase().includes(q) ||
              b.publisher.toLowerCase().includes(q) ||
              b.category.toLowerCase().includes(q) ||
              b.isbn.toLowerCase().includes(q) ||
              b.brand.toLowerCase().includes(q);
            if (!matchesQ) return false;
            if (filters.inStockOnly && b.stock_qty <= 0) return false;
            if (filters.deliveryOnly && !b.delivery_available) return false;
            if (filters.collectionOnly && !b.collection_available) return false;
            const price = Number(b.price_lkr);
            if (filters.minPrice && price < Number(filters.minPrice)) return false;
            if (filters.maxPrice && price > Number(filters.maxPrice)) return false;
            if (
              filters.selectedCategories.length > 0 &&
              !filters.selectedCategories.includes(b.category)
            ) {
              return false;
            }
            if (filters.selectedBrands.length > 0 && !filters.selectedBrands.includes(b.brand)) {
              return false;
            }
            if (
              filters.selectedPublishers.length > 0 &&
              !filters.selectedPublishers.includes(b.publisher)
            ) {
              return false;
            }
            return true;
          }).sort((a, b) => {
            if (filters.sort === 'price_asc') return Number(a.price_lkr) - Number(b.price_lkr);
            if (filters.sort === 'price_desc') return Number(b.price_lkr) - Number(a.price_lkr);
            if (filters.sort === 'newest') return b.id - a.id;
            if (filters.sort === 'title_asc') return a.title.localeCompare(b.title);
            return a.id - b.id;
          });

          setBooks(filtered);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchBooks();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, filters]);

  const categories = useMemo(() => buildFacets(catalogBooks, 'category'), [catalogBooks]);
  const brands = useMemo(() => buildFacets(catalogBooks, 'brand'), [catalogBooks]);
  const publishers = useMemo(() => buildFacets(catalogBooks, 'publisher'), [catalogBooks]);
  const deliveryCount = useMemo(
    () => catalogBooks.filter((b) => Boolean(b.delivery_available)).length,
    [catalogBooks]
  );
  const collectionCount = useMemo(
    () => catalogBooks.filter((b) => Boolean(b.collection_available)).length,
    [catalogBooks]
  );

  const displayedBooks = useMemo(() => {
    if (viewMode === 'wishlist') {
      return books.filter((b) => wishlistIds.includes(b.id));
    }
    return books;
  }, [books, viewMode, wishlistIds]);

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (filters.inStockOnly) {
    activeChips.push({
      label: 'In stock only',
      onClear: () => setFilters({ ...filters, inStockOnly: false }),
    });
  }
  if (filters.deliveryOnly) {
    activeChips.push({
      label: 'Delivery',
      onClear: () => setFilters({ ...filters, deliveryOnly: false }),
    });
  }
  if (filters.collectionOnly) {
    activeChips.push({
      label: 'Collection',
      onClear: () => setFilters({ ...filters, collectionOnly: false }),
    });
  }
  if (filters.minPrice || filters.maxPrice) {
    activeChips.push({
      label: `Rs. ${filters.minPrice || '0'} – ${filters.maxPrice || '∞'}`,
      onClear: () => setFilters({ ...filters, minPrice: '', maxPrice: '' }),
    });
  }
  filters.selectedCategories.forEach((c) =>
    activeChips.push({
      label: c,
      onClear: () =>
        setFilters({
          ...filters,
          selectedCategories: filters.selectedCategories.filter((x) => x !== c),
        }),
    })
  );
  filters.selectedBrands.forEach((b) =>
    activeChips.push({
      label: b,
      onClear: () =>
        setFilters({
          ...filters,
          selectedBrands: filters.selectedBrands.filter((x) => x !== b),
        }),
    })
  );
  filters.selectedPublishers.forEach((p) =>
    activeChips.push({
      label: p,
      onClear: () =>
        setFilters({
          ...filters,
          selectedPublishers: filters.selectedPublishers.filter((x) => x !== p),
        }),
    })
  );

  return (
    <>
    <PageHero eyebrow="Specialized Bookstore (Sri Lankan Rupees)"
      title={viewMode === 'wishlist' ? 'Saved Wishlist Titles' : 'Technical Books & Reference Publications'}
      description="Explore specialized rubber engineering handbooks and reference publications priced in LKR."
      image="/assets/images/Engineering_books_on_dark_desk_a6252429.webp" />
    <section className="bookstore-editorial w-full bg-[#F8FAFC] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 xl:flex-row xl:items-end">


        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Title, Author, ISBN, Brand..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md border border-industrial-border bg-white text-industrial-slate"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-industrial-steel" />
            <span>Filters</span>
          </button>

          <select
            aria-label="Sort books"
            value={filters.sort}
            onChange={(e) =>
              setFilters({ ...filters, sort: e.target.value as BookFiltersState['sort'] })
            }
            className="flex-1 sm:flex-initial h-9 px-3 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setSearchParams(viewMode === 'wishlist' ? {} : { view: 'wishlist' })
            }
            className={`h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md border transition-colors ${
              viewMode === 'wishlist'
                ? 'bg-industrial-amber text-white border-industrial-amber'
                : 'bg-white text-industrial-slate border-industrial-border hover:bg-slate-50'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span className="tabular-nums">Wishlist ({wishlistIds.length})</span>
          </button>
        </div>
      </div>

      {/* 2-Column E-Commerce Layout (280px Left Sidebar + 4-Column Product Grid) */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div
          className="sticky top-24 hidden w-[260px] shrink-0 lg:block"
        >
          <FilterSidebar
            filters={filters}
            categories={categories}
            brands={brands}
            publishers={publishers}
            deliveryCount={deliveryCount}
            collectionCount={collectionCount}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />
        </div>

        <div className="flex-1 w-full">
          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-slate-100 text-industrial-slate border border-industrial-border hover:bg-slate-200"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-80 bg-white border border-industrial-border rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : displayedBooks.length === 0 ? (
            <div className="bg-white border border-industrial-border rounded-lg p-10 text-center text-sm text-slate-600">
              {viewMode === 'wishlist'
                ? 'Your wishlist is currently empty. Click the heart icon on any book to save it.'
                : 'No books matched your active search or filter criteria.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {displayedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
      <dialog ref={filterDialog} onClose={() => setMobileFiltersOpen(false)} aria-label="Catalog filters"
        className="fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-[min(90vw,360px)] max-w-none overflow-y-auto bg-slate-50 p-4 backdrop:bg-slate-900/50">
        {mobileFiltersOpen && <motion.div initial={reducedMotion ? false : { x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.2 }}>
          <div className="mb-3 flex justify-end"><button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters" className="rounded-lg border border-slate-200 bg-white p-2"><X className="h-4 w-4" /></button></div>
          <FilterSidebar filters={filters} categories={categories} brands={brands} publishers={publishers}
            deliveryCount={deliveryCount} collectionCount={collectionCount} onChange={setFilters} onReset={() => setFilters(DEFAULT_FILTERS)} />
          <button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-4 w-full rounded-lg bg-slate-900 p-3 text-sm font-semibold text-white">Show results</button>
        </motion.div>}
      </dialog>
    </section>
    </>
  );
}
