import {
  Injectable,
  InternalServerErrorException,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { RouteContract } from '@app/contracts';
import { map, type Observable } from 'rxjs';
import { z } from 'zod';
import { CONTRACT_ROUTE } from './contract.decorator';

/**
 * Parses handler output with the route's response schema. This both guarantees
 * the response matches the contract and strips fields not in the schema
 * (so DB-only columns never leak).
 */
@Injectable()
export class ContractResponseInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ContractResponseInterceptor.name);

  constructor(private readonly reflector: Reflector) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const route = this.reflector.get<RouteContract | undefined>(CONTRACT_ROUTE, ctx.getHandler());
    if (!route) return next.handle();

    return next.handle().pipe(
      map((data) => {
        const result = route.response.safeParse(data);
        if (result.success) return result.data;
        this.logger.error(
          `Response for ${route.method} ${route.path} violates contract:\n${z.prettifyError(result.error)}`,
        );
        throw new InternalServerErrorException('Response does not match contract');
      }),
    );
  }
}
