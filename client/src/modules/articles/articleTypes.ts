export type ArticleCategory =
  | 'rubber_technology'
  | 'compounding'
  | 'testing_characterization'
  | 'compliance'
  | 'sustainability';

export interface ArticleSummary {
  id: number;
  title: string;
  slug: string;
  category: ArticleCategory;
  summary: string;
  author_or_source?: string;
  preview_image_url: string | null;
  diagram_url: string | null;
  pdf_url: string | null;
  published_at: string;
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
  parameters?: Array<{ parameter: string; value: string; standard?: string }>;
}

export const ARTICLE_CATEGORY_META: Record<
  ArticleCategory,
  { label: string; description: string }
> = {
  rubber_technology: {
    label: 'Rubber Technology',
    description:
      'Polymer physics, elastomer selection, viscoelasticity, and thermal/chemical resistance.',
  },
  compounding: {
    label: 'Compounding',
    description:
      'Formulation design, carbon black & silica reinforcement, cure packages, and mixing kinetics.',
  },
  testing_characterization: {
    label: 'Testing & Characterization',
    description:
      'MDR rheometry, tensile/compression set, DMA, ozone aging, and failure analysis.',
  },
  compliance: {
    label: 'Compliance',
    description:
      'REACH, RoHS, FDA 21 CFR 177.2600, nitrosamine-free curing, and aerospace/rail specifications.',
  },
  sustainability: {
    label: 'Sustainability',
    description:
      'Devulcanization, bio-based plasticizers, EUDR traceability, and circular elastomer manufacturing.',
  },
};

export const FALLBACK_ARTICLES: ArticleDetail[] = [
  {
    id: 1,
    title: 'Viscoelasticity and Glass Transition in Elastomer Networks',
    slug: 'viscoelasticity-glass-transition-elastomer-networks',
    category: 'rubber_technology',
    summary:
      'Engineering overview of Tg, tan delta damping behavior, and crosslink density effects across NR, SBR, and FKM.',
    content:
      "Elastomers exhibit time- and temperature-dependent mechanical behavior governed by chain mobility above the glass transition temperature (Tg).\n\nUnderstanding the storage modulus (E') and loss modulus (E'') across service frequencies enables reliable seal, bushing, and vibration mount design.\n\nAt temperatures below Tg, segmental motion freezes and the elastomer transitions into a rigid glassy state. Selecting polymers with appropriate Tg margins ensures sealing integrity in low-temperature aerospace and automotive environments.",
    preview_image_url: '/assets/images/Rubber_technology_manufacturing_…_48a4cf8b.webp',
    diagram_url: '/assets/diagrams/viscoelastic-curve-preview.svg',
    pdf_url: '/assets/pdfs/viscoelasticity-elastomers.pdf',
    published_at: '2026-11-10',
    parameters: [
      { parameter: 'NR Glass Transition (Tg)', value: '-72 °C', standard: 'ISO 11357-2' },
      { parameter: 'FKM Glass Transition (Tg)', value: '-20 °C to -40 °C', standard: 'ASTM D7426' },
      { parameter: 'Loss Factor (tan δ @ 23°C)', value: '0.05 – 0.18', standard: 'ISO 4664-1' },
    ],
  },
  {
    id: 2,
    title: 'Silica-Silane vs Carbon Black Reinforcement in Tread Compounds',
    slug: 'silica-silane-vs-carbon-black-tread-compounds',
    category: 'compounding',
    summary:
      'Comparative compounding study on rolling resistance, wet grip, and Payne effect mitigation using TESPT coupling agents.',
    content:
      'Precipitated silica combined with bifunctional organosilanes (TESPT) reduces hysteresis at 60°C while maintaining wet traction at 0°C.\n\nProper silanization temperature control (145°C–155°C) in internal mixers is critical to complete the silica-silane coupling reaction while preventing premature scorch from sulfur donation.\n\nCompared to N330 HAF carbon black, well-silanized silica networks exhibit a lower Payne effect (ΔG\') at moderate dynamic strain amplitudes.',
    preview_image_url: '/assets/images/Rubber_compounding_in_industrial…_83d7b828.webp',
    diagram_url: '/assets/diagrams/silica-silane-preview.svg',
    pdf_url: '/assets/pdfs/silica-silane-compounding.pdf',
    published_at: '2026-11-15',
    parameters: [
      { parameter: 'Silanization Dump Temp', value: '145 °C – 155 °C', standard: 'Internal Mix SOP' },
      { parameter: 'TESPT Coupling Loading', value: '6.5 – 8.0 wt% of Silica', standard: 'ASTM D3192' },
      { parameter: 'Rolling Resistance (tan δ @ 60°C)', value: '-22% vs N330', standard: 'ISO 4664-1' },
    ],
  },
  {
    id: 3,
    title: 'Moving Die Rheometer (MDR) Cure Kinetics & Scorch Analysis',
    slug: 'mdr-cure-kinetics-scorch-analysis',
    category: 'testing_characterization',
    summary:
      'Interpreting ML, MH, ts2, and t90 parameters under ASTM D5289 and ISO 6502 for quality assurance.',
    content:
      'Modern Moving Die Rheometers measure torque response under isothermal oscillatory shear (typically ±0.5° arc at 1.67 Hz).\n\nTracking ML (minimum torque), ts2 (scorch safety time), and t90 (90% optimum cure time) ensures batch-to-batch consistency in compression, transfer, and injection moulding lines.\n\nA rising ML or shortened ts2 often signals partial prevulcanization during Banbury mixing or mill warming.',
    preview_image_url: '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
    diagram_url: '/assets/diagrams/mdr-rheocurve-preview.svg',
    pdf_url: '/assets/pdfs/mdr-cure-kinetics.pdf',
    published_at: '2026-11-22',
    parameters: [
      { parameter: 'Oscillation Strain', value: '±0.5° @ 1.67 Hz', standard: 'ASTM D5289' },
      { parameter: 'Test Temperature', value: '160 °C ± 0.3 °C', standard: 'ISO 6502-3' },
      { parameter: 'Target Scorch (ts2)', value: '2.4 – 4.5 min', standard: 'Batch Spec' },
    ],
  },
  {
    id: 4,
    title: 'REACH, RoHS & FDA 21 CFR 177.2600 Compliance for Moulded Seals',
    slug: 'reach-rohs-fda-compliance-moulded-seals',
    category: 'compliance',
    summary:
      'Regulatory checklist for nitrosamine-free curing, PAH limits in extender oils, and food-contact elastomer extractables.',
    content:
      'Global OEMs require strict chemical traceability of curatives, antidegradants, and process oils.\n\nReplacing secondary amine accelerators with TBzTD or ZBEC eliminates regulated N-nitrosamines, while TDAE and MES extender oils meet EU PAH thresholds.\n\nFor food-contact seals, FDA 21 CFR 177.2600 mandates both approved ingredient lists and aqueous / n-hexane extraction limits.',
    preview_image_url: '/assets/images/Scientist_examining_polymer_mate…_08159fe3.webp',
    diagram_url: '/assets/diagrams/compliance-matrix-preview.svg',
    pdf_url: '/assets/pdfs/elastomer-regulatory-compliance.pdf',
    published_at: '2026-11-28',
    parameters: [
      { parameter: 'SVHC Threshold', value: '< 0.1% w/w', standard: 'EU REACH' },
      { parameter: 'Aqueous Extractables (7h)', value: '≤ 20 mg/in²', standard: 'FDA 21 CFR 177.2600' },
      { parameter: 'n-Hexane Extractables (7h)', value: '≤ 175 mg/in²', standard: 'FDA 21 CFR 177.2600' },
    ],
  },
  {
    id: 5,
    title: 'Devulcanization & Bio-Based Plasticizers in Circular Rubber Manufacturing',
    slug: 'devulcanization-bio-plasticizers-circular-rubber',
    category: 'sustainability',
    summary:
      'Evaluating thermomechanical devulcanization of post-industrial EPDM scrap and epoxidized vegetable oil plasticizers.',
    content:
      'Selective scission of polysulfidic (S–Sx) crosslinks in twin-screw extruders preserves polymer backbone molecular weight, allowing up to 25 phr re-incorporation into non-critical industrial profiles without severe tensile loss.\n\nPairing devulcanized reclaim with epoxidized vegetable oil bio-plasticizers reduces cradle-to-gate compound CO₂e by approximately 18% while maintaining processability.',
    preview_image_url: '/assets/images/Sustainable_rubber_manufacturing…_53bdd14e.webp',
    diagram_url: '/assets/diagrams/circular-rubber-preview.svg',
    pdf_url: '/assets/pdfs/sustainable-rubber-compounding.pdf',
    published_at: '2026-12-02',
    parameters: [
      { parameter: 'Reclaim Incorporation', value: '15 – 25 phr', standard: 'Internal Trial' },
      { parameter: 'Tensile Retention', value: '≥ 86% of Virgin', standard: 'ISO 37' },
      { parameter: 'Cradle-to-Gate CO₂e Reduction', value: '~18%', standard: 'ISO 14067' },
    ],
  },
  {
    id: 6,
    title: 'Peroxide vs Sulfur Vulcanization in High-Temperature EPDM Seals',
    slug: 'peroxide-vs-sulfur-vulcanization-epdm-seals',
    category: 'compounding',
    summary:
      'Comparing C–C peroxide crosslinks against mono/polysulfidic networks for compression set and steam resistance.',
    content:
      'Peroxide-cured EPDM forms thermally stable carbon–carbon (C–C) crosslinks that resist chain reversion and compression set up to 150°C continuous service.\n\nCoagents such as TAC or TMPTMA boost crosslink efficiency and reduce peroxide odor while preserving tear strength.',
    preview_image_url: '/assets/images/Industrial_laboratory_rubber_vul…_ab3b6da1.webp',
    diagram_url: '/assets/diagrams/mdr-rheocurve-preview.svg',
    pdf_url: '/assets/pdfs/epdm-peroxide-cure.pdf',
    published_at: '2026-12-03',
    parameters: [
      { parameter: 'Compression Set (70h @ 150°C)', value: '12% – 18%', standard: 'ISO 815-1' },
      { parameter: 'Max Continuous Service', value: '150 °C (Steam: 180 °C)', standard: 'ASTM D2000' },
    ],
  },
  {
    id: 7,
    title: 'Elastomer Chemical Compatibility & Fluid Swell Modeling',
    slug: 'elastomer-chemical-compatibility-fluid-swell',
    category: 'rubber_technology',
    summary:
      'Hansen solubility parameter matching for NBR, HNBR, FKM, and FFKM in fuels, hydraulic oils, and sour gas.',
    content:
      'Volumetric swell and hardness loss in aggressive fluids correlate strongly with the Hansen Solubility Parameter distance (Ra) between polymer and fluid.\n\nIncreasing acrylonitrile (ACN) content in NBR from 18% to 45% markedly improves hydrocarbon resistance while raising Tg.',
    preview_image_url: '/assets/images/Laboratory_bottle_with_rubber_sa…_c005268f.webp',
    diagram_url: '/assets/diagrams/viscoelastic-curve-preview.svg',
    pdf_url: '/assets/pdfs/fluid-swell-modeling.pdf',
    published_at: '2026-12-04',
    parameters: [
      { parameter: 'IRM 903 Oil Swell (70h @ 100°C)', value: '+4% to +15% (HNBR)', standard: 'ASTM D471' },
      { parameter: 'Hardness Change Limit', value: '±10 Shore A', standard: 'ISO 1817' },
    ],
  },
  {
    id: 8,
    title: 'Ozone Cracking Mechanisms & Static/Dynamic Chamber Testing',
    slug: 'ozone-cracking-mechanisms-chamber-testing',
    category: 'testing_characterization',
    summary:
      'Evaluating 6PPD antiozonants and microcrystalline wax bloom under ASTM D1149 and ISO 1431-1.',
    content:
      'Unsaturated diene rubbers (NR, SBR, NBR) are susceptible to ozone scission under tensile strain above a critical threshold.\n\nControlled 50 pphm ozone chamber testing at 40°C with 20% static or dynamic strain validates protective wax bloom and chemical antiozonant synergy.',
    preview_image_url: '/assets/images/Rubber_ozone_testing_chamber_496118c1.webp',
    diagram_url: '/assets/diagrams/silica-silane-preview.svg',
    pdf_url: '/assets/pdfs/ozone-chamber-testing.pdf',
    published_at: '2026-12-05',
    parameters: [
      { parameter: 'Ozone Concentration', value: '50 ± 5 pphm', standard: 'ISO 1431-1' },
      { parameter: 'Chamber Temperature', value: '40 °C ± 2 °C', standard: 'ASTM D1149' },
    ],
  },
  {
    id: 9,
    title: 'EN 45545-2 Fire, Smoke & Toxicity Compliance for Rail Elastomers',
    slug: 'en-45545-2-fire-smoke-toxicity-rail-elastomers',
    category: 'compliance',
    summary:
      'Formulating halogen-free flame-retardant EPDM and silicone compounds using ATH and intumescent systems for HL2/HL3.',
    content:
      'Railway gangway bellows, window profiles, and door seals must meet strict EN 45545-2 Requirement Sets (R1, R22, R23) for Hazard Levels HL1 through HL3.\n\nAlumina trihydrate (ATH) combined with melamine cyanurate or expandable graphite suppresses smoke optical density (Ds,max) and toxic gas emission (CITG) without halogenated flame retardants.',
    preview_image_url: '/assets/images/Engineer_examining_rubber_specimens_0f9875b9.webp',
    diagram_url: '/assets/diagrams/compliance-matrix-preview.svg',
    pdf_url: '/assets/pdfs/en-45545-rail-elastomers.pdf',
    published_at: '2026-12-06',
    parameters: [
      { parameter: 'Hazard Level Target', value: 'HL2 / HL3 (R22/R23)', standard: 'EN 45545-2' },
      { parameter: 'Smoke Density (Ds,max)', value: '< 150', standard: 'ISO 5659-2' },
      { parameter: 'Oxygen Index (LOI)', value: '≥ 32%', standard: 'ISO 4589-2' },
    ],
  },
  {
    id: 10,
    title: 'EUDR Deforestation-Free Geolocation & Natural Rubber Traceability',
    slug: 'eudr-deforestation-free-natural-rubber-traceability',
    category: 'sustainability',
    summary:
      'Implementing smallholder polygon mapping, batch segregation, and Due Diligence Statements for RSS and SLR rubber.',
    content:
      'Under the EU Deforestation Regulation (EUDR), natural rubber exporters and tire/industrial OEMs must verify that raw rubber plots were not deforested after December 31, 2020.\n\nDigital smallholder farm polygon registration paired with lot-level factory mass-balance tracking enables compliant RSS-1, RSS-3, and TSR/SLR-20 exports.',
    preview_image_url: '/assets/images/Harvesting_natural_rubber_from_tree_2627ace9.webp',
    diagram_url: '/assets/diagrams/circular-rubber-preview.svg',
    pdf_url: '/assets/pdfs/eudr-natural-rubber-guide.pdf',
    published_at: '2026-12-07',
    parameters: [
      { parameter: 'Cutoff Reference Date', value: '31 Dec 2020', standard: 'EU 2023/1115' },
      { parameter: 'Geolocation Precision', value: '6-Decimal WGS84', standard: 'EUDR DDS' },
    ],
  },
  {
    id: 11,
    title: 'HNBR & FKM Selection Guide for Sour Gas & Biofuel Environments',
    slug: 'hnbr-fkm-selection-sour-gas-biofuel',
    category: 'rubber_technology',
    summary:
      'Evaluating hydrogenated nitrile (HNBR) vs bisphenol- and peroxide-cured fluoroelastomers in H₂S, amine corrosion inhibitors, and E85 ethanol.',
    content:
      'Oilfield packers and automotive fuel rails expose seals to aggressive polar additives and hydrogen sulfide.\n\nPeroxide-cured FKM (GFLT /GLT types) offers superior resistance to methanol/ethanol blends and amine-based inhibitors compared to standard bisphenol-cured grades.',
    preview_image_url: '/assets/images/Engineers_discussing_rubber_comp…_74b18ae0.webp',
    diagram_url: '/assets/diagrams/viscoelastic-curve-preview.svg',
    pdf_url: '/assets/pdfs/hnbr-fkm-selection.pdf',
    published_at: '2026-12-08',
    parameters: [
      { parameter: 'HNBR Service Ceiling', value: '150 °C (Continuous)', standard: 'ASTM D2000' },
      { parameter: 'FKM Service Ceiling', value: '205 °C (Continuous)', standard: 'AMS 7276' },
    ],
  },
  {
    id: 12,
    title: 'Internal Mixer Fill Factor, Rotor Geometry & Ram Pressure Optimization',
    slug: 'internal-mixer-fill-factor-rotor-geometry',
    category: 'compounding',
    summary:
      'Balancing tangential vs intermeshing rotor shear profiles, 70%–76% fill factors, and two-stage masterbatching.',
    content:
      'Achieving uniform carbon black and silica dispersion requires maintaining a fill factor between 0.70 and 0.76 in tangential mixers.\n\nIntermeshing rotors provide higher cooling efficiency per unit volume, making them ideal for heat-sensitive fluoroelastomer and silica tread masterbatches.',
    preview_image_url: '/assets/images/Heavy_rubber_mixer_in_factory_bd95af8a.webp',
    diagram_url: '/assets/diagrams/silica-silane-preview.svg',
    pdf_url: '/assets/pdfs/internal-mixer-optimization.pdf',
    published_at: '2026-12-08',
    parameters: [
      { parameter: 'Optimal Fill Factor', value: '0.70 – 0.76', standard: 'Mixing SOP' },
      { parameter: 'Final Batch Dump Temp', value: '95 °C – 105 °C', standard: 'Scorch Control' },
    ],
  },
  {
    id: 13,
    title: 'DIN Abrasion & Rebound Resilience Correlation for Conveyor Covers',
    slug: 'din-abrasion-rebound-resilience-conveyor',
    category: 'testing_characterization',
    summary:
      'Interpreting ISO 4649 rotary drum volume loss (mm³) alongside Schob rebound resilience for mining and quarry belting.',
    content:
      'Conveyor belt top covers in iron-ore and granite handling require high cut-and-gouge resistance paired with low volumetric abrasion loss.\n\nBlending NR with high-cis BR (70/30) and N220 ISAF carbon black routinely achieves DIN abrasion losses below 80 mm³.',
    preview_image_url: '/assets/images/Rubber_abrasion_testing_machine_…_1c48447f.webp',
    diagram_url: '/assets/diagrams/mdr-rheocurve-preview.svg',
    pdf_url: '/assets/pdfs/din-abrasion-testing.pdf',
    published_at: '2026-12-09',
    parameters: [
      { parameter: 'DIN Abrasion Loss (Grade X)', value: '≤ 90 mm³', standard: 'ISO 4649' },
      { parameter: 'Rebound Resilience', value: '48% – 58%', standard: 'ISO 4662' },
    ],
  },
  {
    id: 14,
    title: 'WRAS BS 6920 & NSF/ANSI 61 Potable Water Elastomer Certification',
    slug: 'wras-bs-6920-nsf-61-potable-water-elastomers',
    category: 'compliance',
    summary:
      'Controlling odor, flavor, turbidity, and microbial growth in peroxide-cured EPDM drinking water pipe gaskets.',
    content:
      'Potable water seals must pass organoleptic, cytotoxicity, and MDOD (Mean Dissolved Oxygen Difference) microbial growth assays under BS 6920.\n\nUsing high-purity paraffinic oils and peroxide cure packages prevents sulfur leaching and biofilm formation.',
    preview_image_url: '/assets/images/Measuring_rubber_specimen_in_lab…_0681bed2.webp',
    diagram_url: '/assets/diagrams/compliance-matrix-preview.svg',
    pdf_url: '/assets/pdfs/wras-potable-water-seals.pdf',
    published_at: '2026-12-09',
    parameters: [
      { parameter: 'MDOD Limit', value: '≤ 2.4 mg/L', standard: 'BS 6920' },
      { parameter: 'Chloramine Resistance', value: 'Pass @ 50 ppm', standard: 'NSF/ANSI 61' },
    ],
  },
  {
    id: 15,
    title: 'Recovered Carbon Black (rCB) from End-of-Life Tire Pyrolysis',
    slug: 'recovered-carbon-black-rcb-tire-pyrolysis',
    category: 'sustainability',
    summary:
      'Evaluating ash content, milling fineness, and partial N550/N660 replacement in industrial profiles and solid tires.',
    content:
      'Air-classified recovered carbon black (rCB) from controlled tire pyrolysis delivers up to 80% lower embodied CO₂ compared to virgin furnace black.\n\nJet-milling rCB to d97 < 15 µm eliminates coarse grit agglomerates and enables 30%–50% replacement in semi-reinforcing compounds.',
    preview_image_url: '/assets/images/Carbon_black_and_rubber_sample_1561429a.webp',
    diagram_url: '/assets/diagrams/circular-rubber-preview.svg',
    pdf_url: '/assets/pdfs/recovered-carbon-black.pdf',
    published_at: '2026-12-09',
    parameters: [
      { parameter: 'Ash Content', value: '11% – 14%', standard: 'ASTM D1506' },
      { parameter: 'Particle Fineness (d97)', value: '< 15 µm', standard: 'ISO 13320' },
    ],
  },
];
