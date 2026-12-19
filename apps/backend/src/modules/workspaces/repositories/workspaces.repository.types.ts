import type { WorkspaceRole } from '../entities';

/** Read view: a workspace as seen by one of its members. */
export interface UserWorkspace {
  id: string;
  name: string;
  role: WorkspaceRole;
}
