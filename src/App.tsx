import { useEffect, useRef } from 'react';
import { BottomStepper } from './components/layout/BottomStepper';
import { LiveStatsBar } from './components/layout/LiveStatsBar';
import { TimberHeader } from './components/layout/TimberHeader';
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
import { useStore } from './store/characterStore';

const COMPONENTS: Record<string, () => React.JSX.Element> = {
  race: Step1Race, class: Step2Class, background: Step3Background, faith: Step4Faith, abilities: Step5Abilities,
  alignment: Step6Alignment, spells: Step7Spells, equipment: Step8Equipment, story: Step9Story, name: Step10Name,
};

export default function App() {
  const hydrated = useStore((s) => s.hydrated);
  const view = useStore((s) => s.view);
  const step = useStore((s) => s.step);
  const mainRef = useRef<HTMLElement>(null);
  const Current = COMPONENTS[STEPS[step]?.id ?? 'race'] ?? Step1Race;

  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); }, [step, view]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  if (!hydrated) return <div className="min-h-dvh grid place-items-center text-linen display text-2xl">Kraunama…</div>;

  return (
    <div className="min-h-dvh flex flex-col">
      <TimberHeader />
      {view === 'creator' && <div className="max-w-7xl w-full mx-auto px-4 pt-3"><LiveStatsBar /></div>}
      <main ref={mainRef} tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 py-5 outline-none">
        {view === 'creator' ? <Current /> : view === 'gallery' ? <Gallery /> : <SheetView />}
      </main>
      {view === 'creator' && <BottomStepper />}
    </div>
  );
}
