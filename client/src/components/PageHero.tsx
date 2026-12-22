import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function PageHero({ eyebrow, title, description, image, children, aside }: {
  eyebrow: string;
  title: string;
  description?: string;
  image: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  return <section className="relative isolate overflow-hidden border-b border-slate-700 bg-[#0B1120] text-white">
    <img src={image} alt="" className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center lg:object-right" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#0B1120]/80 via-[#0B1120]/40 to-[#0B1120]/5 max-sm:via-[#0B1120]/65 max-sm:to-[#0B1120]/45" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_left,black,transparent_65%)]" />
    <div className="relative z-10 mx-auto flex min-h-[320px] max-w-screen-2xl flex-col justify-center gap-6 px-4 py-12 sm:min-h-[380px] sm:px-6 sm:py-16 lg:min-h-[460px] lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-20">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0.9, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="max-w-3xl">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-slate-950/35 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-orange-400" />{eyebrow}
        </p>
        <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-white [text-shadow:0_2px_12px_rgba(11,17,32,0.4)] sm:text-5xl lg:text-6xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-100 [text-shadow:0_1px_6px_rgba(11,17,32,0.6)] sm:text-lg">{description}</p>}
        {children}
      </motion.div>
      {aside && <div className="shrink-0 lg:max-w-sm">{aside}</div>}
    </div>
    <div aria-hidden="true" className="absolute bottom-0 left-0 z-10 h-1 w-24 bg-orange-500 sm:w-36" />
  </section>;
}
