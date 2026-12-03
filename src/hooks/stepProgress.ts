/** Pure completion maths for the Legend meter (kept separate so it is unit-testable without React). */
export function stepProgress(rows: { locked: boolean; done: boolean; current: boolean; missing: string[] }[]) {
  const visible = rows.filter((r) => !r.locked);
  const done = visible.filter((r) => r.done).length;
  const total = visible.length;
  const position = Math.max(0, visible.findIndex((r) => r.current));
  return {
    done,
    total,
    /** 0..1 */
    ratio: total === 0 ? 0 : done / total,
    /** 0-based position of the current step among visible steps. */
    position,
    missingTotal: visible.reduce((sum, r) => sum + r.missing.length, 0),
  };
}
