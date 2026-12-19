import { Link, Navigate, Outlet, useNavigate } from '@tanstack/react-router';
import { useSession, useSignOut } from '@/shared/auth';
import { Avatar, Dropdown, DropdownButton, DropdownItem, DropdownItems } from '@/shared/ui';

const ROLE_LABEL = { ADMIN: 'Admin', MEMBER: 'Member' } as const;

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/files', label: 'Files' },
  { to: '/users', label: 'Users' },
] as const;

/** Signed-in screens: fixed translucent sidebar (workspace, nav, user menu) + page. */
export function AppLayout() {
  const session = useSession();
  const signOut = useSignOut();
  const navigate = useNavigate();

  // Signed out mid-session (sign-out, or a 401 from an expired token).
  if (!session) return <Navigate to="/sign-in" />;

  const { user } = session;
  const workspace = session.workspaces[0];

  return (
    <div className="min-h-dvh bg-canvas">
      <aside className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-black/5 bg-white/70 backdrop-blur-xl">
        <div className="px-5 pt-6 pb-5">
          <p className="truncate font-semibold tracking-tight text-ink">{workspace?.name}</p>
          {workspace && (
            <p className="mt-0.5 text-[13px] text-ink-muted">{ROLE_LABEL[workspace.role]}</p>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-3">
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === '/' }}
              className="rounded-lg px-3 py-2 text-[14px] font-medium transition-colors duration-150"
              activeProps={{ className: 'bg-black/[0.06] text-ink' }}
              inactiveProps={{ className: 'text-ink-muted hover:text-ink' }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-black/5 p-3">
          <Dropdown>
            <DropdownButton className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-150 focus:outline-none data-focus:outline-2 data-focus:outline-accent data-hover:bg-black/[0.04] data-open:bg-black/[0.06]">
              <Avatar name={user.name} className="shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-medium text-ink">{user.name}</span>
                <span className="block truncate text-[12px] text-ink-muted">{user.email}</span>
              </span>
            </DropdownButton>
            <DropdownItems anchor={{ to: 'top start', gap: 8 }} className="origin-bottom-left">
              <DropdownItem
                onClick={() =>
                  signOut.mutate(undefined, { onSuccess: () => void navigate({ to: '/sign-in' }) })
                }
              >
                Sign out
              </DropdownItem>
            </DropdownItems>
          </Dropdown>
        </div>
      </aside>

      <div className="pl-64">
        <main className="mx-auto max-w-5xl px-8 py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
