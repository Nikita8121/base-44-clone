import { Injectable } from '@nestjs/common';
import { PrismaTx } from '@/infra/prisma';
import { WorkspaceEntity, WorkspaceMemberEntity } from '../entities';
import type { UserWorkspace } from './workspaces.repository.types';

// Soft delete is handled by the Prisma soft-delete extension. It only filters the
// top-level model, so relation filters (`workspace: …`) stay explicit.
@Injectable()
export class WorkspacesRepository {
  constructor(private readonly db: PrismaTx) {}

  async create(workspace: WorkspaceEntity): Promise<WorkspaceEntity> {
    const row = await this.db.tx.workspace.create({ data: workspace.toModel() });
    return WorkspaceEntity.fromModel(row);
  }

  async addMember(member: WorkspaceMemberEntity): Promise<WorkspaceMemberEntity> {
    const row = await this.db.tx.workspaceMember.create({ data: member.toModel() });
    return WorkspaceMemberEntity.fromModel(row);
  }

  async findByMember(userId: string): Promise<UserWorkspace[]> {
    const rows = await this.db.tx.workspaceMember.findMany({
      where: { userId, workspace: { deletedAt: null } },
      include: { workspace: true },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((m) => ({ id: m.workspace.id, name: m.workspace.name, role: m.role }));
  }
}
