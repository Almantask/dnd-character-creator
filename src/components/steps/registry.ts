import glossary from '../../data/glossary-lt.json';
import { CLASS_BY_ID } from '../../data/classes';
import type { Alignment, Character } from '../../data/types';
import type { Derived } from '../../engine/calculator';
import { backgroundLabel, deityLabel } from '../../engine/character';
import { findDuplicates } from '../../engine/proficiencies';
import { validateSpells } from '../../engine/spellcasting';
import { RACE_BY_ID } from '../../data/races';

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
    summary: (c) => RACE_BY_ID[c.raceId]?.name.lt ?? '',
  },
  {
    id: 'class', title: 'Klasė ir lygis', short: 'Klasė', visible: () => true,
    missing: (c, d) => {
      const cls = CLASS_BY_ID[c.classId];
      if (!cls) return ['Pasirinkite klasę'];
      return [...(c.level >= cls.subclassLevel && !c.subclassByClass[cls.id] ? [`Pasirinkite ${cls.subclassLabel.lt}`] : []), ...pendingMissing(d, ['class', 'subclass'])];
    },
    summary: (c) => (CLASS_BY_ID[c.classId] ? `${CLASS_BY_ID[c.classId].name.lt} ${c.level}` : ''),
  },
  {
    id: 'background', title: 'Kilmė ir kalbos', short: 'Kilmė', visible: () => true,
    missing: (c, d) => [
      ...(c.backgroundId ? [] : ['Pasirinkite kilmę']),
      ...pendingMissing(d, ['background']),
      ...findDuplicates(d.agg, c).filter((x) => !x.replacement).map((x) => `Pakeiskite pasikartojantį: ${x.id}`),
      ...(c.languages.length < d.agg.languageSlots ? [`Kalbos: ${c.languages.length}/${d.agg.languageSlots}`] : []),
    ],
    summary: (c) => backgroundLabel(c).split(' (')[0],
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
    summary: (c) => (c.alignment ? glossary.alignments[c.alignment as Alignment].lt : ''),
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
