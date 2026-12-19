// Public API of the workspaces module. Other modules may import ONLY from here.
// Never export repositories, entities' classes or handlers.
export { WorkspacesModule } from './workspaces.module';
export { CreateWorkspaceCommand } from './commands';
export { ListUserWorkspacesQuery } from './queries';
export type { IWorkspace, IWorkspaceMember, WorkspaceRole } from './entities';
export type { UserWorkspace } from './repositories';
