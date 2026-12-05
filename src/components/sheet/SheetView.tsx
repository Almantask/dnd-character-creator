import { useMemo, useRef, useState } from 'react';
import { derive } from '../../engine/calculator';
import { canLevelUp, MAX_LEVEL } from '../../engine/levelUp';
import { useStore } from '../../store/characterStore';
import { AbilityCharacterProvider } from '../abilities/AbilityCard';
import { HudPanel } from '../ui';
import { DiceRollProvider } from './DiceRollLog';
import { LevelUpDialog } from './LevelUpDialog';
import { PdfExportButton } from './PdfExportButton';
import { SheetDetailsPage } from './SheetDetailsPage';
import { SheetMainPage } from './SheetMainPage';
import { SheetSpellsPage } from './SheetSpellsPage';
import { StatTipProvider } from './StatTip';
import { t } from '../../i18n';

type SheetPage = 'all' | 'main' | 'details' | 'spells';

export function SheetView() {
  const sheetId = useStore((s) => s.sheetId);
  const c = useStore((s) => s.saved.find((x) => x.id === s.sheetId));
  const editSaved = useStore((s) => s.editSaved);
  const setView = useStore((s) => s.setView);
  const lang = useStore((s) => s.lang);
  const d = useMemo(() => (c ? derive(c) : null), [c, lang]);
  const [page, setPage] = useState<SheetPage>('all');
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const spellsRef = useRef<HTMLDivElement>(null);

  if (!c || !d) {
    return (
      <p className="text-linen">
        {t('Veikėjas nerastas', 'Character not found')} ({sheetId}).{' '}
        <button type="button" className="underline" onClick={() => setView('gallery')}>{t('Grįžti', 'Back')}</button>
      </p>
    );
  }

  const hasSpells = !!(d.casting || d.castsSpells);
  const activePage: SheetPage = page === 'spells' && !hasSpells ? 'all' : page;
  const resetKey = `${c.id}-${c.updatedAt}`;

  const openSpells = () => {
    if (activePage === 'all') {
      spellsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setPage('spells');
    }
  };

  const tabs: [SheetPage, string][] = [
    ['all', t('Visi lapai', 'All pages')],
    ['main', t('1. Pagrindinis', '1. Main')],
    ['details', t('2. Istorija', '2. Story')],
    ...(hasSpells ? ([['spells', t('3. Burtai', '3. Spells')]] as [SheetPage, string][]) : []),
  ];

  return (
    <AbilityCharacterProvider d={d} level={c.level}>
      <StatTipProvider>
        <DiceRollProvider>
          <div className="space-y-4">
        {/* ---------- HUD Toolbar (hidden when printing) ---------- */}
        <HudPanel as="div" className="sheet-toolbar">
          <div className="sheet-toolbar-row">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-hud" onClick={() => setView('gallery')}>
                ← {t('Mano veikėjai', 'My characters')}
              </button>
              <div className="sheet-page-tabs" role="tablist" aria-label={t('Veikėjo lapo puslapiai', 'Character sheet pages')}>
                {tabs.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activePage === id}
                    aria-pressed={activePage === id}
                    className="btn btn-hud !min-h-[2rem] !py-1 !px-2.5 !text-xs"
                    onClick={() => setPage(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setLevelUpOpen(true)}
                disabled={!canLevelUp(c)}
                title={c.level >= MAX_LEVEL ? t(`Pasiektas didžiausias ${MAX_LEVEL} lygis`, `Maximum level ${MAX_LEVEL} reached`) : t(`Kelti į ${c.level + 1} lygį`, `Level up to ${c.level + 1}`)}
              >
                ⬆ {t('Kelti lygį', 'Level up')} ({c.level} → {Math.min(MAX_LEVEL, c.level + 1)})
              </button>
              <button type="button" className="btn btn-hud" onClick={() => editSaved(c.id)}>
                {t('Redaguoti vedlyje', 'Edit in wizard')}
              </button>
              <PdfExportButton c={c} secretsToggle />
              <button type="button" className="btn btn-hud" onClick={() => window.print()}>
                {t('Spausdinti', 'Print')}
              </button>
            </div>
          </div>
        </HudPanel>
        <LevelUpDialog c={c} open={levelUpOpen} onClose={() => setLevelUpOpen(false)} />

        {/* ---------- Rules warnings (armor prof, encumbrance, etc.) ---------- */}
        {d.warnings.length > 0 && (
          <div role="status" className="ink-card !border-crimson p-3 text-sm sheet-no-print">
            <div className="ui text-xs font-bold uppercase tracking-wider text-crimson mb-1">{t('Įspėjimai', 'Warnings')}</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {d.warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        )}

        {/* ---------- Standard 5e Character Sheet Pages (kept mounted via `hidden` so live play trackers persist) ---------- */}
        <div className="sheet-scope flex flex-col gap-6">
          <div hidden={activePage !== 'all' && activePage !== 'main'}>
            <SheetMainPage key={resetKey} c={c} d={d} onOpenSpells={hasSpells ? openSpells : undefined} />
          </div>

          <div hidden={activePage !== 'all' && activePage !== 'details'}>
            <SheetDetailsPage c={c} />
          </div>

          {hasSpells && (
            <div ref={spellsRef} hidden={activePage !== 'all' && activePage !== 'spells'}>
              <SheetSpellsPage key={resetKey} c={c} d={d} />
            </div>
          )}
        </div>
      </div>
        </DiceRollProvider>
      </StatTipProvider>
    </AbilityCharacterProvider>
  );
}
