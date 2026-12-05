import glossary from '../../data/glossary-lt.json';
import { CLASS_BY_ID } from '../../data/classes';
import type { Alignment, Character } from '../../data/types';
import { derive, type Derived } from '../../engine/calculator';
import { backgroundLabel, deityLabel } from '../../engine/character';
import { findDuplicates } from '../../engine/proficiencies';
import { validateSpells } from '../../engine/spellcasting';
import { RACE_BY_ID } from '../../data/races';
import { tl } from '../../i18n';

export interface StepDef {
  id: string;
  title: string;
  short: string;
  visible: (c: Character, d: Derived) => boolean;
  /** Missing items; empty = complete. */
  missing: (c: Character, d: Derived) => string[];
  summary: (c: Character, d: Derived) => string;
}

const pendingMissing = (d: Derived, origins: string[]) =>
  d.agg.pending.filter((p) => origins.includes(p.origin) && p.selected.length < p.effect.count).map((p) => `${p.source}: pasirinkite (${p.selected.length}/${p.effect.count})`);

export const STEPS: StepDef[] = [
  {
    id: 'race', title: 'Kraštas ir rasė', short: 'Rasė', visible: () => true,
    missing: (c, d) => [...(c.homeland ? [] : ['Pasirinkite kraštą']), ...pendingMissing(d, ['race'])],
    summary: (c) => tl(RACE_BY_ID[c.raceId]?.name),
  },
  {
    id: 'class', title: 'Klasė ir lygis', short: 'Klasė', visible: () => true,
    missing: (c, d) => {
      const cls = CLASS_BY_ID[c.classId];
      if (!cls) return ['Pasirinkite klasę'];
      return [...(c.level >= cls.subclassLevel && !c.subclassByClass[cls.id] ? [`Pasirinkite ${tl(cls.subclassLabel)}`] : []), ...pendingMissing(d, ['class', 'subclass'])];
    },
    summary: (c) => (CLASS_BY_ID[c.classId] ? `${tl(CLASS_BY_ID[c.classId].name)} ${c.level}` : ''),
  },
  {
    id: 'background', title: 'Kilmė ir kalbos', short: 'Kilmė', visible: () => true,
    missing: (c, d) => [
      ...(c.backgroundId ? [] : ['Pasirinkite kilmę']),
      ...pendingMissing(d, ['background']),
      ...findDuplicates(d.agg, c).filter((x) => !x.replacement).map((x) => `Pakeiskite pasikartojantį: ${x.id}`),
      ...(c.languages.length < d.agg.languageSlots ? [`Kalbos: ${c.languages.length}/${d.agg.languageSlots}`] : []),
    ],
    summary: (c) => backgroundLabel(c),
  },
  { id: 'faith', title: 'Tikėjimas', short: 'Tikėjimas', visible: () => true, missing: (c) => (c.deitySlug ? [] : ['Pasirinkite tikėjimą']), summary: (c) => deityLabel(c) },
  {
    id: 'abilities', title: 'Savybės ir talentai', short: 'Savybės', visible: () => true,
    missing: (c, d) => [
      ...(c.abilityMethod === 'standardArray' || c.abilityMethod === 'roll' ? ((c.choices['scores:assign'] ?? []).length < 6 ? ['Priskirkite visas 6 reikšmes'] : []) : []),
      ...d.agg.featSlots.filter((s) => !c.feats.some((f) => f.slotId === s.id) && (c.asiPicks[s.id]?.length ?? 0) < 2).map((s) => `${s.source}: pasirinkite`),
      ...pendingMissing(d, ['feat']),
    ],
    summary: (_c, d) => `${d.hpMax} GT`,
  },
  {
    id: 'alignment', title: 'Pasaulėžiūra', short: 'Pasaulėžiūra', visible: () => true,
    missing: (c) => (c.alignment ? [] : ['Pasirinkite pasaulėžiūrą']),
    summary: (c) => (c.alignment ? tl(glossary.alignments[c.alignment as Alignment]) : ''),
  },
  {
    id: 'spells', title: 'Burtai', short: 'Burtai', visible: (_c, d) => d.castsSpells,
    missing: (c, d) => {
      if (!d.casting) return [];
      const v = validateSpells(c, d.casting);
      return v.ok ? [] : ['Užbaikite burtų pasirinkimą'];
    },
    summary: (c, d) => (d.casting ? `${Object.values(c.spellsByClass[d.casting.classId] ?? {}).flat().length} burtai` : 'Bonusiniai'),
  },
  {
    id: 'equipment', title: 'Įranga ir monetos', short: 'Įranga', visible: () => true,
    missing: (c) => (c.inventory.length === 0 && c.coins.gp + c.coins.sp + c.coins.cp === 0 ? ['Pasirinkite įrangą arba auksinų'] : []),
    summary: (c) => `${c.inventory.length} daikt.`,
  },
  {
    id: 'story', title: '1398 istorija', short: 'Istorija', visible: () => true,
    missing: (c) => c.story.hooks.map((h, i) => (h.trim() ? '' : `${i + 1} kabliukas`)).filter(Boolean),
    summary: (c) => `${c.story.hooks.filter((h) => h.trim()).length}/7`,
  },
  { id: 'name', title: 'Vardas ir eksportas', short: 'Vardas', visible: () => true, missing: (c) => (c.name.trim() ? [] : ['Įrašykite vardą']), summary: (c) => c.name },
];

/** What still needs picking after a change (e.g. level-up): new "missing" items per creator step. */
export function newRequirements(before: Character, after: Character) {
  const db = derive(before);
  const da = derive(after);
  return STEPS.map((s, index) => {
    if (!s.visible(after, da)) return null;
    const old = new Set(s.visible(before, db) ? s.missing(before, db) : []);
    const items = s.missing(after, da).filter((m) => !old.has(m));
    return items.length ? { index, title: s.title, items } : null;
  }).filter((x): x is { index: number; title: string; items: string[] } => x !== null);
}

/**
 * Step indices to traverse with Back/Next.
 * During level-up, only steps that were flagged or gained new requirements are visited,
 * so unchanged steps are skipped and the final required step offers Save directly.
 */
export function navigableSteps(
  draft: Character,
  d: Derived,
  levelUpSteps: number[] | null,
  levelUpBaseline: Character | null,
): number[] {
  const visible = STEPS.map((s, i) => ({ s, i })).filter(({ s }) => s.visible(draft, d)).map(({ i }) => i);
  if (!levelUpSteps) return visible;
  const keep = new Set(levelUpSteps);
  if (levelUpBaseline) {
    for (const req of newRequirements(levelUpBaseline, draft)) keep.add(req.index);
  }
  const filtered = visible.filter((i) => keep.has(i));
  return filtered.length > 0 ? filtered : visible;
}
