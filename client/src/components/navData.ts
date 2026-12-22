import type { DropdownLink } from './MegaDropdown';

export const ARTICLE_LINKS: DropdownLink[] = [
  { label: 'All Technical Articles', to: '/articles' },
  { label: 'Rubber Technology', to: '/articles/rubber_technology' },
  { label: 'Compounding', to: '/articles/compounding' },
  { label: 'Testing & Characterization', to: '/articles/testing_characterization' },
  { label: 'Compliance', to: '/articles/compliance' },
  { label: 'Sustainability', to: '/articles/sustainability' },
];

export const RAW_MATERIAL_LINKS: DropdownLink[] = [
  'Natural Rubber',
  'Synthetic Rubber',
  'Carbon Black',
  'Mineral Fillers',
  'Process Aids',
  'Plasticizers',
  'Accelerators',
  'Vulcanizing Agents',
].map((sub) => ({ label: sub, to: `/raw-materials?sub=${encodeURIComponent(sub)}` }));

export const EQUIPMENT_LINKS: DropdownLink[] = [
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

export const MANUFACTURER_LINKS: DropdownLink[] = [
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

export const PRODUCT_LINKS: DropdownLink[] = [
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

export const STANDARDS_LINKS: DropdownLink[] = [
  { label: 'All Standards', to: '/standards' },
  { label: 'BS ISO', to: '/standards?body=BS_ISO' },
  { label: 'ASTM', to: '/standards?body=ASTM' },
  { label: 'MIL', to: '/standards?body=MIL' },
  { label: 'DTD', to: '/standards?body=DTD' },
  { label: 'AMS', to: '/standards?body=AMS' },
  { label: 'Fire', to: '/standards?body=FIRE' },
  { label: 'Other', to: '/standards?body=OTHER' },
];


