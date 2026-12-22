import { useEffect, useRef } from 'react';

/** Animate only when an element enters view. Content remains visible without JavaScript. */
export function useScrollReveal<T extends HTMLElement>(dependency?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations: Animation[] = [];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        const targets = element.hasAttribute('data-stagger') ? Array.from(element.children) : [element];
        targets.forEach((target, index) => {
          if (!('animate' in target)) return;
          const frames = element.hasAttribute('data-diagram')
            ? [{ opacity: 0.85, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }]
            : [{ opacity: 0.78, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }];
          animations.push(target.animate(
            frames,
            { duration: 550, delay: Math.min(index, 4) * 80, easing: 'cubic-bezier(.22,1,.36,1)' }
          ));
        });
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -16px 0px' });
    root.querySelectorAll('[data-reveal], [data-stagger], [data-diagram]').forEach(element => observer.observe(element));
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()); };
  }, [dependency]);
  return ref;
}

