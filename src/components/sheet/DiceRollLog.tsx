import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { D20Icon } from './SheetOrnaments';
import { t } from '../../i18n';

export interface RollEntry {
  id: number;
  label: string;
  category?: string;
  formula: string;
  breakdown: string;
  total: number;
  nat?: 'crit' | 'fumble';
  note?: string;
  time: string;
  /** Healing / temp-HP / damage rolls can be applied to the sheet's HP. */
  apply?: 'heal' | 'thp' | 'damage';
  applied?: boolean;
  /** A log line without a roll (e.g. a spent spell slot). */
  info?: boolean;
}

export interface RollOptions {
  apply?: 'heal' | 'thp' | 'damage';
}

interface DiceRollContextValue {
  rollD20: (label: string, modifier: number, category?: string, note?: string) => void;
  /** Rolls a dice expression; returns the total, or null when the expression is not rollable. */
  rollExpr: (label: string, expr: string, category?: string, note?: string, opts?: RollOptions) => number | null;
  /** Adds a plain line to the log (no dice). */
  note: (label: string, text: string) => void;
}

/** HP hooks the sheet registers so roll-log entries can heal / hurt the character. */
export interface HpActions {
  heal: (n: number) => void;
  tempHp: (n: number) => void;
  damage: (n: number) => void;
}

const DiceRollCtx = createContext<DiceRollContextValue | null>(null);

let nextRollId = 1;

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

function fmtMod(n: number): string {
  if (n === 0) return '';
  return n > 0 ? ` + ${n}` : ` − ${Math.abs(n)}`;
}

function formatTime(): string {
  const d = new Date();
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

interface ParsedDice {
  terms: { count: number; sides: number; sign: 1 | -1 }[];
  flat: number;
}

/** Parses simple tabletop dice strings like "d20 + 5", "2d6 + 1d4 - 1", "1d8 − 2". */
export function parseDiceString(raw: string): ParsedDice | null {
  const cleaned = raw
    .replace(/\u2212/g, '-') // Unicode minus -> ASCII
    .replace(/\s+/g, '')
    .toLowerCase();
  if (!cleaned) return null;

  // Match signed tokens: either [+-]?(\d*)d(\d+) or [+-]?(\d+)
  const tokenRe = /([+-]?)(\d*d\d+|\d+)/g;
  const terms: ParsedDice['terms'] = [];
  let flat = 0;
  let matchedLen = 0;

  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(cleaned)) !== null) {
    if (m.index !== matchedLen) return null;
    matchedLen += m[0].length;
    const sign: 1 | -1 = m[1] === '-' ? -1 : 1;
    const body = m[2];
    if (body.includes('d')) {
      const [cStr, sStr] = body.split('d');
      const count = cStr ? parseInt(cStr, 10) : 1;
      const sides = parseInt(sStr, 10);
      if (!Number.isFinite(count) || !Number.isFinite(sides) || count <= 0 || count > 50 || sides < 2 || sides > 1000) {
        return null;
      }
      terms.push({ count, sides, sign });
    } else {
      const n = parseInt(body, 10);
      if (!Number.isFinite(n)) return null;
      flat += sign * n;
    }
  }

  // Flat damage ("1" for an unarmed strike) is still a valid roll, just with no dice.
  if (matchedLen !== cleaned.length || matchedLen === 0) return null;
  return { terms, flat };
}

export function DiceRollProvider({ children, hp }: { children: ReactNode; hp?: HpActions }) {
  const [entries, setEntries] = useState<RollEntry[]>([]);
  // Collapsed by default on phones so the log never hides the sheet; remembered per device.
  const [minimized, setMinimizedState] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('zc:rolllog:min');
      if (stored !== null) return stored === '1';
    } catch { /* private mode */ }
    return typeof window !== 'undefined' && window.matchMedia?.('(max-width: 640px)').matches;
  });
  const setMinimized = (fn: (m: boolean) => boolean) =>
    setMinimizedState((m) => {
      const next = fn(m);
      try { localStorage.setItem('zc:rolllog:min', next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  const applyEntry = (e: RollEntry) => {
    if (!hp || !e.apply || e.applied) return;
    const n = Math.max(0, e.total);
    if (e.apply === 'heal') hp.heal(n);
    else if (e.apply === 'thp') hp.tempHp(n);
    else hp.damage(n);
    setEntries((prev) => prev.map((x) => (x.id === e.id ? { ...x, applied: true } : x)));
  };

  const pushEntry = useCallback((entry: Omit<RollEntry, 'id' | 'time'>) => {
    setEntries((prev) => [
      { ...entry, id: nextRollId++, time: formatTime() },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const rollD20 = useCallback((label: string, modifier: number, category?: string, note?: string) => {
    const r = rollDie(20);
    const total = r + modifier;
    const nat = r === 20 ? 'crit' : r === 1 ? 'fumble' : undefined;
    const formula = `1d20${fmtMod(modifier)}`;
    const breakdown = `[${r}]${fmtMod(modifier)}`;
    pushEntry({ label, category, formula, breakdown, total, nat, note });
  }, [pushEntry]);

  const rollExpr = useCallback((label: string, expr: string, category?: string, note?: string, opts?: RollOptions): number | null => {
    const parsed = parseDiceString(expr);
    if (!parsed) return null;

    let total = parsed.flat;
    const formulaParts: string[] = [];
    const breakdownParts: string[] = [];
    let nat: 'crit' | 'fumble' | undefined;

    for (let i = 0; i < parsed.terms.length; i++) {
      const t = parsed.terms[i];
      const rolls = Array.from({ length: t.count }, () => rollDie(t.sides));
      const sum = rolls.reduce((a, b) => a + b, 0);
      total += t.sign * sum;

      const prefix = i === 0 ? (t.sign < 0 ? '−' : '') : (t.sign < 0 ? ' − ' : ' + ');
      formulaParts.push(`${prefix}${t.count}d${t.sides}`);
      breakdownParts.push(`${prefix}[${rolls.join(', ')}]`);

      if (parsed.terms.length === 1 && t.count === 1 && t.sides === 20 && t.sign === 1) {
        if (rolls[0] === 20) nat = 'crit';
        else if (rolls[0] === 1) nat = 'fumble';
      }
    }

    const formula = formulaParts.length ? `${formulaParts.join('')}${fmtMod(parsed.flat)}` : String(parsed.flat);
    const breakdown = breakdownParts.length ? `${breakdownParts.join('')}${fmtMod(parsed.flat)}` : String(parsed.flat);
    pushEntry({ label, category, formula, breakdown, total, nat, note, apply: opts?.apply });
    return total;
  }, [pushEntry]);

  const note = useCallback((label: string, text: string) => {
    pushEntry({ label, category: undefined, formula: text, breakdown: '', total: 0, info: true });
  }, [pushEntry]);

  const latest = entries[0];

  return (
    <DiceRollCtx.Provider value={{ rollD20, rollExpr, note }}>
      {children}

      <aside
        className="sheet-roll-log sheet-no-print"
        data-minimized={minimized ? 'true' : 'false'}
        aria-label={t('Kauliukų metimų žurnalas', 'Dice roll log')}
      >
        <div className="sheet-roll-log-head">
          <button
            type="button"
            className="sheet-roll-log-toggle"
            onClick={() => setMinimized((m) => !m)}
            aria-expanded={!minimized}
          >
            <D20Icon size={15} className="shrink-0" />
            <span className="font-bold tracking-wide">{t('Metimų žurnalas', 'Roll log')}</span>
            {entries.length > 0 && (
              <span className="sheet-roll-log-count num">{entries.length}</span>
            )}
            {minimized && latest && (
              <span className="sheet-roll-log-preview">
                <span className="truncate">{latest.label}:</span>
                <b
                  className="num"
                  data-nat={latest.nat}
                >
                  {latest.info ? '✓' : latest.total}
                </b>
              </span>
            )}
            <span className="sheet-roll-log-chevron" aria-hidden="true">
              {minimized ? '▲' : '▼'}
            </span>
          </button>

          {!minimized && entries.length > 0 && (
            <button
              type="button"
              className="sheet-roll-log-clear"
              onClick={() => setEntries([])}
              title={t('Išvalyti žurnalą', 'Clear log')}
            >
              {t('Išvalyti', 'Clear')}
            </button>
          )}
        </div>

        {!minimized && (
          <div className="sheet-roll-log-body" role="log" aria-live="polite">
            {entries.length === 0 ? (
              <p className="sheet-roll-log-empty">
                {t('Spustelėkite bet kurį įgūdį, gebėjimą, gelbėjimosi metimą, iniciatyvą, ataką ar burtą, kad mestumėte kauliuką.', 'Click any skill, ability, save, initiative, attack or spell to roll the dice.')}
              </p>
            ) : (
              <ul className="sheet-roll-log-list">
                {entries.map((e) => (
                  <li key={e.id} className="sheet-roll-log-item">
                    <div className="min-w-0 flex-1">
                      <div className="sheet-roll-log-title">
                        {e.category && <span className="sheet-roll-log-cat">{e.category}</span>}
                        <span className="truncate font-semibold">{e.label}</span>
                      </div>
                      <div className="sheet-roll-log-meta num">
                        <span>{e.formula}</span>
                        {e.breakdown && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{e.breakdown}</span>
                          </>
                        )}
                        {e.note && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{e.note}</span>
                          </>
                        )}
                      </div>
                    </div>
                    {hp && e.apply && (
                      <button
                        type="button"
                        className="sheet-roll-log-apply"
                        disabled={e.applied}
                        onClick={() => applyEntry(e)}
                      >
                        {e.applied
                          ? t('Pritaikyta ✓', 'Applied ✓')
                          : e.apply === 'heal'
                            ? t('+ prie GT', '+ to HP')
                            : e.apply === 'thp'
                              ? t('+ laik. GT', '+ temp HP')
                              : t('− iš GT', '− from HP')}
                      </button>
                    )}
                    <div className="sheet-roll-log-total num" data-nat={e.nat}>
                      {e.info ? '✓' : e.total}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </aside>
    </DiceRollCtx.Provider>
  );
}

export function useDiceRoll() {
  return useContext(DiceRollCtx);
}
