import { useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import type { Character } from '../../data/types';
import { derive } from '../../engine/calculator';
import { applyLevelUp, levelUpPreview } from '../../engine/levelUp';
import { useStore } from '../../store/characterStore';
import { STEPS } from '../steps/registry';
import { Modal, useLabel } from '../ui';

const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

/** What still needs picking after the level-up: new "missing" items per creator step. */
function newRequirements(before: Character, after: Character) {
  const db = derive(before);
  const da = derive(after);
  return STEPS.map((s, index) => {
    if (!s.visible(after, da)) return null;
    const old = new Set(s.visible(before, db) ? s.missing(before, db) : []);
    const items = s.missing(after, da).filter((m) => !old.has(m));
    return items.length ? { index, title: s.title, items } : null;
  }).filter((x): x is { index: number; title: string; items: string[] } => x !== null);
}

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
  const hpGain = next ? derive(next).hpMax - derive(c).hpMax : 0;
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
        title={`Pasiektas ${c.level} lygis!`}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={undo}>Grąžinti {prev.level} lygį</button>
            <button type="button" className="btn btn-primary" onClick={close}>Gerai</button>
          </>
        }
      >
        <p className="mb-3">
          {L(cls.name)} {prev.level} → <b>{c.level}</b> · HP {derive(prev).hpMax} → <b>{derive(c).hpMax}</b>
        </p>
        {todo.length === 0 ? (
          <p className="text-moss font-bold">Viskas paruošta — lapas atnaujintas.</p>
        ) : (
          <div className="space-y-2">
            <div className="label">Liko pasirinkti</div>
            {todo.map((t) => (
              <div key={t.index} className="ink-card p-2.5 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <b>{t.title}</b>
                  <ul className="list-disc pl-4 text-sm">
                    {t.items.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                </div>
                <button type="button" className="btn btn-dark !text-sm" onClick={() => editSaved(c.id, t.index)}>
                  Pasirinkti vedlyje →
                </button>
              </div>
            ))}
            <p className="text-xs text-bark">Vedlyje atlikę pakeitimus, išsaugokite veikėją, kad lapas atsinaujintų.</p>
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
      title={`Lygio kėlimas: ${preview.from} → ${preview.to}`}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={close}>Atšaukti</button>
          <button type="button" className="btn btn-primary" onClick={confirm} disabled={hpChoice === 'roll' && !roll}>
            Kelti į {preview.to} lygį
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <section>
          <div className="label mb-1.5">Gyvybės taškai (HP)</div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="chip" aria-pressed={hpChoice === 'average'} onClick={() => setHpChoice('average')}>
              Vidurkis ({preview.average})
            </button>
            <button type="button" className="chip" aria-pressed={hpChoice === 'roll'} onClick={() => setHpChoice('roll')}>
              Mesti d{preview.hitDie}
            </button>
            {hpChoice === 'roll' && (
              <>
                <button type="button" className="btn btn-dark !text-sm" onClick={() => setRoll(1 + Math.floor(Math.random() * preview.hitDie))}>
                  🎲 Mesti
                </button>
                <input
                  type="number"
                  className="field !w-20"
                  min={1}
                  max={preview.hitDie}
                  value={roll ?? ''}
                  placeholder={`1–${preview.hitDie}`}
                  aria-label={`Kauliuko d${preview.hitDie} rezultatas`}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRoll(v >= 1 && v <= preview.hitDie ? v : null);
                  }}
                />
              </>
            )}
          </div>
          <p className="text-sm mt-1.5">
            {hpChoice === 'roll' && !roll ? 'Meskite kauliuką arba įrašykite rezultatą.' : <>Gausite <b>{fmt(hpGain)} HP</b> (kauliukas + IŠT modifikatorius).</>}
          </p>
        </section>

        {preview.pbTo !== preview.pbFrom && (
          <p className="ink-card p-2.5">Įgudimo premija (PB): {fmt(preview.pbFrom)} → <b>{fmt(preview.pbTo)}</b></p>
        )}

        {preview.subclassUnlock && (
          <section>
            <label className="label mb-1.5 block" htmlFor="levelup-subclass">{L(cls.subclassLabel)}</label>
            <select id="levelup-subclass" className="field" value={subclassId} onChange={(e) => setSubclassId(e.target.value)}>
              <option value="">— pasirinksiu vėliau —</option>
              {cls.subclasses.map((s) => <option key={s.id} value={s.id}>{L(s.name)}</option>)}
            </select>
            {subclassId && <p className="text-sm mt-1">{cls.subclasses.find((s) => s.id === subclassId)?.summary}</p>}
          </section>
        )}

        <section>
          <div className="label mb-1.5">Naujos savybės</div>
          {preview.features.length === 0 && !subclassId ? (
            <p className="text-sm text-bark">Šiame lygyje naujų klasės savybių nėra.</p>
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
          {preview.hasAsi && (
            <p className="text-sm mt-2">Savybių pagerinimą arba talentą pasirinksite po lygio kėlimo.</p>
          )}
        </section>
      </div>
    </Modal>
  );
}
