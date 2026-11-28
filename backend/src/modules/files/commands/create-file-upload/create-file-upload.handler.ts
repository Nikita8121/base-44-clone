import { randomUUID } from 'node:crypto';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { StorageService } from '../../../../infra/storage';
import type { FileUpload } from '../../models';
import { FilesRepository } from '../../repositories';
import { CreateFileUploadCommand } from './create-file-upload.command';

@CommandHandler(CreateFileUploadCommand)
export class CreateFileUploadHandler implements ICommandHandler<CreateFileUploadCommand> {
  constructor(
    private readonly files: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async execute({ data, ownerId }: CreateFileUploadCommand): Promise<FileUpload> {
    const key = `uploads/${randomUUID()}/${sanitizeFilename(data.filename)}`;
    const file = await this.files.create({ ...data, key, ownerId });
    const uploadUrl = await this.storage.presignPut(key, data.contentType);
    return { file, uploadUrl };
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
