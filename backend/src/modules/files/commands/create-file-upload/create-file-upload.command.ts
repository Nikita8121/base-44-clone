import { Command } from '@nestjs/cqrs';
import type { CreateFileUploadData, FileUpload } from '../../models';

/** Creates a PENDING file record and returns a presigned PUT url for the browser. */
export class CreateFileUploadCommand extends Command<FileUpload> {
  constructor(
    public readonly data: CreateFileUploadData,
    public readonly ownerId?: string,
  ) {
    super();
  }
}
