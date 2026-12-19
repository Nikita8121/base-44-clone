import { createParamDecorator, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/** The signed-in user, set on the request by the auth guard. */
export interface AuthUser {
  userId: string;
}

declare module 'express' {
  interface Request {
    auth?: AuthUser;
  }
}

/** Injects the signed-in `AuthUser`. Use on routes that are not `@Public()`. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  const auth = ctx.switchToHttp().getRequest<Request>().auth;
  if (!auth) throw new UnauthorizedException();
  return auth;
});
