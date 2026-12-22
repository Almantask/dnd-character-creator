import { useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { NAME_CULTURES } from '../../data/zemaiciai-1398';
import { formatAnketa } from '../../engine/anketaFormatter';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from '../../engine/character';
import { PdfExportButton } from '../sheet/PdfExportButton';
import { useStore } from '../../store/characterStore';
import { Modal, Panel, StepHeading } from '../ui';
import { STEPS } from './registry';
import { StepGuide, useDerived } from './shared';
import { tl, t } from '../../i18n';
import { ct } from '../../data/localize';

export function Step10Name() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const saveDraft = useStore((s) => s.saveDraft);
  const setStep = useStore((s) => s.setStep);
  const setView = useStore((s) => s.setView);
  const reset = useStore((s) => s.reset);
  const d = useDerived();
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState('');
  const culture = NAME_CULTURES.find((c) => c.id === draft.nameCulture) ?? NAME_CULTURES[0];
  const missing = STEPS.map((s, i) => ({ s, i, m: s.visible(draft, d) ? s.missing(draft, d) : [] })).filter((x) => x.m.length);

  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2500); };
  const generate = (pool: string[]) => update({ name: pool[Math.floor(Math.random() * pool.length)] });

  const fan = [
    { t: t('Rasė', 'Race'), v: raceLabel(draft) },
    { t: t('Klasė', 'Class'), v: classLabel(draft) },
    { t: t('Kilmė', 'Background'), v: backgroundLabel(draft) },
    { t: t('Tikėjimas', 'Faith'), v: deityLabel(draft) },
  ];

  return (
    <div className="space-y-5">
      <StepHeading title={t('10. Vardas, peržiūra ir eksportas', '10. Name, Review & Export')} />

      <StepGuide
        character={t(
          'Suteikia veikėjui laikmečiui tinkamą vardą ir leidžia vienu žvilgsniu pamatyti visą jo portretą — kas jis, iš kur atkeliavo ir kuo tiki.',
          'Gives your hero a period-fitting name and lets you review their complete identity at a glance — who they are, where they come from, and what they stand for.',
        )}
        gameplay={t(
          'Patikrina, ar neliko neužbaigtų privalomų pasirinkimų, ir perkelia veikėją į interaktyvų žaidimo lapą (su kauliukų metimu, poilsiu ir lygio kėlimu), leidžia nukopijuoti anketą vedėjui arba išsisaugoti PDF atsarginę kopiją.',
          'Checks for any unfinished required picks and moves your hero into the playable character sheet (with dice rolling, rests, and level-up), lets you copy the campaign questionnaire for your GM, or export a fillable PDF backup.',
        )}
      />

      <Panel title={t('Vardas', 'Name')}>
        <input className="field text-xl display" value={draft.name} onChange={(e) => update({ name: e.target.value })} placeholder={t('Veikėjo vardas', 'Character name')} aria-label={t('Veikėjo vardas', 'Character name')} />
        <div className="flex flex-wrap gap-2 items-center mt-3">
          <span className="label">{t('XIV a. vardų generatorius', '14th-century name generator')}:</span>
          <select className="field !w-52" value={draft.nameCulture} onChange={(e) => update({ nameCulture: e.target.value })} aria-label={t('Kultūra', 'Culture')}>
            {NAME_CULTURES.map((c) => <option key={c.id} value={c.id}>{tl({ lt: c.label, en: c.en })}</option>)}
          </select>
          <button type="button" className="btn btn-dark" onClick={() => generate(culture.male)}>🎲 {t('Vyriškas', 'Male')}</button>
          <button type="button" className="btn btn-dark" onClick={() => generate(culture.female)}>🎲 {t('Moteriškas', 'Female')}</button>
        </div>
      </Panel>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-0 py-3 sm:py-6" aria-label={t('Pasirinkimų santrauka', 'Choices summary')}>
        {fan.map((f, i) => (
          <div
            key={f.t}
            className="ink-card fan-card sm:w-44 min-h-[8rem] sm:h-52 p-3.5 flex flex-col justify-between sm:-mx-3 sm:first:ml-0"
            style={{ ['--fan-rot' as string]: `${(i - 1.5) * 6}deg`, ['--fan-y' as string]: `${Math.abs(i - 1.5) * 8}px` }}
          >
            <div className="label">{f.t}</div>
            <div className="display text-center text-base sm:text-lg leading-tight break-words">{f.v || '—'}</div>
            <div className="text-center text-amber" aria-hidden="true">✦</div>
          </div>
        ))}
      </div>

      <Panel title={t('Santrauka', 'Summary')}>
        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <div><span className="label">{t('Pasaulėžiūra', 'Alignment')}:</span> {draft.alignment ? tl(glossary.alignments[draft.alignment as Alignment]) : '—'}</div>
          <div><span className="label">{t('Iš kur', 'From')}:</span> {[draft.homeland && ct(draft.homeland), draft.village].filter(Boolean).join(', ') || '—'}</div>
          <div><span className="label">{t('GT / ŠK / Greitis', 'HP / AC / Speed')}:</span> {d.hpMax} / {d.ac} / {d.speed} {t('pėd.', 'ft.')}</div>
          <div><span className="label">{t('Iniciatyva / ĮP', 'Initiative / PB')}:</span> {d.initiative >= 0 ? '+' : ''}{d.initiative} / +{d.pb}</div>
        </div>
        {missing.length > 0 ? (
          <div className="mt-3 inset-scroll p-3">
            <div className="label text-crimson mb-1">{t('Dar neužbaigta', 'Still incomplete')}:</div>
            <ul className="text-sm space-y-0.5">
              {missing.map(({ s, i, m }) => (
                <li key={s.id}><button type="button" className="underline text-indigo" onClick={() => setStep(i)}>{s.title}</button>: {m.slice(0, 3).join('; ')}</li>
              ))}
            </ul>
          </div>
        ) : <p className="mt-3 pill pill-moss">{t('Viskas užpildyta', 'All complete')} ✓</p>}
      </Panel>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => { const id = saveDraft(); flash(t('Išsaugota naršyklėje.', 'Saved in this browser.')); setView('sheet', id); }}>💾 {t('Išsaugoti ir atidaryti lapą', 'Save and open sheet')}</button>
        <button type="button" className="btn btn-dark" onClick={async () => { await navigator.clipboard.writeText(formatAnketa(draft)); flash(t('Anketa nukopijuota (paslaptys neįtrauktos).', 'Questionnaire copied (secrets excluded).')); }}>📋 {t('Kopijuoti anketą', 'Copy questionnaire')}</button>
        <PdfExportButton c={draft} secretsToggle />
        <button type="button" className="btn btn-ghost text-crimson ml-auto" onClick={() => setConfirmReset(true)}>{t('Pradėti iš naujo', 'Start over')}</button>
      </div>
      <p className="text-linen/70 text-sm italic">{t('Veikėjai saugomi tik šioje naršyklėje. Atsarginę kopiją pasidarykite eksportuodami PDF — jį vėliau galima vėl importuoti.', 'Characters are stored only in this browser. Make a backup by exporting a PDF — you can import it again later.')}</p>
      <p role="status" aria-live="polite" className="ui text-flame">{toast}</p>

      <details className="ink-card p-3">
        <summary className="cursor-pointer label">{t('Anketos peržiūra', 'Questionnaire preview')}</summary>
        <pre className="whitespace-pre-wrap text-sm mt-2 font-body">{formatAnketa(draft)}</pre>
      </details>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title={t('Pradėti iš naujo?', 'Start over?')}
        footer={<>
          <button type="button" className="btn btn-dark" autoFocus onClick={() => setConfirmReset(false)}>{t('Atšaukti', 'Cancel')}</button>
          <button type="button" className="btn btn-primary !bg-crimson !text-parchment" onClick={() => { reset(); setConfirmReset(false); }}>{t('Išvalyti juodraštį', 'Clear draft')}</button>
        </>}>
        <p>{t('Dabartinis juodraštis bus išvalytas. Išsaugoti veikėjai „Mano veikėjai“ sąraše liks nepaliesti.', 'The current draft will be cleared. Saved characters in “My characters” stay untouched.')}</p>
      </Modal>
    </div>
  );
}
