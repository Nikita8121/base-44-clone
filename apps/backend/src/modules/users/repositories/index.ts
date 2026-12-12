// Module-internal. Never re-export from the module's root index.ts.
import { UsersRepository } from './users.repository';

export { UsersRepository };
export const USERS_REPOSITORIES = [UsersRepository];
