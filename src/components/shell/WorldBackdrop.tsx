import grove from '../../assets/world/grove.jpg';
import { useStore } from '../../store/characterStore';

// Fixed, deterministic ember layout (no per-render randomness).
const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  x: `${(i * 37 + 11) % 100}%`,
  s: `${2 + (i % 3)}px`,
  d: `${14 + ((i * 7) % 10)}s`,
  delay: `${-((i * 5) % 17)}s`,
  drift: `${((i % 5) - 2) * 14}px`,
}));

/** Blurred 1398 grove art + per-step tint + rising embers. Purely decorative. */
export function WorldBackdrop({ world }: { world: string }) {
  const effects = useStore((s) => s.effects);
  return (
    <div className="world" data-world={world} data-effects={effects ? 'on' : 'off'} aria-hidden="true">
      <div className="world-art" style={{ '--world-art': `url(${grove})` } as React.CSSProperties} />
      <div className="world-tint" />
      {effects && (
        <div className="world-embers">
          {EMBERS.map((e, i) => (
            <span key={i} className="ember" style={{ '--x': e.x, '--s': e.s, '--d': e.d, '--delay': e.delay, '--drift': e.drift } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
