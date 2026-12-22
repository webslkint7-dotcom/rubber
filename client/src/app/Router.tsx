import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HomePage } from './HomePage';
import { LegalPage } from './LegalPage';
import { SearchPage } from './SearchPage';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { AdminDashboardPage } from '../modules/admin/AdminDashboardPage';
import { AccountDashboardPage } from '../modules/auth/AccountDashboardPage';
import { AuthPage } from '../modules/auth/AuthPage';
import { ArticlesPage } from '../modules/articles/ArticlesPage';
import { ArticleDetailPage } from '../modules/articles/ArticleDetailPage';
import { BookstorePage } from '../modules/bookstore/BookstorePage';
import { BookDetailPage } from '../modules/bookstore/BookDetailPage';
import { CartDrawer } from '../modules/bookstore/CartDrawer';
import { CartPage } from '../modules/bookstore/CartPage';
import { CommunityPage } from '../modules/community/CommunityPage';
import { NewsDetailPage } from '../modules/community/NewsDetailPage';
import { DirectoryPage } from '../modules/directory/DirectoryPage';
import { StandardsPage } from '../modules/standards/StandardsPage';

export function AppRouter() {
  const location = useLocation();
  const reduced = useReducedMotion();
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={location.pathname} initial={reduced ? false : { opacity: 0.8, y: 5 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduced ? 1 : 0.85 }}
            transition={{ duration: reduced ? 0 : 0.16 }}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:category" element={<ArticlesPage />} />
          <Route path="/articles/:category/:slug" element={<ArticleDetailPage />} />
          <Route path="/bookstore" element={<BookstorePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/bookstore/books/:id" element={<BookDetailPage />} />
          <Route path="/raw-materials" element={<DirectoryPage title="Raw Materials" section="raw_materials" />} />
          <Route path="/equipment" element={<DirectoryPage title="Machine & Equipment" section="equipment_processing" />} />
          <Route path="/manufacturers" element={<DirectoryPage title="Manufacturers" section="manufacturers" />} />
          <Route path="/products" element={<DirectoryPage title="Rubber Products" section="products" />} />
          <Route path="/compounding-services" element={<DirectoryPage title="Compounding Services" section="compounding_services" />} />
          <Route path="/laboratories" element={<DirectoryPage title="Testing Laboratories" section="laboratories" />} />
          <Route path="/standards" element={<StandardsPage />} />
          <Route path="/conferences" element={<CommunityPage title="Conferences & Events" mode="conferences" />} />
          <Route path="/news" element={<CommunityPage title="Industry News" mode="news" />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/technical-support" element={<CommunityPage title="Technical Support" mode="technical-support" />} />
          <Route path="/support" element={<CommunityPage title="Technical Support" mode="technical-support" />} />
          <Route path="/contact" element={<CommunityPage title="Contact Us" mode="contact" />} />
          <Route path="/help" element={<CommunityPage title="Help Center" mode="help" />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/privacy" element={<LegalPage mode="privacy" />} />
          <Route path="/terms" element={<LegalPage mode="terms" />} />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
          <Route path="/signup" element={<AuthPage initialMode="register" />} />
          <Route path="/account" element={<AccountDashboardPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer flush={['/login', '/register', '/signup'].includes(location.pathname)} />
      <CartDrawer />
    </div>
  );
}
