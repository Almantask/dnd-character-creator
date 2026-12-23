/** Moss, fallen leaves and oak boughs + per-step tint. Purely decorative; the art lives in tokens.css. */
export function WorldBackdrop({ world }: { world: string }) {
  return (
    <div className="world" data-world={world} aria-hidden="true">
      <div className="world-art" />
      <div className="world-tint" />
      <div className="world-oak" />
      <div className="world-oak is-left" />
    </div>
  );
}
