import { useMemo } from 'react';
import { STEPS, type StepDef } from '../components/steps/registry';
import { useDerived } from '../components/steps/shared';
import { useStore } from '../store/characterStore';
import { stepProgress } from './stepProgress';

export interface StepRow {
  step: StepDef;
  /** Index into STEPS (what the store's `step` holds). */
  index: number;
  /** 1-based position among visible steps; 0 when locked. */
  number: number;
  locked: boolean;
  done: boolean;
  current: boolean;
  missing: string[];
  summary: string;
}

/** Quest-log rows plus overall "Legend" completion for the live draft. */
export function useStepProgress() {
  const draft = useStore((s) => s.draft);
  const step = useStore((s) => s.step);
  const d = useDerived();
  return useMemo(() => {
    let n = 0;
    const rows: StepRow[] = STEPS.map((s, index) => {
      const locked = !s.visible(draft, d);
      const missing = locked ? [] : s.missing(draft, d);
      return {
        step: s, index, locked, number: locked ? 0 : ++n,
        done: !locked && missing.length === 0, current: index === step, missing,
        summary: locked ? '' : s.summary(draft, d),
      };
    });
    return { rows, ...stepProgress(rows) };
  }, [draft, d, step]);
}
