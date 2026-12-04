import { useState } from 'react';
import { PRESETS, SOURCEBOOKS, type RulesOptions } from '../../data/sourcebooks';
import { useStepProgress } from '../../hooks/useStepProgress';
import { useViewNav } from '../../hooks/useStepNav';
import { useStore } from '../../store/characterStore';
import { Icon, Meter, Modal, Ornament } from '../ui';

const TOGGLES: [keyof Omit<RulesOptions, 'sources'>, string, string][] = [
  ['customizingOrigin', 'Kilmės pritaikymas (Customizing Your Origin)', 'TCoE: rasės suteikiamus savybių padidinimus galima perskirstyti.'],
  ['optionalClassFeatures', 'Pasirenkamos klasių savybės (Optional Class Features)', 'Papildomos klasių savybės iš TCoE.'],
  ['earlyFirearms', 'Ankstyvieji šaunamieji ginklai', 'Pistoletas ir muškieta iš DMG — 1398 m. parakas jau žinomas.'],
  ['fantasyLanguages', 'Fantastinės kalbos', 'Į kalbų sąrašą įtraukiamos elfų, nykštukų ir kitos kalbos.'],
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

function MobileProgressLine() {
  const { ratio } = useStepProgress();
  return (
    <div className="topbar-progress-line md:hidden" aria-hidden="true">
      <div className="topbar-progress-fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, ratio))})` }} />
    </div>
  );
}

function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const rules = useStore((s) => s.rules);
  const setRules = useStore((s) => s.setRules);
  const toggleSource = (code: (typeof SOURCEBOOKS)[number]['code']) =>
    setRules({ sources: rules.sources.includes(code) ? rules.sources.filter((s) => s !== code) : [...rules.sources, code] });

  return (
    <Modal open={open} onClose={onClose} title="Nustatymai: šaltiniai ir taisyklės"
      footer={<button type="button" className="btn btn-primary" onClick={onClose}>Gerai</button>}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex gap-2">
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.recommended })}>Rekomenduojami</button>
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.all })}>Visi ({SOURCEBOOKS.length})</button>
        </div>
        <span className="pill pill-indigo num">Įjungta: {rules.sources.length}/{SOURCEBOOKS.length}</span>
      </div>

      <fieldset className="mb-5">
        <legend className="label mb-2">Knygos</legend>
        <div className="grid sm:grid-cols-2 gap-1.5">
          {SOURCEBOOKS.map((b) => (
            <label key={b.code} className="setting-row text-sm items-center">
              <input type="checkbox" checked={rules.sources.includes(b.code)} onChange={() => toggleSource(b.code)} disabled={b.code === 'PHB'} />
              <span className="min-w-0 leading-snug"><b>{b.code}</b> — {b.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label mb-2">Taisyklės</legend>
        <div className="space-y-2">
          {TOGGLES.map(([k, label, hint]) => (
            <label key={k} className="setting-row text-sm">
              <input type="checkbox" className="mt-0.5" checked={rules[k]} onChange={(e) => setRules({ [k]: e.target.checked })} />
              <span className="min-w-0">
                <b className="block leading-snug">{label}</b>
                <span className="text-bark text-xs block mt-0.5">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-bark mt-4">Šioje versijoje išsamiai aprašyta PHB ir dalis XGtE, TCoE, VGM, MPMM bei DMG turinio; kitos knygos bus papildytos vėliau.</p>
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
      <div className="mx-auto max-w-[1680px] px-2.5 sm:px-4 h-[var(--topbar-h)] flex items-center gap-2 sm:gap-5 min-w-0">
        <button type="button" className="flex items-center gap-1.5 sm:gap-2 text-parchment shrink-0 min-h-[2.5rem] rounded-lg px-0.5 sm:px-1" onClick={() => goView('creator')} aria-label="Žemaitija 1398 — veikėjo kūrimas">
          <Ornament name="saulute" size={26} className="text-flame drop-shadow-[0_0_6px_rgb(255_138_61/0.7)] shrink-0" />
          <span className="display text-base sm:text-xl tracking-wide leading-none whitespace-nowrap">Žemaitija 1398</span>
        </button>

        {view === 'creator' && <LegendMeter />}

        <nav className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0" aria-label="Pagrindinis meniu">
          <button type="button" className="btn btn-hud max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem] max-sm:!px-2" aria-current={view === 'creator' ? 'page' : undefined} aria-label="Kūrimas" title="Veikėjo kūrimas" onClick={() => goView('creator')}>
            <Icon name="forge" size={18} /><span className="max-sm:hidden">Kūrimas</span>
          </button>
          <button type="button" className="btn btn-hud max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem] max-sm:!px-2" aria-current={view !== 'creator' ? 'page' : undefined} aria-label="Herojai" title="Mano veikėjai" onClick={() => goView('gallery')}>
            <Icon name="hero" size={18} /><span className="max-sm:hidden">Herojai</span>
          </button>
          <button type="button" className="btn btn-hud icon-btn max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem]" aria-label="Nustatymai: šaltiniai ir taisyklės" title="Nustatymai: šaltiniai ir taisyklės" onClick={() => setOpenRules(true)}>
            <Icon name="settings" size={18} />
          </button>
          <button type="button" className="btn btn-hud icon-btn num max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem]" aria-label={`Kalba: ${lang === 'lt' ? 'lietuvių' : 'anglų'}`} title={`Kalba: ${lang === 'lt' ? 'lietuvių' : 'anglų'}`} onClick={() => setLang(lang === 'lt' ? 'en' : 'lt')}>
            {lang === 'lt' ? 'LT' : 'EN'}
          </button>
        </nav>
      </div>
      {view === 'creator' && <MobileProgressLine />}
      <RulesModal open={openRules} onClose={() => setOpenRules(false)} />
    </header>
  );
}
