import { Module } from '@nestjs/common';
import { FILES_COMMAND_HANDLERS } from './commands';
import { FILES_CONTROLLERS } from './controllers';
import { FILES_QUERY_HANDLERS } from './queries';
import { FILES_REPOSITORIES } from './repositories';

@Module({
  controllers: [...FILES_CONTROLLERS],
  providers: [...FILES_REPOSITORIES, ...FILES_COMMAND_HANDLERS, ...FILES_QUERY_HANDLERS],
})
export class FilesModule {}
