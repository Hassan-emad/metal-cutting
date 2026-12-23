import { useEffect, useRef, useState, type HTMLAttributes } from 'react';

/** Phones before iOS 17 and Chrome 114 do not have the Popover API. There the box is shown and hidden by hand. */
export const canPop = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
export function usePop(onToggle?: () => void) {
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), [open, setOpen] = useState(false), first = useRef(true);
  useEffect(() => { if (canPop) return; if (first.current) { first.current = false; return; } onToggle?.(); }, [open]);
  useEffect(() => {
    if (canPop || !open) return;
    const away = (e: Event) => { const t = e.target as Node; if (!box.current?.contains(t) && !button.current?.contains(t)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key); };
  }, [open]);
  return {
    box, button, show: () => { if (canPop) box.current?.showPopover(); else setOpen(true); }, hide: () => { if (canPop) box.current?.hidePopover(); else setOpen(false); }, toggle: () => { if (canPop) box.current?.togglePopover(); else setOpen(o => !o); },
    props: (canPop ? { popover: 'auto', onToggle } : { hidden: !open }) as HTMLAttributes<HTMLDivElement>,
  };
}
