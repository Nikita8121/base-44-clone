import { Controller } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { contract, type RouteOutput } from '@app/contracts';
import { Public } from '@/common/auth';
import { Contract } from '@/common/contract';
import { GetHealthQuery } from '../queries';

const c = contract.health;

@Public()
@Controller()
export class HealthController {
  constructor(private readonly queryBus: QueryBus) {}

  @Contract(c.check)
  check(): Promise<RouteOutput<typeof c.check>> {
    return this.queryBus.execute(new GetHealthQuery());
  }
}
