import { flushSync } from 'react-dom';
import { STEPS } from '../components/steps/registry';
import { useDerived } from '../components/steps/shared';
import { useStore, type View } from '../store/characterStore';

type ViewTransitionDoc = Document & {
  startViewTransition?: (arg: (() => void) | { update: () => void; types?: string[] }) => unknown;
};

/**
 * Run a DOM update inside a View Transition when supported (modern-web-guidance:
 * directional-navigation-transitions). Falls back to an immediate update.
 */
export function withViewTransition(update: () => void, type?: 'forward' | 'backward') {
  const doc = document as ViewTransitionDoc;
  const sync = () => flushSync(update);
  if (!doc.startViewTransition) { sync(); return; }
  try {
    doc.startViewTransition({ update: sync, types: type ? [type] : [] });
  } catch {
    // Browsers with View Transitions but without transition types only accept a callback.
    doc.startViewTransition(sync);
  }
}

/** Navigate between creator steps with a directional slide. */
export function useStepNav() {
  const step = useStore((s) => s.step);
  const setStep = useStore((s) => s.setStep);
  const draft = useStore((s) => s.draft);
  const d = useDerived();
  const visible = STEPS.map((s, i) => ({ s, i })).filter(({ s }) => s.visible(draft, d)).map(({ i }) => i);
  const pos = visible.indexOf(step);

  const goTo = (target: number) => {
    if (target === step) return;
    withViewTransition(() => { setStep(target); window.scrollTo({ top: 0 }); }, target > step ? 'forward' : 'backward');
  };
  return {
    goTo,
    canBack: pos > 0,
    canNext: pos >= 0 && pos < visible.length - 1,
    back: () => pos > 0 && goTo(visible[pos - 1]),
    next: () => pos >= 0 && pos < visible.length - 1 && goTo(visible[pos + 1]),
  };
}

/** Switch top-level views (creator / gallery / sheet) with a cross-fade. */
export function useViewNav() {
  const setView = useStore((s) => s.setView);
  return (view: View, sheetId?: string) => withViewTransition(() => { setView(view, sheetId); window.scrollTo({ top: 0 }); });
}
