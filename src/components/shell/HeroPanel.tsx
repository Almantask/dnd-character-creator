import { useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { RACE_BY_ID } from '../../data/races';
import type { Ability } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { NATIVE_LANGUAGE, languageName } from '../../data/zemaiciai-1398';
import { getLang, t, tl } from '../../i18n';
import { fmt, SKILLS } from '../../engine/calculator';
import { useStepProgress } from '../../hooks/useStepProgress';
import { useStore } from '../../store/characterStore';
import { useDerived } from '../steps/shared';
import { abilityName, Art, Icon, skillLabel, StatBadge } from '../ui';

/** The six live combat numbers as HUD badges. Render inside a <dl>. */
export function HeroStats() {
  const d = useDerived();
  return (
    <>
      <StatBadge icon="hp" label={t('GT', 'HP')} title={t('Gyvybės taškai — kiek žalos atlaikote, kol krentate', 'Hit points — how much damage you can take before you fall')} value={d.hpMax} numeric={d.hpMax} />
      <StatBadge icon="ac" stat="ac" label={t('ŠK', 'AC')} title={t('Šarvų klasė — kiek sunku jus pataikyti', 'Armor class — how hard you are to hit')} value={d.ac} numeric={d.ac} />
      <StatBadge icon="initiative" label={t('Inic.', 'Init.')} title={t('Iniciatyva — premija, kai mūšio pradžioje metama, kas eina pirmas', 'Initiative — bonus when rolling who acts first in a fight')} value={fmt(d.initiative)} numeric={d.initiative} />
      <StatBadge icon="speed" label={t('Greitis', 'Speed')} title={t('Greitis — kiek pėdų nueinate per ėjimą', 'Speed — how many feet you move per turn')} value={<>{d.speed}<span className="text-xs"> {t('pėd.', 'ft.')}</span></>} numeric={d.speed} />
      <StatBadge icon="pb" label={t('ĮP', 'PB')} title={t('Įgudimo premija — pridedama prie visko, ką mokate (ginklai, įgūdžiai, burtai)', 'Proficiency bonus — added to everything you are trained in (weapons, skills, spells)')} value={fmt(d.pb)} numeric={d.pb} />
      <StatBadge icon="perception" label={t('Pas. past.', 'Pass. Perc.')} title={t('Pasyvus pastabumas — ką pastebite net neieškodami', 'Passive perception — what you notice without looking')} value={d.passive.perception} numeric={d.passive.perception} />
    </>
  );
}

const HUD_MIN_KEY = 'zc:hud:min';

/** Compact stat strip for widths where the hero rail is hidden. On phones it starts folded to one line. */
export function HudStrip({ className = '' }: { className?: string }) {
  const d = useDerived();
  const [min, setMin] = useState(() => {
    const saved = localStorage.getItem(HUD_MIN_KEY);
    return saved !== null ? saved === '1' : window.matchMedia('(max-width: 640px)').matches;
  });
  const toggle = () => {
    localStorage.setItem(HUD_MIN_KEY, min ? '0' : '1');
    setMin(!min);
  };
  if (min) {
    return (
      <button type="button" className={`hud-panel hud-strip-min ${className}`} onClick={toggle} aria-expanded={false} aria-label={t('Rodyti veikėjo rodiklius', 'Show character stats')}>
        <span className="num">{t('GT', 'HP')} <b>{d.hpMax}</b> · {t('ŠK', 'AC')} <b>{d.ac}</b> · {t('Inic.', 'Init.')} <b>{fmt(d.initiative)}</b> · {t('ĮP', 'PB')} <b>{fmt(d.pb)}</b></span>
        <Icon name="down" size={16} />
      </button>
    );
  }
  return (
    <div className={`relative ${className}`}>
      <dl className="hud-panel hud-strip" aria-label={t('Veikėjo rodikliai', 'Character stats')}>
        <HeroStats />
      </dl>
      <button type="button" className="hud-strip-fold" onClick={toggle} aria-expanded aria-label={t('Suskleisti rodiklius', 'Collapse stats')}>
        <Icon name="up" size={14} />
      </button>
    </div>
  );
}

/** The six ability boxes, drawn like the ones on the sheet. ★ marks the class's primary abilities. */
function AbilityBoxes({ scores, mods, primary }: { scores: Record<Ability, number>; mods: Record<Ability, number>; primary: Ability[] }) {
  return (
    <ul className="hero-abilities" aria-label={t('Savybės', 'Abilities')}>
      {ABILITIES.map((a) => {
        const isPrimary = primary.includes(a);
        const label = `${abilityName(a)} ${scores[a]} (${fmt(mods[a])})${isPrimary ? t(', pagrindinė klasės savybė', ', primary class ability') : ''}`;
        return (
          <li key={a} className="ability-plaque" title={label}>
            <span className="visually-hidden">{label}</span>
            <span className="ability-plaque-name" aria-hidden="true">{isPrimary ? "★ " : ""}{abilityName(a)}</span>
            <span className="ability-plaque-mod num" aria-hidden="true">{fmt(mods[a])}</span>
            <span className="ability-plaque-score num" aria-hidden="true">{scores[a]}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Live character preview: portrait, identity, combat boxes, ability boxes and what has been gained so far. */
export function HeroPanel() {
  const draft = useStore((s) => s.draft);
  const d = useDerived();
  const { missingTotal } = useStepProgress();
  const race = RACE_BY_ID[draft.raceId];
  const subrace = race?.subraces?.find((s) => s.id === draft.subraceId);
  const cls = CLASS_BY_ID[draft.classId];
  const subclass = cls?.subclasses.find((s) => s.id === draft.subclassByClass[cls.id]);
  const skills = SKILLS.filter((s) => d.skills[s].proficient);
  const languages = [tl(NATIVE_LANGUAGE), ...[...d.agg.proficiencies.language.keys()].map((id) => languageName(id, getLang()))];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="hero-portrait">
          {draft.portrait ? <img src={draft.portrait} alt="" /> : (
            cls ? <Art kind="class" id={cls.id} className="art-portrait" /> : <Icon name="hero" size={48} strokeWidth={1.4} />
          )}
        </div>
        <div className="min-w-0">
          <p className="hud-title">{t('Tavo herojus', 'Your hero')}</p>
          <h2 className="display text-xl leading-tight break-words">{draft.name || t('Bevardis', 'Nameless')}</h2>
          <p className="ui text-sm text-bark leading-snug">
            {[tl(subrace?.name ?? race?.name), cls ? `${tl(cls.name)} ${draft.level}` : ''].filter(Boolean).join(' · ') || t('Dar neapibrėžtas', 'Not yet defined')}
          </p>
          {subclass && <p className="ui text-sm font-semibold text-crimson">{tl(subclass.name)}</p>}
        </div>
      </div>

      <hr className="gold-rule" />
      <dl className="grid grid-cols-3 gap-1.5" aria-label={t('Veikėjo rodikliai', 'Character stats')}><HeroStats /></dl>

      <hr className="gold-rule" />
      <AbilityBoxes scores={d.scores} mods={d.mods} primary={cls?.primary ?? []} />

      <hr className="gold-rule" />
      <section aria-label={t('Įgyta', 'Gained')}>
        <h3 className="hud-title mb-1.5">{t('Įgūdžiai', 'Skills')} <span className="num">({skills.length})</span></h3>
        <ul className="flex flex-wrap gap-1">
          {skills.length === 0 && <li className="ui text-sm text-bark italic">{t('Dar nėra', 'None yet')}</li>}
          {skills.map((s) => <li key={s} className="hero-chip" data-origin="skill">{d.skills[s].expertise ? '◆ ' : ''}{tl(skillLabel(s))}</li>)}
        </ul>
        <h3 className="hud-title mt-3 mb-1.5">{t('Kalbos', 'Languages')} <span className="num">({languages.length})</span></h3>
        <ul className="flex flex-wrap gap-1">
          {languages.map((l) => <li key={l} className="hero-chip" data-origin="lang">{l}</li>)}
        </ul>
      </section>

      <p className="ui text-sm text-center text-bark">
        {missingTotal === 0
          ? <span className="text-moss font-bold">{t('Legenda paruošta — belieka išsaugoti.', 'Your legend is ready — just save it.')}</span>
          : <>{t('Iki legendos liko pasirinkimų', 'Choices left until your legend')}: <b className="num text-crimson">{missingTotal}</b></>}
      </p>
    </div>
  );
}
