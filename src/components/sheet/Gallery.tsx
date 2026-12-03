import { useState } from 'react';
import type { Character } from '../../data/types';
import { classLabel, raceLabel } from '../../engine/character';
import { downloadText, exportEnvelope } from '../../engine/importExport';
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
      <StepHeading title="Mano veikėjai" subtitle="Išsaugota tik šioje naršyklėje — atsarginei kopijai eksportuokite JSON.">
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary" onClick={() => { reset(); setView('creator'); }}>+ Naujas veikėjas</button>
          <button type="button" className="btn btn-dark" onClick={imp.open}>Importuoti JSON</button>
        </div>
      </StepHeading>
      {imp.ui}
      {saved.length === 0 && <p className="text-linen italic">Dar nėra išsaugotų veikėjų. Užbaikite vedlį ir paspauskite „Išsaugoti“.</p>}
      <ul className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(17rem, 1fr))' }}>
        {saved.map((c) => (
          <li key={c.id} className="ink-card p-4 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {c.portrait ? <img src={c.portrait} alt="" className="w-16 h-16 rounded border-2 border-ink-line object-cover" /> : <div className="w-16 h-16 rounded border-2 border-ink-line grid place-items-center"><Ornament name="perkunas" size={36} /></div>}
              <div>
                <div className="display text-xl leading-tight">{c.name || 'Bevardis'}</div>
                <div className="text-sm text-bark">{[raceLabel(c).split(' (')[0], classLabel(c).split(' (')[0]].filter(Boolean).join(' · ')}</div>
                <div className="text-xs text-bark">Atnaujinta {new Date(c.updatedAt).toLocaleDateString('lt-LT')}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-auto">
              <button type="button" className="btn btn-primary !min-h-0 !py-1" onClick={() => setView('sheet', c.id)}>Lapas</button>
              <button type="button" className="btn btn-dark !min-h-0 !py-1" onClick={() => editSaved(c.id)}>Redaguoti vedlyje</button>
              <button type="button" className="btn btn-dark !min-h-0 !py-1" onClick={() => duplicate(c.id)}>Kopijuoti</button>
              <button type="button" className="btn btn-dark !min-h-0 !py-1" onClick={() => downloadText(`${c.name || 'veikejas'}.character-data.v1.json`, JSON.stringify(exportEnvelope(c), null, 2))}>JSON</button>
              <button type="button" className="btn btn-ghost !min-h-0 !py-1 text-crimson" onClick={() => setToDelete(c)}>Ištrinti</button>
            </div>
          </li>
        ))}
      </ul>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Ištrinti veikėją?"
        footer={<>
          <button type="button" className="btn btn-dark" autoFocus onClick={() => setToDelete(null)}>Atšaukti</button>
          <button type="button" className="btn btn-primary !bg-crimson !text-parchment" onClick={() => { remove(toDelete!.id); setToDelete(null); }}>Ištrinti negrįžtamai</button>
        </>}>
        <p>„{toDelete?.name || 'Bevardis'}“ bus pašalintas iš šios naršyklės. To atšaukti negalima — jei norite, pirmiau eksportuokite JSON.</p>
      </Modal>
    </div>
  );
}
