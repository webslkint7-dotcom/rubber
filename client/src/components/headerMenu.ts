import { BookOpen, CalendarDays, ClipboardList, Factory, FlaskConical, Gauge, Headphones, HelpCircle, Mail, Newspaper, Package, Layers, FileText, ShieldCheck, type LucideIcon } from 'lucide-react';
import { ARTICLE_LINKS, EQUIPMENT_LINKS, MANUFACTURER_LINKS, PRODUCT_LINKS, RAW_MATERIAL_LINKS, STANDARDS_LINKS } from './navData';
import type { DropdownLink } from './MegaDropdown';

export interface HeaderLink {
  label: string;
  to: string;
  description: string;
  icon: LucideIcon;
  children?: DropdownLink[];
}

export interface HeaderGroup {
  label: string;
  columns: { label?: string; links: HeaderLink[] }[];
}

export const headerGroups: HeaderGroup[] = [
  { label: 'Knowledge Hub', columns: [{ links: [
    { label: 'Technical Articles', to: '/articles', description: 'Engineering briefs and technical guides', icon: FileText, children: ARTICLE_LINKS },
    { label: 'International Standards', to: '/standards', description: 'BS ISO, ASTM, MIL & Fire', icon: ShieldCheck, children: STANDARDS_LINKS },
    { label: 'Technical Support', to: '/support', description: 'Get help with an engineering case', icon: Headphones },
  ] }] },
  { label: 'Directory', columns: [
    { label: 'Supply & Products', links: [
      { label: 'Raw Materials', to: '/raw-materials', description: 'Elastomers, fillers and curatives', icon: Layers, children: RAW_MATERIAL_LINKS },
      { label: 'Machine & Equipment', to: '/equipment', description: 'Processing and testing machinery', icon: Gauge, children: EQUIPMENT_LINKS },
      { label: 'Rubber Products', to: '/products', description: 'Hoses, seals and industrial products', icon: Package, children: PRODUCT_LINKS },
    ] },
    { label: 'Services', links: [
      { label: 'Rubber Product Manufacturers', to: '/manufacturers', description: 'Find moulding and manufacturing partners', icon: Factory, children: MANUFACTURER_LINKS },
      { label: 'Testing Laboratories', to: '/laboratories', description: 'Find accredited testing services', icon: FlaskConical },
    ] },
  ] },
  { label: 'Events & News', columns: [{ links: [
    { label: 'Conferences & Events', to: '/conferences', description: 'Meetings, workshops and conferences', icon: CalendarDays },
    { label: 'Industry News', to: '/news', description: 'Updates from the rubber industry', icon: Newspaper },
  ] }] },
  { label: 'Support', columns: [{ links: [
    { label: 'Contact', to: '/contact', description: 'Reach the RubberNeu team', icon: Mail },
    { label: 'Help', to: '/help', description: 'Answers for orders and accounts', icon: HelpCircle },
  ] }] },
];

export const searchLinks: HeaderLink[] = [
  ...headerGroups.flatMap(group => group.columns.flatMap(column => column.links)),
  { label: 'Book Store', to: '/bookstore', description: 'Technical books in LKR', icon: BookOpen },
  { label: 'Compounding', to: '/articles/compounding', description: 'Compounding technical articles', icon: ClipboardList },
];
