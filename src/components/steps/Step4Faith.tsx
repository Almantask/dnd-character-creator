import { useMemo } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { DEITIES, DEITY_BY_SLUG } from '../../data/deities';
import { activeSubclass } from '../../engine/effectsReducer';
import { useStore } from '../../store/characterStore';
import { GameCard, Icon, Ornament, ORNAMENTS, Panel, StepHeading } from '../ui';
import { StepGuide } from './shared';
import { tl, t } from '../../i18n';

const MOTIF_ORNAMENT: Record<string, keyof typeof ORNAMENTS> = {
  thunder: 'perkunas', sun: 'saulute', fire: 'ugnis', creature: 'zaltys', water: 'zaltys', moon: 'saulute', fate: 'juosta', earth: 'saulute', person: 'perkunas',
};

/** Motif drawing for the round badge. Bands (juosta, žaltys) are four times wider than tall, so they get a smaller size to fit. */
function MotifBadge({ motif }: { motif: string }) {
  const name = MOTIF_ORNAMENT[motif] ?? 'saulute';
  return <Ornament name={name} size={name === 'juosta' || name === 'zaltys' ? 10 : 24} />;
}

export function Step4Faith() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const cls = CLASS_BY_ID[draft.classId];
  const sub = activeSubclass(draft, cls);
  const plannedSub = cls?.subclasses.find((s) => s.id === draft.subclassByClass[cls.id]);
  const synergy = new Set(sub?.deitySynergy ?? plannedSub?.deitySynergy ?? []);

  const items = useMemo(() => {
    const list = DEITIES.filter((d) => d.major || d.slug === draft.deitySlug);
    const rank = (d: (typeof DEITIES)[number]) =>
      d.role === 'Christian' ? 2 : d.role === 'None' ? 3 : synergy.has(d.slug) ? 0 : 1;
    return [...list].sort((a, b) => rank(a) - rank(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.deitySlug, [...synergy].join()]);

  const selected = DEITY_BY_SLUG[draft.deitySlug];
  // Subclasses (Cleric domains, Warlock patrons, Paladin oaths) matching the chosen deity.
  const matchingSubs = selected && cls ? cls.subclasses.filter((s) => s.deitySynergy?.includes(selected.slug)) : [];

  return (
    <div className="space-y-5">
      <StepHeading title={t('4. Tikėjimas', '4. Faith')} subtitle={t('Baltų panteonas iš baltic-gods.lt — ar kitas tikėjimas', 'The Baltic pantheon from baltic-gods.lt — or another faith')} />

      <StepGuide
        character={t(
          '1398 m. Žemaitija — paskutinė pagoniška Europos žemė, tad santykis su baltų dievais, krikščionybe ar abejonėmis formuoja tavo priesaikas, prietarus ir požiūrį į artėjančią kryžiuočių grėsmę.',
          'In 1398, Samogitia is Europe’s last pagan land, so your stance toward Baltic gods, Christianity, or doubt shapes your oaths, superstitions, and view of the encroaching Order.',
        )}
        gameplay={t(
          'Pirmiausia — vaidybos ir istorijos įrankis. Dvasininkams, šventiesiems riteriams, žyniams ir raganiams padeda susieti magijos šaltinį su derančia subklase; kitoms klasėms tai neprivaloma detalė, kurią gali plėtoti tiek, kiek nori.',
          'Primarily a roleplay and backstory anchor. For clerics, paladins, druids, and warlocks it connects your magic to a fitting subclass; for other classes it is simply narrative color you can lean into as much or as little as you like.',
        )}
        note={t(
          'Jei tikėjimas nėra tavo veikėjo istorijos centras, sąrašo pabaigoje gali pasirinkti „Netikintis / Abejojantis“.',
          'If religion is not central to your character’s backstory, you can pick “Unbeliever / Doubter” at the end of the list.',
        )}
      />

      <section aria-label={t('Dievybės', 'Deities')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((d) => {
            const isSelected = d.slug === draft.deitySlug;
            const fitsSub = synergy.has(d.slug);
            return (
              <GameCard
                key={d.slug}
                tier={fitsSub ? 'gold' : 'bronze'}
                selected={isSelected}
                className="h-full"
              >
                <div className="p-5 flex flex-col h-full">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="w-12 h-12 rounded-full grid place-items-center border-2 border-ink-line shrink-0"
                      style={{ background: d.accent, color: '#1c150e' }}
                      aria-hidden="true"
                    >
                      {isSelected
                        ? <Icon name="check" size={22} strokeWidth={2.5} />
                        : <MotifBadge motif={d.motif} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="display text-xl leading-tight break-words">
                        <button
                          type="button"
                          className="card-select-btn"
                          aria-pressed={isSelected}
                          onClick={() => update({ deitySlug: d.slug })}
                        >
                          {d.name}
                        </button>
                      </h3>
                      <p className="text-sm italic text-bark mt-1 leading-snug">{tl(d.epithet)}</p>
                    </div>
                  </div>

                  <p className="text-[0.94rem] leading-relaxed mt-3.5">{tl(d.summary)}</p>

                  {(d.altNames || d.url) && (
                    <div className="mt-auto pt-3.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-bark border-t border-ink-line/15">
                      {d.altNames && <span className="min-w-0">{d.altNames}</span>}
                      {d.url && (
                        <a
                          className="card-action-slot ml-auto text-indigo underline hover:text-ink whitespace-nowrap"
                          href={d.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          baltic-gods.lt →
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </GameCard>
            );
          })}
        </div>
      </section>

      {selected && matchingSubs.length > 0 && (
        <Panel title={`${selected.name} — ${t('derančios subklasės', 'matching subclasses')} (${tl(cls!.name)})`}>
          <div className="flex flex-wrap gap-2">
            {matchingSubs.map((s) => (
              <button
                key={s.id}
                type="button"
                className="chip"
                aria-pressed={draft.subclassByClass[cls!.id] === s.id}
                onClick={() => update((c) => ({ subclassByClass: { ...c.subclassByClass, [cls!.id]: s.id } }))}
              >
                {tl(s.name)}
              </button>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
