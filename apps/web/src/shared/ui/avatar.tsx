import clsx from 'clsx';

/** Initials in a circle, e.g. "Ada Lovelace" → "AL". */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <span
      aria-hidden
      className={clsx(
        'inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-b from-[#8e8e93] to-[#636366]',
        'text-[12px] font-semibold text-white',
        className,
      )}
    >
      {initials}
    </span>
  );
}
