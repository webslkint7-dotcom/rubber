import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StressStrainChart } from './RubberDiagrams';

const bands = [
  {
    eyebrow: 'Natural & Synthetic Elastomers',
    title: 'From Latex Harvest to High-Performance Compounds',
    description: 'Discover how molecular architecture, crosslink density, and precision compounding transform raw natural rubber (NR) and specialty elastomers (FKM, EPDM, NBR) into durable seals, EV tires, and industrial mounts engineered for extreme environments.',
    image: '/assets/images/Natural_rubber_sheets_on_table_9e328c4b.webp',
    alt: 'Natural rubber sheets prepared for processing',
    action: 'Explore Raw Materials',
    to: '/raw-materials',
  },
  {
    eyebrow: 'Accredited Testing & Characterization',
    title: 'Precision Testing Drives Every Reliable Seal & Component',
    description: 'Validate cure kinetics, scorch safety, dynamic viscoelasticity (tan δ), and ozone resistance using ISO/IEC 17025 accredited laboratories and standardized BS ISO & ASTM test methods.',
    image: '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
    alt: 'Rubber sample in a precision rheometer',
    action: 'Find Testing Labs',
    to: '/laboratories',
  },
  {
    eyebrow: 'Manufacturing & Sustainability',
    title: 'Modern Moulding, Extrusion & EUDR-Ready Supply Chains',
    description: 'Connect directly with compression, transfer, and injection moulding manufacturers across Sri Lanka and worldwide—built for traceability, bio-based silica dispersion, and lower rolling resistance.',
    image: '/assets/images/Rubber_injection_moulding_process_7fcfe814.webp',
    alt: 'Industrial rubber injection moulding process',
    action: 'Browse Manufacturers Directory',
    to: '/manufacturers',
  },
];

export function EditorialBand({ variant }: { variant: 0 | 1 | 2 }) {
  const band = bands[variant];
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const content = <div data-reveal className={variant === 1
    ? 'relative z-10 max-w-xl space-y-4 text-white'
    : 'relative z-10 flex flex-col justify-center gap-4 p-8 lg:p-12 text-[#0F172A] ' + (variant === 2 ? 'lg:order-1' : '')}>
    <p className={'font-mono text-xs font-semibold uppercase tracking-wider ' + (variant === 1 ? 'text-[#FB923C]' : 'text-[#EA580C]')}>{band.eyebrow}</p>
    <h2 className={'text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl ' + (variant === 1 ? 'text-white' : 'text-[#0F172A]')}>{band.title}</h2>
    <p className={'text-sm leading-7 sm:text-base ' + (variant === 1 ? 'text-[#CBD5E1]' : 'text-[#475569]')}>{band.description}</p>
    {variant === 0 && <div className="flex flex-wrap gap-2">
      {['NR Tg: -72 °C', 'ISO 2000 Certified', 'Global Supply Hub'].map((metric) => <span key={metric} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-medium text-slate-600">{metric}</span>)}
    </div>}
    <div className="flex flex-wrap items-center gap-3">
      <Link to={band.to} className={'group inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ' + (variant === 1 ? 'bg-[#EA580C] text-white hover:bg-orange-700' : 'border border-slate-200 bg-white text-slate-900 hover:border-orange-300')}>
        {band.action}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
      </Link>
      {variant === 1 && <Link to="/standards" className="rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">View ISO Standards</Link>}
    </div>
  </div>;

  if (variant === 1) return <section ref={ref} className="group relative overflow-hidden bg-[#0B1120] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduced ? 0 : imageY }} className="absolute -top-4 h-[calc(100%+32px)] w-full">
        <img src={band.image} alt="" loading="lazy" className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/80 to-[#0B1120]/20" />
    </div>
    <div aria-hidden="true" className="rubber-blueprint pointer-events-none absolute inset-0 opacity-20" />
    <div className="relative z-10 mx-auto grid max-w-screen-2xl items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">{content}<div className="max-w-md lg:justify-self-end"><StressStrainChart /></div></div>
  </section>;

  const image = <div className={'group relative min-h-[320px] overflow-hidden rounded-t-2xl bg-slate-100 lg:min-h-[400px] ' + (variant === 2 ? 'lg:order-2 lg:rounded-l-none lg:rounded-r-2xl lg:rounded-t-none' : 'lg:rounded-l-2xl lg:rounded-r-none')}>
    <motion.div style={{ y: reduced ? 0 : imageY }} className="absolute -top-4 h-[calc(100%+32px)] w-full">
      <img src={band.image} alt={band.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none" />
    </motion.div>
    {variant === 2 && <span className="absolute bottom-4 left-4 rounded-lg border border-white/30 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">ISO 6502 &amp; ISO 37 Compliant</span>}
  </div>;
  return <section ref={ref} className={variant === 0 ? 'bg-[#FAF9F6] py-12' : 'bg-[#F1F5F9] py-12'}>
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
    <div className="grid items-stretch rounded-2xl border border-slate-200 bg-white lg:grid-cols-2">
      {image}{content}
    </div>
    </div>
  </section>;
}
