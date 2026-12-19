import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { UserWorkspace } from '../../repositories';
import { WorkspacesRepository } from '../../repositories';
import { ListUserWorkspacesQuery } from './list-user-workspaces.query';

@QueryHandler(ListUserWorkspacesQuery)
export class ListUserWorkspacesHandler implements IQueryHandler<ListUserWorkspacesQuery> {
  constructor(private readonly workspaces: WorkspacesRepository) {}

  execute({ userId }: ListUserWorkspacesQuery): Promise<UserWorkspace[]> {
    return this.workspaces.findByMember(userId);
  }
}
