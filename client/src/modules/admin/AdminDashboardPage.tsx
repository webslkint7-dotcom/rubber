import { useEffect, useState, type FormEvent } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Mail,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { httpClient } from '../../services/httpClient';
import {
  ARTICLE_CATEGORY_META,
  FALLBACK_ARTICLES,
  type ArticleCategory,
  type ArticleSummary,
} from '../articles/articleTypes';
import { FALLBACK_BOOKS, type BookItem } from '../bookstore/bookstoreTypes';
import {
  FALLBACK_DIRECTORY_ENTRIES,
  type DirectoryEntry,
  type DirectorySection,
} from '../directory/directoryTypes';

type AdminTab =
  | 'overview'
  | 'books'
  | 'orders'
  | 'users'
  | 'articles'
  | 'directory'
  | 'inquiries';

interface OverviewStats {
  booksCount: number;
  ordersCount: number;
  articlesCount: number;
  directoryCount: number;
  openInquiriesCount: number;
  usersCount: number;
}

interface AdminOrder {
  id: number;
  status: string;
  fulfillment_type: string;
  total_lkr: string | number;
  contact_phone: string;
  customer_name: string;
  customer_email: string;
  created_at: string;
}

interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: 'customer' | 'editor' | 'admin';
  approval_status?: 'approved' | 'pending' | 'rejected';
  created_at: string;
}

interface AdminInquiry {
  id: number;
  inquiry_type: string;
  name: string;
  email: string;
  subject: string;
  message?: string;
  status: string;
  created_at: string;
}

const DEMO_USERS: AdminUser[] = [
  {
    id: 1,
    full_name: 'Dr. Kasun Perera',
    email: 'admin@rubberneu.com',
    role: 'admin',
    approval_status: 'approved',
    created_at: '2026-11-01 09:00:00',
  },
  {
    id: 2,
    full_name: 'Nimali Fernando',
    email: 'editor@rubberneu.com',
    role: 'editor',
    approval_status: 'approved',
    created_at: '2026-11-05 11:20:00',
  },
  {
    id: 3,
    full_name: 'Ruwan Silva',
    email: 'customer@rubberneu.com',
    role: 'customer',
    approval_status: 'approved',
    created_at: '2026-11-12 15:45:00',
  },
];

const DEMO_ORDERS: AdminOrder[] = [
  {
    id: 1042,
    status: 'confirmed',
    fulfillment_type: 'delivery',
    total_lkr: '22700.00',
    contact_phone: '+94 77 451 8820',
    customer_name: 'Ruwan Silva',
    customer_email: 'customer@rubberneu.com',
    created_at: '2026-12-08 10:15:00',
  },
  {
    id: 1041,
    status: 'shipped',
    fulfillment_type: 'collection',
    total_lkr: '15800.00',
    contact_phone: '+94 71 902 3341',
    customer_name: 'Dilshan Jayawardena',
    customer_email: 'dilshan.j@elastomer.lk',
    created_at: '2026-12-06 14:40:00',
  },
];

const DEMO_INQUIRIES: AdminInquiry[] = [
  {
    id: 308,
    inquiry_type: 'laboratory',
    name: 'Anushka Fernando',
    email: 'qa@serendibmouldings.lk',
    subject: 'ISO 1431-1 Ozone Chamber Testing Quote (EPDM 70 Shore A)',
    status: 'new',
    created_at: '2026-12-08 09:20:00',
  },
  {
    id: 307,
    inquiry_type: 'technical_support',
    name: 'Mahesh Bandara',
    email: 'compounding@lankaseals.lk',
    subject: 'Scorch safety (ts2) drop in Banbury 2nd-stage NR/SBR batch',
    status: 'in_review',
    created_at: '2026-12-07 16:05:00',
  },
];

export function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewStats>({
    booksCount: FALLBACK_BOOKS.length,
    ordersCount: DEMO_ORDERS.length,
    articlesCount: FALLBACK_ARTICLES.length,
    directoryCount: FALLBACK_DIRECTORY_ENTRIES.length,
    openInquiriesCount: DEMO_INQUIRIES.length,
    usersCount: DEMO_USERS.length,
  });

  const [books, setBooks] = useState<BookItem[]>(FALLBACK_BOOKS);
  const [orders, setOrders] = useState<AdminOrder[]>(DEMO_ORDERS);
  const [users, setUsers] = useState<AdminUser[]>(DEMO_USERS);
  const [articles, setArticles] = useState<ArticleSummary[]>(FALLBACK_ARTICLES);
  const [directory, setDirectory] = useState<DirectoryEntry[]>(FALLBACK_DIRECTORY_ENTRIES);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>(DEMO_INQUIRIES);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Book Form
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookPublisher, setBookPublisher] = useState('');
  const [bookBrand, setBookBrand] = useState('');
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookCategory, setBookCategory] = useState('Rubber Technology');
  const [bookPrice, setBookPrice] = useState('');
  const [bookStock, setBookStock] = useState('10');
  const [bookDesc, setBookDesc] = useState('');

  // Add Article Form
  const [artTitle, setArtTitle] = useState('');
  const [artSlug, setArtSlug] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('compounding');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');

  // Add Directory Form
  const [dirSection, setDirSection] = useState<DirectorySection>('raw_materials');
  const [dirSub, setDirSub] = useState('Natural Rubber');
  const [dirName, setDirName] = useState('');
  const [dirOrg, setDirOrg] = useState('');
  const [dirCountry, setDirCountry] = useState('Sri Lanka');
  const [dirEmail, setDirEmail] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    async function loadAdminData() {
      try {
        const [ovRes, booksRes, ordRes, usrRes, inqRes] = await Promise.all([
          httpClient.get<{ success: true; data: OverviewStats }>('/admin/overview'),
          httpClient.get<{ success: true; data: BookItem[] }>('/admin/books'),
          httpClient.get<{ success: true; data: AdminOrder[] }>('/admin/orders'),
          httpClient.get<{ success: true; data: AdminUser[] }>('/admin/users'),
          httpClient.get<{ success: true; data: AdminInquiry[] }>('/admin/inquiries'),
        ]);
        setOverview(ovRes.data);
        setBooks(booksRes.data);
        setOrders(ordRes.data);
        setUsers(usrRes.data);
        setInquiries(inqRes.data);
      } catch {
        // Keep demo fallback records when backend is offline
      }
    }

    void loadAdminData();
  }, [user]);

  if (authLoading) {
    return (
      <div className="w-full px-4 py-12 text-sm text-slate-500">
        Verifying admin session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
        <h1 className="mt-3 text-xl font-bold text-industrial-slate">
          Administrator Access Required
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Your account role ({user.role}) does not have permission to access the Admin Control
          Panel.
        </p>
      </section>
    );
  }

  const notify = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
  };

  const handleOrderStatus = async (orderId: number, status: string) => {
    try {
      await httpClient.patch(`/admin/orders/${orderId}/status`, { status });
    } catch {
      // Offline optimistic update
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    notify(`Order #${orderId} updated to "${status}".`);
  };

  const handleInquiryStatus = async (inquiryId: number, status: string) => {
    try {
      await httpClient.patch(`/admin/inquiries/${inquiryId}/status`, { status });
    } catch {
      // Offline optimistic update
    }
    setInquiries((prev) => prev.map((i) => (i.id === inquiryId ? { ...i, status } : i)));
    notify(`Inquiry #${inquiryId} marked as "${status}".`);
  };

  const handleUserRole = async (targetId: number, role: AdminUser['role']) => {
    if (targetId === user.id && role !== 'admin') {
      setErrorMsg('You cannot demote your own active admin account.');
      return;
    }
    try {
      await httpClient.patch(`/admin/users/${targetId}/role`, { role });
    } catch {
      // Offline optimistic update
    }
    setUsers((prev) => prev.map((u) => (u.id === targetId ? { ...u, role } : u)));
    notify(`User #${targetId} role updated to "${role}".`);
  };

  const handleUserApproval = async (
    targetId: number,
    approvalStatus: 'approved' | 'pending' | 'rejected'
  ) => {
    try {
      await httpClient.patch(`/admin/users/${targetId}/approval`, { approvalStatus });
    } catch {
      // Offline optimistic update
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, approval_status: approvalStatus } : u))
    );
    notify(`User #${targetId} approval status set to "${approvalStatus}".`);
  };

  const handleStockAdjust = async (book: BookItem, nextQty: number) => {
    const safeQty = Math.max(0, nextQty);
    try {
      await httpClient.patch(`/admin/books/${book.id}/stock`, { stockQty: safeQty });
    } catch {
      // Offline optimistic update
    }
    setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, stock_qty: safeQty } : b)));
    notify(`Updated stock for "${book.title}" to ${safeQty}.`);
  };

  const handleDeleteBook = async (bookId: number) => {
    try {
      await httpClient.delete(`/admin/books/${bookId}`);
    } catch {
      // Offline optimistic update
    }
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    notify(`Book #${bookId} removed from catalog.`);
  };

  const handleCreateBook = async (e: FormEvent) => {
    e.preventDefault();
    let createdId = Date.now();
    try {
      const res = await httpClient.post<{ success: true; data: { id: number } }>('/admin/books', {
        title: bookTitle,
        author: bookAuthor,
        publisher: bookPublisher,
        brand: bookBrand,
        isbn: bookIsbn,
        category: bookCategory,
        priceLkr: Number(bookPrice),
        stockQty: Number(bookStock),
        deliveryAvailable: true,
        collectionAvailable: true,
        description: bookDesc,
      });
      createdId = res.data.id;
    } catch {
      // Offline optimistic add
    }

    setBooks((prev) => [
      {
        id: createdId,
        title: bookTitle,
        author: bookAuthor,
        publisher: bookPublisher,
        brand: bookBrand,
        isbn: bookIsbn,
        category: bookCategory,
        price_lkr: Number(bookPrice).toFixed(2),
        stock_qty: Number(bookStock),
        delivery_available: 1,
        collection_available: 1,
        cover_url: null,
        description: bookDesc,
      },
      ...prev,
    ]);
    notify(`Book "${bookTitle}" added to Book Store.`);
    setBookTitle('');
    setBookAuthor('');
    setBookPublisher('');
    setBookBrand('');
    setBookIsbn('');
    setBookPrice('');
    setBookDesc('');
  };

  const handleCreateArticle = async (e: FormEvent) => {
    e.preventDefault();
    let createdId = Date.now();
    try {
      const res = await httpClient.post<{ success: true; data: { id: number } }>('/articles', {
        title: artTitle,
        slug: artSlug,
        category: artCategory,
        summary: artSummary,
        content: artContent,
        previewImageUrl: '/assets/diagrams/mdr-rheocurve-preview.svg',
        diagramUrl: '/assets/diagrams/mdr-rheocurve-preview.svg',
      });
      createdId = res.data.id;
    } catch {
      // Offline optimistic add
    }

    setArticles((prev) => [
      {
        id: createdId,
        title: artTitle,
        slug: artSlug,
        category: artCategory,
        summary: artSummary,
        preview_image_url: '/assets/diagrams/mdr-rheocurve-preview.svg',
        diagram_url: '/assets/diagrams/mdr-rheocurve-preview.svg',
        pdf_url: null,
        published_at: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    notify(`Technical article "${artTitle}" published.`);
    setArtTitle('');
    setArtSlug('');
    setArtSummary('');
    setArtContent('');
  };

  const handleDeleteArticle = async (articleId: number) => {
    try {
      await httpClient.delete(`/admin/articles/${articleId}`);
    } catch {
      // Offline optimistic delete
    }
    setArticles((prev) => prev.filter((a) => a.id !== articleId));
    notify(`Article #${articleId} deleted.`);
  };

  const handleCreateDirectory = async (e: FormEvent) => {
    e.preventDefault();
    let createdId = Date.now();
    try {
      const res = await httpClient.post<{ success: true; data: { id: number } }>('/directory', {
        section: dirSection,
        subCategory: dirSub,
        name: dirName,
        organization: dirOrg,
        country: dirCountry,
        contactEmail: dirEmail || undefined,
      });
      createdId = res.data.id;
    } catch {
      // Offline optimistic add
    }

    setDirectory((prev) => [
      {
        id: createdId,
        section: dirSection,
        sub_category: dirSub,
        name: dirName,
        organization: dirOrg,
        country: dirCountry,
        specs_json: null,
        website_url: null,
        contact_email: dirEmail || null,
      },
      ...prev,
    ]);
    notify(`Directory entry "${dirName}" added.`);
    setDirName('');
    setDirOrg('');
    setDirEmail('');
  };

  const handleDeleteDirectory = async (entryId: number) => {
    try {
      await httpClient.delete(`/admin/directory/${entryId}`);
    } catch {
      // Offline optimistic delete
    }
    setDirectory((prev) => prev.filter((d) => d.id !== entryId));
    notify(`Directory entry #${entryId} deleted.`);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'books', label: 'Products & Books', icon: BookOpen, count: books.length },
    { id: 'orders', label: 'Orders', icon: ClipboardList, count: orders.length },
    { id: 'users', label: 'User Management', icon: Users, count: users.length },
    { id: 'articles', label: 'Technical Articles', icon: FileText, count: articles.length },
    { id: 'directory', label: 'Industry Directory', icon: Building2, count: directory.length },
    { id: 'inquiries', label: 'Inquiries Desk', icon: Mail, count: inquiries.length },
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
      {/* Admin Header */}
      <div className="bg-industrial-slate text-white rounded-xl p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
            RubberNeu Control Center • RBAC Admin
          </span>
          <h1 className="text-2xl font-extrabold mt-1">Platform Administration</h1>
        </div>
        <div className="text-xs text-slate-300">
          Signed in as <span className="font-bold text-white">{user.fullName}</span> ({user.email})
        </div>
      </div>

      {feedback && (
        <div className="mb-5 p-3 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 p-3 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Sidebar Navigation */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-industrial-border rounded-xl p-2 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
                tab === item.id
                  ? 'bg-industrial-slate text-white'
                  : 'text-slate-700 hover:bg-industrial-surface'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon
                  className={`w-4 h-4 ${
                    tab === item.id ? 'text-amber-400' : 'text-industrial-steel'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold rounded tabular-nums ${
                    tab === item.id
                      ? 'bg-slate-800 text-amber-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Main Admin Workspace */}
        <div className="flex-1 w-full space-y-6">
          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Books in Catalog', val: books.length || overview.booksCount },
                  { label: 'Total Orders', val: orders.length || overview.ordersCount },
                  { label: 'Registered Users', val: users.length || overview.usersCount },
                  { label: 'Technical Articles', val: articles.length || overview.articlesCount },
                  { label: 'Directory Listings', val: directory.length || overview.directoryCount },
                  {
                    label: 'Open Inquiries',
                    val: inquiries.filter((i) => i.status !== 'resolved').length,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-industrial-border rounded-lg p-5"
                  >
                    <p className="text-2xl font-extrabold text-industrial-slate tabular-nums">
                      {stat.val}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-industrial-border rounded-lg p-5">
                  <h2 className="text-sm font-bold text-industrial-slate mb-3">Latest Orders</h2>
                  <div className="divide-y divide-industrial-border text-xs">
                    {orders.slice(0, 3).map((o) => (
                      <div key={o.id} className="py-2.5 flex justify-between">
                        <div>
                          <p className="font-bold tabular-nums">Order #{o.id}</p>
                          <p className="text-slate-500">{o.customer_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold tabular-nums">
                            Rs. {Number(o.total_lkr).toLocaleString()}
                          </p>
                          <span className="uppercase text-[10px] font-bold text-industrial-amber">
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-industrial-border rounded-lg p-5">
                  <h2 className="text-sm font-bold text-industrial-slate mb-3">Open Inquiries</h2>
                  <div className="divide-y divide-industrial-border text-xs">
                    {inquiries.slice(0, 3).map((inq) => (
                      <div key={inq.id} className="py-2.5">
                        <div className="flex justify-between">
                          <span className="font-bold text-industrial-slate">{inq.name}</span>
                          <span className="uppercase text-[10px] font-bold text-industrial-steel">
                            {inq.status}
                          </span>
                        </div>
                        <p className="text-slate-600 truncate mt-0.5">{inq.subject}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS & BOOKS */}
          {tab === 'books' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateBook}
                className="bg-white border border-industrial-border rounded-xl p-6 space-y-4 text-xs"
              >
                <h2 className="text-base font-bold text-industrial-slate flex items-center gap-2">
                  <Plus className="w-4 h-4 text-industrial-amber" />
                  <span>Add New Book / Product (LKR)</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    required
                    placeholder="Title"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Author"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Publisher"
                    value={bookPublisher}
                    onChange={(e) => setBookPublisher(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Brand"
                    value={bookBrand}
                    onChange={(e) => setBookBrand(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="ISBN (e.g. 978...)"
                    value={bookIsbn}
                    onChange={(e) => setBookIsbn(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded tabular-nums"
                  />
                  <input
                    required
                    placeholder="Category"
                    value={bookCategory}
                    onChange={(e) => setBookCategory(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Price (Rs.)"
                    value={bookPrice}
                    onChange={(e) => setBookPrice(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded tabular-nums"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Stock Qty"
                    value={bookStock}
                    onChange={(e) => setBookStock(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded tabular-nums"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  minLength={10}
                  placeholder="Book description..."
                  value={bookDesc}
                  onChange={(e) => setBookDesc(e.target.value)}
                  className="w-full p-2.5 border border-industrial-border rounded"
                />
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-industrial-amber text-white rounded hover:bg-amber-700"
                >
                  Add Book to Catalog
                </button>
              </form>

              <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
                <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                  <thead className="bg-industrial-slate text-white">
                    <tr>
                      <th className="px-4 py-3">Book Title &amp; ISBN</th>
                      <th className="px-4 py-3">Price (LKR)</th>
                      <th className="px-4 py-3">Stock Qty</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-industrial-border">
                    {books.map((b) => (
                      <tr key={b.id} className="hover:bg-industrial-surface">
                        <td className="px-4 py-3">
                          <p className="font-bold text-industrial-slate">{b.title}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {b.brand} • ISBN {b.isbn}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums whitespace-nowrap">
                          Rs. {Number(b.price_lkr).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleStockAdjust(b, b.stock_qty - 1)}
                              className="w-6 h-6 border border-industrial-border rounded hover:bg-slate-100"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-bold tabular-nums">
                              {b.stock_qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleStockAdjust(b, b.stock_qty + 1)}
                              className="w-6 h-6 border border-industrial-border rounded hover:bg-slate-100"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteBook(b.id)}
                            aria-label={`Delete ${b.title}`}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ORDERS */}
          {tab === 'orders' && (
            <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
              <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                <thead className="bg-industrial-slate text-white">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total (LKR)</th>
                    <th className="px-4 py-3">Fulfillment</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-industrial-border">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-industrial-surface">
                      <td className="px-4 py-3 font-bold tabular-nums">#{o.id}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{o.customer_name}</div>
                        <div className="text-slate-500">{o.customer_email}</div>
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        Rs. {Number(o.total_lkr).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 capitalize">{o.fulfillment_type}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Order #${o.id} status`}
                          value={o.status}
                          onChange={(e) => void handleOrderStatus(o.id, e.target.value)}
                          className="h-8 px-2 border border-industrial-border rounded text-xs"
                        >
                          {['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled'].map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. USER MANAGEMENT */}
          {tab === 'users' && (
            <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
              <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                <thead className="bg-industrial-slate text-white">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name &amp; Email</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Assigned Role</th>
                    <th className="px-4 py-3">Writer Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-industrial-border">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-industrial-surface">
                      <td className="px-4 py-3 font-bold tabular-nums">#{u.id}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-industrial-slate">{u.full_name}</p>
                        <p className="text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-500 tabular-nums">
                        {u.created_at.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          onChange={(e) =>
                            void handleUserRole(u.id, e.target.value as AdminUser['role'])
                          }
                          className="h-8 px-2 border border-industrial-border rounded text-xs font-semibold"
                        >
                          <option value="customer">customer</option>
                          <option value="editor">editor (News Writer)</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${
                              (u.approval_status ?? 'approved') === 'approved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : (u.approval_status ?? 'approved') === 'pending'
                                  ? 'bg-amber-50 text-industrial-amber border-amber-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {u.approval_status ?? 'approved'}
                          </span>
                          {u.role === 'editor' && (u.approval_status ?? 'approved') !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => void handleUserApproval(u.id, 'approved')}
                              className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600 text-white rounded hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                          )}
                          {u.role === 'editor' && (u.approval_status ?? 'approved') === 'pending' && (
                            <button
                              type="button"
                              onClick={() => void handleUserApproval(u.id, 'rejected')}
                              className="px-2.5 py-1 text-[11px] font-bold bg-red-600 text-white rounded hover:bg-red-700"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 5. TECHNICAL ARTICLES */}
          {tab === 'articles' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateArticle}
                className="bg-white border border-industrial-border rounded-xl p-6 space-y-3 text-xs"
              >
                <h2 className="text-base font-bold text-industrial-slate">
                  Publish Technical Article
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    minLength={5}
                    placeholder="Article Title"
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    pattern="^[a-z0-9-]+$"
                    placeholder="url-slug-lowercase"
                    value={artSlug}
                    onChange={(e) => setArtSlug(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <select
                    value={artCategory}
                    onChange={(e) => setArtCategory(e.target.value as ArticleCategory)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  >
                    {(Object.keys(ARTICLE_CATEGORY_META) as ArticleCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {ARTICLE_CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  minLength={20}
                  placeholder="Technical summary (min 20 chars)..."
                  value={artSummary}
                  onChange={(e) => setArtSummary(e.target.value)}
                  className="w-full h-9 px-3 border border-industrial-border rounded"
                />
                <textarea
                  required
                  rows={3}
                  minLength={50}
                  placeholder="Full technical article content (min 50 chars)..."
                  value={artContent}
                  onChange={(e) => setArtContent(e.target.value)}
                  className="w-full p-2.5 border border-industrial-border rounded"
                />
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-industrial-slate text-white rounded hover:bg-slate-800"
                >
                  Publish Article
                </button>
              </form>

              <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
                <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                  <thead className="bg-industrial-slate text-white">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Published</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-industrial-border">
                    {articles.map((a) => (
                      <tr key={a.id} className="hover:bg-industrial-surface">
                        <td className="px-4 py-3 font-bold text-industrial-slate">{a.title}</td>
                        <td className="px-4 py-3">
                          {ARTICLE_CATEGORY_META[a.category]?.label ?? a.category}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-slate-500">
                          {a.published_at.slice(0, 10)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteArticle(a.id)}
                            aria-label={`Delete ${a.title}`}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. INDUSTRY DIRECTORY */}
          {tab === 'directory' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateDirectory}
                className="bg-white border border-industrial-border rounded-xl p-6 space-y-3 text-xs"
              >
                <h2 className="text-base font-bold text-industrial-slate">
                  Add Industry Directory Listing
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={dirSection}
                    onChange={(e) => setDirSection(e.target.value as DirectorySection)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  >
                    <option value="raw_materials">Raw Materials</option>
                    <option value="equipment_processing">Processing Equipment</option>
                    <option value="equipment_testing">Testing Equipment</option>
                    <option value="manufacturers">Manufacturers</option>
                    <option value="products">Rubber Products</option>
                    <option value="compounding_services">Compounding Services</option>
                    <option value="laboratories">Laboratories</option>
                  </select>
                  <input
                    required
                    placeholder="Sub-category"
                    value={dirSub}
                    onChange={(e) => setDirSub(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Listing Name"
                    value={dirName}
                    onChange={(e) => setDirName(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Organization"
                    value={dirOrg}
                    onChange={(e) => setDirOrg(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={dirCountry}
                    onChange={(e) => setDirCountry(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                  <input
                    type="email"
                    placeholder="Contact Email (Optional)"
                    value={dirEmail}
                    onChange={(e) => setDirEmail(e.target.value)}
                    className="h-9 px-3 border border-industrial-border rounded"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-industrial-slate text-white rounded hover:bg-slate-800"
                >
                  Add Directory Entry
                </button>
              </form>

              <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
                <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                  <thead className="bg-industrial-slate text-white">
                    <tr>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3">Section / Sub-category</th>
                      <th className="px-4 py-3">Country</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-industrial-border">
                    {directory.slice(0, 20).map((d) => (
                      <tr key={d.id} className="hover:bg-industrial-surface">
                        <td className="px-4 py-3">
                          <p className="font-bold text-industrial-slate">{d.name}</p>
                          <p className="text-slate-500">{d.organization}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold">{d.section}</span>
                          <span className="text-slate-400"> • {d.sub_category}</span>
                        </td>
                        <td className="px-4 py-3">{d.country}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteDirectory(d.id)}
                            aria-label={`Delete ${d.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. INQUIRIES DESK */}
          {tab === 'inquiries' && (
            <div className="bg-white border border-industrial-border rounded-xl overflow-x-auto">
              <table className="min-w-full divide-y divide-industrial-border text-xs text-left">
                <thead className="bg-industrial-slate text-white">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Sender</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-industrial-border">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-industrial-surface">
                      <td className="px-4 py-3 font-bold tabular-nums">#{inq.id}</td>
                      <td className="px-4 py-3 capitalize">
                        {inq.inquiry_type.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{inq.name}</div>
                        <div className="text-slate-500">{inq.email}</div>
                      </td>
                      <td className="px-4 py-3">{inq.subject}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Inquiry #${inq.id} status`}
                          value={inq.status}
                          onChange={(e) => void handleInquiryStatus(inq.id, e.target.value)}
                          className="h-8 px-2 border border-industrial-border rounded text-xs"
                        >
                          {['new', 'in_review', 'resolved'].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
