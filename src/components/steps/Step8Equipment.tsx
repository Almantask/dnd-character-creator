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
import { Icon, InfoPopover, Panel, StepHeading, coinShort } from '../ui';
import { useDerived } from './shared';
import { weaponCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';
import { getLang, t, tl } from '../../i18n';

const ANY: Record<string, string[]> = {
  'any:simple': SIMPLE_WEAPONS, 'any:martial': MARTIAL_WEAPONS, 'any:simpleMelee': SIMPLE_MELEE, 'any:martialMelee': MARTIAL_MELEE,
};

/** Item name in the active language; LT prefers the 1398 campaign alias. */
export const itemName = (item: Item) => (getLang() === 'lt' ? item.alias1398 ?? item.name.lt : item.name.en);

export function coinsToText(c: { cp: number; sp: number; gp: number }) {
  return `${c.gp} ${coinShort('gp')} · ${c.sp} ${coinShort('sp')} · ${c.cp} ${coinShort('cp')}`;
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
  const [shopCat, setShopCat] = useState<'all' | 'weapon' | 'armor' | 'gear'>('all');
  const [notice, setNotice] = useState('');
  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(''), 2800); };

  const shop = useMemo(
    () =>
      searchBy(
        ITEMS.filter((i) => (rules.earlyFirearms || i.source !== 'DMG') && (
          shopCat === 'all' ? true : shopCat === 'weapon' ? !!i.weapon : shopCat === 'armor' ? !!i.armor : !i.weapon && !i.armor
        )),
        shopQuery,
        (i) => [i.name.lt, i.name.en, i.alias1398],
      ),
    [shopQuery, shopCat, rules.earlyFirearms],
  );

  const applyBundle = () => {
    const gold = bg?.gold ?? 0;
    const inv = buildStartingInventory(draft);
    update({ inventory: inv, coins: splitCp(Math.round(gold * 100)) });
    flash(`Į inventorių įdėta daiktų: ${inv.length}, auksinų: ${gold}.`);
  };
  const rollWealth = (average: boolean) => {
    if (!cls) return;
    const [n, sides] = cls.startingWealth.dice.split('d').map(Number);
    const sum = average ? n * ((sides + 1) / 2) : Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides)).reduce((a, b) => a + b, 0);
    const totalGp = Math.round(sum * cls.startingWealth.multiplier);
    update({ coins: splitCp(totalGp * 100), inventory: [] });
    flash(`Pradinis kapitalas: ${totalGp} auks.`);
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
          <p>{t('1 Auksinas = 10 Grašių = 100 Denarų.', '1 GP = 10 SP = 100 CP.')}</p>
          <p>Denaras — kasdienė duona ar bokalas; Grašis — soti vakarienė; Auksinas — pirklių ir bajorų pinigas.</p>
        </InfoPopover>
      </StepHeading>

      <div className="seg-group" role="group" aria-label="Įrangos gavimo būdas">
        <button type="button" className="btn btn-hud" aria-pressed={draft.equipmentMode === 'bundle'} onClick={() => update({ equipmentMode: 'bundle' })}>Pradinė įranga (a)/(b)</button>
        <button type="button" className="btn btn-hud" aria-pressed={draft.equipmentMode === 'wealth'} onClick={() => update({ equipmentMode: 'wealth' })}>Pradiniai auksinai</button>
      </div>

      {notice && (
        <div role="status" aria-live="polite" className="hud-panel px-4 py-2.5 inline-flex items-center gap-2 ui text-sm text-moss-light font-semibold">
          <Icon name="check" size={16} /><span>{notice}</span>
        </div>
      )}

      {draft.equipmentMode === 'bundle' && cls && (
        <Panel title={`${tl(cls.name)}: pradinė įranga`}>
          <div className="space-y-3">
            {cls.startingEquipment.choices.map((group, gi) => (
              <fieldset key={gi} className="inset-scroll p-3 space-y-1.5">
                <legend className="label px-1">Pasirinkimas {gi + 1}</legend>
                {group.map((opt, oi) => (
                  <label key={oi} className="flex items-start gap-2.5 py-1 cursor-pointer">
                    <input type="radio" className="mt-1" name={`g${gi}`} checked={(draft.equipmentChoices[`g${gi}`] ?? 0) === oi} onChange={() => update({ equipmentChoices: { ...draft.equipmentChoices, [`g${gi}`]: oi } })} />
                    <span className="min-w-0 flex-1">({String.fromCharCode(97 + oi)}) {opt.label}
                      {(draft.equipmentChoices[`g${gi}`] ?? 0) === oi && opt.items.map((it, ii) => it.id.startsWith('any:') && (
                        <select key={ii} className="field !w-full sm:!w-60 sm:ml-2 mt-1 sm:mt-0" value={draft.choices[`equip:${gi}:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:${gi}:${ii}`, [e.target.value])} aria-label="Pasirinkite ginklą">
                          <option value="">— pasirinkite ginklą —</option>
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
                <select key={ii} className="field !w-56 mx-1" value={draft.choices[`equip:fixed:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:fixed:${ii}`, [e.target.value])} aria-label="Pasirinkite ginklą">
                  <option value="">— ginklas —</option>
                  {ANY[it.id].map((id) => <option key={id} value={id}>{itemName(ITEM_BY_ID[id])}</option>)}
                </select>
              ) : `${it.qty ? `${it.qty}× ` : ''}${itemName(ITEM_BY_ID[it.id])}`).reduce<ReactNode[]>((acc, x, i) => (i ? [...acc, ', ', x] : [x]), [])}</p>
            )}
            {bg && <p className="text-sm"><span className="label">Kilmės rinkinys ({tl(bg.name)}):</span> {bg.equipment.map((e) => e.label ?? (ITEM_BY_ID[e.id] ? itemName(ITEM_BY_ID[e.id]) : e.id)).join(', ')} + {bg.gold} {coinShort('gp')}</p>}
            <button type="button" className="btn btn-primary" onClick={applyBundle}>Sudėti į inventorių</button>
          </div>
        </Panel>
      )}

      {draft.equipmentMode === 'wealth' && cls && (
        <Panel title="Pradiniai auksinai ir turgus">
          <p className="mb-3 text-sm">{tl(cls.name)}: <b className="num">{cls.startingWealth.dice} × {cls.startingWealth.multiplier}</b> auksinų.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            <button type="button" className="btn btn-primary" onClick={() => rollWealth(false)}>🎲 Mesti</button>
            <button type="button" className="btn btn-dark" onClick={() => rollWealth(true)}>Vidurkis</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="search-wrap flex-1 min-w-[13rem] max-w-xs">
              <Icon name="search" size={16} className="search-icon" />
              <input type="search" className="field" placeholder="Ieškoti prekės (LT / EN)…" value={shopQuery} onChange={(e) => setShopQuery(e.target.value)} aria-label="Ieškoti prekės" />
              {shopQuery && (
                <button type="button" className="search-clear" aria-label="Išvalyti paiešką" onClick={() => setShopQuery('')}>
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Prekių kategorija">
              {([['all', 'Visi'], ['weapon', 'Ginklai'], ['armor', 'Šarvai'], ['gear', 'Įranga']] as const).map(([cat, label]) => (
                <button key={cat} type="button" className="chip" aria-pressed={shopCat === cat} onClick={() => setShopCat(cat)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="max-h-80 overflow-auto">
            <table className="w-full text-sm">
              <tbody>
                {shop.map((i) => {
                  const price = costInCp(i.cost);
                  const affordable = price <= draft.coins.gp * 100 + draft.coins.sp * 10 + draft.coins.cp;
                  return (
                    <tr key={i.id} className="border-t border-ink-line/20">
                      <td className="py-2 pr-2">{itemName(i)}</td>
                      <td className="ui num whitespace-nowrap px-2">{i.cost.amount} {coinShort(i.cost.unit)}</td>
                      <td className="text-right py-1"><button type="button" className="btn btn-dark !min-h-[2.25rem] !py-1" disabled={!affordable} onClick={() => buy(i)}>Pirkti</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="Inventorius" aside={<span className="ui font-bold num">{coinsToText(draft.coins)}</span>}>
        <div className="grid grid-cols-3 gap-2.5 mb-4 max-w-md">
          {(['gp', 'sp', 'cp'] as const).map((k) => (
            <label key={k} className="ui text-xs">{tl({ lt: CURRENCY[k].plural, en: CURRENCY[k].en })}
              <input type="number" min={0} className="field mt-1 num" value={draft.coins[k]} onChange={(e) => update({ coins: { ...draft.coins, [k]: Math.max(0, Number(e.target.value) || 0) } })} />
            </label>
          ))}
        </div>
        {draft.inventory.length === 0 ? <p className="italic text-bark text-sm">Inventorius tuščias — paspauskite „Sudėti į inventorių“ aukščiau arba apsipirkite turguje.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-bark ui border-b border-ink-line/25"><th className="py-1.5 pr-2">Daiktas</th><th className="py-1.5 px-2">Kiekis</th><th className="py-1.5 px-2">Užsidėta</th><th className="py-1.5" /></tr></thead>
              <tbody>
                {draft.inventory.map((e) => {
                  const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
                  const equippable = !!(item?.weapon || item?.armor);
                  return (
                    <tr key={e.uid} className="border-t border-ink-line/15">
                      <td className="py-2 pr-2">{e.name ?? (item ? itemName(item) : '?')}{item?.contents && <div className="text-xs text-bark mt-0.5">{item.contents}</div>}</td>
                      <td className="py-1.5 px-2"><input type="number" min={1} className="field !w-16 !min-h-[2.25rem] !py-1 num text-center" value={e.qty} aria-label="Kiekis" onChange={(ev) => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, qty: Math.max(1, Number(ev.target.value) || 1) } : x)) })} /></td>
                      <td className="py-1.5 px-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {equippable && <input type="checkbox" checked={e.equipped} aria-label="Užsidėta" onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, equipped: !x.equipped } : x)) })} />}
                          {item?.weapon?.versatile && e.equipped && (
                            <label className="ui text-xs inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={!!e.twoHanded} onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, twoHanded: !x.twoHanded } : x)) })} /> abiem rankom</label>
                          )}
                        </div>
                      </td>
                      <td className="text-right py-1.5"><button type="button" className="btn btn-ghost icon-btn !min-w-[2.25rem] !min-h-[2.25rem] text-crimson" aria-label="Pašalinti" onClick={() => update({ inventory: draft.inventory.filter((x) => x.uid !== e.uid) })}>✕</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Kovos rodikliai">
        <div className="flex flex-wrap gap-4 ui text-sm mb-3 num">
          <span>Šarvų klasė: <b>{d.ac}</b> <span className="text-bark text-xs">({d.acSource})</span></span>
          <span>Greitis: <b>{d.speed} pėd.</b></span>
          {d.stealthDisadvantage && <span className="pill pill-crimson">Sėlinimas su nepalankumu</span>}
          <span>Nešama: <b>{d.carry.weight} / {d.carry.capacity} sv.</b></span>
        </div>
        {d.attacks.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-bark ui border-b border-ink-line/25"><th className="py-1.5 pr-2">Ginklas</th><th className="py-1.5 px-2">Ataka</th><th className="py-1.5 px-2">Žala</th><th className="py-1.5 pl-2">Nuotolis</th></tr></thead>
              <tbody>{d.attacks.map((a, i) => <tr key={i} className="border-t border-ink-line/15"><td className="py-1.5 pr-2">{a.name}{!a.proficient && <span className="pill pill-crimson ml-1">neįgudęs</span>}</td><td className="py-1.5 px-2 num font-semibold">{fmt(a.bonus)}</td><td className="py-1.5 px-2 num">{a.damage} {a.type}</td><td className="py-1.5 pl-2 num">{a.range ?? '5 pėd.'}</td></tr>)}</tbody>
            </table>
          </div>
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
