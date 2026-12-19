import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { type IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetUserByIdQuery } from '@/modules/users';
import { ListUserWorkspacesQuery } from '@/modules/workspaces';
import type { Session } from '../../auth.types';
import { GetSessionQuery } from './get-session.query';

@QueryHandler(GetSessionQuery)
export class GetSessionHandler implements IQueryHandler<GetSessionQuery> {
  constructor(private readonly queryBus: QueryBus) {}

  async execute({ userId }: GetSessionQuery): Promise<Session> {
    const user = await this.queryBus.execute(new GetUserByIdQuery(userId)).catch((error) => {
      // A valid token for a user that no longer exists (e.g. soft-deleted).
      if (error instanceof NotFoundException) throw new UnauthorizedException();
      throw error;
    });
    const workspaces = await this.queryBus.execute(new ListUserWorkspacesQuery(userId));
    return { user, workspaces };
  }
}
