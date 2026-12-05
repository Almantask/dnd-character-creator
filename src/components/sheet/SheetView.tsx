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
        Veikėjas nerastas ({sheetId}).{' '}
        <button type="button" className="underline" onClick={() => setView('gallery')}>Grįžti</button>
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
    ['all', 'Visi lapai'],
    ['main', '1. Pagrindinis'],
    ['details', '2. Istorija'],
    ...(hasSpells ? ([['spells', '3. Burtai']] as [SheetPage, string][]) : []),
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
                ← Mano veikėjai
              </button>
              <div className="sheet-page-tabs" role="tablist" aria-label="Veikėjo lapo puslapiai">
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
                title={c.level >= MAX_LEVEL ? `Pasiektas didžiausias ${MAX_LEVEL} lygis` : `Kelti į ${c.level + 1} lygį`}
              >
                ⬆ Kelti lygį ({c.level} → {Math.min(MAX_LEVEL, c.level + 1)})
              </button>
              <button type="button" className="btn btn-hud" onClick={() => editSaved(c.id)}>
                Redaguoti vedlyje
              </button>
              <PdfExportButton c={c} secretsToggle />
              <button type="button" className="btn btn-hud" onClick={() => window.print()}>
                Spausdinti
              </button>
            </div>
          </div>
        </HudPanel>
        <LevelUpDialog c={c} open={levelUpOpen} onClose={() => setLevelUpOpen(false)} />

        {/* ---------- Rules warnings (armor prof, encumbrance, etc.) ---------- */}
        {d.warnings.length > 0 && (
          <div role="status" className="ink-card !border-crimson p-3 text-sm sheet-no-print">
            <div className="ui text-xs font-bold uppercase tracking-wider text-crimson mb-1">Įspėjimai</div>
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
