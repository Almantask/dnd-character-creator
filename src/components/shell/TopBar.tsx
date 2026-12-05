import { useState } from 'react';
import { PRESETS, SOURCEBOOKS, type RulesOptions } from '../../data/sourcebooks';
import { useStepProgress } from '../../hooks/useStepProgress';
import { useViewNav } from '../../hooks/useStepNav';
import { useStore } from '../../store/characterStore';
import { Icon, LangSwitch, Meter, Modal, Ornament } from '../ui';
import { tl, t } from '../../i18n';

const TOGGLES: [keyof Omit<RulesOptions, 'sources'>, { lt: string; en: string }, { lt: string; en: string }][] = [
  ['customizingOrigin', { lt: 'Kilmės pritaikymas', en: 'Customizing Your Origin' }, { lt: 'TCoE: rasės suteikiamus savybių padidinimus galima perskirstyti.', en: 'TCoE: racial ability score increases can be reassigned.' }],
  ['optionalClassFeatures', { lt: 'Pasirenkamos klasių savybės', en: 'Optional Class Features' }, { lt: 'Papildomos klasių savybės iš TCoE.', en: 'Extra class features from TCoE.' }],
  ['earlyFirearms', { lt: 'Ankstyvieji šaunamieji ginklai', en: 'Early Firearms' }, { lt: 'Pistoletas ir muškieta iš DMG — 1398 m. parakas jau žinomas.', en: 'Pistol and musket from the DMG — gunpowder is already known in 1398.' }],
  ['fantasyLanguages', { lt: 'Fantastinės kalbos', en: 'Fantasy Languages' }, { lt: 'Į kalbų sąrašą įtraukiamos elfų, nykštukų ir kitos kalbos.', en: 'Adds Elvish, Dwarvish and other fantasy languages to the list.' }],
];

function LegendMeter() {
  const { ratio, done, total } = useStepProgress();
  const pct = Math.round(ratio * 100);
  return (
    <div className="hidden md:flex items-center gap-3 flex-1 max-w-sm min-w-40">
      <span className="hud-title whitespace-nowrap">{t('Legenda', 'Legend')} <span className="num text-parchment">{pct}%</span></span>
      <Meter className="flex-1" value={ratio} label={t('Veikėjo užbaigtumas', 'Character completion')} valueText={t(`${done} iš ${total} žingsnių baigta`, `${done} of ${total} steps done`)} ticks={[0.25, 0.5, 0.75]} />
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
    <Modal open={open} onClose={onClose} title={t('Nustatymai: šaltiniai ir taisyklės', 'Settings: sources and rules')}
      footer={<button type="button" className="btn btn-primary" onClick={onClose}>{t('Gerai', 'OK')}</button>}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex gap-2">
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.recommended })}>{t('Rekomenduojami', 'Recommended')}</button>
          <button type="button" className="btn btn-dark" onClick={() => setRules({ sources: PRESETS.all })}>{t('Visi', 'All')} ({SOURCEBOOKS.length})</button>
        </div>
        <span className="pill pill-indigo num">{t('Įjungta', 'Enabled')}: {rules.sources.length}/{SOURCEBOOKS.length}</span>
      </div>

      <fieldset className="mb-5">
        <legend className="label mb-2">{t('Knygos', 'Books')}</legend>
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
        <legend className="label mb-2">{t('Taisyklės', 'Rules')}</legend>
        <div className="space-y-2">
          {TOGGLES.map(([k, label, hint]) => (
            <label key={k} className="setting-row text-sm">
              <input type="checkbox" className="mt-0.5" checked={rules[k]} onChange={(e) => setRules({ [k]: e.target.checked })} />
              <span className="min-w-0">
                <b className="block leading-snug">{tl(label)}</b>
                <span className="text-bark text-xs block mt-0.5">{tl(hint)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-bark mt-4">{t('Šioje versijoje išsamiai aprašyta PHB ir dalis XGtE, TCoE, VGM, MPMM bei DMG turinio; kitos knygos bus papildytos vėliau.', 'This version fully covers the PHB plus part of XGtE, TCoE, VGM, MPMM and DMG; other books will follow later.')}</p>
    </Modal>
  );
}

export function TopBar() {
  const view = useStore((s) => s.view);
  const goView = useViewNav();
  const [openRules, setOpenRules] = useState(false);

  return (
    <header className="top-bar hud-band">
      <div className="mx-auto max-w-[1680px] px-2.5 sm:px-4 h-[var(--topbar-h)] flex items-center gap-2 sm:gap-5 min-w-0">
        <button type="button" className="flex items-center gap-1.5 sm:gap-2 text-parchment shrink-0 min-h-[2.5rem] rounded-lg px-0.5 sm:px-1" onClick={() => goView('creator')} aria-label={t('Žemaitija 1398 — veikėjo kūrimas', 'Žemaitija 1398 — character creator')}>
          <Ornament name="saulute" size={26} className="text-flame drop-shadow-[0_0_6px_rgb(255_138_61/0.7)] shrink-0" />
          <span className="display text-base sm:text-xl tracking-wide leading-none whitespace-nowrap">Žemaitija 1398</span>
        </button>

        {view === 'creator' && <LegendMeter />}

        <nav className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0" aria-label={t('Pagrindinis meniu', 'Main menu')}>
          <button type="button" className="btn btn-hud max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem] max-sm:!px-2" aria-current={view === 'creator' ? 'page' : undefined} aria-label={t('Kūrimas', 'Create')} title={t('Veikėjo kūrimas', 'Character creation')} onClick={() => goView('creator')}>
            <Icon name="forge" size={18} /><span className="max-sm:hidden">{t('Kūrimas', 'Create')}</span>
          </button>
          <button type="button" className="btn btn-hud max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem] max-sm:!px-2" aria-current={view !== 'creator' ? 'page' : undefined} aria-label={t('Herojai', 'Heroes')} title={t('Mano veikėjai', 'My characters')} onClick={() => goView('gallery')}>
            <Icon name="hero" size={18} /><span className="max-sm:hidden">{t('Herojai', 'Heroes')}</span>
          </button>
          <button type="button" className="btn btn-hud icon-btn max-sm:!min-w-[2.5rem] max-sm:!min-h-[2.5rem]" aria-label={t('Nustatymai: šaltiniai ir taisyklės', 'Settings: sources and rules')} title={t('Nustatymai: šaltiniai ir taisyklės', 'Settings: sources and rules')} onClick={() => setOpenRules(true)}>
            <Icon name="settings" size={18} />
          </button>
          <LangSwitch />
        </nav>
      </div>
      {view === 'creator' && <MobileProgressLine />}
      <RulesModal open={openRules} onClose={() => setOpenRules(false)} />
    </header>
  );
}
