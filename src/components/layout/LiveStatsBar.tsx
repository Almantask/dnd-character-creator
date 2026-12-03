import { fmt } from '../../engine/calculator';
import { useDerived } from '../steps/shared';

export function LiveStatsBar() {
  const d = useDerived();
  const stats: [string, string, string][] = [
    ['GT', 'Gyvybės taškai (HP)', String(d.hpMax)],
    ['ŠK', 'Šarvų klasė (AC)', String(d.ac)],
    ['Inic.', 'Iniciatyva (Initiative)', fmt(d.initiative)],
    ['Greitis', 'Greitis (Speed)', `${d.speed} pėd.`],
    ['MP', 'Meistriškumo premija (Proficiency Bonus)', fmt(d.pb)],
    ['Pas. suv.', 'Pasyvus suvokimas (Passive Perception)', String(d.passive.perception)],
  ];
  return (
    <dl className="flex flex-wrap justify-center gap-2" aria-label="Veikėjo rodikliai">
      {stats.map(([short, long, v]) => (
        <div key={short} className="stat-chip" title={long}>
          <dt className="ui text-[0.7rem] uppercase tracking-wider text-bark">{short}</dt>
          <dd className="display text-lg leading-none">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
