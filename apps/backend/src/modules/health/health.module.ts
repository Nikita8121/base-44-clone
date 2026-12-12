import { Module } from '@nestjs/common';
import { HEALTH_CONTROLLERS } from './controllers';
import { HEALTH_QUERY_HANDLERS } from './queries';

@Module({
  controllers: [...HEALTH_CONTROLLERS],
  providers: [...HEALTH_QUERY_HANDLERS],
})
export class HealthModule {}
