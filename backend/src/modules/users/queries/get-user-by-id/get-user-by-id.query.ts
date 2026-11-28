import { Query } from '@nestjs/cqrs';
import type { User } from '../../models';

export class GetUserByIdQuery extends Query<User> {
  constructor(public readonly id: string) {
    super();
  }
}
