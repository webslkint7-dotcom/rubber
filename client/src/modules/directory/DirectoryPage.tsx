import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, Check, Columns3, Globe, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import {
  FALLBACK_DIRECTORY_ENTRIES,
  SECTION_SUBCATEGORIES,
  type DirectoryEntry,
  type DirectorySection,
} from './directoryTypes';
import { InquiryModal } from './InquiryModal';
import { SpecDrawer } from './SpecDrawer';
import { MaterialComparison } from './MaterialComparison';
import { MaterialSpecRow } from './MaterialSpecRow';
import { CountryFlag } from './CountryFlag';
import { CountryFilter } from './CountryFilter';
import { AccreditationBadge } from './AccreditationBadge';
import { LabTestChips } from './LabTestChips';
import { ScrollableCategoryBar } from './ScrollableCategoryBar';
import { ProductSpecs } from './ProductSpecs';

interface DirectoryPageProps {
  title: string;
  section: DirectorySection;
}

interface DirectoryApiResponse {
  success: true;
  data: {
    items: DirectoryEntry[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

const SUBCATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  'Natural Rubber': '/assets/images/Natural_rubber_sheets_on_table_9e328c4b.webp',
  'Synthetic Rubber': '/assets/images/Synthetic_rubber_materials_arranged_7841b4f4.webp',
  'Carbon Black': '/assets/images/Carbon_black_and_rubber_sample_1561429a.webp',
  'Mineral Fillers': '/assets/images/Mineral_fillers_in_laboratory_di…_eb445e8e.webp',
  'Process Aids': '/assets/images/Rubber_processing_aids_in_labora…_5e0cd535.webp',
  Plasticizers: '/assets/images/Rubber_processing_aids_in_labora…_286d70f8.webp',
  Accelerators: '/assets/images/Rubber_vulcanization_accelerator…_381c9f0b.webp',
  'Vulcanizing Agents': '/assets/images/Rubber_vulcanizing_agents_on_lab…_e6287b87.webp',
};

const SECTION_FALLBACK_IMAGES: Record<DirectorySection, string> = {
  raw_materials: '/assets/images/Natural_rubber_sheets_on_table_9e328c4b.webp',
  equipment_processing: '/assets/images/Heavy_rubber_mixer_in_factory_bd95af8a.webp',
  equipment_testing: '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
  manufacturers: '/assets/images/Rubber_injection_molding_in_action_5fa2aa98.webp',
  products: '/assets/images/Industrial_rubber_sealing_compon…_58ac9c0e.webp',
  compounding_services: '/assets/images/Industrial_mixer_mixing_rubber_c…_46c55828.webp',
  laboratories: '/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp',
};

function resolveEntryImage(entry: DirectoryEntry): string {
  return (
    entry.image_url ||
    SUBCATEGORY_FALLBACK_IMAGES[entry.sub_category] ||
    SECTION_FALLBACK_IMAGES[entry.section]
  );
}

function getCategoryAccent(subCategory: string): { dot: string; topHover: string } {
  switch (subCategory) {
    case 'Vulcanizing Agents':
    case 'Accelerators':
      return { dot: 'bg-amber-400', topHover: 'hover:border-t-amber-500' };
    case 'Carbon Black':
    case 'Mineral Fillers':
      return { dot: 'bg-slate-300', topHover: 'hover:border-t-slate-600' };
    case 'Natural Rubber':
    case 'Synthetic Rubber':
      return { dot: 'bg-teal-400', topHover: 'hover:border-t-teal-600' };
    case 'Process Aids':
    case 'Plasticizers':
      return { dot: 'bg-blue-400', topHover: 'hover:border-t-blue-600' };
    default:
      return { dot: 'bg-amber-400', topHover: 'hover:border-t-industrial-amber' };
  }
}

export function DirectoryPage({ title, section }: DirectoryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSub = searchParams.get('sub') ?? '';
  const urlSectionParam = searchParams.get('section');

  const isEquipmentRoute =
    section === 'equipment_processing' || section === 'equipment_testing';

  const activeSection: DirectorySection =
    isEquipmentRoute &&
      (urlSectionParam === 'equipment_processing' || urlSectionParam === 'equipment_testing')
      ? urlSectionParam
      : section;

  const [subCategory, setSubCategory] = useState(urlSub);
  const [searchDraft, setSearchDraft] = useState('');
  const [sort, setSort] = useState<'name_asc' | 'name_desc' | 'country_asc'>('name_asc');
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [selectedSpecEntry, setSelectedSpecEntry] = useState<DirectoryEntry | null>(null);
  const [inquiryEntry, setInquiryEntry] = useState<DirectoryEntry | null>(null);
  const [comparison, setComparison] = useState<DirectoryEntry[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [countryFilter, setCountryFilter] = useState('');
  const [countries, setCountries] = useState<string[]>([]);

  useEffect(() => {
    if (activeSection !== 'manufacturers') {
      setCountryFilter('');
      setCountries([]);
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'manufacturers') {
      setCountries((current) => [...new Set([...current, ...entries.map((entry) => entry.country).filter(Boolean)])].sort((a, b) => a.localeCompare(b)));
    }
  }, [entries, activeSection]);

  useEffect(() => {
    if (activeSection !== 'manufacturers') return;
    let cancelled = false;
    async function loadCountries() {
      let items: DirectoryEntry[];
      try {
        const response = await httpClient.get<DirectoryApiResponse>('/directory/manufacturers?sort=name_asc&limit=100');
        items = response.data.items;
      } catch {
        items = FALLBACK_DIRECTORY_ENTRIES.filter((entry) => entry.section === 'manufacturers');
      }
      if (!cancelled) {
        setCountries((current) => [...new Set([...current, ...items.map((entry) => entry.country).filter(Boolean)])].sort((a, b) => a.localeCompare(b)));
      }
    }
    void loadCountries();
    return () => { cancelled = true; };
  }, [activeSection]);

  useEffect(() => {
    setComparison([]);
    setShowComparison(false);
  }, [activeSection]);

  function toggleComparison(entry: DirectoryEntry) {
    setComparison((current) => current.some((item) => item.id === entry.id)
      ? current.filter((item) => item.id !== entry.id)
      : [...current, entry]);
  }

  useEffect(() => {
    setSubCategory(urlSub);
  }, [urlSub, activeSection]);

  useEffect(() => {
    let cancelled = false;

    async function loadEntries() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort });
        if (subCategory) params.set('subCategory', subCategory);
        if (searchDraft.trim()) params.set('q', searchDraft.trim());

        const res = await httpClient.get<DirectoryApiResponse>(
          `/directory/${activeSection}?${params.toString()}`
        );

        if (!cancelled) {
          setEntries(res.data.items);
        }
      } catch {
        if (!cancelled) {
          const q = searchDraft.trim().toLowerCase();
          const filtered = FALLBACK_DIRECTORY_ENTRIES.filter((e) => {
            if (e.section !== activeSection) return false;
            if (subCategory && e.sub_category !== subCategory) return false;
            if (
              q &&
              !e.name.toLowerCase().includes(q) &&
              !e.organization.toLowerCase().includes(q) &&
              !e.country.toLowerCase().includes(q)
            ) {
              return false;
            }
            return true;
          }).sort((a, b) => {
            if (sort === 'name_desc') return b.name.localeCompare(a.name);
            if (sort === 'country_asc') return a.country.localeCompare(b.country);
            return a.name.localeCompare(b.name);
          });
          setEntries(filtered);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    }

    void loadEntries();
    return () => {
      cancelled = true;
    };
  }, [activeSection, subCategory, searchDraft, sort]);

  const subCategories = SECTION_SUBCATEGORIES[activeSection] ?? [];
  const isRawMaterials = activeSection === 'raw_materials';
  const isManufacturers = activeSection === 'manufacturers';
  const isLaboratories = activeSection === 'laboratories';
  const visibleEntries = isManufacturers && countryFilter
    ? entries.filter((entry) => entry.country === countryFilter)
    : entries;
  const gridClasses = isRawMaterials
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
    : isLaboratories
    ? visibleEntries.length === 3
      ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'
      : visibleEntries.length <= 2
        ? 'grid grid-cols-1 gap-5 sm:grid-cols-2'
        : 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4'
    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5';

  return (
    <section className={`w-full px-4 sm:px-6 lg:px-10 ${isRawMaterials ? 'pt-4 pb-6 lg:pt-5' : 'py-10'} ${comparison.length >= 2 ? 'pb-48' : ''}`}>
      <div className={`border-b border-industrial-border ${isRawMaterials ? 'mb-4 pb-3' : 'pb-6 mb-6'}`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-amber">
              Global Rubber Industry Directory
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-industrial-slate mt-1">
              {title}
            </h1>
          </div>

          {/* Processing vs Testing Toggle on Machine & Equipment */}
          {isEquipmentRoute && (
            <div className="inline-flex rounded-lg border border-industrial-border bg-white p-1 shadow-xs">
              {[
                { id: 'equipment_processing', label: 'Processing Equipment' },
                { id: 'equipment_testing', label: 'Testing Equipment' },
              ].map((opt) => {
                const isActive = activeSection === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSearchParams({ section: opt.id })}
                    className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${isActive ? 'text-white' : 'text-slate-600 hover:text-industrial-slate'
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="equipment-section-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-md bg-industrial-slate"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sub-category Tabs with Sliding Active Pill + Mobile Scroll Fade Mask */}
        {activeSection === 'products' ? (
          <ScrollableCategoryBar categories={subCategories} value={subCategory} onChange={setSubCategory} />
        ) : <div
          className={activeSection === 'manufacturers'
            ? 'mt-5 flex flex-nowrap items-center gap-1.5 overflow-x-auto scroll-smooth overscroll-x-contain py-1 pr-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%_-_24px),transparent)] motion-reduce:scroll-auto'
            : `${isRawMaterials ? 'mt-3' : 'mt-5'} flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] sm:[mask-image:none]`}
        >
          {['', ...subCategories].map((sub) => {
            const isActive = subCategory === sub;
            return (
              <button
                key={sub || 'all'}
                type="button"
                onClick={() => setSubCategory(sub)}
                className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full border shrink-0 transition-colors ${isActive
                  ? 'text-white border-transparent'
                  : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
                  }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={activeSection === 'manufacturers' ? 'manufacturers-filter-pill' : 'directory-sub-pill'}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className={`absolute inset-0 rounded-full ${sub === '' ? 'bg-industrial-slate' : 'bg-industrial-amber'
                      }`}
                  />
                )}
                <span className="relative z-10">{sub || 'All'}</span>
              </button>
            );
          })}
        </div>}

        {/* Keyword Search & Allow-listed Sort */}
        <div className={`${isRawMaterials ? 'mt-2.5' : 'mt-4'} flex flex-col sm:flex-row gap-3`}>
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder={`Search ${title.toLowerCase()} by name, organization, or country...`}
              className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
            />
          </div>

          <select
            aria-label="Sort directory entries"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="h-9 px-3 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
          >
            <option value="name_asc">Sort: Name (A–Z)</option>
            <option value="name_desc">Sort: Name (Z–A)</option>
            <option value="country_asc">Sort: Country (A–Z)</option>
          </select>
          {isManufacturers && <CountryFilter countries={countries} value={countryFilter} onChange={setCountryFilter} />}
        </div>
      </div>

      {/* Directory 4-Column Responsive Grid */}
      {loading && !(isLaboratories && hasLoaded) ? (
        <div className={gridClasses}>
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 bg-white border border-industrial-border rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : visibleEntries.length === 0 && !isLaboratories ? (
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
          No directory listings matched your current filter.
        </div>
      ) : (
        <motion.div
          layout
          className={gridClasses}
        >
          <AnimatePresence mode="popLayout">
            {visibleEntries.map((entry) => {
              const imgSrc = resolveEntryImage(entry);
              const accent = getCategoryAccent(entry.sub_category);
              const isCompared = comparison.some((item) => item.id === entry.id);
              return (
                <motion.article
                  layout
                  key={entry.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={`group bg-white border border-industrial-border border-t-2 rounded-lg overflow-hidden flex flex-col justify-between shadow-xs hover:-translate-y-1 hover:shadow-lg transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none ${isManufacturers || activeSection === 'products' ? 'hover:border-amber-500/40 focus-within:border-amber-500/40' : isRawMaterials ? 'hover:border-amber-500 focus-within:border-amber-500' : accent.topHover}`}
                >
                  <div>
                    <div className={`relative ${activeSection === 'laboratories' || activeSection === 'products' ? 'h-44' : isManufacturers ? 'aspect-[16/9]' : isRawMaterials ? 'h-36 sm:h-40 lg:h-44' : 'aspect-[16/10]'} bg-industrial-surface border-b border-industrial-border overflow-hidden`}>
                      <img
                        src={imgSrc}
                        alt={entry.name}
                        loading="lazy"
                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform ease-out motion-reduce:transform-none ${isManufacturers ? 'duration-700' : 'duration-300'}`}
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-slate-950/75 text-slate-100 border border-white/10 backdrop-blur-md">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                        <span>{entry.sub_category}</span>
                      </span>
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-white/85 text-industrial-slate border border-white/40 backdrop-blur-md shadow-xs">
                        {activeSection === 'manufacturers'
                          ? <CountryFlag country={entry.country} />
                          : <Globe className="w-3 h-3 text-industrial-steel" />}
                        {entry.country}
                      </span>
                      {activeSection === 'laboratories' && (
                        <AccreditationBadge accreditation={entry.specs_json?.accreditation} />
                      )}
                    </div>

                    <div className={isRawMaterials || activeSection === 'products' ? 'px-4 py-3' : 'p-4'}>
                      <h2 className="text-sm font-bold text-industrial-slate leading-snug line-clamp-2 group-hover:text-industrial-steel transition-colors">
                        {entry.name}
                      </h2>
                      {activeSection === 'manufacturers' ? (
                        <button
                          type="button"
                          onClick={() => setSelectedSpecEntry(entry)}
                          className="group/company mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-sm text-xs text-slate-600 transition-colors duration-200 hover:text-amber-700 focus-visible:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        >
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{entry.organization}</span>
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 -translate-x-1 opacity-0 transition-[transform,opacity] duration-200 group-hover/company:translate-x-0 group-hover/company:opacity-100 group-focus-visible/company:translate-x-0 group-focus-visible/company:opacity-100 motion-reduce:transform-none" />
                        </button>
                      ) : <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{entry.organization}</span>
                      </p>}

                      {entry.specs_json && (activeSection === 'products' ? (
                        <ProductSpecs specs={entry.specs_json} />
                      ) : (
                        <div className={`${isRawMaterials ? 'mt-2 pt-2' : 'mt-3 pt-2.5'} border-t border-industrial-border space-y-1`}>
                          {(activeSection === 'laboratories'
                            ? Object.entries(entry.specs_json)
                            : Object.entries(entry.specs_json).slice(0, 2))
                            .map(([k, v]) => activeSection === 'laboratories' && /^tests?$/i.test(k) ? (
                              <LabTestChips key={k} value={v} />
                            ) : isManufacturers ? (
                              <div key={k} className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                                <span className="text-slate-500 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                                <span className="flex flex-wrap gap-1">
                                  {(Array.isArray(v) ? v : [v]).map((value, index) => (
                                    <span key={index} className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-semibold tabular-nums text-slate-700">
                                      {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                                    </span>
                                  ))}
                                </span>
                              </div>
                            ) : isRawMaterials ? (
                              <MaterialSpecRow key={k} name={k} value={v} />
                            ) : (
                              <div key={k} className="flex justify-between text-[11px] gap-2">
                                <span className="text-slate-500 capitalize">
                                  {k.replace(/([A-Z])/g, ' $1').trim()}
                                </span>
                                <span className="font-semibold text-industrial-slate tabular-nums truncate">
                                  {Array.isArray(v) ? v.join(', ') : String(v)}
                                </span>
                              </div>
                            ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`px-4 ${isRawMaterials || activeSection === 'products' ? 'py-2.5' : 'pb-4 pt-3'} border-t border-industrial-border flex flex-wrap items-center gap-2`}>
                      {isRawMaterials && (
                        <button
                          type="button"
                          aria-pressed={isCompared}
                          aria-label={`Compare ${entry.name}`}
                          onClick={() => toggleComparison(entry)}
                          className={`inline-flex items-center gap-1.5 rounded border px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${isCompared ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-400 hover:text-amber-800'}`}
                        >
                          {isCompared ? <Check className="h-3.5 w-3.5" /> : <Columns3 className="h-3.5 w-3.5" />}
                          {isCompared ? 'Selected' : 'Compare'}
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => setSelectedSpecEntry(entry)}
                      className="px-3 py-1.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold border border-industrial-border rounded hover:bg-slate-50 text-industrial-slate"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-industrial-steel" />
                      <span>Specs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInquiryEntry(entry)}
                      className="group/btn relative overflow-hidden flex-1 px-3 py-1.5 text-xs font-semibold bg-industrial-amber text-white rounded hover:bg-amber-600 shadow-xs transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                      />
                      <span className="relative">Request Quote / Specs</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
          {isLaboratories && (
            <motion.div layout className="col-span-full">
              <Link
                to="/contact"
                className="group/lab-cta flex items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-white/70 px-5 py-4 transition-[border-color,box-shadow,background-color] duration-300 hover:border-amber-400 hover:bg-amber-50/40 hover:shadow-[0_0_22px_rgba(251,191,36,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <span>
                  <span className="block text-sm font-bold text-industrial-slate">Add Your Lab to the Directory</span>
                  <span className="mt-0.5 block text-xs text-slate-500">Submit your laboratory for editorial review.</span>
                </span>
                <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-600 transition-transform duration-300 group-hover/lab-cta:translate-x-1 group-focus-visible/lab-cta:translate-x-1 motion-reduce:transform-none" />
              </Link>
            </motion.div>
          )}
        </motion.div>
      )}

      <SpecDrawer
        entry={selectedSpecEntry}
        onClose={() => setSelectedSpecEntry(null)}
        onInquire={(entry) => {
          setSelectedSpecEntry(null);
          setInquiryEntry(entry);
        }}
      />

      <InquiryModal entry={inquiryEntry} onClose={() => setInquiryEntry(null)} />
      <MaterialComparison
        entries={comparison}
        open={showComparison}
        onOpen={() => setShowComparison(true)}
        onClose={() => setShowComparison(false)}
        onClear={() => { setComparison([]); setShowComparison(false); }}
      />
    </section>
  );
}
