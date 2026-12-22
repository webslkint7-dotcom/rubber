import { Link } from 'react-router-dom';
import { CartPanel } from './CartPanel';

export function CartPage() {
  return <section className="bg-[#F8FAFC] px-4 py-10 text-slate-900 sm:px-6 lg:px-10 lg:py-16">
    <div className="mx-auto max-w-6xl">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600"><Link to="/bookstore" className="hover:text-teal-800">Book Store</Link> / Cart</nav>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Your Cart</h1>
      <CartPanel />
    </div>
  </section>;
}

