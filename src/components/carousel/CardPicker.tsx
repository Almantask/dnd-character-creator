import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';

interface Props<T> {
  items: T[];
  getId: (item: T) => string;
  selectedId: string;
  onSelect: (id: string) => void;
  renderCard: (item: T, selected: boolean) => ReactNode;
  searchFields: (item: T) => (string | undefined | null)[];
  label: string;
  emptyText?: string;
}

/**
 * Card selection with DnD-Cauldron-style carousel and a one-click grid toggle.
 * Carousel follows modern-web-guidance `carousel`: native scroll-snap track, real <button> controls,
 * polite status after scrolling settles, no fixed-width scrolling.
 */
export function CardPicker<T>({ items, getId, selectedId, onSelect, renderCard, searchFields, label, emptyText = 'Nieko nerasta.' }: Props<T>) {
  const layout = useStore((s) => s.layout);
  const setLayout = useStore((s) => s.setLayout);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => searchBy(items, query, searchFields), [items, query, searchFields]);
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
    if (i >= 0) requestAnimationFrame(() => scrollToIndex(i));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, query]);

  useEffect(() => {
    const t = track.current;
    if (!t || layout !== 'carousel') return;
    let timer = 0;
    const settle = () => {
      const i = nearest();
      setCurrent((prev) => {
        if (prev !== i) setStatus(`${i + 1} iš ${filtered.length}`);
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
    return (
      <div key={id} role="group" aria-roledescription="kortelė" aria-label={`${i + 1} iš ${filtered.length}`} className="h-full">
        <div
          role="button"
          tabIndex={0}
          aria-pressed={selected}
          onClick={() => onSelect(id)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); onSelect(id); }
          }}
          className={`ink-card h-full cursor-pointer transition-transform hover:-translate-y-0.5 ${selected ? 'is-selected' : ''}`}
        >
          {renderCard(item, selected)}
        </div>
      </div>
    );
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} className="relative">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <input
          type="search"
          className="field max-w-xs !bg-parchment"
          placeholder="Paieška LT / EN (pvz. zemyna, fireball)…"
          aria-label={`Ieškoti: ${label}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="ui text-sm text-linen/80" aria-live="polite">{filtered.length} / {items.length}</div>
        <div className="ml-auto flex gap-1" role="group" aria-label="Rodymo būdas">
          <button type="button" className="btn btn-dark" aria-pressed={layout === 'carousel'} onClick={() => setLayout('carousel')}>Karuselė</button>
          <button type="button" className="btn btn-dark" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}>Tinklelis (Grid)</button>
        </div>
      </div>

      {filtered.length === 0 && <p className="text-linen/80 italic py-6">{emptyText}</p>}

      {layout === 'carousel' && filtered.length > 0 ? (
        <>
          <div className="flex gap-2 justify-end">
            <button type="button" className="btn btn-dark" disabled={current <= 0} onClick={() => scrollToIndex(Math.max(0, nearest() - 1))} aria-label="Ankstesnė kortelė">←</button>
            <button type="button" className="btn btn-dark" disabled={current >= filtered.length - 1} onClick={() => scrollToIndex(Math.min(filtered.length - 1, nearest() + 1))} aria-label="Kita kortelė">→</button>
          </div>
          <div ref={track} className="carousel-track" tabIndex={0} role="group" aria-label={`${label} — kortelės`} onKeyDown={onKeyDown}>
            {filtered.map(card)}
          </div>
          <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
        </>
      ) : (
        <div className="grid gap-4 py-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))' }}>
          {filtered.map(card)}
        </div>
      )}
    </section>
  );
}
