import { motion, useReducedMotion } from 'framer-motion';

/** Decorative polymer-chain schematic, not a molecular structure model. */
export function MolecularDiagram({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 200 160" aria-hidden="true" className={className}>
    <g className="rubber-molecule" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M28 88 L52 65 L80 77 L104 49 L132 61 L156 38 L178 50" />
      <path d="M35 119 L60 96 L87 108 L112 80 L140 92 L163 69" opacity=".65" />
      <path d="M52 65 L60 96 M104 49 L112 80 M156 38 L163 69" opacity=".55" strokeDasharray="4 5" />
      {[ [28,88], [52,65], [80,77], [104,49], [132,61], [156,38], [178,50], [35,119], [60,96], [87,108], [112,80], [140,92], [163,69] ].map(([cx,cy]) =>
        <circle key={cx + ',' + cy} cx={cx} cy={cy} r="4.5" fill="currentColor" />)}
    </g>
  </svg>;
}

export function StressStrainChart() {
  const reduced = useReducedMotion();
  return <figure className="rounded-2xl border border-white/20 bg-[#0F172A]/80 p-4 text-slate-200">
    <svg viewBox="0 0 300 174" role="img" aria-label="Illustrative stress–strain curve, without measured values" className="w-full">
      <g stroke="#94A3B8" strokeOpacity=".22" strokeWidth="1">
        {[35,65,95,125].map(y => <path key={y} d={'M42 ' + y + ' H280'} />)}
        {[90,140,190,240].map(x => <path key={x} d={'M' + x + ' 20 V140'} />)}
      </g>
      <path d="M42 18 V140 H284" stroke="#CBD5E1" strokeWidth="1.5" fill="none" />
      <motion.path d="M43 139 C66 105 86 99 118 94 S184 83 214 59 S258 31 280 19"
        fill="none" stroke="#FB923C" strokeWidth="3" strokeLinecap="round"
        initial={reduced ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.3 }} transition={{ duration: reduced ? 0 : 1.5, ease: 'easeInOut' }} />
      <g fill="#CBD5E1" fontSize="11" fontFamily="monospace">
        <text x="15" y="15">Stress</text><text x="238" y="158">Strain</text>
      </g>
    </svg>
    <figcaption className="mt-1 text-xs text-slate-300">Illustrative stress–strain response</figcaption>
  </figure>;
}

