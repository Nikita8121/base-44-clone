import { Injectable } from '@nestjs/common';
import { PrismaTx } from '@/infra/prisma';
import { FileEntity } from '../entities';

// Soft delete is handled by the Prisma soft-delete extension: `delete` sets
// `deletedAt`, and reads never see deleted rows.
@Injectable()
export class FilesRepository {
  constructor(private readonly db: PrismaTx) {}

  async findById(id: string): Promise<FileEntity | null> {
    const row = await this.db.tx.file.findUnique({ where: { id } });
    return row ? FileEntity.fromModel(row) : null;
  }

  async findUploaded(): Promise<FileEntity[]> {
    const rows = await this.db.tx.file.findMany({
      where: { status: 'UPLOADED' },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(FileEntity.fromModel);
  }

  async create(file: FileEntity): Promise<FileEntity> {
    return FileEntity.fromModel(await this.db.tx.file.create({ data: file.toModel() }));
  }

  async update(file: FileEntity): Promise<FileEntity> {
    const { id, ...data } = file.toModel();
    return FileEntity.fromModel(await this.db.tx.file.update({ where: { id }, data }));
  }

  // A soft delete: the extension turns it into `deletedAt = now`.
  async delete(id: string): Promise<void> {
    await this.db.tx.file.delete({ where: { id } });
  }
}
