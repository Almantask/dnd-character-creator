import { flushSync } from 'react-dom';
import { navigableSteps } from '../components/steps/registry';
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
  // A transition skipped by a quick second click rejects its promises with AbortError: that is expected, not an error.
  const quiet = (vt: unknown) => {
    const t = vt as { ready?: Promise<unknown>; finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> } | undefined;
    [t?.ready, t?.finished, t?.updateCallbackDone].forEach((p) => p?.catch(() => {}));
  };
  try {
    quiet(doc.startViewTransition({ update: sync, types: type ? [type] : [] }));
  } catch {
    // Browsers with View Transitions but without transition types only accept a callback.
    quiet(doc.startViewTransition(sync));
  }
}

/** Navigate between creator steps with a directional slide. */
export function useStepNav() {
  const step = useStore((s) => s.step);
  const setStep = useStore((s) => s.setStep);
  const draft = useStore((s) => s.draft);
  const levelUpSteps = useStore((s) => s.levelUpSteps);
  const levelUpBaseline = useStore((s) => s.levelUpBaseline);
  const d = useDerived();
  const nav = navigableSteps(draft, d, levelUpSteps, levelUpBaseline);
  const nextTarget = nav.find((i) => i > step);
  const prevTarget = [...nav].reverse().find((i) => i < step);

  const goTo = (target: number) => {
    if (target === step) return;
    withViewTransition(() => { setStep(target); window.scrollTo({ top: 0 }); }, target > step ? 'forward' : 'backward');
  };
  return {
    goTo,
    canBack: prevTarget !== undefined,
    canNext: nextTarget !== undefined,
    back: () => prevTarget !== undefined && goTo(prevTarget),
    next: () => nextTarget !== undefined && goTo(nextTarget),
  };
}

/** Switch top-level views (creator / gallery / sheet) with a cross-fade. */
export function useViewNav() {
  const setView = useStore((s) => s.setView);
  return (view: View, sheetId?: string) => withViewTransition(() => { setView(view, sheetId); window.scrollTo({ top: 0 }); });
}
