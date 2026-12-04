import type { ReactNode } from 'react';

/** Four ornamental corner filigree brackets placed inside each parchment sheet page. */
export function PageCornerOrnaments() {
  const corners = ['tl', 'tr', 'bl', 'br'] as const;
  return (
    <div className="sheet-corners" aria-hidden="true">
      {corners.map((pos) => (
        <svg key={pos} className={`sheet-corner sheet-corner-${pos}`} viewBox="0 0 44 44" fill="none">
          <path d="M3 41V9C3 5.7 5.7 3 9 3H41" stroke="currentColor" strokeWidth="2.2" />
          <path d="M8 34V12C8 9.8 9.8 8 12 8H34" stroke="currentColor" strokeWidth="1" opacity="0.65" />
          <path d="M3 16L16 3" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <path d="M12 12L17 7L22 12L17 17Z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="17" cy="12" r="1.4" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

/** Classic D&D 5e tapered horizontal divider with central diamond. */
export function TaperedRule({ className = '' }: { className?: string }) {
  return (
    <div className={`sheet-taper-rule ${className}`} aria-hidden="true">
      <svg viewBox="0 0 300 10" preserveAspectRatio="none" className="w-full h-2.5">
        <path d="M0 5 L142 3 L150 0.5 L158 3 L300 5 L158 7 L150 9.5 L142 7 Z" fill="currentColor" />
      </svg>
    </div>
  );
}

/** Authentic heraldic heater-shield SVG container for Armor Class (ŠK). */
export function AcShieldFrame({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="sheet-ac-frame" title={title}>
      <svg className="sheet-ac-svg" viewBox="0 0 110 124" preserveAspectRatio="none" aria-hidden="true">
        {/* Outer shield silhouette */}
        <path
          className="sheet-ac-fill"
          d="M55 3 C73 10 92 12 105 11 L105 56 C105 88 82 109 55 121 C28 109 5 88 5 56 L5 11 C18 12 37 10 55 3 Z"
        />
        {/* Inner engraved hairline */}
        <path
          className="sheet-ac-inner"
          d="M55 10 C71 16 87 18 98 17 L98 55 C98 83 78 101 55 113 C32 101 12 83 12 55 L12 17 C23 18 39 16 55 10 Z"
        />
      </svg>
      <div className="sheet-ac-content">{children}</div>
    </div>
  );
}

/** Faceted D20 silhouette icon for badges and headers. */
export function D20Icon({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" />
      <polygon points="12,5.5 17.5,15.5 6.5,15.5" opacity="0.65" />
      <path d="M12 2V5.5M21 7L17.5 15.5M3 7L6.5 15.5M12 22L17.5 15.5M12 22L6.5 15.5M3 17L6.5 15.5M21 17L17.5 15.5" opacity="0.5" />
    </svg>
  );
}

/** Scalloped wax seal / star emblem for the Inspiration toggle. */
export function WaxSealIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" className={`sheet-wax-seal ${active ? 'is-active' : ''}`} aria-hidden="true">
      <path
        d="M14 2 L16.8 4.4 L20.5 3.8 L21.6 7.3 L25 9 L24.1 12.6 L26 15.8 L23.2 18.2 L23.4 21.9 L19.8 22.6 L17.8 25.7 L14 24.4 L10.2 25.7 L8.2 22.6 L4.6 21.9 L4.8 18.2 L2 15.8 L3.9 12.6 L3 9 L6.4 7.3 L7.5 3.8 L11.2 4.4 Z"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {active ? (
        <path d="M14 7.5 L15.6 11.8 L20 12.1 L16.6 14.9 L17.7 19.3 L14 16.8 L10.3 19.3 L11.4 14.9 L8 12.1 L12.4 11.8 Z" fill="var(--sh-wax-star, #f7f1e0)" />
      ) : (
        <circle cx="14" cy="14" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.55" />
      )}
    </svg>
  );
}

/** Geometric hit-die silhouette (d6 / d8 / d10 / d12). */
export function HitDieIcon({ die, size = 18 }: { die: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      {die <= 6 && <rect x="4" y="4" width="16" height="16" rx="2.5" />}
      {die === 8 && <polygon points="12,2 22,12 12,22 2,12" />}
      {die === 10 && <polygon points="12,2 21,10 18,17 12,22 6,17 3,10" />}
      {die >= 12 && <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" />}
    </svg>
  );
}
