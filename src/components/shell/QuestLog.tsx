import { useEffect, useRef, useState } from 'react';
import { useStepProgress } from '../../hooks/useStepProgress';
import { useStepNav } from '../../hooks/useStepNav';
import { Seal } from '../ui';

const LOCK_HINT: Record<string, string> = {
  spells: 'Reikia klasės, kuri moka burti',
};

/** Steps as a quest list: seal, title, current choice, remaining items. Locked steps stay visible with a hint. */
export function QuestLog({ onNavigate, hideHeading = false }: { onNavigate?: () => void; hideHeading?: boolean }) {
  const { rows, done, total } = useStepProgress();
  const { goTo } = useStepNav();

  // Stamp a seal once when a step becomes complete during this session.
  const prevDone = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const doneKey = rows.filter((r) => r.done).map((r) => r.step.id).join(',');
  useEffect(() => {
    const now = new Set(doneKey ? doneKey.split(',') : []);
    const before = prevDone.current;
    prevDone.current = now;
    if (!before) return;
    const added = [...now].filter((id) => !before.has(id));
    if (added.length === 0) return;
    setFresh(new Set(added));
    const t = setTimeout(() => setFresh(new Set()), 900);
    return () => clearTimeout(t);
  }, [doneKey]);

  return (
    <nav aria-label="Kūrimo žingsniai">
      {!hideHeading && (
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <h2 className="hud-title">Užduočių knyga</h2>
          <span className="num text-xs text-scroll">{done}/{total}</span>
        </div>
      )}
      <ol className="quest-list">
        {rows.map((r) => {
          const state = r.locked ? 'locked' : r.done ? 'done' : r.current ? 'current' : 'open';
          const sub = r.locked ? LOCK_HINT[r.step.id] ?? 'Dar neatrakinta' : r.summary || (r.done ? 'Atlikta' : 'Nepradėta');
          return (
            <li key={r.step.id}>
              <button
                type="button"
                className="quest-row"
                aria-current={r.current ? 'step' : undefined}
                aria-disabled={r.locked || undefined}
                onClick={() => { if (r.locked) return; onNavigate?.(); goTo(r.index); }}
              >
                {r.current && <span className="quest-row-current-bg" aria-hidden="true" />}
                <Seal state={state} fresh={fresh.has(r.step.id)}>{r.number}</Seal>
                <span className="min-w-0 flex-1 overflow-hidden">
                  <span className="quest-title block truncate">{r.step.title}</span>
                  <span className="quest-sub block truncate">{sub}</span>
                </span>
                {!r.locked && !r.done && r.missing.length > 0 && (
                  <span className="quest-missing num" aria-hidden="true" title={r.missing.join('\n')}>{r.missing.length}</span>
                )}
                <span className="visually-hidden">
                  {r.locked ? ', užrakinta' : r.done ? ', atlikta' : `, liko ${r.missing.length}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
