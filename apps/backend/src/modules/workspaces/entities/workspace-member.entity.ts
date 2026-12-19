import type { WorkspaceMemberModel } from '@/infra/prisma';

export type WorkspaceRole = 'ADMIN' | 'MEMBER';

/** A user's membership in a workspace, with their role. */
export interface IWorkspaceMember {
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: Date;
}

export class WorkspaceMemberEntity implements IWorkspaceMember {
  readonly workspaceId: string;
  readonly userId: string;
  role: WorkspaceRole;
  readonly createdAt: Date;

  private constructor(props: IWorkspaceMember) {
    this.workspaceId = props.workspaceId;
    this.userId = props.userId;
    this.role = props.role;
    this.createdAt = props.createdAt;
  }

  // ---- creation

  static create(input: { workspaceId: string; userId: string; role: WorkspaceRole }) {
    return new WorkspaceMemberEntity({ ...input, createdAt: new Date() });
  }

  // ---- business logic

  get isAdmin(): boolean {
    return this.role === 'ADMIN';
  }

  // ---- mapping (Prisma row ⇄ entity), used by the repository only

  static fromModel(row: WorkspaceMemberModel): WorkspaceMemberEntity {
    return new WorkspaceMemberEntity(row);
  }

  toModel(): IWorkspaceMember {
    return {
      workspaceId: this.workspaceId,
      userId: this.userId,
      role: this.role,
      createdAt: this.createdAt,
    };
  }
}
