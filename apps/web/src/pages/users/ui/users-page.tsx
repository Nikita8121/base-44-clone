import { Alert, Avatar, Card } from '@/shared/ui';
import { useUsers } from '../api/users';

export function UsersPage() {
  const users = useUsers();

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-[34px] font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-[17px] text-ink-muted">Everyone who has an account.</p>
      </header>

      {users.error && <Alert>{users.error.message}</Alert>}

      <Card className="overflow-hidden">
        {users.isPending ? (
          <p className="px-6 py-12 text-center text-[15px] text-ink-muted">Loading…</p>
        ) : !users.data?.length ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[17px] font-medium text-ink-muted">No users yet</p>
            <p className="mt-1 text-[14px] text-ink-faint">People appear here once they sign up.</p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06]">
            {users.data.map((user) => (
              <li key={user.id} className="flex items-center gap-4 px-6 py-4">
                <Avatar name={user.name} className="size-10 text-[13px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{user.name}</p>
                  <p className="truncate text-[13px] text-ink-muted">{user.email}</p>
                </div>
                <p className="shrink-0 text-[13px] text-ink-muted">
                  Joined {user.createdAt.toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
