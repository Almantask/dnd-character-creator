import { useEffect, useRef, useState } from 'react';
import { ActionBar } from './components/shell/ActionBar';
import { Drawer } from './components/shell/Drawer';
import { HeroPanel, HudStrip } from './components/shell/HeroPanel';
import { QuestLog } from './components/shell/QuestLog';
import { TopBar } from './components/shell/TopBar';
import { WorldBackdrop } from './components/shell/WorldBackdrop';
import { Gallery } from './components/sheet/Gallery';
import { SheetView } from './components/sheet/SheetView';
import { STEPS } from './components/steps/registry';
import { Step1Race } from './components/steps/Step1Race';
import { Step2Class } from './components/steps/Step2Class';
import { Step3Background } from './components/steps/Step3Background';
import { Step4Faith } from './components/steps/Step4Faith';
import { Step5Abilities } from './components/steps/Step5Abilities';
import { Step6Alignment } from './components/steps/Step6Alignment';
import { Step7Spells } from './components/steps/Step7Spells';
import { Step8Equipment } from './components/steps/Step8Equipment';
import { Step9Story } from './components/steps/Step9Story';
import { Step10Name } from './components/steps/Step10Name';
import { useStepProgress } from './hooks/useStepProgress';
import { useStore } from './store/characterStore';
import { t } from './i18n';

const COMPONENTS: Record<string, () => React.JSX.Element> = {
  race: Step1Race, class: Step2Class, background: Step3Background, faith: Step4Faith, abilities: Step5Abilities,
  alignment: Step6Alignment, spells: Step7Spells, equipment: Step8Equipment, story: Step9Story, name: Step10Name,
};

export default function App() {
  const hydrated = useStore((s) => s.hydrated);
  // Re-render the whole tree on LT/EN switch so every label helper picks up the new language.
  useStore((s) => s.lang);
  const view = useStore((s) => s.view);
  const step = useStore((s) => s.step);
  const { done, total } = useStepProgress();
  const mainRef = useRef<HTMLElement>(null);
  const [questOpen, setQuestOpen] = useState(false);
  const [heroOpen, setHeroOpen] = useState(false);
  const stepId = STEPS[step]?.id ?? 'race';
  const Current = COMPONENTS[stepId] ?? Step1Race;
  const creator = view === 'creator';

  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); }, [step, view]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  if (!hydrated) return <div className="min-h-dvh grid place-items-center text-linen display text-2xl">{t('Kraunama…', 'Loading…')}</div>;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">{t('Pereiti prie pagrindinio turinio', 'Skip to main content')}</a>
      <WorldBackdrop world={creator ? stepId : view} />
      <TopBar />

      <div className={`shell-body ${creator ? 'has-rails' : 'is-narrow'}`}>
        {creator && (
          <aside className="quest-rail rail" aria-label={t('Užduočių knyga', 'Quest log')}>
            <div className="vellum rail-leaf"><QuestLog /></div>
          </aside>
        )}

        <div className="min-w-0">
          {creator && <HudStrip className="xl:hidden mb-4" />}
          <main id="main-content" ref={mainRef} tabIndex={-1} className={`stage outline-none ${view === 'sheet' ? '' : 'vellum stage-leaf'}`}>
            {view !== 'sheet' && <span className="leaf-fern" aria-hidden="true" />}
            {creator ? <Current /> : view === 'gallery' ? <Gallery /> : <SheetView />}
          </main>
        </div>

        {creator && (
          <aside className="hero-rail rail" aria-label={t('Herojaus suvestinė', 'Hero summary')}>
            <div className="vellum rail-leaf"><HeroPanel /></div>
          </aside>
        )}
      </div>

      {creator && (
        <>
          <ActionBar onOpenQuest={() => setQuestOpen(true)} onOpenHero={() => setHeroOpen(true)} questOpen={questOpen} heroOpen={heroOpen} />
          <Drawer
            open={questOpen}
            onOpenChange={setQuestOpen}
            side="left"
            label={t('Užduočių knyga', 'Quest log')}
            aside={<span className="num text-sm font-semibold">{done}/{total}</span>}
          >
            <QuestLog hideHeading onNavigate={() => setQuestOpen(false)} />
          </Drawer>
          <Drawer open={heroOpen} onOpenChange={setHeroOpen} side="right" label={t('Herojaus suvestinė', 'Hero summary')}>
            <HeroPanel />
          </Drawer>
        </>
      )}
    </div>
  );
}
