import { Command } from '@nestjs/cqrs';
import type { IFile } from '../../entities';

/** Called after the browser PUT the bytes; verifies the object exists in S3. */
export class CompleteFileUploadCommand extends Command<IFile> {
  constructor(public readonly id: string) {
    super();
  }
}
