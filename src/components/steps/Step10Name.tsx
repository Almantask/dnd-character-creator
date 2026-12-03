import { useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Alignment } from '../../data/types';
import { NAME_CULTURES } from '../../data/zemaiciai-1398';
import { formatAnketa } from '../../engine/anketaFormatter';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from '../../engine/character';
import { downloadText, exportEnvelope } from '../../engine/importExport';
import { useStore } from '../../store/characterStore';
import { Modal, Panel, StepHeading } from '../ui';
import { STEPS } from './registry';
import { useDerived } from './shared';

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
    { t: 'Rasė', v: raceLabel(draft) },
    { t: 'Klasė', v: classLabel(draft) },
    { t: 'Kilmė', v: backgroundLabel(draft) },
    { t: 'Tikėjimas', v: deityLabel(draft) },
  ];

  return (
    <div className="space-y-5">
      <StepHeading title="10. Vardas, peržiūra ir eksportas" />

      <Panel title="Vardas">
        <input className="field text-xl display" value={draft.name} onChange={(e) => update({ name: e.target.value })} placeholder="Veikėjo vardas" aria-label="Veikėjo vardas" />
        <div className="flex flex-wrap gap-2 items-center mt-3">
          <span className="label">XIV a. vardų generatorius:</span>
          <select className="field !w-52" value={draft.nameCulture} onChange={(e) => update({ nameCulture: e.target.value })} aria-label="Kultūra">
            {NAME_CULTURES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <button type="button" className="btn btn-dark" onClick={() => generate(culture.male)}>🎲 Vyriškas</button>
          <button type="button" className="btn btn-dark" onClick={() => generate(culture.female)}>🎲 Moteriškas</button>
        </div>
      </Panel>

      <div className="flex flex-wrap justify-center gap-0 py-6" aria-label="Pasirinkimų santrauka">
        {fan.map((f, i) => (
          <div key={f.t} className="ink-card w-44 h-56 p-3 flex flex-col justify-between -mx-3 first:ml-0" style={{ transform: `rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 8}px)` }}>
            <div className="label">{f.t}</div>
            <div className="display text-center text-lg leading-tight">{f.v || '—'}</div>
            <div className="text-center text-amber">✦</div>
          </div>
        ))}
      </div>

      <Panel title="Santrauka">
        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <div><span className="label">Pasaulėžiūra:</span> {draft.alignment ? glossary.alignments[draft.alignment as Alignment].lt : '—'}</div>
          <div><span className="label">Iš kur:</span> {[draft.homeland, draft.village].filter(Boolean).join(', ') || '—'}</div>
          <div><span className="label">HP / AC / Greitis:</span> {d.hpMax} / {d.ac} / {d.speed} pėd.</div>
          <div><span className="label">Iniciatyva / PB:</span> {d.initiative >= 0 ? '+' : ''}{d.initiative} / +{d.pb}</div>
        </div>
        {missing.length > 0 ? (
          <div className="mt-3 inset-scroll p-3">
            <div className="label text-crimson mb-1">Dar neužbaigta:</div>
            <ul className="text-sm space-y-0.5">
              {missing.map(({ s, i, m }) => (
                <li key={s.id}><button type="button" className="underline text-indigo" onClick={() => setStep(i)}>{s.title}</button>: {m.slice(0, 3).join('; ')}</li>
              ))}
            </ul>
          </div>
        ) : <p className="mt-3 pill pill-moss">Viskas užpildyta ✓</p>}
      </Panel>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => { const id = saveDraft(); flash('Išsaugota naršyklėje.'); setView('sheet', id); }}>💾 Išsaugoti ir atidaryti lapą</button>
        <button type="button" className="btn btn-dark" onClick={async () => { await navigator.clipboard.writeText(formatAnketa(draft)); flash('Anketa nukopijuota (be paslapčių).'); }}>📋 Kopijuoti anketą</button>
        <button type="button" className="btn btn-dark" onClick={() => downloadText(`${draft.name || 'veikejas'}.character-data.v1.json`, JSON.stringify(exportEnvelope(draft), null, 2))}>⬇ Eksportuoti JSON</button>
        <button type="button" className="btn btn-dark" disabled title="PDF eksportas — 6 etapas">PDF (netrukus)</button>
        <button type="button" className="btn btn-ghost text-crimson ml-auto" onClick={() => setConfirmReset(true)}>Pradėti iš naujo</button>
      </div>
      <p className="text-linen/70 text-sm italic">Išsaugota tik šioje naršyklėje — atsarginei kopijai eksportuokite JSON.</p>
      <p role="status" aria-live="polite" className="ui text-flame">{toast}</p>

      <details className="ink-card p-3">
        <summary className="cursor-pointer label">Anketos peržiūra</summary>
        <pre className="whitespace-pre-wrap text-sm mt-2 font-body">{formatAnketa(draft)}</pre>
      </details>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Pradėti iš naujo?"
        footer={<>
          <button type="button" className="btn btn-dark" autoFocus onClick={() => setConfirmReset(false)}>Atšaukti</button>
          <button type="button" className="btn btn-primary !bg-crimson !text-parchment" onClick={() => { reset(); setConfirmReset(false); }}>Išvalyti juodraštį</button>
        </>}>
        <p>Dabartinis juodraštis bus išvalytas. Išsaugoti veikėjai „Mano veikėjai“ sąraše liks nepaliesti.</p>
      </Modal>
    </div>
  );
}
