import { useMemo } from 'react';
import glossary from '../../data/glossary-lt.json';
import { SPELL_BY_ID } from '../../data/spells';
import type { Ability, Alignment, SkillId } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { derive, fmt, SKILLS } from '../../engine/calculator';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from '../../engine/character';
import { formatAnketa } from '../../engine/anketaFormatter';
import { useStore } from '../../store/characterStore';
import { itemName } from '../steps/Step8Equipment';
import { ITEM_BY_ID } from '../../data/equipment';
import { LANGUAGE_POOL, NATIVE_LANGUAGE } from '../../data/zemaiciai-1398';
import { Panel, StepHeading, abilityLabel, skillLabel } from '../ui';
import { PdfExportButton } from './PdfExportButton';
import { SheetAbilities } from './SheetAbilities';

const REST: Record<string, string> = { short: 'trumpas poilsis', long: 'ilgas poilsis', dawn: 'aušra' };

export function SheetView() {
  const sheetId = useStore((s) => s.sheetId);
  const c = useStore((s) => s.saved.find((x) => x.id === s.sheetId));
  const editSaved = useStore((s) => s.editSaved);
  const setView = useStore((s) => s.setView);
  const d = useMemo(() => (c ? derive(c) : null), [c]);
  if (!c || !d) return <p className="text-linen">Veikėjas nerastas ({sheetId}). <button type="button" className="underline" onClick={() => setView('gallery')}>Grįžti</button></p>;
  const spells = Object.values(c.spellsByClass).flatMap((s) => [...s.cantrips, ...s.known, ...s.prepared]);

  return (
    <div className="space-y-4">
      <StepHeading title={c.name || 'Bevardis'} subtitle={[raceLabel(c), classLabel(c), backgroundLabel(c)].filter(Boolean).join(' · ')}>
        <div className="flex gap-2">
          <button type="button" className="btn btn-dark" onClick={() => setView('gallery')}>← Mano veikėjai</button>
          <button type="button" className="btn btn-primary" onClick={() => editSaved(c.id)}>Redaguoti vedlyje</button>
          <PdfExportButton c={c} secretsToggle />
        </div>
      </StepHeading>
      <p className="text-linen/80 text-sm italic">Interaktyvus lapas ir lygio kėlimas — 5 etapas. Dabar rodoma santrauka; pilną lapą atsisiųskite PDF.</p>

      <div className="grid gap-4 lg:grid-cols-[14rem_1fr_1fr]">
        <Panel title="Savybės">
          <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {ABILITIES.map((a: Ability) => (
              <li key={a} className="inset-scroll p-2 flex justify-between items-center">
                <span className="ui text-sm">{abilityLabel(a).lt}</span>
                <span><b className="display text-xl">{d.scores[a]}</b> <span className="text-bark">({fmt(d.mods[a])})</span></span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Kova">
          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            {[['GT', d.hpMax], ['ŠK', d.ac], ['Inic.', fmt(d.initiative)], ['Greitis', d.speed], ['MP', fmt(d.pb)], ['Pas. suv.', d.passive.perception]].map(([k, v]) => (
              <div key={k} className="inset-scroll p-2"><div className="label">{k}</div><div className="display text-xl">{v}</div></div>
            ))}
          </div>
          <div className="label">Gelbėjimosi metimai</div>
          <ul className="text-sm grid grid-cols-2 mb-3">{ABILITIES.map((a) => <li key={a}>{d.saves[a].proficient ? '●' : '○'} {abilityLabel(a).lt} {fmt(d.saves[a].bonus)}</li>)}</ul>
          <div className="label">Atakos</div>
          <ul className="text-sm">{d.attacks.map((at) => <li key={at.name}><b>{at.name}</b> {fmt(at.bonus)} · {at.damage} {at.type}</li>)}</ul>
          {d.resources.length > 0 && <><div className="label mt-3">Ištekliai</div><ul className="text-sm">{d.resources.map((r) => <li key={r.id}>{r.label}: {r.max}{r.die ? ` (${r.die})` : ''} / {REST[r.resetsOn] ?? r.resetsOn}</li>)}</ul></>}
        </Panel>
        <Panel title="Įgūdžiai">
          <ul className="text-sm columns-2">
            {SKILLS.map((s: SkillId) => <li key={s}>{d.skills[s].expertise ? '◆' : d.skills[s].proficient ? '●' : '○'} {skillLabel(s).lt} {fmt(d.skills[s].bonus)}</li>)}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Asmenybė">
          <p className="text-sm"><b>Pasaulėžiūra:</b> {c.alignment ? glossary.alignments[c.alignment as Alignment].lt : '—'} · <b>Tikėjimas:</b> {deityLabel(c) || '—'}</p>
          <p className="text-sm"><b>Kalbos:</b> {[NATIVE_LANGUAGE, ...[...d.agg.proficiencies.language.keys()].map((id) => LANGUAGE_POOL.find((l) => l.id === id)?.name ?? id)].join(', ')}</p>
          {d.casting && <p className="text-sm mt-2"><b>Burtai</b> (SK {d.casting.dc}, {fmt(d.casting.attack)}): {spells.map((id) => SPELL_BY_ID[id]?.name.lt ?? id).join(', ') || '—'}</p>}
        </Panel>
        <Panel title="Įranga">
          <p className="text-sm">{c.inventory.map((i) => `${i.itemId && ITEM_BY_ID[i.itemId] ? itemName(ITEM_BY_ID[i.itemId]) : i.name ?? '?'}${i.qty > 1 ? ` ×${i.qty}` : ''}${i.equipped ? ' ✓' : ''}`).join(', ') || '—'}</p>
          <p className="text-sm mt-1">Monetos: {c.coins.gp} aux., {c.coins.sp} gr., {c.coins.cp} den.</p>
        </Panel>
      </div>

      <SheetAbilities c={c} d={d} />

      <details className="ink-card p-3">
        <summary className="cursor-pointer label">Anketa</summary>
        <pre className="whitespace-pre-wrap text-sm mt-2 font-body">{formatAnketa(c)}</pre>
      </details>
    </div>
  );
}
