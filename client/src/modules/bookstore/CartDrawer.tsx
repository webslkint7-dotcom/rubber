import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { useCart } from '../../app/CartProvider';
import { httpClient } from '../../services/httpClient';

interface CheckoutSuccess {
  orderId: number;
  totalLkr: number;
  fulfillmentType: 'delivery' | 'collection';
}

export function CartDrawer() {
  const { user } = useAuth();
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    subtotalLkr,
    formatLkr,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'collection'>('delivery');
  const [shippingAddress, setShippingAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CheckoutSuccess | null>(null);

  if (!drawerOpen) return null;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await httpClient.post<{ success: true; data: CheckoutSuccess }>(
        '/bookstore/checkout',
        {
          items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
          fulfillmentType,
          shippingAddress: fulfillmentType === 'delivery' ? shippingAddress : undefined,
          contactPhone,
        }
      );

      setOrderResult(res.data);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        aria-label="Shopping Cart Drawer"
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-industrial-border"
      >
        <div className="px-5 py-4 border-b border-industrial-border flex items-center justify-between bg-industrial-slate text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-bold">Shopping Cart (LKR)</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close Cart Drawer"
            className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderResult ? (
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-5 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-industrial-teal mx-auto" />
              <h3 className="text-base font-bold text-industrial-slate">
                Order #{orderResult.orderId} Confirmed
              </h3>
              <p className="text-xs text-slate-600">
                Server-verified total: <span className="font-bold">{formatLkr(orderResult.totalLkr)}</span>
              </p>
              <p className="text-xs text-slate-500 capitalize">
                Fulfillment: {orderResult.fulfillmentType}
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderResult(null);
                  setDrawerOpen(false);
                }}
                className="mt-3 px-4 py-2 text-xs font-semibold bg-industrial-slate text-white rounded-md"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-500">
              Your cart is empty. Add technical books from the Book Store to begin checkout.
            </div>
          ) : (
            <>
              <ul className="divide-y divide-industrial-border">
                {items.map((item) => (
                  <li key={item.bookId} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-industrial-slate line-clamp-2">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatLkr(item.priceLkr)} each
                      </p>

                      <div className="mt-2 inline-flex items-center border border-industrial-border rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 hover:bg-slate-100 text-slate-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1 hover:bg-slate-100 text-slate-600"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-industrial-slate">
                        {formatLkr(item.priceLkr * item.quantity)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.bookId)}
                        aria-label="Remove item"
                        className="mt-2 text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Server-Authoritative Checkout Form */}
              <div className="pt-4 border-t border-industrial-border">
                <div className="flex items-center justify-between text-sm font-bold text-industrial-slate mb-4">
                  <span>Estimated Subtotal</span>
                  <span>{formatLkr(subtotalLkr)}</span>
                </div>

                {!user ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-900">
                    Please{' '}
                    <Link
                      to="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="font-bold underline"
                    >
                      sign in
                    </Link>{' '}
                    to complete server-verified Rs. checkout.
                  </div>
                ) : (
                  <form onSubmit={handleCheckout} className="space-y-3">
                    {error && (
                      <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                        {error}
                      </div>
                    )}

                    <div>
                      <span className="block text-xs font-semibold text-slate-700 mb-1">
                        Fulfillment Method
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['delivery', 'collection'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setFulfillmentType(type)}
                            className={`py-2 text-xs font-semibold rounded border capitalize ${
                              fulfillmentType === type
                                ? 'bg-industrial-slate text-white border-industrial-slate'
                                : 'bg-white text-slate-700 border-industrial-border'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="block text-xs font-medium text-slate-700">
                        Contact Phone
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        placeholder="+94 77 123 4567"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="mt-1 w-full h-9 px-3 text-xs border border-industrial-border rounded focus:outline-none focus:ring-1 focus:ring-industrial-teal"
                      />
                    </div>

                    {fulfillmentType === 'delivery' && (
                      <div>
                        <label htmlFor="checkout-address" className="block text-xs font-medium text-slate-700">
                          Delivery Address (Sri Lanka)
                        </label>
                        <textarea
                          id="checkout-address"
                          rows={2}
                          required
                          placeholder="Street, City, Postal Code"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          className="mt-1 w-full p-2.5 text-xs border border-industrial-border rounded focus:outline-none focus:ring-1 focus:ring-industrial-teal"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-10 text-xs font-bold bg-industrial-amber text-white rounded-md hover:bg-amber-700 disabled:opacity-60 transition-colors"
                    >
                      {submitting ? 'Verifying & Placing Order...' : 'Place Verified Order'}
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
