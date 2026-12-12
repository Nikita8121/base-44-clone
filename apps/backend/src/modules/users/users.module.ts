import { Module } from '@nestjs/common';
import { USERS_COMMAND_HANDLERS } from './commands';
import { USERS_CONTROLLERS } from './controllers';
import { USERS_QUERY_HANDLERS } from './queries';
import { USERS_REPOSITORIES } from './repositories';

@Module({
  controllers: [...USERS_CONTROLLERS],
  providers: [...USERS_REPOSITORIES, ...USERS_COMMAND_HANDLERS, ...USERS_QUERY_HANDLERS],
})
export class UsersModule {}
