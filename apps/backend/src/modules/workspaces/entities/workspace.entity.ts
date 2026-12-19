import { v7 as uuidv7 } from 'uuid';
import type { WorkspaceModel } from '@/infra/prisma';

/** What other modules see. */
export interface IWorkspace {
  id: string;
  name: string;
  createdAt: Date;
}

export class WorkspaceEntity implements IWorkspace {
  readonly id: string;
  /** Can't be changed for now (product decision). */
  readonly name: string;
  readonly createdAt: Date;

  private constructor(props: IWorkspace) {
    this.id = props.id;
    this.name = props.name;
    this.createdAt = props.createdAt;
  }

  // ---- creation

  static create(input: { name: string }): WorkspaceEntity {
    return new WorkspaceEntity({
      id: uuidv7(),
      name: input.name,
      createdAt: new Date(),
    });
  }

  // ---- mapping (Prisma row ⇄ entity), used by the repository only

  static fromModel(row: WorkspaceModel): WorkspaceEntity {
    return new WorkspaceEntity(row);
  }

  toModel(): IWorkspace {
    return { id: this.id, name: this.name, createdAt: this.createdAt };
  }
}
