import { useState } from 'react';
import { PRESETS, SOURCEBOOKS, type RulesOptions } from '../../data/sourcebooks';
import { useStepProgress } from '../../hooks/useStepProgress';
import { useViewNav } from '../../hooks/useStepNav';
import { useStore } from '../../store/characterStore';
import { Icon, Meter, Modal, Ornament } from '../ui';

const TOGGLES: [keyof Omit<RulesOptions, 'sources'>, string, string][] = [
  ['customizingOrigin', 'Kilmės pritaikymas (Customizing Your Origin)', 'TCoE: rasės savybių premijas galima perkelti.'],
  ['optionalClassFeatures', 'Pasirenkamos klasių savybės (Optional Class Features)', 'TCoE papildomos savybės.'],
  ['earlyFirearms', 'Ankstyvieji šaunamieji ginklai', 'DMG pistoletas ir muškieta — 1398 m. parakas jau žinomas.'],
  ['fantasyLanguages', 'Fantastinės kalbos', 'Elfų, nykštukų ir kt. kalbos kalbų sąraše.'],
];

function LegendMeter() {
  const { ratio, done, total } = useStepProgress();
  const pct = Math.round(ratio * 100);
  return (
    <div className="hidden md:flex items-center gap-3 flex-1 max-w-sm min-w-40">
      <span className="hud-title whitespace-nowrap">Legenda <span className="num text-parchment">{pct}%</span></span>
      <Meter className="flex-1" value={ratio} label="Veikėjo užbaigtumas" valueText={`${done} iš ${total} žingsnių baigta`} ticks={[0.25, 0.5, 0.75]} />
    </div>
  );
}

function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const rules = useStore((s) => s.rules);
  const setRules = useStore((s) => s.setRules);
  const effects = useStore((s) => s.effects);
  const setEffects = useStore((s) => s.setEffects);
  const toggleSource = (code: (typeof SOURCEBOOKS)[number]['code']) =>
    setRules({ sources: rules.sources.includes(code) ? rules.sources.filter((s) => s !== code) : [...rules.sources, code] });

  return (
    <Modal open={open} onClose={onClose} title="Nustatymai: šaltiniai ir taisyklės"
      footer={<button type="button" className="btn btn-primary" onClick={onClose}>Gerai</button>}>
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
      <fieldset className="space-y-2 mb-4">
        <legend className="label mb-1">Taisyklės</legend>
        {TOGGLES.map(([k, label, hint]) => (
          <label key={k} className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={rules[k]} onChange={(e) => setRules({ [k]: e.target.checked })} />
            <span><b>{label}</b><br /><span className="text-bark">{hint}</span></span>
          </label>
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="label mb-1">Vaizdas</legend>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={effects} onChange={(e) => setEffects(e.target.checked)} />
          <span><b>Animuotas fonas (žarijos)</b><br /><span className="text-bark">Išjunkite, jei judėjimas trukdo. Sistemos „mažiau judesio“ nustatymas taip pat jį sustabdo.</span></span>
        </label>
      </fieldset>
      <p className="text-xs text-bark mt-3">Šioje versijoje pilnai aprašyti PHB + pasirinkti XGtE/TCoE/VGM/MPMM/DMG elementai; kitų knygų turinys bus papildytas.</p>
    </Modal>
  );
}

export function TopBar() {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  const view = useStore((s) => s.view);
  const goView = useViewNav();
  const [openRules, setOpenRules] = useState(false);

  return (
    <header className="top-bar hud-band">
      <div className="mx-auto max-w-[1680px] px-3 sm:px-4 h-[var(--topbar-h)] flex items-center gap-3 sm:gap-5">
        <button type="button" className="flex items-center gap-2 text-parchment shrink-0" onClick={() => goView('creator')} aria-label="Žemaitija 1398 — veikėjo kūrimas">
          <Ornament name="saulute" size={30} className="text-flame drop-shadow-[0_0_6px_rgb(255_138_61/0.7)]" />
          <span className="display text-lg sm:text-xl tracking-wide leading-none">Žemaitija 1398</span>
        </button>

        {view === 'creator' && <LegendMeter />}

        <nav className="ml-auto flex items-center gap-1.5 sm:gap-2" aria-label="Pagrindinis meniu">
          <button type="button" className="btn btn-hud max-sm:px-2.5" aria-current={view === 'creator' ? 'page' : undefined} aria-label="Kūrimas" onClick={() => goView('creator')}>
            <Icon name="forge" size={18} /><span className="max-sm:hidden">Kūrimas</span>
          </button>
          <button type="button" className="btn btn-hud max-sm:px-2.5" aria-current={view !== 'creator' ? 'page' : undefined} aria-label="Herojai" onClick={() => goView('gallery')}>
            <Icon name="hero" size={18} /><span className="max-sm:hidden">Herojai</span>
          </button>
          <button type="button" className="btn btn-hud icon-btn" aria-label="Nustatymai: šaltiniai ir taisyklės" onClick={() => setOpenRules(true)}>
            <Icon name="settings" size={18} />
          </button>
          <button type="button" className="btn btn-hud icon-btn num" aria-label={`Kalba: ${lang === 'lt' ? 'lietuvių' : 'anglų'}`} onClick={() => setLang(lang === 'lt' ? 'en' : 'lt')}>
            {lang === 'lt' ? 'LT' : 'EN'}
          </button>
        </nav>
      </div>
      <RulesModal open={openRules} onClose={() => setOpenRules(false)} />
    </header>
  );
}
