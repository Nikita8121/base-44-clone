import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { User } from '../../models';
import { UsersRepository } from '../../repositories';
import { ListUsersQuery } from './list-users.query';

@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<ListUsersQuery> {
  constructor(private readonly users: UsersRepository) {}

  execute(): Promise<User[]> {
    return this.users.findAll();
  }
}
