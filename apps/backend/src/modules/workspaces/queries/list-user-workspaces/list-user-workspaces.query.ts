import { Query } from '@nestjs/cqrs';
import type { UserWorkspace } from '../../repositories';

/** Workspaces the user is an active member of, with their role, oldest first. */
export class ListUserWorkspacesQuery extends Query<UserWorkspace[]> {
  constructor(public readonly userId: string) {
    super();
  }
}
