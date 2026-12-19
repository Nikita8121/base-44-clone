import { type ErrorComponentProps, Link } from '@tanstack/react-router';
import { Button } from '@/shared/ui';

/** Shown for unknown URLs. */
export function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas px-6 text-center">
      <h1 className="text-[28px] font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="text-[15px] text-ink-muted">The page you're looking for doesn't exist.</p>
      <Link to="/" className="text-[15px] font-medium text-accent hover:underline">
        Go home
      </Link>
    </div>
  );
}

/** Shown when a route's loader or component throws. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas px-6 text-center">
      <h1 className="text-[28px] font-semibold tracking-tight text-ink">Something went wrong</h1>
      <p className="max-w-md text-[15px] text-danger">
        {error instanceof Error ? error.message : 'Unexpected error'}
      </p>
      <Button variant="secondary" onClick={reset} className="mt-2">
        Try again
      </Button>
    </div>
  );
}
