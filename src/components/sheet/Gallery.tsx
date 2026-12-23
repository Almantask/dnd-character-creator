import { useState } from 'react';
import type { Character } from '../../data/types';
import { classLabel, raceLabel } from '../../engine/character';
import { PdfExportButton } from './PdfExportButton';
import { useStore } from '../../store/characterStore';
import { useImport } from '../layout/TimberHeader';
import { Art, Icon, Modal, Ornament, StepHeading } from '../ui';
import { t } from '../../i18n';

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
      <StepHeading scene="name" title={t('Mano veikėjai', 'My characters')} subtitle={t('Veikėjai saugomi tik šioje naršyklėje. Atsarginę kopiją pasidarykite eksportuodami PDF — jį vėliau galima vėl importuoti.', 'Characters are stored only in this browser. Make a backup by exporting a PDF — you can import it again later.')}>
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary" onClick={() => { reset(); setView('creator'); }}>+ {t('Naujas veikėjas', 'New character')}</button>
          <button type="button" className="btn btn-dark" onClick={imp.open} disabled={imp.busy}>{imp.busy ? t('Skaitoma…', 'Reading…') : t('Importuoti PDF', 'Import PDF')}</button>
        </div>
      </StepHeading>
      {imp.ui}
      {saved.length === 0 && (
        <div className="ink-card p-6 sm:p-9 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full border-2 border-ink-line bg-linen grid place-items-center text-moss">
            <Ornament name="saulute" size={36} />
          </div>
          <div className="space-y-1">
            <h2 className="display text-xl">{t('Herojų salė dar tuščia', 'The hall of heroes is still empty')}</h2>
            <p className="text-sm text-bark">{t('Sukurkite pirmąjį Žemaitijos 1398 veikėją arba importuokite anksčiau išsaugotą PDF lapą.', 'Create your first Samogitia 1398 character or import a previously saved PDF sheet.')}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button type="button" className="btn btn-primary" onClick={() => { reset(); setView('creator'); }}>+ {t('Kurti pirmą veikėją', 'Create your first character')}</button>
            <button type="button" className="btn btn-hud" onClick={imp.open} disabled={imp.busy}>{imp.busy ? t('Skaitoma…', 'Reading…') : t('Importuoti PDF', 'Import PDF')}</button>
          </div>
        </div>
      )}
      <ul className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(18rem, 1fr))' }}>
        {saved.map((c) => (
          <li key={c.id} className="ink-card p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              {c.portrait ? (
                <img src={c.portrait} alt="" className="w-16 h-16 rounded-full border-2 border-ink-line object-cover shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-full border-2 border-ink-line bg-linen text-moss grid place-items-center shrink-0" aria-hidden="true">
                  {c.classId ? <Art kind="class" id={c.classId} className="w-13 h-13" /> : <Ornament name="perkunas" size={34} />}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <div className="display text-xl leading-tight truncate min-w-0 flex-1">{c.name || t('Bevardis', 'Nameless')}</div>
                  <button type="button" className="btn btn-ghost icon-btn !min-h-[2rem] !py-1 !px-1.5 shrink-0" onClick={() => duplicate(c.id)} aria-label={t('Kopijuoti', 'Duplicate')} title={t('Kopijuoti', 'Duplicate')}><Icon name="copy" size={16} /></button>
                  <button type="button" className="btn btn-ghost icon-btn !min-h-[2rem] !py-1 !px-1.5 shrink-0 text-crimson" onClick={() => setToDelete(c)} aria-label={t('Ištrinti', 'Delete')} title={t('Ištrinti', 'Delete')}><Icon name="trash" size={16} /></button>
                </div>
                <div className="text-sm text-bark truncate">{[raceLabel(c).split(' (')[0], classLabel(c).split(' (')[0]].filter(Boolean).join(' · ')}</div>
                <div className="text-xs text-bark mt-0.5 num">{t('Atnaujinta', 'Updated')} {new Date(c.updatedAt).toLocaleDateString(t('lt-LT', 'en-GB'))}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-auto pt-1 border-t border-ink-line/15">
              <button type="button" className="btn btn-primary !min-h-[2.25rem] !py-1" onClick={() => setView('sheet', c.id)}>{t('Lapas', 'Sheet')}</button>
              <button type="button" className="btn btn-dark !min-h-[2.25rem] !py-1" onClick={() => editSaved(c.id)}>{t('Redaguoti', 'Edit')}</button>
              <PdfExportButton c={c} className="btn btn-dark !min-h-[2.25rem] !py-1" label="PDF" />
            </div>
          </li>
        ))}
      </ul>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title={t('Ištrinti veikėją?', 'Delete character?')}
        footer={<>
          <button type="button" className="btn btn-dark" autoFocus onClick={() => setToDelete(null)}>{t('Atšaukti', 'Cancel')}</button>
          <button type="button" className="btn btn-danger" onClick={() => { if (toDelete) remove(toDelete.id); setToDelete(null); }}>{t('Ištrinti negrįžtamai', 'Delete permanently')}</button>
        </>}>
        <div className="space-y-3">
          <p role="alert" className="flex items-start gap-2 rounded-md border border-crimson/50 bg-crimson/10 px-3 py-2 font-semibold text-crimson">
            <span aria-hidden="true">⚠</span>
            <span>{t('Šis veiksmas neatšaukiamas.', 'This action cannot be undone.')}</span>
          </p>
          <p>{t(`„${toDelete?.name || 'Bevardis'}“ bus visam laikui pašalintas iš šios naršyklės. Jei norite veikėją išsaugoti, pirma eksportuokite PDF.`, `“${toDelete?.name || 'Nameless'}” will be permanently removed from this browser. Export a PDF first if you want to keep the character.`)}</p>
        </div>
      </Modal>
    </div>
  );
}
