import { Query } from '@nestjs/cqrs';

export interface HealthStatus {
  status: 'ok';
  db: 'up' | 'down';
}

export class GetHealthQuery extends Query<HealthStatus> {}
