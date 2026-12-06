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
import { abilityName, abilityShort, CLASS_ICON, Icon, skillLabel, StatBadge } from '../ui';

/** The six live combat numbers as HUD badges. Render inside a <dl>. */
export function HeroStats() {
  const d = useDerived();
  return (
    <>
      <StatBadge icon="hp" label={t('GT', 'HP')} title={t('Gyvybės taškai — kiek žalos atlaikote, kol krentate', 'Hit points — how much damage you can take before you fall')} value={d.hpMax} numeric={d.hpMax} />
      <StatBadge icon="ac" label={t('ŠK', 'AC')} title={t('Šarvų klasė — kiek sunku jus pataikyti', 'Armor class — how hard you are to hit')} value={d.ac} numeric={d.ac} />
      <StatBadge icon="initiative" label={t('Inic.', 'Init.')} title={t('Iniciatyva — premija, kai mūšio pradžioje metama, kas eina pirmas', 'Initiative — bonus when rolling who acts first in a fight')} value={fmt(d.initiative)} numeric={d.initiative} />
      <StatBadge icon="speed" label={t('Greitis', 'Speed')} title={t('Greitis — kiek pėdų nueinate per ėjimą', 'Speed — how many feet you move per turn')} value={<>{d.speed}<span className="text-xs text-scroll"> {t('pėd.', 'ft.')}</span></>} numeric={d.speed} />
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

const R = 58;
const CX = 100;
const CY = 92;
const point = (i: number, r: number) => {
  const a = (-90 + i * 60) * (Math.PI / 180);
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};
const hexPath = (radii: number[]) => radii.map((r, i) => `${i === 0 ? 'M' : 'L'}${point(i, r).map((n) => n.toFixed(1)).join(' ')}`).join('') + 'Z';

/** Six-axis ability radar. Scores 3–20 map onto the radius. */
function AbilityRadar({ scores, mods, primary }: { scores: Record<Ability, number>; mods: Record<Ability, number>; primary: Ability[] }) {
  const radii = ABILITIES.map((a) => (Math.max(3, Math.min(20, scores[a])) - 3) / 17 * R * 0.85 + R * 0.15);
  const shape = hexPath(radii);
  const summary = ABILITIES.map((a) => `${abilityName(a)} ${scores[a]} (${fmt(mods[a])})`).join(', ');
  return (
    <svg viewBox="0 0 200 188" className="w-full max-w-[15rem] mx-auto" role="img" aria-label={`${t('Savybės', 'Abilities')}: ${summary}`}>
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <path key={k} d={hexPath(Array(6).fill(R * k))} fill="none" stroke="rgb(201 161 74 / 0.28)" strokeWidth={k === 1 ? 1.2 : 0.7} />
      ))}
      {ABILITIES.map((_, i) => {
        const [x, y] = point(i, R);
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgb(201 161 74 / 0.22)" strokeWidth={0.7} />;
      })}
      <path className="radar-shape" d={shape} style={{ d: `path('${shape}')` } as React.CSSProperties} fill="rgb(217 130 43 / 0.32)" stroke="var(--color-gold-bright)" strokeWidth={1.5} strokeLinejoin="round" />
      {ABILITIES.map((a, i) => {
        const [x, y] = point(i, R + 19);
        const isPrimary = primary.includes(a);
        return (
          <g key={a}>
            <text x={x} y={y - 2} textAnchor="middle" className="radar-label" style={isPrimary ? { fill: 'var(--color-gold-bright)' } : undefined}>
              {isPrimary ? '★ ' : ''}{abilityShort(a)}
            </text>
            <text x={x} y={y + 9} textAnchor="middle" className="radar-value">{scores[a]} ({fmt(mods[a])})</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Live character preview: portrait, identity, HUD stats, ability radar and what has been gained so far. */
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
            <>
              <span className="hero-portrait-glow" />
              <Icon name={(cls && CLASS_ICON[cls.id]) || 'hero'} size={54} strokeWidth={1.3} className="relative" />
            </>
          )}
        </div>
        <div className="min-w-0">
          <p className="hud-title">{t('Tavo herojus', 'Your hero')}</p>
          <h2 className="display text-xl text-parchment leading-tight break-words">{draft.name || t('Bevardis', 'Nameless')}</h2>
          <p className="ui text-sm text-scroll leading-snug">
            {[tl(subrace?.name ?? race?.name), cls ? `${tl(cls.name)} ${draft.level}` : ''].filter(Boolean).join(' · ') || t('Dar neapibrėžtas', 'Not yet defined')}
          </p>
          {subclass && <p className="ui text-xs text-gold-bright">{tl(subclass.name)}</p>}
        </div>
      </div>

      <hr className="gold-rule" />
      <dl className="grid grid-cols-2 gap-2" aria-label={t('Veikėjo rodikliai', 'Character stats')}><HeroStats /></dl>

      <hr className="gold-rule" />
      <AbilityRadar scores={d.scores} mods={d.mods} primary={cls?.primary ?? []} />

      <hr className="gold-rule" />
      <section aria-label={t('Įgyta', 'Gained')}>
        <h3 className="hud-title mb-1.5">{t('Įgūdžiai', 'Skills')} <span className="num text-scroll">({skills.length})</span></h3>
        <ul className="flex flex-wrap gap-1">
          {skills.length === 0 && <li className="ui text-xs text-scroll italic">{t('Dar nėra', 'None yet')}</li>}
          {skills.map((s) => <li key={s} className="hero-chip" data-origin="skill">{d.skills[s].expertise ? '◆ ' : ''}{tl(skillLabel(s))}</li>)}
        </ul>
        <h3 className="hud-title mt-3 mb-1.5">{t('Kalbos', 'Languages')} <span className="num text-scroll">({languages.length})</span></h3>
        <ul className="flex flex-wrap gap-1">
          {languages.map((l) => <li key={l} className="hero-chip" data-origin="lang">{l}</li>)}
        </ul>
      </section>

      <p className="ui text-xs text-center text-scroll">
        {missingTotal === 0
          ? <span className="text-moss-light font-bold">{t('Legenda paruošta — belieka išsaugoti.', 'Your legend is ready — just save it.')}</span>
          : <>{t('Iki legendos liko pasirinkimų', 'Choices left until your legend')}: <b className="num text-gold-bright">{missingTotal}</b></>}
      </p>
    </div>
  );
}
