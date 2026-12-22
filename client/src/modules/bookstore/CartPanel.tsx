import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { useCart } from '../../app/CartProvider';
import { httpClient } from '../../services/httpClient';
import { FALLBACK_BOOKS, type BookItem } from './bookstoreTypes';

interface CheckoutSuccess {
  orderId: number;
  totalLkr: number;
  fulfillmentType: 'delivery' | 'collection';
}

export function CartPanel({ drawer = false, onNavigate }: { drawer?: boolean; onNavigate?: () => void }) {
  const { user } = useAuth();
  const { items, itemCount, subtotalLkr, formatLkr, updateQuantity, removeItem, clearCart, wishlistIds, toggleWishlist } = useCart();
  const [covers, setCovers] = useState<Record<number, string>>({});
  const [checkout, setCheckout] = useState(false);
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'collection'>('delivery');
  const [shippingAddress, setShippingAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CheckoutSuccess | null>(null);
  const checkoutRef = useRef<HTMLDivElement>(null);
  const checkoutFormId = useId();

  useEffect(() => {
    let cancelled = false;
    void Promise.all(items.map(async item => {
      try {
        const response = await httpClient.get<{ data: BookItem }>('/bookstore/books/' + item.bookId);
        return [item.bookId, response.data.cover_url ?? ''] as const;
      } catch {
        return [item.bookId, FALLBACK_BOOKS.find(book => book.id === item.bookId)?.cover_url ?? ''] as const;
      }
    })).then(rows => { if (!cancelled) setCovers(Object.fromEntries(rows)); });
    return () => { cancelled = true; };
  }, [items]);

  useEffect(() => {
    if (checkout) checkoutRef.current?.focus();
  }, [checkout]);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await httpClient.post<{ success: true; data: CheckoutSuccess }>('/bookstore/checkout', {
        items: items.map(i => ({ bookId: i.bookId, quantity: i.quantity })),
        fulfillmentType,
        shippingAddress: fulfillmentType === 'delivery' ? shippingAddress : undefined,
        contactPhone,
      });
      setOrderResult(res.data);
      clearCart();
      setCheckout(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const input = 'mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/[0.15]';
  const step = 'flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40';

  return <div className={drawer ? 'flex h-full min-h-0 flex-col bg-white text-slate-900' : 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'}>
    {drawer && <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
      <div className="flex items-center gap-2.5"><ShoppingBag className="h-5 w-5 text-teal-700" /><h2 className="text-xl font-bold tracking-tight">Your Cart</h2>
        <span className="rounded-full bg-teal-50 px-2.5 py-1 font-mono text-xs font-semibold text-teal-800">{itemCount}</span></div>
      <button type="button" autoFocus onClick={onNavigate} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700"><X className="h-5 w-5" /></button>
    </header>}
    <div className={drawer ? 'min-h-0 flex-1 overflow-y-auto px-5 py-4' : 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6'}>
      {orderResult ? <div className="rounded-xl border border-teal-200 bg-teal-50 p-5 text-teal-950" role="status">
        <CheckCircle2 className="mb-2 h-6 w-6 text-teal-700" /><h3 className="font-bold">Order #{orderResult.orderId} confirmed</h3>
        <p className="mt-1 text-sm">Server-verified total <span className="font-mono font-semibold tabular-nums">{formatLkr(orderResult.totalLkr)}</span></p>
        <p className="mt-1 text-sm capitalize">{orderResult.fulfillmentType}</p>
        <Link to="/bookstore" onClick={onNavigate} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white">Continue browsing</Link>
      </div> : items.length === 0 ? <div className="flex min-h-64 flex-col items-center justify-center px-3 py-8 text-center">
        <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><ShoppingBag className="h-8 w-8" strokeWidth={1.5} /></span>
        <h3 className="text-lg font-bold">Your cart is empty</h3>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">Explore technical handbooks and add a publication to your cart.</p>
        <Link to="/bookstore" onClick={onNavigate} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-semibold text-white hover:bg-teal-800">Browse Bookstore (LKR)<ArrowRight className="h-4 w-4" /></Link>
      </div> : <>
        <ul className="divide-y divide-slate-200">
          {items.map(item => {
            const saved = wishlistIds.includes(item.bookId);
            const cover = covers[item.bookId] ?? FALLBACK_BOOKS.find(book => book.id === item.bookId)?.cover_url;
            return <li key={item.bookId} className="group flex gap-3 py-4 first:pt-1">
              <Link to={'/bookstore/books/' + item.bookId} onClick={onNavigate} className="flex h-[84px] w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                {cover ? <img src={cover} alt={item.title + ' cover'} className="h-full w-full object-cover" /> : <BookOpen className="h-6 w-6 text-slate-500" />}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1">
                  <Link to={'/bookstore/books/' + item.bookId} onClick={onNavigate} className="line-clamp-2 flex-1 text-sm font-bold leading-snug text-slate-900 hover:text-teal-800">{item.title}</Link>
                  <button type="button" onClick={() => removeItem(item.bookId)} aria-label={'Remove ' + item.title} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"><Trash2 className="h-4 w-4" /></button>
                </div>
                {item.author && <p className="truncate text-xs text-slate-600">{item.author}</p>}
                {item.stockQty !== undefined && <p className={'mt-1 text-xs font-medium ' + (item.stockQty > 0 ? 'text-emerald-700' : 'text-red-700')}>{item.stockQty > 0 ? '● In Stock' : 'Out of Stock'}</p>}
                <p className="mt-2 font-mono text-sm font-bold tabular-nums text-slate-900">{formatLkr(item.priceLkr)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3">
                  <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50">
                    <button type="button" aria-label={'Decrease quantity of ' + item.title} onClick={() => updateQuantity(item.bookId, item.quantity - 1)} className={step}><Minus className="h-4 w-4" /></button>
                    <span className="min-w-5 text-center font-mono text-xs font-semibold tabular-nums">{item.quantity}</span>
                    <button type="button" aria-label={'Increase quantity of ' + item.title} disabled={item.stockQty !== undefined && item.quantity >= item.stockQty} onClick={() => updateQuantity(item.bookId, item.quantity + 1)} className={step}><Plus className="h-4 w-4" /></button>
                  </div>
                  <button type="button" aria-pressed={saved} onClick={() => toggleWishlist(item.bookId)} className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-teal-800 hover:underline">
                    <Heart className={'h-3.5 w-3.5 ' + (saved ? 'fill-teal-700' : '')} />{saved ? 'Saved to wishlist' : 'Save to wishlist'}
                  </button>
                </div>
              </div>
            </li>;
          })}
        </ul>
        {checkout && <div ref={checkoutRef} tabIndex={-1} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 outline-none">
          <h3 className="text-base font-bold">Checkout details</h3>
          {!user ? <p className="mt-2 text-sm text-slate-700">Please <Link to="/login" onClick={onNavigate} className="font-semibold text-teal-800 underline">sign in</Link> to complete your order.</p> :
            <form id={checkoutFormId} onSubmit={handleCheckout} className="mt-3 space-y-3">
              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
              <fieldset><legend className="text-sm font-semibold">Fulfillment method</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">{(['delivery', 'collection'] as const).map(type => <button key={type} type="button" aria-pressed={fulfillmentType === type} onClick={() => setFulfillmentType(type)}
                  className={'min-h-11 rounded-lg border px-2 text-sm font-semibold capitalize ' + (fulfillmentType === type ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-700')}>{type}</button>)}</div>
              </fieldset>
              <label className="block text-sm font-semibold">Contact phone<input type="tel" required value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+94 77 123 4567" className={input} /></label>
              {fulfillmentType === 'delivery' && <label className="block text-sm font-semibold">Delivery address (Sri Lanka)<textarea required rows={3} value={shippingAddress} onChange={e => setShippingAddress(e.target.value)} placeholder="Street, City, Postal Code" className={input + ' py-2'} /></label>}
            </form>}
        </div>}
      </>}
    </div>
    {!orderResult && items.length > 0 && <footer className={drawer ? 'shrink-0 space-y-3 border-t border-slate-200 bg-white px-5 py-4' : 'h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-28'}>
      <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold text-slate-800">Subtotal</span><span className="font-mono text-lg font-bold tabular-nums">{formatLkr(subtotalLkr)}</span></div>
      <p className="text-xs text-slate-600">Shipping &amp; taxes calculated at checkout</p>
      {checkout && user ? <button type="submit" form={checkoutFormId} disabled={submitting} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">{submitting ? 'Placing order…' : 'Place Verified Order'}</button>
        : <button type="button" onClick={() => setCheckout(true)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-semibold text-white hover:bg-teal-800">Proceed to Checkout <ArrowRight className="h-4 w-4" /></button>}
      {drawer ? <Link to="/cart" onClick={onNavigate} className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50">View Full Cart</Link>
        : <Link to="/bookstore" className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50">Continue Browsing</Link>}
      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-600"><ShieldCheck className="h-4 w-4 text-teal-700" />Server-verified LKR checkout</p>
    </footer>}
  </div>;
}

