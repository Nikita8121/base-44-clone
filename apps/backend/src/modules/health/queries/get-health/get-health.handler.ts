import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DatabaseHealth } from '../../../../infra/prisma';
import type { HealthStatus } from '../../models';
import { GetHealthQuery } from './get-health.query';

@QueryHandler(GetHealthQuery)
export class GetHealthHandler implements IQueryHandler<GetHealthQuery> {
  constructor(private readonly database: DatabaseHealth) {}

  async execute(): Promise<HealthStatus> {
    return { status: 'ok', db: (await this.database.ping()) ? 'up' : 'down' };
  }
}
