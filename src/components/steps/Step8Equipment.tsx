import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { BACKGROUND_BY_ID } from '../../data/backgrounds';
import { CLASS_BY_ID } from '../../data/classes';
import { costInCp, ITEM_BY_ID, ITEMS, MARTIAL_MELEE, MARTIAL_WEAPONS, SIMPLE_MELEE, SIMPLE_WEAPONS } from '../../data/equipment';
import type { Item } from '../../data/types';
import { CURRENCY } from '../../data/zemaiciai-1398';
import { fmt } from '../../engine/calculator';
import { buildStartingInventory, uid } from '../../engine/character';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { InfoPopover, Panel, StepHeading } from '../ui';
import { useDerived } from './shared';
import { weaponCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';

const ANY: Record<string, string[]> = {
  'any:simple': SIMPLE_WEAPONS, 'any:martial': MARTIAL_WEAPONS, 'any:simpleMelee': SIMPLE_MELEE, 'any:martialMelee': MARTIAL_MELEE,
};

export const itemName = (item: Item) => (item.alias1398 ? `${item.alias1398} (${item.name.en})` : `${item.name.lt} (${item.name.en})`);

export function coinsToText(c: { cp: number; sp: number; gp: number }) {
  return `${c.gp} ${CURRENCY.gp.short} · ${c.sp} ${CURRENCY.sp.short} · ${c.cp} ${CURRENCY.cp.short}`;
}

function splitCp(total: number) {
  return { gp: Math.floor(total / 100), sp: Math.floor((total % 100) / 10), cp: total % 10 };
}

export function Step8Equipment() {
  const draft = useStore((s) => s.draft);
  const rules = useStore((s) => s.rules);
  const update = useStore((s) => s.update);
  const setChoice = useStore((s) => s.setChoice);
  const d = useDerived();
  const cls = CLASS_BY_ID[draft.classId];
  const bg = BACKGROUND_BY_ID[draft.backgroundId];
  const [shopQuery, setShopQuery] = useState('');
  const shop = useMemo(
    () => searchBy(ITEMS.filter((i) => rules.earlyFirearms || i.source !== 'DMG'), shopQuery, (i) => [i.name.lt, i.name.en, i.alias1398]),
    [shopQuery, rules.earlyFirearms],
  );

  const applyBundle = () => {
    const gold = bg?.gold ?? 0;
    update({ inventory: buildStartingInventory(draft), coins: splitCp(Math.round(gold * 100)) });
  };
  const rollWealth = (average: boolean) => {
    if (!cls) return;
    const [n, sides] = cls.startingWealth.dice.split('d').map(Number);
    const sum = average ? n * ((sides + 1) / 2) : Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides)).reduce((a, b) => a + b, 0);
    update({ coins: splitCp(Math.round(sum * cls.startingWealth.multiplier * 100)), inventory: [] });
  };
  const buy = (item: Item) => {
    const total = draft.coins.gp * 100 + draft.coins.sp * 10 + draft.coins.cp;
    const price = costInCp(item.cost);
    if (price > total) return;
    const existing = draft.inventory.find((e) => e.itemId === item.id);
    const inventory = existing
      ? draft.inventory.map((e) => (e === existing ? { ...e, qty: e.qty + 1 } : e))
      : [...draft.inventory, { uid: uid(), itemId: item.id, qty: 1, equipped: false }];
    update({ inventory, coins: splitCp(total - price) });
  };

  return (
    <div className="space-y-5">
      <StepHeading title="8. Įranga ir monetos" subtitle="Auksinai, grašiai ir denarai — Vytauto laikų pinigai">
        <InfoPopover title="LDK pinigai ir 5e atitikmenys">
          <p>1 Auksinas (GP) = 10 Grašių (SP) = 100 Denarų (CP).</p>
          <p>Denaras — kasdienė duona ar bokalas; Grašis — sočią vakarienė; Auksinas — pirklių ir bajorų pinigas.</p>
        </InfoPopover>
      </StepHeading>

      <div className="flex gap-2">
        <button type="button" className={`btn ${draft.equipmentMode === 'bundle' ? 'btn-primary' : 'btn-dark'}`} onClick={() => update({ equipmentMode: 'bundle' })}>Pradinė įranga (a)/(b)</button>
        <button type="button" className={`btn ${draft.equipmentMode === 'wealth' ? 'btn-primary' : 'btn-dark'}`} onClick={() => update({ equipmentMode: 'wealth' })}>Pradiniai auksinai</button>
      </div>

      {draft.equipmentMode === 'bundle' && cls && (
        <Panel title={`${cls.name.lt}: pradinė įranga`}>
          <div className="space-y-3">
            {cls.startingEquipment.choices.map((group, gi) => (
              <fieldset key={gi} className="inset-scroll p-3">
                <legend className="label px-1">Pasirinkimas {gi + 1}</legend>
                {group.map((opt, oi) => (
                  <label key={oi} className="flex items-start gap-2 py-1">
                    <input type="radio" name={`g${gi}`} checked={(draft.equipmentChoices[`g${gi}`] ?? 0) === oi} onChange={() => update({ equipmentChoices: { ...draft.equipmentChoices, [`g${gi}`]: oi } })} />
                    <span>({String.fromCharCode(97 + oi)}) {opt.label}
                      {(draft.equipmentChoices[`g${gi}`] ?? 0) === oi && opt.items.map((it, ii) => it.id.startsWith('any:') && (
                        <select key={ii} className="field !w-56 ml-2 !py-0.5" value={draft.choices[`equip:${gi}:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:${gi}:${ii}`, [e.target.value])} aria-label="Pasirinkite ginklą">
                          <option value="">— ginklas —</option>
                          {ANY[it.id].map((id) => <option key={id} value={id}>{itemName(ITEM_BY_ID[id])}</option>)}
                        </select>
                      ))}
                    </span>
                  </label>
                ))}
              </fieldset>
            ))}
            {cls.startingEquipment.fixed.length > 0 && (
              <p className="text-sm"><span className="label">Taip pat:</span> {cls.startingEquipment.fixed.map((it, ii) => it.id.startsWith('any:') ? (
                <select key={ii} className="field !w-56 mx-1 !py-0.5" value={draft.choices[`equip:fixed:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:fixed:${ii}`, [e.target.value])} aria-label="Pasirinkite ginklą">
                  <option value="">— ginklas —</option>
                  {ANY[it.id].map((id) => <option key={id} value={id}>{itemName(ITEM_BY_ID[id])}</option>)}
                </select>
              ) : `${it.qty ? `${it.qty}× ` : ''}${itemName(ITEM_BY_ID[it.id])}`).reduce<ReactNode[]>((acc, x, i) => (i ? [...acc, ', ', x] : [x]), [])}</p>
            )}
            {bg && <p className="text-sm"><span className="label">Kilmės rinkinys ({bg.name.lt}):</span> {bg.equipment.map((e) => e.label ?? ITEM_BY_ID[e.id]?.name.lt).join(', ')} + {bg.gold} auks.</p>}
            <button type="button" className="btn btn-primary" onClick={applyBundle}>Sudėti į inventorių</button>
          </div>
        </Panel>
      )}

      {draft.equipmentMode === 'wealth' && cls && (
        <Panel title="Pradiniai auksinai ir turgus">
          <p className="mb-2">{cls.name.lt}: {cls.startingWealth.dice} × {cls.startingWealth.multiplier} auksinų.</p>
          <div className="flex gap-2 mb-3">
            <button type="button" className="btn btn-primary" onClick={() => rollWealth(false)}>🎲 Mesti</button>
            <button type="button" className="btn btn-dark" onClick={() => rollWealth(true)}>Vidurkis</button>
          </div>
          <input type="search" className="field max-w-xs mb-2" placeholder="Ieškoti prekės (LT / EN)…" value={shopQuery} onChange={(e) => setShopQuery(e.target.value)} aria-label="Ieškoti prekės" />
          <div className="max-h-80 overflow-auto">
            <table className="w-full text-sm">
              <tbody>
                {shop.map((i) => {
                  const price = costInCp(i.cost);
                  const affordable = price <= draft.coins.gp * 100 + draft.coins.sp * 10 + draft.coins.cp;
                  return (
                    <tr key={i.id} className="border-t border-ink-line/20">
                      <td className="p-1">{itemName(i)}</td>
                      <td className="ui whitespace-nowrap">{i.cost.amount} {CURRENCY[i.cost.unit].short}</td>
                      <td className="text-right"><button type="button" className="btn btn-dark !min-h-0 !py-0.5" disabled={!affordable} onClick={() => buy(i)}>Pirkti</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="Inventorius" aside={<span className="ui font-bold">{coinsToText(draft.coins)}</span>}>
        <div className="grid grid-cols-3 gap-2 mb-3 max-w-md">
          {(['gp', 'sp', 'cp'] as const).map((k) => (
            <label key={k} className="ui text-xs">{CURRENCY[k].plural} ({CURRENCY[k].en})
              <input type="number" min={0} className="field mt-1" value={draft.coins[k]} onChange={(e) => update({ coins: { ...draft.coins, [k]: Math.max(0, Number(e.target.value) || 0) } })} />
            </label>
          ))}
        </div>
        {draft.inventory.length === 0 ? <p className="italic text-bark">Inventorius tuščias.</p> : (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-bark ui"><th>Daiktas</th><th>Kiekis</th><th>Užsidėta</th><th /></tr></thead>
            <tbody>
              {draft.inventory.map((e) => {
                const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
                const equippable = !!(item?.weapon || item?.armor);
                return (
                  <tr key={e.uid} className="border-t border-ink-line/20">
                    <td className="p-1">{e.name ?? (item ? itemName(item) : '?')}{item?.contents && <div className="text-xs text-bark">{item.contents}</div>}</td>
                    <td><input type="number" min={1} className="field !w-16 !py-0.5" value={e.qty} aria-label="Kiekis" onChange={(ev) => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, qty: Math.max(1, Number(ev.target.value) || 1) } : x)) })} /></td>
                    <td>
                      {equippable && <input type="checkbox" checked={e.equipped} aria-label="Užsidėta" onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, equipped: !x.equipped } : x)) })} />}
                      {item?.weapon?.versatile && e.equipped && (
                        <label className="ui text-xs ml-2"><input type="checkbox" checked={!!e.twoHanded} onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, twoHanded: !x.twoHanded } : x)) })} /> abiem rankom</label>
                      )}
                    </td>
                    <td className="text-right"><button type="button" className="btn btn-ghost !min-h-0 !py-0.5 text-crimson" aria-label="Pašalinti" onClick={() => update({ inventory: draft.inventory.filter((x) => x.uid !== e.uid) })}>✕</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title="Kovos rodikliai">
        <div className="flex flex-wrap gap-4 ui mb-3">
          <span>Šarvų klasė: <b>{d.ac}</b> <span className="text-bark text-xs">({d.acSource})</span></span>
          <span>Greitis: <b>{d.speed} pėd.</b></span>
          {d.stealthDisadvantage && <span className="pill pill-crimson">Sėlinimas su nepalankumu</span>}
          <span>Nešama: {d.carry.weight} / {d.carry.capacity} sv.</span>
        </div>
        {d.attacks.length > 0 && (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-bark ui"><th>Ginklas</th><th>Ataka</th><th>Žala</th><th>Nuotolis</th></tr></thead>
            <tbody>{d.attacks.map((a, i) => <tr key={i} className="border-t border-ink-line/20"><td className="p-1">{a.name}{!a.proficient && <span className="pill pill-crimson ml-1">neįgudęs</span>}</td><td>{fmt(a.bonus)}</td><td>{a.damage} {a.type}</td><td>{a.range ?? '5 pėd.'}</td></tr>)}</tbody>
          </table>
        )}
        <div className="label mt-3 mb-1">Atakos — spustelėkite, kad matytumėte metimus</div>
        <ul className="text-sm">
          {d.attacks.map((a, i) => {
            const item = ITEM_BY_ID[a.itemId];
            return item ? (
              <li key={`${a.itemId}-${i}`}>
                <AbilityRow title={a.name} source={weaponCard(item)} opts={{ weapon: item }} />
              </li>
            ) : null;
          })}
          <li><AbilityRow title="Smūgis be ginklo" source={weaponCard('unarmed')} /></li>
        </ul>
        {d.warnings.map((w) => <p key={w} className="text-crimson text-sm mt-1">⚠ {w}</p>)}
      </Panel>
    </div>
  );
}
