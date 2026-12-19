import { Outlet } from '@tanstack/react-router';

/** Signed-out screens: one centered column on the grey canvas. */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-6 py-12">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  );
}
