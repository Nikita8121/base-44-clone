import clsx from 'clsx';
import type { ReactNode } from 'react';

/** A white, softly shadowed surface on the grey canvas. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={clsx(
        'rounded-3xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
