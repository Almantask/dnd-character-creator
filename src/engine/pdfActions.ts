/**
 * Browser side of PDF export/import. pdf-lib, the sheet template and the font are loaded only
 * when the player actually exports or imports, so they stay out of the main bundle.
 */
import templateUrl from '../assets/pdf/5e-character-sheet.pdf?url';
import fontUrl from '../assets/pdf/Inter-Regular.ttf?url';
import type { Character } from '../data/types';
import { downloadBlob, parseImport } from './importExport';
import type { ExportOptions, ImportResult } from './pdfSheet';
import { t } from '../i18n';

async function fetchBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(t(`Nepavyko įkelti ${url} (${res.status}).`, `Could not load ${url} (${res.status}).`));
  return new Uint8Array(await res.arrayBuffer());
}

export const pdfFileName = (c: Character) => `${(c.name || 'veikejas').replace(/[\\/:*?"<>|]+/g, '').trim() || 'veikejas'}.pdf`;

/** PDF images must be PNG or JPEG; re-encode anything else (Step 9 stores WebP). */
async function portraitAsJpeg(dataUrl: string): Promise<string | undefined> {
  if (!dataUrl || /^data:image\/(png|jpe?g);/.test(dataUrl)) return undefined;
  try {
    const img = await createImageBitmap(await (await fetch(dataUrl)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return undefined;
  }
}

export async function downloadCharacterPdf(c: Character, opts: ExportOptions = {}): Promise<void> {
  const [{ fillCharacterSheet }, template, font, portraitImage] = await Promise.all([
    import('./pdfSheet'), fetchBytes(templateUrl), fetchBytes(fontUrl), portraitAsJpeg(c.portrait),
  ]);
  const bytes = await fillCharacterSheet(template, font, c, { ...opts, portraitImage });
  downloadBlob(pdfFileName(c), new Blob([bytes as BlobPart], { type: 'application/pdf' }));
}

/** PDF (this app's export or any filled 5e sheet); older .json backups are still accepted. */
export async function readCharacterFile(file: File): Promise<ImportResult> {
  if (/\.json$/i.test(file.name) || file.type === 'application/json') {
    const r = parseImport(await file.text());
    return r.ok ? { ok: true, character: r.character, source: 'embedded', notes: [] } : r;
  }
  const { readCharacterSheet } = await import('./pdfSheet');
  return readCharacterSheet(new Uint8Array(await file.arrayBuffer()));
}
