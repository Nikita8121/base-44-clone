import { useState, type FormEvent } from 'react';
import { getDownloadUrl, useDeleteFile, useFiles, useUploadFile } from './api/files';
import { useCreateUser, useUsers } from './api/users';

export function App() {
  return (
    <main>
      <h1>App template</h1>
      <Users />
      <Files />
    </main>
  );
}

function Users() {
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

function Files() {
  const files = useFiles();
  const upload = useUploadFile();
  const remove = useDeleteFile();

  const download = async (id: string) => {
    window.open(await getDownloadUrl(id), '_blank', 'noopener');
  };

  return (
    <section>
      <h2>Files</h2>
      <input
        type="file"
        disabled={upload.isPending}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload.mutate(file);
          e.target.value = '';
        }}
      />
      {upload.isPending && <p>Uploading…</p>}
      {upload.error && <p className="error">{upload.error.message}</p>}
      <ul>
        {files.data?.map((f) => (
          <li key={f.id}>
            {f.filename} ({formatSize(f.size)}){' '}
            <button onClick={() => void download(f.id)}>Download</button>{' '}
            <button onClick={() => remove.mutate(f.id)} disabled={remove.isPending}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const formatSize = (bytes: number | null) =>
  bytes == null ? '?' : bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
