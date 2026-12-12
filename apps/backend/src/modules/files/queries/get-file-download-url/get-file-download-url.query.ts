import { Query } from '@nestjs/cqrs';

export class GetFileDownloadUrlQuery extends Query<{ url: string }> {
  constructor(public readonly id: string) {
    super();
  }
}
