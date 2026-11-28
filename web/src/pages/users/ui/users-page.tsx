import { useState, type FormEvent } from 'react';
import { useCreateUser, useUsers } from '../api/users';

export function UsersPage() {
  const users = useUsers();
  const createUser = useCreateUser();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    createUser.mutate(
      { email, name },
      {
        onSuccess: () => {
          setEmail('');
          setName('');
        },
      },
    );
  };

  return (
    <section>
      <h2>Users</h2>
      <form onSubmit={onSubmit}>
        <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
        <button disabled={createUser.isPending}>Create</button>
      </form>
      {createUser.error && <p className="error">{createUser.error.message}</p>}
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
