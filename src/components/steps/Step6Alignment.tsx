import { useEffect, useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { ALIGNMENT_QUIZ, alignmentFromScores } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Icon, Meter, Ornament, Panel, StepHeading } from '../ui';
import { tl, t } from '../../i18n';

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
  // The quiz result is applied as soon as the last answer is in.
  useEffect(() => {
    if (result && draft.alignment !== result) update({ alignment: result });
  }, [result]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      <StepHeading title={t('6. Pasaulėžiūra', '6. Alignment')} subtitle={t('Ką darytų tavo veikėjas 1398 m. rudenį?', 'What would your character do in the autumn of 1398?')}>
        <div className="seg-group" role="group" aria-label={t('Pasirinkimo būdas', 'Selection mode')}>
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>{t('1398 scenarijai', '1398 scenarios')}</button>
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'grid'} onClick={() => setMode('grid')}>{t('Tiesioginis pasirinkimas', 'Pick directly')}</button>
        </div>
      </StepHeading>

      {mode === 'quiz' && !done && q && (
        <Panel
          title={`${answers.length + 1}/${ALIGNMENT_QUIZ.length}. ${tl(q.title)}`}
          aside={
            <Meter
              className="is-light w-28"
              value={(answers.length + 1) / ALIGNMENT_QUIZ.length}
              label={t('Scenarijų eiga', 'Scenario progress')}
              valueText={t(`Klausimas ${answers.length + 1} iš ${ALIGNMENT_QUIZ.length}`, `Question ${answers.length + 1} of ${ALIGNMENT_QUIZ.length}`)}
            />
          }
        >
          <p className="mb-4 text-lg leading-relaxed">{tl(q.text)}</p>
          <div className="grid gap-3 md:grid-cols-3">
            {q.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className="inset-scroll p-4 text-left flex flex-col justify-between gap-2 hover:ring-2 hover:ring-amber"
                onClick={() => setAnswers([...answers, i])}
              >
                <span className="leading-snug">{tl(c.text)}</span>
                <span className="ui text-xs font-semibold text-bark">{t('Pasirinkti', 'Choose')} →</span>
              </button>
            ))}
          </div>
          {answers.length > 0 && (
            <div className="mt-4">
              <button type="button" className="btn btn-ghost" onClick={() => setAnswers(answers.slice(0, -1))}>
                <Icon name="left" size={16} /> {t('Ankstesnis klausimas', 'Previous question')}
              </button>
            </div>
          )}
        </Panel>
      )}

      {mode === 'quiz' && result && (
        <Panel title={t('Tavo pasaulėžiūra', 'Your alignment')}>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-ink-line grid place-items-center bg-scroll text-ink shrink-0" aria-hidden="true">
              <Ornament name="saulute" size={48} />
            </div>
            <div>
              <div className="display text-2xl sm:text-3xl">{tl(AL[result])}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button type="button" className="btn btn-dark" onClick={() => setAnswers([])}>{t('Rinktis iš naujo', 'Start over')}</button>
          </div>
        </Panel>
      )}

      {mode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl" role="group" aria-label={t('Pasaulėžiūrų lentelė', 'Alignment grid')}>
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
                <div className="display text-lg">{on ? '✓ ' : ''}{tl(AL[a])}</div>
              </button>
            );
          })}
        </div>
      )}

      {draft.alignment && (
        <div className="hud-panel px-4 py-2.5 inline-flex items-center gap-2 ui text-sm text-linen" role="status">
          <span className="text-moss-light font-bold">✓</span>
          <span>{t('Pasirinkta pasaulėžiūra', 'Chosen alignment')}: <b className="text-parchment">{tl(AL[draft.alignment as Alignment])}</b></span>
        </div>
      )}
    </div>
  );
}
