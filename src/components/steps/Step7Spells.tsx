import { useMemo, useState } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Spell, SpellSchool, SpellSelection } from '../../data/types';
import { bonusSpells, preparedPool, selectableSpells, validateSpells } from '../../engine/spellcasting';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { Counter, Icon, InfoPopover, Panel, StepHeading, abilityShort, useLabel } from '../ui';
import { Spellbook, SpellRecommendationNote, type SpellbookTab } from '../spells/Spellbook';
import { SpellArt } from '../spells/SpellArt';
import { StepGuide, useDerived } from './shared';
import { spellCard } from '../../data/abilities';
import { AbilityLine, AbilityPopover } from '../abilities/AbilityCard';
import { tl, t } from '../../i18n';
import { SPELL_BY_ID } from '../../data/spells';

const SCHOOLS = glossary.schools as Record<SpellSchool, { lt: string; en: string }>;
const EMPTY: SpellSelection = { cantrips: [], known: [], spellbook: [], prepared: [] };

type Tab = 'cantrips' | 'known' | 'spellbook' | `prepared:${number}`;

export function Step7Spells() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const d = useDerived();
  const info = d.casting;
  const sel = info ? draft.spellsByClass[info.classId] ?? EMPTY : EMPTY;
  const tabs: SpellbookTab[] = [];
  if (info) {
    const v = validateSpells(draft, info);
    if (info.cantrips > 0) tabs.push({ id: 'cantrips', label: t('Burteliai', 'Cantrips'), have: v.cantrips.have, need: v.cantrips.need });
    if (info.known !== undefined && info.maxSpellLevel > 0 && v.known) tabs.push({ id: 'known', label: t('Burtai', 'Spells'), have: v.known.have, need: v.known.need });
    if (info.spellbookSize !== undefined && v.spellbook) tabs.push({ id: 'spellbook', label: t('Burtų knyga', 'Spellbook'), have: v.spellbook.have, need: v.spellbook.need });
    if (info.prepared !== undefined && info.maxSpellLevel > 0 && v.prepared) {
      const preparedSet = new Set(sel.prepared);
      const prepPool = preparedPool(draft, info, d.agg);
      for (let lvl = 1; lvl <= info.maxSpellLevel; lvl++) {
        tabs.push({
          id: `prepared:${lvl}`,
          label: t(`${lvl} lyg.`, `Lvl ${lvl}`),
          have: prepPool.filter((s) => s.level === lvl && preparedSet.has(s.id)).length,
        });
      }
    }
  }
  const [tab, setTab] = useState<Tab>((tabs[0]?.id as Tab) ?? 'cantrips');
  const activeTab = (tabs.some((t) => t.id === tab) ? tab : tabs[0]?.id) as Tab | undefined;
  const isPreparedTab = activeTab?.startsWith('prepared:') ?? false;
  const preparedLevel = isPreparedTab ? Number(activeTab!.split(':')[1]) : null;
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<number | 'all'>('all');
  const [school, setSchool] = useState<SpellSchool | 'all'>('all');
  const [flag, setFlag] = useState<'all' | 'rec' | 'conc' | 'ritual'>('all');
  const [time, setTime] = useState<'all' | 'A' | 'BA' | 'R'>('all');

  const bonus = bonusSpells(d.agg);

  /** Spells the character already has from race, feats or subclass: picking them again would waste a slot. */
  const grantedIds = new Set(bonus.map((b) => b.id));
  const picked = new Set([...sel.cantrips, ...sel.known, ...sel.spellbook, ...sel.prepared]);
  const wasted = [...picked].filter((id) => grantedIds.has(id) && !(info?.spellbookSize !== undefined && sel.spellbook.includes(id)));
  const pool: Spell[] = useMemo(() => {
    if (!info || !activeTab) return [];
    const keep = (s: Spell) => !grantedIds.has(s.id) || picked.has(s.id);
    if (activeTab === 'cantrips') return selectableSpells(info, 'cantrip').filter(keep);
    if (activeTab.startsWith('prepared:')) return preparedPool(draft, info, d.agg);
    return selectableSpells(info, 'leveled').filter(keep);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info?.classId, info?.maxSpellLevel, activeTab, sel.spellbook.join(), [...grantedIds].join(), wasted.join()]);

  const effectiveLevel = !info || activeTab === 'cantrips' || isPreparedTab || (typeof level === 'number' && level > info.maxSpellLevel) ? 'all' : level;

  const filtered = searchBy(pool, q, (s) => [s.name.lt, s.name.en, s.summary, s.recommendation.lt, s.recommendation.en])
    .filter((s) => (isPreparedTab ? s.level === preparedLevel : effectiveLevel === 'all' || s.level === effectiveLevel))
    .filter((s) => flag === 'all' || (flag === 'rec' ? s.recommended : flag === 'conc' ? s.concentration : s.ritual))
    .filter((s) => time === 'all' || s.castingTime === time)
    .sort((a, b) => a.level - b.level || a.name.lt.localeCompare(b.name.lt, 'lt'));

  if (!info) {
    return (
      <div className="space-y-5">
        <StepHeading scene="spells" title={t('7. Burtai', '7. Spells')} subtitle={t('Rasės ir talentų burtai', 'Spells from race and feats')} />
        <StepGuide
          character={t(
            'Nors tavo klasė nemoka įprastos magijos, rasė arba talentas suteikia kelis išskirtinius įgimtus burtus — jie puikiai pabrėžia veikėjo neįprastą prigimtį.',
            'Even though your class is not a regular spellcaster, your race or feat grants a few innate spells that highlight your character’s unusual nature.',
          )}
          gameplay={t(
            'Papildomi burtai jau pridėti prie tavo lapo ir turi aiškius panaudojimo limitus (dažniausiai kartą per ilgą poilsį arba neribotai, jei tai burtelis).',
            'These bonus spells are already added to your sheet with clear usage limits (usually once per long rest, or at will for cantrips).',
          )}
        />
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

  const hasFilters = q !== '' || (!isPreparedTab && effectiveLevel !== 'all') || school !== 'all' || flag !== 'all' || time !== 'all';
  const clearFilters = () => { setQ(''); setLevel('all'); setSchool('all'); setFlag('all'); setTime('all'); };

  return (
    <div className="space-y-5">
      <StepHeading scene="spells" title={t('7. Burtai', '7. Spells')} subtitle={`${info.label}: ${info.sc.model === 'prepared' ? t('burtus ruošia kasdien', 'prepares spells daily') : info.sc.model === 'spellbook' ? t('burtų knyga', 'spellbook') : info.sc.model === 'pact' ? t('sandėrio magija', 'pact magic') : t('žinomi burtai', 'known spells')}`}>
        <div className="ink-card px-3.5 py-2 ui text-sm flex flex-wrap gap-3 num">
          <span>{t('SK', 'DC')} <b>{info.dc}</b></span>
          <span>{t('Ataka', 'Attack')} <b>{info.attack >= 0 ? '+' : ''}{info.attack}</b></span>
          {info.pact ? <span>{t('Sandėrio krūviai', 'Pact slots')}: <b>{info.pact.count} × {t(`${info.pact.level} lyg.`, `level ${info.pact.level}`)}</b></span> : <span>{t('Krūviai', 'Slots')}: <b>{info.slots.map((n, i) => `${i + 1}:${n}`).join(' ')}</b></span>}
        </div>
      </StepHeading>

      <StepGuide
        character={t(
          'Atskleidžia, kaip tavo veikėjas valdo magiją — per išmoktą burtų knygą, kasdienes maldas dievams, įgimtą galią ar sandėrį — ir kokia jo stichija: gydymas, apsauga, iliuzija ar naikinimas.',
          'Expresses how your hero channels magic — through a studied spellbook, daily prayer, innate talent, or a pact — and what defines their craft: healing, warding, trickery, or raw force.',
        )}
        gameplay={t(
          'Formuoja tavo kovinį ir tyrinėjimo arsenalą. Burtelius gali burti neribotai, aukštesnio lygio burtai naudoja burtų krūvius, o ritualus [R] galima atlikti be krūvio (tik ilgiau). Atkreipk dėmesį į susikaupimo [S] burtus — vienu metu išlaikysi tik vieną.',
          'Builds your tactical and utility toolkit. Cantrips are cast at will, leveled spells spend spell slots, and rituals [R] can be cast without a slot (taking extra time). Watch Concentration [C] spells — you can hold only one at a time.',
        )}
      />

      <div className="flex flex-wrap gap-2">
        <Counter have={v.cantrips.have} need={v.cantrips.need} label={t('Burteliai', 'Cantrips')} />
        {v.known && <Counter have={v.known.have} need={v.known.need} label={t('Burtai', 'Spells')} />}
        {v.spellbook && <Counter have={v.spellbook.have} need={v.spellbook.need} label={t('Knygoje', 'In book')} />}
        {v.prepared && <Counter have={v.prepared.have} need={v.prepared.need} label={t('Paruošti', 'Prepared')} />}
        {v.offSchool && <span className={`pill ${v.offSchool.have <= v.offSchool.allowed ? 'pill-moss' : 'pill-crimson'}`}>{t('Ne iš', 'Not from')} {info.sc.schools!.map((s) => tl(SCHOOLS[s as SpellSchool])).join('/')}: {v.offSchool.have}/{v.offSchool.allowed}</span>}
      </div>

      {wasted.length > 0 && (
        <p role="alert" className="ink-card p-3 text-sm border-crimson">
          ⚠ {t('Šiuos burtus jau gaunate iš rasės, talento ar subklasės — pakeiskite juos kitais, kad neprarastumėte vietos:', 'You already get these spells from your race, a feat or your subclass — swap them for others so you do not waste a slot:')}{' '}
          <b>{wasted.map((id) => tl(SPELL_BY_ID[id]?.name ?? { lt: id, en: id })).join(', ')}</b>
        </p>
      )}

      {info.sc.model === 'prepared' && (
        <p className="italic">{t('Galite rinktis iš viso klasės burtų sąrašo. Paruoštus burtus', 'You can choose from your whole class spell list. Prepared spells')} ({t('lygis', 'level')}{info.sc.progression === 'half' ? '/2' : info.sc.progression === 'artificer' ? '/2↑' : ''} + {abilityShort(info.sc.ability)}, min. 1) {t('galėsite keisti po kiekvieno ilgo poilsio.', 'can be changed after each long rest.')}</p>
      )}
      {info.sc.model === 'spellbook' && (
        <p className="italic">{t('Skirtuke „Burtų knyga“ įrašykite burtus (6 burtai 1 lygyje, +2 kiekvienam lygiui), tada skirtuke „Paruošti“ paruoškite iš knygos. [R] Ritualus iš knygos galima burti ir jų neparuošus.', 'Write spells on the “Spellbook” tab (6 spells at level 1, +2 per level), then prepare from the book on the “Prepared” tabs. [R] Rituals in your book can be cast without preparing them.')}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-2 items-center ink-card p-3">
        <div className="search-wrap sm:col-span-2 lg:flex-1 lg:min-w-[13rem]">
          <Icon name="search" size={16} className="search-icon" />
          <input type="search" className="field" placeholder={t('Ieškoti burto…', 'Search spells…')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Ieškoti burto', 'Search spells')} />
          {q && (
            <button type="button" className="search-clear" aria-label={t('Išvalyti paiešką', 'Clear search')} onClick={() => setQ('')}>
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        {activeTab !== 'cantrips' && !isPreparedTab && (
          <select className="field lg:!w-32" value={effectiveLevel} onChange={(e) => setLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))} aria-label={t('Burto lygis', 'Spell level')}>
            <option value="all">{t('Visi lygiai', 'All levels')}</option>
            {Array.from({ length: info.maxSpellLevel }, (_, i) => i + 1).map((l) => <option key={l} value={l}>{t(`${l} lygis`, `Level ${l}`)}</option>)}
          </select>
        )}
        <select className="field lg:!w-44" value={flag} onChange={(e) => setFlag(e.target.value as typeof flag)} aria-label={t('Ypatybės', 'Properties')}>
          <option value="all">{t('Visos ypatybės', 'All properties')}</option>
          <option value="rec">★ {t('Rekomenduojami', 'Recommended')}</option>
          <option value="conc">{t('Susikaupimas', 'Concentration')}</option>
          <option value="ritual">{t('Ritualai', 'Rituals')}</option>
        </select>
        <select className="field lg:!w-40" value={time} onChange={(e) => setTime(e.target.value as typeof time)} aria-label={t('Burimo laikas', 'Casting time')}>
          <option value="all">{t('Bet koks laikas', 'Any time')}</option><option value="A">{t('Veiksmas', 'Action')}</option><option value="BA">{t('Papildomas veiksmas', 'Bonus action')}</option><option value="R">{t('Reakcija', 'Reaction')}</option>
        </select>
        {hasFilters && (
          <button type="button" className="btn btn-ghost sm:col-span-2 lg:col-span-1" onClick={clearFilters}>{t('Išvalyti filtrus', 'Clear filters')}</button>
        )}
      </div>

      <Spellbook
        spells={filtered}
        selected={current}
        full={current.length >= cap}
        onToggle={toggle}
        school={school}
        onSchool={setSchool}
        tabs={tabs}
        activeTab={activeTab!}
        onTab={(t) => setTab(t as Tab)}
        heading={
          isPreparedTab
            ? <>{t('Paruošti', 'Prepared')} · {t(`${preparedLevel} lyg.`, `L${preparedLevel}`)} <span className="num">{current.length}/{cap}</span></>
            : <>{tabs.find((t) => t.id === activeTab)?.label}{typeof effectiveLevel === 'number' ? ` · L${effectiveLevel}` : ''} <span className="num">{current.length}/{cap}</span></>
        }
        emptyText={
          isPreparedTab && info.spellbookSize
            ? (sel.spellbook.length === 0 ? t('Pirmiausia įrašykite burtų į „Burtų knyga“ skirtuką.', 'First write some spells on the “Spellbook” tab.') : t('Burtų knygoje šio lygio burtų nėra.', 'No spells of this level in your spellbook.'))
            : t('Nieko nerasta.', 'Nothing found.')
        }
      />

      <BonusDrawer bonus={bonus} />
    </div>
  );
}

function BonusDrawer({ bonus }: { bonus: ReturnType<typeof bonusSpells> }) {
  const L = useLabel();
  if (bonus.length === 0) return <Panel title={t('+ Papildomi burtai', '+ Bonus spells')}><p className="text-sm italic text-bark">{t('Rasė, subklasė ar talentai papildomų burtų nesuteikia.', 'Your race, subclass and feats grant no extra spells.')}</p></Panel>;
  return (
    <Panel title={t('+ Papildomi burtai', '+ Bonus spells')} aside={<InfoPopover title={t('Papildomi burtai', 'Bonus spells')}><p>{t('Srities, priesaikos, rato, globėjo, rasės ir talentų burtai, kurie visada paruošti arba žinomi. Jie neįskaičiuojami į paruoštų ar žinomų burtų skaičių.', 'Domain, oath, circle, patron, race and feat spells that are always prepared or known. They do not count against your prepared or known spells.')}</p></InfoPopover>}>
      <ul className="grid gap-1 text-sm" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))' }}>
        {bonus.map((b, i) => (
          <li key={`${b.id}-${i}`} className="flex gap-2 items-start">
            {b.spell && <SpellArt id={b.id} className="art-row" />}
            <div className="min-w-0 flex-1">
              <b>{b.spell ? L(b.spell.name) : b.id}</b>{' '}
              <span className="pill pill-moss">{b.mode === 'alwaysPrepared' ? t('Visada paruoštas burtas', 'Always prepared') : b.mode === 'innate' ? t('Įgimtas', 'Innate') : t('Žinomas', 'Known')}</span>{' '}
              <span className="text-bark italic">{b.source}</span>
              {b.spell && <div><AbilityLine source={spellCard(b.spell)} opts={{ spellAbility: b.ability }} /></div>}
            </div>
            {b.spell && (
              <AbilityPopover title={L(b.spell.name)} source={spellCard(b.spell)} opts={{ spellAbility: b.ability }}>
                <p className="ui text-xs text-bark">{b.spell.range} · {b.spell.components} · {b.spell.duration}</p>
                <p>{b.spell.summary}</p>
                <SpellRecommendationNote spell={b.spell} />
              </AbilityPopover>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
