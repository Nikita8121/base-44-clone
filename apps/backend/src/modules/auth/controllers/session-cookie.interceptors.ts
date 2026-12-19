import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { map, type Observable } from 'rxjs';
import { AppConfig } from '@/infra/config';
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_DAYS,
  type AuthResult,
  type Session,
} from '../auth.types';

const cookieOptions = (config: AppConfig): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.get('NODE_ENV') === 'production',
  path: '/',
});

/**
 * For sign-up / sign-in: moves the token from the handler result into the
 * httpOnly cookie and responds with the session only.
 */
@Injectable()
export class SetSessionCookieInterceptor implements NestInterceptor {
  constructor(private readonly config: AppConfig) {}

  intercept(ctx: ExecutionContext, next: CallHandler<AuthResult>): Observable<Session> {
    const res = ctx.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      map(({ session, token }) => {
        res.cookie(ACCESS_TOKEN_COOKIE, token, {
          ...cookieOptions(this.config),
          maxAge: ACCESS_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
        });
        return session;
      }),
    );
  }
}

/** For sign-out: clears the cookie. */
@Injectable()
export class ClearSessionCookieInterceptor implements NestInterceptor {
  constructor(private readonly config: AppConfig) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const res = ctx.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      map((data: unknown) => {
        res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions(this.config));
        return data;
      }),
    );
  }
}
