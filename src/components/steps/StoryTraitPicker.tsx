import { useState } from 'react';
import {
  TRAIT_LIMIT,
  parseStoryTraits,
  pickRandomTraits,
  serializeStoryTraits,
  type ParsedStoryTrait,
  type StoryTraitOption,
  type TraitCategoryDef,
  type TraitKind,
} from '../../data/storyTraits';
import { t, tl } from '../../i18n';
import { useStore } from '../../store/characterStore';
import { Icon } from '../ui';

interface StoryTraitPickerProps {
  kind: TraitKind;
  options: StoryTraitOption[];
  categories: TraitCategoryDef[];
  value: string;
  onChange: (next: string) => void;
}

export function StoryTraitPicker({ kind, options, categories, value, onChange }: StoryTraitPickerProps) {
  const lang = useStore((s) => s.lang);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expanded, setExpanded] = useState(true);
  const [customOpen, setCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState('');

  const entries = parseStoryTraits(value, options);
  const selectedIds = new Set(entries.map((e) => e.option?.id).filter((id): id is string => !!id));
  const full = entries.length >= TRAIT_LIMIT;

  const commit = (next: ParsedStoryTrait[]) => onChange(serializeStoryTraits(next, lang));

  const togglePreset = (opt: StoryTraitOption) => {
    const idx = entries.findIndex((e) => e.option?.id === opt.id);
    if (idx >= 0) {
      commit(entries.filter((_, i) => i !== idx));
      return;
    }
    if (full) return;
    commit([...entries, { kind: 'preset', option: opt, raw: tl(opt.text, lang) }]);
  };

  const removeAt = (idx: number) => commit(entries.filter((_, i) => i !== idx));

  const rollRandom = () => {
    const picked = pickRandomTraits(options, TRAIT_LIMIT, [...selectedIds]);
    commit(picked.map((option) => ({ kind: 'preset', option, raw: tl(option.text, lang) })));
  };

  const addCustom = () => {
    const clean = customDraft.trim().replace(/;+/g, ',');
    if (!clean || full) return;
    commit([...entries, { kind: 'custom', raw: clean }]);
    setCustomDraft('');
    setCustomOpen(false);
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.label]));
  const visibleOptions = activeCategory === 'all' ? options : options.filter((o) => o.category === activeCategory);
  const isQuirk = kind === 'quirk';

  const slotLabel = (slotIndex: number) =>
    isQuirk
      ? t(`${slotIndex + 1}-oji keistenybė`, `Quirk ${slotIndex + 1}`)
      : t(`${slotIndex + 1}-oji stiprybė`, `Strength ${slotIndex + 1}`);

  const customTag = isQuirk ? t('Sava keistenybė', 'Custom quirk') : t('Sava stiprybė', 'Custom strength');

  // Render at least 2 slots; if an imported character somehow has >2 entries, show all of them so nothing is lost.
  const slotCount = Math.max(TRAIT_LIMIT, entries.length);

  return (
    <div className="space-y-3.5" data-trait-kind={kind}>
      {/* ---------- Selected 2-slot showcase ---------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-label={isQuirk ? t('Pasirinktos keistenybės', 'Chosen quirks') : t('Pasirinktos stiprybės', 'Chosen strengths')}>
        {Array.from({ length: slotCount }, (_, slotIdx) => {
          const entry = entries[slotIdx];
          if (!entry) {
            return (
              <div key={`empty-${slotIdx}`} className="trait-slot is-empty">
                <span className="trait-slot-num num" aria-hidden="true">{slotIdx + 1}</span>
                <div className="min-w-0">
                  <div className="ui text-xs font-semibold text-bark">{slotLabel(slotIdx)}</div>
                  <div className="text-xs text-bark/80 italic">
                    {t('Pasirinkite iš 20 variantų žemiau arba įrašykite savo…', 'Pick from the 20 options below or write your own…')}
                  </div>
                </div>
              </div>
            );
          }

          const title = entry.option ? tl(entry.option.title, lang) : customTag;
          const desc = entry.option ? tl(entry.option.text, lang) : entry.raw;

          return (
            <div key={`filled-${slotIdx}-${entry.option?.id ?? entry.raw}`} className="trait-slot is-filled" data-tone={kind}>
              <span className="trait-slot-num num" aria-hidden="true">{slotIdx + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm leading-snug text-ink">{title}</span>
                  <button
                    type="button"
                    className="trait-slot-remove"
                    onClick={() => removeAt(slotIdx)}
                    aria-label={`${t('Pašalinti', 'Remove')}: ${title}`}
                    title={t('Pašalinti', 'Remove')}
                  >
                    <Icon name="close" size={14} strokeWidth={2.2} />
                  </button>
                </div>
                <p className="text-sm text-bark leading-snug mt-0.5">{desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- Filter bar + actions ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-ink-line/15">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('Kategorijų filtras', 'Category filter')}>
          <button
            type="button"
            className="chip !text-xs !min-h-[2rem] !px-3"
            aria-pressed={activeCategory === 'all'}
            onClick={() => { setActiveCategory('all'); setExpanded(true); }}
          >
            {t('Visos', 'All')} <span className="num opacity-75">({options.length})</span>
          </button>
          {categories.map((cat) => {
            const catOpts = options.filter((o) => o.category === cat.id);
            const pickedInCat = catOpts.filter((o) => selectedIds.has(o.id)).length;
            return (
              <button
                key={cat.id}
                type="button"
                className="chip !text-xs !min-h-[2rem] !px-3"
                aria-pressed={activeCategory === cat.id}
                onClick={() => { setActiveCategory(cat.id); setExpanded(true); }}
              >
                {tl(cat.label, lang)}
                <span className="num opacity-75">({catOpts.length})</span>
                {pickedInCat > 0 && <span className="trait-cat-dot num" aria-hidden="true">✓{pickedInCat}</span>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="btn btn-dark !min-h-[2rem] !py-1 !px-3 !text-xs"
            onClick={rollRandom}
            title={t('Parinkti 2 atsitiktinius variantus', 'Pick 2 random options')}
          >
            🎲 {t('Atsitiktinės 2', 'Random 2')}
          </button>
          <button
            type="button"
            className="btn btn-ghost !min-h-[2rem] !py-1 !px-3 !text-xs"
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((v) => !v)}
          >
            ✎ {t('Sava', 'Custom')}
          </button>
          <button
            type="button"
            className="btn btn-ghost !min-h-[2rem] !py-1 !px-2.5 !text-xs"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <Icon name={expanded ? 'up' : 'down'} size={14} />
            {expanded ? t('Slėpti', 'Hide') : t('Rodyti 20', 'Show 20')}
          </button>
        </div>
      </div>

      {/* ---------- Optional custom trait input ---------- */}
      {customOpen && (
        <div className="inset-scroll p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label">
              {isQuirk ? t('Įrašykite savo keistenybę', 'Write your own quirk') : t('Įrašykite savo stiprybę', 'Write your own strength')}
            </span>
            {full && (
              <span className="ui text-xs text-crimson font-medium">
                {t('Jau pasirinkti 2 variantai — pirmiausia pašalinkite vieną viršuje.', '2 options already selected — remove one above first.')}
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              className="field !min-h-[2.35rem] !text-sm flex-1"
              value={customDraft}
              disabled={full}
              onChange={(e) => setCustomDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
              placeholder={isQuirk
                ? t('pvz. Visada palieka duris šiek tiek praviras…', 'e.g. Always leaves doors slightly ajar…')
                : t('pvz. Moka uždegti ugnį net šlapiausiame miške…', 'e.g. Can light a fire even in a soaked forest…')}
            />
            <button
              type="button"
              className="btn btn-primary !min-h-[2.35rem] !py-1 !px-4 !text-xs shrink-0"
              disabled={full || !customDraft.trim()}
              onClick={addCustom}
            >
              + {t('Pridėti', 'Add')}
            </button>
          </div>
        </div>
      )}

      {/* ---------- 20-option selectable grid ---------- */}
      {expanded && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          role="group"
          aria-label={isQuirk ? t('20 keistenybių sąrašas', 'List of 20 quirks') : t('20 stiprybių sąrašas', 'List of 20 strengths')}
        >
          {visibleOptions.map((opt) => {
            const globalNumber = options.indexOf(opt) + 1;
            const pickedSlot = entries.findIndex((e) => e.option?.id === opt.id);
            const isSelected = pickedSlot >= 0;
            const blocked = !isSelected && full;
            const catLabel = categoryMap.get(opt.category);

            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                disabled={blocked}
                data-tone={kind}
                onClick={() => togglePreset(opt)}
                className="trait-card"
              >
                <span className="trait-card-num num" aria-hidden="true">
                  {isSelected ? <Icon name="check" size={14} strokeWidth={2.6} /> : String(globalNumber).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[0.94rem] leading-snug text-ink">{tl(opt.title, lang)}</span>
                    <span className="trait-card-tag shrink-0">
                      {isSelected ? `#${pickedSlot + 1}` : catLabel ? tl(catLabel, lang) : ''}
                    </span>
                  </div>
                  <p className="text-[0.84rem] text-bark leading-snug mt-0.5">{tl(opt.text, lang)}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
