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
import { fmt, weaponAttack, type Attack, type Derived } from './calculator';
import { averageDice, evalDice, formatDice, hasDice, type DicePool } from './diceExpr';
import { abilityShortFor, t, tl } from '../i18n';

export interface RollLine {
  label: string;
  value: string;
  /** Exact dice expression to roll (e.g. "2d10" for "2d10 ugnies"), omitted for flat numbers/placeholders. */
  roll?: string;
  note?: string;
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
  /** "+1d6 už kiekvieną aukštesnį lizdo lygį". */
  upcast?: string;
}

export interface AbilityContext {
  d: Derived;
  level: number;
  /** Ability behind spell DC / spell attack / "mod" (class casting ability, or the grant's). */
  spellAbility?: Ability;
  /** Weapon cards: attack with this weapon instead of the first equipped one. */
  weapon?: Item;
}

const DAMAGE_LT: Record<string, string> = {
  fire: 'ugnies', cold: 'šalčio', lightning: 'žaibo', thunder: 'griaustinio', acid: 'rūgšties', poison: 'nuodų',
  necrotic: 'nekrozinė', radiant: 'spinduliavimo', force: 'jėgos', psychic: 'psichinė',
  slashing: 'kertamoji', piercing: 'durtinė', bludgeoning: 'smūginė',
  var: 'pasirinkto tipo', weapon: 'ginklo tipo', breath: 'protėvio stichijos',
};

const OUTCOME: Record<string, string> = {
  half: 'pavykus — perpus žalos',
  neg: 'pavykus — poveikio išvengia',
  negdmg: 'pavykus — jokios žalos',
  repeat: 'pavykus išvengia; paveiktas kartoja metimą kiekvieno savo ėjimo pabaigoje',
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
    ...Object.fromEntries(ABILITIES.map((a) => [`s_${a}`, d.scores[a]])),
  };
}

function poolText(p: DicePool): { value: string; note?: string } {
  if (!hasDice(p)) return { value: String(p.flat) };
  const avg = averageDice(p);
  return { value: formatDice(p), note: `vid. ${Number.isInteger(avg) ? avg : avg.toFixed(1).replace('.', ',')}` };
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

/** The attack the card refers to: its own weapon, else the first equipped one. */
function pickAttack(ctx: AbilityContext): Attack | undefined {
  if (ctx.weapon?.weapon) {
    const equipped = ctx.d.attacks.find((a) => a.itemId === ctx.weapon!.id);
    return equipped ?? weaponAttack(ctx.weapon, ctx.d);
  }
  return ctx.d.attacks[0];
}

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

  const evalOr = (expr: string): DicePool | undefined => {
    try {
      return evalDice(expr, vars);
    } catch {
      return undefined;
    }
  };

  for (const raw of info.roll.split(';').map((s) => s.trim()).filter(Boolean)) {
    const [kind, ...rest] = raw.split(':');
    const arg = rest[0] ?? '';
    const tail = rest.slice(1);
    switch (kind) {
      case 'atk': {
        attacked = true;
        if (arg === 'weapon') {
          const a = pickAttack(ctx);
          const v = a ? `d20 ${fmt(a.bonus)}` : 'd20 + ginklo premija';
          yours.push(a
            ? { label: `Ginklo ataka — ${a.name}`, value: v, roll: v, note: a.proficient ? 'prieš taikinio ŠK' : 'prieš taikinio ŠK; neįgudęs — be ĮP' }
            : { label: 'Ginklo ataka', value: v, note: 'paimkite ginklą į rankas, kad matytumėte tikslų skaičių' });
        } else if (arg === 'unarmed') {
          const v = `d20 ${fmt(ctx.d.pb + ctx.d.mods.str)}`;
          yours.push({ label: 'Smūgis be ginklo', value: v, roll: v, note: 'prieš taikinio ŠK' });
        } else if (arg === 'martial') {
          const v = `d20 ${fmt(ctx.d.pb + Math.max(ctx.d.mods.str, ctx.d.mods.dex))}`;
          yours.push({ label: 'Kovos menų smūgis', value: v, roll: v, note: 'prieš taikinio ŠK' });
        } else {
          const atk = spell ? ctx.d.pb + ctx.d.mods[spell] : ctx.d.pb;
          const v = `d20 ${fmt(atk)}`;
          yours.push({ label: 'Burto ataka', value: v, roll: v, note: 'prieš taikinio ŠK' });
        }
        break;
      }
      case 'dmg': {
        const type = tail[0] ?? '';
        const label = tail.slice(1).join(':') || 'Žala';
        if (arg === 'weapon') {
          const a = pickAttack(ctx);
          const p = a ? evalOr(a.damage) : undefined;
          const t = a ? DAMAGE_LT[a.type] ?? a.type : 'ginklo tipo';
          yours.push(p
            ? { label, value: `${formatDice(p)} ${t}`, roll: hasDice(p) ? formatDice(p) : undefined, note: poolText(p).note }
            : { label, value: 'ginklo žala', note: 'paimkite ginklą į rankas' });
          break;
        }
        const p = evalOr(arg);
        const t = DAMAGE_LT[type] ?? type;
        if (p) {
          const pt = poolText(p);
          yours.push({ label, value: `${pt.value} ${t}`.trim(), roll: hasDice(p) ? formatDice(p) : undefined, note: pt.note });
        }
        break;
      }
      case 'heal':
      case 'thp':
      case 'bonus':
      case 'val': {
        const p = evalOr(arg);
        if (!p) break;
        const label = tail.join(':') || (kind === 'heal' ? 'Gydymas' : kind === 'thp' ? 'Laikinos gyvybės' : kind === 'bonus' ? 'Priedas' : 'Reikšmė');
        const t = poolText(p);
        yours.push({ label, value: kind === 'bonus' ? `+${t.value}` : t.value, roll: hasDice(p) ? formatDice(p) : undefined, note: t.note });
        break;
      }
      case 'check': {
        const c = checkFor(arg, ctx);
        const v = `d20 ${fmt(c.bonus)}`;
        yours.push({ label: tail.join(':') || `${c.label} patikrinimas`, value: v, roll: v });
        break;
      }
      case 'selfsave': {
        const note = tail.join(':') || undefined;
        if (arg === 'any') {
          yours.push({ label: 'Jūsų gelbėjimosi metimai', value: 'd20 + atitinkama premija', note });
        } else {
          const s = ctx.d.saves[arg as Ability];
          const v = `d20 ${fmt(s.bonus)}`;
          yours.push({ label: `Jūsų ${ABILITY_SHORT(arg as Ability)} gelbėjimasis`, value: v, roll: v, note });
        }
        break;
      }
      case 'contest': {
        const [mine, other = ''] = arg.split('/');
        const c = checkFor(mine, ctx);
        const v = `d20 ${fmt(c.bonus)}`;
        yours.push({ label: `${c.label} patikrinimas`, value: v, roll: v, note: 'priešpriešinis patikrinimas' });
        theirs.push({ label: 'Taikinys priešinasi', value: other.split(',').map(checkName).join(' arba '), note: 'laimi didesnis rezultatas; lygiosios — nieko nepasikeičia' });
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
          label: `${ABILITY_SHORT(arg as Ability)} gelbėjimasis`,
          value: dc !== undefined ? `SK ${dc}` : 'SK 8 + ĮP + savybė',
          note: OUTCOME[outcome] ?? outcome,
        });
        break;
      }
      case 'vs':
        theirs.push({ label: `${checkName(arg)} patikrinimas`, value: dc !== undefined ? `SK ${dc}` : 'SK', note: tail.join(':') || 'pavykus perpranta ar pastebi' });
        break;
      case 'passive':
        theirs.push({ label: 'Taikinio pasyvusis rodiklis', value: checkName(arg), note: tail.join(':') || 'jūsų rezultatas turi jį viršyti' });
        break;
      case 'their':
        theirs.push({ label: 'Taikinys', value: [arg, ...tail].join(':') });
        break;
      case 'up': {
        const p = evalOr(arg);
        if (p) upcast = `+${formatDice(p)} už kiekvieną aukštesnį lizdo lygį`;
        break;
      }
    }
  }

  if (yours.length === 0) yours.push({ label: 'Metimo nereikia', value: '—' });
  if (theirs.length === 0) {
    theirs.push(attacked
      ? { label: 'Taikinys nemeta', value: '—', note: 'jūsų atakos metimas lyginamas su jo ŠK' }
      : { label: 'Taikinys nemeta', value: '—' });
  }

  return {
    kinds: info.kinds.map((id) => ({ id, label: ABILITY_KIND_LABEL[id] ?? id })),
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
