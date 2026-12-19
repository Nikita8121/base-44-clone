import { CommandBus, CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { JwtService } from '@nestjs/jwt';
import { Transactional } from '@/infra/prisma';
import { CreateUserCommand } from '@/modules/users';
import { CreateWorkspaceCommand, ListUserWorkspacesQuery } from '@/modules/workspaces';
import type { AccessTokenPayload, AuthResult } from '../../auth.types';
import { SignUpCommand } from './sign-up.command';

/** Creates the user and their own workspace (as ADMIN) atomically, then signs them in. */
@CommandHandler(SignUpCommand)
export class SignUpHandler implements ICommandHandler<SignUpCommand> {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly jwt: JwtService,
  ) {}

  @Transactional()
  async execute({ data }: SignUpCommand): Promise<AuthResult> {
    const user = await this.commandBus.execute(new CreateUserCommand(data));
    await this.commandBus.execute(
      new CreateWorkspaceCommand({ name: `${user.name}'s workspace`, adminUserId: user.id }),
    );
    const workspaces = await this.queryBus.execute(new ListUserWorkspacesQuery(user.id));
    const payload: AccessTokenPayload = { sub: user.id };

    return { session: { user, workspaces }, token: await this.jwt.signAsync(payload) };
  }
}
