import { BookOpen, Heart, ShoppingCart } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCart } from '../../app/CartProvider';
import type { BookItem } from './bookstoreTypes';

export function BookCard({ book, portrait = false }: { book: BookItem; portrait?: boolean }) {
  const { addItem, toggleWishlist, wishlistIds, formatLkr } = useCart();
  const inStock = book.stock_qty > 0;
  const saved = wishlistIds.includes(book.id);
  const reducedMotion = useReducedMotion();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-sm motion-reduce:transform-none">
      <div className={'relative flex w-full items-center justify-center overflow-hidden bg-slate-100 ' + (portrait ? 'aspect-[3/4] rounded-t-xl' : 'aspect-[4/3] p-5')}>
        {book.cover_url ? <img src={book.cover_url} alt="" loading="lazy" className={'h-full w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none ' + (portrait ? 'object-cover' : 'object-contain drop-shadow-md')} /> :
          <BookOpen className="h-12 w-12 text-slate-400" />}
        <span className={'absolute left-3 top-3 rounded-full border px-2 py-1 text-[10px] font-semibold tabular-nums backdrop-blur-sm ' + (inStock ? 'border-emerald-200 bg-white/90 text-emerald-700' : 'border-red-200 bg-white/90 text-red-700')}>
          {inStock ? '● In Stock (' + book.stock_qty + ')' : 'Out of Stock'}
        </span>
        <button type="button" onClick={() => toggleWishlist(book.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved}
          className="absolute right-3 top-3 z-10 rounded-full border border-white/60 bg-white/90 p-2 text-slate-600 backdrop-blur-sm hover:text-orange-600">
          <motion.span key={String(saved)} initial={reducedMotion ? false : { scale: 0.8 }} animate={{ scale: 1, rotate: saved && !reducedMotion ? -10 : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}>
            <Heart className={'h-4 w-4 ' + (saved ? 'fill-orange-600 text-orange-600' : '')} />
          </motion.span>
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{book.publisher}</span>
          {book.badge && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">{book.badge}</span>}
        </div>
        <h3 className={'mt-2 line-clamp-2 text-base font-bold leading-snug text-slate-900 ' + (portrait ? 'min-h-[2.75rem]' : '')}>
          <Link to={'/bookstore/books/' + book.id} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{book.title}</Link>
        </h3>
        <p className="mt-1 truncate text-xs text-slate-500">{book.author}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <span className="font-mono text-base font-bold tabular-nums text-slate-900">{formatLkr(Number(book.price_lkr))}</span>
          {inStock ? <button type="button" onClick={() => addItem({ bookId: book.id, title: book.title, author: book.author, priceLkr: Number(book.price_lkr), quantity: 1, stockQty: book.stock_qty })}
            className="relative z-10 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"><ShoppingCart className="h-3.5 w-3.5" /> Add to Cart</button> :
            <Link to={'/contact?book=' + encodeURIComponent(book.title)} className="relative z-10 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Notify Me</Link>}
        </div>
      </div>
    </article>
  );
}
