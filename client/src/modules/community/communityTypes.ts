export interface EventNewsItem {
  id: number;
  type: 'event' | 'news';
  title: string;
  summary: string;
  content?: string | null;
  event_date: string;
  location_or_source: string;
  external_url: string | null;
  image_url?: string | null;
}

export const FALLBACK_EVENTS: EventNewsItem[] = [
  {
    id: 1,
    type: 'event',
    title: 'International Rubber Conference (IRC) 2027 — Colombo',
    summary:
      'Global symposium covering sustainable natural rubber, smart compounding, and Industry 4.0 extrusion & moulding.',
    event_date: '2027-03-18',
    location_or_source: 'BMICH, Colombo, Sri Lanka',
    external_url: 'https://example.com/irc-2027',
    image_url: '/assets/images/Engineers_discussing_rubber_comp…_db6e7f02.webp',
  },
  {
    id: 2,
    type: 'event',
    title: 'Elastomer Testing & Rheology Workshop',
    summary:
      'Hands-on two-day seminar on ISO 6502 MDR interpretation, DMA viscoelasticity, and failure analysis.',
    event_date: '2027-05-12',
    location_or_source: 'Manchester, United Kingdom',
    external_url: 'https://example.com/rheology-workshop',
    image_url: '/assets/images/Testing_rubber_sample_in_rheometer_2f57fc20.webp',
  },
  {
    id: 5,
    type: 'event',
    title: 'Asia-Pacific Tire & Compounding Summit 2027',
    summary:
      'Technical track on EV tire tread silica dispersion, bio-resins, and low-rolling-resistance testing.',
    event_date: '2027-07-08',
    location_or_source: 'Marina Bay Sands, Singapore',
    external_url: 'https://example.com/apac-tire-summit',
    image_url: '/assets/images/Rubber_technology_manufacturing_…_49d29fc1.webp',
  },
  {
    id: 7,
    type: 'event',
    title: 'DKT / IRC International Rubber Exhibition 2027',
    summary:
      'Europe’s flagship elastomer machinery, raw materials, and testing instrumentation trade fair.',
    event_date: '2027-09-21',
    location_or_source: 'Nuremberg, Germany',
    external_url: 'https://example.com/dkt-2027',
    image_url: '/assets/images/Industrial_rubber_processing_equ…_a8bafbb9.webp',
  },
  {
    id: 9,
    type: 'event',
    title: 'Rubber-to-Metal Bonding & Vibration Control Symposium',
    summary:
      'Technical sessions on surface preparation, primer chemistry, and fatigue testing for EV powertrains.',
    event_date: '2027-11-04',
    location_or_source: 'Stuttgart, Germany',
    external_url: 'https://example.com/bonding-symposium',
    image_url: '/assets/images/Rubber_bonding_in_industrial_press_c88dc732.webp',
  },
];

export const FALLBACK_NEWS: EventNewsItem[] = [
  {
    id: 3,
    type: 'news',
    title: 'EUDR Traceability Guidelines Updated for Natural Rubber Exporters',
    summary:
      'New digital geolocation reporting benchmarks announced for RSS and TSR shipments entering European tire supply chains.',
    event_date: '2026-11-20',
    location_or_source: 'European Rubber Journal',
    external_url: 'https://example.com/eudr-rubber-news',
    image_url: '/assets/images/Harvesting_rubber_from_tree_91b9f604.webp',
  },
  {
    id: 4,
    type: 'news',
    title: 'Bio-Based Silica Dispersants Reduce Mixing Energy by 14%',
    summary:
      'Recent pilot trials demonstrate lower Mooney viscosity and improved tread wear in EV tire formulations.',
    event_date: '2026-12-01',
    location_or_source: 'Rubber World Magazine',
    external_url: 'https://example.com/bio-silica-news',
    image_url: '/assets/images/Sustainable_rubber_manufacturing…_d5c92553.webp',
  },
  {
    id: 6,
    type: 'news',
    title: 'ISO Updates ISO 37:2024 Tensile Testing Precision Benchmarks',
    summary:
      'Revised interlaboratory repeatability tables published for dumbbell Type 1 and Type 2 vulcanized elastomer specimens.',
    event_date: '2026-12-05',
    location_or_source: 'ISO TC 45 Bulletin',
    external_url: 'https://example.com/iso-37-update',
    image_url: '/assets/images/Tensile_testing_machine_testing_…_3e8c79bb.webp',
  },
  {
    id: 8,
    type: 'news',
    title: 'Sri Lanka Natural Rubber Value-Added Exports Grow 11% YoY',
    summary:
      'Solid tires, surgical gloves, and precision industrial mouldings drive export earnings across European and North American OEMs.',
    event_date: '2026-12-08',
    location_or_source: 'Colombo Polymer Digest',
    external_url: 'https://example.com/sl-rubber-exports',
    image_url: '/assets/images/Natural_rubber_sheets_on_table_e71c5ce5.webp',
  },
  {
    id: 10,
    type: 'news',
    title: 'Recovered Carbon Black (rCB) Gains ASTM D8178 Classification',
    summary:
      'Standardized nomenclature and ash/fineness tiers accelerate adoption of pyrolysis rCB in industrial rubber profiles.',
    event_date: '2026-12-09',
    location_or_source: 'Elastomer Sustainability Review',
    external_url: 'https://example.com/rcb-astm-classification',
    image_url: '/assets/images/Carbon_black_rubber_manufacturin…_9ff95f87.webp',
  },
];
