import { describe, expect, it } from 'vitest';
import { derive, evalFormula, pointBuySpent, proficiencyBonus } from '../../src/engine/calculator';
import { make } from '../helpers';

const fighterScores = { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 };

describe('2014 core math', () => {
  it('proficiency bonus by level', () => {
    expect([1, 4, 5, 8, 9, 13, 17, 20].map(proficiencyBonus)).toEqual([2, 2, 3, 3, 4, 5, 6, 6]);
  });

  it('point buy costs', () => {
    expect(pointBuySpent({ str: 15, dex: 15, con: 15, int: 8, wis: 8, cha: 8 })).toBe(27);
    expect(pointBuySpent({ str: 14, dex: 14, con: 13, int: 12, wis: 10, cha: 8 })).toBe(7 + 7 + 5 + 4 + 2);
  });

  it('resource formulas', () => {
    const mods = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 3 };
    expect(evalFormula('mod:cha|1', 1, mods, 2)).toBe(3);
    expect(evalFormula('mod:cha|1', 1, { ...mods, cha: -1 }, 2)).toBe(1);
    expect(evalFormula('1+mod:cha', 1, mods, 2)).toBe(4);
    expect(evalFormula('level*5', 3, mods, 2)).toBe(15);
    expect(evalFormula('table:2,2,3', 3, mods, 2)).toBe(3);
  });
});

describe('derive()', () => {
  it('standard human fighter gets +1 to all scores and correct HP', () => {
    const d = derive(make({ classId: 'fighter', baseScores: fighterScores }));
    expect(d.scores).toEqual({ str: 16, dex: 14, con: 15, int: 9, wis: 13, cha: 11 });
    expect(d.hpMax).toBe(10 + 2);
    expect(d.saves.str.proficient).toBe(true);
    expect(d.saves.dex.proficient).toBe(false);
  });

  it('average HP per level uses ⌊HD/2⌋+1 and hill dwarf adds +1/level', () => {
    const c = make({ raceId: 'dwarf', subraceId: 'hill', classId: 'cleric', level: 3, baseScores: { ...fighterScores, con: 14 } });
    // CON 14 + 2 (dwarf) = 16 → +3. Level 1: 8+3, levels 2–3: (5+3)×2, +1×3 = 11 + 16 + 3 = 30
    expect(derive(c).hpMax).toBe(30);
  });

  it('Tough adds +2 HP per level via a feat slot', () => {
    const c = make({
      raceId: 'human', subraceId: 'variant', classId: 'fighter', level: 2, baseScores: fighterScores,
      feats: [{ slotId: 'race:race', featId: 'tough' }],
    });
    const base = derive({ ...c, feats: [] }).hpMax;
    expect(derive(c).hpMax).toBe(base + 4);
  });

  it('barbarian unarmored defense allows a shield, monk does not', () => {
    const scores = { str: 15, dex: 14, con: 16, int: 8, wis: 14, cha: 8 };
    const barb = make({ classId: 'barbarian', baseScores: scores, inventory: [{ uid: 's', itemId: 'shield', qty: 1, equipped: true }] });
    // human +1: DEX 15 (+2), CON 17 (+3) → 15 + shield 2
    expect(derive(barb).ac).toBe(17);
    const monk = make({ classId: 'monk', baseScores: scores });
    // DEX 15 (+2), WIS 15 (+2) → 14
    expect(derive(monk).ac).toBe(14);
    const monkShield = make({ classId: 'monk', baseScores: scores, inventory: [{ uid: 's', itemId: 'shield', qty: 1, equipped: true }] });
    expect(derive(monkShield).ac).toBe(10 + 2 + 2);
  });

  it('heavy armor ignores DEX, applies STR minimum speed penalty and Defense style', () => {
    const c = make({
      classId: 'fighter', baseScores: { ...fighterScores, str: 11 },
      choices: { 'class:fighter:fighterStyle': ['defense'] },
      inventory: [{ uid: 'a', itemId: 'chainMail', qty: 1, equipped: true }],
    });
    const d = derive(c);
    expect(d.ac).toBe(17);
    expect(d.speed).toBe(20);
    expect(d.stealthDisadvantage).toBe(true);
  });

  it('draconic sorcerer: AC 13 + DEX and +1 HP per level', () => {
    const c = make({ classId: 'sorcerer', subclassByClass: { sorcerer: 'draconic' }, baseScores: { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 } });
    const d = derive(c);
    expect(d.ac).toBe(13 + 2);
    expect(d.hpMax).toBe(6 + 2 + 1);
  });

  it('wood elf speed 35; monk unarmored movement scales', () => {
    expect(derive(make({ raceId: 'elf', subraceId: 'wood', classId: 'wizard' })).speed).toBe(35);
    expect(derive(make({ classId: 'monk', level: 6 })).speed).toBe(45);
    expect(derive(make({ classId: 'monk', level: 18 })).speed).toBe(60);
  });

  it('Alert and Jack of All Trades modify initiative', () => {
    const scores = { str: 10, dex: 14, con: 10, int: 10, wis: 10, cha: 10 };
    const alert = make({ subraceId: 'variant', classId: 'rogue', baseScores: scores, feats: [{ slotId: 'race:race', featId: 'alert' }] });
    expect(derive(alert).initiative).toBe(2 + 5);
    const bard = make({ classId: 'bard', level: 2, baseScores: scores });
    // DEX 15 (+2) + ½ PB (1)
    expect(derive(bard).initiative).toBe(2 + 1);
  });

  it('rogue expertise doubles proficiency', () => {
    const c = make({
      classId: 'rogue', baseScores: { str: 8, dex: 15, con: 12, int: 12, wis: 12, cha: 12 },
      choices: { 'class:rogue:skills': ['stealth', 'perception', 'acrobatics', 'insight'], 'class:rogue:rogueExpertise1': ['stealth', 'perception'] },
    });
    const d = derive(c);
    expect(d.skills.stealth.bonus).toBe(3 + 4);
    expect(d.skills.acrobatics.bonus).toBe(3 + 2);
    expect(d.passive.perception).toBe(10 + 1 + 4);
  });

  it('flexible Tasha ASIs replace racial bonuses', () => {
    const c = make({
      raceId: 'halfOrc', classId: 'wizard', asiMode: 'tasha',
      choices: { 'race:asiPattern': ['2-1'], 'race:flex2': ['int'], 'race:flex1': ['dex'] },
      baseScores: { str: 8, dex: 14, con: 14, int: 15, wis: 12, cha: 10 },
    });
    const d = derive(c);
    expect(d.scores.int).toBe(17);
    expect(d.scores.str).toBe(8);
    expect(d.scores.dex).toBe(15);
  });

  it('half-feat +1 applies to derived stats (Resilient also grants the save)', () => {
    const c = make({
      subraceId: 'variant', classId: 'wizard', baseScores: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 },
      choices: { 'race:variantHuman': ['int', 'dex'] },
      feats: [{ slotId: 'race:race', featId: 'resilient' }],
    });
    const withChoice = { ...c, choices: { ...c.choices, 'feat:race:race:resilient': ['con'] } };
    const d = derive(withChoice);
    expect(d.scores.con).toBe(14);
    expect(d.saves.con.proficient).toBe(true);
  });

  it('weapon attacks use finesse, proficiency and Archery', () => {
    const c = make({
      classId: 'fighter', baseScores: { str: 10, dex: 15, con: 14, int: 8, wis: 12, cha: 10 },
      choices: { 'class:fighter:fighterStyle': ['archery'] },
      inventory: [
        { uid: '1', itemId: 'rapier', qty: 1, equipped: true },
        { uid: '2', itemId: 'longbow', qty: 1, equipped: true },
      ],
    });
    const [rapier, bow] = derive(c).attacks;
    expect(rapier.bonus).toBe(3 + 2);
    expect(bow.bonus).toBe(3 + 2 + 2);
    expect(rapier.damage).toBe('1d8+3');
  });

  it('ASI picks raise abilities only when the slot is unlocked', () => {
    const c = make({ classId: 'fighter', level: 3, baseScores: fighterScores, asiPicks: { 'class:fighter:asi4': ['str', 'str'] } });
    expect(derive(c).scores.str).toBe(16);
    expect(derive({ ...c, level: 4 }).scores.str).toBe(18);
  });
});
