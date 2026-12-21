import { useState } from 'react';
import { Heart, Menu, ShoppingCart, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../app/AuthProvider';
import { useCart } from '../app/CartProvider';
import { BrandLogo } from './BrandLogo';
import { MegaDropdown, type DropdownLink } from './MegaDropdown';
import { SearchBar } from './SearchBar';

const ARTICLE_LINKS: DropdownLink[] = [
  { label: 'All Technical Articles', to: '/articles' },
  { label: 'Rubber Technology', to: '/articles/rubber_technology' },
  { label: 'Compounding', to: '/articles/compounding' },
  { label: 'Testing & Characterization', to: '/articles/testing_characterization' },
  { label: 'Compliance', to: '/articles/compliance' },
  { label: 'Sustainability', to: '/articles/sustainability' },
];

const RAW_MATERIAL_LINKS: DropdownLink[] = [
  'Natural Rubber',
  'Synthetic Rubber',
  'Carbon Black',
  'Mineral Fillers',
  'Process Aids',
  'Plasticizers',
  'Accelerators',
  'Vulcanizing Agents',
].map((sub) => ({ label: sub, to: `/raw-materials?sub=${encodeURIComponent(sub)}` }));

const EQUIPMENT_LINKS: DropdownLink[] = [
  ...[
    'Compression',
    'Transfer',
    'Injection moulding',
    'Extrusion',
    'Calendaring',
    'Two roll mills',
    'Internal mixers',
    'Others',
  ].map((sub) => ({
    group: 'Processing Equipment',
    label: sub,
    to: `/equipment?section=equipment_processing&sub=${encodeURIComponent(sub)}`,
  })),
  ...[
    'Hardness',
    'Tensile',
    'Rheology',
    'Rebound Resilience',
    'Abrasion',
    'Thermal Analysis',
    'Low temp',
    'Ozone',
    'Dynamic',
    'Impact',
  ].map((sub) => ({
    group: 'Testing Equipment',
    label: sub,
    to: `/equipment?section=equipment_testing&sub=${encodeURIComponent(sub)}`,
  })),
];

const MANUFACTURER_LINKS: DropdownLink[] = [
  'Compression',
  'Transfer',
  'Injection moulding',
  'Extrusion',
  'Calendaring',
  'Rubber bonding',
  'Vulcanisation',
  'Fabric coating',
  'Over moulding',
  'Tool making',
].map((sub) => ({ label: sub, to: `/manufacturers?sub=${encodeURIComponent(sub)}` }));

const PRODUCT_LINKS: DropdownLink[] = [
  'Hose',
  'Seal',
  'O-ring',
  'Gasket',
  'Rubber linings',
  'Mats',
  'Profiles',
  'Couplings',
  'Diaphragms',
  'Bellows',
  'Buffers',
  'Mounts',
  'Pads',
  'Rubber-coated fabrics',
].map((sub) => ({ label: sub, to: `/products?sub=${encodeURIComponent(sub)}` }));

const STANDARDS_LINKS: DropdownLink[] = [
  { label: 'All Standards', to: '/standards' },
  { label: 'BS ISO', to: '/standards?body=BS_ISO' },
  { label: 'ASTM', to: '/standards?body=ASTM' },
  { label: 'MIL', to: '/standards?body=MIL' },
  { label: 'DTD', to: '/standards?body=DTD' },
  { label: 'AMS', to: '/standards?body=AMS' },
  { label: 'Fire', to: '/standards?body=FIRE' },
  { label: 'Other', to: '/standards?body=OTHER' },
];

export function Navbar() {
  const { user } = useAuth();
  const { wishlistCount, itemCount, subtotalLkr, formatLkr, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-industrial-border shadow-xs">
      {/* Top Utility Bar */}
      <div className="w-full px-3 sm:px-6 lg:px-10 py-0 h-14 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <BrandLogo />

        <div className="hidden md:flex flex-1 justify-center px-3">
          <SearchBar />
        </div>

        {/* Utility Icons: Account, Wishlist, Shopping Cart */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to={user ? '/account' : '/login'}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-industrial-slate hover:bg-slate-100 rounded-md transition-colors"
          >
            <User className="w-4 h-4 text-industrial-steel" />
            <span className="hidden sm:inline">{user ? user.fullName.split(' ')[0] : 'Account'}</span>
          </Link>

          <Link
            to="/bookstore?view=wishlist"
            className="relative flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-industrial-slate hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4 text-industrial-amber" />
            <span className="hidden xl:inline">Wishlist</span>
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold tabular-nums rounded-full bg-amber-100 text-industrial-amber">
              {wishlistCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-semibold bg-industrial-slate text-white hover:bg-industrial-charcoal rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-industrial-amber"
            aria-label="Open Shopping Cart"
          >
            <ShoppingCart className="w-4 h-4 text-amber-400" />
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold tabular-nums rounded-full bg-industrial-steel text-white">
              {itemCount}
            </span>
            <span className="hidden sm:inline border-l border-slate-700 pl-2 tabular-nums">
              {formatLkr(subtotalLkr)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-md text-industrial-slate hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <SearchBar />
      </div>

      {/* Desktop Bottom Navigation Row */}
      <nav
        aria-label="Primary Navigation"
        className="hidden lg:block bg-industrial-slate border-t border-slate-800"
      >
        <div className="w-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-0.5 py-1">
          <MegaDropdown label="Technical Articles" to="/articles" items={ARTICLE_LINKS} />
          <Link
            to="/bookstore"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-amber-400 hover:text-amber-300 hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Book Store
          </Link>
          <MegaDropdown label="Raw Materials" to="/raw-materials" items={RAW_MATERIAL_LINKS} />
          <MegaDropdown label="Machine and Equipment" to="/equipment" items={EQUIPMENT_LINKS} wide />
          <MegaDropdown label="Rubber product manufactures" to="/manufacturers" items={MANUFACTURER_LINKS} />
          <Link
            to="/laboratories"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Laboratories
          </Link>
          <MegaDropdown label="Standards" to="/standards" items={STANDARDS_LINKS} />
          <MegaDropdown label="Rubber Products" to="/products" items={PRODUCT_LINKS} />
          <Link
            to="/technical-support"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Technical support
          </Link>
          <Link
            to="/conferences"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Conferences
          </Link>
          <Link
            to="/news"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            News
          </Link>
          <Link
            to="/contact"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Contact
          </Link>
          <Link
            to="/help"
            className="px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
          >
            Help
          </Link>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden bg-industrial-slate text-slate-200 border-t border-slate-800 px-3 py-3 max-h-[75vh] overflow-y-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-medium">
            {[
              { label: 'Technical Articles', to: '/articles' },
              { label: 'Book Store', to: '/bookstore', accent: true },
              { label: 'Raw Materials', to: '/raw-materials' },
              { label: 'Machine and Equipment', to: '/equipment' },
              { label: 'Rubber product manufactures', to: '/manufacturers' },
              { label: 'Laboratories', to: '/laboratories' },
              { label: 'Standards', to: '/standards' },
              { label: 'Rubber Products', to: '/products' },
              { label: 'Technical support', to: '/technical-support' },
              { label: 'Conferences', to: '/conferences' },
              { label: 'News', to: '/news' },
              { label: 'Contact', to: '/contact' },
              { label: 'Help', to: '/help' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`p-2 rounded bg-industrial-charcoal ${item.accent ? 'text-amber-400 font-semibold' : ''
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
