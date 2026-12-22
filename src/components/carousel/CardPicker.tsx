import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { GameCard, Icon, type CardTier } from '../ui';
import { t as tr } from '../../i18n';

interface Props<T> {
  items: T[];
  getId: (item: T) => string;
  selectedId: string;
  onSelect: (id: string) => void;
  /** Render the card content. Use `titleTrigger` inside a heading for the accessible stretched select button. */
  renderCard: (item: T, selected: boolean, titleTrigger: ReactNode) => ReactNode;
  getTitle: (item: T) => string;
  getTier?: (item: T) => CardTier | undefined;
  /** Optional secondary control (e.g. InfoPopover) rendered as a sibling above the card trigger — zero nested interactive elements. */
  renderAction?: (item: T) => ReactNode;
  searchFields?: (item: T) => (string | undefined | null)[];
  searchPlaceholder?: string;
  label: string;
  emptyText?: string;
}

/**
 * Accessible card selection with carousel and grid modes.
 * Uses the stretched-button card pattern (real <button aria-pressed> inside the card heading + sibling action slot)
 * so there are zero nested interactive controls while keeping the entire card clickable.
 */
export function CardPicker<T>({
  items,
  getId,
  selectedId,
  onSelect,
  renderCard,
  getTitle,
  getTier,
  renderAction,
  searchFields,
  searchPlaceholder = tr('Paieška…', 'Search…'),
  label,
  emptyText = tr('Nieko nerasta.', 'Nothing found.'),
}: Props<T>) {
  const layout = useStore((s) => s.layout);
  const setLayout = useStore((s) => s.setLayout);
  const searchable = Boolean(searchFields);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => (searchFields ? searchBy(items, query, searchFields) : items), [items, query, searchFields]);
  const selectedIndex = filtered.findIndex((x) => getId(x) === selectedId);
  const selectedItem = selectedIndex >= 0 ? filtered[selectedIndex] : undefined;
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState('');

  const nearest = () => {
    const t = track.current;
    if (!t) return 0;
    const center = t.scrollLeft + t.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    [...t.children].forEach((el, i) => {
      const e = el as HTMLElement;
      const d = Math.abs(e.offsetLeft + e.offsetWidth / 2 - center);
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  };

  const scrollToIndex = (i: number) => {
    const t = track.current;
    const el = t?.children[i] as HTMLElement | undefined;
    if (!t || !el) return;
    t.scrollBy({ left: el.offsetLeft + el.offsetWidth / 2 - (t.scrollLeft + t.clientWidth / 2) });
  };

  // Bring the selected card into view when switching to carousel or filtering.
  useEffect(() => {
    if (layout !== 'carousel') return;
    const i = filtered.findIndex((x) => getId(x) === selectedId);
    if (i >= 0) {
      setCurrent(i);
      requestAnimationFrame(() => scrollToIndex(i));
    } else {
      setCurrent(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, query]);

  useEffect(() => {
    const t = track.current;
    if (!t || layout !== 'carousel') return;
    let timer = 0;
    const settle = () => {
      const i = nearest();
      setCurrent((prev) => {
        if (prev !== i) setStatus(tr(`${i + 1} iš ${filtered.length}`, `${i + 1} of ${filtered.length}`));
        return i;
      });
    };
    const onScroll = () => {
      if ('onscrollend' in globalThis) return;
      clearTimeout(timer);
      timer = globalThis.setTimeout(settle, 120) as unknown as number;
    };
    t.addEventListener('scrollend', settle);
    t.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      t.removeEventListener('scrollend', settle);
      t.removeEventListener('scroll', onScroll);
    };
  }, [layout, filtered.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== track.current) return; // never hijack keys from nested controls
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollToIndex(Math.min(filtered.length - 1, nearest() + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToIndex(Math.max(0, nearest() - 1)); }
  };

  const card = (item: T, i: number) => {
    const id = getId(item);
    const selected = id === selectedId;
    const title = getTitle(item);
    const action = renderAction?.(item);
    const titleTrigger = (
      <button
        type="button"
        className="card-select-btn"
        aria-pressed={selected}
        onClick={() => onSelect(id)}
      >
        {title}
      </button>
    );
    return (
      <div key={id} role="group" aria-roledescription={tr('kortelė', 'card')} aria-label={`${tr(`${i + 1} iš ${filtered.length}`, `${i + 1} of ${filtered.length}`)}: ${title}`} className="h-full">
        <GameCard tier={getTier?.(item)} selected={selected} className="h-full">
          {action && <div className="card-action-slot absolute top-3 right-3 flex items-center gap-1.5">{action}</div>}
          {renderCard(item, selected, titleTrigger)}
        </GameCard>
      </div>
    );
  };

  const viewToggle = (
    <div className="ml-auto seg-group" role="group" aria-label={tr('Rodymo būdas', 'View mode')}>
      <button type="button" className="btn btn-hud" aria-pressed={layout === 'carousel'} onClick={() => setLayout('carousel')}>
        <Icon name="carousel" size={16} /><span>{tr('Karuselė', 'Carousel')}</span>
      </button>
      <button type="button" className="btn btn-hud" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}>
        <Icon name="grid" size={16} /><span>{tr('Tinklelis', 'Grid')}</span>
      </button>
    </div>
  );

  const carouselNav = (compact: boolean) => (
    <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label={tr('Karuselės naršymas', 'Carousel navigation')}>
      <button
        type="button"
        className={`btn btn-hud icon-btn ${compact ? 'picker-nav-btn' : ''}`}
        disabled={current <= 0}
        onClick={() => scrollToIndex(Math.max(0, nearest() - 1))}
        aria-label={tr('Ankstesnė kortelė', 'Previous card')}
      >
        <Icon name="left" size={compact ? 16 : 18} />
      </button>
      <span className="ui text-xs text-linen num min-w-[3.25rem] text-center">{Math.min(current + 1, filtered.length)} / {filtered.length}</span>
      <button
        type="button"
        className={`btn btn-hud icon-btn ${compact ? 'picker-nav-btn' : ''}`}
        disabled={current >= filtered.length - 1}
        onClick={() => scrollToIndex(Math.min(filtered.length - 1, nearest() + 1))}
        aria-label={tr('Kita kortelė', 'Next card')}
      >
        <Icon name="right" size={compact ? 16 : 18} />
      </button>
    </div>
  );

  return (
    <section aria-roledescription={layout === 'carousel' ? 'carousel' : undefined} aria-label={label} className="relative">
      {searchable ? (
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <div className="search-wrap flex-1 min-w-[14rem] max-w-sm">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="search"
              className="field !bg-parchment"
              placeholder={searchPlaceholder}
              aria-label={`${tr('Ieškoti', 'Search')}: ${label}`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button type="button" className="search-clear" aria-label={tr('Išvalyti paiešką', 'Clear search')} onClick={() => setQuery('')}>
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
          <div className="ui text-sm text-linen/85 num" aria-live="polite">{filtered.length} / {items.length}</div>
          {viewToggle}
        </div>
      ) : (
        <div className={`hud-panel picker-bar ${layout === 'carousel' ? 'mb-1' : 'mb-2'}`}>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="hud-title">{label}</span>
            <span className="picker-count num">{items.length}</span>
            {selectedItem && (
              layout === 'carousel' ? (
                <button
                  type="button"
                  className="picker-selected"
                  onClick={() => scrollToIndex(selectedIndex)}
                  title={tr('Pereiti prie pasirinktos kortelės', 'Jump to selected card')}
                >
                  ✓ {getTitle(selectedItem)}
                </button>
              ) : (
                <span className="picker-selected">✓ {getTitle(selectedItem)}</span>
              )
            )}
            {layout === 'carousel' && filtered.length > 0 && (
              <span className="picker-hint ui text-xs text-scroll">· {tr('Slinkite arba naudokite rodykles', 'Scroll or use the arrows')}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 w-full sm:w-auto sm:ml-auto">
            {layout === 'carousel' && filtered.length > 0 && carouselNav(true)}
            {viewToggle}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="hud-panel p-6 text-center space-y-2">
          <p className="text-linen/90 italic">{emptyText}</p>
          {searchable && query && (
            <button type="button" className="btn btn-hud" onClick={() => setQuery('')}>{tr('Išvalyti paiešką', 'Clear search')}</button>
          )}
        </div>
      )}

      {layout === 'carousel' && filtered.length > 0 ? (
        <>
          {searchable && (
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="ui text-xs text-scroll">{tr('Slinkite arba naudokite rodykles', 'Scroll or use the arrows')}</span>
              {carouselNav(false)}
            </div>
          )}
          <div ref={track} className="carousel-track" tabIndex={0} role="group" aria-label={`${label} — ${tr('kortelės', 'cards')}`} onKeyDown={onKeyDown}>
            {filtered.map(card)}
          </div>
          <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
        </>
      ) : filtered.length > 0 ? (
        <div className="grid gap-4 py-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(18rem, 1fr))' }}>
          {filtered.map(card)}
        </div>
      ) : null}
    </section>
  );
}
