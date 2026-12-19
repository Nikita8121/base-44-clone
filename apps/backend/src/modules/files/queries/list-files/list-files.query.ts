import { Query } from '@nestjs/cqrs';
import type { IFile } from '../../entities';

/** Uploaded files only (PENDING uploads are hidden). */
export class ListFilesQuery extends Query<IFile[]> {}
