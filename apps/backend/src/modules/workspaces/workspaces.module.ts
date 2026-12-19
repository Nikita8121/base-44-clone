import { Module } from '@nestjs/common';
import { WORKSPACES_COMMAND_HANDLERS } from './commands';
import { WORKSPACES_QUERY_HANDLERS } from './queries';
import { WORKSPACES_REPOSITORIES } from './repositories';

// No controllers yet: workspaces are created at sign-up and can't be renamed.
@Module({
  providers: [
    ...WORKSPACES_REPOSITORIES,
    ...WORKSPACES_COMMAND_HANDLERS,
    ...WORKSPACES_QUERY_HANDLERS,
  ],
})
export class WorkspacesModule {}
