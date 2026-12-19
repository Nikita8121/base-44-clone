import { Menu, MenuButton, MenuItem, MenuItems, type MenuItemsProps } from '@headlessui/react';
import clsx from 'clsx';
import type { ReactNode } from 'react';

/** Headless UI menu with a translucent, Apple-style panel. */
export const Dropdown = Menu;
export const DropdownButton = MenuButton;

export function DropdownItems({ className, ...props }: MenuItemsProps & { className?: string }) {
  return (
    <MenuItems
      transition
      anchor={{ to: 'bottom end', gap: 8 }}
      {...props}
      className={clsx(
        'z-20 min-w-56 rounded-2xl border border-black/5 bg-white/80 p-1.5 backdrop-blur-xl',
        'shadow-[0_12px_40px_rgba(0,0,0,0.12)] focus:outline-none',
        'transition duration-150 ease-out data-closed:scale-95 data-closed:opacity-0',
        className,
      )}
    />
  );
}

export function DropdownItem({
  onClick,
  danger,
  children,
}: {
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <MenuItem>
      <button
        type="button"
        onClick={onClick}
        className={clsx(
          'block w-full cursor-default rounded-lg px-3 py-2 text-left text-[14px]',
          'data-focus:bg-accent data-focus:text-white',
          danger ? 'text-danger' : 'text-ink',
        )}
      >
        {children}
      </button>
    </MenuItem>
  );
}

/** Non-interactive header inside the panel (e.g. who is signed in). */
export function DropdownHeader({ children }: { children: ReactNode }) {
  return <div className="px-3 pt-2 pb-2.5">{children}</div>;
}

export function DropdownDivider() {
  return <div className="mx-3 my-1 h-px bg-black/[0.08]" />;
}
