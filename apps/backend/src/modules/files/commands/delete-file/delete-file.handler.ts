import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { StorageService } from '../../../../infra/storage';
import { FilesRepository } from '../../repositories';
import { DeleteFileCommand } from './delete-file.command';

@CommandHandler(DeleteFileCommand)
export class DeleteFileHandler implements ICommandHandler<DeleteFileCommand> {
  constructor(
    private readonly files: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async execute({ id }: DeleteFileCommand): Promise<{ ok: true }> {
    const file = await this.files.findById(id);
    if (!file) throw new NotFoundException(`File ${id} not found`);

    await this.storage.delete(file.key);
    await this.files.delete(id);
    return { ok: true };
  }
}
