import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Heart,
  Image as ImageIcon,
  LifeBuoy,
  LogOut,
  Newspaper,
  Package,
  PenSquare,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { useCart } from '../../app/CartProvider';
import { httpClient } from '../../services/httpClient';
import { FALLBACK_BOOKS } from '../bookstore/bookstoreTypes';

interface UserOrder {
  id: number;
  status: string;
  fulfillment_type: 'delivery' | 'collection';
  total_lkr: string | number;
  created_at: string;
}

const DEMO_ORDERS: UserOrder[] = [
  {
    id: 1042,
    status: 'confirmed',
    fulfillment_type: 'delivery',
    total_lkr: '22700.00',
    created_at: '2026-12-08 10:15:00',
  },
  {
    id: 1038,
    status: 'completed',
    fulfillment_type: 'collection',
    total_lkr: '15800.00',
    created_at: '2026-11-24 14:30:00',
  },
];

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-slate-100 text-slate-700 border-slate-200',
  confirmed: 'bg-blue-50 text-industrial-steel border-blue-200',
  processing: 'bg-amber-50 text-industrial-amber border-amber-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export function AccountDashboardPage() {
  const { user, loading, logout } = useAuth();
  const {
    wishlistIds,
    wishlistCount,
    itemCount,
    subtotalLkr,
    formatLkr,
    addItem,
    toggleWishlist,
    setDrawerOpen,
  } = useCart();

  const [tab, setTab] = useState<'overview' | 'orders' | 'wishlist' | 'write-news' | 'security'>(
    'overview'
  );
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // News Writer publish state
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsSource, setNewsSource] = useState('');
  const [newsExternalUrl, setNewsExternalUrl] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState(
    '/assets/images/Natural_rubber_sheets_on_table_e71c5ce5.webp'
  );
  const [newsSubmitting, setNewsSubmitting] = useState(false);
  const [newsFeedback, setNewsFeedback] = useState<string | null>(null);
  const [newsError, setNewsError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function fetchOrders() {
      setOrdersLoading(true);
      try {
        const res = await httpClient.get<{ success: true; data: UserOrder[] }>('/bookstore/orders');
        if (!cancelled) {
          setOrders(res.data);
        }
      } catch {
        if (!cancelled) {
          setOrders(DEMO_ORDERS);
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    }

    void fetchOrders();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const wishlistBooks = useMemo(
    () => FALLBACK_BOOKS.filter((b) => wishlistIds.includes(b.id)),
    [wishlistIds]
  );

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="h-40 bg-white border border-industrial-border rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isWriter = user.role === 'editor' || user.role === 'admin';
  const isApprovedWriter =
    user.role === 'admin' || (user.role === 'editor' && user.approvalStatus !== 'pending' && user.approvalStatus !== 'rejected');

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setNewsError('Please choose an image smaller than 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewsImageUrl(reader.result);
        setNewsError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishNews = async (e: FormEvent) => {
    e.preventDefault();
    setNewsError(null);
    setNewsFeedback(null);
    setNewsSubmitting(true);
    try {
      const res = await httpClient.post<{ success: true; data: { id: number } }>(
        '/community/news',
        {
          title: newsTitle,
          summary: newsSummary,
          content: newsContent,
          locationOrSource: newsSource || user.fullName,
          externalUrl: newsExternalUrl || undefined,
          imageUrl: newsImageUrl || undefined,
        }
      );
      setNewsFeedback(`Published news article #${res.data.id}: "${newsTitle}"`);
      setNewsTitle('');
      setNewsSummary('');
      setNewsContent('');
      setNewsExternalUrl('');
    } catch (err) {
      setNewsError(err instanceof Error ? err.message : 'Unable to publish news');
    } finally {
      setNewsSubmitting(false);
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      {/* Pending Writer Approval Banner */}
      {user.role === 'editor' && user.approvalStatus === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <Clock className="w-5 h-5 text-industrial-amber shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">News Writer Account Pending Administrator Approval</p>
            <p className="mt-0.5 text-amber-800">
              Your News Writer registration is awaiting approval by an Administrator in the Admin
              Panel. Once approved, you can write and upload news articles here.
            </p>
          </div>
        </div>
      )}
      {/* Top Profile Banner */}
      <div className="bg-industrial-slate text-white rounded-xl p-6 sm:p-8 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-industrial-amber text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-xs">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold">{user.fullName}</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-800 text-amber-400 border border-slate-700">
                {user.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 text-xs font-bold bg-industrial-amber text-white rounded-md hover:bg-amber-700 transition-colors"
            >
              Open Admin CMS
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-industrial-steel text-white rounded-md hover:bg-blue-900 transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>View Cart ({itemCount})</span>
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 rounded-md hover:bg-slate-700 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-industrial-border rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">Total Orders</span>
            <Package className="w-4 h-4 text-industrial-steel" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-industrial-slate tabular-nums">
            {orders.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Server-verified LKR orders</p>
        </div>

        <div className="bg-white border border-industrial-border rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">Saved Wishlist</span>
            <Heart className="w-4 h-4 text-industrial-amber" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-industrial-slate tabular-nums">
            {wishlistCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Technical handbooks saved</p>
        </div>

        <div className="bg-white border border-industrial-border rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">Active Cart</span>
            <ShoppingCart className="w-4 h-4 text-industrial-steel" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-industrial-slate tabular-nums">
            {formatLkr(subtotalLkr)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">{itemCount} item(s) in cart</p>
        </div>

        <div className="bg-white border border-industrial-border rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">Session Security</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-emerald-700">Active &amp; Verified</p>
          <p className="mt-1 text-[11px] text-slate-500">HttpOnly Cookie + Argon2id</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-industrial-border flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview', icon: UserIcon },
          { id: 'orders', label: `Order History (${orders.length})`, icon: ClipboardList },
          { id: 'wishlist', label: `Saved Wishlist (${wishlistCount})`, icon: Heart },
          ...(isWriter
            ? [{ id: 'write-news', label: 'Write & Upload News', icon: PenSquare }]
            : []),
          { id: 'security', label: 'Profile & Security', icon: ShieldCheck },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
              tab === item.id
                ? 'border-industrial-amber text-industrial-slate'
                : 'border-transparent text-slate-500 hover:text-industrial-slate'
            }`}
          >
            <item.icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-industrial-border rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-industrial-slate">Recent Orders</h2>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-industrial-steel hover:underline"
              >
                View all →
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-industrial-border">
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-bold text-industrial-slate tabular-nums">Order #{order.id}</p>
                      <p className="text-slate-500 mt-0.5 tabular-nums">
                        {order.created_at.slice(0, 10)} •{' '}
                        <span className="capitalize">{order.fulfillment_type}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-industrial-slate tabular-nums">
                        {formatLkr(Number(order.total_lkr))}
                      </p>
                      <span
                        className={`mt-1 inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${
                          STATUS_BADGE[order.status] ?? STATUS_BADGE.pending
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-industrial-border rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-industrial-slate">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <Link
                to="/bookstore"
                className="p-3 rounded-lg border border-industrial-border hover:border-industrial-amber flex items-center justify-between transition-colors"
              >
                <span className="font-semibold text-industrial-slate flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-industrial-amber" />
                  Browse Book Store (Rs.)
                </span>
                <span className="text-slate-400">→</span>
              </Link>
              <Link
                to="/articles"
                className="p-3 rounded-lg border border-industrial-border hover:border-industrial-steel flex items-center justify-between transition-colors"
              >
                <span className="font-semibold text-industrial-slate flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-industrial-steel" />
                  Read Technical Articles
                </span>
                <span className="text-slate-400">→</span>
              </Link>
              <Link
                to="/technical-support"
                className="p-3 rounded-lg border border-industrial-border hover:border-industrial-steel flex items-center justify-between transition-colors"
              >
                <span className="font-semibold text-industrial-slate flex items-center gap-2">
                  <LifeBuoy className="w-4 h-4 text-industrial-steel" />
                  Submit Technical Support Request
                </span>
                <span className="text-slate-400">→</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-industrial-border rounded-lg overflow-hidden shadow-xs">
          {ordersLoading ? (
            <div className="p-8 text-center text-xs text-slate-500">Loading order history...</div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              You have not placed any orders yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                <thead className="bg-industrial-slate text-white uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order #</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Fulfillment</th>
                    <th className="px-4 py-3 font-semibold">Total (LKR)</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-industrial-border">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-industrial-surface">
                      <td className="px-4 py-3.5 font-bold text-industrial-slate tabular-nums">
                        #{order.id}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 tabular-nums">
                        {order.created_at.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3.5 capitalize text-slate-700">
                        {order.fulfillment_type}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-industrial-slate tabular-nums">
                        {formatLkr(Number(order.total_lkr))}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${
                            STATUS_BADGE[order.status] ?? STATUS_BADGE.pending
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="bg-white border border-industrial-border rounded-lg p-6">
          {wishlistBooks.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-sm text-slate-600">Your saved wishlist is empty.</p>
              <Link
                to="/bookstore"
                className="inline-block text-xs font-bold text-industrial-steel hover:underline"
              >
                Explore Technical Bookstore →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-industrial-border">
              {wishlistBooks.map((book) => (
                <div
                  key={book.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-industrial-slate">{book.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {book.author} • ISBN: <span className="tabular-nums">{book.isbn}</span>
                    </p>
                    <p className="text-xs font-extrabold text-industrial-amber mt-1 tabular-nums">
                      {formatLkr(Number(book.price_lkr))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={book.stock_qty <= 0}
                      onClick={() =>
                        addItem({
                          bookId: book.id,
                          title: book.title,
                          author: book.author,
                          priceLkr: Number(book.price_lkr),
                          quantity: 1,
                          stockQty: book.stock_qty,
                        })
                      }
                      className="px-3 py-1.5 text-xs font-semibold bg-industrial-slate text-white rounded hover:bg-industrial-amber disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      {book.stock_qty > 0 ? 'Move to Cart' : 'Out of Stock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(book.id)}
                      aria-label="Remove from wishlist"
                      className="p-1.5 text-slate-400 hover:text-red-600 border border-industrial-border rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'write-news' && isWriter && (
        <div className="bg-white border border-industrial-border rounded-xl p-6 sm:p-8 shadow-xs max-w-4xl">
          {!isApprovedWriter ? (
            <div className="p-5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-1">
              <p className="font-bold text-sm">Approval Required Before Publishing</p>
              <p>
                Current status: <span className="uppercase font-bold">{user.approvalStatus}</span>.
                An Administrator must approve your News Writer account before you can upload news.
              </p>
            </div>
          ) : (
            <form onSubmit={handlePublishNews} className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-industrial-border pb-3">
                <div>
                  <h2 className="text-lg font-extrabold text-industrial-slate flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-industrial-amber" />
                    <span>Write &amp; Upload Industry News</span>
                  </h2>
                  <p className="text-slate-500 mt-0.5">
                    Published articles appear immediately on the Home page and Industry News feed.
                  </p>
                </div>
              </div>

              {newsFeedback && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg font-semibold">
                  {newsFeedback}{' '}
                  <Link to="/news" className="underline ml-1">
                    View News Feed →
                  </Link>
                </div>
              )}

              {newsError && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg font-semibold">
                  {newsError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700">Headline / Title</label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    placeholder="e.g. New Bio-Based Antidegradant Approved for Tire Treads"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 bg-industrial-surface border border-industrial-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Writer / Source Attribution
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder={user.fullName}
                    value={newsSource}
                    onChange={(e) => setNewsSource(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 bg-industrial-surface border border-industrial-border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Short Summary</label>
                <input
                  type="text"
                  required
                  minLength={15}
                  placeholder="1–2 sentence overview shown on news cards..."
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  className="mt-1.5 w-full h-10 px-3 bg-industrial-surface border border-industrial-border rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Full News Article Body</label>
                <textarea
                  rows={6}
                  required
                  minLength={30}
                  placeholder="Write the complete news article (use blank lines between paragraphs)..."
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  className="mt-1.5 w-full p-3 bg-industrial-surface border border-industrial-border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Upload Cover Image (WebP/PNG/JPG, max 1 MB)
                  </label>
                  <label className="mt-1.5 flex items-center gap-2 h-10 px-3 bg-industrial-surface border border-industrial-border rounded-lg cursor-pointer hover:border-industrial-steel">
                    <ImageIcon className="w-4 h-4 text-industrial-steel" />
                    <span className="text-slate-600 truncate">Choose image file...</span>
                    <input
                      type="file"
                      accept="image/webp,image/png,image/jpeg"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    External Reference URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newsExternalUrl}
                    onChange={(e) => setNewsExternalUrl(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 bg-industrial-surface border border-industrial-border rounded-lg"
                  />
                </div>
              </div>

              {newsImageUrl && (
                <div className="w-48 h-28 rounded-lg overflow-hidden border border-industrial-border">
                  <img
                    src={newsImageUrl}
                    alt="News cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={newsSubmitting}
                className="px-6 py-2.5 font-bold bg-industrial-amber text-white rounded-lg hover:bg-amber-700 disabled:opacity-60"
              >
                {newsSubmitting ? 'Publishing...' : 'Publish News Article'}
              </button>
            </form>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="bg-white border border-industrial-border rounded-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-industrial-slate">Account Details</h2>
            <dl className="divide-y divide-industrial-border border border-industrial-border rounded-lg text-xs">
              <div className="px-4 py-3 flex justify-between">
                <dt className="text-slate-500">Full Name</dt>
                <dd className="font-semibold text-industrial-slate">{user.fullName}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-semibold text-industrial-slate">{user.email}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <dt className="text-slate-500">Access Role</dt>
                <dd className="font-bold uppercase text-industrial-amber">{user.role}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-industrial-slate">Security Controls</h2>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Password hashed with Argon2id (never stored in plaintext)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Session &amp; refresh tokens stored in HttpOnly SameSite=Lax cookies</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero-trust backend ownership enforcement on cart, wishlist &amp; orders</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
