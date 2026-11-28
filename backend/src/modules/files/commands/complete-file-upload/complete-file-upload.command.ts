import { Command } from '@nestjs/cqrs';
import type { FileRecord } from '../../models';

/** Called after the browser PUT the bytes; verifies the object exists in S3. */
export class CompleteFileUploadCommand extends Command<FileRecord> {
  constructor(public readonly id: string) {
    super();
  }
}
