import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../app/AuthProvider';
import { useCart } from '../app/CartProvider';
import { BrandLogo } from './BrandLogo';
import { HeaderDialog } from './HeaderDialog';
import { headerGroups, searchLinks, type HeaderLink } from './headerMenu';

function MenuLink({ item, onNavigate }: { item: HeaderLink; onNavigate: () => void }) {
  const Icon = item.icon;
  return <div>
    <Link to={item.to} onClick={onNavigate} className="group flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50">
      <span className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 group-hover:text-orange-700"><Icon className="h-4 w-4" /></span>
      <span><span className="block text-sm font-semibold text-slate-900">{item.label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{item.description}</span></span>
    </Link>
    {item.children && <details className="ml-12 mb-1 text-xs text-slate-500">
      <summary className="cursor-pointer rounded py-1 hover:text-orange-700">Browse categories</summary>
      <div className="mt-1 flex flex-wrap gap-1 pb-2">
        {item.children.map(child => <Link key={child.to} to={child.to} onClick={onNavigate} className="rounded-md bg-slate-100 px-2 py-1 text-slate-700 hover:bg-orange-50 hover:text-orange-800">{child.group ? child.group + ' · ' : ''}{child.label}</Link>)}
      </div>
    </details>}
  </div>;
}

export function Navbar() {
  const { user } = useAuth();
  const { wishlistCount, itemCount, subtotalLkr, formatLkr, setDrawerOpen } = useCart();
  const [active, setActive] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const location = useLocation();
  const navigate = useNavigate();
  const closeMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActive(null);
  }, []);
  const openMenu = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActive(label);
  };
  const delayClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(closeMenu, 180);
  };
  useEffect(() => {
    closeMenu();
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.key, closeMenu]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        closeMenu();
        setMobileOpen(false);
        setSearchOpen(true);
      }
      if (event.key === 'Escape') closeMenu();
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) closeMenu();
    };
    const scroll = () => {
      const hero = document.querySelector('[aria-label="RubberNeu showcase"]');
      setScrolled(window.scrollY > (hero ? hero.getBoundingClientRect().height - 40 : 48));
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const resize = () => { if (desktop.matches) setMobileOpen(false); };
    window.addEventListener('keydown', keys);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', scroll, { passive: true });
    desktop.addEventListener('change', resize);
    scroll();
    return () => {
      window.removeEventListener('keydown', keys);
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', scroll);
      desktop.removeEventListener('change', resize);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [closeMenu]);
  const openSearch = () => { closeMenu(); setMobileOpen(false); setSearchOpen(true); };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSearchOpen(false);
    navigate('/search' + (query.trim() ? '?q=' + encodeURIComponent(query.trim()) : ''));
  };
  const matches = searchLinks.filter(item => (item.label + ' ' + item.description).toLowerCase().includes(query.trim().toLowerCase()));

  return <header ref={header} className="sticky top-0 z-40">
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-20 lg:px-10">
        <BrandLogo />
        <button type="button" onClick={openSearch} className="hidden h-10 w-full max-w-md items-center gap-3 rounded-full border border-slate-200 bg-[#F1F5F9] px-4 text-left text-sm text-slate-500 transition-colors hover:border-slate-300 md:flex">
          <Search className="h-4 w-4 shrink-0" /><span className="flex-1 truncate">Search articles, books, ISBN, standards...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">⌘K</kbd>
        </button>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3 lg:gap-4">
          <button type="button" onClick={openSearch} aria-label="Search" className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"><Search className="h-5 w-5" /></button>
          <Link to={user ? '/account' : '/login'} className="flex items-center gap-1.5 rounded-lg p-2 text-sm font-medium text-slate-700 hover:bg-slate-100" aria-label="Account">
            <User className="h-5 w-5" /><span className="hidden xl:inline">{user ? user.fullName.split(' ')[0] : 'Account'}</span>
          </Link>
          <Link to="/bookstore?view=wishlist" aria-label={'Wishlist, ' + wishlistCount + ' items'} className="flex items-center gap-1 rounded-lg p-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
            <Heart className="h-5 w-5" /><span className="hidden xl:inline">Wishlist</span><span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs tabular-nums">{wishlistCount}</span>
          </Link>
          <button type="button" onClick={() => { closeMenu(); setDrawerOpen(true); }} aria-label="Open Shopping Cart"
            className="flex items-center gap-2 rounded-full bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700">
            <ShoppingCart className="h-4 w-4 text-[#FB923C]" /><span className="tabular-nums">{itemCount}</span>
            <span className="hidden border-l border-slate-600 pl-2 tabular-nums sm:inline">{formatLkr(subtotalLkr)}</span>
          </button>
          <button type="button" onClick={() => { closeMenu(); setMobileOpen(true); }} aria-label="Open navigation menu" aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-slate-800 hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
    <nav aria-label="Primary navigation" className={'hidden text-white lg:block ' + (scrolled ? 'bg-[#0B1120]/95 shadow-lg backdrop-blur-md' : 'bg-[#0B1120]')}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}>
      <div className="mx-auto flex max-w-screen-2xl items-center gap-1 px-10">
        {headerGroups.slice(0, 2).map(group => <div key={group.label} className="relative" onMouseEnter={() => openMenu(group.label)} onMouseLeave={delayClose}>
          <button type="button" aria-expanded={active === group.label} aria-controls={'menu-' + group.label.replace(/\W/g, '')}
            onClick={(event) => { if (event.detail === 0 && active === group.label) closeMenu(); else openMenu(group.label); }}
            className={'relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold transition-colors hover:text-white ' + (active === group.label ? 'text-white' : 'text-slate-200')}>
            {group.label}<ChevronDown className={'h-4 w-4 text-slate-400 transition-transform duration-200 ' + (active === group.label ? 'rotate-180' : '')} />
            {active === group.label && <span className="absolute inset-x-4 bottom-0 h-0.5 bg-[#EA580C]" />}
          </button>
          <div id={'menu-' + group.label.replace(/\W/g, '')} className={'absolute left-0 top-full z-50 pt-2 transition-[opacity,transform,visibility] duration-200 ' +
            (active === group.label ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none')}>
            <div className={'max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl ' + (group.columns.length > 1 ? 'grid w-[40rem] grid-cols-2 gap-4' : 'w-80')}>
              {group.columns.map((column, i) => <div key={i}>
                {column.label && <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{column.label}</p>}
                {column.links.map(item => <MenuLink key={item.to} item={item} onNavigate={closeMenu} />)}
              </div>)}
            </div>
          </div>
        </div>)}
        <Link to="/bookstore" onMouseEnter={closeMenu} className={'relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-[#FB923C] ' + (location.pathname.startsWith('/bookstore') ? 'after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-orange-500' : '')}>
          Book Store <span className="rounded border border-orange-400/30 bg-orange-400/10 px-1.5 py-0.5 text-[10px]">LKR</span>
        </Link>
        {headerGroups.slice(2).map(group => <div key={group.label} className="relative" onMouseEnter={() => openMenu(group.label)} onMouseLeave={delayClose}>
          <button type="button" aria-expanded={active === group.label} aria-controls={'menu-' + group.label.replace(/\W/g, '')}
            onClick={(event) => { if (event.detail === 0 && active === group.label) closeMenu(); else openMenu(group.label); }}
            className="relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-slate-200 hover:text-white">
            {group.label}<ChevronDown className={'h-4 w-4 text-slate-400 transition-transform duration-200 ' + (active === group.label ? 'rotate-180' : '')} />
            {active === group.label && <span className="absolute inset-x-4 bottom-0 h-0.5 bg-[#EA580C]" />}
          </button>
          <div id={'menu-' + group.label.replace(/\W/g, '')} className={'absolute left-0 top-full z-50 pt-2 transition-[opacity,transform,visibility] duration-200 ' +
            (active === group.label ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none')}>
            <div className="w-80 rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl">
              {group.columns[0].links.map(item => <MenuLink key={item.to} item={item} onNavigate={closeMenu} />)}
            </div>
          </div>
        </div>)}
      </div>
    </nav>
    <HeaderDialog open={searchOpen} onClose={() => setSearchOpen(false)} label="Search RubberNeu">
      <form onSubmit={submit} className="flex items-center gap-3 border-b border-slate-200 p-4">
        <Search className="h-5 w-5 text-slate-500" />
        <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search articles, books, ISBN, standards..." aria-label="Search RubberNeu"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" />
        <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
      </form>
      <div className="p-3">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{query ? 'Matching sections' : 'Explore RubberNeu'}</p>
        <div className="max-h-[45vh] overflow-y-auto">
          {matches.slice(0, query ? 8 : 5).map(item => <MenuLink key={item.to} item={{ ...item, children: undefined }} onNavigate={() => setSearchOpen(false)} />)}
        </div>
        <button type="button" onClick={() => { setSearchOpen(false); navigate('/search' + (query.trim() ? '?q=' + encodeURIComponent(query.trim()) : '')); }}
          className="mt-2 w-full rounded-lg bg-slate-100 px-3 py-2.5 text-left text-sm font-semibold text-slate-800 hover:bg-orange-50">
          {query.trim() ? 'Search all results for “' + query.trim() + '”' : 'Open full search'} →
        </button>
      </div>
    </HeaderDialog>
    <HeaderDialog open={mobileOpen} onClose={() => setMobileOpen(false)} label="Navigation menu" drawer>
      <div className="flex items-center justify-between border-b border-slate-200 bg-[#0B1120] p-4 text-white">
        <span className="font-semibold">RubberNeu Navigation</span>
        <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
      </div>
      <nav aria-label="Mobile navigation" className="space-y-2 p-4">
        {headerGroups.slice(0, 2).map(group => <details key={group.label} className="rounded-xl border border-slate-200">
          <summary className="cursor-pointer px-4 py-3 font-semibold text-slate-900">{group.label}</summary>
          {group.columns.map((column, i) => <div key={i} className="px-2 pb-2">
            {column.label && <p className="px-3 py-2 text-xs font-semibold uppercase text-slate-500">{column.label}</p>}
            {column.links.map(item => <MenuLink key={item.to} item={item} onNavigate={() => setMobileOpen(false)} />)}
          </div>)}
        </details>)}
        <Link to="/bookstore" onClick={() => setMobileOpen(false)} className="block rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 font-semibold text-orange-800">Book Store · LKR</Link>
        {headerGroups.slice(2).map(group => <details key={group.label} className="rounded-xl border border-slate-200">
          <summary className="cursor-pointer px-4 py-3 font-semibold text-slate-900">{group.label}</summary>
          <div className="px-2 pb-2">{group.columns[0].links.map(item => <MenuLink key={item.to} item={item} onNavigate={() => setMobileOpen(false)} />)}</div>
        </details>)}
        <Link to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="block rounded-xl border border-slate-200 px-4 py-3 font-semibold">Account</Link>
      </nav>
    </HeaderDialog>
  </header>;
}
