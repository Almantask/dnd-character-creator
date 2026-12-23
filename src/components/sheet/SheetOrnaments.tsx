import type { ReactNode } from 'react';
import seal from '../../assets/zolynas/seal.webp';

/** Ferns pressed into the lower corners of each sheet page. */
export function PageFerns() {
  return (
    <>
      <span className="sheet-fern is-left" aria-hidden="true" />
      <span className="sheet-fern" aria-hidden="true" />
    </>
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

/** Heraldic heater shield for Armor Class (ŠK); the drawing is a CSS background. */
export function AcShieldFrame({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="sheet-ac-frame" title={title}>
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

/** Red wax sun seal, stamped onto the inspiration ring while the character has it. */
export function WaxSeal() {
  return <img src={seal} alt="" width={108} height={108} className="sheet-wax-seal" />;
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
