import { Controller } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '@/common/contract';
import { GetUserByIdQuery, ListUsersQuery } from '../queries';

const c = contract.users;

// Users are created by sign-up (auth module), so there is no create route.
@Controller()
export class UsersController {
  constructor(private readonly queryBus: QueryBus) {}

  @Contract(c.list)
  list(): Promise<RouteOutput<typeof c.list>> {
    return this.queryBus.execute(new ListUsersQuery());
  }

  @Contract(c.getById)
  getById(
    @Input() { params }: RouteInput<typeof c.getById>,
  ): Promise<RouteOutput<typeof c.getById>> {
    return this.queryBus.execute(new GetUserByIdQuery(params.id));
  }
}
