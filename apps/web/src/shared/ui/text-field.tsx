import { Description, Field, Input, type InputProps, Label } from '@headlessui/react';
import clsx from 'clsx';

export interface TextFieldProps extends InputProps {
  label: string;
  /** Shown under the input in red; also marks the input invalid. */
  error?: string;
  hint?: string;
  className?: string;
}

/** Label + input + hint/error, wired for accessibility by Headless UI's `Field`. */
export function TextField({ label, error, hint, className, ...props }: TextFieldProps) {
  return (
    <Field className={clsx('space-y-1.5', className)}>
      <Label className="block px-1 text-[13px] font-medium text-ink-muted">{label}</Label>
      <Input
        {...props}
        invalid={Boolean(error)}
        className={clsx(
          'block h-12 w-full rounded-xl border bg-white px-4 text-[17px] text-ink',
          'placeholder:text-ink-faint transition-[border-color,box-shadow] duration-150',
          'border-line focus:outline-none data-focus:border-accent data-focus:ring-4 data-focus:ring-accent/15',
          'data-invalid:border-danger data-invalid:data-focus:ring-danger/15',
        )}
      />
      {(error ?? hint) && (
        <Description className={clsx('px-1 text-[13px]', error ? 'text-danger' : 'text-ink-muted')}>
          {error ?? hint}
        </Description>
      )}
    </Field>
  );
}
