import { Query } from '@nestjs/cqrs';
import type { IUser } from '../../entities';

export class GetUserByIdQuery extends Query<IUser> {
  constructor(public readonly id: string) {
    super();
  }
}
