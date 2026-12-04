import grove from '../../assets/world/grove.jpg';

/** Blurred 1398 grove art + per-step tint. Purely decorative. */
export function WorldBackdrop({ world }: { world: string }) {
  return (
    <div className="world" data-world={world} aria-hidden="true">
      <div className="world-art" style={{ '--world-art': `url(${grove})` } as React.CSSProperties} />
      <div className="world-tint" />
    </div>
  );
}
