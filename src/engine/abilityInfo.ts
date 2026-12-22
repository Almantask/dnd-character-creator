/**
 * Turns an ability card (data/abilities) into exact numbers for one character:
 * target · range · area, effect, your roll and what the target rolls.
 *
 * Roll segments (`;`-separated):
 *   atk                     spell attack: d20 + PB + spell mod vs AC
 *   atk:weapon              the character's (or the card's) weapon attack
 *   atk:unarmed             unarmed strike: d20 + PB + STR
 *   dmg:EXPR:type[:label]   damage; EXPR "weapon" = the weapon's own damage
 *   heal:EXPR[:label]       healing
 *   thp:EXPR[:label]        temporary hit points
 *   bonus:EXPR[:label]      a die added to someone's roll
 *   val:EXPR:label          any other number (AC, uses, beams…)
 *   check:skill|ability|mod[:label]   your ability check
 *   contest:yours/theirs[,theirs2]    opposed check
 *   dc:EXPR                 save DC for the following save/vs (default: spell DC)
 *   save:ability:outcome    the target's saving throw (half|neg|negdmg|repeat or free text)
 *   vs:skill                the target's check against your DC (e.g. to see through an illusion)
 *   passive:skill           compared against the target's passive score
 *   their:text              free text for the target's side
 *   up:EXPR                 extra per higher spell slot
 * EXPR variables: str dex con int wis cha (modifiers), mod (spell ability), pb, lvl, ac,
 * cantrip (1–4 cantrip dice), ma (martial arts die), rage, bi (bardic die), sup (superiority die).
 */
import glossary from '../data/glossary-lt.json';
import { ABILITY_KIND_LABEL, type AbilityInfo, type AbilityKind } from '../data/abilities/types';
import type { Ability, Item, SkillId } from '../data/types';
import { ABILITIES } from '../data/types';
import { ITEM_BY_ID } from '../data/equipment';
import { fmt, weaponAttack, type Attack, type Derived } from './calculator';
import { averageDice, evalDice, formatDice, hasDice, type DicePool } from './diceExpr';
import { abilityShortFor, t, tl } from '../i18n';

export interface RollLine {
  label: string;
  value: string;
  /** Exact dice expression to roll (e.g. "2d10" for "2d10 ugnies"), omitted for flat numbers/placeholders. */
  roll?: string;
  note?: string;
  /** Healing / temp HP lines can be applied to the sheet's HP from the roll log. */
  apply?: 'heal' | 'thp';
}

export interface ResolvedAbility {
  kinds: { id: AbilityKind; label: string }[];
  target: string;
  range: string;
  area: string;
  effect: string;
  visual: string;
  yours: RollLine[];
  theirs: RollLine[];
  /** "+1d6 už kiekvieną aukštesnį krūvio lygį". */
  upcast?: string;
}

export interface AbilityContext {
  d: Derived;
  level: number;
  /** Ability behind spell DC / spell attack / "mod" (class casting ability, or the grant's). */
  spellAbility?: Ability;
  /** Weapon cards: attack with this weapon instead of the first equipped one. */
  weapon?: Item;
  /** Spell cards: the spell's own level (for Disciple of Life and upcasting). */
  spellLevel?: number;
  /** Spell cards: the slot level it is cast at (pact slots, racial "as a 2nd-level spell"). */
  castLevel?: number;
}

const DAMAGE_NAMES: Record<string, { lt: string; en: string }> = {
  fire: { lt: 'ugnies', en: 'fire' }, cold: { lt: 'šalčio', en: 'cold' }, lightning: { lt: 'žaibo', en: 'lightning' },
  thunder: { lt: 'griaustinio', en: 'thunder' }, acid: { lt: 'rūgšties', en: 'acid' }, poison: { lt: 'nuodų', en: 'poison' },
  necrotic: { lt: 'nekrozinė', en: 'necrotic' }, radiant: { lt: 'spinduliavimo', en: 'radiant' }, force: { lt: 'magiškos jėgos', en: 'force' },
  psychic: { lt: 'psichinė', en: 'psychic' }, slashing: { lt: 'kertamoji', en: 'slashing' }, piercing: { lt: 'durtinė', en: 'piercing' },
  bludgeoning: { lt: 'smūginė', en: 'bludgeoning' }, var: { lt: 'pasirinkto tipo', en: 'of a chosen type' },
  weapon: { lt: 'ginklo tipo', en: 'weapon type' }, breath: { lt: 'protėvio stichijos', en: 'ancestral element' },
};
const damageName = (k: string) => (DAMAGE_NAMES[k] ? tl(DAMAGE_NAMES[k]) : k);

const OUTCOME: Record<string, { lt: string; en: string }> = {
  half: { lt: 'pavykus — perpus žalos', en: 'on success — half damage' },
  neg: { lt: 'pavykus — poveikio išvengia', en: 'on success — no effect' },
  negdmg: { lt: 'pavykus — jokios žalos', en: 'on success — no damage' },
  repeat: { lt: 'pavykus išvengia; paveiktas kartoja metimą kiekvieno savo ėjimo pabaigoje', en: 'avoids on success; an affected target repeats the save at the end of each of its turns' },
};

const KIND_LABEL_EN: Record<string, string> = {
  dmg: 'Damage', heal: 'Healing', cc: 'Control', buff: 'Buff', debuff: 'Debuff', def: 'Defense',
  move: 'Movement', util: 'Utility', summon: 'Summoning', sense: 'Senses', social: 'Social', passive: 'Passive trait',
};

const ABILITY_SHORT = (a: Ability) => abilityShortFor(a, glossary.abilities[a].short);
const SKILLS = glossary.skills as Record<SkillId, { lt: string; en: string; ability: Ability }>;

const step = (lvl: number, table: [number, number][]) => table.reduce((v, [from, val]) => (lvl >= from ? val : v), table[0][1]);

export function abilityVars(ctx: AbilityContext): Record<string, number> {
  const { d, level } = ctx;
  const spell = ctx.spellAbility ?? d.casting?.sc.ability;
  return {
    ...d.mods,
    mod: spell ? d.mods[spell] : 0,
    pb: d.pb,
    lvl: level,
    ac: d.ac,
    cantrip: step(level, [[1, 1], [5, 2], [11, 3], [17, 4]]),
    ma: step(level, [[1, 4], [5, 6], [11, 8], [17, 10]]),
    rage: step(level, [[1, 2], [9, 3], [16, 4]]),
    bi: step(level, [[1, 6], [5, 8], [10, 10], [15, 12]]),
    sup: step(level, [[1, 8], [10, 10], [18, 12]]),
    breath: step(level, [[1, 2], [6, 3], [11, 4], [16, 5]]),
    /** Song of Rest die. */
    sr: step(level, [[1, 6], [9, 8], [13, 10], [17, 12]]),
    /** Agonizing Blast: + CHA to each Eldritch Blast beam. */
    agon: d.agg.perks?.has('agonizingBlast') ? d.mods.cha : 0,
    ...Object.fromEntries(ABILITIES.map((a) => [`s_${a}`, d.scores[a]])),
  };
}

function poolText(p: DicePool): { value: string; note?: string } {
  if (!hasDice(p)) return { value: String(p.flat) };
  const avg = averageDice(p);
  return { value: formatDice(p), note: `${t('vid.', 'avg.')} ${Number.isInteger(avg) ? avg : avg.toFixed(1).replace('.', ',')}` };
}

function checkFor(id: string, ctx: AbilityContext): { label: string; bonus: number } {
  const { d } = ctx;
  if (id in SKILLS) return { label: `${tl(SKILLS[id as SkillId])} (${ABILITY_SHORT(SKILLS[id as SkillId].ability as Ability)})`, bonus: d.skills[id as SkillId].bonus };
  if ((ABILITIES as string[]).includes(id)) return { label: tl(glossary.abilities[id as Ability]), bonus: d.mods[id as Ability] };
  if (id === 'init') return { label: t('Iniciatyva', 'Initiative'), bonus: d.initiative };
  const spell = ctx.spellAbility ?? d.casting?.sc.ability;
  if (id === 'mod' && spell) return { label: `${tl(glossary.abilities[spell])} (${t('burtų savybė', 'spellcasting ability')})`, bonus: d.mods[spell] };
  return { label: id, bonus: 0 };
}

const checkName = (id: string) =>
  id in SKILLS ? tl(SKILLS[id as SkillId]) : (ABILITIES as string[]).includes(id) ? tl(glossary.abilities[id as Ability]) : id === 'mod' ? t('burtų savybė', 'spellcasting ability') : id;

const POLEARMS = new Set(['glaive', 'halberd', 'quarterstaff', 'spear', 'pike']);
/** Which equipped weapons a card means: `atk:weapon/melee`, `/ranged`, `/crossbow`, `/heavy`, `/polearm`, `/light`. */
function weaponMatches(item: Item | undefined, filter: string): boolean {
  const w = item?.weapon;
  if (!w) return false;
  switch (filter) {
    case 'melee': return !w.ranged;
    case 'ranged': return w.ranged;
    case 'crossbow': return item!.id.toLowerCase().includes('crossbow');
    case 'heavy': return w.properties.includes('heavy') && !w.ranged;
    case 'polearm': return POLEARMS.has(item!.id);
    case 'light': return w.properties.includes('light') && !w.ranged;
    default: return true;
  }
}

/** The attack the card refers to: its own weapon, else the first equipped one that fits the card. */
function pickAttack(ctx: AbilityContext, filter = ''): Attack | undefined {
  if (ctx.weapon?.weapon) {
    const equipped = ctx.d.attacks.find((a) => a.itemId === ctx.weapon!.id);
    return equipped ?? weaponAttack(ctx.weapon, ctx.d);
  }
  if (!filter) return ctx.d.attacks[0];
  return ctx.d.attacks.find((a) => weaponMatches(ITEM_BY_ID[a.itemId], filter));
}

const FILTER_HINT: Record<string, { lt: string; en: string }> = {
  melee: { lt: 'artimos kovos ginklą', en: 'a melee weapon' },
  ranged: { lt: 'nuotolinį ginklą', en: 'a ranged weapon' },
  crossbow: { lt: 'arbaletą', en: 'a crossbow' },
  heavy: { lt: 'sunkųjį artimos kovos ginklą', en: 'a heavy melee weapon' },
  polearm: { lt: 'ietį, alebardą, sovnią ar lazdą', en: 'a glaive, halberd, pike, quarterstaff or spear' },
  light: { lt: 'lengvą artimos kovos ginklą', en: 'a light melee weapon' },
};

export function resolveAbility(
  info: AbilityInfo,
  ctx: AbilityContext,
  fallback: { range?: string; summary?: string } = {},
): ResolvedAbility {
  const vars = abilityVars(ctx);
  const spell = ctx.spellAbility ?? ctx.d.casting?.sc.ability;
  let dc = spell ? 8 + ctx.d.pb + ctx.d.mods[spell] : undefined;
  const yours: RollLine[] = [];
  const theirs: RollLine[] = [];
  let attacked = false;
  let upcast: string | undefined;
  /** Damage/heal/temp-HP pools, so `up:` can fold higher-slot dice into them. */
  const pools: { idx: number; pool: DicePool; suffix: string }[] = [];
  const extraLevels = ctx.spellLevel && ctx.castLevel ? Math.max(0, ctx.castLevel - ctx.spellLevel) : 0;
  const lifeBonus = ctx.spellLevel && ctx.spellLevel > 0 && ctx.d.agg.perks?.has('discipleOfLife') ? 2 + (ctx.castLevel ?? ctx.spellLevel) : 0;

  const evalOr = (expr: string): DicePool | undefined => {
    try {
      return evalDice(expr, vars);
    } catch {
      return undefined;
    }
  };

  /** Weapon filter of the card's `atk:weapon/<filter>`, reused by `dmg:weapon`. */
  let weaponFilter = '';
  for (const raw of info.roll.split(';').map((s) => s.trim()).filter(Boolean)) {
    const [kind, ...rest] = raw.split(':');
    const arg = rest[0] ?? '';
    const tail = rest.slice(1);
    switch (kind) {
      case 'atk': {
        attacked = true;
        if (arg === 'weapon' || arg.startsWith('weapon/')) {
          weaponFilter = arg.split('/')[1] ?? '';
          const a = pickAttack(ctx, weaponFilter);
          const v = a ? `d20 ${fmt(a.bonus)}` : t('d20 + ginklo premija', 'd20 + weapon bonus');
          const hint = FILTER_HINT[weaponFilter];
          yours.push(a
            ? { label: `${t('Ginklo ataka', 'Weapon attack')} — ${a.name}`, value: v, roll: v, note: a.proficient ? t('prieš taikinio ŠK', 'vs. target AC') : t('prieš taikinio ŠK; neįgudęs — be ĮP', 'vs. target AC; not proficient — no PB') }
            : { label: t('Ginklo ataka', 'Weapon attack'), value: v, note: hint ? t(`paimkite į rankas ${hint.lt}, kad matytumėte tikslų skaičių`, `equip ${hint.en} to see the exact number`) : t('paimkite ginklą į rankas, kad matytumėte tikslų skaičių', 'equip a weapon to see the exact number') });
        } else if (arg === 'unarmed') {
          const v = `d20 ${fmt(ctx.d.pb + ctx.d.mods.str)}`;
          yours.push({ label: t('Smūgis be ginklo', 'Unarmed strike'), value: v, roll: v, note: t('prieš taikinio ŠK', 'vs. target AC') });
        } else if (arg === 'martial') {
          const v = `d20 ${fmt(ctx.d.pb + Math.max(ctx.d.mods.str, ctx.d.mods.dex))}`;
          yours.push({ label: t('Kovos menų smūgis', 'Martial arts strike'), value: v, roll: v, note: t('prieš taikinio ŠK', 'vs. target AC') });
        } else {
          const atk = spell ? ctx.d.pb + ctx.d.mods[spell] : ctx.d.pb;
          const v = `d20 ${fmt(atk)}`;
          yours.push({ label: t('Burto ataka', 'Spell attack'), value: v, roll: v, note: t('prieš taikinio ŠK', 'vs. target AC') });
        }
        break;
      }
      case 'dmg': {
        const type = tail[0] ?? '';
        const label = tail.slice(1).join(':') || t('Žala', 'Damage');
        if (arg === 'weapon') {
          const a = pickAttack(ctx, weaponFilter);
          const p = a ? evalOr(a.damage) : undefined;
          const ty = a ? damageName(a.type) : damageName('weapon');
          yours.push(p
            ? { label, value: `${formatDice(p)} ${ty}`, roll: formatDice(p), note: poolText(p).note }
            : { label, value: t('ginklo žala', 'weapon damage'), note: t('paimkite ginklą į rankas', 'equip a weapon') });
          break;
        }
        const p = evalOr(arg);
        const ty = damageName(type);
        if (p) {
          const pt = poolText(p);
          pools.push({ idx: yours.length, pool: p, suffix: ty });
          // Flat damage (an unarmed strike's 1) is rollable too, so it lands in the roll log.
          yours.push({ label, value: `${pt.value} ${ty}`.trim(), roll: formatDice(p), note: pt.note });
        }
        break;
      }
      case 'heal':
      case 'thp':
      case 'bonus':
      case 'val': {
        let p = evalOr(arg);
        if (!p) break;
        if (kind === 'heal' && lifeBonus) p = { dice: p.dice, flat: p.flat + lifeBonus };
        const label = tail.join(':') || (kind === 'heal' ? t('Gydymas', 'Healing') : kind === 'thp' ? t('Laikinos gyvybės', 'Temporary hit points') : kind === 'bonus' ? t('Priedas', 'Bonus') : t('Reikšmė', 'Value'));
        const pt = poolText(p);
        if (kind === 'heal' || kind === 'thp') pools.push({ idx: yours.length, pool: p, suffix: '' });
        yours.push({
          label,
          value: kind === 'bonus' ? `+${pt.value}` : pt.value,
          roll: hasDice(p) ? formatDice(p) : undefined,
          note: pt.note,
          ...(kind === 'heal' ? { apply: 'heal' as const } : kind === 'thp' ? { apply: 'thp' as const } : {}),
        });
        break;
      }
      case 'check': {
        const c = checkFor(arg, ctx);
        const v = `d20 ${fmt(c.bonus)}`;
        yours.push({ label: tail.join(':') || `${c.label} ${t('patikrinimas', 'check')}`, value: v, roll: v });
        break;
      }
      case 'selfsave': {
        const note = tail.join(':') || undefined;
        if (arg === 'any') {
          yours.push({ label: t('Tavo gelbėjimosi metimai', 'Your saving throws'), value: t('d20 + atitinkama premija', 'd20 + matching bonus'), note });
        } else {
          const s = ctx.d.saves[arg as Ability];
          const v = `d20 ${fmt(s.bonus)}`;
          yours.push({ label: t(`Tavo ${ABILITY_SHORT(arg as Ability)} gelbėjimasis`, `Your ${ABILITY_SHORT(arg as Ability)} save`), value: v, roll: v, note });
        }
        break;
      }
      case 'contest': {
        const [mine, other = ''] = arg.split('/');
        const c = checkFor(mine, ctx);
        const v = `d20 ${fmt(c.bonus)}`;
        yours.push({ label: `${c.label} ${t('patikrinimas', 'check')}`, value: v, roll: v, note: t('priešpriešinis patikrinimas', 'contested check') });
        theirs.push({ label: t('Taikinys priešinasi', 'Target resists'), value: other.split(',').map(checkName).join(t(' arba ', ' or ')), note: t('laimi didesnis rezultatas; lygiosios — nieko nepasikeičia', 'higher result wins; a tie changes nothing') });
        break;
      }
      case 'dc': {
        const p = evalOr(arg);
        if (p) dc = p.flat;
        break;
      }
      case 'save': {
        const outcome = tail.join(':');
        theirs.push({
          label: `${ABILITY_SHORT(arg as Ability)} ${t('gelbėjimasis', 'save')}`,
          value: dc !== undefined ? `${t('SK', 'DC')} ${dc}` : t('SK 8 + ĮP + savybė', 'DC 8 + PB + ability'),
          note: OUTCOME[outcome] ? tl(OUTCOME[outcome]) : outcome,
        });
        break;
      }
      case 'vs':
        theirs.push({ label: `${checkName(arg)} ${t('patikrinimas', 'check')}`, value: dc !== undefined ? `${t('SK', 'DC')} ${dc}` : t('SK', 'DC'), note: tail.join(':') || t('pavykus perpranta ar pastebi', 'on success sees through or notices it') });
        break;
      case 'passive':
        theirs.push({ label: t('Taikinio pasyvusis rodiklis', "Target's passive score"), value: checkName(arg), note: tail.join(':') || t('tavo rezultatas turi jį viršyti', 'your result must beat it') });
        break;
      case 'their':
        theirs.push({ label: t('Taikiniui', 'On the target'), value: [arg, ...tail].join(':') });
        break;
      case 'up': {
        const p = evalOr(arg);
        if (!p) break;
        upcast = t(`+${formatDice(p)} už kiekvieną aukštesnį krūvio lygį`, `+${formatDice(p)} per slot level above`);
        // Cast from a higher slot: fold the extra dice into every damage/heal line of the card.
        for (const lp of extraLevels ? pools : []) {
          const dice = new Map(lp.pool.dice);
          p.dice.forEach((n, sides) => dice.set(sides, (dice.get(sides) ?? 0) + n * extraLevels));
          const merged: DicePool = { dice, flat: lp.pool.flat + p.flat * extraLevels };
          const pt = poolText(merged);
          const line = yours[lp.idx];
          yours[lp.idx] = {
            ...line,
            value: `${pt.value} ${lp.suffix}`.trim(),
            roll: hasDice(merged) || line.roll ? formatDice(merged) : undefined,
            note: [pt.note, t(`${ctx.castLevel} lygio krūviu`, `at slot level ${ctx.castLevel}`)].filter(Boolean).join(' · '),
          };
        }
        break;
      }
    }
  }

  if (yours.length === 0) yours.push({ label: t('Metimo nereikia', 'No roll needed'), value: '—' });
  if (theirs.length === 0) {
    theirs.push(attacked
      ? { label: t('Taikinys nemeta', 'Target does not roll'), value: '—', note: t('tavo atakos metimas lyginamas su jo ŠK', 'your attack roll is compared to its AC') }
      : { label: t('Taikinys nemeta', 'Target does not roll'), value: '—' });
  }

  return {
    kinds: info.kinds.map((id) => ({ id, label: t(ABILITY_KIND_LABEL[id] ?? id, KIND_LABEL_EN[id] ?? id) })),
    target: info.target || '—',
    range: info.range || fallback.range || '—',
    area: info.area,
    effect: info.effect === '=' ? fallback.summary ?? '' : info.effect,
    visual: info.visual,
    yours,
    theirs,
    upcast,
  };
}
