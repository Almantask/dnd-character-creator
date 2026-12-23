import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { ICONS, type IconName } from './icons';

/** Decorative registry icon. Give the surrounding control its own accessible name. */
export function Icon({ name, size = 20, className = '', strokeWidth = 1.7 }: { name: IconName; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Vellum slip with an ink rule: summaries and status, as opposed to the framed `Panel` for choices. */
export function HudPanel({ title, aside, children, className = '', as: Tag = 'section', ...rest }: { title?: string; aside?: ReactNode; children: ReactNode; className?: string; as?: 'section' | 'div' | 'aside' | 'nav' } & Omit<HTMLAttributes<HTMLElement>, 'title'>) {
  return (
    <Tag className={`hud-panel ${className}`} {...rest}>
      {title && (
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="hud-title">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </Tag>
  );
}

/** Combat box: value over label, with AC in its shield; shows a floating +/− delta whenever `numeric` changes. */
export function StatBadge({ icon, stat, label, title, value, numeric }: { icon: IconName; stat?: 'ac'; label: string; title?: string; value: ReactNode; numeric?: number }) {
  const prev = useRef(numeric);
  const [delta, setDelta] = useState<{ id: number; diff: number } | null>(null);
  useEffect(() => {
    if (numeric === undefined || prev.current === undefined) { prev.current = numeric; return; }
    const diff = numeric - prev.current;
    prev.current = numeric;
    if (diff !== 0) setDelta({ id: Date.now(), diff });
  }, [numeric]);
  useEffect(() => {
    if (!delta) return;
    const t = setTimeout(() => setDelta(null), 1500);
    return () => clearTimeout(t);
  }, [delta]);

  return (
    <div className={`stat-badge ${delta ? 'is-changed' : ''}`} data-stat={stat} title={title}>
      <Icon name={icon} size={22} className="stat-badge-icon" />
      <dt className="stat-badge-label">{label}</dt>
      <dd className="stat-badge-value num">{value}</dd>
      {delta && (
        <span key={delta.id} className="stat-delta num" data-sign={delta.diff > 0 ? 'up' : 'down'} aria-hidden="true">
          {delta.diff > 0 ? '+' : '−'}{Math.abs(delta.diff)}
        </span>
      )}
    </div>
  );
}

/** Progress meter with milestone ticks. `value` is 0..1. */
export function Meter({ value, label, valueText, ticks = [], className = '' }: { value: number; label: string; valueText: string; ticks?: number[]; className?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-valuetext={valueText}
      className={`meter ${className}`} style={{ '--value': v } as React.CSSProperties}>
      <div className="meter-fill" />
      {ticks.map((t) => <span key={t} className="meter-tick" style={{ left: `${t * 100}%` }} />)}
    </div>
  );
}

export type SealState = 'done' | 'current' | 'open' | 'locked';

/** Step status seal. Glyph and shape carry the state; pair with visible or visually-hidden text. */
export function Seal({ state, children, fresh = false }: { state: SealState; children?: ReactNode; fresh?: boolean }) {
  return (
    <span className={`seal ${fresh ? 'is-fresh' : ''}`} data-state={state} aria-hidden="true">
      {state === 'done' ? <Icon name="check" size={16} strokeWidth={2.4} /> : state === 'locked' ? <Icon name="lock" size={15} /> : children}
    </span>
  );
}

export type CardTier = 'gold' | 'bronze' | 'silver' | 'indigo';

/** Ink-framed choice card. */
export function GameCard({ tier, selected = false, className = '', children, ...rest }: { tier?: CardTier; selected?: boolean } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} data-tier={tier} className={`ink-card game-card ${selected ? 'is-selected' : ''} ${className}`}>
      {children}
    </div>
  );
}
