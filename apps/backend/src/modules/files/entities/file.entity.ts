import { v7 as uuidv7 } from 'uuid';
import type { FileModel } from '@/infra/prisma';

export type FileStatus = 'PENDING' | 'UPLOADED';

/** A file stored in S3, tracked in the DB. What other modules see. */
export interface IFile {
  id: string;
  key: string;
  filename: string;
  contentType: string;
  size: number | null;
  status: FileStatus;
  ownerId: string | null;
  createdAt: Date;
}

export class FileEntity implements IFile {
  readonly id: string;
  readonly key: string;
  readonly filename: string;
  readonly contentType: string;
  size: number | null;
  status: FileStatus;
  readonly ownerId: string | null;
  readonly createdAt: Date;

  private constructor(props: IFile) {
    this.id = props.id;
    this.key = props.key;
    this.filename = props.filename;
    this.contentType = props.contentType;
    this.size = props.size;
    this.status = props.status;
    this.ownerId = props.ownerId;
    this.createdAt = props.createdAt;
  }

  // ---- creation

  /** A PENDING file: the browser uploads the bytes to S3 next. */
  static create(input: {
    filename: string;
    contentType: string;
    size: number;
    ownerId?: string;
  }): FileEntity {
    const id = uuidv7();
    return new FileEntity({
      id,
      key: `uploads/${id}/${sanitizeFilename(input.filename)}`,
      filename: input.filename,
      contentType: input.contentType,
      size: input.size,
      status: 'PENDING',
      ownerId: input.ownerId ?? null,
      createdAt: new Date(),
    });
  }

  // ---- business logic

  get isUploaded(): boolean {
    return this.status === 'UPLOADED';
  }

  /** The object is in S3: record its real size. */
  markUploaded(size: number): void {
    this.status = 'UPLOADED';
    this.size = size;
  }

  // ---- mapping (Prisma row ⇄ entity), used by the repository only

  static fromModel(row: FileModel): FileEntity {
    return new FileEntity(row);
  }

  toModel(): IFile {
    return {
      id: this.id,
      key: this.key,
      filename: this.filename,
      contentType: this.contentType,
      size: this.size,
      status: this.status,
      ownerId: this.ownerId,
      createdAt: this.createdAt,
    };
  }
}

function sanitizeFilename(name: string): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(-120);
  return cleaned || 'file';
}
