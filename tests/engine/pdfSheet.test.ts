/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it, vi } from 'vitest';
import { derive } from '../../src/engine/calculator';
import {
  ABILITY_FIELDS, bestMatch, fillCharacterSheet, PREPARED_BOXES, readCharacterSheet, SKILL_FIELDS, slotField, SPELL_LINES,
  WEAPON_FIELDS,
} from '../../src/engine/pdfSheet';
import { make } from '../helpers';
import { setCurrentLang } from '../../src/i18n';

vi.setConfig({ testTimeout: 30_000 });

const asset = (f: string) => new Uint8Array(readFileSync(resolve(__dirname, '../../src/assets/pdf', f)));
const template = asset('5e-character-sheet.pdf');
const font = asset('Inter-Regular.ttf');

const wizard = make({
  name: 'Žadvilė Gintautaitė',
  raceId: 'elf', subraceId: 'high',
  classId: 'wizard', level: 3, subclassByClass: { wizard: 'evocation' },
  backgroundId: 'sage', alignment: 'CG', abilityMethod: 'manual',
  baseScores: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 },
  choices: { 'class:wizard:skills': ['arcana', 'investigation'] },
  spellsByClass: { wizard: { cantrips: ['fireBolt', 'light', 'mageHand'], known: [], spellbook: ['magicMissile', 'shield', 'sleep'], prepared: ['magicMissile', 'shield'] } },
  inventory: [
    { uid: 'a', itemId: 'quarterstaff', qty: 1, equipped: true },
    { uid: 'b', itemId: 'dagger', qty: 2, equipped: true },
    { uid: 'c', name: 'Gintaro amuletas', qty: 1, equipped: false },
  ],
  coins: { cp: 5, sp: 3, gp: 12 },
  story: {
    hooks: ['Užaugo prie Varnių', 'Prarado mokytoją', '', 'Skolinga Vykintui', '', '', ''],
    age: '19', appearance: 'Šviesūs plaukai, rašalo dėmės', personality: 'Smalsi', wants: 'Rasti knygą', fears: 'Ugnies', secrets: 'Dirba Ordinui',
  },
});

const fieldsOf = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getForm();

describe('PDF field map', () => {
  it('names only fields that exist in the template', async () => {
    const form = await fieldsOf(template);
    const names = new Set(form.getFields().map((f) => f.getName()));
    const expected = [
      ...Object.values(ABILITY_FIELDS).flat(), ...Object.values(SKILL_FIELDS).flat(), ...WEAPON_FIELDS.flat(),
      ...SPELL_LINES.flat(), ...PREPARED_BOXES.flat(), ...Array.from({ length: 9 }, (_, i) => slotField(i + 1)),
    ];
    expect(expected.filter((n) => !names.has(n))).toEqual([]);
    PREPARED_BOXES.forEach((row, lvl) => lvl > 0 && expect(row.length).toBe(SPELL_LINES[lvl].length));
  });
});

describe('PDF export', () => {
  it('fills derived numbers, proficiencies and spells with Lithuanian text', async () => {
    const d = derive(wizard);
    const form = await fieldsOf(await fillCharacterSheet(template, font, wizard));
    const t = (n: string) => form.getTextField(n).getText();
    expect(t('CharacterName')).toBe('Žadvilė Gintautaitė');
    expect(t('INT')).toBe(String(d.scores.int));
    expect(t('AC')).toBe(String(d.ac));
    expect(t('HPMax')).toBe(String(d.hpMax));
    expect(form.getCheckBox(SKILL_FIELDS.arcana[1]).isChecked()).toBe(true);
    expect(form.getCheckBox(SKILL_FIELDS.athletics[1]).isChecked()).toBe(false);
    expect(form.getCheckBox(ABILITY_FIELDS.int[3]).isChecked()).toBe(true);
    expect(t(SPELL_LINES[0][0])).toContain('Ugnies strėlė');
    expect(t(slotField(1))).toBe('4');
    expect(t('Wpn Name')).toBeTruthy();
    expect(t('Backstory')).toContain('1. Ryšys su Žemaitija: Užaugo prie Varnių');
  });

  it('lists attack cantrips, localized damage types and the spellcasting line in the active language', async () => {
    const form = await fieldsOf(await fillCharacterSheet(template, font, wizard));
    const t = (n: string) => form.getTextField(n).getText() ?? '';
    const rows = WEAPON_FIELDS.map(([n, , dmg]) => `${t(n)} ${t(dmg)}`).join(' | ');
    expect(rows).toContain('Ugnies strėlė');
    expect(rows).not.toMatch(/bludgeoning|piercing|slashing/);
    expect(t('AttacksSpellcasting')).toContain('gelbėjimosi SK');
    setCurrentLang('en');
    const en = await fillCharacterSheet(template, font, wizard).finally(() => setCurrentLang('lt'));
    const fe = await fieldsOf(en);
    expect(fe.getTextField('AttacksSpellcasting').getText()).toContain('save DC');
    expect(fe.getTextField('AttacksSpellcasting').getText()).not.toContain('Burtai');
  });

  it('drops the spell page for characters without magic, and still re-imports', async () => {
    const fighter = make({ name: 'Kęstutis', classId: 'fighter', raceId: 'human', backgroundId: 'soldier', inventory: [{ uid: 'x', itemId: 'longsword', qty: 1, equipped: true }] });
    const bytes = await fillCharacterSheet(template, font, fighter);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
    const r = await readCharacterSheet(bytes);
    expect(r.ok && r.character.name).toBe('Kęstutis');
  });

  it('keeps current HP from table play', async () => {
    const hurt = { ...wizard, play: { hp: 5, temp: 3 } };
    const form = await fieldsOf(await fillCharacterSheet(template, font, hurt));
    expect(form.getTextField('HPCurrent').getText()).toBe('5');
  });

  it('keeps secrets out unless asked', async () => {
    const plain = await readCharacterSheet(await fillCharacterSheet(template, font, wizard));
    expect(plain.ok && plain.character.story.secrets).toBe('');
    const form = await fieldsOf(await fillCharacterSheet(template, font, wizard));
    expect(form.getTextField('Backstory').getText()).not.toContain('Ordinui');
    const withSecrets = await readCharacterSheet(await fillCharacterSheet(template, font, wizard, { includeSecrets: true }));
    expect(withSecrets.ok && withSecrets.character.story.secrets).toBe('Dirba Ordinui');
  });
});

describe('PDF import', () => {
  it('round-trips losslessly through the embedded backup', async () => {
    const r = await readCharacterSheet(await fillCharacterSheet(template, font, wizard, { includeSecrets: true }));
    expect(r.ok && r.source).toBe('embedded');
    expect(r.ok && r.character).toEqual(wizard);
  });

  it('reads a sheet filled elsewhere from its form fields', async () => {
    const doc = await PDFDocument.load(template);
    const form = doc.getForm();
    const set = (n: string, v: string) => form.getTextField(n).setText(v);
    set('CharacterName', 'Thorin');
    set('ClassLevel', 'Fighter 3 (Champion)');
    set('Race ', 'Hill Dwarf');
    set('Background', 'Soldier');
    set('Alignment', 'Lawful Neutral');
    set('STR', '17'); set('DEX', '12'); set('CON', '16'); set('INT', '10'); set('WIS', '13'); set('CHA', '8');
    form.getCheckBox(SKILL_FIELDS.athletics[1]).check();
    form.getCheckBox(SKILL_FIELDS.intimidation[1]).check();
    form.getCheckBox(SKILL_FIELDS.perception[1]).check();
    set('Equipment', 'Chain Mail\nShield\n2x Handaxe, Backpack, Lucky coin');
    set('Wpn Name', 'Battleaxe');
    set('GP', '10'); set('PP', '1');
    set('Ideals', 'Honor');
    const r = await readCharacterSheet(await doc.save());
    if (!r.ok) throw new Error(r.error);
    const c = r.character;
    expect(r.source).toBe('fields');
    expect([c.name, c.classId, c.level, c.subclassByClass.fighter]).toEqual(['Thorin', 'fighter', 3, 'champion']);
    expect([c.raceId, c.subraceId, c.backgroundId, c.alignment]).toEqual(['dwarf', 'hill', 'soldier', 'LN']);
    // Final scores survive: base + racial bonuses (dwarf +2 CON, hill +1 WIS) equal the sheet.
    expect(derive(c).scores).toEqual({ str: 17, dex: 12, con: 16, int: 10, wis: 13, cha: 8 });
    // Soldier grants athletics + intimidation; perception lands in the fighter's own picks.
    expect(c.choices['class:fighter:skills']).toEqual(['perception']);
    expect(derive(c).skills.perception.proficient).toBe(true);
    const ids = c.inventory.map((e) => e.itemId ?? e.name);
    expect(ids).toEqual(expect.arrayContaining(['chainMail', 'shield', 'handaxe', 'battleaxe', 'Lucky coin']));
    expect(c.inventory.find((e) => e.itemId === 'handaxe')?.qty).toBe(2);
    expect(c.coins.gp).toBe(20);
    expect(c.story.wants).toBe('Honor');
  });

  it('rejects files that are not character sheets', async () => {
    expect((await readCharacterSheet(new TextEncoder().encode('{"a":1}'))).ok).toBe(false);
    const blank = await PDFDocument.create();
    blank.addPage();
    expect((await readCharacterSheet(await blank.save())).ok).toBe(false);
    expect((await readCharacterSheet(template)).ok).toBe(false);
  });

  it('matches the longest whole-word name', () => {
    const list = [{ id: 'elf', n: 'Elf' }, { id: 'high', n: 'High Elf' }];
    expect(bestMatch('a High Elf wizard', list, (e) => [e.n])?.id).toBe('high');
    expect(bestMatch('Shelf', list, (e) => [e.n])).toBeUndefined();
  });
});

