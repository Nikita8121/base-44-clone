import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateUpload } from '@app/contracts';
import { PrismaService } from '../../infra/prisma';
import { StorageService } from '../../infra/storage/storage.service';

/**
 * Upload lifecycle:
 *  1. createUpload  → PENDING row + presigned PUT url
 *  2. client PUTs the bytes directly to S3
 *  3. completeUpload → verify object exists in S3, mark UPLOADED
 *
 * TODO: a scheduled job that deletes PENDING rows (and objects) older than N hours.
 */
@Injectable()
export class FilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async createUpload(input: CreateUpload, ownerId?: string) {
    const key = `uploads/${randomUUID()}/${sanitizeFilename(input.filename)}`;
    const file = await this.prisma.file.create({
      data: {
        key,
        filename: input.filename,
        contentType: input.contentType,
        size: input.size,
        ownerId,
      },
    });
    const uploadUrl = await this.storage.presignPut(key, input.contentType);
    return { file, uploadUrl };
  }

  async completeUpload(id: string) {
    const file = await this.getOrThrow(id);
    if (file.status === 'UPLOADED') return file;

    const object = await this.storage.head(file.key);
    if (!object) throw new BadRequestException('File has not been uploaded to storage yet');

    return this.prisma.file.update({
      where: { id },
      data: { status: 'UPLOADED', size: object.size },
    });
  }

  list() {
    return this.prisma.file.findMany({
      where: { status: 'UPLOADED' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDownloadUrl(id: string) {
    const file = await this.getOrThrow(id);
    if (file.status !== 'UPLOADED') throw new BadRequestException('File is not uploaded yet');
    return { url: await this.storage.presignGet(file.key, { downloadName: file.filename }) };
  }

  async remove(id: string) {
    const file = await this.getOrThrow(id);
    await this.storage.delete(file.key);
    await this.prisma.file.delete({ where: { id } });
    return { ok: true as const };
  }

  private async getOrThrow(id: string) {
    const file = await this.prisma.file.findUnique({ where: { id } });
    if (!file) throw new NotFoundException(`File ${id} not found`);
    return file;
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
