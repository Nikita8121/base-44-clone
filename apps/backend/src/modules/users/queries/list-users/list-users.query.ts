import { Query } from '@nestjs/cqrs';
import type { IUser } from '../../entities';

export class ListUsersQuery extends Query<IUser[]> {}
