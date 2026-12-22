import type { ChoiceEffect, ClassFeature, FeatureOption, Label } from '../types';

export const f = (level: number, lt: string, en: string, summary?: string, effects?: ChoiceEffect[]): ClassFeature => ({
  level, name: { lt, en }, summary, effects,
});

/** Build a 20-length table from [fromLevel, value] steps. */
export const steps = (...pairs: [number, number][]): number[] =>
  Array.from({ length: 20 }, (_, i) => {
    let v = 0;
    for (const [lvl, val] of pairs) if (i + 1 >= lvl) v = val;
    return v;
  });

export const opt = (id: string, lt: string, en: string, summary: string, effects?: ChoiceEffect[]): FeatureOption => ({
  id, name: { lt, en }, summary, effects,
});

export const choice = (id: string, label: Label, count: number, options: FeatureOption[]): ChoiceEffect => ({
  type: 'featureChoice', id, label, count, options,
});

/** Ability Score Improvement slot (player picks +2/+1+1 or a feat). */
export const asi = (level: number, id = `asi${level}`): ClassFeature =>
  f(level, 'Savybių pagerinimas', 'Ability Score Improvement', '+2 vienai arba +1 dviem savybėms, arba talentas.', [
    { type: 'featSlot', id },
  ]);

export const FIGHTING_STYLES = {
  archery: opt('archery', 'Šaudymas', 'Archery', '+2 atakai nuotoliniais ginklais.', [{ type: 'attackBonus', style: 'archery', value: 2 }]),
  defense: opt('defense', 'Gynyba', 'Defense', '+1 ŠK, kai vilki šarvus.', [{ type: 'acBonus', value: 1, whenArmored: true }]),
  dueling: opt('dueling', 'Dvikova', 'Dueling', '+2 žalai su vienarankiu ginklu, kai kita ranka laisva.', [{ type: 'attackBonus', style: 'dueling', value: 2 }]),
  greatWeapon: opt('greatWeapon', 'Dvirankis ginklas', 'Great Weapon Fighting', 'Kovojant dvirankiu ginklu, leidžia permesti 1 ir 2 žalos kauliukuose.'),
  protection: opt('protection', 'Apsauga', 'Protection', 'Reakcija su skydu: nepalankumas atakai prieš sąjungininką.'),
  twoWeapon: opt('twoWeapon', 'Kova dviem ginklais', 'Two-Weapon Fighting', 'Prideda savybės modifikatorių antrojo ginklo žalai.'),
  blindFighting: opt('blindFighting', 'Kova aklai', 'Blind Fighting (TCoE)', '10 pėdų aklaregystė.'),
  interception: opt('interception', 'Perėmimas', 'Interception (TCoE)', 'Reakcija: sumažina sąjungininkui daromą žalą 1d10 + ĮP.'),
  thrownWeapon: opt('thrownWeapon', 'Svaidomieji ginklai', 'Thrown Weapon Fighting (TCoE)', '+2 žalai svaidomaisiais ginklais.'),
  blessedWarrior: opt('blessedWarrior', 'Palaimintas karys', 'Blessed Warrior (TCoE)', 'Du vaidilos burteliai (CHA).', [{ type: 'spellChoice', id: 'blessedWarrior', count: 2, level: 0, fromClass: 'cleric', ability: 'cha' }]),
  unarmed: opt('unarmed', 'Kova be ginklo', 'Unarmed Fighting (TCoE)', 'Smūgiai 1d6/1d8 + gniaužtų žala.'),
};
