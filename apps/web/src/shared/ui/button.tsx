import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from '@headlessui/react';
import clsx from 'clsx';

const variants = {
  primary: 'bg-accent text-white data-hover:bg-accent-hover data-active:bg-accent-active',
  secondary: 'bg-black/[0.05] text-ink data-hover:bg-black/[0.08] data-active:bg-black/[0.11]',
  ghost: 'text-accent data-hover:bg-accent/[0.08]',
  danger: 'text-danger data-hover:bg-danger/[0.08]',
};

const sizes = {
  md: 'h-11 px-5 text-[15px]',
  sm: 'h-8 px-3.5 text-[13px]',
};

export interface ButtonProps extends HeadlessButtonProps {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
}

/** Apple-style pill button. */
export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <HeadlessButton
      {...props}
      className={clsx(
        'inline-flex cursor-default items-center justify-center gap-2 rounded-full font-medium tracking-tight',
        'transition-colors duration-150 select-none',
        'focus:outline-none data-focus:outline-2 data-focus:outline-offset-2 data-focus:outline-accent',
        'data-disabled:opacity-40',
        variants[variant],
        sizes[size],
        className,
      )}
    />
  );
}
