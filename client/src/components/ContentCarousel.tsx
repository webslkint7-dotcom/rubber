import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function ContentCarousel({ children, label }: { children: ReactNode; label: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [position, setPosition] = useState({ start: true, end: false });
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => setPosition({ start: element.scrollLeft < 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2 });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [children]);
  function move(direction: number) {
    const el = rail.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <div>
    <div className="mb-3 flex justify-end gap-2">
      <button type="button" aria-label={'Previous ' + label} disabled={position.start} onClick={() => move(-1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
      <button type="button" aria-label={'Next ' + label} disabled={position.end} onClick={() => move(1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
    </div>
    <div ref={rail} className="flex gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" onDragStart={(event) => event.preventDefault()}
      onScroll={(event) => { const el = event.currentTarget; setPosition({ start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 }); }}
      onPointerDown={(event) => { if (event.pointerType === 'mouse' && event.button === 0) drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }; }}
      onPointerMove={(event) => {
        if (!drag.current || event.buttons !== 1) return;
        const delta = event.clientX - drag.current.x;
        if (Math.abs(delta) > 5) { drag.current.moved = true; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.scrollLeft = drag.current.left - delta; }
      }}
      onPointerUp={() => { if (drag.current) { const current = drag.current; setTimeout(() => { if (drag.current === current) drag.current = null; }, 0); } }}
      onPointerCancel={() => { drag.current = null; }}
      onClickCapture={(event) => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); drag.current = null; } }}>
      {children}
    </div>
  </div>;
}
