import type { ReactNode } from 'react';
import { Words } from './Words';

/** Title panel at the top of every page except Home and the lessons. */
export function PageHead({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <header className="page-head">
      <div><h1><Words>{title}</Words></h1><p>{children}</p></div>
      {action}
    </header>
  );
}
