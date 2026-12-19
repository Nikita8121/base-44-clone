import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactional } from '@/infra/prisma';
import { type IWorkspace, WorkspaceEntity, WorkspaceMemberEntity } from '../../entities';
import { WorkspacesRepository } from '../../repositories';
import { CreateWorkspaceCommand } from './create-workspace.command';

/** Creates the workspace with its first member as ADMIN. */
@CommandHandler(CreateWorkspaceCommand)
export class CreateWorkspaceHandler implements ICommandHandler<CreateWorkspaceCommand> {
  constructor(private readonly workspaces: WorkspacesRepository) {}

  // Joins the caller's transaction (e.g. sign-up) or starts its own.
  @Transactional()
  async execute({ data }: CreateWorkspaceCommand): Promise<IWorkspace> {
    const workspace = await this.workspaces.create(WorkspaceEntity.create({ name: data.name }));
    await this.workspaces.addMember(
      WorkspaceMemberEntity.create({
        workspaceId: workspace.id,
        userId: data.adminUserId,
        role: 'ADMIN',
      }),
    );
    return workspace;
  }
}
