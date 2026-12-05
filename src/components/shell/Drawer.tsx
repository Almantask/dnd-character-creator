import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from '../ui';
import { t } from '../../i18n';

/**
 * Accessible slide-over side drawer built on native top-layer <dialog>.
 * Immediately opens/closes via showModal()/close() with CSS @starting-style transitions,
 * guaranteed backdrop dismissal, Esc handling, and a sticky header so the close button never overlaps content.
 */
export function Drawer({ open, onOpenChange, side = 'left', label, aside, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: 'left' | 'right';
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      closeRef.current?.focus({ preventScroll: true });
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      data-side={side}
      aria-labelledby={headingId}
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) onOpenChange(false);
      }}
      {...{ closedby: 'any' }}
    >
      <div className="drawer-head">
        <div className="flex items-center gap-2 min-w-0">
          <h2 id={headingId} className="hud-title truncate">{label}</h2>
          {aside}
        </div>
        <button
          ref={closeRef}
          type="button"
          className="btn btn-hud icon-btn shrink-0"
          aria-label={`${t('Uždaryti', 'Close')}: ${label}`}
          onClick={() => onOpenChange(false)}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="drawer-body">{children}</div>
    </dialog>
  );
}
