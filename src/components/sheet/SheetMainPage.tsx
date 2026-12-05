import { useState } from 'react';
import {
  backgroundCard, featCard, featureCard, optionCard, traitCard, weaponCard,
} from '../../data/abilities';
import { BACKGROUND_BY_ID, CUSTOM_BACKGROUND_ID } from '../../data/backgrounds';
import { CLASS_BY_ID } from '../../data/classes';
import { ITEM_BY_ID } from '../../data/equipment';
import { FEATS } from '../../data/feats';
import glossary from '../../data/glossary-lt.json';
import { RACE_BY_ID } from '../../data/races';
import type { Ability, Alignment, Character, Item, SkillId } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { NATIVE_LANGUAGE, SECRET_LANGUAGES, languageName } from '../../data/zemaiciai-1398';
import { getLang, tl } from '../../i18n';
import { fmt, SKILL_ABILITY, SKILLS, type Attack, type Derived } from '../../engine/calculator';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from '../../engine/character';
import { activeSubclass } from '../../engine/effectsReducer';
import { AbilityFacts, AbilityRow, useAbility } from '../abilities/AbilityCard';
import { itemName } from '../steps/Step8Equipment';
import { CLASS_ICON, Icon, InfoPopover, Ornament, abilityName, abilityShort, coinShort, skillLabel, toolLabel, useLabel } from '../ui';
import { AcShieldFrame, D20Icon, HitDieIcon, PageCornerOrnaments, TaperedRule, WaxSealIcon } from './SheetOrnaments';
import { ABILITY_HELP, CORE_HELP, SAVE_HELP, SKILL_HELP } from './statHelp';
import { usePortraitUpload } from './SheetPortrait';
import { useDiceRoll } from './DiceRollLog';
import { useStatTip } from './StatTip';

const REST: Record<string, string> = { short: 'trumpas poilsis', long: 'ilgas poilsis', dawn: 'aušra' };
const DMG_LT: Record<string, string> = { slashing: 'kert.', piercing: 'durt.', bludgeoning: 'smūg.' };
const SPEED_MODE_LT: Record<string, string> = { climb: 'lipimas', swim: 'plaukimas', fly: 'skrydis' };

/** Editable numeric HP field supporting direct typing alongside +/- stepper buttons. */
function HpNumberInput({
  value,
  max,
  onChange,
  className,
  ariaLabel,
}: {
  value: number;
  max?: number;
  onChange: (next: number) => void;
  className: string;
  ariaLabel: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.max(0, max !== undefined ? Math.min(max, n) : n);

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={ariaLabel}
      className={className}
      value={draft ?? String(value)}
      onFocus={(e) => {
        setDraft(String(value));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const raw = e.target.value;
        if (!/^\d*$/.test(raw)) return;
        setDraft(raw);
        if (raw !== '') {
          onChange(clamp(parseInt(raw, 10)));
        }
      }}
      onBlur={() => {
        if (draft !== null && draft !== '') {
          onChange(clamp(parseInt(draft, 10)));
        }
        setDraft(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === 'Escape') {
          e.currentTarget.blur();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const next = clamp(value + 1);
          onChange(next);
          setDraft(String(next));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = clamp(value - 1);
          onChange(next);
          setDraft(String(next));
        }
      }}
    />
  );
}

function SkillRow({ skillId, bonus, proficient, expertise, pb }: {
  skillId: SkillId;
  bonus: number;
  proficient: boolean;
  expertise: boolean;
  pb: number;
}) {
  const tip = useStatTip();
  const dice = useDiceRoll();
  const ability = SKILL_ABILITY[skillId];
  const abilityShortLbl = abilityShort(ability);
  const labelLt = tl(skillLabel(skillId));
  const state = expertise ? 'expertise' : proficient ? 'proficient' : 'none';
  const dot = expertise ? '◆' : proficient ? '●' : '○';
  const dotTitle = expertise ? 'Meistriškumas (×2 ĮP)' : proficient ? 'Įgudęs' : 'Neįgudęs';
  const profDetail = expertise
    ? `Meistriškumas (+${pb * 2} ĮP) · Metimas: d20 ${fmt(bonus)}`
    : proficient
      ? `Įgudęs (+${pb} ĮP) · Metimas: d20 ${fmt(bonus)}`
      : `Neįgudęs · Metimas: d20 ${fmt(bonus)}`;

  return (
    <li>
      <button
        type="button"
        className="sheet-check-row sheet-rollable w-full text-left"
        onClick={() => dice?.rollD20(`${labelLt} (${abilityShortLbl})`, bonus, 'Įgūdis')}
        {...tip({ ...SKILL_HELP[skillId], detail: profDetail })}
      >
        <span className="sheet-prof-dot" data-state={state} aria-label={dotTitle}>{dot}</span>
        <span className="sheet-bonus-line">{fmt(bonus)}</span>
        <span className="min-w-0 truncate">
          {labelLt}
          <span className="sheet-skill-tag">({abilityShortLbl})</span>
        </span>
      </button>
    </li>
  );
}

function AttackTableRow({ attack, item, unarmedBonus }: { attack?: Attack; item?: Item; unarmedBonus?: number }) {
  const tip = useStatTip();
  const dice = useDiceRoll();
  const source = item ? weaponCard(item) : weaponCard('unarmed');
  const resolved = useAbility(source, item ? { weapon: item } : undefined);
  const name = attack ? attack.name : 'Smūgis be ginklo';
  const atkNum = attack ? attack.bonus : unarmedBonus;
  const bonus = atkNum !== undefined ? fmt(atkNum) : '—';
  const dmgTypeLt = attack ? (DMG_LT[attack.type] ?? attack.type) : undefined;
  const dmgText = attack
    ? `${attack.damage} ${dmgTypeLt}`
    : (resolved?.yours[1]?.value ?? '1 + JĖG');

  const rollAttack = () => {
    if (atkNum !== undefined) dice?.rollD20(name, atkNum, 'Ataka');
  };

  return (
    <details
      className="sheet-atk-row"
      {...tip({
        title: `${name} — ataka`,
        body: CORE_HELP.attacks.body,
        detail: `Atakos metimas: d20 ${bonus} prieš taikinio ŠK · Pataikius žala: ${dmgText}${attack?.range ? ` · Nuotolis: ${attack.range} pėd.` : ''}`,
      })}
    >
      <summary className="sheet-rollable" onClick={rollAttack}>
        <span className="font-semibold leading-snug">
          {name}
          {attack?.range && <span className="ui text-[0.65rem] sheet-muted font-normal ml-1">({attack.range})</span>}
        </span>
        <button
          type="button"
          className="sheet-atk-cell sheet-roll-inline text-center num"
          title="Ridenti atakos metimą"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            rollAttack();
          }}
        >
          {bonus}
        </button>
        {(attack?.damage ?? resolved?.yours[1]?.roll) ? (
          <button
            type="button"
            className="sheet-atk-cell sheet-roll-inline text-left"
            title="Ridenti žalą"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const expr = attack?.damage ?? resolved?.yours[1]?.roll;
              if (expr) dice?.rollExpr(name, expr, 'Žala', dmgTypeLt ?? resolved?.yours[1]?.note);
            }}
          >
            {dmgText}
          </button>
        ) : (
          <span className="sheet-atk-cell">{dmgText}</span>
        )}
      </summary>
      {resolved && (
        <div className="ability-row-body">
          <AbilityFacts r={resolved} compact />
        </div>
      )}
    </details>
  );
}

export function SheetMainPage({ c, d, onOpenSpells }: {
  c: Character;
  d: Derived;
  onOpenSpells?: () => void;
}) {
  const L = useLabel();
  const portrait = usePortraitUpload(c);
  const tip = useStatTip();
  const dice = useDiceRoll();
  const cls = CLASS_BY_ID[c.classId];
  const sub = activeSubclass(c, cls);
  const subId = sub?.id;
  const race = RACE_BY_ID[c.raceId];
  const bg = BACKGROUND_BY_ID[c.backgroundId === CUSTOM_BACKGROUND_ID ? c.customBackground.featureFrom : c.backgroundId];
  const hd = cls?.hitDie ?? 8;
  const classIcon = cls ? CLASS_ICON[cls.id] : undefined;

  // Interactive table-play session trackers (non-destructive, preserved across page tabs)
  const [inspired, setInspired] = useState(false);
  const [hpCurrent, setHpCurrent] = useState(d.hpMax);
  const [hpTemp, setHpTemp] = useState(0);
  const [usedHd, setUsedHd] = useState(0);
  const [deathSucc, setDeathSucc] = useState(0);
  const [deathFail, setDeathFail] = useState(0);
  const [spentRes, setSpentRes] = useState<Record<string, number>>({});

  const toggleCount = (current: number, index: number) => (index + 1 === current ? index : index + 1);

  const traits = race
    ? [...(race.mpmm && c.raceRuleset === 'mpmm' ? race.mpmm.traits : race.traits), ...(race.subraces?.find((s) => s.id === c.subraceId)?.traits ?? [])]
    : [];
  const features = cls
    ? [...cls.features.map((f) => ({ f, sub: undefined as string | undefined })), ...(sub?.features ?? []).map((f) => ({ f, sub: subId }))]
        .filter(({ f }) => f.level <= c.level)
        .sort((a, b) => a.f.level - b.f.level)
    : [];
  const featureChoices = d.agg.pending.filter((p) => p.effect.type === 'featureChoice' && p.selected.length > 0);
  const feats = c.feats.map((x) => FEATS.find((f) => f.id === x.featId)).filter((f): f is NonNullable<typeof f> => !!f);

  // Proficiencies & languages
  const secretLang = SECRET_LANGUAGES[c.classId];
  const languages = [
    tl(NATIVE_LANGUAGE),
    ...(secretLang ? [tl(secretLang)] : []),
    ...[...d.agg.proficiencies.language.keys()].filter((id) => !(secretLang && languageName(id, 'lt') === secretLang.lt)).map((id) => languageName(id, getLang())),
  ];
  const profLabel = (id: string) => tl(ITEM_BY_ID[id]?.name ?? toolLabel(id));
  const armorProfs = [...d.agg.proficiencies.armor.keys()].map(profLabel);
  const weaponProfs = [...d.agg.proficiencies.weapon.keys()].map(profLabel);
  const toolProfs = [...d.agg.proficiencies.tool.keys()].map(profLabel);

  const homeland = [c.homeland, c.village].filter(Boolean).join(', ');
  const bonds = [c.story.hooks[3], c.story.hooks[4]].filter(Boolean).join('\n');
  const classAndLevel = cls ? `${classLabel(c)} · ${c.level} lyg.` : `${c.level} lyg.`;
  const encumbered = d.carry.weight > d.carry.capacity;
  const speedMeters = Math.round(d.speed * 0.3 * 10) / 10;

  return (
    <article className="sheet-page" aria-label="Veikėjo lapas — 1 puslapis">
      <PageCornerOrnaments />

      {/* ---------- Standard 5e Header Banner ---------- */}
      <header className="sheet-header">
        <div className="sheet-name-banner" {...tip(CORE_HELP.characterName)}>
          {portrait.input}
          <button
            type="button"
            className="sheet-name-portrait sheet-name-portrait-btn grid place-items-center"
            onClick={(e) => { e.stopPropagation(); portrait.pick(); }}
            {...portrait.dropProps}
            disabled={portrait.busy}
            aria-label={c.portrait ? 'Keisti portretą' : 'Įkelti portretą'}
            title={c.portrait ? 'Keisti portretą' : 'Įkelti portretą'}
          >
            {c.portrait ? <img src={c.portrait} alt="" /> : classIcon ? <Icon name={classIcon} size={30} /> : <Ornament name="perkunas" size={30} />}
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="sheet-name-value">{c.name || 'Bevardis'}</h1>
            <div className="sheet-meta-lbl">Veikėjo vardas</div>
          </div>
        </div>

        <div className="sheet-meta-grid">
          <div className="sheet-meta-cell" {...tip(CORE_HELP.classLevel)}>
            <span className="sheet-meta-val">{classAndLevel || '—'}</span>
            <span className="sheet-meta-lbl">Klasė ir lygis</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.background)}>
            <span className="sheet-meta-val">{backgroundLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Kilmė</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{homeland || '—'}</span>
            <span className="sheet-meta-lbl">Kraštas / kaimas</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.race)}>
            <span className="sheet-meta-val">{raceLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Rasė</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.alignment)}>
            <span className="sheet-meta-val">{c.alignment ? tl(glossary.alignments[c.alignment as Alignment]) : '—'}</span>
            <span className="sheet-meta-lbl">Pasaulėžiūra</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.deity)}>
            <span className="sheet-meta-val">{deityLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Tikėjimas</span>
          </div>
        </div>
      </header>

      <TaperedRule />

      {/* ---------- Standard 5e 3-Column Body ---------- */}
      <div className="sheet-p1-grid">
        {/* ================= COLUMN 1: Abilities, Inspiration, PB, Saves, Skills, Passive, Proficiencies ================= */}
        <div className="sheet-col sheet-col-left">
          <div className="sheet-stats-split">
            {/* Left vertical rail of 6 classic D&D Ability Score boxes */}
            <div className="sheet-abilities-rail" aria-label="Pagrindinės savybės">
              {ABILITIES.map((a: Ability) => {
                const lbl = { name: abilityName(a), short: abilityShort(a) };
                const bonusParts = d.agg.bonusBreakdown
                  .filter((b) => b.ability === a)
                  .map((b) => `${fmt(b.value)} (${b.source})`);
                const detail = `Pradinė reikšmė ${d.base[a]}${bonusParts.length ? ` · ${bonusParts.join(', ')}` : ''} = ${d.scores[a]} (modifikatorius ${fmt(d.mods[a])})`;
                return (
                  <button
                    key={a}
                    type="button"
                    className="sheet-ability-card sheet-rollable"
                    onClick={() => dice?.rollD20(`${lbl.name} (${lbl.short})`, d.mods[a], 'Savybė')}
                    {...tip({ ...ABILITY_HELP[a], detail })}
                  >
                    <div className="sheet-ability-top">
                      <Icon name={a} size={11} />
                      <span>{lbl.short}</span>
                    </div>
                    <div className="sheet-ability-mod num">{fmt(d.mods[a])}</div>
                    <div className="sheet-ability-score num" aria-label={`${lbl.name}: ${d.scores[a]}`}>{d.scores[a]}</div>
                  </button>
                );
              })}
            </div>

            {/* Right sub-column: Inspiration (wax seal), Proficiency Bonus, Saving Throws, Skills */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <button
                type="button"
                className="sheet-badge-bar"
                aria-pressed={inspired}
                onClick={() => setInspired((v) => !v)}
                {...tip({
                  ...CORE_HELP.inspiration,
                  detail: inspired ? 'Įkvėpimą turite — panaudoję spustelėkite dar kartą.' : 'Gavę įkvėpimą spustelėkite — bus uždėtas antspaudas.',
                })}
              >
                <span className="sheet-badge-box" aria-hidden="true">
                  <WaxSealIcon active={inspired} />
                </span>
                <span className="sheet-badge-label">Įkvėpimas</span>
              </button>

              <div
                className="sheet-badge-bar"
                {...tip({
                  ...CORE_HELP.proficiencyBonus,
                  detail: `${c.level} lygio premija: ${fmt(d.pb)}`,
                })}
              >
                <span className="sheet-badge-box num">{fmt(d.pb)}</span>
                <span className="sheet-badge-label flex items-center justify-between gap-1">
                  <span>Įgudimo premija</span>
                  <D20Icon size={15} className="opacity-65 shrink-0" />
                </span>
              </div>

              {/* Saving Throws */}
              <section className="sheet-box" aria-label="Gelbėjimosi metimai">
                <ul className="sheet-check-list">
                  {ABILITIES.map((a) => {
                    const prof = d.saves[a].proficient;
                    const saveLbl = abilityName(a);
                    return (
                      <li key={a}>
                        <button
                          type="button"
                          className="sheet-check-row sheet-rollable w-full text-left"
                          onClick={() => dice?.rollD20(saveLbl, d.saves[a].bonus, 'Gelbėjimasis')}
                          {...tip({
                            ...SAVE_HELP[a],
                            detail: `${prof ? `Įgudęs (${fmt(d.mods[a])} + ${d.pb} ĮP)` : `Neįgudęs (${fmt(d.mods[a])})`} · Metimas: d20 ${fmt(d.saves[a].bonus)}`,
                          })}
                        >
                          <span className="sheet-prof-dot" data-state={prof ? 'proficient' : 'none'} aria-label={prof ? 'Įgudęs' : 'Neįgudęs'}>
                            {prof ? '●' : '○'}
                          </span>
                          <span className="sheet-bonus-line">{fmt(d.saves[a].bonus)}</span>
                          <span>{saveLbl}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="sheet-caption" {...tip(CORE_HELP.savingThrows)}>Gelbėjimosi metimai</div>
              </section>

              {/* Skills */}
              <section className="sheet-box" aria-label="Įgūdžiai">
                <ul className="sheet-check-list">
                  {SKILLS.map((s) => (
                    <SkillRow
                      key={s}
                      skillId={s}
                      bonus={d.skills[s].bonus}
                      proficient={d.skills[s].proficient}
                      expertise={d.skills[s].expertise}
                      pb={d.pb}
                    />
                  ))}
                </ul>
                {d.agg.jackOfAllTrades && (
                  <p className="ui text-[0.65rem] sheet-muted mt-1.5 text-center">
                    Devynių amatų meistras: +{Math.floor(d.pb / 2)} įgūdžiams, kuriuose neįgudęs
                  </p>
                )}
                <div className="sheet-caption" {...tip(CORE_HELP.skills)}>
                  Įgūdžiai <span className="font-normal opacity-75 normal-case ui">(spustelėkite)</span>
                </div>
              </section>
            </div>
          </div>

          {/* Passive Perception + secondary passives & darkvision */}
          <div className="space-y-1.5">
            <div
              className="sheet-passive-bar"
              {...tip({
                ...CORE_HELP.passivePerception,
                detail: `10 + Pastabumas (${fmt(d.skills.perception.bonus)}) = ${d.passive.perception}`,
              })}
            >
              <span className="sheet-passive-val num">{d.passive.perception}</span>
              <span className="sheet-passive-lbl">
                <Icon name="perception" size={14} className="shrink-0 opacity-75" />
                <span>Pasyvus pastabumas (IŠM)</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 justify-center">
              <span
                className="sheet-chip num"
                {...tip({
                  ...CORE_HELP.passiveInvestigation,
                  detail: `10 + Tyrinėjimas (${fmt(d.skills.investigation.bonus)}) = ${d.passive.investigation}`,
                })}
              >
                Pas. tyrinėjimas: <b>{d.passive.investigation}</b>
              </span>
              <span
                className="sheet-chip num"
                {...tip({
                  ...CORE_HELP.passiveInsight,
                  detail: `10 + Įžvalgumas (${fmt(d.skills.insight.bonus)}) = ${d.passive.insight}`,
                })}
              >
                Pas. įžvalgumas: <b>{d.passive.insight}</b>
              </span>
              {d.agg.darkvision > 0 && (
                <span
                  className="sheet-chip num"
                  {...tip({
                    ...CORE_HELP.darkvision,
                    detail: `Nuotolis: ${d.agg.darkvision} pėd. (≈ ${Math.round(d.agg.darkvision * 0.3)} m)`,
                  })}
                >
                  Tamsoregė: <b>{d.agg.darkvision} pėd.</b>
                </span>
              )}
            </div>
          </div>

          {/* Other Proficiencies & Languages */}
          <section className="sheet-box" aria-label="Kiti įgudimai ir kalbos" {...tip(CORE_HELP.proficiencies)}>
            <div className="sheet-box-head">Kiti įgudimai ir kalbos</div>
            <dl className="space-y-1.5 text-sm">
              <div>
                <dt className="sheet-sublabel">Kalbos</dt>
                <dd>{languages.join(', ')}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">Šarvai</dt>
                <dd>{armorProfs.length ? armorProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">Ginklai</dt>
                <dd>{weaponProfs.length ? weaponProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">Įrankiai</dt>
                <dd>{toolProfs.length ? toolProfs.join(', ') : '—'}</dd>
              </div>
              {d.agg.notes.length > 0 && (
                <div>
                  <dt className="sheet-sublabel">Pastabos</dt>
                  <dd className="space-y-0.5">
                    {d.agg.notes.map((n, i) => (
                      <div key={i} className="text-xs">{L(n.text)} <span className="sheet-muted">({n.source})</span></div>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {/* ================= COLUMN 2: Combat, HP, Hit Dice/Death Saves, Attacks & Resources, Equipment ================= */}
        <div className="sheet-col sheet-col-center">
          {/* Shaded Combat Vitality Well */}
          <div className="sheet-well">
            {/* Heraldic AC Shield / Initiative / Speed trio */}
            <div className="sheet-combat-trio">
              <div
                className="flex flex-col items-center"
                {...tip({
                  ...CORE_HELP.ac,
                  detail: `Šaltinis: ${d.acSource} = ${d.ac}${d.stealthDisadvantage ? ' · Nepalankumas Sėlinimui' : ''}`,
                })}
              >
                <AcShieldFrame>
                  <div className="sheet-combat-num num">{d.ac}</div>
                  <div className="sheet-caption !pt-1 !mt-0">Šarvų klasė</div>
                </AcShieldFrame>
                <div className="ui text-[0.6rem] sheet-muted leading-tight mt-1 text-center line-clamp-1 max-w-full">
                  {d.acSource}
                </div>
                {d.stealthDisadvantage && (
                  <div className="ui text-[0.58rem] sheet-danger-text font-semibold leading-tight text-center">Sėlin. nepalank.</div>
                )}
              </div>

              <button
                type="button"
                className="sheet-combat-stat sheet-rollable"
                onClick={() => dice?.rollD20('Iniciatyva', d.initiative, 'Kova')}
                {...tip({
                  ...CORE_HELP.initiative,
                  detail: `Metimas kovos pradžioje: d20 ${fmt(d.initiative)}`,
                })}
              >
                <Icon name="initiative" size={14} className="sheet-combat-icon" />
                <div className="sheet-combat-num num">{fmt(d.initiative)}</div>
                <div className="sheet-caption">Iniciatyva</div>
              </button>

              <div
                className="sheet-combat-stat"
                {...tip({
                  ...CORE_HELP.speed,
                  detail: `${d.speed} pėd. ≈ ${String(speedMeters).replace('.', ',')} m (${Math.floor(d.speed / 5)} langel. per ėjimą)`,
                })}
              >
                <Icon name="speed" size={14} className="sheet-combat-icon" />
                <div className="sheet-combat-num num">{d.speed}<span className="text-xs font-normal ml-0.5">pėd.</span></div>
                {d.agg.otherSpeeds.length > 0 && (
                  <div className="ui text-[0.6rem] sheet-muted leading-tight mt-0.5">
                    {d.agg.otherSpeeds.map((s) => `${SPEED_MODE_LT[s.mode] ?? s.mode} ${s.value === 'walk' ? d.speed : s.value}`).join(', ')}
                  </div>
                )}
                <div className="sheet-caption">Greitis</div>
              </div>
            </div>

            {/* Hit Points (Current & Temporary) */}
            <div className="sheet-hp-stack">
              <div className="sheet-hp-box">
                <div
                  className="sheet-hp-max-row"
                  {...tip({
                    ...CORE_HELP.hpMax,
                    detail: d.hpBreakdown.join(' · '),
                  })}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="hp" size={14} className="sheet-danger-text shrink-0" />
                    <span>Maksimalios gyvybės: <b className="num" style={{ color: 'var(--sh-ink)' }}>{d.hpMax}</b></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {hpCurrent !== d.hpMax && (
                      <button
                        type="button"
                        className="sheet-link text-[0.68rem] sheet-no-print"
                        onClick={() => setHpCurrent(d.hpMax)}
                      >
                        Atstatyti
                      </button>
                    )}
                    <InfoPopover title="Gyvybių skaičiavimas" label="Gyvybių skaičiavimas">
                      <ul className="list-disc pl-4 space-y-1">
                        {d.hpBreakdown.map((line, i) => <li key={i}>{line}</li>)}
                      </ul>
                    </InfoPopover>
                  </span>
                </div>
                <div {...tip({ ...CORE_HELP.hpCurrent, detail: `Dabar: ${hpCurrent} / ${d.hpMax} GT` })}>
                  <div className="sheet-hp-controls">
                    <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Sumažinti gyvybes" onClick={() => setHpCurrent((v) => Math.max(0, v - 1))}>−</button>
                    <HpNumberInput
                      value={hpCurrent}
                      max={d.hpMax}
                      onChange={setHpCurrent}
                      ariaLabel="Dabartinės gyvybės"
                      className={`sheet-hp-input sheet-hp-current num ${hpCurrent === 0 ? 'sheet-danger-text' : ''}`}
                    />
                    <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Padidinti gyvybes" onClick={() => setHpCurrent((v) => Math.min(d.hpMax, v + 1))}>+</button>
                  </div>
                  <div className="sheet-caption">Dabartinės gyvybės</div>
                </div>
              </div>

              <div className="sheet-hp-box" {...tip(CORE_HELP.hpTemp)}>
                <div className="sheet-hp-controls !py-1">
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Sumažinti laikinas gyvybes" onClick={() => setHpTemp((v) => Math.max(0, v - 1))}>−</button>
                  <HpNumberInput
                    value={hpTemp}
                    onChange={setHpTemp}
                    ariaLabel="Laikinos gyvybės"
                    className="sheet-hp-input sheet-hp-temp-val num"
                  />
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Padidinti laikinas gyvybes" onClick={() => setHpTemp((v) => v + 1)}>+</button>
                </div>
                <div className="sheet-caption">Laikinos gyvybės</div>
              </div>
            </div>

            {/* Hit Dice & Death Saves */}
            <div className="sheet-vital-pair">
              <div
                className="sheet-box !p-2"
                {...tip({
                  ...CORE_HELP.hitDice,
                  detail: `Vienas kauliukas atkuria: 1d${hd} ${fmt(d.mods.con)} GT (liko ${c.level - usedHd} iš ${c.level})`,
                })}
              >
                <div className="ui text-[0.68rem] sheet-muted flex justify-between pb-1 mb-1.5" style={{ borderBottom: '1px solid var(--sh-border-soft)' }}>
                  <span>Iš viso</span>
                  <b className="num" style={{ color: 'var(--sh-ink)' }}>{c.level}d{hd}</b>
                </div>
                <div className="flex flex-col items-center justify-center flex-1 gap-1">
                  <button
                    type="button"
                    className="display text-lg font-bold num inline-flex items-center gap-1.5 sheet-roll-inline"
                    title="Ridenti gyvybės kauliuką (1d + IŠT)"
                    onClick={() => dice?.rollExpr(`1d${hd} ${fmt(d.mods.con)}`, `1d${hd}${fmt(d.mods.con)}`, 'Gyvybės kauliukas')}
                  >
                    <HitDieIcon die={hd} size={17} />
                    <span>{c.level - usedHd}d{hd}</span>
                  </button>
                  {c.level <= 12 && (
                    <div className="sheet-pip-group justify-center sheet-no-print" role="group" aria-label="Panaudoti gyvybės kauliukai">
                      {Array.from({ length: c.level }, (_, i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip is-square"
                          aria-pressed={i < usedHd}
                          aria-label={`Kauliukas ${i + 1}`}
                          onClick={() => setUsedHd(toggleCount(usedHd, i))}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="sheet-caption">Gyvybės kauliukai</div>
              </div>

              <div className="sheet-box !p-2" {...tip(CORE_HELP.deathSaves)}>
                <div className="space-y-1.5 my-auto">
                  <div className="sheet-death-row">
                    <span>Sėkmės</span>
                    <div className="sheet-pip-group" role="group" aria-label="Mirties metimų sėkmės">
                      {[0, 1, 2].map((i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip"
                          data-tone="success"
                          aria-pressed={i < deathSucc}
                          aria-label={`Sėkmė ${i + 1}`}
                          onClick={() => setDeathSucc(toggleCount(deathSucc, i))}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="sheet-death-row">
                    <span>Nesėkmės</span>
                    <div className="sheet-pip-group" role="group" aria-label="Mirties metimų nesėkmės">
                      {[0, 1, 2].map((i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip"
                          data-tone="fail"
                          aria-pressed={i < deathFail}
                          aria-label={`Nesėkmė ${i + 1}`}
                          onClick={() => setDeathFail(toggleCount(deathFail, i))}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="sheet-caption sheet-roll-inline w-full"
                  title="Ridenti mirties gelbėjimosi metimą (d20)"
                  onClick={() => dice?.rollD20('Mirties gelbėjimosi metimas', 0, 'Mirties metimas', '10+ sėkmė')}
                >
                  Mirties metimai
                </button>
              </div>
            </div>
          </div>

          {/* Attacks & Spellcasting */}
          <section className="sheet-box" aria-label="Atakos ir burtai">
            <div className="sheet-box-head" {...tip(CORE_HELP.attacks)}>
              <Icon name="fighter" size={14} />
              <span>Atakos ir burtai</span>
            </div>
            <div className="sheet-atk-header">
              <span>Pavadinimas</span>
              <span className="text-center">Ataka</span>
              <span>Žala / tipas</span>
            </div>
            <div>
              {d.attacks.map((at, i) => (
                <AttackTableRow key={`${at.itemId}-${i}`} attack={at} item={ITEM_BY_ID[at.itemId]} />
              ))}
              <AttackTableRow unarmedBonus={d.mods.str + d.pb} />
            </div>

            {d.casting && (
              <div
                className="sheet-caster-strip"
                {...tip({
                  title: `${d.casting.label} — burtų santrauka`,
                  body: 'SK — sudėtingumo klasė, kurią priešas turi pasiekti gelbėjimosi metimu; ataka — premija, pridedama prie burtų atakos metimo (d20 + premija).',
                  detail: `Gelbėjimosi SK ${d.casting.dc} · Burtų ataka d20 ${fmt(d.casting.attack)}`,
                })}
              >
                <div>
                  <span className="font-bold uppercase tracking-wide" style={{ color: 'var(--sh-accent)' }}>{d.casting.label}</span>
                  <span className="ml-2 num">
                    SK <b>{d.casting.dc}</b> ·{' '}
                    <button
                      type="button"
                      className="sheet-roll-inline"
                      title="Ridenti burtų ataką"
                      onClick={() => dice?.rollD20(d.casting!.label, d.casting!.attack, 'Burtų ataka')}
                    >
                      Ataka <b>{fmt(d.casting.attack)}</b>
                    </button>
                  </span>
                </div>
                {onOpenSpells && (
                  <button type="button" className="sheet-link sheet-no-print" onClick={onOpenSpells}>
                    Burtų lapas →
                  </button>
                )}
              </div>
            )}

            {d.resources.length > 0 && (
              <div className="mt-3 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }} {...tip(CORE_HELP.resources)}>
                <div className="sheet-sublabel mb-1.5">Ištekliai</div>
                <ul className="space-y-1.5 text-sm">
                  {d.resources.map((r) => {
                    const spent = spentRes[r.id] ?? 0;
                    return (
                      <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <b>{r.label}</b>
                          {r.die && <span className="ui text-xs sheet-muted ml-1">({r.die})</span>}
                          <span className="ui text-[0.7rem] sheet-muted ml-1.5">/ {REST[r.resetsOn] ?? r.resetsOn}</span>
                        </span>
                        {r.max <= 10 ? (
                          <span className="sheet-pip-group" role="group" aria-label={r.label}>
                            {Array.from({ length: r.max }, (_, i) => (
                              <button
                                key={i}
                                type="button"
                                className="sheet-pip is-square"
                                aria-pressed={i < spent}
                                aria-label={`${r.label} ${i + 1}`}
                                onClick={() => setSpentRes((prev) => ({ ...prev, [r.id]: toggleCount(spent, i) }))}
                              />
                            ))}
                          </span>
                        ) : (
                          <span className="ui text-xs font-bold num">{r.max - spent}/{r.max}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Equipment & Coins */}
          <section className="sheet-box" aria-label="Įranga ir monetos">
            <div className="sheet-box-head" {...tip(CORE_HELP.equipment)}>Įranga</div>
            <div className="sheet-equip-grid">
              <div className="sheet-coins" aria-label="Monetos">
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsGp, detail: `Turima: ${c.coins.gp} auks.` })}>
                  <span className="sheet-coin-code">{coinShort('gp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.gp}</span>
                </div>
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsSp, detail: `Turima: ${c.coins.sp} gr.` })}>
                  <span className="sheet-coin-code">{coinShort('sp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.sp}</span>
                </div>
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsCp, detail: `Turima: ${c.coins.cp} den.` })}>
                  <span className="sheet-coin-code">{coinShort('cp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.cp}</span>
                </div>
              </div>

              <div className="min-w-0">
                {c.inventory.length > 0 ? (
                  <ul className="space-y-1 text-sm">
                    {c.inventory.map((entry) => {
                      const item = entry.itemId ? ITEM_BY_ID[entry.itemId] : undefined;
                      const label = item ? itemName(item) : entry.name ?? '?';
                      return (
                        <li key={entry.uid} className="sheet-inv-row">
                          <span className="min-w-0">
                            {entry.equipped && <span className="font-bold mr-1" style={{ color: 'var(--sh-success)' }} title="Užsidėta / rankoje">✓</span>}
                            <span className={entry.equipped ? 'font-semibold' : ''}>{label}</span>
                            {entry.twoHanded && <span className="ui text-[0.65rem] sheet-muted ml-1">(2 rank.)</span>}
                            {entry.notes && <span className="text-xs sheet-muted italic ml-1">— {entry.notes}</span>}
                          </span>
                          {entry.qty > 1 && <span className="ui text-xs sheet-muted shrink-0 num">×{entry.qty}</span>}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm sheet-muted italic">Įranga nepasirinkta.</p>
                )}

                <div
                  className={`mt-2.5 pt-1.5 ui text-[0.72rem] flex justify-between num ${encumbered ? 'sheet-danger-text font-bold' : 'sheet-muted'}`}
                  style={{ borderTop: '1px solid var(--sh-border-soft)' }}
                  {...tip({
                    ...CORE_HELP.carryWeight,
                    detail: `JĖG ${d.scores.str} × 15 = ${d.carry.capacity} sv. (dabar nešate ${Math.round(d.carry.weight * 10) / 10} sv.)`,
                  })}
                >
                  <span>Nešamas svoris</span>
                  <span>{Math.round(d.carry.weight * 10) / 10} / {d.carry.capacity} sv.</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ================= COLUMN 3: Personality Traits, Ideals, Bonds, Flaws & Features/Traits ================= */}
        <div className="sheet-col sheet-col-right">
          {/* Official 5e 4-box Personality Well */}
          <div className="sheet-well" aria-label="Asmenybė">
            <div className="sheet-trait-card" {...tip(CORE_HELP.personality)}>
              <div className="sheet-trait-text">{c.story.personality || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">Asmenybės bruožai</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.ideals)}>
              <div className="sheet-trait-text">{c.story.wants || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">Idealai (ko nori)</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.bonds)}>
              <div className="sheet-trait-text">{bonds || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">Ryšiai</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.flaws)}>
              <div className="sheet-trait-text">{c.story.fears || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">Trūkumai ir baimės</div>
            </div>
          </div>

          {/* Features & Traits */}
          <section className="sheet-box" aria-label="Savybės ir gebėjimai">
            <div className="sheet-box-head" {...tip(CORE_HELP.features)}>
              <Icon name="pb" size={14} />
              <span>Savybės ir gebėjimai</span>
            </div>
            <p className="ui text-[0.7rem] sheet-muted mb-2 sheet-no-print">
              Spustelėkite gebėjimą ir pamatysite taikinį, nuotolį, savo ir taikinio metimus.
            </p>

            {cls && features.length > 0 && (
              <div className="mb-2.5">
                <div className="sheet-sublabel mb-1">Klasės savybės</div>
                <ul className="text-sm">
                  {features.map(({ f, sub: s }, i) => (
                    <li key={i}>
                      <AbilityRow title={L(f.name)} lead={<span className="pill pill-indigo">{f.level}</span>} source={featureCard(cls.id, s, f)}>
                        {f.summary && <p>{f.summary}</p>}
                      </AbilityRow>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {featureChoices.length > 0 && (
              <div className="mb-2.5">
                <div className="sheet-sublabel mb-1">Pasirinktos ypatybės</div>
                <ul className="text-sm">
                  {featureChoices.flatMap((p) => {
                    if (p.effect.type !== 'featureChoice') return [];
                    const eff = p.effect;
                    return p.selected.map((optId) => {
                      const opt = eff.options.find((o) => o.id === optId);
                      if (!opt) return null;
                      return (
                        <li key={`${p.key}-${optId}`}>
                          <AbilityRow title={L(opt.name)} lead={<span className="pill pill-amber">{L(eff.label)}</span>} source={optionCard(eff.id, opt)}>
                            {opt.summary && <p>{opt.summary}</p>}
                          </AbilityRow>
                        </li>
                      );
                    });
                  })}
                </ul>
              </div>
            )}

            {feats.length > 0 && (
              <div className="mb-2.5">
                <div className="sheet-sublabel mb-1">Talentai</div>
                <ul className="text-sm">
                  {feats.map((f, i) => (
                    <li key={`${f.id}-${i}`}>
                      <AbilityRow title={L(f.name)} source={featCard(f)}>
                        <p>{f.summary}</p>
                      </AbilityRow>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {race && traits.length > 0 && (
              <div className="mb-2.5">
                <div className="sheet-sublabel mb-1">Rasės savybės</div>
                <ul className="text-sm">
                  {traits.map((t) => (
                    <li key={t.name.en}>
                      <AbilityRow title={L(t.name)} source={traitCard(race.id, t)}>
                        <p>{t.summary}</p>
                      </AbilityRow>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {bg && (
              <div>
                <div className="sheet-sublabel mb-1">Kilmės savybė</div>
                <ul className="text-sm">
                  <li>
                    <AbilityRow title={L(bg.feature)} source={backgroundCard(bg)}>
                      <p>{bg.feature.summary}</p>
                    </AbilityRow>
                  </li>
                </ul>
              </div>
            )}

            {!cls && !race && !bg && feats.length === 0 && (
              <p className="text-sm sheet-muted italic">—</p>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
