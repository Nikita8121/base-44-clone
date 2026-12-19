import { useUsers } from '../api/users';

// Users are created by sign-up now; the sign-up/sign-in UI comes with the auth frontend.
export function UsersPage() {
  const users = useUsers();

  return (
    <section>
      <h2>Users</h2>
      {users.isPending && <p>Loading…</p>}
      {users.error && <p className="error">{users.error.message}</p>}
      <ul>
        {users.data?.map((u) => (
          <li key={u.id}>
            {u.name} &lt;{u.email}&gt; — {u.createdAt.toLocaleString()}
          </li>
        ))}
      </ul>
    </section>
  );
}
