import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '../../../common/contract';
import { CreateUserCommand } from '../commands';
import { GetUserByIdQuery, ListUsersQuery } from '../queries';

const c = contract.users;

@Controller()
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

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

  @Contract(c.create)
  create(@Input() { body }: RouteInput<typeof c.create>): Promise<RouteOutput<typeof c.create>> {
    return this.commandBus.execute(new CreateUserCommand(body));
  }
}
