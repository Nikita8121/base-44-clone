import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IS_PUBLIC } from '@/common/auth';
import { ACCESS_TOKEN_COOKIE, type AccessTokenPayload } from '../auth.types';

/**
 * Global guard: every route needs a valid `access_token` cookie unless it is
 * `@Public()`. Sets `req.auth`, read by `@CurrentUser()`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request>();
    const token = (req.cookies as Record<string, string | undefined>)[ACCESS_TOKEN_COOKIE];
    if (!token) throw new UnauthorizedException();

    const payload = await this.jwt.verifyAsync<AccessTokenPayload>(token).catch(() => {
      throw new UnauthorizedException();
    });
    // TODO: renewal: when the token is older than ~1 day, issue a fresh 30-day
    //   cookie so active users are never logged out (sliding expiry).
    // TODO: validate the user in the DB (exists, not soft-deleted). Today a deleted
    //   user's token passes here until it expires; only /auth/me checks the DB.
    // TODO: check the user belongs to the workspace a request targets (and their
    //   role), here or in a separate guard/middleware: TBD once routes are workspace-scoped.
    req.auth = { userId: payload.sub };
    return true;
  }
}
