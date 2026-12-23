import type { Item } from '../../data/types';

/**
 * Hand-drawn "Žynio žolynas" illustrations, one webp per id.
 * `no-inline` keeps the smallest files out of the JS bundle, so each picture loads only when it is shown.
 */
const FILES = import.meta.glob<string>(['../../assets/zolynas/*/*.webp', '!../../assets/zolynas/spell/*.webp'], {
  eager: true, query: '?url&no-inline', import: 'default',
});

type ArtKind = 'race' | 'class' | 'background' | 'deity' | 'alignment' | 'quiz' | 'ability' | 'item' | 'story' | 'school' | 'step';

/** Windows reserves the name CON, so git cannot store `con.webp` there: Constitution and conjuration use `con_`. */
const artUrl = (kind: ArtKind, id: string): string | undefined => FILES[`../../assets/zolynas/${kind}/${id === 'con' ? 'con_' : id}.webp`];

/** Decorative picture (the text beside it always says the same). Falls back to `fallback`, then to nothing. */
export function Art({ kind, id, fallback, className = '' }: { kind: ArtKind; id: string; fallback?: string; className?: string }) {
  const src = artUrl(kind, id) ?? (fallback ? artUrl(kind, fallback) : undefined);
  if (!src) return null;
  return <img src={src} alt="" width={440} height={440} loading="lazy" decoding="async" className={`art ${className}`} />;
}

/**
 * Wide landscape at a step title: beside it, or as a centred band below when the title row already holds controls.
 * It is the first large picture on the page, so it is never lazy.
 */
export function Scene({ id, frieze = false }: { id: string; frieze?: boolean }) {
  const src = artUrl('step', id);
  if (!src) return null;
  return <img src={src} alt="" width={1000} height={236} fetchPriority="high" className={`art art-scene ${frieze ? 'is-frieze' : ''}`} />;
}

/** Picture for an inventory or market row, by what the item is used for. */
export function ItemArt({ item }: { item?: Item }) {
  const id = item?.armor?.category === 'shield' ? 'shield' : item?.weapon?.ranged && item.kind === 'weapon' ? 'ranged' : item?.kind;
  return <Art kind="item" id={id ?? 'gear'} className="art-row" />;
}
