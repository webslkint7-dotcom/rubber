import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../app/AuthProvider';
import { useCart } from '../app/CartProvider';
import { BrandLogo } from './BrandLogo';
import { HeaderDialog } from './HeaderDialog';
import { SearchOverlay } from './SearchOverlay';
import { headerGroups, type HeaderGroup, type HeaderLink } from './headerMenu';

function CategoryLinks({ item, onNavigate }: { item: HeaderLink; onNavigate: () => void }) {
  const children = item.children ?? [];
  const groups = [...new Set(children.map(child => child.group ?? ''))];
  return <div className="grid gap-4 sm:grid-cols-2">
    {groups.map(group => <div key={group || 'categories'}>
      {group && <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-500">{group}</p>}
      <ul className="space-y-0.5">
        {children.filter(child => (child.group ?? '') === group).map(child => <li key={child.to}>
          <Link to={child.to} onClick={onNavigate} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-orange-50 hover:text-orange-800 focus-visible:bg-orange-50">
            {child.label}
          </Link>
        </li>)}
      </ul>
    </div>)}
  </div>;
}

function MenuLink({ item, onNavigate, onBrowse }: { item: HeaderLink; onNavigate: () => void; onBrowse?: (item: HeaderLink) => void }) {
  const Icon = item.icon;
  return <div>
    <Link to={item.to} onClick={onNavigate} className="group flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-orange-50 focus-visible:bg-orange-50">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-colors group-hover:bg-orange-100 group-hover:text-[#EA580C] group-focus-visible:bg-orange-100 group-focus-visible:text-[#EA580C]"><Icon className="h-4 w-4" /></span>
      <span><span className="block text-sm font-semibold text-slate-900 transition-colors group-hover:text-[#EA580C] group-focus-visible:text-[#EA580C]">{item.label}</span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-600">{item.description}</span></span>
    </Link>
    {item.children && (onBrowse ? <button type="button" onClick={() => onBrowse(item)} data-browse={item.to}
      className="mb-1 ml-12 inline-flex items-center gap-1 rounded px-1 py-1 text-xs font-semibold text-slate-600 hover:text-orange-700">
      Browse categories <ChevronRight className="h-3.5 w-3.5" />
    </button> : <details className="mb-2 ml-12 text-xs text-slate-600">
      <summary className="cursor-pointer rounded py-1 font-semibold hover:text-orange-700">Browse categories</summary>
      <div className="mt-2"><CategoryLinks item={item} onNavigate={onNavigate} /></div>
    </details>)}
  </div>;
}

function DesktopPanel({ group, onNavigate }: { group: HeaderGroup; onNavigate: () => void }) {
  const [selected, setSelected] = useState<HeaderLink | null>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (selected) backButton.current?.focus(); }, [selected]);
  const goBack = () => {
    const target = selected?.to;
    setSelected(null);
    requestAnimationFrame(() => {
      const buttons = panel.current?.querySelectorAll<HTMLButtonElement>('[data-browse]');
      Array.from(buttons ?? []).find(button => button.dataset.browse === target)?.focus();
    });
  };
  return <div ref={panel} className={'max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-2xl ring-1 ring-slate-900/10 ' +
    (group.columns.length > 1 || selected ? 'w-[40rem]' : 'w-80')}>
    {selected ? <>
      <div className="mb-3 flex items-center gap-3 border-b border-slate-200 px-2 pb-3">
        <button ref={backButton} type="button" onClick={goBack} aria-label="Back to menu" className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></button>
        <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Categories</p><h3 className="text-base font-bold text-slate-900">{selected.label}</h3></div>
      </div>
      <CategoryLinks item={selected} onNavigate={onNavigate} />
      <Link to={selected.to} onClick={onNavigate} className="mt-3 block rounded-lg border-t border-slate-200 px-3 pt-3 text-sm font-semibold text-orange-700 hover:text-orange-900">View all {selected.label} →</Link>
    </> : <div className={group.columns.length > 1 ? 'grid grid-cols-2 gap-4' : ''}>
      {group.columns.map((column, i) => <div key={i}>
        {column.label && <p className="mb-2 px-3 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">{column.label}</p>}
        {column.links.map(item => <MenuLink key={item.to} item={item} onNavigate={onNavigate} onBrowse={setSelected} />)}
      </div>)}
    </div>}
  </div>;
}

export function Navbar() {
  const reduced = useReducedMotion();
  const { user } = useAuth();
  const { wishlistCount, itemCount, subtotalLkr, formatLkr, setDrawerOpen } = useCart();
  const [active, setActive] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const header = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const location = useLocation();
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
      setCompact(window.scrollY > 160);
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


  return <header ref={header} className="sticky top-0 z-[100]">
    <div className="border-b border-slate-200 bg-white">
      <div className={'mx-auto flex max-w-screen-2xl items-center justify-between gap-2 px-3 transition-[height] duration-300 motion-reduce:transition-none sm:px-6 lg:px-10 ' + (compact ? 'h-16 sm:h-20' : 'h-20 sm:h-24')}>
        <BrandLogo compact={compact} />
        <button type="button" onClick={openSearch} className="hidden h-10 min-w-0 flex-1 max-w-md items-center gap-3 rounded-full border border-slate-300/80 bg-[#F1F5F9] px-4 text-left text-sm text-slate-500 transition-colors hover:border-slate-400 lg:flex">
          <Search className="h-4 w-4 shrink-0" /><span className="flex-1 truncate">Search articles, books, ISBN, standards...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">⌘K</kbd>
        </button>
        <div className="flex shrink-0 items-center gap-0 sm:gap-2 lg:gap-4">
          <button type="button" onClick={openSearch} aria-label="Search" className="rounded-lg p-1.5 sm:p-2 text-slate-700 hover:bg-slate-100 lg:hidden"><Search className="h-5 w-5" /></button>
          <Link to={user ? '/account' : '/login'} className="flex items-center gap-1.5 rounded-lg p-1.5 sm:p-2 text-sm font-medium text-slate-700 hover:bg-slate-100" aria-label="Account">
            <User className="h-5 w-5" /><span className="hidden xl:inline">{user ? user.fullName.split(' ')[0] : 'Account'}</span>
          </Link>
          <Link to="/bookstore?view=wishlist" aria-label={'Wishlist, ' + wishlistCount + ' items'} className="flex items-center gap-1 rounded-lg p-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
            <Heart className="h-5 w-5" /><span className="hidden xl:inline">Wishlist</span><span className="hidden rounded-full bg-slate-100 px-1.5 py-0.5 text-xs tabular-nums sm:inline">{wishlistCount}</span>
          </Link>
          <button type="button" onClick={() => { closeMenu(); setDrawerOpen(true); }} aria-label="Open Shopping Cart"
            className="flex items-center gap-1.5 rounded-full bg-[#0F172A] px-2 py-2 sm:gap-2 sm:px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-700">
            <ShoppingCart className="h-4 w-4 text-[#FB923C]" /><span className="tabular-nums">{itemCount}</span>
            <span className="hidden border-l border-slate-600 pl-2 tabular-nums lg:inline">{formatLkr(subtotalLkr)}</span>
          </button>
          <button type="button" onClick={() => { closeMenu(); setMobileOpen(true); }} aria-label="Open navigation menu" aria-expanded={mobileOpen}
            className="rounded-lg p-1.5 text-slate-800 hover:bg-slate-100 sm:p-2 lg:hidden"><Menu className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
    <LayoutGroup id="primary-navigation">
    <nav aria-label="Primary navigation" className={'hidden text-white lg:block ' + (scrolled ? 'bg-[#0B1120]/95 shadow-lg backdrop-blur-md' : 'bg-[#0B1120]')}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}>
      <div className="mx-auto flex max-w-screen-2xl items-center gap-1 px-10">
        {headerGroups.slice(0, 2).map(group => <div key={group.label} className="relative" onMouseEnter={() => openMenu(group.label)} onMouseLeave={delayClose}>
          <button type="button" aria-expanded={active === group.label} aria-controls={'menu-' + group.label.replace(/\W/g, '')}
            onClick={(event) => { if (event.detail === 0 && active === group.label) closeMenu(); else openMenu(group.label); }}
            className={'relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold transition-colors hover:text-[#FB923C] ' + (active === group.label ? 'text-[#FB923C]' : 'text-slate-100')}>
            {group.label}<ChevronDown className={'h-4 w-4 transition-transform duration-200 ' + (active === group.label ? 'rotate-180 text-[#FB923C]' : 'text-slate-300')} />
            {active === group.label && <motion.span layoutId="nav-indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-x-4 bottom-0 h-0.5 bg-[#EA580C]" />}
          </button>
          <div id={'menu-' + group.label.replace(/\W/g, '')} className={'absolute left-0 top-full z-[100] pt-2 ' + (active === group.label ? '' : 'pointer-events-none')}>
            <AnimatePresence>
              {active === group.label && <motion.div key={group.label} initial={reduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -6 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                <DesktopPanel group={group} onNavigate={closeMenu} />
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>)}
        <Link to="/bookstore" onMouseEnter={closeMenu} className={'relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:text-[#FB923C] ' + (location.pathname.startsWith('/bookstore') ? 'after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-orange-500' : '')}>
          Book Store
        </Link>
        {headerGroups.slice(2).map(group => <div key={group.label} className="relative" onMouseEnter={() => openMenu(group.label)} onMouseLeave={delayClose}>
          <button type="button" aria-expanded={active === group.label} aria-controls={'menu-' + group.label.replace(/\W/g, '')}
            onClick={(event) => { if (event.detail === 0 && active === group.label) closeMenu(); else openMenu(group.label); }}
            className={'relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold transition-colors hover:text-[#FB923C] ' + (active === group.label ? 'text-[#FB923C]' : 'text-slate-100')}>
            {group.label}<ChevronDown className={'h-4 w-4 transition-transform duration-200 ' + (active === group.label ? 'rotate-180 text-[#FB923C]' : 'text-slate-300')} />
            {active === group.label && <motion.span layoutId="nav-indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-x-4 bottom-0 h-0.5 bg-[#EA580C]" />}
          </button>
          <div id={'menu-' + group.label.replace(/\W/g, '')} className={'absolute left-0 top-full z-[100] pt-2 ' + (active === group.label ? '' : 'pointer-events-none')}>
            <AnimatePresence>
              {active === group.label && <motion.div key={group.label} initial={reduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -6 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                <DesktopPanel group={group} onNavigate={closeMenu} />
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>)}
      </div>
    </nav>
    </LayoutGroup>
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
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
        <Link to="/bookstore" onClick={() => setMobileOpen(false)} className="block rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-900 transition-colors hover:bg-slate-50">Book Store</Link>
        {headerGroups.slice(2).map(group => <details key={group.label} className="rounded-xl border border-slate-200">
          <summary className="cursor-pointer px-4 py-3 font-semibold text-slate-900">{group.label}</summary>
          <div className="px-2 pb-2">{group.columns[0].links.map(item => <MenuLink key={item.to} item={item} onNavigate={() => setMobileOpen(false)} />)}</div>
        </details>)}
        <Link to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="block rounded-xl border border-slate-200 px-4 py-3 font-semibold">Account</Link>
      </nav>
    </HeaderDialog>
  </header>;
}

