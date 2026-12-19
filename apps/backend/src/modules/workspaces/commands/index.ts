import { CreateWorkspaceCommand } from './create-workspace/create-workspace.command';
import { CreateWorkspaceHandler } from './create-workspace/create-workspace.handler';

export { CreateWorkspaceCommand };
export const WORKSPACES_COMMAND_HANDLERS = [CreateWorkspaceHandler];
