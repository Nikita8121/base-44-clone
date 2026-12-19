import { Command } from '@nestjs/cqrs';
import type { IWorkspace } from '../../entities';

export interface CreateWorkspaceInput {
  name: string;
  /** Becomes the workspace's first member, with the ADMIN role. */
  adminUserId: string;
}

export class CreateWorkspaceCommand extends Command<IWorkspace> {
  constructor(public readonly data: CreateWorkspaceInput) {
    super();
  }
}
