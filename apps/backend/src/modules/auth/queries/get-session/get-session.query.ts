import { Query } from '@nestjs/cqrs';
import type { Session } from '../../auth.types';

export class GetSessionQuery extends Query<Session> {
  constructor(public readonly userId: string) {
    super();
  }
}
