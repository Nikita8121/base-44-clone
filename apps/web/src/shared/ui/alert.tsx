import clsx from 'clsx';
import type { ReactNode } from 'react';

export function Alert({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      role="alert"
      className={clsx('rounded-xl bg-danger/[0.08] px-4 py-3 text-[14px] text-danger', className)}
    >
      {children}
    </div>
  );
}
