import { useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import type { Character } from '../../data/types';
import { derive } from '../../engine/calculator';
import { applyLevelUp, levelUpPreview } from '../../engine/levelUp';
import { useStore } from '../../store/characterStore';
import { newRequirements } from '../steps/registry';
import { Modal, useLabel } from '../ui';
import { t as tr, tl } from '../../i18n';
import { SPELL_BY_ID } from '../../data/spells';
import type { Derived } from '../../engine/calculator';

/** Plain-language list of what the new level changes in spellcasting. */
function spellChanges(before: Derived, after: Derived): string[] {
  const a = before.casting;
  const b = after.casting;
  if (!b) return [];
  const out: string[] = [];
  const ord = (n: number) => tr(`${n} lygio`, `level ${n}`);
  b.slots.forEach((n, i) => {
    const was = a?.slots[i] ?? 0;
    if (n > was) out.push(tr(`Burtų krūviai (${ord(i + 1)}): ${was} → ${n}`, `Spell slots (${ord(i + 1)}): ${was} → ${n}`));
  });
  if (b.pact && (!a?.pact || b.pact.count !== a.pact.count || b.pact.level !== a.pact.level)) {
    out.push(tr(`Sandėrio krūviai: ${b.pact.count} × ${b.pact.level} lygio`, `Pact slots: ${b.pact.count} × level ${b.pact.level}`));
  }
  if (b.maxSpellLevel > (a?.maxSpellLevel ?? 0)) out.push(tr(`Dabar galite rinktis ${b.maxSpellLevel} lygio burtus`, `You can now pick level ${b.maxSpellLevel} spells`));
  if (b.cantrips > (a?.cantrips ?? 0)) out.push(tr(`Burteliai: ${a?.cantrips ?? 0} → ${b.cantrips}`, `Cantrips: ${a?.cantrips ?? 0} → ${b.cantrips}`));
  if (b.known !== undefined && b.known > (a?.known ?? 0)) out.push(tr(`Žinomi burtai: ${a?.known ?? 0} → ${b.known}`, `Spells known: ${a?.known ?? 0} → ${b.known}`));
  if (b.prepared !== undefined && b.prepared !== (a?.prepared ?? 0)) out.push(tr(`Paruošiamų burtų skaičius: ${a?.prepared ?? 0} → ${b.prepared}`, `Spells you can prepare: ${a?.prepared ?? 0} → ${b.prepared}`));
  if (b.spellbookSize !== undefined && b.spellbookSize > (a?.spellbookSize ?? 0)) out.push(tr(`Į burtų knygą įrašote ${b.spellbookSize - (a?.spellbookSize ?? 0)} naujus burtus`, `Add ${b.spellbookSize - (a?.spellbookSize ?? 0)} new spells to your spellbook`));
  const had = new Set(before.agg.spellGrants.flatMap((g) => g.spells));
  const gained = after.agg.spellGrants.filter((g) => g.mode === 'alwaysPrepared').flatMap((g) => g.spells).filter((id) => !had.has(id));
  if (gained.length) out.push(`${tr('Visada paruošti burtai', 'Always-prepared spells')}: ${gained.map((id) => (SPELL_BY_ID[id] ? tl(SPELL_BY_ID[id].name) : id)).join(', ')}`);
  return out;
}

const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

export function LevelUpDialog({ c, open, onClose }: { c: Character; open: boolean; onClose: () => void }) {
  const replaceSaved = useStore((s) => s.replaceSaved);
  const editSaved = useStore((s) => s.editSaved);
  const L = useLabel();
  const [hpChoice, setHpChoice] = useState<'average' | 'roll'>('average');
  const [roll, setRoll] = useState<number | null>(null);
  const [subclassId, setSubclassId] = useState('');
  /** Set once levelled: the character before, for undo and the "still to pick" list. */
  const [prev, setPrev] = useState<Character | null>(null);

  const cls = CLASS_BY_ID[c.classId];
  const preview = useMemo(() => (prev ? null : levelUpPreview(c)), [c, prev]);
  const opts = { hpRoll: hpChoice === 'roll' && roll ? roll : undefined, subclassId: subclassId || undefined };
  const next = useMemo(() => (preview ? applyLevelUp(c, opts) : null), [c, preview, hpChoice, roll, subclassId]);
  const before = useMemo(() => derive(c), [c]);
  const after = useMemo(() => (next ? derive(next) : null), [next]);
  const hpGain = after ? after.hpMax - before.hpMax : 0;
  const spells = useMemo(() => (after ? spellChanges(before, after) : []), [before, after]);
  const upcoming = useMemo(() => (next ? newRequirements(c, next) : []), [c, next]);
  const todo = useMemo(() => (prev ? newRequirements(prev, c) : []), [prev, c]);

  const close = () => {
    onClose();
    setPrev(null);
    setHpChoice('average');
    setRoll(null);
    setSubclassId('');
  };
  const confirm = () => {
    if (!next) return;
    setPrev(c);
    replaceSaved(next);
  };
  const undo = () => {
    if (prev) replaceSaved({ ...prev, updatedAt: new Date().toISOString() });
    close();
  };

  if (!cls) return null;

  if (prev) {
    return (
      <Modal
        open={open}
        onClose={close}
        title={tr(`Pasiektas ${c.level} lygis!`, `Reached level ${c.level}!`)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={undo}>{tr(`Grįžti į ${prev.level} lygį`, `Back to level ${prev.level}`)}</button>
            <button type="button" className="btn btn-primary" onClick={close}>{tr('Gerai', 'OK')}</button>
          </>
        }
      >
        <p className="mb-3">
          {L(cls.name)} {prev.level} → <b>{c.level}</b> · {tr('GT', 'HP')} {derive(prev).hpMax} → <b>{derive(c).hpMax}</b>
        </p>
        {todo.length === 0 ? (
          <p className="text-moss font-bold">{tr('Viskas paruošta — lapas atnaujintas.', 'All set — the sheet is updated.')}</p>
        ) : (
          <div className="space-y-2">
            <div className="label">{tr('Liko pasirinkti', 'Still to choose')}</div>
            {todo.map((t) => (
              <div key={t.index} className="ink-card p-2.5 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <b>{t.title}</b>
                  <ul className="list-disc pl-4 text-sm">
                    {t.items.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                </div>
                <button
                  type="button"
                  className="btn btn-dark !text-sm"
                  onClick={() => editSaved(c.id, t.index, { steps: todo.map((x) => x.index), baseline: prev })}
                >
                  {tr('Pasirinkti vedlyje', 'Choose in wizard')} →
                </button>
              </div>
            ))}
            <p className="text-xs text-bark">{tr('Vedlys parodys tik pasikeitusius žingsnius — pabaigę išsaugokite, ir lapas atsinaujins.', 'The wizard shows only the changed steps — save when done and the sheet updates.')}</p>
          </div>
        )}
      </Modal>
    );
  }

  if (!preview) return null;

  return (
    <Modal
      open={open}
      onClose={close}
      title={`${tr('Lygio kėlimas', 'Level up')}: ${preview.from} → ${preview.to}`}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={close}>{tr('Atšaukti', 'Cancel')}</button>
          <button type="button" className="btn btn-primary" onClick={confirm} disabled={hpChoice === 'roll' && !roll}>
            {tr(`Kelti į ${preview.to} lygį`, `Level up to ${preview.to}`)}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <section>
          <div className="label mb-1.5">{tr('Gyvybės taškai (GT)', 'Hit points (HP)')}</div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="chip" aria-pressed={hpChoice === 'average'} onClick={() => setHpChoice('average')}>
              {tr('Vidurkis', 'Average')} ({preview.average})
            </button>
            <button type="button" className="chip" aria-pressed={hpChoice === 'roll'} onClick={() => setHpChoice('roll')}>
              {tr('Mesti', 'Roll')} d{preview.hitDie}
            </button>
            {hpChoice === 'roll' && (
              <>
                <button type="button" className="btn btn-dark !text-sm" onClick={() => setRoll(1 + Math.floor(Math.random() * preview.hitDie))}>
                  🎲 {tr('Mesti', 'Roll')}
                </button>
                <input
                  type="number"
                  className="field !w-20"
                  min={1}
                  max={preview.hitDie}
                  value={roll ?? ''}
                  placeholder={`1–${preview.hitDie}`}
                  aria-label={tr(`Kauliuko d${preview.hitDie} rezultatas`, `d${preview.hitDie} result`)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRoll(v >= 1 && v <= preview.hitDie ? v : null);
                  }}
                />
              </>
            )}
          </div>
          <p className="text-sm mt-1.5">
            {hpChoice === 'roll' && !roll ? tr('Meskite kauliuką arba įrašykite rezultatą.', 'Roll the die or enter the result.') : <>{tr('Gausite', 'You gain')} <b>{fmt(hpGain)} {tr('GT', 'HP')}</b> ({tr('kauliukas + IŠT modifikatorius', 'die + CON modifier')}).</>}
          </p>
        </section>

        {preview.pbTo !== preview.pbFrom && (
          <p className="ink-card p-2.5">{tr('Įgudimo premija (ĮP)', 'Proficiency bonus (PB)')}: {fmt(preview.pbFrom)} → <b>{fmt(preview.pbTo)}</b></p>
        )}

        {preview.subclassUnlock && (
          <section>
            <label className="label mb-1.5 block" htmlFor="levelup-subclass">{L(cls.subclassLabel)}</label>
            <select id="levelup-subclass" className="field" value={subclassId} onChange={(e) => setSubclassId(e.target.value)}>
              <option value="">— {tr('pasirinksiu vėliau', 'choose later')} —</option>
              {cls.subclasses.map((s) => <option key={s.id} value={s.id}>{L(s.name)}</option>)}
            </select>
            {subclassId && <p className="text-sm mt-1">{cls.subclasses.find((s) => s.id === subclassId)?.summary}</p>}
          </section>
        )}

        <section>
          <div className="label mb-1.5">{tr('Naujos klasės ypatybės', 'New class features')}</div>
          {preview.features.length === 0 && !subclassId ? (
            <p className="text-sm text-bark">
              {spells.length || preview.pbTo !== preview.pbFrom
                ? tr('Naujų klasės ypatybių šiame lygyje nėra, bet auga kiti rodikliai (žr. aukščiau ir žemiau).', 'No new class features at this level, but other numbers grow (see above and below).')
                : tr('Šiame lygyje auga tik gyvybės taškai.', 'Only your hit points grow at this level.')}
            </p>
          ) : (
            <ul className="space-y-1.5">
              {preview.features.map((f, i) => (
                <li key={i} className="ink-card p-2">
                  <b>{L(f.name)}</b>
                  {f.subclass && <span className="pill pill-lantern ml-2">{L(f.subclass)}</span>}
                  {f.summary && <div className="text-sm">{f.summary}</div>}
                </li>
              ))}
              {subclassId &&
                cls.subclasses.find((s) => s.id === subclassId)?.features.filter((f) => f.level === preview.to).map((f, i) => (
                  <li key={`sub${i}`} className="ink-card p-2">
                    <b>{L(f.name)}</b>
                    <span className="pill pill-lantern ml-2">{L(cls.subclasses.find((s) => s.id === subclassId)!.name)}</span>
                    {f.summary && <div className="text-sm">{f.summary}</div>}
                  </li>
                ))}
            </ul>
          )}
        </section>

        {spells.length > 0 && (
          <section>
            <div className="label mb-1.5">{tr('Burtai', 'Spells')}</div>
            <ul className="list-disc pl-5 text-sm space-y-0.5">{spells.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}

        {upcoming.length > 0 && (
          <section>
            <div className="label mb-1.5">{tr('Po kėlimo reikės pasirinkti', 'After levelling up you will choose')}</div>
            <ul className="list-disc pl-5 text-sm space-y-0.5">
              {upcoming.flatMap((u) => u.items.map((m) => <li key={`${u.index}${m}`}><b>{u.title}:</b> {m}</li>))}
            </ul>
            <p className="text-xs text-bark mt-1">{tr('Vedlys atvers tik šiuos žingsnius.', 'The wizard will open only these steps.')}</p>
          </section>
        )}
      </div>
    </Modal>
  );
}
