import { useState } from 'react';
import {
  backgroundCard, featCard, featureCard, optionCard, skillCard, traitCard, weaponCard,
} from '../../data/abilities';
import { BACKGROUND_BY_ID, CUSTOM_BACKGROUND_ID } from '../../data/backgrounds';
import { CLASS_BY_ID } from '../../data/classes';
import { ITEM_BY_ID } from '../../data/equipment';
import { FEATS } from '../../data/feats';
import glossary from '../../data/glossary-lt.json';
import { RACE_BY_ID } from '../../data/races';
import type { Ability, Alignment, Character, Item, SkillId } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { CURRENCY, LANGUAGE_POOL, NATIVE_LANGUAGE, SECRET_LANGUAGES } from '../../data/zemaiciai-1398';
import { fmt, SKILL_ABILITY, SKILLS, type Attack, type Derived } from '../../engine/calculator';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from '../../engine/character';
import { activeSubclass } from '../../engine/effectsReducer';
import { AbilityFacts, AbilityRow, useAbility } from '../abilities/AbilityCard';
import { itemName } from '../steps/Step8Equipment';
import { InfoPopover, Ornament, abilityLabel, skillLabel, toolLabel, useLabel } from '../ui';

const REST: Record<string, string> = { short: 'trumpas poilsis', long: 'ilgas poilsis', dawn: 'aušra' };
const DMG_LT: Record<string, string> = { slashing: 'kert.', piercing: 'durt.', bludgeoning: 'smūg.' };
const SPEED_MODE_LT: Record<string, string> = { climb: 'lipimas', swim: 'plaukimas', fly: 'skrydis' };

function SkillRow({ skillId, bonus, proficient, expertise }: {
  skillId: SkillId;
  bonus: number;
  proficient: boolean;
  expertise: boolean;
}) {
  const source = skillCard(skillId);
  const resolved = useAbility(source);
  const abilityShort = abilityLabel(SKILL_ABILITY[skillId]).short;
  const state = expertise ? 'expertise' : proficient ? 'proficient' : 'none';
  const dot = expertise ? '◆' : proficient ? '●' : '○';
  const dotTitle = expertise ? 'Meistriškumas (×2 ĮP)' : proficient ? 'Įgudęs' : 'Neįgudęs';

  return (
    <li>
      <details className="sheet-skill-details">
        <summary>
          <span className="sheet-prof-dot" data-state={state} title={dotTitle} aria-label={dotTitle}>{dot}</span>
          <span className="sheet-bonus-line">{fmt(bonus)}</span>
          <span className="min-w-0 truncate">
            {skillLabel(skillId).lt}
            <span className="sheet-skill-tag">({abilityShort})</span>
          </span>
        </summary>
        {resolved && (
          <div className="sheet-skill-details-body">
            <AbilityFacts r={resolved} compact />
          </div>
        )}
      </details>
    </li>
  );
}

function AttackTableRow({ attack, item, unarmedBonus }: { attack?: Attack; item?: Item; unarmedBonus?: number }) {
  const source = item ? weaponCard(item) : weaponCard('unarmed');
  const resolved = useAbility(source, item ? { weapon: item } : undefined);
  const name = attack ? attack.name : 'Smūgis be ginklo';
  const bonus = attack ? fmt(attack.bonus) : unarmedBonus !== undefined ? fmt(unarmedBonus) : '—';
  const dmgText = attack
    ? `${attack.damage} ${DMG_LT[attack.type] ?? attack.type}`
    : (resolved?.yours[1]?.value ?? '1 + JĖG');

  return (
    <details className="sheet-atk-row">
      <summary>
        <span className="font-semibold leading-snug" title={name}>
          {name}
          {attack?.range && <span className="ui text-[0.65rem] text-bark font-normal ml-1">({attack.range})</span>}
        </span>
        <span className="sheet-atk-cell text-center num">{bonus}</span>
        <span className="sheet-atk-cell" title={dmgText}>{dmgText}</span>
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
  const cls = CLASS_BY_ID[c.classId];
  const sub = activeSubclass(c, cls);
  const subId = sub?.id;
  const race = RACE_BY_ID[c.raceId];
  const bg = BACKGROUND_BY_ID[c.backgroundId === CUSTOM_BACKGROUND_ID ? c.customBackground.featureFrom : c.backgroundId];
  const hd = cls?.hitDie ?? 8;

  // Interactive table-play session trackers (non-destructive, local to sheet view)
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
    NATIVE_LANGUAGE,
    ...(secretLang ? [secretLang] : []),
    ...[...d.agg.proficiencies.language.keys()].map((id) => LANGUAGE_POOL.find((l) => l.id === id)?.name ?? id),
  ];
  const profLabel = (id: string) => ITEM_BY_ID[id]?.name.lt ?? toolLabel(id).lt;
  const armorProfs = [...d.agg.proficiencies.armor.keys()].map(profLabel);
  const weaponProfs = [...d.agg.proficiencies.weapon.keys()].map(profLabel);
  const toolProfs = [...d.agg.proficiencies.tool.keys()].map(profLabel);

  const homeland = [c.homeland, c.village].filter(Boolean).join(', ');
  const bonds = [c.story.hooks[3], c.story.hooks[4]].filter(Boolean).join('\n');
  const classAndLevel = cls ? `${classLabel(c)} · ${c.level} lyg.` : `${c.level} lyg.`;
  const encumbered = d.carry.weight > d.carry.capacity;

  return (
    <article className="sheet-page" aria-label="Veikėjo lapas — 1 puslapis">
      {/* ---------- Standard 5e Header Banner ---------- */}
      <header className="sheet-header">
        <div className="sheet-name-banner">
          {c.portrait ? (
            <img src={c.portrait} alt="" className="sheet-name-portrait" />
          ) : (
            <div className="sheet-name-portrait grid place-items-center text-bark" aria-hidden="true">
              <Ornament name="perkunas" size={32} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="sheet-name-value">{c.name || 'Bevardis'}</h1>
            <div className="sheet-meta-lbl">Veikėjo vardas</div>
          </div>
        </div>

        <div className="sheet-meta-grid">
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{classAndLevel || '—'}</span>
            <span className="sheet-meta-lbl">Klasė ir lygis</span>
          </div>
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{backgroundLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Kilmė</span>
          </div>
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{homeland || '—'}</span>
            <span className="sheet-meta-lbl">Kraštas / kaimas</span>
          </div>
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{raceLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Rasė</span>
          </div>
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{c.alignment ? glossary.alignments[c.alignment as Alignment].lt : '—'}</span>
            <span className="sheet-meta-lbl">Pasaulėžiūra</span>
          </div>
          <div className="sheet-meta-cell">
            <span className="sheet-meta-val">{deityLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Tikėjimas</span>
          </div>
        </div>
      </header>

      {/* ---------- Standard 5e 3-Column Body ---------- */}
      <div className="sheet-p1-grid">
        {/* ================= COLUMN 1: Abilities, Inspiration, PB, Saves, Skills, Passive, Proficiencies ================= */}
        <div className="sheet-col sheet-col-left">
          <div className="sheet-stats-split">
            {/* Left vertical rail of 6 Ability Score boxes */}
            <div className="sheet-abilities-rail" aria-label="Pagrindinės savybės">
              {ABILITIES.map((a: Ability) => {
                const lbl = abilityLabel(a);
                const bonusParts = d.agg.bonusBreakdown
                  .filter((b) => b.ability === a)
                  .map((b) => `${fmt(b.value)} (${b.source})`);
                const tooltip = `${lbl.lt} (${lbl.en}): bazė ${d.base[a]}${bonusParts.length ? ` · ${bonusParts.join(', ')}` : ''} = ${d.scores[a]}`;
                return (
                  <div key={a} className="sheet-ability-card" title={tooltip}>
                    <div className="sheet-ability-short">{lbl.short}</div>
                    <div className="sheet-ability-mod num">{fmt(d.mods[a])}</div>
                    <div className="sheet-ability-score num" aria-label={`${lbl.lt}: ${d.scores[a]}`}>{d.scores[a]}</div>
                  </div>
                );
              })}
            </div>

            {/* Right sub-column: Inspiration, Proficiency Bonus, Saving Throws, Skills */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <button
                type="button"
                className="sheet-badge-bar"
                aria-pressed={inspired}
                onClick={() => setInspired((v) => !v)}
                title="Spustelėkite, kad pažymėtumėte įkvėpimą"
              >
                <span className="sheet-badge-box" aria-hidden="true">{inspired ? '✦' : ''}</span>
                <span className="sheet-badge-label">Įkvėpimas</span>
              </button>

              <div className="sheet-badge-bar">
                <span className="sheet-badge-box num">{fmt(d.pb)}</span>
                <span className="sheet-badge-label">Įgudimo premija</span>
              </div>

              {/* Saving Throws */}
              <section className="sheet-box" aria-label="Gelbėjimosi metimai">
                <ul className="sheet-check-list">
                  {ABILITIES.map((a) => {
                    const prof = d.saves[a].proficient;
                    return (
                      <li key={a} className="sheet-check-row">
                        <span className="sheet-prof-dot" data-state={prof ? 'proficient' : 'none'} aria-label={prof ? 'Įgudęs' : 'Neįgudęs'}>
                          {prof ? '●' : '○'}
                        </span>
                        <span className="sheet-bonus-line">{fmt(d.saves[a].bonus)}</span>
                        <span>{abilityLabel(a).lt}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="sheet-caption">Gelbėjimosi metimai</div>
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
                    />
                  ))}
                </ul>
                {d.agg.jackOfAllTrades && (
                  <p className="ui text-[0.65rem] text-bark mt-1.5 text-center">
                    Visų amatų meistras: +{Math.floor(d.pb / 2)} neįgudusiems įgūdžiams
                  </p>
                )}
                <div className="sheet-caption">Įgūdžiai <span className="font-normal opacity-75">(spustelėkite aprašymui)</span></div>
              </section>
            </div>
          </div>

          {/* Passive Perception + secondary passives & darkvision */}
          <div className="space-y-1.5">
            <div className="sheet-passive-bar">
              <span className="sheet-passive-val num">{d.passive.perception}</span>
              <span className="sheet-passive-lbl">Pasyvus pastabumas (IŠM)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 justify-center ui text-[0.72rem] text-bark">
              <span className="px-2 py-0.5 rounded bg-scroll border border-ink-line/40 num">
                Pas. tyrinėjimas: <b>{d.passive.investigation}</b>
              </span>
              <span className="px-2 py-0.5 rounded bg-scroll border border-ink-line/40 num">
                Pas. įžvalgumas: <b>{d.passive.insight}</b>
              </span>
              {d.agg.darkvision > 0 && (
                <span className="px-2 py-0.5 rounded bg-scroll border border-ink-line/40 num">
                  Tamsoregė: <b>{d.agg.darkvision} pėd.</b>
                </span>
              )}
            </div>
          </div>

          {/* Other Proficiencies & Languages */}
          <section className="sheet-box" aria-label="Kiti įgudimai ir kalbos">
            <div className="sheet-box-head">Kiti įgudimai ir kalbos</div>
            <dl className="space-y-1.5 text-sm">
              <div>
                <dt className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark">Kalbos</dt>
                <dd>{languages.join(', ')}</dd>
              </div>
              <div>
                <dt className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark">Šarvai</dt>
                <dd>{armorProfs.length ? armorProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark">Ginklai</dt>
                <dd>{weaponProfs.length ? weaponProfs.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark">Įrankiai</dt>
                <dd>{toolProfs.length ? toolProfs.join(', ') : '—'}</dd>
              </div>
              {d.agg.notes.length > 0 && (
                <div>
                  <dt className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark">Pastabos</dt>
                  <dd className="space-y-0.5">
                    {d.agg.notes.map((n, i) => (
                      <div key={i} className="text-xs">{L(n.text)} <span className="text-bark">({n.source})</span></div>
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
            {/* AC / Initiative / Speed trio */}
            <div className="sheet-combat-trio">
              <div className="sheet-ac-shield" title={d.acSource}>
                <div className="sheet-combat-num num">{d.ac}</div>
                <div className="ui text-[0.6rem] text-bark leading-tight mt-0.5 line-clamp-2">{d.acSource}</div>
                {d.stealthDisadvantage && (
                  <div className="ui text-[0.58rem] text-crimson font-semibold mt-0.5">Sėlinimo nepalank.</div>
                )}
                <div className="sheet-caption">Šarvų klasė</div>
              </div>

              <div className="sheet-combat-stat">
                <div className="sheet-combat-num num">{fmt(d.initiative)}</div>
                <div className="sheet-caption">Iniciatyva</div>
              </div>

              <div className="sheet-combat-stat">
                <div className="sheet-combat-num num">{d.speed}<span className="text-xs font-normal ml-0.5">pėd.</span></div>
                {d.agg.otherSpeeds.length > 0 && (
                  <div className="ui text-[0.6rem] text-bark leading-tight mt-0.5">
                    {d.agg.otherSpeeds.map((s) => `${SPEED_MODE_LT[s.mode] ?? s.mode} ${s.value === 'walk' ? d.speed : s.value}`).join(', ')}
                  </div>
                )}
                <div className="sheet-caption">Greitis</div>
              </div>
            </div>

            {/* Hit Points (Current & Temporary) */}
            <div className="sheet-hp-stack">
              <div className="sheet-hp-box">
                <div className="sheet-hp-max-row">
                  <span>Maksimalios gyvybės: <b className="text-ink num">{d.hpMax}</b></span>
                  <span className="inline-flex items-center gap-1.5">
                    {hpCurrent !== d.hpMax && (
                      <button
                        type="button"
                        className="underline text-[0.68rem] text-bark hover:text-ink sheet-no-print"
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
                <div className="sheet-hp-controls">
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Sumažinti gyvybes" onClick={() => setHpCurrent((v) => Math.max(0, v - 1))}>−</button>
                  <span className={`sheet-hp-current num ${hpCurrent === 0 ? 'text-crimson' : ''}`} aria-live="polite">{hpCurrent}</span>
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Padidinti gyvybes" onClick={() => setHpCurrent((v) => Math.min(d.hpMax, v + 1))}>+</button>
                </div>
                <div className="sheet-caption">Dabartinės gyvybės</div>
              </div>

              <div className="sheet-hp-box">
                <div className="sheet-hp-controls !py-1">
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Sumažinti laikinas gyvybes" onClick={() => setHpTemp((v) => Math.max(0, v - 1))}>−</button>
                  <span className="sheet-hp-temp-val num">{hpTemp}</span>
                  <button type="button" className="sheet-step-btn sheet-no-print" aria-label="Padidinti laikinas gyvybes" onClick={() => setHpTemp((v) => v + 1)}>+</button>
                </div>
                <div className="sheet-caption">Laikinos gyvybės</div>
              </div>
            </div>

            {/* Hit Dice & Death Saves */}
            <div className="sheet-vital-pair">
              <div className="sheet-box !p-2">
                <div className="ui text-[0.68rem] text-bark flex justify-between border-b border-ink-line/25 pb-1 mb-1.5">
                  <span>Iš viso</span>
                  <b className="text-ink num">{c.level}d{hd}</b>
                </div>
                <div className="flex flex-col items-center justify-center flex-1 gap-1">
                  <div className="display text-lg font-bold num">{c.level - usedHd}d{hd}</div>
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

              <div className="sheet-box !p-2">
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
                <div className="sheet-caption">Mirties metimai</div>
              </div>
            </div>
          </div>

          {/* Attacks & Spellcasting */}
          <section className="sheet-box" aria-label="Atakos ir burtai">
            <div className="sheet-box-head">Atakos ir burtai</div>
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
              <div className="mt-2.5 p-2 rounded bg-scroll border border-ink-line/35 flex flex-wrap items-center justify-between gap-2 text-xs ui">
                <div>
                  <span className="font-bold text-lantern uppercase tracking-wide">{d.casting.label}</span>
                  <span className="ml-2 num">SK <b>{d.casting.dc}</b> · Ataka <b>{fmt(d.casting.attack)}</b></span>
                </div>
                {onOpenSpells && (
                  <button type="button" className="underline font-semibold text-indigo sheet-no-print" onClick={onOpenSpells}>
                    Burtų lapas →
                  </button>
                )}
              </div>
            )}

            {d.resources.length > 0 && (
              <div className="mt-3 pt-2 border-t border-ink-line/30">
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1.5">Ištekliai</div>
                <ul className="space-y-1.5 text-sm">
                  {d.resources.map((r) => {
                    const spent = spentRes[r.id] ?? 0;
                    return (
                      <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <b>{r.label}</b>
                          {r.die && <span className="ui text-xs text-bark ml-1">({r.die})</span>}
                          <span className="ui text-[0.7rem] text-bark ml-1.5">/ {REST[r.resetsOn] ?? r.resetsOn}</span>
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
            <div className="sheet-box-head">Įranga</div>
            <div className="sheet-equip-grid">
              <div className="sheet-coins" aria-label="Monetos">
                <div className="sheet-coin-pill" title={CURRENCY.gp.plural}>
                  <span className="sheet-coin-code">{CURRENCY.gp.short}</span>
                  <span className="sheet-coin-amt num">{c.coins.gp}</span>
                </div>
                <div className="sheet-coin-pill" title={CURRENCY.sp.plural}>
                  <span className="sheet-coin-code">{CURRENCY.sp.short}</span>
                  <span className="sheet-coin-amt num">{c.coins.sp}</span>
                </div>
                <div className="sheet-coin-pill" title={CURRENCY.cp.plural}>
                  <span className="sheet-coin-code">{CURRENCY.cp.short}</span>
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
                        <li key={entry.uid} className="flex items-baseline justify-between gap-2 border-b border-ink-line/15 pb-0.5">
                          <span className="min-w-0">
                            {entry.equipped && <span className="text-moss font-bold mr-1" title="Užsidėta / rankoje">✓</span>}
                            <span className={entry.equipped ? 'font-semibold' : ''}>{label}</span>
                            {entry.twoHanded && <span className="ui text-[0.65rem] text-bark ml-1">(2 rank.)</span>}
                            {entry.notes && <span className="text-xs text-bark italic ml-1">— {entry.notes}</span>}
                          </span>
                          {entry.qty > 1 && <span className="ui text-xs text-bark shrink-0 num">×{entry.qty}</span>}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-bark italic">Įranga nepasirinkta.</p>
                )}

                <div className={`mt-2.5 pt-1.5 border-t border-ink-line/25 ui text-[0.72rem] flex justify-between num ${encumbered ? 'text-crimson font-bold' : 'text-bark'}`}>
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
            <div className="sheet-trait-card">
              <div className="sheet-trait-text">{c.story.personality || <span className="text-bark/60 italic">—</span>}</div>
              <div className="sheet-caption">Asmenybės bruožai</div>
            </div>
            <div className="sheet-trait-card">
              <div className="sheet-trait-text">{c.story.wants || <span className="text-bark/60 italic">—</span>}</div>
              <div className="sheet-caption">Idealai (ko nori)</div>
            </div>
            <div className="sheet-trait-card">
              <div className="sheet-trait-text">{bonds || <span className="text-bark/60 italic">—</span>}</div>
              <div className="sheet-caption">Ryšiai</div>
            </div>
            <div className="sheet-trait-card">
              <div className="sheet-trait-text">{c.story.fears || <span className="text-bark/60 italic">—</span>}</div>
              <div className="sheet-caption">Trūkumai ir baimės</div>
            </div>
          </div>

          {/* Features & Traits */}
          <section className="sheet-box" aria-label="Savybės ir gebėjimai">
            <div className="sheet-box-head">Savybės ir gebėjimai</div>
            <p className="ui text-[0.7rem] text-bark mb-2 sheet-no-print">
              Spustelėkite gebėjimą: taikinys, nuotolis, jūsų ir taikinio metimai.
            </p>

            {cls && features.length > 0 && (
              <div className="mb-2.5">
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1">Klasės savybės</div>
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
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1">Pasirinktos ypatybės</div>
                <ul className="text-sm">
                  {featureChoices.flatMap((p) => {
                    if (p.effect.type !== 'featureChoice') return [];
                    const eff = p.effect;
                    return p.selected.map((optId) => {
                      const opt = eff.options.find((o) => o.id === optId);
                      if (!opt) return null;
                      return (
                        <li key={`${p.key}-${optId}`}>
                          <AbilityRow title={L(opt.name)} lead={<span className="pill pill-amber">{eff.label.lt}</span>} source={optionCard(eff.id, opt)}>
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
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1">Talentai</div>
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
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1">Rasės savybės</div>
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
                <div className="ui text-[0.66rem] font-bold uppercase tracking-wider text-bark mb-1">Kilmės savybė</div>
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
              <p className="text-sm text-bark italic">—</p>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
