import { FilesPage } from '@/pages/files';
import { UsersPage } from '@/pages/users';
import { Providers } from './providers';
import './global.css';

export function App() {
  return (
    <Providers>
      <main>
        <h1>App template</h1>
        <UsersPage />
        <FilesPage />
      </main>
    </Providers>
  );
}
