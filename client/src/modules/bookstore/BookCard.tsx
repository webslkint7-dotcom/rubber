import { BookOpen, Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../../app/CartProvider';
import type { BookItem } from './bookstoreTypes';

interface BookCardProps {
  book: BookItem;
}

export function BookCard({ book }: BookCardProps) {
  const { addItem, toggleWishlist, wishlistIds, formatLkr } = useCart();
  const inStock = book.stock_qty > 0;
  const isWishlisted = wishlistIds.includes(book.id);
  const priceNumber = Number(book.price_lkr);

  return (
    <article className="group bg-white border border-industrial-border rounded-lg overflow-hidden shadow-xs hover:shadow-md hover:border-industrial-amber transition-all flex flex-col">
      {/* Vertical Cover Art + Floating Hover Quick Actions */}
      <div className="relative bg-industrial-surface border-b border-industrial-border h-56 p-3 flex items-center justify-center overflow-hidden">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            loading="lazy"
            className="w-full h-full object-cover rounded-md group-hover:scale-[1.03] transition-transform duration-200"
          />
        ) : (
          <div className="w-32 h-44 rounded-r-md rounded-l-xs bg-industrial-slate text-white p-3 flex flex-col justify-between shadow-md border-l-4 border-industrial-amber group-hover:scale-[1.03] transition-transform duration-200">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 truncate">
                {book.brand}
              </span>
            </div>
            <div className="my-auto text-center">
              <BookOpen className="w-6 h-6 mx-auto text-slate-300 mb-1.5" />
              <p className="text-[10px] font-bold leading-tight line-clamp-3 text-white">
                {book.title}
              </p>
            </div>
            <span className="text-[9px] text-slate-400 truncate border-t border-slate-700 pt-1">
              {book.category}
            </span>
          </div>
        )}

        {/* Stock Badge */}
        <span
          className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold uppercase rounded tabular-nums ${
            inStock
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {inStock ? `In stock (${book.stock_qty})` : 'Out of stock'}
        </span>

        {/* Floating Quick Actions */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(book.id)}
            aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className={`p-2 rounded-full border shadow-xs transition-colors ${
              isWishlisted
                ? 'bg-amber-50 border-amber-300 text-industrial-amber'
                : 'bg-white border-industrial-border text-slate-400 hover:text-industrial-amber'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {inStock && (
            <button
              type="button"
              onClick={() =>
                addItem({
                  bookId: book.id,
                  title: book.title,
                  author: book.author,
                  priceLkr: priceNumber,
                  quantity: 1,
                  stockQty: book.stock_qty,
                })
              }
              aria-label={`Add ${book.title} to Cart`}
              className="p-2 rounded-full bg-industrial-slate text-white border border-industrial-slate shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-industrial-amber transition-all"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Book Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-industrial-steel uppercase tracking-wide truncate">
              {book.publisher}
            </p>
            {book.badge && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-50 text-industrial-amber border border-amber-200 shrink-0">
                {book.badge}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-sm font-bold text-industrial-slate line-clamp-2 leading-snug">
            {book.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500 line-clamp-1">{book.author}</p>
          <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">ISBN: {book.isbn}</p>
        </div>

        <div className="mt-4 pt-3 border-t border-industrial-border flex items-center justify-between gap-2">
          <span className="text-base font-extrabold text-industrial-slate tabular-nums">
            {formatLkr(priceNumber)}
          </span>

          <button
            type="button"
            disabled={!inStock}
            onClick={() =>
              addItem({
                bookId: book.id,
                title: book.title,
                author: book.author,
                priceLkr: priceNumber,
                quantity: 1,
                stockQty: book.stock_qty,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-industrial-slate text-white hover:bg-industrial-amber disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
