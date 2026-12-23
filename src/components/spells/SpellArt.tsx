/** One painted emblem per spell, keyed by spell id. Kept apart from `ui/art` because there are 252 of them. */
const FILES = import.meta.glob<string>('../../assets/zolynas/spell/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });

export function SpellArt({ id, className = '' }: { id: string; className?: string }) {
  const src = FILES[`../../assets/zolynas/spell/${id}.webp`];
  if (!src) return null;
  return <img src={src} alt="" width={160} height={160} loading="lazy" decoding="async" className={`art ${className}`} />;
}
