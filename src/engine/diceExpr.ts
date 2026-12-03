/**
 * Tiny dice-formula evaluator for ability cards: "2d6+mod", "(cantrip)d10", "1d(ma)+dex",
 * "ceil(lvl/2)d6", "8+pb+wis". Identifiers come from a variable map built from the character.
 * Output is a dice pool plus a flat modifier, so the UI can show "2d10 + 3 (vid. 14)".
 */

export interface DicePool {
  /** sides → count, e.g. { 10: 2 } for 2d10. */
  dice: Map<number, number>;
  flat: number;
}

type Token =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | ',' | '(' | ')' | 'd' };

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  const prevIsOperand = () => {
    const p = out[out.length - 1];
    return !!p && (p.t === 'num' || p.t === 'id' || (p.t === 'op' && p.v === ')'));
  };
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ') { i++; continue; }
    if (/\d/.test(ch)) {
      let j = i;
      while (j < src.length && /[\d.]/.test(src[j])) j++;
      out.push({ t: 'num', v: Number(src.slice(i, j)) });
      i = j;
      continue;
    }
    // "d" is the dice operator when followed by a digit or "(" (never part of an identifier then).
    if (ch === 'd' && /[\d(]/.test(src[i + 1] ?? '')) {
      if (!prevIsOperand()) out.push({ t: 'num', v: 1 });
      out.push({ t: 'op', v: 'd' });
      i++;
      continue;
    }
    if (/[a-z_]/i.test(ch)) {
      let j = i;
      while (j < src.length && /[a-z_0-9]/i.test(src[j])) j++;
      out.push({ t: 'id', v: src.slice(i, j) });
      i = j;
      continue;
    }
    if ('+-*/,()'.includes(ch)) {
      out.push({ t: 'op', v: ch as '+' });
      i++;
      continue;
    }
    throw new Error(`Bad character "${ch}" in "${src}"`);
  }
  return out;
}

const scalar = (n: number): DicePool => ({ dice: new Map(), flat: n });
const isScalar = (p: DicePool) => p.dice.size === 0;

function add(a: DicePool, b: DicePool, sign = 1): DicePool {
  const dice = new Map(a.dice);
  for (const [s, c] of b.dice) dice.set(s, (dice.get(s) ?? 0) + sign * c);
  return { dice, flat: a.flat + sign * b.flat };
}

function scale(p: DicePool, k: number): DicePool {
  const dice = new Map<number, number>();
  for (const [s, c] of p.dice) dice.set(s, c * k);
  return { dice, flat: p.flat * k };
}

const FUNCS: Record<string, (...xs: number[]) => number> = {
  ceil: Math.ceil,
  floor: Math.floor,
  max: Math.max,
  min: Math.min,
};

export function evalDice(src: string, vars: Record<string, number>): DicePool {
  const toks = tokenize(src);
  let pos = 0;
  const peek = () => toks[pos];
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v;
  const expect = (v: string) => {
    if (!isOp(v)) throw new Error(`Expected "${v}" in "${src}"`);
    pos++;
  };

  function expr(): DicePool {
    let left = term();
    while (isOp('+') || isOp('-')) {
      const sign = (toks[pos++] as { v: string }).v === '+' ? 1 : -1;
      left = add(left, term(), sign);
    }
    return left;
  }
  function term(): DicePool {
    let left = dice();
    while (isOp('*') || isOp('/')) {
      const op = (toks[pos++] as { v: string }).v;
      const right = dice();
      if (op === '*') {
        if (isScalar(right)) left = scale(left, right.flat);
        else if (isScalar(left)) left = scale(right, left.flat);
        else throw new Error(`Cannot multiply dice in "${src}"`);
      } else {
        if (!isScalar(left) || !isScalar(right)) throw new Error(`Cannot divide dice in "${src}"`);
        left = scalar(left.flat / right.flat);
      }
    }
    return left;
  }
  function dice(): DicePool {
    const left = unary();
    if (isOp('d')) {
      pos++;
      const right = unary();
      if (!isScalar(left) || !isScalar(right)) throw new Error(`Nested dice in "${src}"`);
      const count = Math.floor(left.flat);
      const sides = Math.floor(right.flat);
      return count > 0 && sides > 0 ? { dice: new Map([[sides, count]]), flat: 0 } : scalar(0);
    }
    return left;
  }
  function unary(): DicePool {
    if (isOp('-')) { pos++; return scale(unary(), -1); }
    if (isOp('+')) { pos++; return unary(); }
    return primary();
  }
  function primary(): DicePool {
    const tok = peek();
    if (!tok) throw new Error(`Unexpected end of "${src}"`);
    if (tok.t === 'num') { pos++; return scalar(tok.v); }
    if (tok.t === 'op' && tok.v === '(') {
      pos++;
      const v = expr();
      expect(')');
      return v;
    }
    if (tok.t === 'id') {
      pos++;
      if (FUNCS[tok.v] && isOp('(')) {
        pos++;
        const args = [expr()];
        while (isOp(',')) { pos++; args.push(expr()); }
        expect(')');
        if (!args.every(isScalar)) throw new Error(`Function on dice in "${src}"`);
        return scalar(FUNCS[tok.v](...args.map((a) => a.flat)));
      }
      if (!(tok.v in vars)) throw new Error(`Unknown variable "${tok.v}" in "${src}"`);
      return scalar(vars[tok.v]);
    }
    throw new Error(`Unexpected "${tok.v}" in "${src}"`);
  }

  const result = expr();
  if (pos !== toks.length) throw new Error(`Trailing input in "${src}"`);
  return { dice: result.dice, flat: Math.floor(result.flat) };
}

/** "2d10 + 1d6 + 3", "8", "1d4 − 1". */
export function formatDice(p: DicePool): string {
  const parts = [...p.dice.entries()]
    .filter(([, c]) => c > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([s, c]) => `${c}d${s}`);
  if (parts.length === 0) return String(p.flat);
  if (p.flat > 0) parts.push(`+ ${p.flat}`);
  if (p.flat < 0) parts.push(`− ${-p.flat}`);
  return parts.join(' + ').replace(/\+ ([+−])/g, '$1');
}

export function averageDice(p: DicePool): number {
  let avg = p.flat;
  for (const [s, c] of p.dice) avg += (c * (s + 1)) / 2;
  return avg;
}

export const hasDice = (p: DicePool) => [...p.dice.values()].some((c) => c > 0);
