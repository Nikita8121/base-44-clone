// Module-internal. Never re-export the repository from the module's root index.ts.
import { WorkspacesRepository } from './workspaces.repository';

export { WorkspacesRepository };
export type { UserWorkspace } from './workspaces.repository.types';
export const WORKSPACES_REPOSITORIES = [WorkspacesRepository];
