import { Controller } from '@nestjs/common';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '../../common/contract';
import { UsersService } from './users.service';

const c = contract.users;

@Controller()
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Contract(c.list)
  list(): Promise<RouteOutput<typeof c.list>> {
    return this.users.list();
  }

  @Contract(c.getById)
  getById(
    @Input() { params }: RouteInput<typeof c.getById>,
  ): Promise<RouteOutput<typeof c.getById>> {
    return this.users.getById(params.id);
  }

  @Contract(c.create)
  create(@Input() { body }: RouteInput<typeof c.create>): Promise<RouteOutput<typeof c.create>> {
    return this.users.create(body);
  }
}
