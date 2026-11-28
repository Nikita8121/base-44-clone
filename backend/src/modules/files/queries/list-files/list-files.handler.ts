import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { FileRecord } from '../../models';
import { FilesRepository } from '../../repositories';
import { ListFilesQuery } from './list-files.query';

@QueryHandler(ListFilesQuery)
export class ListFilesHandler implements IQueryHandler<ListFilesQuery> {
  constructor(private readonly files: FilesRepository) {}

  execute(): Promise<FileRecord[]> {
    return this.files.findUploaded();
  }
}
