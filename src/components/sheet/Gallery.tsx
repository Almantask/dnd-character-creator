import { useState } from 'react';
import type { Character } from '../../data/types';
import { classLabel, raceLabel } from '../../engine/character';
import { PdfExportButton } from './PdfExportButton';
import { useStore } from '../../store/characterStore';
import { useImport } from '../layout/TimberHeader';
import { Modal, Ornament, StepHeading } from '../ui';

export function Gallery() {
  const saved = useStore((s) => s.saved);
  const setView = useStore((s) => s.setView);
  const editSaved = useStore((s) => s.editSaved);
  const duplicate = useStore((s) => s.duplicate);
  const remove = useStore((s) => s.remove);
  const reset = useStore((s) => s.reset);
  const [toDelete, setToDelete] = useState<Character | null>(null);
  const imp = useImport();

  return (
    <div className="space-y-5">
      <StepHeading title="Mano veikėjai" subtitle="Veikėjai saugomi tik šioje naršyklėje. Atsarginę kopiją pasidarykite eksportuodami PDF — jį vėliau galima vėl importuoti.">
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary" onClick={() => { reset(); setView('creator'); }}>+ Naujas veikėjas</button>
          <button type="button" className="btn btn-dark" onClick={imp.open} disabled={imp.busy}>{imp.busy ? 'Skaitoma…' : 'Importuoti PDF'}</button>
        </div>
      </StepHeading>
      {imp.ui}
      {saved.length === 0 && (
        <div className="hud-panel p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full border border-gold/60 bg-oak/80 grid place-items-center text-gold-bright">
            <Ornament name="saulute" size={36} />
          </div>
          <div className="space-y-1">
            <h2 className="display text-xl text-parchment">Herojų salė dar tuščia</h2>
            <p className="text-sm text-scroll">Sukurkite pirmąjį Žemaitijos 1398 veikėją arba importuokite anksčiau išsaugotą PDF lapą.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button type="button" className="btn btn-primary" onClick={() => { reset(); setView('creator'); }}>+ Kurti pirmą veikėją</button>
            <button type="button" className="btn btn-hud" onClick={imp.open} disabled={imp.busy}>{imp.busy ? 'Skaitoma…' : 'Importuoti PDF'}</button>
          </div>
        </div>
      )}
      <ul className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(18rem, 1fr))' }}>
        {saved.map((c) => (
          <li key={c.id} className="ink-card p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              {c.portrait ? (
                <img src={c.portrait} alt="" className="w-16 h-16 rounded-lg border-2 border-ink-line object-cover shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-lg border-2 border-ink-line bg-scroll grid place-items-center shrink-0" aria-hidden="true">
                  <Ornament name="perkunas" size={34} />
                </div>
              )}
              <div className="min-w-0">
                <div className="display text-xl leading-tight truncate">{c.name || 'Bevardis'}</div>
                <div className="text-sm text-bark truncate">{[raceLabel(c).split(' (')[0], classLabel(c).split(' (')[0]].filter(Boolean).join(' · ')}</div>
                <div className="text-xs text-bark mt-0.5 num">Atnaujinta {new Date(c.updatedAt).toLocaleDateString('lt-LT')}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-auto pt-1 border-t border-ink-line/15">
              <button type="button" className="btn btn-primary !min-h-[2.25rem] !py-1" onClick={() => setView('sheet', c.id)}>Lapas</button>
              <button type="button" className="btn btn-dark !min-h-[2.25rem] !py-1" onClick={() => editSaved(c.id)}>Redaguoti</button>
              <button type="button" className="btn btn-dark !min-h-[2.25rem] !py-1" onClick={() => duplicate(c.id)}>Kopijuoti</button>
              <PdfExportButton c={c} className="btn btn-dark !min-h-[2.25rem] !py-1" label="PDF" />
              <button type="button" className="btn btn-ghost !min-h-[2.25rem] !py-1 text-crimson" onClick={() => setToDelete(c)}>Ištrinti</button>
            </div>
          </li>
        ))}
      </ul>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Ištrinti veikėją?"
        footer={<>
          <button type="button" className="btn btn-dark" autoFocus onClick={() => setToDelete(null)}>Atšaukti</button>
          <button type="button" className="btn btn-primary !bg-crimson !text-parchment" onClick={() => { remove(toDelete!.id); setToDelete(null); }}>Ištrinti negrįžtamai</button>
        </>}>
        <p>„{toDelete?.name || 'Bevardis'}“ bus pašalintas iš šios naršyklės. Šio veiksmo atšaukti negalėsite — jei norite veikėją išsaugoti, pirma eksportuokite PDF.</p>
      </Modal>
    </div>
  );
}
