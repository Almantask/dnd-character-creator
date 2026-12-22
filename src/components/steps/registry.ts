import glossary from '../../data/glossary-lt.json';
import { CLASS_BY_ID } from '../../data/classes';
import type { Alignment, Character } from '../../data/types';
import { derive, type Derived } from '../../engine/calculator';
import { backgroundLabel, deityLabel } from '../../engine/character';
import { findDuplicates } from '../../engine/proficiencies';
import { validateSpells } from '../../engine/spellcasting';
import { RACE_BY_ID } from '../../data/races';
import { parseStoryTraits, TRAIT_LIMIT, traitConfigForHook } from '../../data/storyTraits';
import { tl, t } from '../../i18n';

/** A proficiency id ("insight", "smithsTools") as its name in the active language. */
const proficiencyName = (kind: string, id: string): string => {
  const table = kind === 'skill' ? glossary.skills : kind === 'tool' ? glossary.tools : undefined;
  const label = (table as Record<string, { lt: string; en: string }> | undefined)?.[id];
  return label ? tl(label) : id;
};

export interface StepDef {
  id: string;
  title: string;
  short: string;
  visible: (c: Character, d: Derived) => boolean;
  /** Missing items; empty = complete. */
  missing: (c: Character, d: Derived) => string[];
  summary: (c: Character, d: Derived) => string;
}

/** 0-based story hook indices that are optional backstory hints (3: "Klausimas apie dievus"). */
export const OPTIONAL_STORY_HOOKS = new Set([2]);

const pendingMissing = (d: Derived, origins: string[]) =>
  d.agg.pending.filter((p) => origins.includes(p.origin) && p.selected.length < p.effect.count).map((p) => `${p.source}: ${t('pasirinkite', 'choose')} (${p.selected.length}/${p.effect.count})`);

export const STEPS: StepDef[] = [
  {
    id: 'race', get title() { return t('Kraštas ir rasė', 'Homeland & Race'); }, get short() { return t('Rasė', 'Race'); }, visible: () => true,
    missing: (c, d) => [...(c.homeland ? [] : [t('Pasirinkite kraštą', 'Choose a homeland')]), ...pendingMissing(d, ['race'])],
    summary: (c) => tl(RACE_BY_ID[c.raceId]?.name),
  },
  {
    id: 'class', get title() { return t('Klasė ir lygis', 'Class & Level'); }, get short() { return t('Klasė', 'Class'); }, visible: () => true,
    missing: (c, d) => {
      const cls = CLASS_BY_ID[c.classId];
      if (!cls) return [t('Pasirinkite klasę', 'Choose a class')];
      return [...(c.level >= cls.subclassLevel && !c.subclassByClass[cls.id] ? [`${t('Pasirinkite', 'Choose')} ${tl(cls.subclassLabel)}`] : []), ...pendingMissing(d, ['class', 'subclass'])];
    },
    summary: (c) => (CLASS_BY_ID[c.classId] ? `${tl(CLASS_BY_ID[c.classId].name)} ${c.level}` : ''),
  },
  {
    id: 'background', get title() { return t('Kilmė ir kalbos', 'Background & Languages'); }, get short() { return t('Kilmė', 'Background'); }, visible: () => true,
    missing: (c, d) => [
      ...(c.backgroundId ? [] : [t('Pasirinkite kilmę', 'Choose a background')]),
      ...pendingMissing(d, ['background']),
      ...findDuplicates(d.agg, c).filter((x) => !x.replacement).map((x) => `${t('Pakeiskite pasikartojantį įgūdį', 'Replace duplicate proficiency')}: ${proficiencyName(x.kind, x.id)}`),
      ...(c.languages.length < d.agg.languageSlots ? [`${t('Kalbos', 'Languages')}: ${c.languages.length}/${d.agg.languageSlots}`] : []),
    ],
    summary: (c) => backgroundLabel(c),
  },
  { id: 'faith', get title() { return t('Tikėjimas', 'Faith'); }, get short() { return t('Tikėjimas', 'Faith'); }, visible: () => true, missing: (c) => (c.deitySlug ? [] : [t('Pasirinkite tikėjimą', 'Choose a faith')]), summary: (c) => deityLabel(c) },
  {
    id: 'abilities', get title() { return t('Savybės ir talentai', 'Abilities & Feats'); }, get short() { return t('Savybės', 'Abilities'); }, visible: () => true,
    missing: (c, d) => [
      ...(c.abilityMethod === 'standardArray' || c.abilityMethod === 'roll' ? ((c.choices['scores:assign'] ?? []).length < 6 ? [t('Priskirkite visas 6 reikšmes', 'Assign all 6 scores')] : []) : []),
      ...d.agg.featSlots.filter((s) => !c.feats.some((f) => f.slotId === s.id) && (c.asiPicks[s.id]?.length ?? 0) < 2).map((s) => `${s.source}: ${t('pasirinkite', 'choose')}`),
      ...pendingMissing(d, ['feat']),
    ],
    summary: (_c, d) => `${d.hpMax} ${t('GT', 'HP')}`,
  },
  {
    id: 'alignment', get title() { return t('Pasaulėžiūra', 'Alignment'); }, get short() { return t('Pasaulėžiūra', 'Alignment'); }, visible: () => true,
    missing: (c) => (c.alignment ? [] : [t('Pasirinkite pasaulėžiūrą', 'Choose an alignment')]),
    summary: (c) => (c.alignment ? tl(glossary.alignments[c.alignment as Alignment]) : ''),
  },
  {
    id: 'spells', get title() { return t('Burtai', 'Spells'); }, get short() { return t('Burtai', 'Spells'); }, visible: (_c, d) => d.castsSpells,
    missing: (c, d) => {
      if (!d.casting) return [];
      const v = validateSpells(c, d.casting);
      return v.ok ? [] : [t('Užbaikite burtų pasirinkimą', 'Finish choosing spells')];
    },
    summary: (c, d) => {
      if (!d.casting) return t('Papildomi', 'Bonus');
      const n = Object.values(c.spellsByClass[d.casting.classId] ?? {}).flat().length;
      return `${n} ${t(n % 10 === 1 && n % 100 !== 11 ? 'burtas' : n % 10 >= 2 && n % 10 <= 9 && (n % 100 < 10 || n % 100 >= 20) ? 'burtai' : 'burtų', n === 1 ? 'spell' : 'spells')}`;
    },
  },
  {
    id: 'equipment', get title() { return t('Įranga ir monetos', 'Equipment & Coins'); }, get short() { return t('Įranga', 'Equipment'); }, visible: () => true,
    missing: (c) => (c.inventory.length === 0 && c.coins.gp + c.coins.sp + c.coins.cp === 0
      ? [c.equipmentMode === 'bundle' ? t('Spauskite „Sudėti į inventorių“', 'Press “Add to inventory”') : t('Pasirinkite įrangą arba auksinų', 'Choose equipment or gold')]
      : []),
    summary: (c) => t(`${c.inventory.length} daikt.`, `${c.inventory.length} items`),
  },
  {
    id: 'story', get title() { return t('1398 istorija', '1398 Story'); }, get short() { return t('Istorija', 'Story'); }, visible: () => true,
    missing: (c) => c.story.hooks.map((h, i) => {
      if (OPTIONAL_STORY_HOOKS.has(i)) return '';
      const cfg = traitConfigForHook(i);
      if (cfg) {
        const count = parseStoryTraits(h, cfg.options).length;
        if (count >= TRAIT_LIMIT) return '';
        const label = cfg.kind === 'quirk' ? t('6. Dvi keistenybės', '6. Two quirks') : t('7. Dvi stiprybės', '7. Two strengths');
        return `${label} (${count}/${TRAIT_LIMIT})`;
      }
      return h.trim() ? '' : t(`${i + 1} klausimas`, `Question ${i + 1}`);
    }).filter(Boolean),
    summary: (c) => {
      const reqTotal = c.story.hooks.length - OPTIONAL_STORY_HOOKS.size;
      const doneReq = c.story.hooks.filter((h, i) => {
        if (OPTIONAL_STORY_HOOKS.has(i)) return false;
        const cfg = traitConfigForHook(i);
        return cfg ? parseStoryTraits(h, cfg.options).length >= TRAIT_LIMIT : !!h.trim();
      }).length;
      const doneOpt = c.story.hooks.filter((h, i) => OPTIONAL_STORY_HOOKS.has(i) && !!h.trim()).length;
      return doneOpt > 0 ? `${doneReq}/${reqTotal} (+${doneOpt})` : `${doneReq}/${reqTotal}`;
    },
  },
  { id: 'name', get title() { return t('Vardas ir eksportas', 'Name & Export'); }, get short() { return t('Vardas', 'Name'); }, visible: () => true, missing: (c) => (c.name.trim() ? [] : [t('Įrašykite vardą', 'Enter a name')]), summary: (c) => c.name },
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
