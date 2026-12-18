import type { ReactNode } from 'react';

/** A phone drawn in CSS. The content fills the screen under the status bar. */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`phone ${className ?? ''}`}>
      <div className="phone-screen">
        <div className="phone-bar" aria-hidden="true">
          <span>9:41</span><i />
          <svg viewBox="0 0 46 12" fill="currentColor"><path d="M0 8h2.500v4H0zM4 5.500h2.500V12H4zM8 3h2.500v9H8zM12 0h2.500v12H12zM24 12h17a3 3 0 0 0 3-3V3a3 3 0 0 0-3-3H24a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3zM45 4v4q1-.5 1-2t-1-2z" /></svg>
        </div>
        {children}
      </div>
    </div>
  );
}
