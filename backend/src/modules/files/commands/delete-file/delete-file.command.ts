import { Command } from '@nestjs/cqrs';

/** Deletes the S3 object and the DB record. */
export class DeleteFileCommand extends Command<{ ok: true }> {
  constructor(public readonly id: string) {
    super();
  }
}
