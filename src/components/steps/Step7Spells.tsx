import { useMemo, useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Spell, SpellSchool, SpellSelection } from '../../data/types';
import { bonusSpells, selectableSpells, validateSpells } from '../../engine/spellcasting';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { Counter, InfoPopover, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { useDerived } from './shared';

const SCHOOLS = glossary.schools as Record<SpellSchool, { lt: string; en: string }>;
const TIME_LABEL: Record<string, string> = { A: 'Veiksmas', BA: 'Premijos v.', R: 'Reakcija', min: '1+ min', hr: '1+ val' };
const EMPTY: SpellSelection = { cantrips: [], known: [], spellbook: [], prepared: [] };

type Tab = 'cantrips' | 'known' | 'spellbook' | 'prepared';

export function Step7Spells() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const d = useDerived();
  const info = d.casting;
  const sel = info ? draft.spellsByClass[info.classId] ?? EMPTY : EMPTY;
  const tabs: [Tab, string][] = [];
  if (info) {
    if (info.cantrips > 0) tabs.push(['cantrips', 'Triukai (Cantrips)']);
    if (info.known !== undefined && info.maxSpellLevel > 0) tabs.push(['known', 'Žinomi burtai (Spells Known)']);
    if (info.spellbookSize !== undefined) tabs.push(['spellbook', 'Burtų knyga (Spellbook)']);
    if (info.prepared !== undefined && info.maxSpellLevel > 0) tabs.push(['prepared', 'Paruošti burtai (Prepared)']);
  }
  const [tab, setTab] = useState<Tab>(tabs[0]?.[0] ?? 'cantrips');
  const activeTab = tabs.some(([t]) => t === tab) ? tab : tabs[0]?.[0];
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<number | 'all'>('all');
  const [school, setSchool] = useState<SpellSchool | 'all'>('all');
  const [flag, setFlag] = useState<'all' | 'conc' | 'ritual'>('all');
  const [time, setTime] = useState<'all' | 'A' | 'BA' | 'R'>('all');

  const bonus = bonusSpells(d.agg);
  const alwaysIds = new Set(bonus.filter((b) => b.mode === 'alwaysPrepared').map((b) => b.id));

  const pool: Spell[] = useMemo(() => {
    if (!info || !activeTab) return [];
    if (activeTab === 'cantrips') return selectableSpells(info, 'cantrip');
    const leveled = selectableSpells(info, 'leveled');
    if (activeTab === 'prepared' && info.spellbookSize !== undefined) return leveled.filter((s) => sel.spellbook.includes(s.id));
    if (activeTab === 'prepared') return leveled.filter((s) => !alwaysIds.has(s.id));
    return leveled;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info?.classId, info?.maxSpellLevel, activeTab, sel.spellbook.join()]);

  const filtered = searchBy(pool, q, (s) => [s.name.lt, s.name.en, s.summary])
    .filter((s) => level === 'all' || s.level === level)
    .filter((s) => school === 'all' || s.school === school)
    .filter((s) => flag === 'all' || (flag === 'conc' ? s.concentration : s.ritual))
    .filter((s) => time === 'all' || s.castingTime === time)
    .sort((a, b) => a.level - b.level || a.name.lt.localeCompare(b.name.lt, 'lt'));

  if (!info) {
    return (
      <div className="space-y-5">
        <StepHeading title="7. Burtai" subtitle="Rasės ir talentų burtai" />
        <BonusDrawer bonus={bonus} />
      </div>
    );
  }

  const key = activeTab === 'cantrips' ? 'cantrips' : activeTab === 'known' ? 'known' : activeTab === 'spellbook' ? 'spellbook' : 'prepared';
  const cap = activeTab === 'cantrips' ? info.cantrips : activeTab === 'known' ? info.known! : activeTab === 'spellbook' ? info.spellbookSize! : info.prepared!;
  const current = sel[key];
  const v = validateSpells(draft, info);

  const toggle = (id: string) => {
    const on = current.includes(id);
    if (!on && current.length >= cap) return;
    const next: SpellSelection = { ...sel, [key]: on ? current.filter((x) => x !== id) : [...current, id] };
    if (key === 'spellbook' && on) next.prepared = next.prepared.filter((x) => x !== id);
    update((c) => ({ spellsByClass: { ...c.spellsByClass, [info.classId]: next } }));
  };

  return (
    <div className="space-y-5">
      <StepHeading title="7. Burtai" subtitle={`${info.label}: ${info.sc.model === 'prepared' ? 'ruošiantis burtininkas' : info.sc.model === 'spellbook' ? 'burtų knyga' : info.sc.model === 'pact' ? 'sandėrio magija' : 'žinomi burtai'}`}>
        <div className="ink-card px-3 py-2 ui text-sm flex flex-wrap gap-3">
          <span>SK <b>{info.dc}</b></span>
          <span>Ataka <b>{info.attack >= 0 ? '+' : ''}{info.attack}</b></span>
          {info.pact ? <span>Sandėrio lizdai: <b>{info.pact.count} × {info.pact.level} lyg.</b></span> : <span>Lizdai: <b>{info.slots.map((n, i) => `${i + 1}:${n}`).join(' ')}</b></span>}
        </div>
      </StepHeading>

      <div className="flex flex-wrap gap-2">
        <Counter have={v.cantrips.have} need={v.cantrips.need} label="Triukai" />
        {v.known && <Counter have={v.known.have} need={v.known.need} label="Žinomi" />}
        {v.spellbook && <Counter have={v.spellbook.have} need={v.spellbook.need} label="Knygoje" />}
        {v.prepared && <Counter have={v.prepared.have} need={v.prepared.need} label="Paruošti" />}
        {v.offSchool && <span className={`pill ${v.offSchool.have <= v.offSchool.allowed ? 'pill-moss' : 'pill-crimson'}`}>Ne iš {info.sc.schools!.map((s) => SCHOOLS[s as SpellSchool].lt).join('/')}: {v.offSchool.have}/{v.offSchool.allowed}</span>}
      </div>

      {info.sc.model === 'prepared' && (
        <p className="text-linen/85 italic text-sm">Visas klasės sąrašas prieinamas. Paruoštus burtus (lygis{info.sc.progression === 'half' ? '/2' : info.sc.progression === 'artificer' ? '/2↑' : ''} + {glossary.abilities[info.sc.ability].short}, min. 1) galėsite keisti po kiekvieno ilgo poilsio.</p>
      )}
      {info.sc.model === 'spellbook' && (
        <p className="text-linen/85 italic text-sm">1 skirtukas — Burtų knyga (6 burtai 1 lygyje, +2 kiekvienam lygiui). 2 skirtukas — paruošti iš knygos. [Ritualas] burtus iš knygos galima burti ir neparuoštus.</p>
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Burtų skirtukai">
        {tabs.map(([t, label]) => <button key={t} role="tab" aria-selected={activeTab === t} type="button" className={`btn ${activeTab === t ? 'btn-primary' : 'btn-dark'}`} onClick={() => setTab(t)}>{label}</button>)}
      </div>

      <div className="flex flex-wrap gap-2 items-center ink-card p-3">
        <input type="search" className="field !w-56" placeholder="Paieška LT / EN…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ieškoti burto" />
        {activeTab !== 'cantrips' && (
          <select className="field !w-28" value={level} onChange={(e) => setLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))} aria-label="Burto lygis">
            <option value="all">Visi lygiai</option>
            {Array.from({ length: info.maxSpellLevel }, (_, i) => i + 1).map((l) => <option key={l} value={l}>{l} lygis</option>)}
          </select>
        )}
        <select className="field !w-40" value={school} onChange={(e) => setSchool(e.target.value as SpellSchool | 'all')} aria-label="Mokykla">
          <option value="all">Visos mokyklos</option>
          {Object.entries(SCHOOLS).map(([k, s]) => <option key={k} value={k}>{s.lt} ({s.en})</option>)}
        </select>
        <select className="field !w-40" value={flag} onChange={(e) => setFlag(e.target.value as typeof flag)} aria-label="Ypatybės">
          <option value="all">Visi</option><option value="conc">Susikaupimas</option><option value="ritual">Ritualai</option>
        </select>
        <select className="field !w-36" value={time} onChange={(e) => setTime(e.target.value as typeof time)} aria-label="Burimo laikas">
          <option value="all">Bet koks laikas</option><option value="A">Veiksmas</option><option value="BA">Premijos v.</option><option value="R">Reakcija</option>
        </select>
      </div>

      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))' }}>
        {filtered.map((s) => {
          const on = current.includes(s.id);
          const blocked = !on && current.length >= cap;
          return (
            <button key={s.id} type="button" aria-pressed={on} onClick={() => toggle(s.id)} disabled={blocked}
              className={`ink-card text-left p-3 ${on ? 'is-selected' : ''} ${blocked ? 'opacity-55' : ''}`}>
              <div className="flex justify-between gap-2">
                <b>{on ? '✓ ' : ''}{L(s.name)}</b>
                <span className="pill pill-lantern">{s.level === 0 ? 'Triukas' : `${s.level} lyg.`}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                <span className="pill pill-indigo">{SCHOOLS[s.school].lt}</span>
                {s.concentration && <span className="pill pill-amber">[S] Susikaupimas</span>}
                {s.ritual && <span className="pill pill-moss">[R] Ritualas</span>}
                <SourcePill source={s.source} />
              </div>
              <div className="ui text-xs text-bark mt-1">{TIME_LABEL[s.castingTime]} · {s.range} · {s.components} · {s.duration}</div>
              <div className="text-sm mt-1">{s.summary}</div>
            </button>
          );
        })}
        {filtered.length === 0 && <p className="italic text-linen/80">{activeTab === 'prepared' && info.spellbookSize ? 'Pirmiausia įrašykite burtų į knygą.' : 'Nieko nerasta.'}</p>}
      </div>

      <BonusDrawer bonus={bonus} />
    </div>
  );
}

function BonusDrawer({ bonus }: { bonus: ReturnType<typeof bonusSpells> }) {
  const L = useLabel();
  if (bonus.length === 0) return <Panel title="+ Bonusiniai burtai"><p className="text-sm italic text-bark">Jokių papildomų burtų iš rasės, subklasės ar talentų.</p></Panel>;
  return (
    <Panel title="+ Bonusiniai burtai" aside={<InfoPopover title="Bonusiniai burtai"><p>Visada paruošti ar žinomi srities, priesaikos, rato, globėjo, rasės ir talentų burtai. Jie neįskaičiuojami į paruoštų ar žinomų burtų limitus.</p></InfoPopover>}>
      <ul className="grid gap-1 text-sm" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))' }}>
        {bonus.map((b, i) => (
          <li key={`${b.id}-${i}`}>
            <b>{b.spell ? L(b.spell.name) : b.id}</b>{' '}
            <span className="pill pill-moss">{b.mode === 'alwaysPrepared' ? 'Visada paruoštas' : b.mode === 'innate' ? 'Įgimtas' : 'Žinomas'}</span>{' '}
            <span className="text-bark italic">{b.source}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
