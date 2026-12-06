import { useState } from 'react';
import type { Character } from '../../data/types';
import { downloadCharacterPdf, pdfFileName } from '../../engine/pdfActions';
import { downloadBlob, exportEnvelope } from '../../engine/importExport';
import { t } from '../../i18n';

/** Fills the official 5e sheet and downloads it; the PDF also carries the data for re-import. */
export function PdfExportButton({ c, className = 'btn btn-dark', label = `⬇ ${t('Eksportuoti PDF', 'Export PDF')}`, secretsToggle = false }: {
  c: Character;
  className?: string;
  label?: string;
  /** Offer to include the local-only secrets (hidden by default, as the questionnaire asks). */
  secretsToggle?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [includeSecrets, setIncludeSecrets] = useState(false);
  const [done, setDone] = useState('');
  const run = async () => {
    setBusy(true);
    setError('');
    setDone('');
    try {
      await downloadCharacterPdf(c, { includeSecrets });
      setDone(pdfFileName(c));
      window.setTimeout(() => setDone(''), 8000);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" className={className} onClick={() => void run()} disabled={busy} aria-busy={busy}>
        {busy ? <><span className="spinner" aria-hidden="true" /> {t('Ruošiamas PDF…', 'Preparing PDF…')}</> : label}
      </button>
      <span role="status" aria-live="polite" className="text-sm text-linen">
        {done && <>✓ {t('PDF atsisiųstas', 'PDF downloaded')}: <b>{done}</b> {t('(žr. atsisiuntimų aplanką)', '(see your downloads folder)')}</>}
      </span>
      {secretsToggle && c.story.secrets && (
        <label className="text-sm text-linen flex items-center gap-1">
          <input type="checkbox" checked={includeSecrets} onChange={(e) => setIncludeSecrets(e.target.checked)} />
          {t('su paslaptimis (tik sau)', 'with secrets (for yourself only)')}
        </label>
      )}
      {error && <span role="alert" className="text-sm text-crimson">{t('PDF nepavyko', 'PDF failed')}: {error}</span>}
    </span>
  );
}

/** Plain JSON backup (re-importable from the gallery), for players who want a file besides the PDF. */
export function JsonBackupButton({ c, className = 'btn btn-hud' }: { c: Character; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      title={t('Atsarginė veikėjo kopija JSON formatu (galima importuoti)', 'Character backup as JSON (can be imported)')}
      onClick={() => {
        const backup = { ...c, story: { ...c.story, secrets: '' } };
        downloadBlob(pdfFileName(c).replace(/\.pdf$/, '.json'), new Blob([JSON.stringify(exportEnvelope(backup), null, 2)], { type: 'application/json' }));
      }}
    >
      {t('JSON kopija', 'JSON backup')}
    </button>
  );
}
