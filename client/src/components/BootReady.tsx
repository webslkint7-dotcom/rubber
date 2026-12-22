import { useEffect, type ReactNode } from 'react';

export function BootReady({ children }: { children: ReactNode }) {
  useEffect(() => {
    const loader = document.getElementById('rubberneu-loader');
    if (!loader) return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => { loader.classList.add('is-ready'); });
    });
    const remove = () => loader.remove();
    const timer = window.setTimeout(remove, 500);
    loader.addEventListener('transitionend', remove, { once: true });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      clearTimeout(timer);
      loader.removeEventListener('transitionend', remove);
    };
  }, []);
  return <>{children}</>;
}

