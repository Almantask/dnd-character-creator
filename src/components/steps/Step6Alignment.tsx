import { useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { ALIGNMENT_QUIZ, alignmentFromScores } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Ornament, Panel, StepHeading } from '../ui';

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
        <div className="flex gap-2">
          <button type="button" className={`btn ${mode === 'quiz' ? 'btn-primary' : 'btn-dark'}`} onClick={() => setMode('quiz')}>1398 scenarijai</button>
          <button type="button" className={`btn ${mode === 'grid' ? 'btn-primary' : 'btn-dark'}`} onClick={() => setMode('grid')}>Tiesioginis pasirinkimas</button>
        </div>
      </StepHeading>

      {mode === 'quiz' && !done && q && (
        <Panel title={`${answers.length + 1}/${ALIGNMENT_QUIZ.length}. ${q.title}`}>
          <p className="mb-4 text-lg leading-relaxed">{q.text}</p>
          <div className="grid gap-3 md:grid-cols-3">
            {q.choices.map((c, i) => (
              <button key={i} type="button" className="inset-scroll p-3 text-left hover:ring-3 hover:ring-amber" onClick={() => setAnswers([...answers, i])}>{c.text}</button>
            ))}
          </div>
        </Panel>
      )}

      {mode === 'quiz' && result && (
        <Panel title="Tavo pasaulėžiūra">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-full border-4 border-ink-line grid place-items-center bg-scroll text-ink"><Ornament name="saulute" size={56} /></div>
            <div>
              <div className="display text-3xl">{AL[result].lt}</div>
              <div className="italic text-bark">{AL[result].en}</div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button type="button" className="btn btn-dark" onClick={() => setAnswers([])}>Rinktis iš naujo</button>
            <button type="button" className="btn btn-primary" onClick={() => update({ alignment: result })}>Patvirtinti</button>
          </div>
        </Panel>
      )}

      {mode === 'grid' && (
        <div className="grid grid-cols-3 gap-3 max-w-2xl">
          {GRID.map((a) => (
            <button key={a} type="button" aria-pressed={draft.alignment === a} onClick={() => update({ alignment: a })}
              className={`ink-card p-4 text-center ${draft.alignment === a ? 'is-selected' : ''}`}>
              <div className="display text-lg">{AL[a].lt}</div>
              <div className="text-xs text-bark italic">{AL[a].en}</div>
            </button>
          ))}
        </div>
      )}

      {draft.alignment && <p className="ui text-linen">Pasirinkta: <b>{AL[draft.alignment as Alignment].lt} ({AL[draft.alignment as Alignment].en})</b></p>}
    </div>
  );
}
