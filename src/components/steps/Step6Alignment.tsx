import { useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { ALIGNMENT_QUIZ, alignmentFromScores } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Icon, Meter, Ornament, Panel, StepHeading } from '../ui';

const GRID: Alignment[] = ['LG', 'NG', 'CG', 'LN', 'N', 'CN', 'LE', 'NE', 'CE'];
const AL = glossary.alignments as Record<Alignment, { lt: string; en: string }>;

export function Step6Alignment() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const [mode, setMode] = useState<'quiz' | 'grid'>('quiz');
  const [answers, setAnswers] = useState<number[]>([]);
  const done = answers.length === ALIGNMENT_QUIZ.length;
  const result = done
    ? alignmentFromScores(
        answers.reduce((s, a, i) => s + ALIGNMENT_QUIZ[i].choices[a].law, 0),
        answers.reduce((s, a, i) => s + ALIGNMENT_QUIZ[i].choices[a].good, 0),
      )
    : null;
  const q = ALIGNMENT_QUIZ[answers.length];

  return (
    <div className="space-y-5">
      <StepHeading title="6. Pasaulėžiūra" subtitle="Ką darytų tavo veikėjas 1398 m. rudenį?">
        <div className="seg-group" role="group" aria-label="Pasirinkimo būdas">
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>1398 scenarijai</button>
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'grid'} onClick={() => setMode('grid')}>Tiesioginis pasirinkimas</button>
        </div>
      </StepHeading>

      {mode === 'quiz' && !done && q && (
        <Panel
          title={`${answers.length + 1}/${ALIGNMENT_QUIZ.length}. ${q.title}`}
          aside={
            <Meter
              className="is-light w-28"
              value={(answers.length + 1) / ALIGNMENT_QUIZ.length}
              label="Scenarijų eiga"
              valueText={`Klausimas ${answers.length + 1} iš ${ALIGNMENT_QUIZ.length}`}
            />
          }
        >
          <p className="mb-4 text-lg leading-relaxed">{q.text}</p>
          <div className="grid gap-3 md:grid-cols-3">
            {q.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className="inset-scroll p-4 text-left flex flex-col justify-between gap-2 hover:ring-2 hover:ring-amber"
                onClick={() => setAnswers([...answers, i])}
              >
                <span className="leading-snug">{c.text}</span>
                <span className="ui text-xs font-semibold text-bark">Pasirinkti →</span>
              </button>
            ))}
          </div>
          {answers.length > 0 && (
            <div className="mt-4">
              <button type="button" className="btn btn-ghost" onClick={() => setAnswers(answers.slice(0, -1))}>
                <Icon name="left" size={16} /> Ankstesnis klausimas
              </button>
            </div>
          )}
        </Panel>
      )}

      {mode === 'quiz' && result && (
        <Panel title="Tavo pasaulėžiūra">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-ink-line grid place-items-center bg-scroll text-ink shrink-0" aria-hidden="true">
              <Ornament name="saulute" size={48} />
            </div>
            <div>
              <div className="display text-2xl sm:text-3xl">{AL[result].lt}</div>
              <div className="italic text-bark">{AL[result].en}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button type="button" className="btn btn-primary" onClick={() => update({ alignment: result })}>
              <Icon name="check" size={16} /> Patvirtinti
            </button>
            <button type="button" className="btn btn-dark" onClick={() => setAnswers([])}>Rinktis iš naujo</button>
          </div>
        </Panel>
      )}

      {mode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl" role="group" aria-label="Pasaulėžiūrų lentelė">
          {GRID.map((a) => {
            const on = draft.alignment === a;
            return (
              <button
                key={a}
                type="button"
                aria-pressed={on}
                onClick={() => update({ alignment: a })}
                className={`ink-card p-4 text-center cursor-pointer transition-transform hover:-translate-y-0.5 ${on ? 'is-selected' : ''}`}
              >
                <div className="display text-lg">{on ? '✓ ' : ''}{AL[a].lt}</div>
                <div className="text-xs text-bark italic mt-0.5">{AL[a].en}</div>
              </button>
            );
          })}
        </div>
      )}

      {draft.alignment && (
        <div className="hud-panel px-4 py-2.5 inline-flex items-center gap-2 ui text-sm text-linen" role="status">
          <span className="text-moss-light font-bold">✓</span>
          <span>Pasirinkta pasaulėžiūra: <b className="text-parchment">{AL[draft.alignment as Alignment].lt}</b> <span className="text-scroll">({AL[draft.alignment as Alignment].en})</span></span>
        </div>
      )}
    </div>
  );
}
