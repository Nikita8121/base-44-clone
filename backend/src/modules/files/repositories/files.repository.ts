import { Injectable } from '@nestjs/common';
import { type FileModel, PrismaService } from '../../../infra/prisma';
import type { CreateFileData, FileRecord } from '../models';

@Injectable()
export class FilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<FileRecord | null> {
    const row = await this.prisma.file.findUnique({ where: { id } });
    return row ? toFileRecord(row) : null;
  }

  async findUploaded(): Promise<FileRecord[]> {
    const rows = await this.prisma.file.findMany({
      where: { status: 'UPLOADED' },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toFileRecord);
  }

  async create(data: CreateFileData): Promise<FileRecord> {
    return toFileRecord(await this.prisma.file.create({ data }));
  }

  async markUploaded(id: string, size: number): Promise<FileRecord> {
    const row = await this.prisma.file.update({
      where: { id },
      data: { status: 'UPLOADED', size },
    });
    return toFileRecord(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.file.delete({ where: { id } });
  }
}

const toFileRecord = (row: FileModel): FileRecord => ({
  id: row.id,
  key: row.key,
  filename: row.filename,
  contentType: row.contentType,
  size: row.size,
  status: row.status,
  ownerId: row.ownerId,
  createdAt: row.createdAt,
});
