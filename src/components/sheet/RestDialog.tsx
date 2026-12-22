import { useState } from 'react';
import type { Character } from '../../data/types';
import type { Derived } from '../../engine/calculator';
import { t } from '../../i18n';
import { Modal } from '../ui';
import type { Play } from './usePlay';

/**
 * Short / long rest: explains what comes back, then applies it. A short rest also offers
 * Arcane Recovery (wizard): pick spent slots whose levels add up to ⌈level/2⌉, none above 5th.
 */
export function RestDialog({ kind, c, d, play, onClose }: {
  kind: 'short' | 'long';
  c: Character;
  d: Derived;
  play: Play;
  onClose: () => void;
}) {
  const shortRes = d.resources.filter((r) => r.resetsOn === 'short' && (play.spentRes[r.id] ?? 0) > 0).map((r) => r.label);
  const hasPact = !!d.casting?.pact && play.spentPact > 0;
  const arcane = d.resources.find((r) => r.id === 'arcaneRecovery');
  const arcaneLeft = arcane ? arcane.max - (play.spentRes.arcaneRecovery ?? 0) : 0;
  const budget = Math.ceil(c.level / 2);
  const [recover, setRecover] = useState<Record<number, number>>({});
  const used = Object.entries(recover).reduce((s, [l, n]) => s + Number(l) * n, 0);
  const hdLeft = c.level - play.usedHd;
  const regainHd = Math.min(play.usedHd, Math.max(1, Math.floor(c.level / 2)));

  const apply = () => {
    if (kind === 'long') play.longRest();
    else {
      play.shortRest();
      if (arcane && used > 0) {
        play.set((x) => {
          const slots = { ...(x.spentSlots ?? {}) };
          for (const [l, n] of Object.entries(recover)) slots[l] = Math.max(0, (slots[l] ?? 0) - n);
          return { ...x, spentSlots: slots, spentRes: { ...(x.spentRes ?? {}), arcaneRecovery: (x.spentRes?.arcaneRecovery ?? 0) + 1 } };
        });
      }
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={kind === 'short' ? t('Trumpas poilsis (1 valanda)', 'Short rest (1 hour)') : t('Ilgas poilsis (8 valandos)', 'Long rest (8 hours)')}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{t('Atšaukti', 'Cancel')}</button>
          <button type="button" className="btn btn-primary" onClick={apply}>{t('Ilsėtis', 'Rest')}</button>
        </>
      }
    >
      {kind === 'long' ? (
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>{t(`Gyvybės atkuriamos iki maksimumo (${d.hpMax}).`, `HP restored to maximum (${d.hpMax}).`)}</li>
          {d.casting && <li>{t('Visi burtų krūviai atsinaujina.', 'All spell slots come back.')}</li>}
          {d.resources.length > 0 && <li>{t('Visi ištekliai atsinaujina', 'All resources come back')}: {d.resources.map((r) => r.label).join(', ')}.</li>}
          <li>{t(`Atgaunate ${regainHd} ${regainHd % 10 === 1 && regainHd % 100 !== 11 ? 'gyvybės kauliuką' : regainHd % 10 >= 2 && regainHd % 10 <= 9 && (regainHd % 100 < 10 || regainHd % 100 >= 20) ? 'gyvybės kauliukus' : 'gyvybės kauliukų'} (pusę visų, bent 1).`, `You regain ${regainHd} hit dice (half your total, at least 1).`)}</li>
          <li>{t('Laikinos gyvybės ir mirties metimai išvalomi.', 'Temporary HP and death saves are cleared.')}</li>
        </ul>
      ) : (
        <div className="space-y-3 text-sm">
          <ul className="list-disc pl-5 space-y-1">
            <li>
              {t(
                `Galite panaudoti gyvybės kauliukus (liko ${hdLeft}): lape spauskite gyvybės kauliuką — jis bus mestas ir pridėtas prie GT.`,
                `You can spend hit dice (${hdLeft} left): press the hit die on the sheet — it is rolled and added to your HP.`,
              )}
            </li>
            {shortRes.length > 0 && <li>{t('Atsinaujina', 'Recharges')}: {shortRes.join(', ')}.</li>}
            {hasPact && <li>{t('Sandėrio burtų krūviai atsinaujina.', 'Pact spell slots come back.')}</li>}
            {!shortRes.length && !hasPact && <li>{t('Trumpo poilsio metu atsinaujinančių išteklių nėra panaudota.', 'Nothing that recharges on a short rest has been used.')}</li>}
          </ul>
          {arcane && arcaneLeft > 0 && d.casting && (
            <fieldset className="ink-card p-3">
              <legend className="ui text-xs font-bold uppercase tracking-wider px-1">{t('Mistinis atsigavimas', 'Arcane Recovery')}</legend>
              <p className="mb-2">
                {t(
                  `Atgaukite panaudotus krūvius, kurių lygių suma ≤ ${budget} (ne aukštesnius nei 5 lygio). Pasirinkta: ${used}/${budget}.`,
                  `Recover spent slots with a combined level of up to ${budget} (none above 5th). Chosen: ${used}/${budget}.`,
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((l) => {
                  const spent = play.spentSlots[l] ?? 0;
                  const n = recover[l] ?? 0;
                  if (!spent) return null;
                  return (
                    <span key={l} className="inline-flex items-center gap-1">
                      <span className="ui text-xs">{t(`${l} lyg.`, `L${l}`)}</span>
                      <button type="button" className="sheet-step-btn" disabled={n <= 0} onClick={() => setRecover({ ...recover, [l]: n - 1 })} aria-label={t(`Mažiau ${l} lygio`, `Fewer level ${l}`)}>−</button>
                      <span className="num w-5 text-center">{n}</span>
                      <button type="button" className="sheet-step-btn" disabled={n >= spent || used + l > budget} onClick={() => setRecover({ ...recover, [l]: n + 1 })} aria-label={t(`Daugiau ${l} lygio`, `More level ${l}`)}>+</button>
                    </span>
                  );
                })}
                {![1, 2, 3, 4, 5].some((l) => play.spentSlots[l]) && <span className="ui text-xs">{t('Panaudotų krūvių nėra.', 'No spent slots.')}</span>}
              </div>
            </fieldset>
          )}
        </div>
      )}
    </Modal>
  );
}
