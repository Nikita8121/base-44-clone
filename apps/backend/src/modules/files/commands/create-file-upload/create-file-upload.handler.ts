import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { StorageService } from '@/infra/storage';
import { FileEntity } from '../../entities';
import { FilesRepository } from '../../repositories';
import { CreateFileUploadCommand, type FileUpload } from './create-file-upload.command';

@CommandHandler(CreateFileUploadCommand)
export class CreateFileUploadHandler implements ICommandHandler<CreateFileUploadCommand> {
  constructor(
    private readonly files: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async execute({ data, ownerId }: CreateFileUploadCommand): Promise<FileUpload> {
    const file = await this.files.create(FileEntity.create({ ...data, ownerId }));
    const uploadUrl = await this.storage.presignPut(file.key, file.contentType);
    return { file, uploadUrl };
  }
}
