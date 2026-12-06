/**
 * Table-play trackers (HP, temp HP, hit dice, death saves, resources, spell slots), saved with
 * the character so they survive navigation, reloads and phone app switches.
 */
import { useMemo } from 'react';
import type { Character, PlayState } from '../../data/types';
import type { Derived } from '../../engine/calculator';
import { useStore } from '../../store/characterStore';

export interface Play {
  hp: number;
  temp: number;
  usedHd: number;
  deathSucc: number;
  deathFail: number;
  inspired: boolean;
  spentRes: Record<string, number>;
  spentSlots: Record<string, number>;
  spentPact: number;
  set: (patch: PlayState | ((p: PlayState) => PlayState)) => void;
  setHp: (n: number) => void;
  /** Damage hits temporary HP first. */
  damage: (n: number) => void;
  heal: (n: number) => void;
  /** Temporary HP do not stack: keep the higher value. */
  tempHp: (n: number) => void;
  /** Mark one slot of `level` as used; false when none is left. */
  useSlot: (level: number) => boolean;
  slotsLeft: (level: number) => number;
  shortRest: () => void;
  longRest: () => void;
}

export function usePlay(c: Character, d: Derived): Play {
  const setPlay = useStore((s) => s.setPlay);
  const p = c.play ?? {};
  return useMemo(() => {
    const max = d.hpMax;
    const hp = Math.min(max, Math.max(0, p.hp ?? max));
    const temp = p.temp ?? 0;
    const set = (patch: PlayState | ((x: PlayState) => PlayState)) => setPlay(c.id, patch);
    const pact = d.casting?.pact;
    const slotMax = (lvl: number) => (pact ? (pact.level === lvl ? pact.count : 0) : (d.casting?.slots[lvl - 1] ?? 0));
    const spentSlots = p.spentSlots ?? {};
    const slotsLeft = (lvl: number) => (pact ? (pact.level === lvl ? pact.count - (p.spentPact ?? 0) : 0) : slotMax(lvl) - (spentSlots[lvl] ?? 0));
    return {
      hp,
      temp,
      usedHd: p.usedHd ?? 0,
      deathSucc: p.deathSucc ?? 0,
      deathFail: p.deathFail ?? 0,
      inspired: !!p.inspired,
      spentRes: p.spentRes ?? {},
      spentSlots,
      spentPact: p.spentPact ?? 0,
      set,
      setHp: (n) => set({ hp: Math.min(max, Math.max(0, n)) }),
      damage: (n) =>
        set((x) => {
          const t0 = x.temp ?? 0;
          const fromTemp = Math.min(t0, n);
          const cur = Math.min(max, x.hp ?? max);
          return { ...x, temp: t0 - fromTemp, hp: Math.max(0, cur - (n - fromTemp)) };
        }),
      heal: (n) =>
        set((x) => {
          const cur = Math.min(max, x.hp ?? max);
          // Any healing at 0 HP ends dying: reset death saves.
          return { ...x, hp: Math.min(max, cur + n), ...(cur === 0 && n > 0 ? { deathSucc: 0, deathFail: 0 } : {}) };
        }),
      tempHp: (n) => set((x) => ({ ...x, temp: Math.max(x.temp ?? 0, n) })),
      useSlot: (lvl) => {
        if (slotsLeft(lvl) <= 0) return false;
        if (pact) set((x) => ({ ...x, spentPact: (x.spentPact ?? 0) + 1 }));
        else set((x) => ({ ...x, spentSlots: { ...(x.spentSlots ?? {}), [lvl]: ((x.spentSlots ?? {})[lvl] ?? 0) + 1 } }));
        return true;
      },
      slotsLeft,
      shortRest: () =>
        set((x) => ({
          ...x,
          spentPact: 0,
          spentRes: Object.fromEntries(Object.entries(x.spentRes ?? {}).filter(([id]) => d.resources.find((r) => r.id === id)?.resetsOn !== 'short')),
        })),
      longRest: () =>
        set((x) => ({
          ...x,
          hp: undefined,
          temp: 0,
          deathSucc: 0,
          deathFail: 0,
          spentSlots: {},
          spentPact: 0,
          spentRes: {},
          // PHB: regain spent hit dice up to half your total (minimum 1).
          usedHd: Math.max(0, (x.usedHd ?? 0) - Math.max(1, Math.floor(c.level / 2))),
        })),
    };
  }, [c.id, c.level, c.play, d, setPlay]); // eslint-disable-line react-hooks/exhaustive-deps
}
