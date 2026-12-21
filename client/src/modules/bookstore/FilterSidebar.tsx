import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { BookFiltersState, FacetItem } from './bookstoreTypes';

interface FilterSidebarProps {
  filters: BookFiltersState;
  categories: FacetItem[];
  brands: FacetItem[];
  publishers: FacetItem[];
  deliveryCount: number;
  collectionCount: number;
  onChange: (next: BookFiltersState) => void;
  onReset: () => void;
}

function CollapsibleGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-200 py-3.5 last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-industrial-slate"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-500" />
        )}
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

export function FilterSidebar({
  filters,
  categories,
  brands,
  publishers,
  deliveryCount,
  collectionCount,
  onChange,
  onReset,
}: FilterSidebarProps) {
  const [minDraft, setMinDraft] = useState(filters.minPrice);
  const [maxDraft, setMaxDraft] = useState(filters.maxPrice);

  const toggleMulti = (
    key: 'selectedCategories' | 'selectedBrands' | 'selectedPublishers',
    value: string
  ) => {
    const current = filters[key];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const applyPrice = () => {
    onChange({ ...filters, minPrice: minDraft, maxPrice: maxDraft });
  };

  const togglePreset = (min: string, max: string) => {
    const active = filters.minPrice === min && filters.maxPrice === max;
    const nextMin = active ? '' : min;
    const nextMax = active ? '' : max;
    setMinDraft(nextMin);
    setMaxDraft(nextMax);
    onChange({ ...filters, minPrice: nextMin, maxPrice: nextMax });
  };

  return (
    <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between pb-3 border-b border-industrial-border">
        <h2 className="text-sm font-bold text-industrial-slate">Filter Catalog</h2>
        <button
          type="button"
          onClick={() => {
            setMinDraft('');
            setMaxDraft('');
            onReset();
          }}
          className="text-[11px] font-semibold text-industrial-steel hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Stock Availability Toggle Switch */}
      <CollapsibleGroup title="Stock Availability">
        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
          <span>Hide out of stock</span>
          <button
            type="button"
            role="switch"
            aria-checked={filters.inStockOnly}
            onClick={() => onChange({ ...filters, inStockOnly: !filters.inStockOnly })}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              filters.inStockOnly ? 'bg-industrial-amber' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                filters.inStockOnly ? 'translate-x-4' : 'translate-x-1'
              }`}
            />
          </button>
        </label>
      </CollapsibleGroup>

      {/* Delivery & Collection with item counts */}
      <CollapsibleGroup title="Delivery & Collection">
        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
          <span className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.deliveryOnly}
              onChange={(e) => onChange({ ...filters, deliveryOnly: e.target.checked })}
              className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
            />
            <span>Delivery Available</span>
          </span>
          <span className="text-[11px] text-slate-400 tabular-nums">({deliveryCount})</span>
        </label>
        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
          <span className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.collectionOnly}
              onChange={(e) => onChange({ ...filters, collectionOnly: e.target.checked })}
              className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
            />
            <span>Store Collection</span>
          </span>
          <span className="text-[11px] text-slate-400 tabular-nums">({collectionCount})</span>
        </label>
      </CollapsibleGroup>

      {/* By Price (Rs.) */}
      <CollapsibleGroup title="By Price (Rs.)">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min Rs."
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            className="h-8 px-2 text-xs tabular-nums border border-industrial-border rounded focus:outline-none focus:ring-1 focus:ring-industrial-steel"
          />
          <input
            type="number"
            min="0"
            placeholder="Max Rs."
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            className="h-8 px-2 text-xs tabular-nums border border-industrial-border rounded focus:outline-none focus:ring-1 focus:ring-industrial-steel"
          />
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="w-full h-8 text-xs font-bold bg-industrial-steel text-white rounded-full hover:bg-blue-900 transition-colors"
        >
          Apply
        </button>

        <div className="space-y-1.5 pt-1">
          {[
            { label: 'Under Rs. 5,000', min: '', max: '5000' },
            { label: 'Rs. 5,000 – Rs. 18,000', min: '5000', max: '18000' },
            { label: 'Above Rs. 18,000', min: '18000', max: '' },
          ].map((preset) => (
            <label
              key={preset.label}
              className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={filters.minPrice === preset.min && filters.maxPrice === preset.max}
                onChange={() => togglePreset(preset.min, preset.max)}
                className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
              />
              <span>{preset.label}</span>
            </label>
          ))}
        </div>
      </CollapsibleGroup>

      {/* Category */}
      <CollapsibleGroup title="Category">
        {categories.map((c) => (
          <label
            key={c.name}
            className="flex items-center justify-between text-xs text-slate-700 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.selectedCategories.includes(c.name)}
                onChange={() => toggleMulti('selectedCategories', c.name)}
                className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
              />
              <span>{c.name}</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">({c.item_count})</span>
          </label>
        ))}
      </CollapsibleGroup>

      {/* Publisher */}
      <CollapsibleGroup title="Publisher">
        {publishers.map((p) => (
          <label
            key={p.name}
            className="flex items-center justify-between text-xs text-slate-700 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.selectedPublishers.includes(p.name)}
                onChange={() => toggleMulti('selectedPublishers', p.name)}
                className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
              />
              <span>{p.name}</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">({p.item_count})</span>
          </label>
        ))}
      </CollapsibleGroup>

      {/* Brand */}
      <CollapsibleGroup title="Brand">
        {brands.map((b) => (
          <label
            key={b.name}
            className="flex items-center justify-between text-xs text-slate-700 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.selectedBrands.includes(b.name)}
                onChange={() => toggleMulti('selectedBrands', b.name)}
                className="rounded border-slate-300 text-industrial-amber focus:ring-industrial-amber"
              />
              <span>{b.name}</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">({b.item_count})</span>
          </label>
        ))}
      </CollapsibleGroup>
    </aside>
  );
}
