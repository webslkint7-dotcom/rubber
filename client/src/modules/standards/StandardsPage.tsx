import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Eye,
  Info,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { httpClient } from '../../services/httpClient';

export type StandardBody = 'BS_ISO' | 'ASTM' | 'MIL' | 'DTD' | 'AMS' | 'FIRE' | 'OTHER';

export interface StandardItem {
  id: number;
  standard_body: StandardBody;
  code: string;
  title: string;
  description: string;
  related_category: string;
  official_url?: string | null;
  image_url?: string | null;
}

const BODY_LABELS: Record<StandardBody, string> = {
  BS_ISO: 'BS ISO',
  ASTM: 'ASTM',
  MIL: 'MIL',
  DTD: 'DTD',
  AMS: 'AMS',
  FIRE: 'Fire',
  OTHER: 'Other',
};

const CATEGORY_IMAGES: Record<string, string> = {
  'Tensile Testing': '/assets/images/Tensile_machine_testing_rubber_s…_e5d71774.webp',
  'Hardness Testing': '/assets/images/Durometer_testing_rubber_specimen_988606c5.webp',
  'Sealing Performance': '/assets/images/Industrial_rubber_sealing_compon…_58ac9c0e.webp',
  'Material Specification': '/assets/images/Rubber_samples_on_laboratory_sur…_eaf583cb.webp',
  Rheology: '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
  'Ozone & Aging': '/assets/images/Rubber_ozone_testing_chamber_496118c1.webp',
  'Aerospace Seals': '/assets/images/Rubber_O-rings_arranged_in_compo…_08f44d37.webp',
  Aerospace: '/assets/images/Rubber_diaphragms_for_valves_1211137d.webp',
  'Fire & Safety': '/assets/images/Testing_rubber_in_laboratory_cha…_eba61e9a.webp',
  'Food Contact': '/assets/images/Laboratory_bottle_with_rubber_sa…_c005268f.webp',
  'Abrasion Testing': '/assets/images/Rubber_abrasion_testing_machine_…_1c48447f.webp',
  'Fluid Compatibility': '/assets/images/Scientist_examining_polymer_mate…_08159fe3.webp',
  'Potable Water': '/assets/images/Rubber_gaskets_arranged_on_surface_6165e065.webp',
};

function resolveStandardImage(std: StandardItem): string {
  return (
    std.image_url ||
    CATEGORY_IMAGES[std.related_category] ||
    '/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp'
  );
}

export const FALLBACK_STANDARDS: StandardItem[] = [
  {
    id: 1,
    standard_body: 'BS_ISO',
    code: 'ISO 37:2024',
    title: 'Rubber, vulcanized or thermoplastic — Determination of tensile stress-strain properties',
    description:
      'Specifies method for determining tensile strength, elongation at break, and stress at given elongation using dumbbell or ring test pieces.',
    related_category: 'Tensile Testing',
    official_url: 'https://www.iso.org/standard/83948.html',
  },
  {
    id: 2,
    standard_body: 'BS_ISO',
    code: 'ISO 48-4:2018',
    title: 'Rubber, vulcanized or thermoplastic — Determination of hardness (Shore durometer)',
    description:
      'Covers Shore A, Shore D, Shore AO, and Shore AM indentation hardness measurement.',
    related_category: 'Hardness Testing',
  },
  {
    id: 3,
    standard_body: 'BS_ISO',
    code: 'ISO 815-1:2019',
    title: 'Rubber, vulcanized or thermoplastic — Determination of compression set',
    description:
      'Method for evaluating permanent deformation after constant deflection at ambient or elevated temperatures.',
    related_category: 'Sealing Performance',
  },
  {
    id: 4,
    standard_body: 'ASTM',
    code: 'ASTM D2000-18',
    title: 'Standard Classification System for Rubber Products in Automotive Applications',
    description:
      'Tabulates physical property requirements by heat resistance (type) and oil swell resistance (class).',
    related_category: 'Material Specification',
  },
  {
    id: 5,
    standard_body: 'ASTM',
    code: 'ASTM D5289-19',
    title: 'Standard Test Method for Rubber Property — Vulcanization Using Rotorless Cure Meters',
    description:
      'Measures cure characteristics (ML, MH, ts2, t90) under isothermal oscillatory strain.',
    related_category: 'Rheology',
  },
  {
    id: 6,
    standard_body: 'ASTM',
    code: 'ASTM D1149-18',
    title: 'Standard Test Methods for Rubber Deterioration — Cracking in an Ozone Controlled Environment',
    description:
      'Evaluates resistance of vulcanized rubber to surface cracking under static or dynamic strain in ozone chambers.',
    related_category: 'Ozone & Aging',
  },
  {
    id: 7,
    standard_body: 'MIL',
    code: 'MIL-PRF-83282',
    title: 'Hydraulic Fluid & Elastomer Compatibility Specification',
    description:
      'Aerospace hydraulic system compatibility requirements for synthetic hydrocarbon-resistant elastomers.',
    related_category: 'Aerospace Seals',
  },
  {
    id: 8,
    standard_body: 'DTD',
    code: 'DTD 5514',
    title: 'Silicone & Fluorosilicone Elastomer Aerospace Sheet & Mouldings',
    description:
      'UK Defence standard for high-temperature aerospace elastomer sheeting and moulded parts.',
    related_category: 'Aerospace',
  },
  {
    id: 9,
    standard_body: 'AMS',
    code: 'AMS 7276',
    title: 'Fluoroelastomer (FKM) O-Rings High-Temperature Fluid Resistant',
    description:
      'Aerospace Material Specification for low-compression-set FKM sealing rings.',
    related_category: 'Aerospace',
  },
  {
    id: 10,
    standard_body: 'FIRE',
    code: 'EN 45545-2',
    title: 'Railway Applications — Fire Protection on Railway Vehicles',
    description:
      'Specifies smoke toxicity, flame spread, and heat release limits (HL1–HL3) for rubber gangways, profiles, and seals.',
    related_category: 'Fire & Safety',
  },
  {
    id: 11,
    standard_body: 'FIRE',
    code: 'UL 94 V-0',
    title: 'Tests for Flammability of Plastic & Elastomeric Materials',
    description:
      'Vertical burn classification verifying self-extinguishing behavior within 10 seconds without flaming drips.',
    related_category: 'Fire & Safety',
  },
  {
    id: 12,
    standard_body: 'OTHER',
    code: 'FDA 21 CFR 177.2600',
    title: 'Rubber Articles Intended for Repeated Use in Food Contact',
    description:
      'Lists permitted elastomer ingredients and aqueous/n-hexane extraction limits.',
    related_category: 'Food Contact',
  },
  {
    id: 13,
    standard_body: 'BS_ISO',
    code: 'ISO 4649:2024',
    title: 'Rubber, vulcanized or thermoplastic — Determination of abrasion resistance using a rotating cylindrical drum device',
    description:
      'Method A (non-rotating) and Method B (rotating test piece) for volumetric abrasion loss in mm³.',
    related_category: 'Abrasion Testing',
  },
  {
    id: 14,
    standard_body: 'BS_ISO',
    code: 'ISO 6502-3:2018',
    title: 'Rubber — Measurement of vulcanization characteristics using curemeters (Rotorless)',
    description:
      'Specifies Moving Die Rheometer (MDR) testing of scorch time, cure rate, and torque.',
    related_category: 'Rheology',
  },
  {
    id: 15,
    standard_body: 'ASTM',
    code: 'ASTM D412-16',
    title: 'Standard Test Methods for Vulcanized Rubber and Thermoplastic Elastomers — Tension',
    description:
      'Determines tensile strength, modulus at 100%/300%, and ultimate elongation on dumbbell specimens.',
    related_category: 'Tensile Testing',
  },
  {
    id: 16,
    standard_body: 'ASTM',
    code: 'ASTM D471-16a',
    title: 'Standard Test Method for Rubber Property — Effect of Liquids',
    description:
      'Evaluates volume swell, mass change, and hardness shift after immersion in IRM 901/903 oils and fuels.',
    related_category: 'Fluid Compatibility',
  },
  {
    id: 17,
    standard_body: 'MIL',
    code: 'MIL-DTL-25988',
    title: 'Fluorosilicone Rubber, Oil- and Fuel-Resistant Sheets, Strips, and Moulded Parts',
    description:
      'US Military specification for fluorosilicone (FVMQ) aerospace seals exposed to jet fuel from -60°C to +175°C.',
    related_category: 'Aerospace Seals',
  },
  {
    id: 18,
    standard_body: 'OTHER',
    code: 'BS 6920-1:2014',
    title: 'Suitability of Non-Metallic Products for Use in Contact with Water Intended for Human Consumption',
    description:
      'UK WRAS standard covering odor, flavor, appearance, cytotoxicity, and microbial growth for potable water seals.',
    related_category: 'Potable Water',
  },
];

export function StandardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const bodyParam = searchParams.get('body') ?? '';
  const activeBody = (bodyParam in BODY_LABELS ? bodyParam : '') as StandardBody | '';

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [standards, setStandards] = useState<StandardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStandard, setSelectedStandard] = useState<StandardItem | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStandards() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (activeBody) params.set('body', activeBody);
        if (query.trim()) params.set('q', query.trim());

        const res = await httpClient.get<{ success: true; data: StandardItem[] }>(
          `/standards?${params.toString()}`
        );
        if (!cancelled) {
          setStandards(res.data);
        }
      } catch {
        if (!cancelled) {
          const q = query.trim().toLowerCase();
          setStandards(
            FALLBACK_STANDARDS.filter((s) => {
              if (activeBody && s.standard_body !== activeBody) return false;
              if (
                q &&
                !s.code.toLowerCase().includes(q) &&
                !s.title.toLowerCase().includes(q) &&
                !s.description.toLowerCase().includes(q) &&
                !s.related_category.toLowerCase().includes(q)
              ) {
                return false;
              }
              return true;
            })
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadStandards();
    return () => {
      cancelled = true;
    };
  }, [activeBody, query]);

  const bodyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of FALLBACK_STANDARDS) {
      counts[s.standard_body] = (counts[s.standard_body] ?? 0) + 1;
    }
    return counts;
  }, []);

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Top Visual Banner */}
      <section className="relative bg-industrial-slate text-white border-b border-slate-800 overflow-hidden">
        <img
          src="/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp"
          alt="Elastomer testing laboratory and standards verification"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-950/70"
        />

        <div className="relative w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              International Standards Index
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Rubber &amp; Elastomer Standards Reference
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Searchable specification reference across BS ISO, ASTM, MIL, DTD, AMS, Fire &amp;
              Rail, and Food/Potable Water compliance standards.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-3.5 max-w-md text-xs text-slate-200 flex items-start gap-2.5 backdrop-blur-xs">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              This index aids discovery only. Consult the current official publication from the
              issuing body for authoritative compliance requirements.
            </span>
          </div>
        </div>
      </section>

      {/* Filter & View Controls */}
      <section className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-industrial-border pb-5">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                activeBody === ''
                  ? 'bg-industrial-amber text-white border-industrial-amber'
                  : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
              }`}
            >
              All ({FALLBACK_STANDARDS.length})
            </button>
            {(Object.keys(BODY_LABELS) as StandardBody[]).map((bodyKey) => (
              <button
                key={bodyKey}
                type="button"
                onClick={() => setSearchParams({ body: bodyKey })}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                  activeBody === bodyKey
                    ? 'bg-industrial-amber text-white border-industrial-amber'
                    : 'bg-white text-slate-700 border-industrial-border hover:bg-slate-50'
                }`}
              >
                {BODY_LABELS[bodyKey]} ({bodyCounts[bodyKey] ?? 0})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code, title, or scope (e.g. ISO 37)..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-industrial-border rounded-md focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
            </div>

            <div className="inline-flex rounded-md border border-industrial-border bg-white p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Card grid view"
                className={`p-1.5 rounded ${
                  viewMode === 'grid'
                    ? 'bg-industrial-slate text-white'
                    : 'text-slate-500 hover:text-industrial-slate'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`p-1.5 rounded ${
                  viewMode === 'table'
                    ? 'bg-industrial-slate text-white'
                    : 'text-slate-500 hover:text-industrial-slate'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-72 bg-white border border-industrial-border rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : standards.length === 0 ? (
          <div className="bg-white border border-industrial-border rounded-lg p-8 text-center text-sm text-slate-600">
            No standards matched your search criteria.
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {standards.map((std) => {
              const imgSrc = resolveStandardImage(std);
              return (
                <article
                  key={std.id}
                  className="group bg-white border border-industrial-border rounded-lg overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-industrial-amber transition-all"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-industrial-surface border-b border-industrial-border overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={`${std.code} ${std.related_category}`}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-950/85 text-amber-400 backdrop-blur-xs">
                        <ShieldCheck className="w-3 h-3" />
                        {BODY_LABELS[std.standard_body] ?? std.standard_body}
                      </span>
                      <span className="absolute top-2.5 right-2.5 max-w-[55%] truncate px-2 py-0.5 text-[10px] font-semibold rounded bg-white/95 text-industrial-slate shadow-xs">
                        {std.related_category}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="text-sm font-extrabold text-industrial-steel tabular-nums">
                        {std.code}
                      </p>
                      <h2 className="mt-1 text-sm font-bold text-industrial-slate leading-snug line-clamp-2">
                        {std.title}
                      </h2>
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {std.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 border-t border-industrial-border flex items-center justify-between gap-2">
                    {std.official_url ? (
                      <a
                        href={std.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-industrial-steel hover:underline"
                      >
                        <span>Official Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">Reference Index</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedStandard(std)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-industrial-slate text-white rounded hover:bg-industrial-amber transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Quick View</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-industrial-border rounded-lg overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-industrial-border text-left">
                <thead className="bg-industrial-slate text-white text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Standard Code</th>
                    <th className="px-4 py-3 font-semibold">Title &amp; Scope Summary</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-industrial-border text-xs">
                  {standards.map((std) => (
                    <tr key={std.id} className="hover:bg-industrial-surface transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-industrial-slate border border-slate-200">
                            <ShieldCheck className="w-3 h-3 text-industrial-steel" />
                            {BODY_LABELS[std.standard_body] ?? std.standard_body}
                          </span>
                          <span className="font-bold text-industrial-slate tabular-nums">
                            {std.code}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-industrial-slate">{std.title}</p>
                        <p className="text-slate-600 mt-1 leading-relaxed line-clamp-2">
                          {std.description}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-amber-50 text-industrial-amber border border-amber-200">
                          {std.related_category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          {std.official_url ? (
                            <a
                              href={std.official_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-industrial-steel hover:underline"
                            >
                              <span>Source</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-400">No official link</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedStandard(std)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-industrial-border rounded hover:bg-slate-100 text-industrial-slate"
                          >
                            <Eye className="w-3.5 h-3.5 text-industrial-steel" />
                            <span>Quick View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Quick View Drawer */}
      {selectedStandard && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSelectedStandard(null)}
            aria-hidden="true"
          />
          <aside
            aria-label="Standard Quick View Drawer"
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl flex flex-col z-10 border-l border-industrial-border"
          >
            <div className="px-5 py-4 bg-industrial-slate text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  {BODY_LABELS[selectedStandard.standard_body]}
                </span>
                <h2 className="text-base font-bold tabular-nums">{selectedStandard.code}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStandard(null)}
                aria-label="Close standard quick view"
                className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm overflow-y-auto flex-1">
              <div className="rounded-lg overflow-hidden border border-industrial-border aspect-[16/10] bg-industrial-surface">
                <img
                  src={resolveStandardImage(selectedStandard)}
                  alt={selectedStandard.code}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Title</p>
                <p className="mt-1 font-bold text-industrial-slate leading-snug">
                  {selectedStandard.title}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Scope Summary
                </p>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {selectedStandard.description}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Applicability
                </p>
                <span className="mt-1 inline-block px-2.5 py-1 text-xs font-semibold rounded bg-amber-50 text-industrial-amber border border-amber-200">
                  {selectedStandard.related_category}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Authoritative Source
                </p>
                {selectedStandard.official_url ? (
                  <a
                    href={selectedStandard.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-industrial-steel hover:underline"
                  >
                    <span>View Official Issuing Body Publication</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    No direct official link available in index. Consult the issuing body catalog.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
