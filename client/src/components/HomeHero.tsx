import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, animate } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FALLBACK_BOOKS } from '../modules/bookstore/bookstoreTypes';

const slides = [
  { title: 'Technical Intelligence & Supply Hub for the Rubber Industry', image: '/assets/images/hero-industrial-lab.jpg', primary: 'Explore Technical Articles', to: '/articles' },
  { title: 'Specialized Engineering Handbooks (LKR)', image: FALLBACK_BOOKS[0].cover_url ?? '', primary: 'Browse Book Store', to: '/bookstore', subtitle: 'Science and Technology of Rubber (5th Edition)' },
  { title: 'BS ISO / ASTM / MIL & Fire Standards Index', image: '/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp', primary: 'Explore Standards', to: '/standards', subtitle: 'Search the rubber engineering standards reference.' },
];
const quickLinks = [
  ['Compounding', '/articles/compounding'], ['MDR & Testing', '/articles/testing_characterization'],
  ['BS ISO & ASTM', '/standards'], ['Raw Materials', '/raw-materials'],
];

function Metric({ value, label, sub }: { value: number; label: string; sub: string }) {
  const number = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) { setDisplay(value); return; }
    const unsubscribe = number.on('change', (n) => setDisplay(Math.round(n)));
    const animation = animate(number, value, { duration: 1.2, ease: 'easeOut' });
    return () => { animation.stop(); unsubscribe(); };
  }, [number, value, reduced]);
  return <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
    <div><p className="text-sm font-semibold text-white">{label}</p><p className="mt-1 text-xs text-slate-400">{sub}</p></div>
    <span className="font-mono text-2xl font-bold tabular-nums text-amber-400">{display}+</span>
  </div>;
}

export function HomeHero() {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const playing = !hovered && !focused && !paused && !reduced;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((n) => (n + 1) % slides.length), 7000);
    return () => clearTimeout(timer);
  }, [index, playing]);
  const slide = slides[index];
  return <section aria-label="RubberNeu showcase" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    className="relative overflow-hidden border-b border-slate-800 bg-[#0B1120] text-white">
    <AnimatePresence initial={false}>
      <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.5 }} className="pointer-events-none absolute inset-0">
        <img src={slide.image} alt="" className={'h-full w-full object-cover ' + (index === 1 ? 'object-right opacity-70' : 'opacity-90 ' + (reduced ? '' : 'animate-ken-burns'))} />
      </motion.div>
    </AnimatePresence>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1120]/75 via-[#0F172A]/50 to-[#0B1120]/25" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_40%,rgba(234,88,12,0.14),transparent_55%)]" />
    <div className="relative mx-auto grid max-w-screen-2xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:px-10">
      <div>
        <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">RubberNeu — Everything About Rubber</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={index} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{slide.title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">{slide.subtitle ?? 'Peer-relevant compounding & characterization briefs, a specialized technical bookstore priced in Sri Lankan Rupees (Rs.), verified raw material & machinery directories, accredited testing labs, and BS ISO / ASTM standards.'}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/bookstore" className="group inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 motion-reduce:transform-none">Browse Book Store <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></Link>
              <Link to="/articles" className="rounded-lg border border-white/30 bg-white/5 px-5 py-3 text-sm font-semibold hover:bg-white/10">Explore Technical Articles</Link>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex flex-wrap gap-2">{quickLinks.map(([label, to]) => <Link key={to} to={to} className="rounded-full border border-white/15 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 transition hover:border-orange-400 hover:text-white">{label}</Link>)}</div>
      </div>
      <div className="rounded-2xl border border-white/15 bg-slate-900/60 p-5 backdrop-blur-xl sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-4 text-xs font-semibold tracking-wider text-amber-300">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" /><span className="relative h-2.5 w-2.5 rounded-full bg-emerald-400" /></span> INDUSTRY HUB ACTIVE
        </div>
        <div className="space-y-3">
          <Metric value={150} label="Technical Briefs" sub="Compounding, MDR & Compliance" />
          <Metric value={40} label="ISO/ASTM Standards" sub="BS ISO, ASTM, MIL & Fire" />
          <Metric value={80} label="Engineering Handbooks" sub="Specialized LKR Bookstore" />
        </div>
      </div>
    </div>
    <div className="relative mx-auto flex max-w-screen-2xl items-center gap-3 px-4 pb-4 sm:px-6 lg:px-10">
      <button type="button" aria-label="Previous slide" onClick={() => setIndex((index + slides.length - 1) % slides.length)} className="rounded-lg border border-white/20 p-2"><ChevronLeft className="h-4 w-4" /></button>
      <button type="button" aria-label="Next slide" onClick={() => setIndex((index + 1) % slides.length)} className="rounded-lg border border-white/20 p-2"><ChevronRight className="h-4 w-4" /></button>
      {slides.map((item, n) => <button key={item.to} type="button" aria-label={'Show slide ' + (n + 1)} aria-current={n === index ? 'true' : undefined} onClick={() => setIndex(n)} className={'h-2 w-2 rounded-full ' + (n === index ? 'bg-orange-400' : 'bg-slate-500')} />)}
      {!reduced && <button type="button" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)} className="ml-auto rounded-lg border border-white/20 p-2">{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</button>}
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10">
      {playing && <motion.div key={index} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 7, ease: 'linear' }} className="h-full origin-left bg-[#EA580C]" />}
    </div>
  </section>;
}
