import { ListUserWorkspacesHandler } from './list-user-workspaces/list-user-workspaces.handler';
import { ListUserWorkspacesQuery } from './list-user-workspaces/list-user-workspaces.query';

export { ListUserWorkspacesQuery };
export const WORKSPACES_QUERY_HANDLERS = [ListUserWorkspacesHandler];
