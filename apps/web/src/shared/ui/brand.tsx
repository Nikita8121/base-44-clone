import clsx from 'clsx';
import { BRAND } from '@/shared/config';

/** App icon: a sparkle on an indigo → blue gradient tile. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={clsx(
        'inline-flex size-14 items-center justify-center rounded-[18px]',
        'bg-gradient-to-br from-[#5e5ce6] via-[#4f6bf0] to-[#0a84ff]',
        'shadow-[0_8px_24px_rgba(79,107,240,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-7 text-white" fill="currentColor">
        <path d="M12 2.5c.4 0 .7.3.8.7l.9 3.6a6 6 0 0 0 4.4 4.4l3.6.9a.8.8 0 0 1 0 1.6l-3.6.9a6 6 0 0 0-4.4 4.4l-.9 3.6a.8.8 0 0 1-1.6 0l-.9-3.6a6 6 0 0 0-4.4-4.4l-3.6-.9a.8.8 0 0 1 0-1.6l3.6-.9a6 6 0 0 0 4.4-4.4l.9-3.6c.1-.4.4-.7.8-.7Z" />
        <path
          opacity=".7"
          d="M19 1.5c.2 0 .4.1.4.3l.3 1.2a2 2 0 0 0 1.5 1.5l1.2.3a.4.4 0 0 1 0 .8l-1.2.3a2 2 0 0 0-1.5 1.5l-.3 1.2a.4.4 0 0 1-.8 0l-.3-1.2a2 2 0 0 0-1.5-1.5l-1.2-.3a.4.4 0 0 1 0-.8l1.2-.3a2 2 0 0 0 1.5-1.5l.3-1.2c0-.2.2-.3.4-.3Z"
        />
      </svg>
    </span>
  );
}

/** Icon + product name + tagline, stacked and centered. */
export function Brand() {
  return (
    <div className="flex flex-col items-center text-center">
      <BrandMark />
      <p className="mt-4 text-[22px] font-semibold tracking-tight">{BRAND.name}</p>
      <p className="mt-1 text-[15px] text-ink-muted">{BRAND.tagline}</p>
    </div>
  );
}
