import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../../app/CartProvider';
import { CartPanel } from './CartPanel';

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen } = useCart();
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (drawerOpen) {
      if (!element.open) element.showModal();
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [drawerOpen]);

  return <dialog ref={dialog} aria-label="Your Cart" className="cart-dialog fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 sm:w-[420px]"
    onCancel={event => { event.preventDefault(); setDrawerOpen(false); }}
    onClose={() => setDrawerOpen(false)}
    onClick={event => { if (event.target === event.currentTarget) setDrawerOpen(false); }}>
    <AnimatePresence onExitComplete={() => { if (!drawerOpen) dialog.current?.close(); }}>
      {visible && <motion.div key="cart-panel" className="h-full bg-white shadow-2xl"
        initial={reduced ? false : { x: '100%' }} animate={{ x: 0 }} exit={{ x: reduced ? 0 : '100%' }}
        transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}>
        <CartPanel drawer onNavigate={() => setDrawerOpen(false)} />
      </motion.div>}
    </AnimatePresence>
  </dialog>;
}

