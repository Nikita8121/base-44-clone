import { Command } from '@nestjs/cqrs';
import type { IFile } from '../../entities';

export interface CreateFileUploadInput {
  filename: string;
  contentType: string;
  size: number;
}

export interface FileUpload {
  file: IFile;
  uploadUrl: string;
}

/** Creates a PENDING file record and returns a presigned PUT url for the browser. */
export class CreateFileUploadCommand extends Command<FileUpload> {
  constructor(
    public readonly data: CreateFileUploadInput,
    public readonly ownerId?: string,
  ) {
    super();
  }
}
