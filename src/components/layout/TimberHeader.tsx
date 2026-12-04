import { useRef, useState } from 'react';
import { PRESETS, SOURCEBOOKS, type RulesOptions } from '../../data/sourcebooks';
import { readCharacterFile } from '../../engine/pdfActions';
import type { Character } from '../../data/types';
import { useStore } from '../../store/characterStore';
import { Modal, Ornament } from '../ui';

const TOGGLES: [keyof Omit<RulesOptions, 'sources'>, string, string][] = [
  ['customizingOrigin', 'Kilmės pritaikymas (Customizing Your Origin)', 'TCoE: rasės suteikiamus savybių padidinimus galima perskirstyti.'],
  ['optionalClassFeatures', 'Pasirenkamos klasių savybės (Optional Class Features)', 'Papildomos klasių savybės iš TCoE.'],
  ['earlyFirearms', 'Ankstyvieji šaunamieji ginklai', 'Pistoletas ir muškieta iš DMG — 1398 m. parakas jau žinomas.'],
  ['fantasyLanguages', 'Fantastinės kalbos', 'Į kalbų sąrašą įtraukiamos elfų, nykštukų ir kitos kalbos.'],
];

/** Shared import flow: read the PDF, then ask update/copy on UUID collision. */
export function useImport() {
  const saved = useStore((s) => s.saved);
  const importCharacter = useStore((s) => s.importCharacter);
  const setView = useStore((s) => s.setView);
  const [pending, setPending] = useState<Character | null>(null);
  const [error, setError] = useState('');
  const [fromFields, setFromFields] = useState<{ name: string; notes: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const onFile = async (file: File) => {
    setBusy(true);
    const r = await readCharacterFile(file).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : String(e) }));
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError('');
    if (r.source === 'fields') setFromFields({ name: r.character.name, notes: r.notes });
    if (saved.some((c) => c.id === r.character.id)) setPending(r.character);
    else {
      importCharacter(r.character, 'update');
      setView('gallery');
    }
  };
  const ui = (
    <>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf,application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.target.value = ''; }} />
      <Modal open={!!fromFields && !pending} onClose={() => setFromFields(null)} title="Importuota iš lapo laukų"
        footer={<button type="button" className="btn btn-primary" onClick={() => setFromFields(null)}>Gerai</button>}>
        <p className="text-sm">„{fromFields?.name || 'Bevardis'}“ nuskaitytas iš užpildyto lapo. Rasė, klasė, savybės, įgūdžiai, įranga ir burtai atpažinti pagal pavadinimus — peržiūrėkite juos vedlyje (ypač tuos pasirinkimus, kurių lape nematyti).</p>
        {!!fromFields?.notes.length && <ul className="text-sm list-disc pl-5 mt-2">{fromFields.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      </Modal>
      <Modal open={!!pending} onClose={() => setPending(null)} title="Toks veikėjas jau yra"
        footer={<>
          <button type="button" className="btn btn-dark" onClick={() => { importCharacter(pending!, 'copy'); setPending(null); }}>Importuoti kaip kopiją</button>
          <button type="button" className="btn btn-primary" onClick={() => { importCharacter(pending!, 'update'); setPending(null); }}>Atnaujinti esamą</button>
        </>}>
        <p>„{pending?.name || 'Bevardis'}“ jau yra jūsų sąraše. Atnaujinti esamą įrašą ar sukurti kopiją?</p>
      </Modal>
      <Modal open={!!error} onClose={() => setError('')} title="Importuoti nepavyko"><p className="text-sm">{error}</p></Modal>
    </>
  );
  return { open: () => inputRef.current?.click(), ui, busy };
}

export function TimberHeader() {
  const rules = useStore((s) => s.rules);
  const setRules = useStore((s) => s.setRules);
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const [openRules, setOpenRules] = useState(false);
  const imp = useImport();

  const toggleSource = (code: (typeof SOURCEBOOKS)[number]['code']) =>
    setRules({ sources: rules.sources.includes(code) ? rules.sources.filter((s) => s !== code) : [...rules.sources, code] });

  return (
    <header className="timber-header sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center gap-3">
        <button type="button" className="flex items-center gap-2 text-parchment" onClick={() => setView('creator')}>
          <Ornament name="saulute" size={34} className="text-flame" />
          <span className="display text-xl tracking-wide">Žemaitija 1398</span>
          <span className="ui text-linen/80 text-sm hidden sm:inline">· Veikėjo kūrimas</span>
        </button>
        <nav className="ml-auto flex flex-wrap items-center gap-2" aria-label="Pagrindinis meniu">
          <button type="button" className={`btn ${view === 'creator' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setView('creator')}>Vedlys</button>
          <button type="button" className={`btn ${view !== 'creator' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setView('gallery')}>Mano veikėjai</button>
          <button type="button" className="btn btn-ghost" onClick={imp.open} disabled={imp.busy}>{imp.busy ? 'Skaitoma…' : 'Importuoti PDF'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => setOpenRules(true)}>⚙ Šaltiniai</button>
          <button type="button" className="btn btn-ghost" aria-label={`Kalba: ${lang === 'lt' ? 'lietuvių' : 'anglų'}`} onClick={() => setLang(lang === 'lt' ? 'en' : 'lt')}>{lang === 'lt' ? 'LT' : 'EN'}</button>
        </nav>
      </div>
      {imp.ui}
      <Modal open={openRules} onClose={() => setOpenRules(false)} title="Šaltiniai ir pasirenkamos taisyklės"
        footer={<button type="button" className="btn btn-primary" onClick={() => setOpenRules(false)}>Gerai</button>}>
        <div className="flex gap-2 mb-3">
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.recommended })}>Rekomenduojami</button>
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.all })}>Visi</button>
        </div>
        <fieldset className="grid sm:grid-cols-2 gap-1 mb-4">
          <legend className="label mb-1">Knygos</legend>
          {SOURCEBOOKS.map((b) => (
            <label key={b.code} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={rules.sources.includes(b.code)} onChange={() => toggleSource(b.code)} disabled={b.code === 'PHB'} />
              <span><b>{b.code}</b> — {b.name}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="label mb-1">Taisyklės</legend>
          {TOGGLES.map(([k, label, hint]) => (
            <label key={k} className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={rules[k]} onChange={(e) => setRules({ [k]: e.target.checked })} />
              <span><b>{label}</b><br /><span className="text-bark">{hint}</span></span>
            </label>
          ))}
        </fieldset>
        <p className="text-xs text-bark mt-3">Šioje versijoje išsamiai aprašyta PHB ir dalis XGtE, TCoE, VGM, MPMM bei DMG turinio; kitos knygos bus papildytos vėliau.</p>
      </Modal>
    </header>
  );
}
