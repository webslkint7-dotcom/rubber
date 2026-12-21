import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ScrollableCategoryBarProps {
  categories: string[];
  value: string;
  onChange: (value: string) => void;
}

export function ScrollableCategoryBar({ categories, value, onChange }: ScrollableCategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    function updateScroll() {
      if (!element) return;
      setCanScrollLeft(element.scrollLeft > 1);
      setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
    }
    updateScroll();
    element.addEventListener('scroll', updateScroll, { passive: true });
    const observer = new ResizeObserver(updateScroll);
    observer.observe(element);
    return () => {
      element.removeEventListener('scroll', updateScroll);
      observer.disconnect();
    };
  }, [categories]);

  function scroll(direction: -1 | 1) {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollBy({ left: direction * Math.max(160, element.clientWidth * 0.65), behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <div className="mt-5 flex items-center gap-2" aria-label="Product categories">
      <button type="button" aria-label="Scroll categories left" disabled={!canScrollLeft} onClick={() => scroll(-1)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-industrial-border bg-white text-slate-600 transition-colors hover:border-amber-400 hover:text-amber-700 disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <div ref={scrollRef} className={`flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${canScrollRight ? '[mask-image:linear-gradient(to_right,black_calc(100%_-_24px),transparent)]' : ''}`}>
        {['', ...categories].map((category) => {
          const active = value === category;
          return (
            <button key={category || 'all'} type="button" aria-pressed={active} onClick={() => onChange(category)}
              className={`relative shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${active ? 'border-transparent text-white' : 'border-industrial-border bg-white text-slate-700 hover:bg-slate-50'}`}>
              {active && <motion.span layoutId="products-category-pill" transition={{ type: 'spring', stiffness: 400, damping: 30 }} className={`absolute inset-0 rounded-full ${category ? 'bg-industrial-amber' : 'bg-industrial-slate'}`} />}
              <span className="relative">{category || 'All'}</span>
            </button>
          );
        })}
      </div>
      <button type="button" aria-label="Scroll categories right" disabled={!canScrollRight} onClick={() => scroll(1)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-industrial-border bg-white text-slate-600 transition-colors hover:border-amber-400 hover:text-amber-700 disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
