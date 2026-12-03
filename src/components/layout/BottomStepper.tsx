import { useStore } from '../../store/characterStore';
import { STEPS } from '../steps/registry';
import { useDerived } from '../steps/shared';

/** Non-destructive navigation: any step can be revisited; pills show completion. */
export function BottomStepper() {
  const draft = useStore((s) => s.draft);
  const step = useStore((s) => s.step);
  const setStep = useStore((s) => s.setStep);
  const d = useDerived();
  const visible = STEPS.map((s, i) => ({ s, i })).filter(({ s }) => s.visible(draft, d));
  const pos = visible.findIndex((v) => v.i === step);
  const go = (delta: number) => {
    const next = visible[Math.min(visible.length - 1, Math.max(0, pos + delta))];
    setStep(next.i);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <nav className="timber-footer sticky bottom-0 z-30" aria-label="Kūrimo žingsniai">
      <div className="max-w-7xl mx-auto px-3 py-2 flex items-center gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => go(-1)} disabled={pos <= 0}>← Atgal</button>
        <ol className="flex-1 flex gap-1 overflow-x-auto py-1">
          {visible.map(({ s, i }, n) => {
            const done = s.missing(draft, d).length === 0;
            const current = i === step;
            return (
              <li key={s.id} className="shrink-0">
                <button type="button" onClick={() => setStep(i)} aria-current={current ? 'step' : undefined}
                  className={`step-pill ${current ? 'is-current' : ''} ${done ? 'is-done' : ''}`} title={s.summary(draft, d) || s.title}>
                  <span className="ui text-xs">{done ? '✓' : n + 1}</span> <span className="ui text-sm">{s.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn-primary" onClick={() => go(1)} disabled={pos >= visible.length - 1}>Toliau →</button>
      </div>
    </nav>
  );
}
