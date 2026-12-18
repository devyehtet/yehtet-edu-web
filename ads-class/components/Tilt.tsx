'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';

/** Leans its content toward the mouse. Touch screens keep the resting angle. */
export function Tilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const lean = (x: number, y: number) => {
    ref.current!.style.setProperty('--mx', x.toFixed(3));
    ref.current!.style.setProperty('--my', y.toFixed(3));
  };
  return (
    <div
      ref={ref}
      className="tilt"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const b = e.currentTarget.getBoundingClientRect();
        lean((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5);
      }}
      onPointerLeave={() => lean(0, 0)}
    >
      {children}
    </div>
  );
}
