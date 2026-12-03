import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../ui';

const twoFrames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/**
 * Swipeable side drawer (modern-web-guidance: navigation-drawer). A modal <dialog> holding a scroll-snap track:
 * the user's finger drives the sheet; an IntersectionObserver closes the dialog once the sheet has left the screen.
 */
export function Drawer({ open, onOpenChange, side = 'left', label, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: 'left' | 'right';
  label: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opening = useRef(false);

  const maxScroll = () => { const s = scrollerRef.current!; return s.scrollWidth - s.clientWidth; };
  const closedLeft = () => (side === 'left' ? maxScroll() : 0);
  const openLeft = () => (side === 'left' ? 0 : maxScroll());
  const requestClose = () => { opening.current = false; scrollerRef.current?.scrollTo({ left: closedLeft(), behavior: 'auto' }); };

  useEffect(() => {
    const d = dialogRef.current;
    const s = scrollerRef.current;
    if (!d || !s) return;
    if (open && !d.open) {
      opening.current = true;
      d.showModal();
      closeRef.current?.focus({ preventScroll: true });
      void (async () => {
        if (!CSS.supports('scroll-initial-target', 'nearest')) {
          s.scrollTo({ left: closedLeft(), behavior: 'instant' });
          await twoFrames();
        }
        s.scrollTo({ left: openLeft(), behavior: 'auto' });
      })();
    } else if (!open && d.open) {
      requestClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const d = dialogRef.current!;
    const sheet = sheetRef.current!;
    const visible = 1 / window.innerWidth;
    const io = new IntersectionObserver((entries) => {
      const e = entries.at(-1)!;
      if (e.intersectionRatio === 1) opening.current = false;
      else if (e.intersectionRatio < visible && d.open && !opening.current) d.close();
    }, { root: d, threshold: [visible, 1] });
    io.observe(sheet);

    // Backdrop fade fallback where scroll-driven animations are missing.
    const s = scrollerRef.current!;
    const onScroll = () => {
      const ratio = side === 'left' ? 1 - s.scrollLeft / sheet.offsetWidth : s.scrollLeft / sheet.offsetWidth;
      d.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
    };
    const fallback = !CSS.supports('animation-timeline: scroll()');
    if (fallback) s.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); if (fallback) s.removeEventListener('scroll', onScroll); };
  }, [side]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      data-side={side}
      aria-label={label}
      onClose={() => onOpenChange(false)}
      onCancel={(e) => { if (e.cancelable) { e.preventDefault(); requestClose(); } }}
      onClick={(e) => { if (!sheetRef.current?.contains(e.target as Node)) requestClose(); }}
    >
      <div ref={scrollerRef} className="drawer-scroller">
        <div ref={sheetRef} className="drawer-sheet">
          <div className="flex justify-end mb-1">
            <button ref={closeRef} type="button" className="btn btn-hud icon-btn" aria-label="Uždaryti" onClick={requestClose}>
              <Icon name="close" size={18} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </dialog>
  );
}
