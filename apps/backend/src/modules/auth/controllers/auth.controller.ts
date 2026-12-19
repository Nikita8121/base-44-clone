import { Controller, UseInterceptors } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { type AuthUser, CurrentUser, Public } from '@/common/auth';
import { Contract, Input } from '@/common/contract';
import { SignInCommand, SignOutCommand, SignUpCommand } from '../commands';
import type { AuthResult } from '../auth.types';
import { GetSessionQuery } from '../queries';
import {
  ClearSessionCookieInterceptor,
  SetSessionCookieInterceptor,
} from './session-cookie.interceptors';

const c = contract.auth;

// Sign-up / sign-in return `AuthResult` (`{ session, token }`): SetSessionCookieInterceptor
// moves the token into the cookie, so the response body is the contract's session.
@Controller()
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Public()
  @Contract(c.signUp)
  @UseInterceptors(SetSessionCookieInterceptor)
  signUp(@Input() { body }: RouteInput<typeof c.signUp>): Promise<AuthResult> {
    return this.commandBus.execute(new SignUpCommand(body));
  }

  @Public()
  @Contract(c.signIn)
  @UseInterceptors(SetSessionCookieInterceptor)
  signIn(@Input() { body }: RouteInput<typeof c.signIn>): Promise<AuthResult> {
    return this.commandBus.execute(new SignInCommand(body.email, body.password));
  }

  @Public()
  @Contract(c.signOut)
  @UseInterceptors(ClearSessionCookieInterceptor)
  signOut(): Promise<RouteOutput<typeof c.signOut>> {
    return this.commandBus.execute(new SignOutCommand());
  }

  @Contract(c.me)
  me(@CurrentUser() user: AuthUser): Promise<RouteOutput<typeof c.me>> {
    return this.queryBus.execute(new GetSessionQuery(user.userId));
  }
}
