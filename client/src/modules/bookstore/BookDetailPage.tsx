import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Expand, Heart, Minus, Plus, ShoppingCart, Store, Truck, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../../app/CartProvider';
import { httpClient, HttpError } from '../../services/httpClient';
import { BookCard } from './BookCard';
import { FALLBACK_BOOKS, type BookItem } from './bookstoreTypes';

const tabs = ['Overview', 'Table of Contents', 'Shipping & Returns'] as const;

export function BookDetailPage() {
  const { id } = useParams();
  const { addItem, toggleWishlist, wishlistIds, formatLkr } = useCart();
  const [book, setBook] = useState<BookItem | null>(null);
  const [related, setRelated] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview');
  const lightbox = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setQuantity(1);
    setTab('Overview');
    async function load() {
      try {
        const result = await httpClient.get<{ data: BookItem }>('/bookstore/books/' + encodeURIComponent(id ?? ''));
        if (!cancelled) setBook(result.data);
      } catch (error) {
        if (!cancelled) setBook(error instanceof HttpError && error.status === 404 ? null : FALLBACK_BOOKS.find((item) => item.id === Number(id)) ?? null);
      } finally {
        if (!cancelled) setLoading(false);
      }
      try {
        const result = await httpClient.get<{ data: { items: BookItem[] } }>('/bookstore/books?limit=50');
        if (!cancelled) setRelated(result.data.items);
      } catch {
        if (!cancelled) setRelated(FALLBACK_BOOKS);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="bg-slate-50 p-10"><div className="h-96 animate-pulse rounded-xl bg-slate-200" /></div>;
  if (!book) return <section className="bg-slate-50 p-10"><h1 className="text-xl font-bold">Book not found</h1><Link to="/bookstore">Back to Book Store</Link></section>;
  const inStock = book.stock_qty > 0;
  const saved = wishlistIds.includes(book.id);
  const price = Number(book.price_lkr);
  const edition = book.edition ?? book.title.match(/\(([^)]*edition)\)/i)?.[1] ?? 'Not specified';
  const similar = related.filter((item) => item.id !== book.id).sort((a, b) => Number(b.category === book.category) - Number(a.category === book.category)).slice(0, 4);
  return (
    <article className="bookstore-editorial bg-[#F8FAFC] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-xs text-slate-500">
          <Link to="/bookstore" className="hover:text-slate-900">Book Store</Link><span>/</span>
          <Link to={'/bookstore?q=' + encodeURIComponent(book.category)} className="hover:text-slate-900">{book.category}</Link><span>/</span><span>{book.title}</span>
        </nav>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)]">
          <div className="space-y-3 lg:sticky lg:top-24">
            <button type="button" onClick={() => lightbox.current?.showModal()} aria-label="Expand book cover" className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-6">
              {book.cover_url ? <motion.img initial={reducedMotion ? false : { opacity: 0.8, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reducedMotion ? 0 : 0.3 }} src={book.cover_url} alt={book.title + ' cover'} className="h-full w-full object-contain drop-shadow-lg transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" /> : <BookOpen className="h-16 w-16 text-slate-400" />}
              <Expand className="absolute right-3 top-3 h-4 w-4 text-slate-500" />
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => lightbox.current?.showModal()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium">Front Cover</button>
              <button type="button" disabled={!book.preview_url} onClick={() => preview.current?.showModal()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium disabled:text-slate-400">Look Inside (PDF Preview)</button>
              <span className="text-xs text-slate-500">Select the cover to enlarge</span>
            </div>
          </div>
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">{book.publisher}</span>
              <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-700">{book.category}</span>
              <span className={inStock ? 'text-emerald-700' : 'text-red-700'}>{inStock ? '● In Stock — ' + book.stock_qty + ' available' : '● Out of Stock'}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{book.title}</h1>
              <Link to={'/bookstore?q=' + encodeURIComponent(book.author)} className="mt-2 inline-block text-sm text-slate-600 underline-offset-4 hover:underline">{book.author}</Link>
            </div>
            <div>
              <p className="font-mono text-3xl font-bold tabular-nums">{formatLkr(price)}</p>
              {book.badge?.toLowerCase().includes('installment') && <p className="mt-1 text-sm text-slate-500">or 3 × {formatLkr(price / 3)}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((n) => Math.max(1, n - 1))} className="p-2.5 disabled:opacity-40"><Minus className="h-4 w-4" /></button>
                <span className="px-2 font-mono text-sm">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={!inStock || quantity >= book.stock_qty} onClick={() => setQuantity((n) => Math.min(book.stock_qty, n + 1))} className="p-2.5 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
              </div>
              {inStock ? <button type="button" onClick={() => addItem({ bookId: book.id, title: book.title, author: book.author, priceLkr: price, quantity, stockQty: book.stock_qty })} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700"><ShoppingCart className="h-4 w-4" /> Add to Cart</button> :
                <Link to={'/contact?book=' + encodeURIComponent(book.title)} className="flex-1 rounded-lg bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white">Notify Me</Link>}
              <button type="button" aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} onClick={() => toggleWishlist(book.id)} className="rounded-lg border border-slate-200 bg-white p-3"><Heart className={'h-4 w-4 ' + (saved ? 'fill-orange-600 text-orange-600' : '')} /></button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {book.delivery_available ? <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3"><Truck className="h-5 w-5 text-slate-500" /><span><strong className="block text-sm">Delivery Available</strong><span className="text-xs text-slate-500">Island-wide courier</span></span></div> : null}
              {book.collection_available ? <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3"><Store className="h-5 w-5 text-slate-500" /><span><strong className="block text-sm">Store Collection</strong><span className="text-xs text-slate-500">Pickup available</span></span></div> : null}
            </div>
            <section>
              <h2 className="mb-2 text-lg font-semibold">Book Specifications</h2>
              <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4 text-sm">
                {Object.entries({ ISBN: book.isbn, Publisher: book.publisher, Brand: book.brand, Category: book.category, Edition: edition, Availability: inStock ? 'In stock' : 'Out of stock' }).map(([label, value]) =>
                  <div key={label} className="flex justify-between gap-3 py-2.5"><dt className="text-slate-500">{label}</dt><dd className={label === 'ISBN' ? 'font-mono text-xs' : 'text-right font-medium'}>{value}</dd></div>)}
              </dl>
            </section>
          </div>
        </div>
        <section className="mt-10">
          <div role="tablist" aria-label="Book information" className="flex flex-wrap gap-4 border-b border-slate-200" onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            setTab(tabs[index]);
            event.currentTarget.querySelectorAll('button')[index]?.focus();
          }}>
            {tabs.map((item, index) => <button key={item} id={'book-tab-' + index} type="button" role="tab" tabIndex={tab === item ? 0 : -1} aria-controls="book-tab-panel" aria-selected={tab === item} onClick={() => setTab(item)} className={'border-b-2 px-1 py-3 text-sm font-semibold ' + (tab === item ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-900')}>{item}</button>)}
          </div>
          <AnimatePresence mode="wait"><motion.div key={tab} id="book-tab-panel" role="tabpanel" aria-labelledby={'book-tab-' + tabs.indexOf(tab)} initial={{ opacity: reducedMotion ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: reducedMotion ? 1 : 0 }} transition={{ duration: 0.15 }} className="max-w-3xl py-5 text-sm leading-7 text-slate-600">
            {tab === 'Overview' ? book.description : tab === 'Table of Contents' ? book.table_of_contents ?? 'A table of contents is not currently available for this publication.' :
              <><p>Delivery and collection options depend on the availability shown above.</p><Link to="/contact" className="underline">Contact us for shipping and returns information</Link></>}
          </motion.div></AnimatePresence>
        </section>
        {!!similar.length && <section className="mt-6 border-t border-slate-200 pt-6"><h2 className="mb-4 text-xl font-semibold">Related Technical Publications</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{similar.map((item) => <BookCard key={item.id} book={item} />)}</div></section>}
      </div>
      <dialog ref={lightbox} className="m-auto max-h-[95vh] w-[90vw] max-w-3xl rounded-xl border border-slate-200 bg-white p-6 backdrop:bg-slate-900/70" aria-label="Book cover preview">
        <button type="button" onClick={() => lightbox.current?.close()} aria-label="Close preview" className="absolute right-3 top-3 rounded-lg border border-slate-200 bg-white p-2"><X className="h-4 w-4" /></button>
        {book.cover_url && <img src={book.cover_url} alt={book.title} className="max-h-[80vh] w-full object-contain" />}
      </dialog>
      <dialog ref={preview} className="m-auto h-[90vh] w-[90vw] max-w-5xl rounded-xl bg-white p-4 backdrop:bg-slate-900/70" aria-label="PDF preview">
        <button type="button" onClick={() => preview.current?.close()} aria-label="Close PDF preview" className="absolute right-4 top-4 rounded-lg border border-slate-200 bg-white p-2"><X className="h-4 w-4" /></button>
        {book.preview_url && <iframe src={book.preview_url} title={book.title + ' PDF preview'} className="mt-10 h-[85%] w-full" />}
      </dialog>
    </article>
  );
}
