import { Query } from '@nestjs/cqrs';
import type { HealthStatus } from '../../models';

export class GetHealthQuery extends Query<HealthStatus> {}
