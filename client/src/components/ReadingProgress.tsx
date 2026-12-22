import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const reduced = useReducedMotion();
  return <motion.div aria-hidden="true" style={{ scaleX: reduced ? scrollYProgress : smooth }}
    className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-1 origin-left bg-[#EA580C]" />;
}

