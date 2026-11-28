import { Query } from '@nestjs/cqrs';
import type { User } from '../../models';

export class ListUsersQuery extends Query<User[]> {}
