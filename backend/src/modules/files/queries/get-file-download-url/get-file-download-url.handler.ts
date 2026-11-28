import { BadRequestException, NotFoundException } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { StorageService } from '../../../../infra/storage';
import { FilesRepository } from '../../repositories';
import { GetFileDownloadUrlQuery } from './get-file-download-url.query';

@QueryHandler(GetFileDownloadUrlQuery)
export class GetFileDownloadUrlHandler implements IQueryHandler<GetFileDownloadUrlQuery> {
  constructor(
    private readonly files: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async execute({ id }: GetFileDownloadUrlQuery): Promise<{ url: string }> {
    const file = await this.files.findById(id);
    if (!file) throw new NotFoundException(`File ${id} not found`);
    if (file.status !== 'UPLOADED') throw new BadRequestException('File is not uploaded yet');

    return { url: await this.storage.presignGet(file.key, { downloadName: file.filename }) };
  }
}
