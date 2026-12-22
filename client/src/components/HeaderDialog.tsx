import { useEffect, useRef, type ReactNode } from 'react';

export function HeaderDialog({ open, onClose, label, drawer = false, children }: {
  open: boolean; onClose: () => void; label: string; drawer?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  return <dialog ref={ref} aria-label={label} onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    className={drawer
      ? 'header-drawer fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(100%,24rem)] max-w-none bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55'
      : 'header-search fixed inset-x-0 top-[12vh] m-0 mx-auto max-h-[76vh] w-[min(92vw,38rem)] max-w-none overflow-y-auto rounded-2xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55'}>
    {children}
  </dialog>;
}
