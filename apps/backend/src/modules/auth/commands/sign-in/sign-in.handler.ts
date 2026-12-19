import { UnauthorizedException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { JwtService } from '@nestjs/jwt';
import { VerifyCredentialsQuery } from '@/modules/users';
import { ListUserWorkspacesQuery } from '@/modules/workspaces';
import type { AccessTokenPayload, AuthResult } from '../../auth.types';
import { SignInCommand } from './sign-in.command';

@CommandHandler(SignInCommand)
export class SignInHandler implements ICommandHandler<SignInCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly jwt: JwtService,
  ) {}

  async execute({ email, password }: SignInCommand): Promise<AuthResult> {
    const user = await this.queryBus.execute(new VerifyCredentialsQuery(email, password));
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const workspaces = await this.queryBus.execute(new ListUserWorkspacesQuery(user.id));
    const payload: AccessTokenPayload = { sub: user.id };

    return { session: { user, workspaces }, token: await this.jwt.signAsync(payload) };
  }
}
