/**
 * Fill and read the official 5e (2014) fillable character sheet (3 pages, AcroForm).
 *
 * Export writes every derived number onto the form and embeds the versioned JSON envelope as a
 * PDF attachment, so a PDF made by this app re-imports losslessly. Import prefers that
 * attachment; for a sheet filled elsewhere it falls back to reading the form fields and
 * matching names back to races, classes, items and spells (best effort).
 *
 * Pure: bytes in, bytes/Character out. The browser wrapper (pdfActions.ts) fetches the assets.
 */
import fontkit from '@pdf-lib/fontkit';
import {
  decodePDFRawStream, PDFArray, PDFButton, PDFCheckBox, PDFDict, PDFDocument, PDFHexString, PDFName, PDFRawStream,
  PDFString, PDFTextField, type PDFFont, type PDFForm,
} from 'pdf-lib';
import glossary from '../data/glossary-lt.json';
import { BACKGROUND_BY_ID, BACKGROUNDS, CUSTOM_BACKGROUND_ID } from '../data/backgrounds';
import { CLASS_BY_ID, CLASSES } from '../data/classes';
import { DEITIES } from '../data/deities';
import { ITEM_BY_ID, ITEMS, itemLabel as itemName } from '../data/equipment';
import { FEAT_BY_ID } from '../data/feats';
import { RACE_BY_ID, RACES } from '../data/races';
import { SPELLS } from '../data/spells';
import type { Ability, Alignment, Character, InventoryEntry, Label, SkillId, Spell } from '../data/types';
import { ABILITIES } from '../data/types';
import { CAMPAIGN, NATIVE_LANGUAGE, languageName } from '../data/zemaiciai-1398';
import { localizeTraitHook } from '../data/storyTraits';
import { damageTypeLabel, derive, fmt, SKILLS, type Derived } from './calculator';
import { spellCard } from '../data/abilities';
import { resolveAbility } from './abilityInfo';
import { autoEquip, backgroundLabel, bracket, deityLabel, newCharacter, uid } from './character';
import { activeSubclass, reduceEffects } from './effectsReducer';
import { exportEnvelope, parseImport } from './importExport';
import { castingBlock, spellRows } from './spellcasting';
import { abilityShortFor, getLang, t as tr, tl, withLang } from '../i18n';
import { ct } from '../data/localize';

export { spellRows };

export const ATTACHMENT_NAME = 'character-data.v1.json';

// ---------------------------------------------------------------------------
// Field map of 5E_CharacterSheet_Fillable.pdf (names are verbatim, trailing spaces included)
// ---------------------------------------------------------------------------

export const ABILITY_FIELDS: Record<Ability, [score: string, mod: string, save: string, saveBox: string]> = {
  str: ['STR', 'STRmod', 'ST Strength', 'Check Box 11'],
  dex: ['DEX', 'DEXmod ', 'ST Dexterity', 'Check Box 18'],
  con: ['CON', 'CONmod', 'ST Constitution', 'Check Box 19'],
  int: ['INT', 'INTmod', 'ST Intelligence', 'Check Box 20'],
  wis: ['WIS', 'WISmod', 'ST Wisdom', 'Check Box 21'],
  cha: ['CHA', 'CHamod', 'ST Charisma', 'Check Box 22'],
};

export const SKILL_FIELDS: Record<SkillId, [field: string, box: string]> = {
  acrobatics: ['Acrobatics', 'Check Box 23'],
  animalHandling: ['Animal', 'Check Box 24'],
  arcana: ['Arcana', 'Check Box 25'],
  athletics: ['Athletics', 'Check Box 26'],
  deception: ['Deception ', 'Check Box 27'],
  history: ['History ', 'Check Box 28'],
  insight: ['Insight', 'Check Box 29'],
  intimidation: ['Intimidation', 'Check Box 30'],
  investigation: ['Investigation ', 'Check Box 31'],
  medicine: ['Medicine', 'Check Box 32'],
  nature: ['Nature', 'Check Box 33'],
  perception: ['Perception ', 'Check Box 34'],
  performance: ['Performance', 'Check Box 35'],
  persuasion: ['Persuasion', 'Check Box 36'],
  religion: ['Religion', 'Check Box 37'],
  sleightOfHand: ['SleightofHand', 'Check Box 38'],
  stealth: ['Stealth ', 'Check Box 39'],
  survival: ['Survival', 'Check Box 40'],
};

export const WEAPON_FIELDS: [name: string, bonus: string, damage: string][] = [
  ['Wpn Name', 'Wpn1 AtkBonus', 'Wpn1 Damage'],
  ['Wpn Name 2', 'Wpn2 AtkBonus ', 'Wpn2 Damage '],
  ['Wpn Name 3', 'Wpn3 AtkBonus  ', 'Wpn3 Damage '],
];

const seq = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

/** Spell lines top-to-bottom, index 0 = cantrips, 1–9 = spell levels. */
export const SPELL_LINES: string[][] = [
  ['1014', ...seq(1016, 1022)],
  ['1015', ...seq(1023, 1033)],
  ['1046', ...seq(1034, 1045)],
  ['1048', '1047', ...seq(1049, 1059)],
  ['1061', '1060', ...seq(1062, 1072)],
  ['1074', '1073', ...seq(1075, 1081)],
  ['1083', '1082', ...seq(1084, 1090)],
  ['1092', '1091', ...seq(1093, 1099)],
  ['10101', '10100', ...seq(10102, 10106)],
  ['10108', '10107', '10109', '101010', '101011', '101012', '101013'],
].map((row) => row.map((n) => `Spells ${n}`));

/** "Prepared" bubbles beside each spell line, index 0 unused (cantrips have none). */
export const PREPARED_BOXES: string[][] = [
  [],
  ['251', '309', ...seq(3010, 3019)],
  ['313', '310', ...seq(3020, 3030)],
  ['315', '314', ...seq(3031, 3041)],
  ['317', '316', ...seq(3042, 3052)],
  ['319', '318', ...seq(3053, 3059)],
  ['321', '320', ...seq(3060, 3066)],
  ['323', '322', ...seq(3067, 3073)],
  ['325', '324', ...seq(3074, 3078)],
  ['327', '326', ...seq(3079, 3083)],
].map((row) => row.map((n) => `Check Box ${n}`));

/** SlotsTotal 19 … 27 = spell levels 1 … 9. */
export const slotField = (level: number) => `SlotsTotal ${18 + level}`;

// ---------------------------------------------------------------------------
// Labels (engine-side: no React imports)
// ---------------------------------------------------------------------------

const ABILITY_SHORT = (a: Ability) => abilityShortFor(a, glossary.abilities[a].short);
const anyLabel = (id: string): Label =>
  (glossary.tools as Record<string, Label>)[id] ?? (glossary.armorCategories as Record<string, Label>)[id]
  ?? (glossary.weaponCategories as Record<string, Label>)[id] ?? ITEM_BY_ID[id]?.name ?? { lt: id, en: id };
const itemLabel = (e: InventoryEntry) => {
  const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
  // A kit's own label (the sage's "letter from a dead colleague") wins over the generic item name.
  if (e.name) return ct(e.name);
  return item ? itemName(item) : '?';
};
const spellLabel = (s: Spell) => bracket(s.name);

/** Header boxes are narrow: Lithuanian names only (import still matches them). */
function headerClass(c: Character): string {
  const cls = CLASS_BY_ID[c.classId];
  if (!cls) return '';
  const sub = activeSubclass(c, cls);
  return `${tl(cls.name)}${sub ? `, ${tl(sub.name)}` : ''} ${c.level}`;
}
function headerRace(c: Character): string {
  const race = RACE_BY_ID[c.raceId];
  const sub = race?.subraces?.find((s) => s.id === c.subraceId);
  if (!race) return '';
  if (!sub || sub.id === 'standard') return tl(race.name);
  return norm(tl(sub.name)).includes(norm(tl(race.name))) ? tl(sub.name) : `${tl(race.name)}, ${tl(sub.name)}`;
}
const headerBackground = (c: Character) =>
  c.backgroundId === CUSTOM_BACKGROUND_ID ? backgroundLabel(c) : tl(BACKGROUND_BY_ID[c.backgroundId]?.name);
const essentials = (CAMPAIGN.questionnaire as { essentialsFields: string[] }).essentialsFields;
/** Each essentials label in both languages, so a sheet exported in either imports back. */
const essentialsBoth = essentials.map((_, i) => [withLang('lt', () => essentials[i]), withLang('en', () => essentials[i])]);
const REST: Record<string, [string, string]> = { short: ['trump. poilsis', 'short rest'], long: ['ilgas poilsis', 'long rest'], dawn: ['aušra', 'dawn'] };
const restLabel = (k: string) => (REST[k] ? tr(...REST[k]) : k);

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export interface ExportOptions {
  /** Include the local-only secrets (visible text and embedded backup). Off by default. */
  includeSecrets?: boolean;
  /** PNG/JPEG data URL for the sheet image when the stored portrait is another format (e.g. WebP). */
  portraitImage?: string;
}

function featureLines(c: Character, d: Derived): { page1: string[]; page2: string[] } {
  const page1: string[] = [];
  const page2: string[] = [];
  const cls = CLASS_BY_ID[c.classId];
  // Chosen options ("Kovos stilius: Gynyba") replace the bare feature line ("Kovos stilius").
  const choiceLines = new Map<string, string>();
  for (const p of d.agg.pending) {
    if (p.effect.type !== 'featureChoice' || !p.selected.length) continue;
    const opts = p.effect.options;
    const label = tl(p.effect.label);
    const prev = choiceLines.get(label);
    const picked = p.selected.map((id) => tl(opts.find((o) => o.id === id)?.name) || id).join(', ');
    choiceLines.set(label, prev ? `${prev}, ${picked}` : picked);
  }
  // Resources ("Antrasis kvėpavimas: 1 / trump. poilsis") are folded into the feature line of the same name.
  const usesFor = new Map(d.resources.map((r) => [r.label, `${r.max}${r.die ? ` × ${r.die}` : ''} / ${restLabel(r.resetsOn)}`]));
  const used = new Set<string>();
  const summaries: string[] = [];
  const line = (name: string, suffix = '') => {
    if (used.has(name)) return;
    used.add(name);
    const choice = choiceLines.get(name);
    const uses = usesFor.get(name);
    page1.push(`• ${name}${suffix}${choice ? `: ${choice}` : ''}${uses ? ` (${uses})` : ''}`);
  };
  if (cls) {
    const sub = activeSubclass(c, cls);
    const all = [
      ...cls.features.filter((f) => f.level <= c.level).map((f) => ({ f, sub: false })),
      ...(sub?.features ?? []).filter((f) => f.level <= c.level).map((f) => ({ f, sub: true })),
    ].sort((a, b) => a.f.level - b.f.level);
    for (const { f, sub: isSub } of all) {
      // ASI slots are shown as the improvements/feats actually taken, not as a bare heading.
      if (f.effects?.some((e) => e.type === 'featSlot')) continue;
      const name = bracket(f.name);
      line(name, isSub && sub ? ` — ${tl(sub.name)}` : '');
      if (f.summary && !summaries.some((x) => x.startsWith(`• ${name}:`))) summaries.push(`• ${name}: ${f.summary}`);
    }
  }
  for (const [label, picked] of choiceLines) if (!used.has(label)) { used.add(label); page1.push(`• ${label}: ${picked}`); }
  const bg = c.backgroundId === CUSTOM_BACKGROUND_ID ? BACKGROUND_BY_ID[c.customBackground.featureFrom] : BACKGROUND_BY_ID[c.backgroundId];
  if (bg) page1.push(`• ${bracket(bg.feature)} (${tr('kilmė', 'background')})`);
  for (const r of d.resources) if (!used.has(r.label)) page1.push(`• ${r.label}: ${usesFor.get(r.label)}`);
  if (summaries.length) page2.push(tr('KLASĖS YPATYBĖS', 'CLASS FEATURES'), ...summaries, '');

  const race = RACE_BY_ID[c.raceId];
  if (race) {
    const traits = [...(race.mpmm && c.raceRuleset === 'mpmm' ? race.mpmm.traits : race.traits), ...(race.subraces?.find((s) => s.id === c.subraceId)?.traits ?? [])];
    page2.push(`${tl(race.name).toUpperCase()}`);
    page2.push(...traits.map((t) => `• ${bracket(t.name)}: ${t.summary}`));
    if (d.agg.darkvision && !traits.some((t) => /darkvision/i.test(t.name.en))) page2.push(`• ${tr('Tamsoregė', 'Darkvision')}: ${d.agg.darkvision} ${tr('pėd.', 'ft.')}`);
  }
  const feats = c.feats.map((f) => FEAT_BY_ID[f.featId]).filter(Boolean);
  if (feats.length) {
    page2.push('', tr('TALENTAI', 'FEATS'));
    page2.push(...feats.map((f) => `• ${bracket(f.name)}: ${f.summary}`));
  }
  if (bg) page2.push('', `${tr('KILMĖ', 'BACKGROUND')}: ${bracket(bg.feature)}`, bg.feature.summary);
  return { page1, page2 };
}

function proficiencyText(d: Derived): string {
  const list = (kind: 'armor' | 'weapon' | 'tool') => [...d.agg.proficiencies[kind].keys()].map((id) => tl(anyLabel(id))).join(', ');
  const langs = [tl(NATIVE_LANGUAGE), ...[...d.agg.proficiencies.language.keys()].map((id) => languageName(id, getLang()))];
  return [
    `${tr('Kalbos', 'Languages')}: ${langs.join(', ')}`,
    `${tr('Šarvai', 'Armor')}: ${list('armor') || '—'}`,
    `${tr('Ginklai', 'Weapons')}: ${list('weapon') || '—'}`,
    `${tr('Įrankiai', 'Tools')}: ${list('tool') || '—'}`,
  ].join('\n');
}

function backstoryText(c: Character, includeSecrets: boolean): string {
  const parts: string[] = [];
  if (c.story.appearance) parts.push(`${tr('Išvaizda', 'Appearance')}: ${c.story.appearance}`);
  essentials.forEach((label, i) => {
    const val = localizeTraitHook(i, c.story.hooks[i]);
    if (val) parts.push(`${label} ${val}`);
  });
  if (includeSecrets && c.story.secrets) parts.push(`${tr('Paslaptys', 'Secrets')}: ${c.story.secrets}`);
  return parts.join('\n\n');
}

/** Cantrips that attack or force a save for damage, as attack-table rows. */
function cantripAttacks(c: Character, d: Derived): { name: string; bonus: string; damage: string }[] {
  const out: { name: string; bonus: string; damage: string }[] = [];
  for (const row of spellRows(c, d)[0] ?? []) {
    const card = spellCard(row.spell);
    if (!card || !/\bdmg:/.test(card.info.roll)) continue;
    const r = resolveAbility(card.info, { d, level: c.level, spellLevel: 0 }, card.fallback);
    const dmg = r.yours.find((l) => /\d/.test(l.value) && l.roll);
    if (!dmg) continue;
    const atk = r.yours.find((l) => l.value.startsWith('d20'));
    const save = r.theirs.find((l) => l.value.includes(tr('SK', 'DC')));
    out.push({
      name: spellLabel(row.spell),
      bonus: atk ? atk.value.replace('d20 ', '') : save ? `${save.value} ${save.label.split(' ')[0]}` : '—',
      damage: dmg.value,
    });
  }
  return out;
}

/** Largest size (≤ 9pt) at which word-wrapped `text` fits the box. */
export function fitMultiline(font: PDFFont, text: string, width: number, height: number): number {
  for (let size = 9; size > 4.5; size -= 0.5) {
    let lines = 0;
    for (const para of text.split('\n')) {
      let line = '';
      lines++;
      for (const word of para.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && font.widthOfTextAtSize(next, size) > width) {
          lines++;
          line = word;
        } else line = next;
      }
    }
    if (lines * size * 1.2 <= height) return size;
  }
  return 4.5;
}

function dataUrlBytes(url: string): { bytes: Uint8Array; type: 'png' | 'jpg' } | undefined {
  const m = url.match(/^data:image\/(png|jpe?g);base64,(.+)$/);
  if (!m) return undefined;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, type: m[1] === 'png' ? 'png' : 'jpg' };
}

/** Fill the template with `c`; returns the finished PDF bytes. */
export async function fillCharacterSheet(
  template: ArrayBuffer | Uint8Array,
  fontBytes: ArrayBuffer | Uint8Array,
  c: Character,
  opts: ExportOptions = {},
): Promise<Uint8Array> {
  const includeSecrets = !!opts.includeSecrets;
  const doc = await PDFDocument.load(template);
  doc.registerFontkit(fontkit);
  const font: PDFFont = await doc.embedFont(fontBytes, { subset: false });
  const form = doc.getForm();
  const d = derive(c);

  /**
   * Most fields inherit "/Helv 0 Tf" (auto size) from the form. Multiline boxes get a wrapped fit;
   * single-line fields given `size` get that size, shrunk only as far as the text needs to fit.
   */
  const text = (name: string, value: string | number | undefined, size?: number) => {
    const f = form.getFieldMaybe(name);
    if (!(f instanceof PDFTextField) || value === undefined || value === '') return;
    let v = String(value);
    if (!f.isMultiline()) v = v.replace(/\s*\n+\s*/g, ' · ');
    const max = f.getMaxLength();
    if (max !== undefined) v = v.slice(0, max);
    f.setText(v);
    const rect = f.acroField.getWidgets()[0]?.getRectangle();
    let fitted: number | undefined;
    if (rect && f.isMultiline()) fitted = fitMultiline(font, v, rect.width - 4, rect.height - 4);
    else if (rect && size) fitted = Math.max(4, Math.min(size, Math.floor(((rect.width - 6) / font.widthOfTextAtSize(v, 1)) * 2) / 2));
    if (fitted !== undefined) f.acroField.setDefaultAppearance(`/Helv ${fitted} Tf 0 g`);
  };
  const check = (name: string, on: boolean) => {
    const f = form.getFieldMaybe(name);
    if (f instanceof PDFCheckBox && on) f.check();
  };

  // Page 1 — header
  text('CharacterName', c.name);
  text('ClassLevel', headerClass(c), 11);
  text('Background', headerBackground(c), 11);
  text('Race ', headerRace(c), 11);
  text('Alignment', c.alignment ? tl(glossary.alignments[c.alignment as Alignment]) : '', 11);

  // Abilities, saves, skills
  for (const a of ABILITIES) {
    const [score, m, save, box] = ABILITY_FIELDS[a];
    text(score, d.scores[a]);
    text(m, fmt(d.mods[a]));
    text(save, fmt(d.saves[a].bonus));
    check(box, d.saves[a].proficient);
  }
  for (const s of SKILLS) {
    const [field, box] = SKILL_FIELDS[s];
    text(field, fmt(d.skills[s].bonus));
    check(box, d.skills[s].proficient);
  }
  text('ProfBonus', fmt(d.pb));
  text('Passive', d.passive.perception);

  // Combat
  const hd = CLASS_BY_ID[c.classId]?.hitDie ?? 8;
  text('AC', d.ac);
  text('Initiative', fmt(d.initiative));
  text('Speed', d.speed);
  text('HPMax', d.hpMax);
  text('HPCurrent', Math.min(d.hpMax, c.play?.hp ?? d.hpMax));
  if (c.play?.temp) text('HPTemp', c.play.temp);
  text('HDTotal', `${c.level}d${hd}`);
  text('HD', `d${hd}`);
  // Weapon attacks first, then attack cantrips (Fire Bolt, Eldritch Blast…), three rows on the form.
  const rows: { name: string; bonus: string; damage: string }[] = d.attacks.map((at) => ({
    name: ITEM_BY_ID[at.itemId] ? itemName(ITEM_BY_ID[at.itemId]) : at.name,
    bonus: fmt(at.bonus),
    damage: `${at.damage} ${damageTypeLabel(at.type, true)}`,
  }));
  rows.push(...cantripAttacks(c, d));
  rows.slice(0, 3).forEach((r, i) => {
    const [n, b, dmg] = WEAPON_FIELDS[i];
    text(n, r.name, 9);
    text(b, r.bonus);
    text(dmg, r.damage, 9);
  });
  const attackNotes = rows.slice(3).map((r) => `${r.name}: ${r.bonus}, ${r.damage}`);
  if (d.casting) {
    attackNotes.push(tr(
      `Burtai (${d.casting.label}): gelbėjimosi SK ${d.casting.dc}, burtų ataka ${fmt(d.casting.attack)}`,
      `Spellcasting (${d.casting.label}): save DC ${d.casting.dc}, spell attack ${fmt(d.casting.attack)}`,
    ));
  }
  text('AttacksSpellcasting', attackNotes.join('\n'));

  // Personality (campaign questionnaire → sheet boxes)
  text('PersonalityTraits ', c.story.personality);
  text('Ideals', c.story.wants);
  text('Bonds', [c.story.hooks[3], c.story.hooks[4]].filter(Boolean).join('\n'));
  text('Flaws', c.story.fears);

  // Proficiencies, equipment, features
  text('ProficienciesLang', proficiencyText(d));
  text('CP', c.coins.cp || '');
  text('SP', c.coins.sp || '');
  text('GP', c.coins.gp || '');
  text('Equipment', c.inventory.map((e) => `${itemLabel(e)}${e.qty > 1 ? ` ×${e.qty}` : ''}${e.equipped ? ' (E)' : ''}`).join('\n'));
  const features = featureLines(c, d);
  text('Features and Traits', features.page1.join('\n'));

  // Page 2
  text('CharacterName 2', c.name);
  text('Age', c.story.age);
  const allies: string[] = [];
  if (deityLabel(c)) allies.push(`${tr('Tikėjimas', 'Faith')}: ${deityLabel(c)}`);
  const homeland = [c.homeland && ct(c.homeland), c.village].filter(Boolean).join(', ');
  if (homeland) allies.push(`${tr('Iš kur', 'From')}: ${homeland}`);
  text('Allies', allies.join('\n'));
  text('Backstory', backstoryText(c, includeSecrets));
  text('Feat+Traits', features.page2.join('\n'));
  const portrait = dataUrlBytes(opts.portraitImage ?? c.portrait);
  const imageField = form.getFieldMaybe('CHARACTER IMAGE');
  if (portrait && imageField instanceof PDFButton) {
    try {
      imageField.setImage(portrait.type === 'png' ? await doc.embedPng(portrait.bytes) : await doc.embedJpg(portrait.bytes));
    } catch { /* unsupported image: sheet still exports */ }
  }

  // Page 3 — spells
  if (d.casting || d.castsSpells) {
    const casting = d.casting;
    text('Spellcasting Class 2', casting?.label ?? tr('Įgimti burtai', 'Innate spells'), 14);
    if (casting) {
      text('SpellcastingAbility 2', ABILITY_SHORT(casting.sc.ability));
      text('SpellSaveDC  2', casting.dc);
      text('SpellAtkBonus 2', fmt(casting.attack));
      if (casting.pact) text(slotField(casting.pact.level), casting.pact.count);
      else casting.slots.forEach((n, i) => text(slotField(i + 1), n));
    }
    spellRows(c, d).forEach((row, level) => {
      row.slice(0, SPELL_LINES[level].length).forEach((r, i) => {
        text(SPELL_LINES[level][i], spellLabel(r.spell), 8.5);
        if (level > 0) check(PREPARED_BOXES[level][i], r.prepared);
      });
    });
  }

  form.updateFieldAppearances(font);

  // Characters without any magic get no empty spell page (its fields go with it).
  if (!(d.casting || d.castsSpells) && doc.getPageCount() >= 3) {
    const spellPage = doc.getPage(2);
    const onPage = form.getFields().filter((f) => f.acroField.getWidgets().every((w) => w.P() === spellPage.ref));
    try {
      for (const field of onPage) form.removeField(field);
      doc.removePage(2);
    } catch { /* keep the page rather than fail the export */ }
  }

  // Lossless backup for re-import (secrets only when asked for).
  const backup = includeSecrets ? c : { ...c, story: { ...c.story, secrets: '' } };
  await doc.attach(new TextEncoder().encode(JSON.stringify(exportEnvelope(backup), null, 2)), ATTACHMENT_NAME, {
    mimeType: 'application/json',
    description: tr('Žemaitija 1398 veikėjo duomenys (importui)', 'Žemaitija 1398 character data (for import)'),
  });
  doc.setTitle(c.name ? `${c.name} — ${tr('veikėjo lapas', 'character sheet')}` : tr('Veikėjo lapas', 'Character sheet'));
  doc.setCreator(tr('Žemaitija 1398 · Veikėjo kūrimas', 'Žemaitija 1398 · Character creation'));
  return doc.save({ updateFieldAppearances: false });
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

export type ImportResult =
  | { ok: true; character: Character; source: 'embedded' | 'fields'; notes: string[] }
  | { ok: false; error: string };

function readAttachment(doc: PDFDocument, wanted: string): string | undefined {
  const names = doc.catalog.lookupMaybe(PDFName.of('Names'), PDFDict);
  const embedded = names?.lookupMaybe(PDFName.of('EmbeddedFiles'), PDFDict);
  const arr = embedded?.lookupMaybe(PDFName.of('Names'), PDFArray);
  if (!arr) return undefined;
  for (let i = 0; i + 1 < arr.size(); i += 2) {
    const key = arr.lookup(i);
    const name = key instanceof PDFString || key instanceof PDFHexString ? key.decodeText() : '';
    if (name !== wanted) continue;
    const spec = arr.lookupMaybe(i + 1, PDFDict);
    const stream = spec?.lookupMaybe(PDFName.of('EF'), PDFDict)?.lookup(PDFName.of('F'));
    if (stream instanceof PDFRawStream) return new TextDecoder().decode(decodePDFRawStream(stream).decode());
  }
  return undefined;
}

/** Lowercase, strip diacritics and punctuation, so "Kalvio įrankiai" ≈ "kalvio irankiai". */
export const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The entry whose longest name appears as whole words in `text`. */
export function bestMatch<T>(text: string, entries: T[], names: (e: T) => (string | undefined)[]): T | undefined {
  const t = ` ${norm(text)} `;
  if (t.trim() === '') return undefined;
  let best: T | undefined;
  let len = 0;
  for (const e of entries) {
    for (const n of names(e)) {
      const k = n ? norm(n) : '';
      if (k && t.includes(` ${k} `) && k.length > len) {
        best = e;
        len = k.length;
      }
    }
  }
  return best;
}

const int = (s: string) => {
  const m = s.replace(/\s/g, '').match(/-?\d+/);
  return m ? Number(m[0]) : undefined;
};

function readFields(form: PDFForm) {
  const t = (name: string) => {
    const f = form.getFieldMaybe(name);
    return f instanceof PDFTextField ? (f.getText() ?? '').trim() : '';
  };
  const on = (name: string) => {
    const f = form.getFieldMaybe(name);
    return f instanceof PDFCheckBox ? f.isChecked() : false;
  };
  return { t, on };
}

function matchAlignment(s: string): Alignment | '' {
  if (!s) return '';
  const entries = Object.entries(glossary.alignments) as [Alignment, Label][];
  const exact = entries.find(([k]) => norm(k) === norm(s));
  if (exact) return exact[0];
  const hit = bestMatch(s, entries, ([, l]) => [l.lt, l.en]);
  if (hit) return hit[0];
  if (/neutral/i.test(norm(s))) return 'N';
  return '';
}

function parseQty(line: string): { name: string; qty: number } {
  let name = line.replace(/^[-•*\s]+/, '').replace(/\s*\((E|equipped)\)\s*$/i, '').trim();
  let qty = 1;
  const tail = name.match(/^(.*?)\s*(?:[×x]\s*(\d+)|\((\d+)\))$/i);
  const head = name.match(/^(\d+)\s*[×x]?\s+(.*)$/i);
  if (tail && (tail[2] || tail[3])) {
    name = tail[1].trim();
    qty = Number(tail[2] ?? tail[3]);
  } else if (head) {
    qty = Number(head[1]);
    name = head[2].trim();
  }
  return { name, qty: Math.max(1, qty) };
}

/** Best-effort Character from a sheet filled by hand or another tool. */
function characterFromFields(form: PDFForm): { character: Character; notes: string[] } {
  const { t, on } = readFields(form);
  const notes: string[] = [];
  const c = newCharacter();
  c.name = t('CharacterName') || t('CharacterName 2');

  // Class, subclass, level
  const classLevel = t('ClassLevel');
  const cls = bestMatch(classLevel, CLASSES, (k) => [k.name.lt, k.name.en, k.id]);
  if (cls) {
    c.classId = cls.id;
    const sub = bestMatch(classLevel, cls.subclasses, (s) => [s.name.lt, s.name.en]);
    if (sub) c.subclassByClass = { [cls.id]: sub.id };
  } else if (classLevel) notes.push(tr(`Klasė „${classLevel}“ neatpažinta.`, `Class “${classLevel}” was not recognized.`));
  const levels = classLevel.match(/\d+/g)?.map(Number).filter((n) => n >= 1 && n <= 20) ?? [];
  c.level = levels.length ? levels[levels.length - 1] : 1;

  // Race / subrace
  const raceText = t('Race ');
  const race = bestMatch(raceText, RACES, (r) => [r.name.lt, r.name.en, r.id]);
  if (race) {
    c.raceId = race.id;
    const sub = race.subraces ? bestMatch(raceText, race.subraces, (s) => [s.name.lt, s.name.en]) : undefined;
    c.subraceId = sub?.id ?? race.subraces?.[0]?.id ?? 'standard';
  } else if (raceText) notes.push(tr(`Rasė „${raceText}“ neatpažinta — nustatytas žmogus.`, `Race “${raceText}” was not recognized — set to human.`));

  // Background
  const bgText = t('Background');
  const bg = bestMatch(bgText, BACKGROUNDS, (b) => [b.name.lt, b.name.en, b.id]);
  if (bg) c.backgroundId = bg.id;
  else if (bgText) {
    c.backgroundId = CUSTOM_BACKGROUND_ID;
    c.customBackground = { ...c.customBackground, title: bgText };
  }
  c.alignment = matchAlignment(t('Alignment'));

  // Ability scores: the sheet shows finals, the app stores base + bonuses.
  const agg0 = reduceEffects(c);
  c.abilityMethod = 'manual';
  for (const a of ABILITIES) {
    const score = int(t(ABILITY_FIELDS[a][0]));
    if (score !== undefined) c.baseScores[a] = Math.min(30, Math.max(1, score - agg0.abilityBonuses[a]));
  }

  // Skill proficiencies → whichever skill choices are open, race → class → background.
  const proficient = SKILLS.filter((s) => on(SKILL_FIELDS[s][1]));
  const held = new Set(agg0.proficiencies.skill.keys());
  const left = proficient.filter((s) => !held.has(s));
  for (const p of agg0.pending) {
    if (p.effect.type !== 'proficiencyChoice' || p.effect.kind !== 'skill') continue;
    const from = p.effect.from;
    const picks = left.filter((s) => !from || from.includes(s)).slice(0, p.effect.count);
    if (!picks.length) continue;
    c.choices[p.key] = picks;
    for (const s of picks) left.splice(left.indexOf(s), 1);
  }
  if (c.backgroundId === CUSTOM_BACKGROUND_ID && left.length) {
    c.customBackground.skills = left.splice(0, 2);
  }
  if (left.length) notes.push(`${tr('Įgūdžiai be šaltinio', 'Skills without a source')}: ${left.map((s) => tl(glossary.skills[s])).join(', ')}.`);

  // Coins (electrum / platinum folded into gold)
  c.coins = {
    cp: int(t('CP')) ?? 0,
    sp: int(t('SP')) ?? 0,
    gp: (int(t('GP')) ?? 0) + Math.floor((int(t('EP')) ?? 0) / 2) + (int(t('PP')) ?? 0) * 10,
  };

  // Equipment + weapon lines
  const itemNames = (i: (typeof ITEMS)[number]) => [i.alias1398, i.name.lt, i.name.en];
  const inventory: InventoryEntry[] = [];
  for (const raw of t('Equipment').split(/\n|,|;/)) {
    if (!raw.trim()) continue;
    const { name, qty } = parseQty(raw);
    const item = bestMatch(name, ITEMS, itemNames);
    inventory.push(item ? { uid: uid(), itemId: item.id, qty, equipped: false } : { uid: uid(), name, qty, equipped: false });
  }
  for (const [wn] of WEAPON_FIELDS) {
    const item = bestMatch(t(wn), ITEMS.filter((i) => i.weapon), itemNames);
    if (item && !inventory.some((e) => e.itemId === item.id)) inventory.push({ uid: uid(), itemId: item.id, qty: 1, equipped: false });
  }
  autoEquip(inventory);
  c.inventory = inventory;

  // Spells
  const block = castingBlock(c);
  const found: Spell[] = [];
  SPELL_LINES.flat().forEach((name) => {
    const s = bestMatch(t(name), SPELLS, (sp) => [sp.name.lt, sp.name.en]);
    if (s && !found.includes(s)) found.push(s);
  });
  if (found.length && block) {
    const cantrips = found.filter((s) => s.level === 0).map((s) => s.id);
    const leveled = found.filter((s) => s.level > 0).map((s) => s.id);
    const sel = { cantrips, known: [] as string[], spellbook: [] as string[], prepared: [] as string[] };
    if (block.sc.model === 'spellbook') sel.spellbook = leveled;
    else if (block.sc.model === 'prepared') sel.prepared = leveled;
    else sel.known = leveled;
    c.spellsByClass = { [block.cls.id]: sel };
  } else if (found.length) notes.push(tr('Burtai rasti, bet ši klasė burtų nenaudoja — jie praleisti.', 'Spells were found, but this class does not cast spells — they were skipped.'));

  // Story
  c.story.age = t('Age');
  c.story.personality = t('PersonalityTraits ');
  c.story.wants = t('Ideals');
  c.story.fears = t('Flaws');
  const bonds = t('Bonds');
  if (bonds) c.story.hooks[4] = bonds;
  const looks = [['Ūgis', 'Height'], ['Svoris', 'Weight'], ['Akys', 'Eyes'], ['Oda', 'Skin'], ['Plaukai', 'Hair']]
    .map(([lt, f]) => (t(f) ? `${getLang() === 'en' ? f : lt}: ${t(f)}` : ''))
    .filter(Boolean);
  const unlabeled: string[] = [];
  for (const para of t('Backstory').split(/\n\s*\n/)) {
    const p = para.trim();
    if (!p) continue;
    const hook = essentialsBoth.findIndex((labels) => labels.some((label) => p.startsWith(label)));
    const prefix = (re: RegExp) => p.match(re)?.[0];
    if (hook >= 0) c.story.hooks[hook] = p.slice(essentialsBoth[hook].find((label) => p.startsWith(label))!.length).trim();
    else if (prefix(/^(Išvaizda|Appearance):/)) looks.unshift(p.slice(prefix(/^(Išvaizda|Appearance):/)!.length).trim());
    else if (prefix(/^(Paslaptys|Secrets):/)) c.story.secrets = p.slice(prefix(/^(Paslaptys|Secrets):/)!.length).trim();
    else unlabeled.push(p);
  }
  if (unlabeled.length) c.story.hooks[0] = [c.story.hooks[0], ...unlabeled].filter(Boolean).join('\n\n');
  c.story.appearance = looks.join('; ');
  const allies = t('Allies');
  const deity = bestMatch(allies, DEITIES, (dd) => [dd.name]);
  if (deity) c.deitySlug = deity.slug;
  const from = allies.match(/(?:Iš kur|From):\s*(.+)/)?.[1]?.split(',').map((s) => s.trim());
  if (from) [c.homeland = '', c.village = ''] = from;

  return { character: c, notes };
}

/** Read a PDF: the embedded backup if present, otherwise the form fields. */
export async function readCharacterSheet(bytes: ArrayBuffer | Uint8Array): Promise<ImportResult> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  } catch {
    return { ok: false, error: tr('Failas nėra tinkamas PDF.', 'The file is not a valid PDF.') };
  }
  const json = readAttachment(doc, ATTACHMENT_NAME);
  if (json) {
    const r = parseImport(json);
    if (r.ok) return { ok: true, character: r.character, source: 'embedded', notes: [] };
  }
  const form = doc.getForm();
  if (form.getFields().length === 0) return { ok: false, error: tr('PDF neturi pildomų laukų — tai ne veikėjo lapo forma.', 'The PDF has no form fields — it is not a character sheet form.') };
  if (!form.getFieldMaybe('CharacterName') || !form.getFieldMaybe('ClassLevel')) {
    return { ok: false, error: tr('Tai ne D&D 5e veikėjo lapas (nerasti laukai „CharacterName“, „ClassLevel“).', 'This is not a D&D 5e character sheet (fields “CharacterName” and “ClassLevel” not found).') };
  }
  const { character, notes } = characterFromFields(form);
  if (!character.name && !character.classId) return { ok: false, error: tr('Lapas tuščias — nėra ką importuoti.', 'The sheet is empty — nothing to import.') };
  return { ok: true, character, source: 'fields', notes };
}
