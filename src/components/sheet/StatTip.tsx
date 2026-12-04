import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { StatHelpEntry } from './statHelp';

const HOVER_DELAY_MS = 2000;

interface ActiveTip {
  entry: StatHelpEntry;
  rect: DOMRect;
}

interface StatTipContextValue {
  schedule: (entry: StatHelpEntry, el: HTMLElement) => void;
  cancel: (el?: HTMLElement) => void;
}

const StatTipCtx = createContext<StatTipContextValue | null>(null);

export function StatTipProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ActiveTip | null>(null);
  const timerRef = useRef<number | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number; placement: 'top' | 'bottom' } | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancel = useCallback((el?: HTMLElement) => {
    if (el && targetRef.current && targetRef.current !== el) return;
    clearTimer();
    targetRef.current = null;
    setActive(null);
  }, [clearTimer]);

  const schedule = useCallback((entry: StatHelpEntry, el: HTMLElement) => {
    clearTimer();
    targetRef.current = el;
    setActive(null);
    timerRef.current = window.setTimeout(() => {
      if (targetRef.current !== el || !el.isConnected) return;
      setActive({ entry, rect: el.getBoundingClientRect() });
    }, HOVER_DELAY_MS);
  }, [clearTimer]);

  // Dismiss on scroll, Escape, or window blur
  useEffect(() => {
    const dismiss = () => cancel();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', dismiss);
    return () => {
      clearTimer();
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', dismiss);
    };
  }, [cancel, clearTimer]);

  // Clamp tooltip inside viewport once mounted
  useEffect(() => {
    if (!active || !bubbleRef.current) {
      setPos(null);
      return;
    }
    const { rect } = active;
    const tipRect = bubbleRef.current.getBoundingClientRect();
    const margin = 12;
    const gap = 10;

    const aboveTop = rect.top - tipRect.height - gap;
    const belowTop = rect.bottom + gap;
    const fitsAbove = aboveTop >= margin;
    const fitsBelow = belowTop + tipRect.height <= window.innerHeight - margin;

    const placement: 'top' | 'bottom' = fitsAbove || !fitsBelow ? 'top' : 'bottom';
    const rawTop = placement === 'top' ? aboveTop : belowTop;
    const top = Math.max(margin, Math.min(window.innerHeight - tipRect.height - margin, rawTop));

    const centerX = rect.left + rect.width / 2 - tipRect.width / 2;
    const left = Math.max(margin, Math.min(window.innerWidth - tipRect.width - margin, centerX));
    setPos({ left, top, placement });
  }, [active]);

  return (
    <StatTipCtx.Provider value={{ schedule, cancel }}>
      {children}
      {active && createPortal(
        <div
          ref={bubbleRef}
          role="tooltip"
          className="sheet-stat-tooltip"
          data-placement={pos?.placement ?? 'top'}
          style={pos ? { left: `${pos.left}px`, top: `${pos.top}px`, opacity: 1 } : { left: '-9999px', top: '-9999px', opacity: 0 }}
        >
          <div className="sheet-stat-tooltip-title">{active.entry.title}</div>
          <p className="sheet-stat-tooltip-body">{active.entry.body}</p>
          {active.entry.detail && <div className="sheet-stat-tooltip-detail">{active.entry.detail}</div>}
        </div>,
        document.body,
      )}
    </StatTipCtx.Provider>
  );
}

/**
 * Returns hover handlers that explain the stat after 2 seconds of resting the pointer on it.
 * Spread directly onto any HTML element without adding wrapper DOM nodes.
 */
export function useStatTip() {
  const ctx = useContext(StatTipCtx);
  return useCallback(
    (entry: StatHelpEntry) => {
      if (!ctx) return {};
      return {
        onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
          e.stopPropagation();
          ctx.schedule(entry, e.currentTarget);
        },
        onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
          ctx.cancel(e.currentTarget);
        },
        onMouseDown: () => {
          ctx.cancel();
        },
      };
    },
    [ctx],
  );
}
