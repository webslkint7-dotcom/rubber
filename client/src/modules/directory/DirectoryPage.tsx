import { useEffect, useState } from 'react';
import { Building2, Globe, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';
import {
  FALLBACK_DIRECTORY_ENTRIES,
  SECTION_SUBCATEGORIES,
  type DirectoryEntry,
  type DirectorySection,
} from './directoryTypes';
import { InquiryModal } from './InquiryModal';
import { SpecDrawer } from './SpecDrawer';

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
  const [selectedSpecEntry, setSelectedSpecEntry] = useState<DirectoryEntry | null>(null);
  const [inquiryEntry, setInquiryEntry] = useState<DirectoryEntry | null>(null);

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
        }
      }
    }

    void loadEntries();
    return () => {
      cancelled = true;
    };
  }, [activeSection, subCategory, searchDraft, sort]);

  const subCategories = SECTION_SUBCATEGORIES[activeSection] ?? [];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10">
      <div className="border-b border-industrial-border pb-6 mb-6">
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
            <div className="inline-flex rounded-md border border-industrial-border bg-white p-1">
              <button
                type="button"
                onClick={() => setSearchParams({ section: 'equipment_processing' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${
                  activeSection === 'equipment_processing'
                    ? 'bg-industrial-slate text-white'
                    : 'text-slate-600 hover:text-industrial-slate'
                }`}
              >
                Processing Equipment
              </button>
              <button
                type="button"
                onClick={() => setSearchParams({ section: 'equipment_testing' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${
                  activeSection === 'equipment_testing'
                    ? 'bg-industrial-slate text-white'
                    : 'text-slate-600 hover:text-industrial-slate'
                }`}
              >
                Testing Equipment
              </button>
            </div>
          )}
        </div>

        {/* Sub-category Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubCategory('')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
              subCategory === ''
                ? 'bg-industrial-slate text-white border-industrial-slate'
                : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
            }`}
          >
            All
          </button>
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubCategory(sub)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                subCategory === sub
                  ? 'bg-industrial-amber text-white border-industrial-amber'
                  : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Keyword Search & Allow-listed Sort */}
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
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
        </div>
      </div>

      {/* Directory 4-Column Responsive Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 bg-white border border-industrial-border rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
          No directory listings matched your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {entries.map((entry) => {
            const imgSrc = resolveEntryImage(entry);
            return (
              <article
                key={entry.id}
                className="group bg-white border border-industrial-border rounded-lg overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-industrial-amber transition-all"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-industrial-surface border-b border-industrial-border overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={entry.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-950/80 text-amber-400 backdrop-blur-xs">
                      {entry.sub_category}
                    </span>
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-white/90 text-industrial-slate shadow-xs">
                      <Globe className="w-3 h-3 text-industrial-steel" />
                      {entry.country}
                    </span>
                  </div>

                  <div className="p-4">
                    <h2 className="text-sm font-bold text-industrial-slate leading-snug line-clamp-2 group-hover:text-industrial-steel transition-colors">
                      {entry.name}
                    </h2>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-600">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{entry.organization}</span>
                    </p>

                    {entry.specs_json && (
                      <div className="mt-3 pt-2.5 border-t border-industrial-border space-y-1">
                        {Object.entries(entry.specs_json)
                          .slice(0, 2)
                          .map(([k, v]) => (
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
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-industrial-border flex items-center gap-2">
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
                    className="flex-1 px-3 py-1.5 text-xs font-semibold bg-industrial-amber text-white rounded hover:bg-amber-700 transition-colors"
                  >
                    Request Quote / Specs
                  </button>
                </div>
              </article>
            );
          })}
        </div>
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
    </section>
  );
}
