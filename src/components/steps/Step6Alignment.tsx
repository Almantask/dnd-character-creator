import { useEffect, useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { ALIGNMENT_QUIZ, alignmentFromScores } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Art, Icon, Meter, Panel, StepHeading } from '../ui';
import { StepGuide } from './shared';
import { tl, t } from '../../i18n';

const GRID: Alignment[] = ['LG', 'NG', 'CG', 'LN', 'N', 'CN', 'LE', 'NE', 'CE'];
const AL = glossary.alignments as Record<Alignment, { lt: string; en: string }>;

/** One plain-language line per alignment, for players new to the nine-box grid. */
const BLURB: Record<Alignment, () => string> = {
  LG: () => t('Laikosi žodžio ir įstatymo, padeda kitiems.', 'Keeps their word and the law, and helps others.'),
  NG: () => t('Daro gera, nesvarbu, ką sako taisyklės.', 'Does good, whatever the rules say.'),
  CG: () => t('Gina silpnus savaip, taisykles laužo be gailesčio.', 'Protects the weak their own way and breaks rules freely.'),
  LN: () => t('Tvarka, pareiga ir tradicija svarbiau už viską.', 'Order, duty and tradition above all.'),
  N: () => t('Vengia kraštutinumų, žiūri savo ir artimųjų.', 'Avoids extremes and looks after their own.'),
  CN: () => t('Vertina laisvę, elgiasi pagal nuotaiką.', 'Values freedom and follows their mood.'),
  LE: () => t('Siekia galios per tvarką ir hierarchiją.', 'Seeks power through order and hierarchy.'),
  NE: () => t('Daro, kas naudinga sau, nepaisydamas kitų.', 'Does what benefits themself, whatever it costs others.'),
  CE: () => t('Griauna ir žiaurauja, kad gautų, ko nori.', 'Destroys and harms to get what they want.'),
};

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
      <StepHeading scene="alignment" title={t('6. Pasaulėžiūra', '6. Alignment')} subtitle={t('Ką darytų tavo veikėjas 1398 m. rudenį?', 'What would your character do in the autumn of 1398?')}>
        <div className="seg-group" role="group" aria-label={t('Pasirinkimo būdas', 'Selection mode')}>
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>{t('1398 scenarijai', '1398 scenarios')}</button>
          <button type="button" className="btn btn-hud" aria-pressed={mode === 'grid'} onClick={() => setMode('grid')}>{t('Tiesioginis pasirinkimas', 'Pick directly')}</button>
        </div>
      </StepHeading>

      <StepGuide
        character={t(
          'Nubrėžia tavo moralinį kompasą dviejose ašyse (tvarka–chaosas ir gėris–blogis) — kaip veikėjas elgiasi, kai įstatymas kertasi su sąžine arba kai tenka rinktis tarp savųjų ir asmeninės naudos.',
          'Maps your moral compass along Order–Chaos and Good–Evil — how your hero reacts when law clashes with conscience, or when forced to choose between loyalty and self-interest.',
        )}
        gameplay={t(
          'D&D 5e taisyklėse pasaulėžiūra nėra griežtas apribojimas — tai orientyras vaidybai, padedantis greitai priimti sprendimus įtemptose scenose, pelnyti Įkvėpimą ir sukurti gyvą dinamiką grupėje.',
          'In 5e, alignment is a roleplay compass rather than a straitjacket — it helps you make quick in-character decisions under pressure, earn Inspiration, and spark memorable party dynamics.',
        )}
      />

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
          <div className="flex flex-col sm:flex-row items-center gap-x-5 gap-y-2 mb-4">
            <Art kind="quiz" id={String(answers.length)} className="art-quiz" />
            <p className="text-lg leading-relaxed">{tl(q.text)}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {q.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className="inset-scroll p-4 text-left flex flex-col justify-between gap-2 "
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
            <Art kind="alignment" id={result} className="art-quiz" />
            <div>
              <div className="display text-2xl sm:text-3xl">{tl(AL[result])}</div>
              <p className="text-sm text-bark mt-1">{BLURB[result]()}</p>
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
                <Art kind="alignment" id={a} className="art-cell" />
                <div className="display text-lg">{on ? '✓ ' : ''}{tl(AL[a])}</div>
                <div className="text-xs text-bark mt-1">{BLURB[a]()}</div>
              </button>
            );
          })}
        </div>
      )}

      {draft.alignment && (
        <div className="hud-panel px-4 py-2.5 inline-flex items-center gap-2 ui text-sm" role="status">
          <span className="text-moss font-bold">✓</span>
          <span>{t('Pasirinkta pasaulėžiūra', 'Chosen alignment')}: <b>{tl(AL[draft.alignment as Alignment])}</b></span>
        </div>
      )}
    </div>
  );
}
