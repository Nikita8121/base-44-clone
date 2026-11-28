import { Query } from '@nestjs/cqrs';
import type { FileRecord } from '../../models';

/** Uploaded files only (PENDING uploads are hidden). */
export class ListFilesQuery extends Query<FileRecord[]> {}
