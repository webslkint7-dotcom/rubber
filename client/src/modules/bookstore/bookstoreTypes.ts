export interface BookItem {
  id: number;
  title: string;
  author: string;
  publisher: string;
  brand: string;
  isbn: string;
  category: string;
  price_lkr: string | number;
  stock_qty: number;
  delivery_available: number | boolean;
  collection_available: number | boolean;
  cover_url: string | null;
  description: string;
  badge?: string;
  edition?: string;
  table_of_contents?: string;
  preview_url?: string;
}

export interface FacetItem {
  name: string;
  item_count: number;
}

export interface BookFiltersState {
  inStockOnly: boolean;
  deliveryOnly: boolean;
  collectionOnly: boolean;
  minPrice: string;
  maxPrice: string;
  selectedCategories: string[];
  selectedBrands: string[];
  selectedPublishers: string[];
  sort: 'featured' | 'title_asc' | 'price_asc' | 'price_desc' | 'newest';
}

export const FALLBACK_BOOKS: BookItem[] = [
  {
    id: 1,
    title: 'Science and Technology of Rubber (5th Edition)',
    author: 'James E. Mark, Burak Erman, Mike Roland',
    publisher: 'Academic Press',
    brand: 'Elsevier',
    isbn: '9780123945846',
    category: 'Rubber Technology',
    price_lkr: '18500.00',
    stock_qty: 14,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Hardcover_polymer_science_academ…_244c2442.webp',
    badge: '3x Installments',
    description:
      'Comprehensive reference covering polymer physics, vulcanization chemistry, reinforcement, and mechanical testing.',
  },
  {
    id: 2,
    title: 'Rubber Compounding: Chemistry and Applications (2nd Edition)',
    author: 'Brendan Rodgers',
    publisher: 'CRC Press',
    brand: 'Taylor & Francis',
    isbn: '9781482235494',
    category: 'Compounding',
    price_lkr: '24250.00',
    stock_qty: 8,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_handbook_product_image_1c783408.webp',
    badge: 'Bestseller',
    description:
      'Practical guide to elastomer selection, carbon black and silica fillers, antidegradants, and cure systems.',
  },
  {
    id: 3,
    title: 'Engineering with Rubber: How to Design Rubber Components (3rd Edition)',
    author: 'Alan N. Gent',
    publisher: 'Hanser Publishers',
    brand: 'Hanser',
    isbn: '9781569905081',
    category: 'Engineering Design',
    price_lkr: '15800.00',
    stock_qty: 20,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Engineering_textbook_product_pho…_ef9da57a.webp',
    badge: '3x Installments',
    description:
      'Essential design manual for stiffness calculations, fatigue life prediction, and finite element analysis of elastomers.',
  },
  {
    id: 4,
    title: 'Physical Testing of Rubber (5th Edition)',
    author: 'Roger Brown',
    publisher: 'Springer',
    brand: 'Springer Nature',
    isbn: '9780387282862',
    category: 'Testing & Standards',
    price_lkr: '19400.00',
    stock_qty: 0,
    delivery_available: 1,
    collection_available: 0,
    cover_url: '/assets/images/Hardcover_technical_textbook_pro…_065c3530.webp',
    description:
      'Authoritative handbook on hardness, tensile, compression set, abrasion, and dynamic mechanical test methods.',
  },
  {
    id: 5,
    title: 'Sri Lankan Natural Rubber: Latex Processing & Dry Rubber Grades',
    author: 'Dr. L.M.K. Tillekeratne',
    publisher: 'Rubber Research Institute',
    brand: 'RRISL',
    isbn: '9789558812044',
    category: 'Natural Rubber',
    price_lkr: '4200.00',
    stock_qty: 35,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Academic_handbook_on_studio_surface_7724bd67.webp',
    badge: 'Local Edition',
    description:
      'Detailed technical manual on RSS, crepe, TSR/SLR grades, centrifuged latex, and plantation quality control.',
  },
  {
    id: 6,
    title: 'Rubber Moulding & Extrusion: Process Troubleshooting Pocketbook',
    author: 'G. W. Becker',
    publisher: 'Rapra Technology',
    brand: 'Smithers',
    isbn: '9781859574126',
    category: 'Engineering Design',
    price_lkr: '1250.00',
    stock_qty: 42,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_textbook_product_photo…_52c15f14.webp',
    badge: 'Value Pick',
    description:
      'Shop-floor guide to eliminating scorch, air traps, knit lines, flash, and dimensional shrinkage in moulded parts.',
  },
  {
    id: 7,
    title: 'Fluoroelastomers & High-Performance Sealing Handbook',
    author: 'A. L. Moore',
    publisher: 'William Andrew',
    brand: 'Elsevier',
    isbn: '9780815515203',
    category: 'Rubber Technology',
    price_lkr: '21900.00',
    stock_qty: 6,
    delivery_available: 1,
    collection_available: 0,
    cover_url: '/assets/images/Technical_handbook_product_image_7f10672a.webp',
    badge: '3x Installments',
    description:
      'Deep dive into FKM, FFKM, and fluorosilicone cure chemistries, post-curing, and aerospace/chemical fluid sealing.',
  },
  {
    id: 8,
    title: 'Tire Compounding & Viscoelastic Performance Metrics',
    author: 'P. K. Pal',
    publisher: 'CRC Press',
    brand: 'Taylor & Francis',
    isbn: '9781032118949',
    category: 'Compounding',
    price_lkr: '14600.00',
    stock_qty: 11,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_engineering_textbook_p…_a0bd6842.webp',
    description:
      'Formulation engineering for EV tires, silica-silane dispersion, rolling resistance, and tread wear durability.',
  },
  {
    id: 9,
    title: 'Latex Technology & Dipped Goods Manufacturing',
    author: 'D. C. Blackley',
    publisher: 'Chapman & Hall',
    brand: 'Springer Nature',
    isbn: '9780412590207',
    category: 'Natural Rubber',
    price_lkr: '16900.00',
    stock_qty: 9,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_textbook_product_photo…_53dcc24b.webp',
    badge: 'Classic Text',
    description:
      'Colloid chemistry of natural and synthetic latices, prevulcanization, coagulant dipping, and film properties.',
  },
  {
    id: 10,
    title: 'Elastomer Failure Analysis & Fractography Atlas',
    author: 'R. P. Campion',
    publisher: 'Rapra Technology',
    brand: 'Smithers',
    isbn: '9781847351029',
    category: 'Testing & Standards',
    price_lkr: '11400.00',
    stock_qty: 16,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_engineering_textbook_p…_e9b7c268.webp',
    description:
      'Visual diagnostic guide to ozone cracking, rapid gas decompression, thermal reversion, and fatigue striations.',
  },
  {
    id: 11,
    title: 'Silicone Elastomers: Chemistry, Processing & Medical Applications',
    author: 'M. A. Brook',
    publisher: 'William Andrew',
    brand: 'Elsevier',
    isbn: '9780323854115',
    category: 'Rubber Technology',
    price_lkr: '22500.00',
    stock_qty: 5,
    delivery_available: 1,
    collection_available: 0,
    cover_url: '/assets/images/Engineering_books_on_dark_desk_a6252429.webp',
    badge: '3x Installments',
    description:
      'HCR and LSR platinum-addition curing, cleanroom injection moulding, and USP Class VI biocompatibility.',
  },
  {
    id: 12,
    title: 'Rubber-to-Metal Bonding: Surface Prep & Adhesive Systems',
    author: 'J. R. Halladay',
    publisher: 'Hanser Publishers',
    brand: 'Hanser',
    isbn: '9781569908143',
    category: 'Engineering Design',
    price_lkr: '8900.00',
    stock_qty: 18,
    delivery_available: 1,
    collection_available: 1,
    cover_url: '/assets/images/Technical_engineering_books_on_desk_c0de3bcf.webp',
    badge: 'In Demand',
    description:
      'Grit blasting, zinc phosphating, primer/covercoat application, and ASTM D429 peel testing for bonded mounts.',
  },
];
