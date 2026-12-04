import { useState } from 'react';
import { DEITY_BY_SLUG } from '../../data/deities';
import { RACE_BY_ID } from '../../data/races';
import type { Character } from '../../data/types';
import { CAMPAIGN, SECRET_WARNING } from '../../data/zemaiciai-1398';
import { formatAnketa } from '../../engine/anketaFormatter';
import { backgroundLabel, deityLabel, raceLabel } from '../../engine/character';
import { Ornament, useLabel } from '../ui';
import { PageCornerOrnaments, TaperedRule } from './SheetOrnaments';
import { CORE_HELP } from './statHelp';
import { useStatTip } from './StatTip';

const SIZE_LT: Record<string, string> = {
  Small: 'Mažas (Small)',
  Medium: 'Vidutinis (Medium)',
  'Small/Medium': 'Mažas / Vidutinis',
};

const ESSENTIALS = (CAMPAIGN.questionnaire as { essentialsFields: string[] }).essentialsFields;

export function SheetDetailsPage({ c }: { c: Character }) {
  const L = useLabel();
  const tip = useStatTip();
  const [copied, setCopied] = useState(false);
  const race = RACE_BY_ID[c.raceId];
  const deity = DEITY_BY_SLUG[c.deitySlug];
  const anketa = formatAnketa(c);

  const copyAnketa = async () => {
    try {
      await navigator.clipboard.writeText(anketa);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <article className="sheet-page" aria-label="Veikėjo aprašymas ir istorija — 2 puslapis">
      <PageCornerOrnaments />
      <div className="sheet-page-tag">2 puslapis · Aprašymas, portretas ir istorija</div>

      {/* ---------- Standard 5e Page 2 Header ---------- */}
      <header className="sheet-header">
        <div className="sheet-name-banner" {...tip(CORE_HELP.characterName)}>
          <div className="min-w-0 flex-1">
            <h2 className="sheet-name-value">{c.name || 'Bevardis'}</h2>
            <div className="sheet-meta-lbl">Veikėjo vardas</div>
          </div>
        </div>

        <div className="sheet-meta-grid">
          <div className="sheet-meta-cell" {...tip(CORE_HELP.age)}>
            <span className="sheet-meta-val">{c.story.age || '—'}</span>
            <span className="sheet-meta-lbl">Amžius (1398 m.)</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.size)}>
            <span className="sheet-meta-val">{race ? SIZE_LT[race.size] ?? race.size : '—'}</span>
            <span className="sheet-meta-lbl">Dydis</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{c.homeland || '—'}</span>
            <span className="sheet-meta-lbl">Žemė / kraštas</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{c.village || '—'}</span>
            <span className="sheet-meta-lbl">Kaimas / miestas</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.deity)}>
            <span className="sheet-meta-val">{deityLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Tikėjimas</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.background)}>
            <span className="sheet-meta-val">{backgroundLabel(c) || raceLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">Kilmė</span>
          </div>
        </div>
      </header>

      <TaperedRule />

      {/* ---------- Standard 5e Page 2 Two-Column Body ---------- */}
      <div className="sheet-p2-grid">
        {/* Left: Portrait, Faith / Allies, Local Secrets */}
        <div className="sheet-col">
          <section className="sheet-box" aria-label="Veikėjo portretas">
            <div className="sheet-portrait-frame">
              {c.portrait ? (
                <img src={c.portrait} alt={`${c.name || 'Veikėjo'} portretas`} />
              ) : (
                <div className="text-center sheet-muted p-6">
                  <Ornament name="saulute" size={48} className="mx-auto mb-2 opacity-60" />
                  <p className="ui text-xs">Portretas neįkeltas</p>
                </div>
              )}
            </div>
            <div className="sheet-caption">Veikėjo portretas</div>
          </section>

          <section className="sheet-box" aria-label="Tikėjimas ir sąjungininkai">
            <div className="sheet-box-head">Tikėjimas ir ryšiai</div>
            {deity ? (
              <div className="space-y-1 text-sm">
                <div className="font-bold display text-base" style={{ color: 'var(--sh-accent)' }}>{deity.name}</div>
                {deity.epithet && <div className="italic sheet-muted text-xs">{L(deity.epithet)}</div>}
                {deity.summary && <p className="text-sm leading-snug">{L(deity.summary)}</p>}
                {deity.url && (
                  <a href={deity.url} target="_blank" rel="noreferrer" className="ui text-xs sheet-link inline-block mt-1">
                    baltic-gods.lt ↗
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm sheet-muted italic">Tikėjimas nepasirinktas.</p>
            )}
          </section>

          {c.story.secrets && (
            <details className="sheet-box sheet-no-print">
              <summary className="cursor-pointer ui text-xs font-bold uppercase tracking-wider sheet-danger-text">
                Paslaptys (tik sau — spustelėkite parodyti)
              </summary>
              <p className="text-xs sheet-muted italic mt-1.5">{SECRET_WARNING}</p>
              <p className="text-sm whitespace-pre-wrap mt-2 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }}>{c.story.secrets}</p>
            </details>
          )}
        </div>

        {/* Right: Appearance, 7 Campaign Hooks (Backstory), Anketa */}
        <div className="sheet-col">
          <section className="sheet-box" aria-label="Išvaizda">
            <div className="sheet-box-head">Išvaizda</div>
            <p className="text-sm whitespace-pre-wrap leading-relaxed">
              {c.story.appearance || <span className="sheet-muted italic opacity-75">Išvaizda neaprašyta.</span>}
            </p>
          </section>

          <section className="sheet-box" aria-label="Veikėjo istorija">
            <div className="sheet-box-head">Veikėjo istorija (Žemaitija 1398)</div>
            <dl className="space-y-2.5 text-sm">
              {ESSENTIALS.map((prompt, i) => (
                <div key={i} className="pb-2 last:pb-0" style={{ borderBottom: i < ESSENTIALS.length - 1 ? '1px solid var(--sh-border-soft)' : 'none' }}>
                  <dt className="sheet-sublabel">{prompt}</dt>
                  <dd className="mt-0.5 whitespace-pre-wrap leading-snug">
                    {c.story.hooks[i] || <span className="sheet-muted italic opacity-60">—</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <details className="sheet-box sheet-no-print">
            <summary className="cursor-pointer flex items-center justify-between gap-2">
              <span className="sheet-sublabel">
                Žaidimo anketa (tekstas kopijavimui)
              </span>
            </summary>
            <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }}>
              <div className="flex justify-end mb-2">
                <button type="button" className="btn btn-dark !min-h-0 !py-1 !text-xs" onClick={() => void copyAnketa()}>
                  {copied ? '✓ Nukopijuota!' : 'Kopijuoti anketą'}
                </button>
              </div>
              <pre className="sheet-anketa-pre">{anketa}</pre>
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}
