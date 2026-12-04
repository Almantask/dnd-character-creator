import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import type { Character } from '../../data/types';
import { compressPortrait } from '../../engine/portrait';
import { useStore } from '../../store/characterStore';
import { Icon, Ornament } from '../ui';

/**
 * Upload / replace / remove a saved character's portrait straight from the sheet.
 * `updatedAt` is left alone so the sheet's live play trackers (HP, slots) are not reset.
 */
export function usePortraitUpload(c: Character) {
  const replaceSaved = useStore((s) => s.replaceSaved);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = (portrait: string) => {
    const current = useStore.getState().saved.find((x) => x.id === c.id) ?? c;
    replaceSaved({ ...current, portrait });
  };
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Tai ne paveikslėlis.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      save(await compressPortrait(file));
    } catch {
      setError('Nepavyko nuskaityti paveikslėlio.');
    } finally {
      setBusy(false);
    }
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      hidden
      onChange={(e) => {
        void upload(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );
  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (e.dataTransfer.types.includes('Files')) e.preventDefault();
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      void upload(e.dataTransfer.files?.[0]);
    },
  };
  return { input, pick: () => inputRef.current?.click(), remove: () => save(''), busy, error, dropProps };
}

/** Page 2 portrait: uses the full column width and the picture's own proportions. */
export function SheetPortraitFrame({ c }: { c: Character }) {
  const { input, pick, remove, busy, error, dropProps } = usePortraitUpload(c);
  const [dragging, setDragging] = useState(false);
  const drag = {
    onDragOver: (e: DragEvent) => {
      dropProps.onDragOver(e);
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e: DragEvent) => {
      setDragging(false);
      dropProps.onDrop(e);
    },
  };
  const status: ReactNode = busy ? <span className="sheet-portrait-status">Įkeliama…</span> : null;

  return (
    <>
      {input}
      {c.portrait ? (
        <div className={`sheet-portrait-frame has-image ${dragging ? 'is-dragging' : ''}`} {...drag}>
          <img src={c.portrait} alt={`${c.name || 'Veikėjo'} portretas`} />
          {status}
          <div className="sheet-portrait-actions sheet-no-print">
            <button type="button" className="btn btn-hud !min-h-[2rem] !py-1 !px-2.5 !text-xs" onClick={pick} disabled={busy}>
              <Icon name="upload" size={14} /> Keisti
            </button>
            <button type="button" className="btn btn-hud !min-h-[2rem] !py-1 !px-2.5 !text-xs" onClick={remove} disabled={busy}>
              Pašalinti
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`sheet-portrait-frame sheet-portrait-empty ${dragging ? 'is-dragging' : ''}`}
          onClick={pick}
          disabled={busy}
          {...drag}
        >
          <span className="text-center sheet-muted p-6">
            <Ornament name="saulute" size={48} className="mx-auto mb-2 opacity-60" />
            <span className="ui text-xs block">Portretas neįkeltas</span>
            <span className="ui text-sm font-bold sheet-no-print mt-2 inline-flex items-center gap-1.5" style={{ color: 'var(--sh-accent)' }}>
              <Icon name="upload" size={16} /> Įkelti portretą
            </span>
            <span className="ui text-xs block sheet-no-print mt-1">arba nutempkite paveikslėlį čia</span>
          </span>
          {status}
        </button>
      )}
      {error && <p className="text-xs text-crimson mt-1 sheet-no-print" role="alert">{error}</p>}
    </>
  );
}
