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
import { fmtNum, getLang, tl, t } from '../../i18n';
import { damageTypeLabel, fmt, SKILL_ABILITY, SKILLS, type Attack, type Derived } from '../../engine/calculator';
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
import { usePlay } from './usePlay';
import { ct } from '../../data/localize';

const REST: Record<string, { lt: string; en: string }> = { short: { lt: 'trumpas poilsis', en: 'short rest' }, long: { lt: 'ilgas poilsis', en: 'long rest' }, dawn: { lt: 'aušra', en: 'dawn' } };
const SPEED_MODE: Record<string, { lt: string; en: string }> = { climb: { lt: 'lipimas', en: 'climb' }, swim: { lt: 'plaukimas', en: 'swim' }, fly: { lt: 'skrydis', en: 'fly' } };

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
  const dotTitle = expertise ? t('Meistriškumas (×2 ĮP)', 'Expertise (×2 PB)') : proficient ? t('Įgudęs', 'Proficient') : t('Neįgudęs', 'Not proficient');
  const profDetail = expertise
    ? t(`Meistriškumas (+${pb * 2} ĮP) · Metimas: d20 ${fmt(bonus)}`, `Expertise (+${pb * 2} PB) · Roll: d20 ${fmt(bonus)}`)
    : proficient
      ? t(`Įgudęs (+${pb} ĮP) · Metimas: d20 ${fmt(bonus)}`, `Proficient (+${pb} PB) · Roll: d20 ${fmt(bonus)}`)
      : t(`Neįgudęs · Metimas: d20 ${fmt(bonus)}`, `Not proficient · Roll: d20 ${fmt(bonus)}`);

  return (
    <li>
      <button
        type="button"
        className="sheet-check-row sheet-rollable w-full text-left"
        onClick={() => dice?.rollD20(`${labelLt} (${abilityShortLbl})`, bonus, t('Įgūdis', 'Skill'))}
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
  const name = attack ? attack.name : t('Smūgis be ginklo', 'Unarmed strike');
  const atkNum = attack ? attack.bonus : unarmedBonus;
  const bonus = atkNum !== undefined ? fmt(atkNum) : '—';
  const dmgTypeLt = attack ? damageTypeLabel(attack.type, true) : undefined;
  const dmgText = attack
    ? `${attack.damage} ${dmgTypeLt}`
    : (resolved?.yours[1]?.value ?? t('1 + JĖG', '1 + STR'));

  const rollAttack = () => {
    if (atkNum !== undefined) dice?.rollD20(name, atkNum, t('Ataka', 'Attack'));
  };

  return (
    <details
      className="sheet-atk-row"
      {...tip({
        title: `${name} — ${t('ataka', 'attack')}`,
        body: CORE_HELP.attacks.body,
        detail: t(`Atakos metimas: d20 ${bonus} prieš taikinio ŠK · Pataikius žala: ${dmgText}${attack?.range ? ` · Nuotolis: ${attack.range} pėd.` : ''}`, `Attack roll: d20 ${bonus} vs target AC · On hit: ${dmgText}${attack?.range ? ` · Range: ${attack.range} ft.` : ''}`),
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
          title={t('Ridenti atakos metimą', 'Roll attack')}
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
            title={t('Ridenti žalą', 'Roll damage')}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const expr = attack?.damage ?? resolved?.yours[1]?.roll;
              if (expr) dice?.rollExpr(name, expr, t('Žala', 'Damage'), dmgTypeLt ?? resolved?.yours[1]?.note);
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

  // Table-play trackers, saved with the character (survive reloads and navigation)
  const play = usePlay(c, d);
  const { inspired, hp: hpCurrent, temp: hpTemp, usedHd, deathSucc, deathFail, spentRes } = play;
  const setHpCurrent = (v: number | ((n: number) => number)) => play.setHp(typeof v === 'function' ? v(hpCurrent) : v);
  const setHpTemp = (v: number | ((n: number) => number)) => play.set({ temp: Math.max(0, typeof v === 'function' ? v(hpTemp) : v) });
  const [hpDelta, setHpDelta] = useState('');
  const applyDelta = (kind: 'damage' | 'heal' | 'temp') => {
    const n = parseInt(hpDelta.replace(/[^\d]/g, ''), 10);
    if (!Number.isFinite(n) || n <= 0) return;
    if (kind === 'damage') play.damage(n);
    else if (kind === 'heal') play.heal(n);
    else play.tempHp(n);
    setHpDelta('');
  };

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

  const homeland = [c.homeland && ct(c.homeland), c.village].filter(Boolean).join(', ');
  const bonds = [c.story.hooks[3], c.story.hooks[4]].filter(Boolean).join('\n');
  const levelText = t(`${c.level} lygis`, `level ${c.level}`);
  const classAndLevel = cls ? `${classLabel(c)} · ${levelText}` : levelText;
  const encumbered = d.carry.weight > d.carry.capacity;
  const speedMeters = Math.round(d.speed * 0.3 * 10) / 10;

  return (
    <article className="sheet-page" aria-label={t('Veikėjo lapas — 1 puslapis', 'Character sheet — page 1')}>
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
            aria-label={c.portrait ? t('Keisti portretą', 'Change portrait') : t('Įkelti portretą', 'Upload portrait')}
            title={c.portrait ? t('Keisti portretą', 'Change portrait') : t('Įkelti portretą', 'Upload portrait')}
          >
            {c.portrait ? <img src={c.portrait} alt="" /> : classIcon ? <Icon name={classIcon} size={30} /> : <Ornament name="perkunas" size={30} />}
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="sheet-name-value">{c.name || t('Bevardis', 'Nameless')}</h1>
            <div className="sheet-meta-lbl">{t('Veikėjo vardas', 'Character name')}</div>
          </div>
        </div>

        <div className="sheet-meta-grid">
          <div className="sheet-meta-cell" {...tip(CORE_HELP.classLevel)}>
            <span className="sheet-meta-val">{classAndLevel || '—'}</span>
            <span className="sheet-meta-lbl">{t('Klasė ir lygis', 'Class & level')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.background)}>
            <span className="sheet-meta-val">{backgroundLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">{t('Kilmė', 'Background')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{homeland || '—'}</span>
            <span className="sheet-meta-lbl">{t('Kraštas / kaimas', 'Homeland / village')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.race)}>
            <span className="sheet-meta-val">{raceLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">{t('Rasė', 'Race')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.alignment)}>
            <span className="sheet-meta-val">{c.alignment ? tl(glossary.alignments[c.alignment as Alignment]) : '—'}</span>
            <span className="sheet-meta-lbl">{t('Pasaulėžiūra', 'Alignment')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.deity)}>
            <span className="sheet-meta-val">{deityLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">{t('Tikėjimas', 'Faith')}</span>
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
            <div className="sheet-abilities-rail" aria-label={t('Pagrindinės savybės', 'Ability scores')}>
              {ABILITIES.map((a: Ability) => {
                const lbl = { name: abilityName(a), short: abilityShort(a) };
                const bonusParts = d.agg.bonusBreakdown
                  .filter((b) => b.ability === a)
                  .map((b) => `${fmt(b.value)} (${b.source})`);
                const detail = `${t('Pradinė reikšmė', 'Base score')} ${d.base[a]}${bonusParts.length ? ` · ${bonusParts.join(', ')}` : ''} = ${d.scores[a]} (${t('modifikatorius', 'modifier')} ${fmt(d.mods[a])})`;
                return (
                  <button
                    key={a}
                    type="button"
                    className="sheet-ability-card sheet-rollable"
                    onClick={() => dice?.rollD20(`${lbl.name} (${lbl.short})`, d.mods[a], t('Savybė', 'Ability'))}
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
                onClick={() => play.set({ inspired: !inspired })}
                {...tip({
                  ...CORE_HELP.inspiration,
                  detail: inspired ? t('Įkvėpimą turite — panaudoję spustelėkite dar kartą.', 'You have inspiration — click again once you use it.') : t('Gavę įkvėpimą spustelėkite — bus uždėtas antspaudas.', 'Click when you gain inspiration — a seal is stamped.'),
                })}
              >
                <span className="sheet-badge-box" aria-hidden="true">
                  <WaxSealIcon active={inspired} />
                </span>
                <span className="sheet-badge-label">{t('Įkvėpimas', 'Inspiration')}</span>
              </button>

              <div
                className="sheet-badge-bar"
                {...tip({
                  ...CORE_HELP.proficiencyBonus,
                  detail: t(`${c.level} lygio premija: ${fmt(d.pb)}`, `Level ${c.level} bonus: ${fmt(d.pb)}`),
                })}
              >
                <span className="sheet-badge-box num">{fmt(d.pb)}</span>
                <span className="sheet-badge-label flex items-center justify-between gap-1">
                  <span>{t('Įgudimo premija', 'Proficiency bonus')}</span>
                  <D20Icon size={15} className="opacity-65 shrink-0" />
                </span>
              </div>

              {/* Saving Throws */}
              <section className="sheet-box" aria-label={t('Gelbėjimosi metimai', 'Saving throws')}>
                <ul className="sheet-check-list">
                  {ABILITIES.map((a) => {
                    const prof = d.saves[a].proficient;
                    const saveLbl = abilityName(a);
                    return (
                      <li key={a}>
                        <button
                          type="button"
                          className="sheet-check-row sheet-rollable w-full text-left"
                          onClick={() => dice?.rollD20(saveLbl, d.saves[a].bonus, t('Gelbėjimasis', 'Save'))}
                          {...tip({
                            ...SAVE_HELP[a],
                            detail: `${prof ? t(`Įgudęs (${fmt(d.mods[a])} + ${d.pb} ĮP)`, `Proficient (${fmt(d.mods[a])} + ${d.pb} PB)`) : t(`Neįgudęs (${fmt(d.mods[a])})`, `Not proficient (${fmt(d.mods[a])})`)} · ${t('Metimas', 'Roll')}: d20 ${fmt(d.saves[a].bonus)}`,
                          })}
                        >
                          <span className="sheet-prof-dot" data-state={prof ? 'proficient' : 'none'} aria-label={prof ? t('Įgudęs', 'Proficient') : t('Neįgudęs', 'Not proficient')}>
                            {prof ? '●' : '○'}
                          </span>
                          <span className="sheet-bonus-line">{fmt(d.saves[a].bonus)}</span>
                          <span>{saveLbl}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="sheet-caption" {...tip(CORE_HELP.savingThrows)}>{t('Gelbėjimosi metimai', 'Saving throws')}</div>
              </section>

              {/* Skills */}
              <section className="sheet-box" aria-label={t('Įgūdžiai', 'Skills')}>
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
                    {t(`Devynių amatų meistras: +${Math.floor(d.pb / 2)} įgūdžiams, kuriuose neįgudęs`, `Jack of All Trades: +${Math.floor(d.pb / 2)} to skills you are not proficient in`)}
                  </p>
                )}
                <div className="sheet-caption" {...tip(CORE_HELP.skills)}>
                  {t('Įgūdžiai', 'Skills')} <span className="font-normal opacity-75 normal-case ui sheet-no-print">({t('spustelėkite', 'click')})</span>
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
                detail: `10 + ${t('Pastabumas', 'Perception')} (${fmt(d.skills.perception.bonus)}) = ${d.passive.perception}`,
              })}
            >
              <span className="sheet-passive-val num">{d.passive.perception}</span>
              <span className="sheet-passive-lbl">
                <Icon name="perception" size={14} className="shrink-0 opacity-75" />
                <span>{t('Pasyvus pastabumas (IŠM)', 'Passive Perception (WIS)')}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 justify-center">
              <span
                className="sheet-chip num"
                {...tip({
                  ...CORE_HELP.passiveInvestigation,
                  detail: `10 + ${t('Tyrinėjimas', 'Investigation')} (${fmt(d.skills.investigation.bonus)}) = ${d.passive.investigation}`,
                })}
              >
                {t('Pas. tyrinėjimas', 'Pass. Investigation')}: <b>{d.passive.investigation}</b>
              </span>
              <span
                className="sheet-chip num"
                {...tip({
                  ...CORE_HELP.passiveInsight,
                  detail: `10 + ${t('Įžvalgumas', 'Insight')} (${fmt(d.skills.insight.bonus)}) = ${d.passive.insight}`,
                })}
              >
                {t('Pas. įžvalgumas', 'Pass. Insight')}: <b>{d.passive.insight}</b>
              </span>
              {d.agg.darkvision > 0 && (
                <span
                  className="sheet-chip num"
                  {...tip({
                    ...CORE_HELP.darkvision,
                    detail: t(`Nuotolis: ${d.agg.darkvision} pėd. (≈ ${Math.round(d.agg.darkvision * 0.3)} m)`, `Range: ${d.agg.darkvision} ft. (≈ ${Math.round(d.agg.darkvision * 0.3)} m)`),
                  })}
                >
                  {t('Tamsoregė', 'Darkvision')}: <b>{d.agg.darkvision} {t('pėd.', 'ft.')}</b>
                </span>
              )}
            </div>
          </div>

          {/* Other Proficiencies & Languages */}
          <section className="sheet-box" aria-label={t('Kiti įgudimai ir kalbos', 'Other proficiencies & languages')} {...tip(CORE_HELP.proficiencies)}>
            <div className="sheet-box-head">{t('Kiti įgudimai ir kalbos', 'Other proficiencies & languages')}</div>
            <dl className="space-y-1.5 text-sm">
              <div>
                <dt className="sheet-sublabel">{t('Kalbos', 'Languages')}</dt>
                <dd>{languages.join(', ')}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">{t('Šarvai', 'Armor')}</dt>
                <dd>{armorProfs.length ? armorProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">{t('Ginklai', 'Weapons')}</dt>
                <dd>{weaponProfs.length ? weaponProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="sheet-sublabel">{t('Įrankiai', 'Tools')}</dt>
                <dd>{toolProfs.length ? toolProfs.join(', ') : '—'}</dd>
              </div>
              {d.agg.notes.length > 0 && (
                <div>
                  <dt className="sheet-sublabel">{t('Pastabos', 'Notes')}</dt>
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
                  detail: `${t('Šaltinis', 'Source')}: ${d.acSource} = ${d.ac}${d.stealthDisadvantage ? t(' · Nepalankumas Sėlinimui', ' · Stealth disadvantage') : ''}`,
                })}
              >
                <AcShieldFrame>
                  <div className="sheet-combat-num num">{d.ac}</div>
                  <div className="sheet-caption !pt-1 !mt-0">{t('Šarvų klasė', 'Armor Class')}</div>
                </AcShieldFrame>
                <div className="ui text-[0.6rem] sheet-muted leading-tight mt-1 text-center line-clamp-1 max-w-full">
                  {d.acSource}
                </div>
                {d.stealthDisadvantage && (
                  <div className="ui text-[0.58rem] sheet-danger-text font-semibold leading-tight text-center">{t('Sėlin. nepalank.', 'Stealth disadv.')}</div>
                )}
              </div>

              <button
                type="button"
                className="sheet-combat-stat sheet-rollable"
                onClick={() => dice?.rollD20(t('Iniciatyva', 'Initiative'), d.initiative, t('Kova', 'Combat'))}
                {...tip({
                  ...CORE_HELP.initiative,
                  detail: t(`Metimas kovos pradžioje: d20 ${fmt(d.initiative)}`, `Rolled at the start of combat: d20 ${fmt(d.initiative)}`),
                })}
              >
                <Icon name="initiative" size={14} className="sheet-combat-icon" />
                <div className="sheet-combat-num num">{fmt(d.initiative)}</div>
                <div className="sheet-caption">{t('Iniciatyva', 'Initiative')}</div>
              </button>

              <div
                className="sheet-combat-stat"
                {...tip({
                  ...CORE_HELP.speed,
                  detail: t(`${d.speed} pėd. ≈ ${String(speedMeters).replace('.', ',')} m (${Math.floor(d.speed / 5)} langel. per ėjimą)`, `${d.speed} ft. ≈ ${speedMeters} m (${Math.floor(d.speed / 5)} squares per turn)`),
                })}
              >
                <Icon name="speed" size={14} className="sheet-combat-icon" />
                <div className="sheet-combat-num num">{d.speed}<span className="text-xs font-normal ml-1">{t('pėd.', 'ft.')}</span></div>
                {d.agg.otherSpeeds.length > 0 && (
                  <div className="ui text-[0.6rem] sheet-muted leading-tight mt-0.5">
                    {d.agg.otherSpeeds.map((s) => `${SPEED_MODE[s.mode] ? tl(SPEED_MODE[s.mode]) : s.mode} ${s.value === 'walk' ? d.speed : s.value}`).join(', ')}
                  </div>
                )}
                <div className="sheet-caption">{t('Greitis', 'Speed')}</div>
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
                    <span>{t('Maksimalios gyvybės', 'Max HP')}: <b className="num" style={{ color: 'var(--sh-ink)' }}>{d.hpMax}</b></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {hpCurrent !== d.hpMax && (
                      <button
                        type="button"
                        className="sheet-link text-[0.68rem] sheet-no-print"
                        onClick={() => setHpCurrent(d.hpMax)}
                      >
                        {t('Atstatyti', 'Reset')}
                      </button>
                    )}
                    <InfoPopover title={t('Gyvybių skaičiavimas', 'HP calculation')} label={t('Gyvybių skaičiavimas', 'HP calculation')}>
                      <ul className="list-disc pl-4 space-y-1">
                        {d.hpBreakdown.map((line, i) => <li key={i}>{line}</li>)}
                      </ul>
                    </InfoPopover>
                  </span>
                </div>
                <div {...tip({ ...CORE_HELP.hpCurrent, detail: t(`Dabar: ${hpCurrent} / ${d.hpMax} GT`, `Now: ${hpCurrent} / ${d.hpMax} HP`) })}>
                  <div className="sheet-hp-controls">
                    <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t('Sumažinti gyvybes', 'Decrease HP')} onClick={() => setHpCurrent((v) => Math.max(0, v - 1))}>−</button>
                    <HpNumberInput
                      value={hpCurrent}
                      max={d.hpMax}
                      onChange={setHpCurrent}
                      ariaLabel={t('Dabartinės gyvybės', 'Current HP')}
                      className={`sheet-hp-input sheet-hp-current num ${hpCurrent === 0 ? 'sheet-danger-text' : ''}`}
                    />
                    <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t('Padidinti gyvybes', 'Increase HP')} onClick={() => setHpCurrent((v) => Math.min(d.hpMax, v + 1))}>+</button>
                  </div>
                  <div className="sheet-caption">{t('Dabartinės gyvybės', 'Current HP')}</div>
                </div>
              </div>

              <div className="sheet-hp-box" {...tip(CORE_HELP.hpTemp)}>
                <div className="sheet-hp-controls !py-1">
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t('Sumažinti laikinas gyvybes', 'Decrease temporary HP')} onClick={() => setHpTemp((v) => Math.max(0, v - 1))}>−</button>
                  <HpNumberInput
                    value={hpTemp}
                    onChange={setHpTemp}
                    ariaLabel={t('Laikinos gyvybės', 'Temporary HP')}
                    className="sheet-hp-input sheet-hp-temp-val num"
                  />
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t('Padidinti laikinas gyvybes', 'Increase temporary HP')} onClick={() => setHpTemp((v) => v + 1)}>+</button>
                </div>
                <div className="sheet-caption">{t('Laikinos gyvybės', 'Temporary HP')}</div>
              </div>
            </div>

            {/* Quick damage / healing entry */}
            <form
              className="sheet-hp-delta sheet-no-print"
              onSubmit={(e) => { e.preventDefault(); applyDelta('damage'); }}
              aria-label={t('Žala ir gydymas', 'Damage and healing')}
            >
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="field sheet-hp-delta-input num"
                placeholder={t('Kiek?', 'Amount')}
                aria-label={t('Žalos ar gydymo kiekis', 'Damage or healing amount')}
                value={hpDelta}
                onChange={(e) => setHpDelta(e.target.value.replace(/[^\d]/g, ''))}
              />
              <button type="submit" className="btn btn-dark sheet-hp-delta-btn" disabled={!hpDelta} title={t('Atimti iš gyvybių (pirma nuimamos laikinos)', 'Subtract from HP (temporary HP first)')}>
                − {t('Žala', 'Damage')}
              </button>
              <button type="button" className="btn btn-dark sheet-hp-delta-btn" disabled={!hpDelta} onClick={() => applyDelta('heal')}>
                + {t('Gydymas', 'Heal')}
              </button>
              <button type="button" className="btn btn-ghost sheet-hp-delta-btn" disabled={!hpDelta} onClick={() => applyDelta('temp')} title={t('Laikinos gyvybės nesumuojamos — lieka didesnė reikšmė', 'Temporary HP do not stack — the higher value stays')}>
                {t('Laik.', 'Temp')}
              </button>
            </form>

            {/* Hit Dice & Death Saves */}
            <div className="sheet-vital-pair">
              <div
                className="sheet-box !p-2"
                {...tip({
                  ...CORE_HELP.hitDice,
                  detail: t(`Vienas kauliukas atkuria: 1d${hd} ${fmt(d.mods.con)} GT (liko ${c.level - usedHd} iš ${c.level})`, `One die restores 1d${hd} ${fmt(d.mods.con)} HP (${c.level - usedHd} of ${c.level} left)`),
                })}
              >
                <div className="ui text-[0.68rem] sheet-muted flex justify-between pb-1 mb-1.5" style={{ borderBottom: '1px solid var(--sh-border-soft)' }}>
                  <span>{t('Iš viso', 'Total')}</span>
                  <b className="num" style={{ color: 'var(--sh-ink)' }}>{c.level}d{hd}</b>
                </div>
                <div className="flex flex-col items-center justify-center flex-1 gap-1">
                  <button
                    type="button"
                    className="display text-lg font-bold num inline-flex items-center gap-1.5 sheet-roll-inline"
                    title={t('Panaudoti gyvybės kauliuką: mesti 1d + IŠT ir pridėti prie GT', 'Spend a hit die: roll 1d + CON and add it to HP')}
                    disabled={usedHd >= c.level}
                    onClick={() => {
                      // Spending a hit die (short rest): roll 1dX + CON and heal that much.
                      const total = dice?.rollExpr(t('Gyvybės kauliukas', 'Hit die'), `1d${hd}${d.mods.con ? fmt(d.mods.con) : ''}`, t('Poilsis', 'Rest'), t('pridėta prie GT', 'added to HP'));
                      if (total == null) return;
                      play.set((x) => ({ ...x, usedHd: Math.min(c.level, (x.usedHd ?? 0) + 1) }));
                      play.heal(Math.max(0, total));
                    }}
                  >
                    <HitDieIcon die={hd} size={17} />
                    <span>{c.level - usedHd}d{hd}</span>
                  </button>
                  {c.level <= 12 && (
                    <div className="sheet-pip-group justify-center sheet-no-print" role="group" aria-label={t('Panaudoti gyvybės kauliukai', 'Used hit dice')}>
                      {Array.from({ length: c.level }, (_, i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip is-square"
                          aria-pressed={i < usedHd}
                          aria-label={t(`Kauliukas ${i + 1}`, `Die ${i + 1}`)}
                          onClick={() => play.set({ usedHd: toggleCount(usedHd, i) })}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="sheet-caption">{t('Gyvybės kauliukai', 'Hit dice')}</div>
              </div>

              <div className="sheet-box !p-2" {...tip(CORE_HELP.deathSaves)}>
                <div className="space-y-1.5 my-auto">
                  <div className="sheet-death-row">
                    <span>{t('Sėkmės', 'Successes')}</span>
                    <div className="sheet-pip-group" role="group" aria-label={t('Mirties metimų sėkmės', 'Death save successes')}>
                      {[0, 1, 2].map((i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip"
                          data-tone="success"
                          aria-pressed={i < deathSucc}
                          aria-label={`${t('Sėkmė', 'Success')} ${i + 1}`}
                          onClick={() => play.set({ deathSucc: toggleCount(deathSucc, i) })}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="sheet-death-row">
                    <span>{t('Nesėkmės', 'Failures')}</span>
                    <div className="sheet-pip-group" role="group" aria-label={t('Mirties metimų nesėkmės', 'Death save failures')}>
                      {[0, 1, 2].map((i) => (
                        <button
                          key={i}
                          type="button"
                          className="sheet-pip"
                          data-tone="fail"
                          aria-pressed={i < deathFail}
                          aria-label={`${t('Nesėkmė', 'Failure')} ${i + 1}`}
                          onClick={() => play.set({ deathFail: toggleCount(deathFail, i) })}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="sheet-caption sheet-roll-inline w-full"
                  title={t('Ridenti mirties gelbėjimosi metimą (d20)', 'Roll a death saving throw (d20)')}
                  onClick={() => dice?.rollD20(t('Mirties gelbėjimosi metimas', 'Death saving throw'), 0, t('Mirties metimas', 'Death save'), t('10+ sėkmė', '10+ success'))}
                >
                  {t('Mirties metimai', 'Death saves')}
                </button>
              </div>
            </div>
          </div>

          {/* Attacks & Spellcasting */}
          <section className="sheet-box" aria-label={t('Atakos ir burtai', 'Attacks & spellcasting')}>
            <div className="sheet-box-head" {...tip(CORE_HELP.attacks)}>
              <Icon name="fighter" size={14} />
              <span>{t('Atakos ir burtai', 'Attacks & spellcasting')}</span>
            </div>
            <div className="sheet-atk-header">
              <span>{t('Pavadinimas', 'Name')}</span>
              <span className="text-center">{t('Ataka', 'Attack')}</span>
              <span>{t('Žala / tipas', 'Damage / type')}</span>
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
                  title: `${d.casting.label} — ${t('burtų santrauka', 'spellcasting summary')}`,
                  body: t('SK — sudėtingumo klasė, kurią priešas turi pasiekti gelbėjimosi metimu; ataka — premija, pridedama prie burtų atakos metimo (d20 + premija).', 'DC — the difficulty class a foe must meet with a saving throw; attack — the bonus added to spell attack rolls (d20 + bonus).'),
                  detail: t(`Gelbėjimosi SK ${d.casting.dc} · Burtų ataka d20 ${fmt(d.casting.attack)}`, `Save DC ${d.casting.dc} · Spell attack d20 ${fmt(d.casting.attack)}`),
                })}
              >
                <div>
                  <span className="font-bold uppercase tracking-wide" style={{ color: 'var(--sh-accent)' }}>{d.casting.label}</span>
                  <span className="ml-2 num">
                    {t('SK', 'DC')} <b>{d.casting.dc}</b> ·{' '}
                    <button
                      type="button"
                      className="sheet-roll-inline"
                      title={t('Ridenti burtų ataką', 'Roll a spell attack')}
                      onClick={() => dice?.rollD20(d.casting!.label, d.casting!.attack, t('Burtų ataka', 'Spell attack'))}
                    >
                      {t('Ataka', 'Attack')} <b>{fmt(d.casting.attack)}</b>
                    </button>
                  </span>
                </div>
                {onOpenSpells && (
                  <button type="button" className="sheet-link sheet-no-print" onClick={onOpenSpells}>
                    {t('Burtų lapas', 'Spell sheet')} →
                  </button>
                )}
              </div>
            )}

            {d.resources.length > 0 && (
              <div className="mt-3 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }} {...tip(CORE_HELP.resources)}>
                <div className="sheet-sublabel mb-1.5">{t('Ištekliai', 'Resources')}</div>
                <ul className="space-y-1.5 text-sm">
                  {d.resources.map((r) => {
                    const spent = spentRes[r.id] ?? 0;
                    return (
                      <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <b>{r.label}</b>
                          {r.die && <span className="ui text-xs sheet-muted ml-1">({r.die})</span>}
                          <span className="ui text-[0.7rem] sheet-muted ml-1.5">/ {r.id === 'arcaneRecovery' ? t('1 k. per dieną, po trumpo poilsio', 'once per day, after a short rest') : REST[r.resetsOn] ? tl(REST[r.resetsOn]) : r.resetsOn}</span>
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
                                onClick={() => play.set({ spentRes: { ...spentRes, [r.id]: toggleCount(spent, i) } })}
                              />
                            ))}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t(`Panaudoti: ${r.label}`, `Use: ${r.label}`)} disabled={spent >= r.max} onClick={() => play.set({ spentRes: { ...spentRes, [r.id]: Math.min(r.max, spent + 1) } })}>−</button>
                            <span className="ui text-xs font-bold num min-w-[3.2rem] text-center">{r.max - spent}/{r.max}</span>
                            <button type="button" className="sheet-step-btn sheet-no-print" aria-label={t(`Atgauti: ${r.label}`, `Regain: ${r.label}`)} disabled={spent <= 0} onClick={() => play.set({ spentRes: { ...spentRes, [r.id]: Math.max(0, spent - 1) } })}>+</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Equipment & Coins */}
          <section className="sheet-box" aria-label={t('Įranga ir monetos', 'Equipment & coins')}>
            <div className="sheet-box-head" {...tip(CORE_HELP.equipment)}>{t('Įranga', 'Equipment')}</div>
            <div className="sheet-equip-grid">
              <div className="sheet-coins" aria-label={t('Monetos', 'Coins')}>
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsGp, detail: `${t('Turima', 'Held')}: ${c.coins.gp} ${coinShort('gp')}` })}>
                  <span className="sheet-coin-code">{coinShort('gp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.gp}</span>
                </div>
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsSp, detail: `${t('Turima', 'Held')}: ${c.coins.sp} ${coinShort('sp')}` })}>
                  <span className="sheet-coin-code">{coinShort('sp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.sp}</span>
                </div>
                <div className="sheet-coin-pill" {...tip({ ...CORE_HELP.coinsCp, detail: `${t('Turima', 'Held')}: ${c.coins.cp} ${coinShort('cp')}` })}>
                  <span className="sheet-coin-code">{coinShort('cp')}</span>
                  <span className="sheet-coin-amt num">{c.coins.cp}</span>
                </div>
              </div>

              <div className="min-w-0">
                {c.inventory.length > 0 ? (
                  <ul className="space-y-1 text-sm">
                    {c.inventory.map((entry) => {
                      const item = entry.itemId ? ITEM_BY_ID[entry.itemId] : undefined;
                      const label = entry.name ? ct(entry.name) : item ? itemName(item) : '?';
                      return (
                        <li key={entry.uid} className="sheet-inv-row">
                          <span className="min-w-0">
                            {entry.equipped && <span className="font-bold mr-1" style={{ color: 'var(--sh-success)' }} title={t('Užsidėta / rankoje', 'Equipped / in hand')}>✓</span>}
                            <span className={entry.equipped ? 'font-semibold' : ''}>{label}</span>
                            {entry.twoHanded && <span className="ui text-[0.65rem] sheet-muted ml-1">{t('(2 rank.)', '(2-handed)')}</span>}
                            {entry.notes && <span className="text-xs sheet-muted italic ml-1">— {entry.notes}</span>}
                          </span>
                          {entry.qty > 1 && <span className="ui text-xs sheet-muted shrink-0 num">×{entry.qty}</span>}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm sheet-muted italic">{t('Įranga nepasirinkta.', 'No equipment chosen.')}</p>
                )}

                <div
                  className={`mt-2.5 pt-1.5 ui text-[0.72rem] flex justify-between num ${encumbered ? 'sheet-danger-text font-bold' : 'sheet-muted'}`}
                  style={{ borderTop: '1px solid var(--sh-border-soft)' }}
                  {...tip({
                    ...CORE_HELP.carryWeight,
                    detail: t(`JĖG ${d.scores.str} × 15 = ${d.carry.capacity} sv. (dabar nešate ${fmtNum(d.carry.weight)} sv.)`, `STR ${d.scores.str} × 15 = ${d.carry.capacity} lb. (now carrying ${fmtNum(d.carry.weight)} lb.)`),
                  })}
                >
                  <span>{t('Nešamas svoris', 'Carried weight')}</span>
                  <span>{fmtNum(d.carry.weight)} / {d.carry.capacity} {t('sv.', 'lb.')}</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ================= COLUMN 3: Personality Traits, Ideals, Bonds, Flaws & Features/Traits ================= */}
        <div className="sheet-col sheet-col-right">
          {/* Official 5e 4-box Personality Well */}
          <div className="sheet-well" aria-label={t('Asmenybė', 'Personality')}>
            <div className="sheet-trait-card" {...tip(CORE_HELP.personality)}>
              <div className="sheet-trait-text">{c.story.personality || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">{t('Asmenybės bruožai', 'Personality traits')}</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.ideals)}>
              <div className="sheet-trait-text">{c.story.wants || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">{t('Idealai (ko nori)', 'Ideals (wants)')}</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.bonds)}>
              <div className="sheet-trait-text">{bonds || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">{t('Ryšiai', 'Bonds')}</div>
            </div>
            <div className="sheet-trait-card" {...tip(CORE_HELP.flaws)}>
              <div className="sheet-trait-text">{c.story.fears || <span className="sheet-muted italic opacity-65">—</span>}</div>
              <div className="sheet-caption">{t('Trūkumai ir baimės', 'Flaws and fears')}</div>
            </div>
          </div>

          {/* Features & Traits */}
          <section className="sheet-box" aria-label={t('Ypatybės ir bruožai', 'Features & traits')}>
            <div className="sheet-box-head" {...tip(CORE_HELP.features)}>
              <Icon name="pb" size={14} />
              <span>{t('Ypatybės ir bruožai', 'Features & traits')}</span>
            </div>
            <p className="ui text-[0.7rem] sheet-muted mb-2 sheet-no-print">
              {t('Spustelėkite gebėjimą ir pamatysite taikinį, nuotolį, savo ir taikinio metimus.', 'Click a feature to see its target, range, and your and the target’s rolls.')}
            </p>

            {cls && features.length > 0 && (
              <div className="mb-2.5">
                <div className="sheet-sublabel mb-1">{t('Klasės ypatybės', 'Class features')}</div>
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
                <div className="sheet-sublabel mb-1">{t('Pasirinktos ypatybės', 'Chosen options')}</div>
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
                <div className="sheet-sublabel mb-1">{t('Talentai', 'Feats')}</div>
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
                <div className="sheet-sublabel mb-1">{t('Rasės bruožai', 'Racial traits')}</div>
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
                <div className="sheet-sublabel mb-1">{t('Kilmės savybė', 'Background feature')}</div>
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
