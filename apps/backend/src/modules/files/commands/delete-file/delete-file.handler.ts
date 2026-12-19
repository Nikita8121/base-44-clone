import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { FilesRepository } from '../../repositories';
import { DeleteFileCommand } from './delete-file.command';

/** Soft-deletes the file. The S3 object is kept so the file can be restored. */
@CommandHandler(DeleteFileCommand)
export class DeleteFileHandler implements ICommandHandler<DeleteFileCommand> {
  constructor(private readonly files: FilesRepository) {}

  async execute({ id }: DeleteFileCommand): Promise<{ ok: true }> {
    const file = await this.files.findById(id);
    if (!file) throw new NotFoundException(`File ${id} not found`);

    await this.files.delete(id);
    return { ok: true };
  }
}
