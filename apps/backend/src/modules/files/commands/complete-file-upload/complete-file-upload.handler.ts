import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { StorageService } from '../../../../infra/storage';
import type { FileRecord } from '../../models';
import { FilesRepository } from '../../repositories';
import { CompleteFileUploadCommand } from './complete-file-upload.command';

@CommandHandler(CompleteFileUploadCommand)
export class CompleteFileUploadHandler implements ICommandHandler<CompleteFileUploadCommand> {
  constructor(
    private readonly files: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async execute({ id }: CompleteFileUploadCommand): Promise<FileRecord> {
    const file = await this.files.findById(id);
    if (!file) throw new NotFoundException(`File ${id} not found`);
    if (file.status === 'UPLOADED') return file;

    const object = await this.storage.head(file.key);
    if (!object) throw new BadRequestException('File has not been uploaded to storage yet');

    return this.files.markUploaded(id, object.size);
  }
}
