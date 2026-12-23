import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { BACKGROUND_BY_ID } from '../../data/backgrounds';
import { CLASS_BY_ID } from '../../data/classes';
import { costInCp, ITEM_BY_ID, ITEMS, itemLabel, MARTIAL_MELEE, MARTIAL_WEAPONS, SIMPLE_MELEE, SIMPLE_WEAPONS } from '../../data/equipment';
import type { Item } from '../../data/types';
import { CURRENCY } from '../../data/zemaiciai-1398';
import { damageTypeLabel, fmt } from '../../engine/calculator';
import { buildStartingInventory, uid } from '../../engine/character';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { Icon, InfoPopover, ItemArt, Panel, StepHeading, coinShort } from '../ui';
import { StepGuide, useDerived } from './shared';
import { weaponCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';
import { fmtNum, t, tl } from '../../i18n';

const ANY: Record<string, string[]> = {
  'any:simple': SIMPLE_WEAPONS, 'any:martial': MARTIAL_WEAPONS, 'any:simpleMelee': SIMPLE_MELEE, 'any:martialMelee': MARTIAL_MELEE,
};

/** Item name in the active language; LT prefers the 1398 campaign alias. */
export const itemName = (item: Item) => itemLabel(item);

export function coinsToText(c: { cp: number; sp: number; gp: number }) {
  return `${c.gp} ${coinShort('gp')} · ${c.sp} ${coinShort('sp')} · ${c.cp} ${coinShort('cp')}`;
}

function splitCp(total: number) {
  return { gp: Math.floor(total / 100), sp: Math.floor((total % 100) / 10), cp: total % 10 };
}

/** "Longsword — 1d8 slashing, versatile" so beginners can compare weapons in the kit dropdown. */
function weaponOption(item: Item): string {
  const w = item.weapon;
  if (!w) return itemName(item);
  const props = [w.properties.includes('two-handed') && t('dvirankis', 'two-handed'), w.properties.includes('finesse') && t('vikrus', 'finesse'), w.versatile && t(`universalus ${w.versatile}`, `versatile ${w.versatile}`), w.range && t(`${w.range} pėd.`, `${w.range} ft.`)].filter(Boolean);
  return `${itemName(item)} — ${w.damage} ${damageTypeLabel(w.damageType, true)}${props.length ? `, ${props.join(', ')}` : ''}`;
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
    flash(t(`Į inventorių įdėta daiktų: ${inv.length}, auksinų: ${gold}.`, `Added ${inv.length} items and ${gold} gp to your inventory.`));
  };
  const rollWealth = (average: boolean) => {
    if (!cls) return;
    const [n, sides] = cls.startingWealth.dice.split('d').map(Number);
    const sum = average ? n * ((sides + 1) / 2) : Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides)).reduce((a, b) => a + b, 0);
    const totalGp = Math.round(sum * cls.startingWealth.multiplier);
    update({ coins: splitCp(totalGp * 100), inventory: [] });
    flash(t(`Pradinis kapitalas: ${totalGp} auks.`, `Starting wealth: ${totalGp} gp.`));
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
      <StepHeading scene="equipment" title={t('8. Įranga ir monetos', '8. Equipment & Coins')} subtitle={t('Auksinai, grašiai ir denarai — Vytauto laikų pinigai', 'Gold, groats and deniers — the money of Vytautas’s time')}>
        <InfoPopover title={t('LDK pinigai ir 5e atitikmenys', 'Grand Duchy coins and their 5e equivalents')}>
          <p>{t('1 Auksinas = 10 Grašių = 100 Denarų.', '1 GP = 10 SP = 100 CP.')}</p>
          <p>{t('Denaras — kasdienė duona ar bokalas; Grašis — soti vakarienė; Auksinas — pirklių ir bajorų pinigas.', 'A denier (CP) buys daily bread or a mug of ale; a groat (SP) a hearty supper; gold (GP) is the coin of merchants and nobles.')}</p>
        </InfoPopover>
      </StepHeading>

      <StepGuide
        character={t(
          'Parodo, ką tavo veikėjas iš tiesų nešiojasi 1398 m. keliuose — nuo bajoro šarvų ir kalavijo iki šaulio lanko, įrankių ir kišenėje žvangančių auksinių, grašių bei denarų.',
          'Grounds what your hero visibly carries on 1398 roads — from noble armor and blade to a tracker’s bow, tools, and the gold, groats, and deniers in their purse.',
        )}
        gameplay={t(
          'Užsidėti šarvai ir skydas tiesiogiai skaičiuoja Šarvų klasę (ir galimą nepalankumą Sėlinimui), o ginklai sukuria tikslias atakos bei žalos eilutes. Nepamiršk spustelėti „Sudėti į inventorių“, kad daiktai patektų į lapą.',
          'Equipped armor and shields directly calculate your Armor Class (and any Stealth disadvantage), while weapons populate your attack and damage rows. Remember to click “Add to inventory” so your kit enters your sheet.',
        )}
      />

      <div className="seg-group" role="group" aria-label={t('Įrangos gavimo būdas', 'How to get equipment')}>
        <button type="button" className="btn btn-hud" aria-pressed={draft.equipmentMode === 'bundle'} onClick={() => update({ equipmentMode: 'bundle' })}>{t('Pradinė įranga (a)/(b)', 'Starting equipment (a)/(b)')}</button>
        <button type="button" className="btn btn-hud" aria-pressed={draft.equipmentMode === 'wealth'} onClick={() => update({ equipmentMode: 'wealth' })}>{t('Pradiniai auksinai', 'Starting gold')}</button>
      </div>

      {notice && (
        <div role="status" aria-live="polite" className="hud-panel px-4 py-2.5 inline-flex items-center gap-2 ui text-sm text-moss font-semibold">
          <Icon name="check" size={16} /><span>{notice}</span>
        </div>
      )}

      {draft.equipmentMode === 'bundle' && cls && (
        <Panel title={`${tl(cls.name)}: ${t('pradinė įranga', 'starting equipment')}`}>
          <div className="space-y-3">
            {cls.startingEquipment.choices.map((group, gi) => (
              <fieldset key={gi} className="inset-scroll p-3 space-y-1.5">
                <legend className="label px-1">{t('Pasirinkimas', 'Choice')} {gi + 1}</legend>
                {group.map((opt, oi) => (
                  <label key={oi} className="flex items-start gap-2.5 py-1 cursor-pointer">
                    <input type="radio" className="mt-1" name={`g${gi}`} value={String(oi)} checked={(draft.equipmentChoices[`g${gi}`] ?? 0) === oi} onChange={() => update({ equipmentChoices: { ...draft.equipmentChoices, [`g${gi}`]: oi } })} />
                    <span className="min-w-0 flex-1">({String.fromCharCode(97 + oi)}) {opt.label}
                      {(draft.equipmentChoices[`g${gi}`] ?? 0) === oi && opt.items.map((it, ii) => it.id.startsWith('any:') && (
                        <select key={ii} className="field !w-full sm:!w-60 sm:ml-2 mt-1 sm:mt-0" value={draft.choices[`equip:${gi}:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:${gi}:${ii}`, [e.target.value])} aria-label={t('Pasirinkite ginklą', 'Choose a weapon')}>
                          <option value="">— {t('pasirinkite ginklą', 'choose a weapon')} —</option>
                          {ANY[it.id].map((id) => <option key={id} value={id}>{weaponOption(ITEM_BY_ID[id])}</option>)}
                        </select>
                      ))}
                    </span>
                  </label>
                ))}
              </fieldset>
            ))}
            {cls.startingEquipment.fixed.length > 0 && (
              <p className="text-sm"><span className="label">{t('Taip pat', 'Also')}:</span> {cls.startingEquipment.fixed.map((it, ii) => it.id.startsWith('any:') ? (
                <select key={ii} className="field !w-56 mx-1" value={draft.choices[`equip:fixed:${ii}`]?.[0] ?? ''} onChange={(e) => setChoice(`equip:fixed:${ii}`, [e.target.value])} aria-label={t('Pasirinkite ginklą', 'Choose a weapon')}>
                  <option value="">— {t('ginklas', 'weapon')} —</option>
                  {ANY[it.id].map((id) => <option key={id} value={id}>{weaponOption(ITEM_BY_ID[id])}</option>)}
                </select>
              ) : `${it.qty ? `${it.qty}× ` : ''}${itemName(ITEM_BY_ID[it.id])}`).reduce<ReactNode[]>((acc, x, i) => (i ? [...acc, ', ', x] : [x]), [])}</p>
            )}
            {bg && <p className="text-sm"><span className="label">{t('Kilmės rinkinys', 'Background kit')} ({tl(bg.name)}):</span> {bg.equipment.map((e) => e.label ?? (ITEM_BY_ID[e.id] ? itemName(ITEM_BY_ID[e.id]) : e.id)).join(', ')} + {bg.gold} {coinShort('gp')}</p>}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" className={`btn btn-primary ${draft.inventory.length === 0 ? 'ring-3 ring-wax ring-offset-2 ring-offset-linen' : ''}`} onClick={applyBundle}>
                <Icon name="check" size={18} /> {draft.inventory.length === 0 ? t('Sudėti į inventorių', 'Add to inventory') : t('Sudėti iš naujo (pakeis inventorių)', 'Add again (replaces inventory)')}
              </button>
              {draft.inventory.length === 0 && <span className="text-sm font-semibold text-crimson">{t('← Paspauskite, kad pasirinkti daiktai atsirastų inventoriuje.', '← Press to put the chosen items into your inventory.')}</span>}
            </div>
          </div>
        </Panel>
      )}

      {draft.equipmentMode === 'wealth' && cls && (
        <Panel title={t('Pradiniai auksinai ir turgus', 'Starting gold and market')}>
          <p className="mb-3 text-sm">{tl(cls.name)}: <b className="num">{cls.startingWealth.dice} × {cls.startingWealth.multiplier}</b> {t('auksinų', 'gp')}.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            <button type="button" className="btn btn-primary" onClick={() => rollWealth(false)}>🎲 {t('Mesti', 'Roll')}</button>
            <button type="button" className="btn btn-dark" onClick={() => rollWealth(true)}>{t('Vidurkis', 'Average')}</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="search-wrap flex-1 min-w-[13rem] max-w-xs">
              <Icon name="search" size={16} className="search-icon" />
              <input type="search" className="field" placeholder={t('Ieškoti prekės…', 'Search items…')} value={shopQuery} onChange={(e) => setShopQuery(e.target.value)} aria-label={t('Ieškoti prekės', 'Search items')} />
              {shopQuery && (
                <button type="button" className="search-clear" aria-label={t('Išvalyti paiešką', 'Clear search')} onClick={() => setShopQuery('')}>
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('Prekių kategorija', 'Item category')}>
              {([['all', t('Visi', 'All')], ['weapon', t('Ginklai', 'Weapons')], ['armor', t('Šarvai', 'Armor')], ['gear', t('Įranga', 'Gear')]] as const).map(([cat, label]) => (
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
                      <td className="py-1 pr-1 sm:pr-2"><span className="flex flex-col sm:flex-row sm:items-center sm:gap-2"><ItemArt item={i} />{itemName(i)}</span></td>
                      <td className="ui num whitespace-nowrap px-1 sm:px-2">{i.cost.amount} {coinShort(i.cost.unit)}</td>
                      <td className="text-right py-1"><button type="button" className="btn btn-dark !min-h-[2.25rem] !py-1 !px-2.5 sm:!px-4" disabled={!affordable} onClick={() => buy(i)}>{t('Pirkti', 'Buy')}</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title={t('Inventorius', 'Inventory')} aside={<span className="ui font-bold num">{coinsToText(draft.coins)}</span>}>
        <div className="grid grid-cols-3 gap-2.5 mb-4 max-w-md">
          {(['gp', 'sp', 'cp'] as const).map((k) => (
            <label key={k} className="ui text-xs">{tl({ lt: CURRENCY[k].plural, en: CURRENCY[k].en })}
              <input type="number" min={0} className="field mt-1 num" value={draft.coins[k]} onChange={(e) => update({ coins: { ...draft.coins, [k]: Math.max(0, Number(e.target.value) || 0) } })} />
            </label>
          ))}
        </div>
        {draft.inventory.length === 0 ? <p className="italic text-bark text-sm">{t('Inventorius tuščias — paspauskite „Sudėti į inventorių“ aukščiau arba apsipirkite turguje.', 'Your inventory is empty — press “Add to inventory” above or shop at the market.')}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-bark ui border-b border-ink-line/25"><th className="py-1.5 pr-1 sm:pr-2">{t('Daiktas', 'Item')}</th><th className="py-1.5 px-1 sm:px-2">{t('Kiekis', 'Qty')}</th><th className="py-1.5 px-1 sm:px-2">{t('Užsidėta', 'Equipped')}</th><th className="py-1.5" /></tr></thead>
              <tbody>
                {draft.inventory.map((e) => {
                  const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
                  const equippable = !!(item?.weapon || item?.armor);
                  return (
                    <tr key={e.uid} className="border-t border-ink-line/15">
                      <td className="py-1 pr-1 sm:pr-2">
                        <span className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                          <ItemArt item={item} />
                          <span className="min-w-0">{e.name ?? (item ? itemName(item) : '?')}{item?.contents && <span className="block text-xs text-bark mt-0.5">{item.contents}</span>}</span>
                        </span>
                      </td>
                      <td className="py-1.5 px-1 sm:px-2"><input type="number" min={1} className="field !w-12 sm:!w-16 !px-1 !min-h-[2.25rem] !py-1 num text-center" value={e.qty} aria-label={t('Kiekis', 'Quantity')} onChange={(ev) => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, qty: Math.max(1, Number(ev.target.value) || 1) } : x)) })} /></td>
                      <td className="py-1.5 px-1 sm:px-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {equippable && <input type="checkbox" checked={e.equipped} aria-label={t('Užsidėta', 'Equipped')} onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, equipped: !x.equipped } : x)) })} />}
                          {item?.weapon?.versatile && e.equipped && (
                            <label className="ui text-xs inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={!!e.twoHanded} onChange={() => update({ inventory: draft.inventory.map((x) => (x.uid === e.uid ? { ...x, twoHanded: !x.twoHanded } : x)) })} /> {t('abiem rankom', 'two-handed')}</label>
                          )}
                        </div>
                      </td>
                      <td className="text-right py-1.5"><button type="button" className="btn btn-ghost icon-btn !min-w-[2.25rem] !min-h-[2.25rem] text-crimson" aria-label={t('Pašalinti', 'Remove')} onClick={() => update({ inventory: draft.inventory.filter((x) => x.uid !== e.uid) })}>✕</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title={t('Kovos rodikliai', 'Combat stats')}>
        <div className="flex flex-wrap gap-4 ui text-sm mb-3 num">
          <span>{t('Šarvų klasė', 'Armor Class')}: <b>{d.ac}</b> <span className="text-bark text-xs">({d.acSource})</span></span>
          <span>{t('Greitis', 'Speed')}: <b>{d.speed} {t('pėd.', 'ft.')}</b></span>
          {d.stealthDisadvantage && <span className="pill pill-crimson">{t('Sėlinimas su nepalankumu', 'Stealth disadvantage')}</span>}
          <span>{t('Nešama', 'Carried')}: <b>{fmtNum(d.carry.weight)} / {d.carry.capacity} {t('sv.', 'lb.')}</b></span>
        </div>
        {d.attacks.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-bark ui border-b border-ink-line/25"><th className="py-1.5 pr-2">{t('Ginklas', 'Weapon')}</th><th className="py-1.5 px-2">{t('Ataka', 'Attack')}</th><th className="py-1.5 px-2">{t('Žala', 'Damage')}</th><th className="py-1.5 pl-2">{t('Nuotolis', 'Range')}</th></tr></thead>
              <tbody>{d.attacks.map((a, i) => <tr key={i} className="border-t border-ink-line/15"><td className="py-1.5 pr-2">{a.name}{!a.proficient && <span className="pill pill-crimson ml-1">{t('neįgudęs', 'not proficient')}</span>}</td><td className="py-1.5 px-2 num font-semibold">{fmt(a.bonus)}</td><td className="py-1.5 px-2 num">{a.damage} {damageTypeLabel(a.type)}</td><td className="py-1.5 pl-2 num">{a.range ? `${a.range} ${t('pėd.', 'ft.')}` : t('5 pėd.', '5 ft.')}</td></tr>)}</tbody>
            </table>
          </div>
        )}
        <div className="label mt-3 mb-1">{t('Atakos — spustelėkite, kad matytumėte metimus', 'Attacks — click to see your rolls')}</div>
        <ul className="text-sm">
          {d.attacks.map((a, i) => {
            const item = ITEM_BY_ID[a.itemId];
            return item ? (
              <li key={`${a.itemId}-${i}`}>
                <AbilityRow title={a.name} source={weaponCard(item)} opts={{ weapon: item }} />
              </li>
            ) : null;
          })}
          <li><AbilityRow title={t('Smūgis be ginklo', 'Unarmed strike')} source={weaponCard('unarmed')} /></li>
        </ul>
        {d.warnings.map((w) => <p key={w} className="text-crimson text-sm mt-1">⚠ {w}</p>)}
      </Panel>
    </div>
  );
}
