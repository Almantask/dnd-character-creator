/** Versioned, Zod-validated character envelope (`character-data.v1.json`), embedded in every exported PDF. */
import { z } from 'zod';
import type { Character } from '../data/types';
import { newCharacter } from './character';
import { t } from '../i18n';

export const APP_ID = 'zemaiciai-1398-creator';

const ability = z.enum(['str', 'dex', 'con', 'int', 'wis', 'cha']);
const scores = z.record(ability, z.number().int().min(1).max(30));

const characterSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string(),
  raceId: z.string(),
  classId: z.string(),
  level: z.number().int().min(1).max(20),
  backgroundId: z.string(),
  baseScores: scores,
  choices: z.record(z.string(), z.array(z.string())),
  inventory: z.array(z.object({ uid: z.string(), qty: z.number(), equipped: z.boolean() }).loose()),
  story: z.object({ hooks: z.array(z.string()) }).loose(),
}).loose();

const envelopeSchema = z.object({
  schemaVersion: z.number().int(),
  app: z.literal(APP_ID),
  exportedAt: z.string(),
  character: z.unknown(),
});

export function exportEnvelope(c: Character) {
  return { schemaVersion: 1, exportedAt: new Date().toISOString(), app: APP_ID, character: c };
}

/** Bring older/partial payloads up to the current shape before validation. */
function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  const base = newCharacter();
  const merged = { ...base, ...raw } as Record<string, unknown>;
  merged.story = { ...base.story, ...((raw.story as object) ?? {}) };
  merged.customBackground = { ...base.customBackground, ...((raw.customBackground as object) ?? {}) };
  merged.coins = { ...base.coins, ...((raw.coins as object) ?? {}) };
  return merged;
}

export function parseImport(text: string): { ok: true; character: Character } | { ok: false; error: string } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: t('Failas nėra tinkamas JSON.', 'The file is not valid JSON.') };
  }
  const env = envelopeSchema.safeParse(json);
  const payload = env.success ? env.data.character : json;
  if (!payload || typeof payload !== 'object') return { ok: false, error: t('Nerasta veikėjo duomenų.', 'No character data found.') };
  const parsed = characterSchema.safeParse(migrate(payload as Record<string, unknown>));
  if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') };
  return { ok: true, character: parsed.data as unknown as Character };
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
