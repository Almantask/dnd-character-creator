import { useEffect, useId, useRef, type ReactNode } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Ability, Label, SkillId } from '../../data/types';
import { useStore } from '../../store/characterStore';
import { abilityShortFor, tl, t } from '../../i18n';
import { CURRENCY } from '../../data/zemaiciai-1398';
export { Icon, HudPanel, StatBadge, Meter, Seal, GameCard, type SealState, type CardTier } from './hud';
export { ICONS, SCHOOL_ICON, type IconName } from './icons';
import { Scene } from './art';
export { Art, ItemArt } from './art';

/** Label in the selected language only — "Ugnies kamuolys" or "Fireball", never both. Subscribes to the LT/EN toggle. */
export function useLabel() {
  const lang = useStore((s) => s.lang);
  return (l: Label | undefined) => tl(l, lang);
}

export const abilityLabel = (a: Ability) => glossary.abilities[a];
/** Full ability name in the active language: Jėga / Strength. */
export const abilityName = (a: Ability) => tl(glossary.abilities[a]);
/** Ability abbreviation in the active language: JĖG / STR. */
export const abilityShort = (a: Ability) => abilityShortFor(a, glossary.abilities[a].short);
const SIZE_LABEL: Record<string, { lt: string; en: string }> = {
  Small: { lt: 'Mažas', en: 'Small' }, Medium: { lt: 'Vidutinis', en: 'Medium' }, 'Small/Medium': { lt: 'Mažas / Vidutinis', en: 'Small / Medium' },
};
/** Creature size in the active language. */
export const sizeLabel = (size: string) => (SIZE_LABEL[size] ? tl(SIZE_LABEL[size]) : size);

/** Coin abbreviation: campaign names in LT (auks./gr./den.), GP/SP/CP in EN. */
export const coinShort = (k: keyof typeof CURRENCY) => tl({ lt: CURRENCY[k].short, en: CURRENCY[k].en });
export const skillLabel = (s: string) => (glossary.skills as Record<string, { lt: string; en: string }>)[s as SkillId];
export const toolLabel = (t: string): Label =>
  (glossary.tools as Record<string, Label>)[t] ?? (glossary.armorCategories as Record<string, Label>)[t] ?? (glossary.weaponCategories as Record<string, Label>)[t] ?? { lt: t, en: t };

/** Both languages always visible; the active one is pressed. */
export function LangSwitch({ className = '' }: { className?: string }) {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  return (
    <div className={`seg-group lang-switch ${className}`} role="group" aria-label={lang === 'lt' ? 'Kalba' : 'Language'}>
      {(['lt', 'en'] as const).map((l) => (
        <button key={l} type="button" className="btn btn-hud num" aria-pressed={lang === l} lang={l}
          title={l === 'lt' ? 'Lietuvių' : 'English'} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/** Pure path-data ornament registry: renders identically in the DOM and (later) in @react-pdf. */
export const ORNAMENTS = {
  saulute: 'M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
  juosta: 'M0 6l6-6l6 6l6-6l6 6l6-6l6 6l6-6l6 6M0 6l6 6l6-6l6 6l6-6l6 6l6-6l6 6l6-6',
  zaltys: 'M0 8 C 8 0, 16 16, 24 8 S 40 0, 48 8 S 64 16, 72 8 S 88 0, 96 8',
  perkunas: 'M12 2l7 7l-7 7l-7-7zM12 6l3 3l-3 3l-3-3z',
  ugnis: 'M12 22c-4 0-6-3-6-6c0-4 4-6 4-10c3 2 4 4 4 6c1-1 2-2 2-4c2 2 2 5 2 8c0 3-2 6-6 6z',
} as const;

export function Ornament({ name, className = '', size = 24 }: { name: keyof typeof ORNAMENTS; className?: string; size?: number }) {
  const wide = name === 'juosta' || name === 'zaltys';
  return (
    <svg aria-hidden="true" className={className} width={wide ? size * 4 : size} height={size} viewBox={wide ? '0 0 96 16' : '0 0 24 24'} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={ORNAMENTS[name]} />
    </svg>
  );
}

export function Divider() {
  return (
    <div className="flex items-center justify-center gap-2 text-moss my-3" aria-hidden="true">
      <Ornament name="zaltys" size={12} />
      <Ornament name="saulute" size={18} />
      <Ornament name="zaltys" size={12} />
    </div>
  );
}

/** "?" button with a native popover (modern-web-guidance: popover, Rule 3). */
export function InfoPopover({ title, children, label = t('Daugiau informacijos', 'More information') }: { title: string; children: ReactNode; label?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`${label}: ${title}`}
        onClick={(e) => e.stopPropagation()}
        className="info-btn"
      >
        ?
      </button>
      <div id={id} popover="auto" className="info-pop text-left" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="display text-lg leading-snug">{title}</h3>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" className="btn btn-ghost icon-btn !min-w-9 !min-h-9 -mt-1 -mr-1 shrink-0" aria-label={t('Uždaryti', 'Close')}>✕</button>
        </div>
        <div className="text-[0.95rem] leading-relaxed space-y-2">{children}</div>
        <div className="mt-4 flex justify-end">
          <button type="button" popoverTarget={id} popoverTargetAction="hide" className="btn btn-dark">{t('Uždaryti', 'Close')}</button>
        </div>
      </div>
    </>
  );
}

/** Native modal dialog (modern-web-guidance: dialog Rule 1). Opened with showModal(), closes on Esc / backdrop. */
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={wide ? 'modal !w-[min(64rem,96vw)] !max-w-[min(64rem,96vw)] !max-h-[92dvh]' : 'modal'}
      aria-labelledby={headingId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      {...{ closedby: 'any' }}
    >
      <div className="modal-head">
        <h2 id={headingId} className="display text-xl leading-snug">{title}</h2>
        <button type="button" className="btn btn-ghost icon-btn" onClick={onClose} aria-label={t('Uždaryti', 'Close')}>✕</button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-foot">{footer}</div>}
    </dialog>
  );
}

export function StepHeading({ title, subtitle, scene, children }: { title: string; subtitle?: string; scene?: string; children?: ReactNode }) {
  return (
    <header className="mb-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="step-title">
          {/* No "7." prefix: step numbers shift when steps are hidden, so only the step list shows them. */}
          <h1 className="display text-3xl md:text-4xl leading-tight">{title.replace(/^\d+\.\s*/, '')}</h1>
          {subtitle && <p className="text-bark text-lg italic mt-1 leading-snug">{subtitle}</p>}
        </div>
        {children}
        {scene && <Scene id={scene} frieze={!!children} />}
      </div>
      <Divider />
    </header>
  );
}

export function Panel({ title, children, className = '', aside, art }: { title?: string; children: ReactNode; className?: string; aside?: ReactNode; art?: ReactNode }) {
  return (
    <section className={`ink-card p-4 sm:p-5 ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="display text-lg leading-snug flex items-center gap-2.5 min-w-0">{art}{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function SourcePill({ source }: { source: string }) {
  return <span className="pill pill-src">{source}</span>;
}

/** Multi-select chip group with a max count. */
export function ChipSelect({
  options, selected, max, onChange, disabled = () => false, render, ariaLabel,
}: {
  options: string[];
  selected: string[];
  max: number;
  onChange: (next: string[]) => void;
  disabled?: (id: string) => boolean;
  render: (id: string) => string;
  ariaLabel?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role={ariaLabel ? 'group' : undefined} aria-label={ariaLabel}>
      {options.map((id) => {
        const on = selected.includes(id);
        const blocked = !on && (selected.length >= max || disabled(id));
        return (
          <button
            key={id}
            type="button"
            className="chip"
            aria-pressed={on}
            disabled={blocked}
            onClick={() => onChange(on ? selected.filter((x) => x !== id) : max === 1 ? [id] : [...selected, id])}
          >
            {render(id)}
          </button>
        );
      })}
    </div>
  );
}

export function Counter({ have, need, label }: { have: number; need: number; label: string }) {
  const done = have === need;
  return (
    <span className={`pill ${done ? 'pill-moss' : have > need ? 'pill-crimson' : 'pill-amber'}`}>
      {label}: {have}/{need} {need - have > 0 ? t(`(liko ${need - have})`, `(${need - have} left)`) : ''}
    </span>
  );
}
